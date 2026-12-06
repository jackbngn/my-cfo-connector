// Jarvis: Jack's all-in-one command center with a hands-free voice assistant, served by this Worker.
// - GET  /jarvis            : the app (or a sign-in page)
// - POST /jarvis/login      : owner password -> 30-day session cookie
// - POST /jarvis/logout     : end the session
// - GET  /jarvis/api/state  : tasks, weights, meals, saved meals, shifts, goals
// - GET  /jarvis/api/money  : balances, cards, safe to spend, budget, trend (read-only bank data)
// - POST /jarvis/api/do     : change Jack's own app data (tasks, weight, food, shifts)
// - POST /jarvis/chat       : one turn with Jarvis (Claude + tools)
// Money is read-only: nothing here can pay, move money or change a bank account.

import { randomId } from "./crypto";
import { PlaidError, getAccounts, getCreditCards, getRecurring, getTransactions } from "./plaid";
import { APP_HTML } from "./jarvis-ui";
import { ICON_180, ICON_192, ICON_512 } from "./icons";
import { CHAKRA_500, CHAKRA_600 } from "./fonts";

export interface JarvisEnv {
  PLAID_KV: KVNamespace;
  ANTHROPIC_API_KEY?: string;
  JARVIS_MODEL?: string;
  ELEVENLABS_API_KEY?: string;
  ELEVENLABS_VOICE_ID?: string;
  [k: string]: any;
}

export interface JarvisDeps {
  checkPassword(env: any, request: Request, password: string): Promise<boolean>;
  tooManyAttempts(env: any, request: Request): Promise<boolean>;
  usdaLookup(env: any, query: string): Promise<unknown>;
}

const COOKIE = "jv";
const SESSION_DAYS = 30;
const TZ = "America/Los_Angeles";
const PAY_ANCHOR = "2026-12-04"; // a payday (Friday); paid every 14 days
const PERIOD_ANCHOR = "2026-11-16"; // a pay period start (Monday)

