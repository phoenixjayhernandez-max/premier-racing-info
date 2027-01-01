// Sends lock-screen push notifications to phones that turned them on in the app.
// Run by GitHub Actions every 15 minutes (.github/workflows/push.yml). Needs the PUSH_SECRET repository secret.
//   Starting soon : a session of a followed series is coming up. Each person picks when (prefs.leads, minutes):
//                   15, 45 (the default), 120 or 1440 (a day before), one or more. And per series:
//                   race (races only), quali (qualifying, sprints and races) or all (every session, the default).
//                   Series from the Series tab get alerts from WORLD_TIMES when their start times are posted.
//   Live now      : a race (not practice/qualifying) has just started
//   Time changed  : a session, race weekend or cancellation changed on the site since the last run (tools/schedule-changes.mjs).
//                   Sent 8 AM–10 PM Central unless the session is within 12 hours. The site reads schedule-changes.json for its "Updated" tags.
//   Results       : a new winner, pole or session result was added to the app
//   This weekend  : Thursday from 5 PM Central, one summary of the weekend's races in the person's series and time zone
//   Results recap : Sunday from 10:45 PM Central (after the results update) until Monday noon, the weekend's winners in the person's series
//   Favorite news : a new headline names one of the person's favorite drivers or teams (off by default)
// Subscriptions and the sending key live in Supabase and are read through a function that checks PUSH_SECRET.
// push-state.json remembers what was already sent so nobody gets the same alert twice.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import webpush from "web-push";
import { snapshot, findChanges, mergeChanges, dueChanges, changeAlerts } from "./schedule-changes.mjs";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const grab = (re, what, fallback) => { const m = html.match(re); if (!m) { if (fallback !== undefined) return fallback; throw new Error("Couldn't find " + what); } return Function(`return (${m[1]})`)(); };
const RAW = grab(/const RAW = (\[[\s\S]*?\n\]);/, "RAW");
const SESSIONS = grab(/const SESSIONS = (\{[\s\S]*?\n\});/, "SESSIONS");
const FULL = grab(/const SERIES_FULL = (\{[^\n]*\});/, "SERIES_FULL");
const SHORT = grab(/const SERIES = (\{[^\n]*\});/, "SERIES");
const WINNERS = grab(/const WINNERS = (\{[\s\S]*?\n\});/, "WINNERS", {});
const WORLD_TIMES = grab(/const WORLD_TIMES = (\{[\s\S]*?\n\});/, "WORLD_TIMES", {});
const WORLD_SHORT = (() => { try { const w = {}; Function("window", fs.readFileSync(path.join(root, "world.js"), "utf8"))(w); return Object.fromEntries(w.WORLD.series.map(x => [x.id, x.short || x.name])); } catch (e) { return {}; } })();
const APP_TO_WORLD = grab(/const APP_TO_WORLD = (\{[^\n]*\});/, "APP_TO_WORLD", {});
const MORE_STATS = grab(/const MORE_STATS = (\{[\s\S]*?\n\});/, "MORE_STATS", {});
const WINNERS_LIVE = grab(/const WINNERS_LIVE = (\{[\s\S]*?\});/, "WINNERS_LIVE", {});
const SUPABASE_URL = process.env.SUPABASE_URL_TEST || grab(/const SUPABASE_URL = ("[^"]*");/, "SUPABASE_URL");
const SUPABASE_KEY = grab(/const SUPABASE_ANON_KEY = ("[^"]*");/, "SUPABASE_ANON_KEY");
const SITE = "https://premierracinginfo.com/";
const SECRET = process.env.PUSH_SECRET;
const TEST = process.env.PUSH_TEST === "true";
if (!SECRET) { console.log("PUSH_SECRET isn't set yet. Add it in GitHub → Settings → Secrets and variables → Actions."); process.exit(0); }

const statePath = path.join(root, "push-state.json");
const state = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, "utf8")) : { sent: {} };
const now = process.env.PUSH_NOW ? Date.parse(process.env.PUSH_NOW) : Date.now(); // PUSH_NOW only for testing
const EV = Object.fromEntries(RAW.map(([id, s, name, circuit, loc, start, end, tags, status]) => [id, { id, s, name, circuit, end, status }]));
// Results only go out while they're news. Sent keys are forgotten after 30 days, so without this old winners were sent again every month.
const recentRace = e => now - Date.parse(e.end + "T23:59:59Z") < 10 * 86400000;

