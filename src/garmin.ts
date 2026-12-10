// Garmin Connect Personal API (read-only). The personal API key is a Worker secret (GARMIN_API_KEY);
// it is exchanged for a 24-hour access token, cached in memory only.

export interface GarminEnv {
  GARMIN_API_KEY?: string;
}

const HOST = "https://personal.connectapi.garmin.com";
const TOKEN_URL = `${HOST}/personalapitoken-service/personal-api/personal-api-key/token`;

let cached: { token: string; exp: number } | null = null;

async function getToken(key: string): Promise<string> {
  if (cached && cached.exp > Date.now() + 60_000) return cached.token;
  const res = await fetch(TOKEN_URL, { method: "POST", headers: { Authorization: `ApiKey ${key}` } });
  if (!res.ok) {
    const body = (await res.text().catch(() => "")).replace(/\s+/g, " ").slice(0, 120);
    throw new Error(`Garmin token request failed (HTTP ${res.status}) ${body}`.trim());
  }
  let text = (await res.text()).trim();
  if (text.startsWith("{")) {
    try {
      const j = JSON.parse(text);
      text = String(j.access_token || j.token || j.accessToken || "");
    } catch {
      /* keep text */
    }
  }
  text = text.replace(/^"|"$/g, "");
  if (!text) throw new Error("Garmin returned no token.");
  cached = { token: text, exp: Date.now() + 23 * 3600_000 };
  return text;
}

async function api(token: string, path: string): Promise<any> {
  const res = await fetch(`${HOST}${path}`, { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } });
  if (!res.ok) throw new Error(`${path.split("?")[0]} -> ${res.status}`);
  return res.json();
}

const pick = (o: any, keys: string[]): any => {
  if (!o || typeof o !== "object") return null;
  for (const k of keys) if (o[k] != null) return o[k];
  return null;
};
const round = (n: any, d = 0) => (typeof n === "number" && isFinite(n) ? Math.round(n * 10 ** d) / 10 ** d : null);