const baseHeaders: Record<string, string> = {
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

// ---------------- dates ----------------

const ymd = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);
const addDays = (s: string, n: number) => {
  const d = new Date(s + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const diffDays = (a: string, b: string) => Math.round((Date.parse(a + "T12:00:00Z") - Date.parse(b + "T12:00:00Z")) / 86400000);
const nowNice = () =>
  new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date());
const nowTime = () => new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(new Date());

// ---------------- work schedule (private calendar feed) ----------------
// WORK_ICS_URL is the private iCal link that already feeds Jack's "Work" Google calendar. Read-only.
type CalEvent = { date: string; start: string; end: string; title: string; note: string; hours: number; shift: boolean };
function icsUnfold(t: string) { return t.replace(/\r?\n[ \t]/g, ""); }
function icsText(v: string) { return v.replace(/\\n/gi, " · ").replace(/\\([,;\\])/g, "$1").trim(); }
const PT = (d: Date) => {
  const f = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
  const g = (k: string) => f.find((x) => x.type === k)?.value || "00";
  return { date: g("year") + "-" + g("month") + "-" + g("day"), time: g("hour") + ":" + g("minute") };
};
function icsTime(prop: string, val: string): { date: string; time: string; ms: number } | null {
  const m = val.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/);
  if (!m) return null;
  const [, Y, M, D, h, mi, , z] = m;
  if (!h) return { date: Y + "-" + M + "-" + D, time: "", ms: Date.parse(Y + "-" + M + "-" + D + "T12:00:00Z") };
  if (z) { const d = new Date(Date.UTC(+Y, +M - 1, +D, +h, +mi)); const p = PT(d); return { ...p, ms: d.getTime() }; }
  // TZID or floating time: treat as Pacific (Jack's calendar). Find the UTC instant by correcting for the offset.
  const guess = Date.UTC(+Y, +M - 1, +D, +h, +mi);
  const p = PT(new Date(guess));
  const off = guess - Date.UTC(+p.date.slice(0, 4), +p.date.slice(5, 7) - 1, +p.date.slice(8, 10), +p.time.slice(0, 2), +p.time.slice(3, 5));
  return { date: Y + "-" + M + "-" + D, time: h + ":" + mi, ms: guess + off };
}
export function parseIcs(text: string, from: number, to: number): CalEvent[] {
  const out: CalEvent[] = [];
  for (const block of icsUnfold(text).split("BEGIN:VEVENT").slice(1)) {
    const body = block.split("END:VEVENT")[0];
    const props: Record<string, { p: string; v: string }> = {};
    for (const line of body.split(/\r?\n/)) {
      const i = line.indexOf(":");
      if (i < 0) continue;
      const head = line.slice(0, i), key = head.split(";")[0].toUpperCase();
      if (!props[key]) props[key] = { p: head, v: line.slice(i + 1) };
    }
    if (props.RRULE || props["RECURRENCE-ID"] || (props.STATUS && /CANCELLED/i.test(props.STATUS.v))) continue; // routines (gym, bedtime) stay in the calendar app
    const st = props.DTSTART && icsTime(props.DTSTART.p, props.DTSTART.v.trim());
    const en = props.DTEND && icsTime(props.DTEND.p, props.DTEND.v.trim());
    if (!st || st.ms < from || st.ms > to) continue;
    const title = icsText(props.SUMMARY?.v || "Event").slice(0, 120);
    const note = icsText(props.DESCRIPTION?.v || "").slice(0, 160);
    const hours = en && st.time ? Math.max(0, Math.round(((en.ms - st.ms) / 36e5) * 10) / 10) : 0;
    out.push({ date: st.date, start: st.time, end: en?.time || "", title, note, hours, shift: /din tai fung|server|dtf/i.test(title + " " + note) });
  }
  return out.sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start)).slice(0, 60);
}
export async function schedule(env: JarvisEnv, force = false): Promise<{ connected: boolean; events: CalEvent[]; error?: string; at?: number }> {
  const url = String(env.WORK_ICS_URL || "");
  if (!/^https:\/\//.test(url)) return { connected: false, events: [] };
  if (!force) {
    const c = await env.PLAID_KV.get("app:cache:sched");
    if (c) { try { const j = JSON.parse(c); if (Date.now() - j.at < 30 * 60 * 1000) return j; } catch {} }
  }
  try {
    const r = await fetch(url, { headers: { accept: "text/calendar" }, cf: { cacheTtl: 0 } } as any);
    if (!r.ok) return { connected: true, events: [], error: "Calendar link returned " + r.status };
    const text = (await r.text()).slice(0, 2_000_000);
    const now = Date.now();
    const data = { connected: true, events: parseIcs(text, now - 12 * 36e5, now + 21 * 864e5), at: now };
    await env.PLAID_KV.put("app:cache:sched", JSON.stringify(data), { expirationTtl: 7200 });
    return data;
  } catch { return { connected: true, events: [], error: "Couldn't read the calendar link" }; }
}

function nextPayday(today = ymd()) {
  let d = PAY_ANCHOR;
  while (d < today) d = addDays(d, 14);
  while (addDays(d, -14) >= today) d = addDays(d, -14);
  return d;
}
function payPeriod(today = ymd()) {
  const n = Math.floor(diffDays(today, PERIOD_ANCHOR) / 14);
  const start = addDays(PERIOD_ANCHOR, n * 14);
  return { start, end: addDays(start, 13), payday: addDays(start, 18) };
}
function weekStart(today = ymd()) {
  const dow = (new Date(today + "T12:00:00Z").getUTCDay() + 6) % 7;
  return addDays(today, -dow);
}

// ---------------- storage (Worker KV) ----------------

type Task = { id: string; title: string; due?: string | null; done: boolean; created: string; doneAt?: string | null };
type Meal = { id: string; date: string; time: string; name: string; kcal: number; protein: number; carbs: number; fat: number; source?: string };
type Saved = { id: string; name: string; items?: string; kcal: number; protein: number; carbs: number; fat: number };
type Shift = { date: string; sales: number; card: number; cash: number };
type Settings = { goals: { kcal: number; protein: number; carbs: number; fat: number }; budget: [string, number][] };

const SEED = {
  tasks: [
    { id: "t8", title: "Pay Amex Gold (due Dec 9)", due: "2026-12-09", done: false, created: "2026-12-01T10:18:00Z" },
    { id: "t9", title: "Later: add food barcode scanning to Training tab", due: null, done: false, created: "2026-12-01T10:39:00Z" },
    { id: "k7p1", title: "Fix nutrition panel to see past days", due: null, done: false, created: "2026-12-06T07:28:41Z" },
  ] as Task[],
  weights: { "2026-12-01": 161, "2026-12-02": 162, "2026-12-03": 162.4, "2026-12-04": 164.4, "2026-12-05": 162.6 } as Record<string, number>,
  meals: [
    { id: "m1", date: "2026-12-01", time: "18:04", name: "White rice, cooked (300 g)", kcal: 387, protein: 8, carbs: 84, fat: 2, source: "shortcut" },
    { id: "m2", date: "2026-12-01", time: "19:01", name: "Bun bo hue, 1 large restaurant bowl", kcal: 650, protein: 35, carbs: 80, fat: 20 },
    { id: "m3", date: "2026-12-01", time: "19:02", name: "Ground beef 93/7 (8 oz), cooked", kcal: 413, protein: 58, carbs: 0, fat: 18 },
    { id: "m4", date: "2026-12-01", time: "20:04", name: "Mango chia pudding, 1 jar", kcal: 270, protein: 25, carbs: 29, fat: 6 },
    { id: "m5", date: "2026-12-02", time: "22:06", name: "Chobani 20g cup", kcal: 140, protein: 20, carbs: 8, fat: 3, source: "saved" },
    { id: "m6", date: "2026-12-02", time: "22:06", name: "Beef & rice", kcal: 830, protein: 72, carbs: 85, fat: 21, source: "saved" },
    { id: "m7", date: "2026-12-03", time: "11:34", name: "Quaker caramel rice cakes (3 pieces)", kcal: 153, protein: 3, carbs: 32, fat: 2, source: "shortcut" },
  ] as Meal[],
  saved: [
    { id: "sm_beefrice", name: "Beef & rice", items: "300 g cooked white rice + 8 oz cooked 93/7 ground beef", kcal: 830, protein: 72, carbs: 85, fat: 21 },
    { id: "sm_chickenrice", name: "Chicken thighs & rice", items: "300 g cooked white rice + 6 oz cooked chicken thighs", kcal: 695, protein: 50, carbs: 85, fat: 15 },
    { id: "sm_omelette", name: "4-egg omelette", items: "4 eggs, 2 slices bacon, 1 oz cheese, 2 oz ham", kcal: 550, protein: 48, carbs: 3, fat: 38 },
    { id: "sm_oats", name: "Protein oats", items: "80 g oats + 1 scoop whey + milk", kcal: 520, protein: 40, carbs: 65, fat: 10 },
    { id: "sm_shake", name: "Protein shake", items: "1 scoop Kirkland whey + 8 oz 2% milk", kcal: 250, protein: 33, carbs: 16, fat: 7 },
    { id: "sm_chobani", name: "Chobani 20g cup", items: "Chobani 20 g protein Greek yogurt", kcal: 140, protein: 20, carbs: 8, fat: 3 },
  ] as Saved[],
  shifts: [
    { date: "2026-11-30", sales: 1853, card: 251, cash: 71 },
    { date: "2026-12-01", sales: 1869.33, card: 356.33, cash: 20 },
    { date: "2026-12-02", sales: 1507.5, card: 257.95, cash: 20 },
    { date: "2026-12-04", sales: 1847, card: 242.26, cash: 65 },
    { date: "2026-12-05", sales: 2596.5, card: 439.75, cash: 19 },
  ] as Shift[],
  settings: {
    goals: { kcal: 2600, protein: 170, carbs: 290, fat: 75 },
    budget: [["Groceries", 400], ["Eating out", 50], ["Shopping", 200], ["Pet", 150], ["Subscriptions & fun", 90], ["Gas & car", 120], ["Health & gym", 150], ["Interest & fees", 0], ["Other", 0]],
  } as Settings,
};

async function getJ<T>(env: JarvisEnv, key: string, def: T): Promise<T> {
  const v = await env.PLAID_KV.get(`app:${key}`);
  if (!v) return def;
  try { return JSON.parse(v) as T; } catch { return def; }
}
const putJ = (env: JarvisEnv, key: string, val: unknown) => env.PLAID_KV.put(`app:${key}`, JSON.stringify(val));

async function ensureSeed(env: JarvisEnv) {
  if (await env.PLAID_KV.get("app:seeded")) return;
  await Promise.all([
    putJ(env, "tasks", SEED.tasks), putJ(env, "weights", SEED.weights), putJ(env, "meals", SEED.meals),
    putJ(env, "saved", SEED.saved), putJ(env, "shifts", SEED.shifts), putJ(env, "settings", SEED.settings),
  ]);
  await env.PLAID_KV.put("app:seeded", new Date().toISOString());
}

const id = () => Date.now().toString(36) + randomId(6).toLowerCase().replace(/[^0-9a-z]/g, "").slice(0, 6);
const num = (v: unknown, max = 100000) => {
  const n = Math.round(Number(v) * 100) / 100;
  return Number.isFinite(n) && n >= 0 && n <= max ? n : NaN;
};
const clean = (v: unknown, max = 200) => String(v ?? "").replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, max);

// ---------------- reports (briefings, check-ins, reviews from the Chief of Staff) ----------------