// ---- Work out what to announce ----
const alerts = []; // {key, type, series, title, body, url}
const isRace = t => /race|grand prix|\bhours?\b|feature|sprint(?! qualifying| shootout)/i.test(t) && !/practice|qualifying|shootout|warm/i.test(t);
const kindOf = t => isRace(t) ? "race" : /qualif|shootout|pole|sprint/i.test(t) ? "quali" : "practice";
// Alert lead times in minutes. Each one is its own alert (sent once), so a person who picks
// both "day before" and "15 min" gets two. A late run still sends it, with the real time left.
const LEADS = [15, 45, 120, 1440];
// Races named after themselves ("Rolex 24 at Daytona", "Daytona 500", "The Clash") are the weekend's last main session.
const NAMED_RACES = new Set(Object.entries(SESSIONS).map(([id, list]) => { const x = list.filter(v => !v[2]).pop(); return x && !/practice|qualif|shootout|hyperpole|warm|test/i.test(x[0]) ? `${id}|${x[0]}` : ""; }));
const raceIn = (id, title) => isRace(title) || NAMED_RACES.has(`${id}|${title}`);
const levelAllows = (level, kind) => level === "all" || kind === "race" || (level === "quali" && kind === "quali");
for (const [id, list] of Object.entries(SESSIONS)) {
  const e = EV[id]; if (!e || e.status === "cancelled") continue;
  for (const [title, iso, support] of list) {
    if (support) continue;
    const t = Date.parse(iso), mins = Math.round((t - now) / 60000);
    for (const L of LEADS) if (mins > 0 && mins <= L) alerts.push({ key: `soon${L === 45 ? "" : L}:${id}:${title}`, type: "soon", lead: L, iso, kind: raceIn(id, title) ? "race" : kindOf(title), series: e.s, name: SHORT[e.s] || e.s, what: title, title: `${SHORT[e.s] || e.s}: ${title} in ${mins} min`, body: `${e.name} · ${e.circuit}. Tap for times and where to watch.`, url: SITE + "#weekend" });
    if (raceIn(id, title) && mins <= 0 && mins >= -25) alerts.push({ key: `live:${id}:${title}`, type: "live", kind: "race", series: e.s, title: `🟢 ${SHORT[e.s] || e.s} is live`, body: `${e.name}: ${title} has started. Tap to watch.`, url: SITE + "#weekend" });
  }
}
// Other series (Series tab): start times posted in WORLD_TIMES. Only sent to people who picked that series.
for (const [wid, list] of Object.entries(WORLD_TIMES)) {
  const nm = WORLD_SHORT[wid] || wid;
  for (const [title, iso] of list || []) {
    const t = Date.parse(iso), mins = Math.round((t - now) / 60000);
    for (const L of LEADS) if (mins > 0 && mins <= L) alerts.push({ key: `soon${L === 45 ? "" : L}:w:${wid}:${title}:${iso}`, type: "soon", lead: L, iso, kind: kindOf(title), series: wid, world: true, name: nm, what: title, title: `${nm}: ${title} in ${mins} min`, body: "Tap for times and where to watch.", url: SITE + "?series=" + wid });
    if (isRace(title) && mins <= 0 && mins >= -25) alerts.push({ key: `live:w:${wid}:${title}:${iso}`, type: "live", kind: "race", series: wid, world: true, title: `🟢 ${nm} is live`, body: `${title} has started. Tap to watch.`, url: SITE + "?series=" + wid });
  }
}
// Spoiler-free series (prefs.spoil, world.js ids) get "quiet" instead: no winner. quiet: null = not sent at all
// (pole and mid-race updates are only news with the name in them).
const QUIET = "The result is in. Tap when you're ready to see it.";
const spoilSet = p => new Set(Array.isArray(p.spoil) ? p.spoil : []);
const isQuiet = (set, series) => set.has(APP_TO_WORLD[series] || series);
for (const [id, w] of Object.entries(WINNERS)) {
  const e = EV[id]; if (!e || !recentRace(e)) continue;
  alerts.push({ key: `win:${id}`, type: "result", series: e.s, title: `🏁 ${SHORT[e.s] || e.s}: ${e.name}`, body: `Won by ${w}. Tap for the full results.`, url: SITE + "#standings", quiet: { title: `${SHORT[e.s] || e.s}: ${e.name}`, body: QUIET, url: SITE + "?race=" + id } });
}
for (const [id, w] of Object.entries(WINNERS_LIVE)) {
  const e = EV[id]; if (!e || !w || !recentRace(e)) continue;
  alerts.push({ key: `wl:${id}:${w}`, type: "result", series: e.s, title: `${SHORT[e.s] || e.s}: ${e.name}`, body: `${w}. Tap for the latest order.`, url: SITE + "#weekend", quiet: null });
}
// ---- Thursday "this weekend" summary (sent once per weekend, Thu 5 PM Central until Fri noon) ----
const CT_PARTS = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "short", hour: "numeric", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(now)).map(p => [p.type, p.value]));
const ctDate = `${CT_PARTS.year}-${CT_PARTS.month}-${CT_PARTS.day}`, ctHour = +CT_PARTS.hour;
const addDays = (s, n) => { const d = new Date(s + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const weekWindow = (CT_PARTS.weekday === "Thu" && ctHour >= 17) || (CT_PARTS.weekday === "Fri" && ctHour < 12);
const weekFri = CT_PARTS.weekday === "Thu" ? addDays(ctDate, 1) : ctDate, weekSun = addDays(weekFri, 2);
const weekRaces = []; // {series, name, iso}
if (weekWindow) {
  const inWeekend = iso => { const d = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(new Date(iso)); return d >= weekFri && d <= weekSun; };
  for (const [id, s, name, circuit, loc, start, end, tags, status] of RAW) {
    if (status === "cancelled" || start > weekSun || end < weekFri) continue;
    const list = (SESSIONS[id] || []).filter(x => !x[2]);
    const main = list[list.length - 1];
    weekRaces.push({ series: s, label: `${SHORT[s] || s} ${name.replace(/Grand Prix/, "GP")}`, iso: main && inWeekend(main[1]) ? main[1] : null, start });
  }
  for (const [wid, list] of Object.entries(WORLD_TIMES)) {
    const hits = (list || []).filter(([t, iso]) => inWeekend(iso) && isRace(t));
    if (hits.length) weekRaces.push({ series: wid, world: true, label: WORLD_SHORT[wid] || wid, iso: hits[hits.length - 1][1], start: weekFri });
  }
  weekRaces.sort((a, b) => (a.iso || a.start + "T23:59Z").localeCompare(b.iso || b.start + "T23:59Z"));
}
const weekKey = `week:${weekFri}`;
function weekAlert(seriesSet, tz){
  const mine = weekRaces.filter(r => seriesSet ? seriesSet.has(r.series) : !r.world);
  if (!mine.length) return null;
  let zone = "America/Chicago"; try { if (tz) { new Intl.DateTimeFormat("en-US", { timeZone: tz }); zone = tz; } } catch (e) {}
  const f = new Intl.DateTimeFormat("en-US", { timeZone: zone, weekday: "short", hour: "numeric", minute: "2-digit" });
  const tzName = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "short" }).formatToParts(new Date(now)).find(p => p.type === "timeZoneName")?.value || "";
  const parts = mine.map(r => r.iso ? `${r.label} ${f.format(new Date(r.iso)).replace(":00", "")}` : `${r.label} (times TBA)`);
  let body = parts.join(" · ");
  if (body.length > 170) { let out = ""; let i = 0; for (; i < parts.length && (out + parts[i]).length < 140; i++) out += (i ? " · " : "") + parts[i]; body = `${out} +${parts.length - i} more`; }
  const n = mine.length;
  return { title: `🏁 ${n} race${n === 1 ? "" : "s"} this weekend`, body: `${body}${tzName ? ` (${tzName})` : ""}`, url: SITE + "#weekend", tag: weekKey };
}