function pacificDate(offsetDays = 0): string {
  const d = new Date(Date.now() + offsetDays * 86400_000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(d);
}

export async function garminSummary(env: GarminEnv) {
  if (!env.GARMIN_API_KEY) return { connected: false, reason: "no_key" };
  let token: string;
  try {
    token = await getToken(env.GARMIN_API_KEY);
  } catch (e: any) {
    return { connected: false, reason: "auth_failed", error: String(e?.message || e) };
  }
  const today = pacificDate(0);
  const start = pacificDate(-6);
  const errors: string[] = [];
  const settle = async <T>(p: Promise<T>, label: string): Promise<T | null> => {
    try {
      return await p;
    } catch (e: any) {
      errors.push(String(e?.message || label));
      return null;
    }
  };
  const [dailies, sleep, acts] = await Promise.all([
    settle(api(token, `/usersummary-service/v2/dailysummaries?startDate=${start}&endDate=${today}`), "daily"),
    settle(api(token, `/sleep-service/sleep/dailySleep?date=${today}`), "sleep"),
    settle(api(token, `/activitylist-service/activities/search/activities?start=0&limit=100`), "acts"),
  ]);
  const dayList: any[] = Array.isArray(dailies) ? dailies : Array.isArray((dailies as any)?.dailySummaries) ? (dailies as any).dailySummaries : Array.isArray((dailies as any)?.summaries) ? (dailies as any).summaries : [];
  const days = dayList
    .map((d) => ({
      date: pick(d, ["calendarDate", "date", "summaryDate"]),
      steps: round(pick(d, ["totalSteps", "steps"])),
      resting_hr: round(pick(d, ["restingHeartRate", "restingHeartRateInBeatsPerMinute"])),
      body_battery_high: round(pick(d, ["bodyBatteryHighestValue", "bodyBatteryChargedValue"])),
      body_battery_low: round(pick(d, ["bodyBatteryLowestValue"])),
      stress_avg: round(pick(d, ["averageStressLevel", "avgStressLevel"])),
      intensity_min: round((pick(d, ["moderateIntensityMinutes"]) || 0) + 2 * (pick(d, ["vigorousIntensityMinutes"]) || 0)),
    }))
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const sl: any = (sleep as any)?.dailySleepDTO || sleep || {};
  const secs = pick(sl, ["sleepTimeSeconds", "durationInSeconds"]);
  const score = pick(sl, ["sleepScores"])?.overall?.value ?? pick(sl, ["sleepScore", "overallScore"]);
  const actList: any[] = Array.isArray(acts) ? acts : Array.isArray((acts as any)?.activities) ? (acts as any).activities : [];
  const isRun = (a: any) => /run/i.test(String(pick(a?.activityType, ["typeKey"]) || pick(a, ["activityType"]) || ""));
  const dateOf = (a: any) => String(pick(a, ["startTimeLocal", "startTimeGMT", "startTime"]) || "").slice(0, 10);
  const dow = (new Date(today + "T12:00:00Z").getUTCDay() + 6) % 7; // Monday = 0
  const weekStart = pacificDate(-dow);
  const monthStart = today.slice(0, 8) + "01";
  const sumMiles = (from: string) => round(actList.filter((a) => isRun(a) && dateOf(a) >= from).reduce((t, a) => t + (Number(pick(a, ["distance"])) || 0) / 1609.344, 0), 1);
  const run_miles = { week: sumMiles(weekStart), month: sumMiles(monthStart), last7: sumMiles(pacificDate(-6)), runs_this_week: actList.filter((a) => isRun(a) && dateOf(a) >= weekStart).length, longest_month: round(Math.max(0, ...actList.filter((a) => isRun(a) && dateOf(a) >= monthStart).map((a) => (Number(pick(a, ["distance"])) || 0) / 1609.344)), 1) };
  const activities = actList.filter(isRun).slice(0, 8).map((a) => ({
    name: pick(a, ["activityName", "name"]),
    type: pick(a?.activityType, ["typeKey"]) || pick(a, ["activityType"]),
    start: pick(a, ["startTimeLocal", "startTimeGMT", "startTime"]),
    miles: round((pick(a, ["distance"]) || 0) / 1609.344, 2),
    minutes: round((pick(a, ["duration", "elapsedDuration"]) || 0) / 60),
    avg_hr: round(pick(a, ["averageHR", "averageHeartRate"])),
    vo2: round(pick(a, ["vO2MaxValue", "vo2MaxValue"]), 1),
    aerobic_te: round(pick(a, ["aerobicTrainingEffect"]), 1),
    anaerobic_te: round(pick(a, ["anaerobicTrainingEffect"]), 1),
    cadence: round(pick(a, ["averageRunningCadenceInStepsPerMinute", "averageRunCadence"])),
    calories: round(pick(a, ["calories"])),
  }));
  const maxmet: any = await settle(api(token, `/metrics-service/metrics/maxmet/daily/${pacificDate(-90)}/${today}`), "maxmet");
  const mmList: any[] = Array.isArray(maxmet) ? maxmet : maxmet ? [maxmet] : [];
  const mm: any = mmList[mmList.length - 1];
  const vo2FromMetrics = round(pick(mm?.generic ?? mm, ["vo2MaxPreciseValue", "vo2MaxValue", "vO2MaxValue"]), 1);
  const vo2FromRuns = (actList.filter(isRun).map((a) => round(pick(a, ["vO2MaxValue", "vo2MaxValue"]), 1)).find((v) => v != null) as number | null) ?? null;
  const scores = { vo2max: vo2FromMetrics ?? vo2FromRuns, last_aerobic_te: activities[0]?.aerobic_te ?? null, last_anaerobic_te: activities[0]?.anaerobic_te ?? null };
  return {
    connected: true,
    scores,
    today: days.find((d) => d.date === today) || days[days.length - 1] || null,
    days,
    sleep: { hours: secs ? round(secs / 3600, 1) : null, score: round(score) },
    run_miles,
    activities,
    errors,
    debug: { fetched: actList.length, types: [...new Set(actList.map((a) => String(pick(a?.activityType, ["typeKey"]) || typeof a?.activityType === "string" ? a.activityType : "?")))].slice(0, 6), maxmet_keys: mm ? Object.keys(mm).slice(0, 8) : [], keys: actList[0] ? Object.keys(actList[0]).slice(0, 12) : [], acts_shape: Array.isArray(acts) ? "array" : typeof acts },
  };
}