type Report = { id: string; kind: string; title: string; body: string; at: string; date: string };
export async function postReport(env: JarvisEnv, r: any) {
  const rep: Report = {
    id: clean(r?.id, 60) || `${clean(r?.kind, 20) || "note"}-${ymd()}-${id()}`,
    kind: clean(r?.kind, 20) || "note",
    title: clean(r?.title, 120) || "Update",
    body: String(r?.body ?? "").slice(0, 8000),
    at: new Date().toISOString(),
    date: ymd(),
  };
  const list = await getJ<Report[]>(env, "reports", []);
  const i = list.findIndex((x) => x.id === rep.id);
  if (i >= 0) list[i] = rep; else list.push(rep);
  await putJ(env, "reports", list.slice(-40));
  return { ok: true, id: rep.id };
}

// ---------------- derived views ----------------

function shiftStats(shifts: Shift[]) {
  const today = ymd();
  const rows = shifts
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((s) => {
      const tips = s.card + s.cash;
      const out = Math.round(s.sales * 0.06 * 100) / 100;
      return { ...s, tips: Math.round(tips * 100) / 100, tipout: out, net: Math.round((tips - out) * 100) / 100, pct: s.sales ? Math.round((tips / s.sales) * 1000) / 10 : 0 };
    });
  const ws = weekStart(today);
  const pp = payPeriod(today);
  const sum = (list: typeof rows, k: "net" | "sales" | "tips") => Math.round(list.reduce((a, r) => a + r[k], 0) * 100) / 100;
  const week = rows.filter((r) => r.date >= ws && r.date <= today);
  const period = rows.filter((r) => r.date >= pp.start && r.date <= pp.end);
  return {
    recent: rows.slice(-14).reverse(),
    week: { start: ws, shifts: week.length, sales: sum(week, "sales"), tips: sum(week, "tips"), net: sum(week, "net"), tip_pct: sum(week, "sales") ? Math.round((sum(week, "tips") / sum(week, "sales")) * 1000) / 10 : 0, goal: 1000 },
    pay_period: { ...pp, shifts: period.length, sales: sum(period, "sales"), tips: sum(period, "tips"), net: sum(period, "net") },
  };
}

function nutrition(meals: Meal[], goals: Settings["goals"], day = ymd()) {
  const today = meals.filter((m) => m.date === day);
  const tot = (k: "kcal" | "protein" | "carbs" | "fat") => Math.round(today.reduce((a, m) => a + (m[k] || 0), 0));
  const week: { date: string; kcal: number; protein: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = addDays(day, -i);
    const ms = meals.filter((m) => m.date === d);
    week.push({ date: d, kcal: Math.round(ms.reduce((a, m) => a + m.kcal, 0)), protein: Math.round(ms.reduce((a, m) => a + m.protein, 0)) });
  }
  return { date: day, meals: today, totals: { kcal: tot("kcal"), protein: tot("protein"), carbs: tot("carbs"), fat: tot("fat") }, goals, week };
}

// A past day the page asked to view or log to (YYYY-MM-DD, not in the future, within 120 days); otherwise today.
function pickDay(v: unknown): string {
  const t = ymd();
  const s = String(v || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || s > t || s < addDays(t, -120)) return t;
  return s;
}

export async function state(env: JarvisEnv, day?: string) {
  await ensureSeed(env);
  const [tasks, weights, meals, saved, shifts, settings] = await Promise.all([
    getJ<Task[]>(env, "tasks", []), getJ<Record<string, number>>(env, "weights", {}), getJ<Meal[]>(env, "meals", []),
    getJ<Saved[]>(env, "saved", []), getJ<Shift[]>(env, "shifts", []), getJ<Settings>(env, "settings", SEED.settings),
  ]);
  const reports = (await getJ<Report[]>(env, "reports", [])).slice(-12).reverse();
  const wList = Object.entries(weights).sort((a, b) => a[0].localeCompare(b[0])).slice(-60).map(([date, lbs]) => ({ date, lbs }));
  return {
    today: ymd(),
    tasks: tasks.sort((a, b) => Number(a.done) - Number(b.done) || String(a.due || "9").localeCompare(String(b.due || "9"))),
    weights: wList,
    nutrition: nutrition(meals, settings.goals, pickDay(day)),
    fuel_today: nutrition(meals, settings.goals).totals,
    schedule: await schedule(env),
    saved,
    work: shiftStats(shifts),
    reports,
  };
}

function bucket(t: any) {
  const c = t.category || "", d = t.detail || "";
  if (/PET|VETERINARY/.test(d)) return "Pet";
  if (d === "FOOD_AND_DRINK_GROCERIES") return "Groceries";
  if (c === "FOOD_AND_DRINK") return "Eating out";
  if (c === "GENERAL_MERCHANDISE") return "Shopping";
  if (c === "ENTERTAINMENT" || c === "GENERAL_SERVICES") return "Subscriptions & fun";
  if (c === "TRANSPORTATION") return "Gas & car";
  if (c === "MEDICAL" || c === "PERSONAL_CARE") return "Health & gym";
  if (c === "BANK_FEES") return "Interest & fees";
  return "Other";
}
const NOT_SPEND = new Set(["TRANSFER_IN", "TRANSFER_OUT", "LOAN_PAYMENTS", "INCOME"]);
const okVals = (res: any[]) => res.filter((r) => r && r.ok).flatMap((r) => r.value || []);

