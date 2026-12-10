// Read-only Plaid client. It only calls endpoints that read data,
// plus the token endpoints needed to link a bank. Nothing here can move money.

import { decrypt, encrypt } from "./crypto";

export interface PlaidEnv {
  PLAID_CLIENT_ID: string;
  PLAID_SECRET: string;
  PLAID_ENV: string; // "production" or "sandbox"
  TOKEN_KEY: string;
  PLAID_KV: KVNamespace;
}

export interface StoredItem {
  item_id: string;
  institution: string;
  token: string; // encrypted access token
  added: string;
}

export class PlaidError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

function baseUrl(env: PlaidEnv): string {
  return env.PLAID_ENV === "sandbox" ? "https://sandbox.plaid.com" : "https://production.plaid.com";
}

export async function plaidPost<T>(env: PlaidEnv, path: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(baseUrl(env) + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ client_id: env.PLAID_CLIENT_ID, secret: env.PLAID_SECRET, ...body }),
  });
  const data = (await res.json()) as any;
  if (!res.ok) {
    throw new PlaidError(data?.error_code ?? "PLAID_ERROR", data?.error_message ?? `Plaid error ${res.status}`);
  }
  return data as T;
}

// ---------- Linked banks ("items") ----------

export async function listItems(env: PlaidEnv): Promise<StoredItem[]> {
  return ((await env.PLAID_KV.get("items", "json")) as StoredItem[] | null) ?? [];
}

async function saveItems(env: PlaidEnv, items: StoredItem[]) {
  await env.PLAID_KV.put("items", JSON.stringify(items));
}

export async function createLinkToken(env: PlaidEnv): Promise<string> {
  const data = await plaidPost<{ link_token: string }>(env, "/link/token/create", {
    user: { client_user_id: "owner" },
    client_name: "My CFO",
    products: ["transactions"],
    optional_products: ["liabilities"],
    transactions: { days_requested: 180 },
    country_codes: ["US"],
    language: "en",
  });
  return data.link_token;
}

export async function exchangePublicToken(env: PlaidEnv, publicToken: string, institution: string) {
  const data = await plaidPost<{ access_token: string; item_id: string }>(env, "/item/public_token/exchange", {
    public_token: publicToken,
  });
  const items = (await listItems(env)).filter((i) => i.item_id !== data.item_id);
  items.push({
    item_id: data.item_id,
    institution: institution.slice(0, 80) || "Bank",
    token: await encrypt(data.access_token, env.TOKEN_KEY),
    added: new Date().toISOString(),
  });
  await saveItems(env, items);
}

/** Unlinks a bank: tells Plaid to drop access, then forgets the token. */
export async function removeItem(env: PlaidEnv, itemId: string) {
  const items = await listItems(env);
  const item = items.find((i) => i.item_id === itemId);
  if (!item) return;
  try {
    await plaidPost(env, "/item/remove", { access_token: await decrypt(item.token, env.TOKEN_KEY) });
  } finally {
    await saveItems(
      env,
      items.filter((i) => i.item_id !== itemId),
    );
  }
}

async function forEachItem<T>(env: PlaidEnv, fn: (item: StoredItem, accessToken: string) => Promise<T>) {
  const items = await listItems(env);
  if (items.length === 0) throw new PlaidError("NO_BANKS", "No banks are linked yet. Open /link on the connector to link one.");
  const results: { institution: string; ok: boolean; value?: T; error?: string }[] = [];
  for (const item of items) {
    try {
      const token = await decrypt(item.token, env.TOKEN_KEY);
      results.push({ institution: item.institution, ok: true, value: await fn(item, token) });
    } catch (e) {
      const msg = e instanceof PlaidError ? `${e.code}: ${e.message}` : "Could not read this bank.";
      results.push({ institution: item.institution, ok: false, error: msg });
    }
  }
  return results;
}

// ---------- Read-only data ----------

export async function getAccounts(env: PlaidEnv) {
  return forEachItem(env, async (_item, token) => {
    const data = await plaidPost<any>(env, "/accounts/get", { access_token: token });
    return (data.accounts as any[]).map((a) => ({
      account_id: a.account_id,
      name: a.official_name || a.name,
      mask: a.mask,
      type: a.type,
      subtype: a.subtype,
      current: a.balances?.current,
      available: a.balances?.available,
      limit: a.balances?.limit,
      currency: a.balances?.iso_currency_code,
    }));
  });
}

export interface Txn {
  date: string;
  name: string;
  merchant: string | null;
  amount: number; // positive = money out, negative = money in
  category: string;
  detail: string;
  account: string;
  pending: boolean;
}

