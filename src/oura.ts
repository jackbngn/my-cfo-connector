// Oura Ring connection (read-only): sign in once at /oura/connect, then Jarvis can read sleep, readiness and activity.
// Tokens are encrypted at rest with TOKEN_KEY, the same way the Plaid tokens are.

import { decrypt, encrypt, escapeHtml, randomId } from "./crypto";

export interface OuraEnv {
  PLAID_KV: KVNamespace;
  TOKEN_KEY: string;
  OURA_CLIENT_ID?: string;
  OURA_CLIENT_SECRET?: string;
}

const AUTHORIZE = "https://cloud.ouraring.com/oauth/authorize";
const TOKEN_URL = "https://api.ouraring.com/oauth/token";
const API = "https://api.ouraring.com/v2/usercollection";
const SCOPES = "email personal daily heartrate tag workout session spo2 ring_configuration stress heart_health";
const TOK_KEY = "oura:tok";

type Tokens = { access: string; refresh: string; exp: number };

const redirectUri = (origin: string) => `${origin}/oura/callback`;

const html = (title: string, body: string, status = 200) =>
  new Response(
    `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title>` +
      `<body style="font-family:system-ui;background:#060a11;color:#e8f1ff;max-width:420px;margin:48px auto;padding:0 20px;line-height:1.5">${body}</body>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );

async function saveTokens(env: OuraEnv, t: Tokens) {
  await env.PLAID_KV.put(TOK_KEY, await encrypt(JSON.stringify(t), env.TOKEN_KEY));
}

async function loadTokens(env: OuraEnv): Promise<Tokens | null> {
  const box = await env.PLAID_KV.get(TOK_KEY);
  if (!box) return null;
  try {
    return JSON.parse(await decrypt(box, env.TOKEN_KEY));
  } catch {
    return null;
  }
}

async function tokenCall(env: OuraEnv, params: Record<string, string>): Promise<Tokens> {
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ ...params, client_id: env.OURA_CLIENT_ID || "", client_secret: env.OURA_CLIENT_SECRET || "" }),
  });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) throw new Error(`Oura sign-in failed (${res.status})`);
  return { access: data.access_token, refresh: data.refresh_token || "", exp: Date.now() + (Number(data.expires_in) || 86400) * 1000 };
}

/** A valid access token. Oura refresh tokens work once, so the new one is saved right away. */
async function accessToken(env: OuraEnv): Promise<string> {
  const t = await loadTokens(env);
  if (!t) throw new Error("not_connected");
  if (t.exp - Date.now() > 120000) return t.access;
  if (!t.refresh) throw new Error("not_connected");
  const fresh = await tokenCall(env, { grant_type: "refresh_token", refresh_token: t.refresh });
  await saveTokens(env, fresh);
  return fresh.access;
}

async function get(env: OuraEnv, token: string, path: string, params: Record<string, string>): Promise<any[]> {
  const res = await fetch(`${API}/${path}?${new URLSearchParams(params)}`, { headers: { Authorization: `Bearer ${token}` } });
  if (res.status === 401) throw new Error("not_connected");
  if (!res.ok) return [];
  const data: any = await res.json().catch(() => ({}));
  return Array.isArray(data.data) ? data.data : [];
}

const ymd = (ms: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date(ms));

/** Short summary for the Command Center: last 7 days of scores plus last night's details. */
export async function ouraSummary(env: OuraEnv): Promise<unknown> {
  if (!env.OURA_CLIENT_ID || !env.OURA_CLIENT_SECRET) return { connected: false, reason: "no_keys" };
  let token: string;
  try {
    token = await accessToken(env);
  } catch {
    return { connected: false, reason: "not_connected" };
  }
  const end = ymd(Date.now() + 86400000);
  const start = ymd(Date.now() - 8 * 86400000);
  const q = { start_date: start, end_date: end };
  const [sleepScores, readiness, activity, periods, stress] = await Promise.all([
    get(env, token, "daily_sleep", q),
    get(env, token, "daily_readiness", q),
    get(env, token, "daily_activity", q),
    get(env, token, "sleep", q),
    get(env, token, "daily_stress", q),
  ]);

  const days: Record<string, any> = {};
  const day = (d: string) => (days[d] ||= { date: d });
  for (const r of sleepScores) day(r.day).sleep = r.score;
  for (const r of readiness) {
    day(r.day).readiness = r.score;
    day(r.day).temp_dev = r.temperature_deviation ?? null;
  }
  for (const r of activity) {
    day(r.day).activity = r.score;
    day(r.day).steps = r.steps;
  }
  for (const r of stress) day(r.day).stress_min = Math.round((r.stress_high || 0) / 60);

  // Longest sleep period per day = the main night.
  const nights: Record<string, any> = {};
  for (const p of periods) {
    if (p.type && p.type !== "long_sleep") continue;
    const cur = nights[p.day];
    if (!cur || (p.total_sleep_duration || 0) > (cur.total_sleep_duration || 0)) nights[p.day] = p;
  }
  for (const [d, p] of Object.entries(nights)) {
    Object.assign(day(d), {
      sleep_hours: p.total_sleep_duration ? Math.round((p.total_sleep_duration / 3600) * 10) / 10 : null,
      hrv: p.average_hrv ?? null,
      lowest_hr: p.lowest_heart_rate ?? null,
      efficiency: p.efficiency ?? null,
      deep_min: p.deep_sleep_duration ? Math.round(p.deep_sleep_duration / 60) : null,
      rem_min: p.rem_sleep_duration ? Math.round(p.rem_sleep_duration / 60) : null,
      bedtime: p.bedtime_start || null,
    });
  }

  const list = Object.values(days).sort((a: any, b: any) => (a.date < b.date ? 1 : -1)).slice(0, 7);
  return { connected: true, today: list[0] || null, days: list };
}

// ---------------- routes: /oura/connect and /oura/callback ----------------

interface Deps {
  checkPassword: (env: any, request: Request, password: string) => Promise<boolean>;
  tooManyAttempts: (env: any, request: Request) => Promise<boolean>;
}

const form = (error = "") =>
  `<h1>Connect Oura</h1>${error ? `<p style="color:#ff8a8a">${escapeHtml(error)}</p>` : ""}` +
  `<form method="post" action="/oura/connect"><input type="password" name="password" placeholder="Owner password" autocomplete="current-password" required style="width:100%;padding:12px;margin:8px 0;border-radius:10px;border:1px solid #2a3a55;background:#0d1626;color:#fff">` +
  `<button style="width:100%;padding:12px;border-radius:10px;border:0;background:#22d3ee;color:#04121a;font-weight:700">Continue to Oura</button></form>`;

export async function handleOura(request: Request, env: OuraEnv, path: string, deps: Deps): Promise<Response> {
  const origin = new URL(request.url).origin;
  if (!env.OURA_CLIENT_ID || !env.OURA_CLIENT_SECRET) {
    return html("Oura", "<h1>Oura isn't set up yet</h1><p>Add OURA_CLIENT_ID and OURA_CLIENT_SECRET in Cloudflare, then try again.</p>", 503);
  }

  if (path === "/oura/connect" && request.method === "GET") return html("Connect Oura", form());

  if (path === "/oura/connect" && request.method === "POST") {
    if (await deps.tooManyAttempts(env, request)) return html("Locked", "<p>Too many wrong passwords. Try again in an hour.</p>", 429);
    const f = await request.formData();
    if (!(await deps.checkPassword(env, request, String(f.get("password") ?? "")))) return html("Connect Oura", form("Wrong password."), 401);
    const state = randomId(24);
    await env.PLAID_KV.put(`oura:state:${state}`, "1", { expirationTtl: 600 });
    const url = `${AUTHORIZE}?${new URLSearchParams({ response_type: "code", client_id: env.OURA_CLIENT_ID, redirect_uri: redirectUri(origin), scope: SCOPES, state })}`;
    return new Response(null, { status: 303, headers: { Location: url, "Cache-Control": "no-store" } });
  }

  if (path === "/oura/callback" && request.method === "GET") {
    const u = new URL(request.url);
    const state = u.searchParams.get("state") || "";
    const code = u.searchParams.get("code") || "";
    if (u.searchParams.get("error")) return html("Oura", "<h1>Oura said no</h1><p>You didn't approve access. Start again from /oura/connect.</p>", 400);
    if (!state || (await env.PLAID_KV.get(`oura:state:${state}`)) !== "1" || !code) {
      return html("Oura", "<h1>That link expired</h1><p>Start again from /oura/connect.</p>", 400);
    }
    await env.PLAID_KV.delete(`oura:state:${state}`);
    try {
      await saveTokens(env, await tokenCall(env, { grant_type: "authorization_code", code, redirect_uri: redirectUri(origin) }));
    } catch {
      return html("Oura", "<h1>Couldn't finish connecting</h1><p>Check the Client ID and Secret in Cloudflare, then try again.</p>", 502);
    }
    return html("Oura connected", "<h1>Oura connected ✅</h1><p>You can close this page. Jarvis can now read your sleep and recovery.</p>");
  }

  return html("Not found", "<p>Not found.</p>", 404);
}