export async function money(env: JarvisEnv, force = false) {
  if (!force) {
    const c = await env.PLAID_KV.get("app:cache:money");
    if (c) { try { const j = JSON.parse(c); if (Date.now() - j.at < 10 * 60000) return j.data; } catch {} }
  }
  const e = env as any;
  const today = ymd();
  const monthStart = today.slice(0, 8) + "01";
  const from = addDays(today, -34) < monthStart ? addDays(today, -34) : monthStart;
  const [accRes, cardRes, txRes, settings] = await Promise.all([
    getAccounts(e), getCreditCards(e), getTransactions(e, from, today, 2000), getJ<Settings>(env, "settings", SEED.settings),
  ]);
  const accts = okVals(accRes as any[]);
  const cards = okVals(cardRes as any[]);
  const txs = okVals(txRes as any[]) as any[];
  const errors = [...(accRes as any[]), ...(cardRes as any[]), ...(txRes as any[])].filter((r) => !r.ok).map((r) => `${r.institution}: ${r.error}`);

  const cash = accts.filter((a: any) => a.type === "depository");
  const checking = cash.filter((a: any) => a.subtype === "checking");
  const checkingAvail = checking.reduce((s: number, a: any) => s + (Number(a.available ?? a.current) || 0), 0);
  const savings = cash.filter((a: any) => a.subtype === "savings").reduce((s: number, a: any) => s + (Number(a.current) || 0), 0);
  const creditAccts = accts.filter((a: any) => a.type === "credit");
  const debt = creditAccts.reduce((s: number, a: any) => s + (Number(a.current) || 0), 0);

  const payday = nextPayday(today);
  const cardRows = cards.map((c: any) => {
    const apr = Math.max(0, ...((c.aprs || []).filter((a: any) => /purchase/i.test(a.type)).map((a: any) => Number(a.percent) || 0)));
    const promo = /simplicity/i.test(c.card) ? 0 : null; // Citi Simplicity is on a 0% promo until Nov 2027
    const min = Number(c.minimum_payment) || 0, st = Number(c.last_statement_balance) || 0;
    return { card: c.card, statement: st, minimum: min, due: c.next_payment_due, apr, promo_apr: promo, pay_now: min > 0 ? min : st, pay_in_full: !(min > 0) && st > 0 };
  }).filter((c: any) => c.statement > 0 || c.minimum > 0).sort((a: any, b: any) => (b.promo_apr ?? b.apr) - (a.promo_apr ?? a.apr));
  const bills = cardRows.filter((c: any) => c.due && c.due >= today && c.due <= payday && c.pay_now > 0);
  const owed = bills.reduce((s: number, b: any) => s + b.pay_now, 0);
  const safe = Math.round((checkingAvail - owed) * 100) / 100;
  const daysLeft = Math.max(1, diffDays(payday, today));

  const monthTx = txs.filter((t) => t.date >= monthStart && t.date <= today && t.amount !== 0 && !NOT_SPEND.has(t.category));
  const plan = settings.budget.map(([category, budget]) => ({ category, budget, spent: 0 }));
  const byName: Record<string, (typeof plan)[number]> = Object.fromEntries(plan.map((p) => [p.category, p]));
  for (const t of monthTx) (byName[bucket(t)] || byName["Other"]).spent += t.amount;
  for (const p of plan) p.spent = Math.round(p.spent * 100) / 100;
  const totB = plan.reduce((a, p) => a + p.budget, 0), totS = Math.round(plan.reduce((a, p) => a + p.spent, 0) * 100) / 100;
  const dim = new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)), 0).getDate();
  const trend: { date: string; amount: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = addDays(today, -i);
    trend.push({ date: d, amount: Math.round(txs.filter((t) => t.date === d && t.amount > 0 && !NOT_SPEND.has(t.category)).reduce((a, t) => a + t.amount, 0) * 100) / 100 });
  }
  const big = monthTx.filter((t) => t.amount >= 100).map((t) => ({ date: t.date, name: t.merchant || t.name, amount: t.amount, pending: t.pending })).slice(0, 8);
  const data = {
    as_of: new Date().toISOString(),
    cash: { checking_available: Math.round(checkingAvail * 100) / 100, savings: Math.round(savings * 100) / 100, accounts: cash.map((a: any) => ({ name: `${a.name} …${a.mask || ""}`, available: a.available ?? a.current, subtype: a.subtype })) },
    debt: { total: Math.round(debt * 100) / 100, cards: cardRows },
    safe: { amount: safe, next_payday: payday, days_left: daysLeft, per_day: Math.round((Math.max(0, safe) / daysLeft) * 100) / 100, bills },
    budget: { month_day: Number(today.slice(8)), days_in_month: dim, total_budget: totB, total_spent: totS, left: Math.round((totB - totS) * 100) / 100, categories: plan },
    trend,
    big_purchases: big,
    goals: { starter_fund: { have: Math.round(savings * 100) / 100, target: 1000 }, debt_free_2027: { owed: Math.round(debt * 100) / 100 } },
    errors,
  };
  await env.PLAID_KV.put("app:cache:money", JSON.stringify({ at: Date.now(), data }), { expirationTtl: 3600 });
  return data;
}

// ---------------- food estimates (Claude) ----------------

async function claude(env: JarvisEnv, body: any) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": env.ANTHROPIC_API_KEY || "", "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: env.JARVIS_MODEL || "claude-sonnet-5-5", ...body }),
  });
  return r;
}

async function estimateFood(env: JarvisEnv, text: string): Promise<Omit<Meal, "id" | "date" | "time">[]> {
  if (!env.ANTHROPIC_API_KEY) return [];
  const r = await claude(env, {
    max_tokens: 600,
    system: "You estimate nutrition. Reply with ONLY a JSON array, no prose: [{\"name\":\"food with amount\",\"kcal\":n,\"protein\":n,\"carbs\":n,\"fat\":n}]. Use USDA-typical values. Weights are cooked unless stated. Ground beef is 80/20 unless stated. Include the amount in each name. One entry per food.",
    messages: [{ role: "user", content: text.slice(0, 400) }],
  });
  if (!r.ok) return [];
  const j: any = await r.json();
  const t = (j.content || []).filter((c: any) => c.type === "text").map((c: any) => c.text).join("");
  const m = t.match(/\[[\s\S]*\]/);
  if (!m) return [];
  try {
    const arr = JSON.parse(m[0]);
    return (Array.isArray(arr) ? arr : []).slice(0, 10).map((f: any) => ({
      name: clean(f.name, 120) || "Food", kcal: Math.round(Number(f.kcal) || 0), protein: Math.round(Number(f.protein) || 0),
      carbs: Math.round(Number(f.carbs) || 0), fat: Math.round(Number(f.fat) || 0),
    }));
  } catch { return []; }
}

async function addMeals(env: JarvisEnv, items: Omit<Meal, "id" | "date" | "time">[], source: string, date = ymd()) {
  if (!items.length) return [];
  const meals = await getJ<Meal[]>(env, "meals", []);
  const time = nowTime();
  const added = items.map((f) => ({ id: id(), date, time, ...f, source }));
  meals.push(...added);
  const cutoff = addDays(ymd(), -120);
  await putJ(env, "meals", meals.filter((m) => m.date >= cutoff));
  return added;
}

async function processFoodInbox(env: JarvisEnv) {
  if (!env.ANTHROPIC_API_KEY) return 0;
  const page = await env.PLAID_KV.list({ prefix: "inbox:food:" });
  let n = 0;
  for (const k of page.keys.slice(0, 5)) {
    const v = await env.PLAID_KV.get(k.name);
    if (!v) continue;
    let text = "";
    try { text = String(JSON.parse(v).text || ""); } catch {}
    const items = text ? await estimateFood(env, text) : [];
    if (items.length || !text) {
      await addMeals(env, items, "shortcut");
      await env.PLAID_KV.delete(k.name);
      n++;
    }
  }
  return n;
}

// ---------------- actions on Jack's own data ----------------