// ---- Sunday night "weekend results" (once per weekend, Sun 10:45 PM Central until Mon noon) ----
const recapWindow = (CT_PARTS.weekday === "Sun" && (ctHour > 22 || (ctHour === 22 && +new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", minute: "numeric" }).format(new Date(now)) >= 45))) || (CT_PARTS.weekday === "Mon" && ctHour < 12);
const recapSun = CT_PARTS.weekday === "Sun" ? ctDate : addDays(ctDate, -1), recapFri = addDays(recapSun, -2), recapMon = addDays(recapSun, 1);
const recapKey = `recap:${recapSun}`;
const recapRaces = []; // {series, world, label, win}
const shortWin = w => String(w).split(/,| \(| · /)[0].trim();
const MON3 = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
if (recapWindow) {
  for (const [id, s, name, circuit, loc, start, end, tags, status] of RAW) {
    if (status === "cancelled" || end < recapFri || end > recapMon || !WINNERS[id]) continue;
    recapRaces.push({ series: s, label: `${SHORT[s] || s} ${name.replace(/Grand Prix/, "GP")}`, win: shortWin(WINNERS[id]) });
  }
  // Directory series: latest race in MORE_STATS dated inside the weekend ("Sandown · Nov 13–15")
  const yr = recapSun.slice(0, 4);
  for (const [wid, st] of Object.entries(MORE_STATS)) {
    const r = st && st.race, m = r && /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? (\d{1,2})(?:\s*[–-]\s*(\d{1,2}))?/.exec(r.where || "");
    if (!m) continue;
    const d = `${yr}-${String(MON3.indexOf(m[1].toLowerCase()) + 1).padStart(2, "0")}-${String(m[3] || m[2]).padStart(2, "0")}`;
    if (d < recapFri || d > recapMon || recapRaces.some(x => !x.world && APP_TO_WORLD[x.series] === wid)) continue;
    const first = String(r.note || "").split(/(?<=\.)\s/)[0];
    recapRaces.push({ series: wid, world: true, label: `${WORLD_SHORT[wid] || wid} ${r.name.replace(/ \(.*\)$/, "")}`, win: first.length < 90 ? first.replace(/\.$/, "") : "" });
  }
}
function recapAlert(seriesSet, hide = new Set()){
  const mine = recapRaces.filter(r => r.win && (seriesSet ? seriesSet.has(r.series) : !r.world));
  if (!mine.length) return null;
  const parts = mine.map(r => isQuiet(hide, r.series) ? `${r.label}: result is in` : `${r.label}: ${r.win}`);
  let body = parts.join(" · ");
  if (body.length > 170) { let out = ""; let i = 0; for (; i < parts.length && (out + parts[i]).length < 140; i++) out += (i ? " · " : "") + parts[i]; body = `${out} +${parts.length - i} more`; }
  return { title: "🏆 Weekend results", body, url: SITE + "#recap", tag: recapKey };
}

let news = [];
try { news = JSON.parse(fs.readFileSync(path.join(root, "news.json"), "utf8")).items || []; } catch (e) {}
news = news.filter(x => now - Date.parse(x.time) < 3 * 3600000);

// First run: remember everything that already exists so nobody gets a flood of old alerts.
if (!state.seeded) {
  for (const a of alerts) if (a.type === "result") state.sent[a.key] = new Date().toISOString();
  for (const x of news) state.sent["news:" + x.link] = new Date().toISOString();
  state.seeded = true;
}
// ---- Schedule changes since the last run (the first run only takes the snapshot) ----
const sched = snapshot(RAW, SESSIONS, WORLD_TIMES, now);
const found = state.sched ? findChanges(state.sched, sched, RAW, now) : [];
state.sched = sched;
state.changes = mergeChanges(state.changes, found, now);
for (const c of found) if (c.kind === "time" && !c.world) { // a moved session gets its reminders again at the new time
  const mins = (Date.parse(c.to) - now) / 60000;
  for (const L of LEADS) if (mins > L) delete state.sent[`soon${L === 45 ? "" : L}:${c.id}:${c.title}`];
  delete state.sent[`live:${c.id}:${c.title}`];
}
const changesDue = dueChanges(state.changes, now);
const changeName = c => c.world ? { series: WORLD_SHORT[c.id] || c.id, event: "" } : { series: SHORT[c.series] || c.series, event: (EV[c.id] || {}).name || "" };
if (found.length) console.log(`${found.length} schedule changes: ${found.map(c => `${c.id} ${c.title || c.kind}`).join(", ")}`);
const fresh = alerts.filter(a => !state.sent[a.key]);
const weekDue = weekRaces.length > 0 && !state.sent[weekKey];
const recapDue = recapRaces.some(r => r.win) && !state.sent[recapKey];
const freshNews = news.filter(x => !state.sent["news:" + x.link]);

// ---- Load subscriptions ----
async function rpc(fn, body){
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: SUPABASE_KEY, authorization: `Bearer ${SUPABASE_KEY}`, "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`${fn}: HTTP ${r.status} ${await r.text()}`);
  return r.status === 204 ? null : r.json();
}
// Keep prediction lock times in Supabase in sync with race start times (picks lock when the Grand Prix starts).
try {
  const locks = {};
  for (const [id, ser, name, circ, loc, start, end, tags, status] of RAW) {
    if (ser !== "f1" || status === "cancelled") continue;
    const gp = (SESSIONS[id] || []).find(x => /grand prix/i.test(x[0]) && !x[2]);
    const t = gp ? new Date(gp[1]) : new Date(end + "T12:00:00Z");
    if (t.getTime() > now) locks["f1:" + id] = t.toISOString();
  }
  const seasonRace = (html.match(/const SEASON_LOCK_RACE = "([^"]+)"/) || [])[1];
  if (seasonRace && locks["f1:" + seasonRace]) locks["f1:season"] = locks["f1:" + seasonRace];
  const n = await rpc("set_pick_locks", { p_secret: SECRET, p_locks: locks });
  state.lockSync = { at: new Date().toISOString(), result: n, races: Object.keys(locks).length };
  if (n === -1) console.log("Lock sync: secret not accepted");
} catch (e) { state.lockSync = { at: new Date().toISOString(), error: String(e.message).slice(0, 160) }; console.log("Lock sync skipped:", String(e.message).slice(0, 120)); }
if (!fresh.length && !freshNews.length && !weekDue && !changesDue.length && !TEST) { save(); console.log("Nothing new to send"); process.exit(0); }
const cfg = await rpc("get_push_config", { p_secret: SECRET });
if (!cfg || !cfg.vapid_private) { console.log("Supabase didn't return the push settings. Check that setup/push.sql was run and PUSH_SECRET matches."); process.exit(1); }
webpush.setVapidDetails("mailto:premier-racing-info@users.noreply.github.com", cfg.vapid_public, cfg.vapid_private);
const subs = cfg.subs || [];
console.log(`${subs.length} phones, ${fresh.length} new alerts, ${freshNews.length} new headlines`);

const gone = [];
let sentCount = 0, failCount = 0;
async function send(sub, { ttl = 3600, ...payload }){
  try {
    await webpush.sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, JSON.stringify(payload), { TTL: ttl, urgency: "high" });
    sentCount++;
  } catch (e) {
    if (e.statusCode === 404 || e.statusCode === 410) gone.push(sub.endpoint);
    else { failCount++; state.lastError = String(e.statusCode || "") + " " + String(e.body || e.message || "").slice(0, 200); } console.log("Send failed:", e.statusCode || "", (e.body || e.message || "").toString().slice(0, 120));
  }
}
for (const sub of subs) {
  const p = sub.prefs || {};
  const types = Object.assign({ week: true, change: true, soon: true, live: true, result: true, news: false }, p.types || {});
  const series = Array.isArray(p.series) && p.series.length ? new Set(p.series) : null;
  const favNames = (p.favs || []).filter(n => n && n.length > 3);
  const hide = spoilSet(p);
  const out = [];
  if (TEST) out.push({ title: "Premier Racing Info", body: "Notifications are working. You'll get race alerts here.", url: SITE, tag: "test" });
  const level = p.level || {};
  const leads = Array.isArray(p.leads) && p.leads.length ? p.leads.map(Number) : [45];
  for (const a of fresh) {
    if (!types[a.type]) continue;
    if (series ? !series.has(a.series) : a.world) continue; // no picks = every app series, none of the others
    if (a.kind && !levelAllows(level[a.series] || (series ? "all" : "race"), a.kind)) continue; // no picks = races only
    if (a.lead && !leads.includes(a.lead)) continue;
    // Longer lead times say the clock time in the person's zone instead of "in 1,380 min".
    const title = a.lead >= 120 ? `${a.name}: ${a.what} ${clock(a.iso, p.tz)}` : a.title;
    if (a.type === "result" && isQuiet(hide, a.series)) { if (a.quiet) out.push({ ...a.quiet, tag: a.key }); continue; }
    out.push({ title, body: a.body, url: a.url, tag: a.key });
  }
  if (types.change !== false && changesDue.length) {
    const mine = changesDue.filter(c => (series ? series.has(c.series) : !c.world) && (c.kind !== "time" || levelAllows(level[c.series] || (series ? "all" : "race"), !c.world && raceIn(c.id, c.title) ? "race" : kindOf(c.title))));
    if (mine.length) out.unshift(...changeAlerts(mine, p.tz, changeName, SITE).map(a => ({ ...a, ttl: 12 * 3600 })));
  }
  if (weekDue && types.week !== false) { const w = weekAlert(series, p.tz); if (w) out.unshift(w); }
  if (recapDue && types.week !== false) { const r = recapAlert(series, hide); if (r) out.unshift(r); }
  if (types.news && favNames.length) {
    const hit = freshNews.find(x => !(x.tags || []).some(t => hide.has(t)) && favNames.some(n => x.title.includes(n)));
    if (hit) out.push({ title: `📰 ${hit.source}`, body: hit.title, url: hit.link, tag: "news:" + hit.link });
  }
  for (const pl of out.slice(0, 4)) await send(sub, pl);
}
for (const a of fresh) state.sent[a.key] = new Date().toISOString();
for (const x of freshNews) state.sent["news:" + x.link] = new Date().toISOString();
for (const c of changesDue) c.sent = true;
if (weekDue) state.sent[weekKey] = new Date().toISOString();
if (recapDue) state.sent[recapKey] = new Date().toISOString();
if (gone.length) await rpc("drop_push_subs", { p_secret: SECRET, p_endpoints: gone }).catch(e => console.log(e.message));
state.lastRun = { at: new Date().toISOString(), phones: subs.length, sent: sentCount, failed: failCount, expired: gone.length, test: TEST };
save();
console.log(`Sent ${sentCount} notifications; removed ${gone.length} expired phones`);

function clock(iso, tz){
  let zone = "America/Chicago"; try { if (tz) { new Intl.DateTimeFormat("en-US", { timeZone: tz }); zone = tz; } } catch (e) {}
  const f = new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit", timeZoneName: "short" });
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: zone });
  const d = day.format(new Date(iso)), today = day.format(new Date(now)), tmrw = day.format(new Date(now + 86400000));
  const when = d === today ? "today" : d === tmrw ? "tomorrow" : new Intl.DateTimeFormat("en-US", { timeZone: zone, weekday: "long" }).format(new Date(iso));
  return `${when} at ${f.format(new Date(iso)).replace(":00", "")}`;
}
function save(){
  // forget entries older than 30 days
  for (const [k, t] of Object.entries(state.sent)) if (now - Date.parse(t) > 30 * 86400000) delete state.sent[k];
  fs.writeFileSync(statePath, JSON.stringify(state, null, 0));
  // What the site shows as "Updated" tags
  const items = (state.changes || []).map(({ id, title, kind, from, to, at, world }) => ({ id, title, kind, from, to, at, ...(world ? { world } : {}) }));
  fs.writeFileSync(path.join(root, "schedule-changes.json"), JSON.stringify({ items }) + "\n");
}