export async function getTransactions(env: PlaidEnv, start: string, end: string, max = 500) {
  return forEachItem(env, async (_item, token) => {
    const out: Txn[] = [];
    let names: Record<string, string> = {};
    let offset = 0;
    while (out.length < max) {
      const data = await plaidPost<any>(env, "/transactions/get", {
        access_token: token,
        start_date: start,
        end_date: end,
        options: { count: Math.min(500, max - out.length), offset },
      });
      for (const a of data.accounts as any[]) names[a.account_id] = `${a.name}${a.mask ? " …" + a.mask : ""}`;
      for (const t of data.transactions as any[]) {
        out.push({
          date: t.date,
          name: t.name,
          merchant: t.merchant_name ?? null,
          amount: t.amount,
          category: t.personal_finance_category?.primary ?? "OTHER",
          detail: t.personal_finance_category?.detailed ?? "",
          account: names[t.account_id] ?? t.account_id,
          pending: !!t.pending,
        });
      }
      offset += data.transactions.length;
      if (data.transactions.length === 0 || offset >= data.total_transactions) break;
    }
    return out;
  });
}

// Plaid categories that are not spending: moving money between your own accounts, card payments, income.
const NOT_SPENDING = new Set(["TRANSFER_IN", "TRANSFER_OUT", "LOAN_PAYMENTS", "INCOME"]);

export async function spendingSummary(env: PlaidEnv, start: string, end: string) {
  const results = await getTransactions(env, start, end, 2000);
  const byCategory: Record<string, number> = {};
  const byDay: Record<string, number> = {};
  let total = 0;
  let count = 0;
  const errors: string[] = [];
  for (const r of results) {
    if (!r.ok) {
      errors.push(`${r.institution}: ${r.error}`);
      continue;
    }
    for (const t of r.value!) {
      if (t.amount <= 0 || NOT_SPENDING.has(t.category)) continue;
      byCategory[t.category] = (byCategory[t.category] ?? 0) + t.amount;
      byDay[t.date] = (byDay[t.date] ?? 0) + t.amount;
      total += t.amount;
      count++;
    }
  }
  const round = (n: number) => Math.round(n * 100) / 100;
  return {
    start,
    end,
    total_spent: round(total),
    purchases: count,
    by_category: Object.fromEntries(
      Object.entries(byCategory)
        .sort((a, b) => b[1] - a[1])
        .map(([k, v]) => [k, round(v)]),
    ),
    by_day: Object.fromEntries(
      Object.entries(byDay)
        .sort()
        .map(([k, v]) => [k, round(v)]),
    ),
    note: "Excludes transfers between your accounts, card payments and income. Refunds are not subtracted.",
    errors,
  };
}

export async function getCreditCards(env: PlaidEnv) {
  return forEachItem(env, async (_item, token) => {
    const data = await plaidPost<any>(env, "/liabilities/get", { access_token: token });
    const names: Record<string, string> = {};
    for (const a of data.accounts as any[]) names[a.account_id] = `${a.official_name || a.name}${a.mask ? " …" + a.mask : ""}`;
    return ((data.liabilities?.credit ?? []) as any[]).map((c) => ({
      card: names[c.account_id] ?? c.account_id,
      last_statement_balance: c.last_statement_balance,
      last_statement_issue_date: c.last_statement_issue_date,
      minimum_payment: c.minimum_payment_amount,
      next_payment_due: c.next_payment_due_date,
      is_overdue: c.is_overdue,
      last_payment_amount: c.last_payment_amount,
      last_payment_date: c.last_payment_date,
      aprs: (c.aprs ?? []).map((a: any) => ({
        type: a.apr_type,
        percent: a.apr_percentage,
        balance: a.balance_subject_to_apr,
      })),
    }));
  });
}

export async function getRecurring(env: PlaidEnv) {
  return forEachItem(env, async (_item, token) => {
    const data = await plaidPost<any>(env, "/transactions/recurring/get", { access_token: token });
    return ((data.outflow_streams ?? []) as any[])
      .filter((s) => s.is_active)
      .map((s) => ({
        merchant: s.merchant_name || s.description,
        frequency: s.frequency,
        average_amount: s.average_amount?.amount,
        last_amount: s.last_amount?.amount,
        last_date: s.last_date,
        category: s.personal_finance_category?.primary ?? "",
        status: s.status,
      }));
  });
}

/** Asks Plaid to pull fresh balances and transactions from every linked bank. Safe to run daily; errors per bank are ignored. */
export async function refreshBanks(env: PlaidEnv) {
  return forEachItem(env, async (_item, token) => {
    await plaidPost<any>(env, "/transactions/refresh", { access_token: token });
    return true;
  });
}