export async function doAction(env: JarvisEnv, a: string, d: any): Promise<any> {
  await ensureSeed(env);
  if (a === "add_task") {
    const title = clean(d?.title, 140);
    if (!title) return { error: "Task needs a title." };
    const due = /^\d{4}-\d{2}-\d{2}$/.test(String(d?.due || "")) ? d.due : null;
    const tasks = await getJ<Task[]>(env, "tasks", []);
    const t = { id: id(), title, due, done: false, created: new Date().toISOString() };
    tasks.push(t);
    await putJ(env, "tasks", tasks.slice(-200));
    return { ok: true, task: t };
  }
  if (a === "complete_task" || a === "reopen_task" || a === "delete_task") {
    const tasks = await getJ<Task[]>(env, "tasks", []);
    const q = clean(d?.id || d?.title, 140).toLowerCase();
    const t = tasks.find((x) => x.id === d?.id) || tasks.find((x) => q && x.title.toLowerCase().includes(q));
    if (!t) return { error: "No matching task." };
    if (a === "delete_task") await putJ(env, "tasks", tasks.filter((x) => x !== t));
    else { t.done = a === "complete_task"; t.doneAt = t.done ? new Date().toISOString() : null; await putJ(env, "tasks", tasks); }
    return { ok: true, task: t.title };
  }
  if (a === "log_weight") {
    const lbs = num(d?.lbs, 700);
    if (!(lbs > 50)) return { error: "That weight looks off." };
    const date = /^\d{4}-\d{2}-\d{2}$/.test(String(d?.date || "")) ? d.date : ymd();
    const w = await getJ<Record<string, number>>(env, "weights", {});
    w[date] = lbs;
    await putJ(env, "weights", w);
    return { ok: true, date, lbs };
  }
  if (a === "log_food_text") {
    const text = clean(d?.text, 400);
    if (!text) return { error: "Say what you ate." };
    const items = await estimateFood(env, text);
    if (!items.length) return { error: env.ANTHROPIC_API_KEY ? "Couldn't estimate that. Try adding amounts." : "Food estimates need the API key on the Worker." };
    const added = await addMeals(env, items, "typed", pickDay(d?.date));
    return { ok: true, added };
  }
  if (a === "log_meal") {
    const items = (Array.isArray(d?.items) ? d.items : [d]).slice(0, 10).map((f: any) => ({
      name: clean(f?.name, 120), kcal: Math.round(Number(f?.kcal) || 0), protein: Math.round(Number(f?.protein) || 0), carbs: Math.round(Number(f?.carbs) || 0), fat: Math.round(Number(f?.fat) || 0),
    })).filter((f: any) => f.name);
    if (!items.length) return { error: "Nothing to log." };
    return { ok: true, added: await addMeals(env, items, "jarvis") };
  }
  if (a === "log_saved_meal") {
    const saved = await getJ<Saved[]>(env, "saved", []);
    const q = clean(d?.id || d?.name, 80).toLowerCase();
    const s = saved.find((x) => x.id === d?.id) || saved.find((x) => q && x.name.toLowerCase().includes(q));
    if (!s) return { error: "No saved meal like that.", saved: saved.map((x) => x.name) };
    return { ok: true, added: await addMeals(env, [{ name: s.name, kcal: s.kcal, protein: s.protein, carbs: s.carbs, fat: s.fat }], "saved", pickDay(d?.date)) };
  }
  if (a === "delete_meal") {
    const meals = await getJ<Meal[]>(env, "meals", []);
    const q = clean(d?.id || d?.name, 120).toLowerCase();
    const today = ymd();
    const m = meals.find((x) => x.id === d?.id) || meals.slice().reverse().find((x) => x.date === today && q && x.name.toLowerCase().includes(q));
    if (!m) return { error: "No matching meal today." };
    await putJ(env, "meals", meals.filter((x) => x !== m));
    return { ok: true, removed: m.name };
  }
  if (a === "save_meal") {
    const name = clean(d?.name, 60);
    const s = { id: "sm_" + id(), name, items: clean(d?.items, 160), kcal: Math.round(Number(d?.kcal) || 0), protein: Math.round(Number(d?.protein) || 0), carbs: Math.round(Number(d?.carbs) || 0), fat: Math.round(Number(d?.fat) || 0) };
    if (!name || !s.kcal) return { error: "Saved meal needs a name and calories." };
    const saved = await getJ<Saved[]>(env, "saved", []);
    saved.push(s);
    await putJ(env, "saved", saved.slice(-40));
    return { ok: true, saved: s.name };
  }
  if (a === "log_shift") {
    const date = /^\d{4}-\d{2}-\d{2}$/.test(String(d?.date || "")) ? d.date : ymd();
    const sales = num(d?.sales), card = num(d?.card_tips ?? d?.card), cash = num(d?.cash_tips ?? d?.cash, 20000);
    if (![sales, card, cash].every((x) => x >= 0)) return { error: "Need sales, card tips and cash tips (0 if none)." };
    const shifts = await getJ<Shift[]>(env, "shifts", []);
    const i = shifts.findIndex((s) => s.date === date);
    if (i >= 0 && !d?.replace) return { error: `${date} is already logged. Ask Jack before replacing it.`, existing: shifts[i] };
    const row = { date, sales, card, cash };
    if (i >= 0) shifts[i] = row; else shifts.push(row);
    await putJ(env, "shifts", shifts.slice(-400));
    const tips = card + cash, out = Math.round(sales * 0.06 * 100) / 100;
    return { ok: true, date, tips, tipout: out, net: Math.round((tips - out) * 100) / 100 };
  }
  if (a === "delete_shift") {
    const shifts = await getJ<Shift[]>(env, "shifts", []);
    await putJ(env, "shifts", shifts.filter((s) => s.date !== d?.date));
    return { ok: true };
  }
  return { error: "Unknown action." };
}

// ---------------- Jarvis chat ----------------

const dateP = { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" };
const macro = { type: "object", properties: { name: { type: "string" }, kcal: { type: "number" }, protein: { type: "number" }, carbs: { type: "number" }, fat: { type: "number" } }, required: ["name", "kcal", "protein", "carbs", "fat"] };
const TOOLS = [
  { name: "money_overview", description: "Cash, savings, every card (statement, minimum, due, APR), safe to spend until payday, budget by category this month, big purchases. Read-only.", input_schema: { type: "object", properties: {} } },
  { name: "get_transactions", description: "Bank and card transactions between two dates. Positive = money out. Read-only.", input_schema: { type: "object", properties: { start_date: dateP, end_date: dateP } } },
  { name: "list_recurring_charges", description: "Subscriptions and recurring charges. Read-only.", input_schema: { type: "object", properties: {} } },
  { name: "dashboard_state", description: "Jack's tasks, weight history, today's food and macros vs goals, saved meals, and work stats (this week, pay period, recent shifts).", input_schema: { type: "object", properties: {} } },
  { name: "work_schedule", description: "Jack's upcoming calendar for the next 3 weeks from his Work calendar: serving shifts at Din Tai Fung (shift:true, with start/end times in Pacific and hours) and other one-off events. Use for 'when do I work next', 'how many hours this week', planning around shifts. Read-only.", input_schema: { type: "object", properties: {} } },
  { name: "add_task", description: "Add a to-do.", input_schema: { type: "object", properties: { title: { type: "string" }, due: dateP }, required: ["title"] } },
  { name: "complete_task", description: "Mark a to-do done (by id or words from its title).", input_schema: { type: "object", properties: { id: { type: "string" }, title: { type: "string" } } } },
  { name: "log_weight", description: "Log body weight in lbs (date defaults to today).", input_schema: { type: "object", properties: { lbs: { type: "number" }, date: dateP }, required: ["lbs"] } },
  { name: "log_meal", description: "Log food Jack ate with your best macro estimate per item (USDA-typical, cooked weights, ground beef 80/20 unless stated, amount in the name). Use food_lookup first when unsure.", input_schema: { type: "object", properties: { items: { type: "array", items: macro } }, required: ["items"] } },
  { name: "log_saved_meal", description: "Log one of Jack's saved meals by name (Beef & rice, Chicken thighs & rice, 4-egg omelette, Protein oats, Protein shake, Chobani 20g cup).", input_schema: { type: "object", properties: { name: { type: "string" } }, required: ["name"] } },
  { name: "delete_meal", description: "Remove a meal logged today (by id or name words).", input_schema: { type: "object", properties: { id: { type: "string" }, name: { type: "string" } } } },
  { name: "food_lookup", description: "USDA nutrition per 100 g for a food.", input_schema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] } },
  { name: "log_shift", description: "Log a serving shift: date, total sales, card tips, cash tips. Returns take-home after the 6% tip-out.", input_schema: { type: "object", properties: { date: dateP, sales: { type: "number" }, card_tips: { type: "number" }, cash_tips: { type: "number" } }, required: ["sales", "card_tips", "cash_tips"] } },
];
TOOLS.push(
  { name: "show_chart", description: "Show Jack a chart on screen next to your spoken answer. Use it whenever numbers compare or change over time (spending by day or category, tips per shift, weight trend, budget vs spent, card balances). Keep the spoken answer short; the chart carries the detail.", input_schema: { type: "object", properties: { title: { type: "string" }, kind: { type: "string", enum: ["bar", "line", "hbar"] }, labels: { type: "array", items: { type: "string" }, maxItems: 31 }, values: { type: "array", items: { type: "number" }, maxItems: 31 }, unit: { type: "string", description: "$, lbs, cal, %, or blank" }, target: { type: "number", description: "optional goal line" } }, required: ["title", "kind", "labels", "values"] } } as any,
  { name: "show_stats", description: "Show 2-6 key numbers as tiles on screen (e.g. Safe to spend $138, Week tips $1,162). Use for quick status answers.", input_schema: { type: "object", properties: { title: { type: "string" }, stats: { type: "array", maxItems: 6, items: { type: "object", properties: { label: { type: "string" }, value: { type: "string" }, note: { type: "string" }, tone: { type: "string", enum: ["good", "warn", "bad", ""] } }, required: ["label", "value"] } } }, required: ["stats"] } } as any,
);
const VISUALS = new Set(["show_chart", "show_stats"]);
const WRITES = new Set(["add_task", "complete_task", "log_weight", "log_meal", "log_saved_meal", "delete_meal", "log_shift"]);

async function runTool(env: JarvisEnv, deps: JarvisDeps, name: string, input: any): Promise<string> {
  const e = env as any;
  try {
    let out: unknown;
    if (name === "money_overview") out = await money(env);
    else if (name === "get_transactions") out = okVals(await getTransactions(e, input?.start_date || addDays(ymd(), -7), input?.end_date || ymd(), 300) as any[]);
    else if (name === "list_recurring_charges") out = await getRecurring(e);
    else if (name === "dashboard_state") out = await state(env);
    else if (name === "work_schedule") out = await schedule(env);
    else if (name === "food_lookup") out = await deps.usdaLookup(env, clean(input?.query, 80));
    else out = await doAction(env, name, input);
    const s = JSON.stringify(out);
    return s.length > 14000 ? s.slice(0, 14000) + "…(cut)" : s;
  } catch (err) {
    return err instanceof PlaidError ? `Error ${err.code}: ${err.message}` : "That data couldn't be read right now.";
  }
}

function systemPrompt() {
  return `You are Jarvis, Jack's personal assistant and the voice of his command center. It is ${nowNice()} Pacific (${ymd()}).
Everything you say is spoken aloud: 1-3 short, natural sentences. No markdown, lists, emoji or URLs. Say amounts like "about 140 dollars". Be warm, sharp and a little witty. If he wants detail, give the 2-3 most useful facts and offer more.
About Jack: server at Din Tai Fung Costa Mesa since 2019; paid every other Friday; tips out 6% of sales; weekly take-home tips goal 1,000 dollars. Goals: land a full-time tech sales job in 2027, lean bulk at the gym (about 2,600 calories and 170 g protein a day), pay off all credit cards in 2027, be better than last year.
Money is READ-ONLY: never claim to pay, move money or change an account. Budget per month: groceries 400, eating out 50 (no DoorDash), shopping 200, pet 150, subscriptions 90, gas and car 120, health and gym 150. Debt plan: pay one card's full statement at a time by APR: Amex first, then Prime Visa, then Chase 3108; Citi Simplicity is 0% until November 2027, so it goes last. Savings goals in order: 1,000 dollar starter fund, cards paid off, 3-5k for the Asia trip in June, a Rolex Datejust later.
Use tools for any number; never guess. Jack prefers visuals over text: whenever your answer has any numbers (money, tips, weight, food, tasks, dates), also call show_stats or show_chart so he sees it on screen, and keep the spoken part to one or two sentences. You can add and complete tasks, log weight, food and shifts. Before logging a shift or food, make sure you have the numbers; if something is missing, ask one short question. After logging, confirm in one sentence with the key number. Bank data can lag a day.`;
}

async function chat(env: JarvisEnv, deps: JarvisDeps, history: { role: string; content: string }[]) {
  if (!env.ANTHROPIC_API_KEY) return { text: "My voice brain isn't set up yet. Add the Anthropic API key to the Worker and I'll be ready.", changed: false };
  const msgs: any[] = history.map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content }));
  let changed = false;
  const visuals: any[] = [];
  for (let step = 0; step < 6; step++) {
    const r = await claude(env, { max_tokens: 500, system: systemPrompt(), tools: TOOLS, messages: msgs });
    if (!r.ok) return { text: r.status === 401 ? "My API key was rejected. Check the key on the Worker." : `I hit a snag (${r.status}). Try again in a moment.`, changed, visuals };
    const j: any = await r.json();
    const content = j.content || [];
    const uses = content.filter((c: any) => c.type === "tool_use");
    if (!uses.length || j.stop_reason !== "tool_use") {
      return { text: content.filter((c: any) => c.type === "text").map((c: any) => c.text).join(" ").trim() || "Done.", changed, visuals };
    }
    msgs.push({ role: "assistant", content });
    const results = [];
    for (const u of uses) {
      if (WRITES.has(u.name)) changed = true;
      if (VISUALS.has(u.name)) {
        if (visuals.length < 4) visuals.push({ type: u.name === "show_chart" ? "chart" : "stats", ...JSON.parse(JSON.stringify(u.input || {}).slice(0, 6000)) });
        results.push({ type: "tool_result", tool_use_id: u.id, content: "Shown on screen." });
        continue;
      }
      results.push({ type: "tool_result", tool_use_id: u.id, content: await runTool(env, deps, u.name, u.input) });
    }
    msgs.push({ role: "user", content: results });
  }
  return { text: "That took too many steps. Ask me a simpler way?", changed, visuals };
}


// Streaming turn: sends NDJSON lines {t:"text",d} {t:"visual",v} {t:"done",changed} so the page can speak sentence by sentence.
function chatStream(env: JarvisEnv, deps: JarvisDeps, history: { role: string; content: string }[]): Response {
  const enc = new TextEncoder();
  const { readable, writable } = new TransformStream();
  const w = writable.getWriter();
  const send = (o: unknown) => w.write(enc.encode(JSON.stringify(o) + "\n"));
  (async () => {
    let changed = false;
    try {
      if (!env.ANTHROPIC_API_KEY) { await send({ t: "text", d: "My voice brain isn't set up yet. Add the Anthropic API key to the Worker." }); return; }
      const msgs: any[] = history.map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content }));
      for (let step = 0; step < 6; step++) {
        const r = await claude(env, { max_tokens: 500, system: systemPrompt(), tools: TOOLS, messages: msgs, stream: true });
        if (!r.ok || !r.body) { await send({ t: "text", d: r.status === 401 ? "My API key was rejected." : `I hit a snag (${r.status}). Try again in a moment.` }); return; }
        const blocks: any[] = [];
        let stop = "";
        const reader = r.body.getReader();
        const dec = new TextDecoder();
        let buf = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let i: number;
          while ((i = buf.indexOf("\n")) >= 0) {
            const line = buf.slice(0, i).trim();
            buf = buf.slice(i + 1);
            if (!line.startsWith("data:")) continue;
            let ev: any;
            try { ev = JSON.parse(line.slice(5)); } catch { continue; }
            if (ev.type === "content_block_start") {
              const cb = ev.content_block || {};
              blocks[ev.index] = cb.type === "tool_use" ? { type: "tool_use", id: cb.id, name: cb.name, json: "" } : { type: "text", text: "" };
            } else if (ev.type === "content_block_delta") {
              const b = blocks[ev.index];
              if (!b) continue;
              if (ev.delta?.type === "text_delta") { b.text += ev.delta.text; await send({ t: "text", d: ev.delta.text }); }
              else if (ev.delta?.type === "input_json_delta") b.json += ev.delta.partial_json || "";
            } else if (ev.type === "message_delta") {
              stop = ev.delta?.stop_reason || stop;
            }
          }
        }
        const content = blocks.filter(Boolean).map((b) => {
          if (b.type === "text") return { type: "text", text: b.text };
          let input: any = {};
          try { input = b.json ? JSON.parse(b.json) : {}; } catch {}
          return { type: "tool_use", id: b.id, name: b.name, input };
        }).filter((b) => b.type !== "text" || b.text);
        const uses = content.filter((c: any) => c.type === "tool_use");
        if (!uses.length || stop !== "tool_use") break;
        msgs.push({ role: "assistant", content });
        const results = [];
        for (const u of uses as any[]) {
          if (WRITES.has(u.name)) changed = true;
          if (VISUALS.has(u.name)) {
            await send({ t: "visual", v: { type: u.name === "show_chart" ? "chart" : "stats", ...u.input } });
            results.push({ type: "tool_result", tool_use_id: u.id, content: "Shown on screen." });
            continue;
          }
          results.push({ type: "tool_result", tool_use_id: u.id, content: await runTool(env, deps, u.name, u.input) });
        }
        msgs.push({ role: "user", content: results });
        await send({ t: "text", d: " " });
      }
    } catch {
      await send({ t: "text", d: " Something went wrong on my end." }).catch(() => {});
    } finally {
      await send({ t: "done", changed }).catch(() => {});
      await w.close().catch(() => {});
    }
  })();
  return new Response(readable, { headers: { ...baseHeaders, "Content-Type": "application/x-ndjson" } });
}

// ---------------- routes ----------------

function getCookie(request: Request, name: string): string {
  for (const part of (request.headers.get("cookie") || "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return "";
}
async function session(request: Request, env: JarvisEnv): Promise<string | null> {
  const tok = getCookie(request, COOKIE);
  if (!/^[A-Za-z0-9_-]{30,80}$/.test(tok)) return null;
  return (await env.PLAID_KV.get(`jvs:${tok}`)) ? tok : null;
}
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...baseHeaders, "Content-Type": "application/json" } });
}
async function rateLimited(env: JarvisEnv, tok: string, max: number) {
  const rk = `jvrl:${tok.slice(0, 16)}:${Math.floor(Date.now() / 600000)}`;
  const n = Number((await env.PLAID_KV.get(rk)) ?? "0");
  if (n >= max) return true;
  await env.PLAID_KV.put(rk, String(n + 1), { expirationTtl: 900 });
  return false;
}

export async function handleJarvis(request: Request, env: JarvisEnv, path: string, deps: JarvisDeps): Promise<Response> {
  // App install files (public: no personal data)
  if (path === "/jarvis/manifest.webmanifest") {
    return new Response(JSON.stringify({
      name: "Jarvis", short_name: "Jarvis", start_url: "/jarvis", scope: "/jarvis", display: "standalone",
      background_color: "#060a11", theme_color: "#060a11",
      icons: [
        { src: "/jarvis/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/jarvis/icon-512.png", sizes: "512x512", type: "image/png" },
        { src: "/jarvis/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    }), { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=86400" } });
  }
  const font = path === "/jarvis/font-500.woff2" ? CHAKRA_500 : path === "/jarvis/font-600.woff2" ? CHAKRA_600 : "";
  if (font) {
    return new Response(Uint8Array.from(atob(font), (c) => c.charCodeAt(0)), { headers: { "Content-Type": "font/woff2", "Cache-Control": "public, max-age=2592000" } });
  }
  const icon = path === "/jarvis/icon-512.png" ? ICON_512 : path === "/jarvis/icon-192.png" ? ICON_192 : path === "/jarvis/apple-touch-icon.png" ? ICON_180 : "";
  if (icon) {
    const bin = Uint8Array.from(atob(icon), (c) => c.charCodeAt(0));
    return new Response(bin, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=604800" } });
  }
  if (path === "/jarvis/login" && request.method === "POST") {
    if (await deps.tooManyAttempts(env, request)) return loginPage("Too many wrong passwords. Try again in an hour.", 429);
    const form = await request.formData();
    if (!(await deps.checkPassword(env, request, String(form.get("password") ?? "")))) return loginPage("Wrong password.", 401);
    const tok = randomId(32).replace(/[^A-Za-z0-9_-]/g, "");
    await env.PLAID_KV.put(`jvs:${tok}`, "1", { expirationTtl: SESSION_DAYS * 86400 });
    return new Response(null, { status: 303, headers: { ...baseHeaders, Location: "/jarvis", "Set-Cookie": `${COOKIE}=${tok}; Path=/jarvis; Max-Age=${SESSION_DAYS * 86400}; HttpOnly; Secure; SameSite=Strict` } });
  }
  if (path === "/jarvis/logout" && request.method === "POST") {
    const tok = await session(request, env);
    if (tok) await env.PLAID_KV.delete(`jvs:${tok}`);
    return new Response(null, { status: 303, headers: { ...baseHeaders, Location: "/jarvis", "Set-Cookie": `${COOKIE}=; Path=/jarvis; Max-Age=0; HttpOnly; Secure; SameSite=Strict` } });
  }
  if (path.startsWith("/jarvis/api/") || path === "/jarvis/chat" || path === "/jarvis/chat-stream") {
    if (request.headers.get("x-jarvis") !== "1") return json({ error: "Bad request" }, 400);
    const tok = await session(request, env);
    if (!tok) return json({ error: "signed_out" }, 401);
    if (await rateLimited(env, tok, 240)) return json({ error: "Too many requests. Give it a few minutes.", text: "Let's take a short breather. Too many requests in the last few minutes." }, 429);
    try {
      if (path === "/jarvis/api/state" && request.method === "GET") {
        await processFoodInbox(env).catch(() => 0);
        return json(await state(env, new URL(request.url).searchParams.get("day") || undefined));
      }
      if (path === "/jarvis/api/money" && request.method === "GET") {
        return json(await money(env, new URL(request.url).searchParams.get("fresh") === "1"));
      }
      if (request.method !== "POST") return json({ error: "Use POST" }, 405);
      let body: any;
      try { body = await request.json(); } catch { return json({ error: "Bad JSON" }, 400); }
      if (path === "/jarvis/api/do") return json(await doAction(env, clean(body?.action, 40), body?.data || {}));
      if (path === "/jarvis/api/tts") {
        if (!env.ELEVENLABS_API_KEY) return json({ error: "no_tts" }, 404);
        const text = String(body?.text ?? "").replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, 1200);
        if (!text) return json({ error: "Empty" }, 400);
        const voice = /^[A-Za-z0-9]{10,40}$/.test(env.ELEVENLABS_VOICE_ID || "") ? env.ELEVENLABS_VOICE_ID : "onwK4e9ZLuTAKqWW03F9";
        const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
          method: "POST",
          headers: { "xi-api-key": env.ELEVENLABS_API_KEY, "content-type": "application/json", accept: "audio/mpeg" },
          body: JSON.stringify({ text, model_id: "eleven_flash_v2_5", voice_settings: { stability: 0.5, similarity_boost: 0.75 } }),
        });
        if (!r.ok || !r.body) {
          let detail = "";
          try { const j: any = await r.json(); detail = String(j?.detail?.status || j?.detail?.message || j?.detail || "").slice(0, 80); } catch {}
          return json({ error: `ElevenLabs ${r.status}${detail ? ": " + detail : ""}` }, 502);
        }
        return new Response(r.body, { headers: { ...baseHeaders, "Content-Type": "audio/mpeg" } });
      }
      if (path === "/jarvis/chat" || path === "/jarvis/chat-stream") {
        const hist = (Array.isArray(body?.messages) ? body.messages : []).slice(-20)
          .map((m: any) => ({ role: m?.role === "assistant" ? "assistant" : "user", content: String(m?.content ?? "").slice(0, 2000) }))
          .filter((m: any) => m.content);
        while (hist.length && hist[0].role !== "user") hist.shift();
        if (!hist.length || hist[hist.length - 1].role !== "user") return json({ error: "No message" }, 400);
        if (path === "/jarvis/chat-stream") return chatStream(env, deps, hist);
        return json(await chat(env, deps, hist));
      }
    } catch (err) {
      const msg = err instanceof PlaidError ? `${err.code}: ${err.message}` : "Something went wrong on the server.";
      return json({ error: msg, text: "Something went wrong on my end. Try again in a moment." }, 500);
    }
    return json({ error: "Not found" }, 404);
  }
  if (path === "/jarvis" || path === "/jarvis/") {
    if (!(await session(request, env))) return loginPage("", 200);
    return new Response(APP_HTML, {
      headers: {
        ...baseHeaders,
        "Content-Type": "text/html; charset=utf-8",
        "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; manifest-src 'self'; font-src 'self'; media-src 'self' blob:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
        "Permissions-Policy": "microphone=(self)",
      },
    });
  }
  return new Response("Not found", { status: 404 });
}

function loginPage(msg: string, status: number) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Jarvis</title><link rel="manifest" href="/jarvis/manifest.webmanifest"><link rel="apple-touch-icon" href="/jarvis/apple-touch-icon.png">
<style>body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#060a11;color:#e9f4ff;font:16px/1.5 system-ui,sans-serif}
form{width:min(340px,90vw);display:flex;flex-direction:column;gap:12px;text-align:center}
h1{margin:0 0 4px;font-size:22px;letter-spacing:.12em}p{margin:0;color:#8796ab;font-size:14px}
input,button{font:inherit;padding:12px 14px;border-radius:14px;border:1px solid rgba(140,200,255,.18);background:#0d1420;color:#e9f4ff}
button{background:#5ad8ff;color:#04121f;border:0;font-weight:700}.e{color:#ff8a8a}</style></head><body>
<form method="post" action="/jarvis/login"><h1>JARVIS</h1><p>Enter your owner password once. This device stays signed in for 30 days.</p>
${msg ? `<p class="e">${msg.replace(/[<>&"']/g, "")}</p>` : ""}
<input type="password" name="password" placeholder="Owner password" autocomplete="current-password" required autofocus>
<button>Sign in</button></form></body></html>`;
  return new Response(html, { status, headers: { ...baseHeaders, "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; manifest-src 'self'; form-action 'self'; frame-ancestors 'none'" } });
}
