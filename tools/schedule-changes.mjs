// Spots schedule changes: compares the times on the site now with the ones saved on the last run.
// Used by send-push.mjs. No network and no files, so it can be tested on its own (tools/test-schedule-changes.mjs).
//   state.sched   : what the site said last time { "raceId|Session": UTC start, "raceId|": "start/end/status", "w:seriesId|Session": UTC start }
//   state.changes : changes to show on the site and send { id, title, kind, from, to, at, sent, series, world? }
//     kind: "time" (a session moved), "dates" (the weekend moved, no session times yet), "cancelled"
const HOUR = 3600000, DAY = 24 * HOUR;
const MIN_MOVE = 5 * 60000;   // ignore tidy-ups under 5 minutes
const HORIZON = 60 * DAY;     // no alert for races further out than this (the site still shows the tag)

export function snapshot(RAW, SESSIONS, WORLD_TIMES, now) {
  const out = {}, status = Object.fromEntries(RAW.map(r => [r[0], r[8] || ""]));
  const add = (prefix, list) => {
    const n = {}; for (const x of list || []) n[x[0]] = (n[x[0]] || 0) + 1;
    // two sessions with the same name can't be told apart, so they're left out; support races never get alerts
    for (const x of list || []) if (n[x[0]] === 1 && x[2] !== 1 && Date.parse(x[1]) > now - 6 * HOUR) out[`${prefix}|${x[0]}`] = x[1];
  };
  for (const [id, , , , , start, end] of RAW) if (Date.parse(end + "T23:59:59Z") > now - DAY) out[`${id}|`] = `${start}/${end}/${status[id]}`;
  for (const [id, list] of Object.entries(SESSIONS)) if (id in status && status[id] !== "cancelled") add(id, list);
  for (const [id, list] of Object.entries(WORLD_TIMES)) add("w:" + id, list);
  return out;
}

export function findChanges(prev, cur, RAW, now) {
  const EV = Object.fromEntries(RAW.map(r => [r[0], r])), out = [];
  for (const [key, was] of Object.entries(prev)) {
    const is = cur[key]; if (is === undefined || is === was) continue;
    const cut = key.indexOf("|"), id = key.slice(0, cut), title = key.slice(cut + 1), world = id.startsWith("w:");
    if (!title) {
      const [s0, e0, st0] = was.split("/"), [s1, e1, st1] = is.split("/");
      if (st1 === "cancelled") { if (st0 !== "cancelled") out.push({ id, title: "", kind: "cancelled", from: `${s0}/${e0}`, to: "", series: EV[id][1] }); }
      else if (s0 !== s1 || e0 !== e1) out.push({ id, title: "", kind: "dates", from: `${s0}/${e0}`, to: `${s1}/${e1}`, series: EV[id][1] });
      continue;
    }
    const a = Date.parse(was), b = Date.parse(is);
    if (!(b > now) || Math.abs(b - a) < MIN_MOVE) continue;
    // Directory series reuse names ("Race") from one round to the next: only a short move of a session that hasn't started counts.
    if (world && (a <= now || Math.abs(b - a) > 36 * HOUR)) continue;
    out.push(Object.assign({ id: world ? id.slice(2) : id, title, kind: "time", from: was, to: is, series: world ? id.slice(2) : EV[id][1] }, world ? { world: true } : {}));
  }
  // New session times already say it: skip the "dates" line for the same race.
  const timed = new Set(out.filter(c => c.kind === "time" && !c.world).map(c => c.id));
  return out.filter(c => c.kind !== "dates" || !timed.has(c.id));
}

const same = (a, b) => a.id === b.id && a.title === b.title && a.kind === b.kind && !!a.world === !!b.world;
export function mergeChanges(list, found, now) {
  let out = (list || []).slice();
  for (const c of found) {
    if (c.kind === "cancelled") out = out.filter(x => x.id !== c.id || x.world);
    const i = out.findIndex(x => same(x, c)), old = i >= 0 ? out[i] : null;
    const next = { ...c, at: new Date(now).toISOString(), sent: false };
    if (old && !old.sent) next.from = old.from; // nobody was told about the step in between
    if (old) out.splice(i, 1);
    if (next.from !== next.to) out.push(next);  // moved and moved back before anyone was told: nothing to say
  }
  // Drop what's over: a day after the session, or two days after the race weekend.
  return out.filter(c => whenOf(c) > now - (c.kind === "time" ? DAY : 2 * DAY));
}
const whenOf = c => c.kind === "time" ? Date.parse(c.to) : Date.parse((c.to || c.from).split("/")[1] + "T23:59:59Z");
const soonest = c => c.kind === "time" ? Math.min(Date.parse(c.from), Date.parse(c.to)) : Date.parse((c.to || c.from).split("/")[0] + "T12:00:00Z");
export const tooFar = (c, now) => soonest(c) - now > HORIZON;

// The site is updated late at night, so changes wait for 8 AM–10 PM Central unless the session is within 12 hours.
export function dueChanges(list, now) {
  const h = +new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hour: "numeric", hourCycle: "h23" }).format(new Date(now));
  return (list || []).filter(c => !c.sent && !tooFar(c, now) && ((h >= 8 && h < 22) || soonest(c) - now < 12 * HOUR));
}

// One person's alerts. mine: that person's changes; nameOf(c) → { series, event }.
export function changeAlerts(mine, tz, nameOf, site) {
  let zone = "America/Chicago"; try { if (tz) { new Intl.DateTimeFormat("en-US", { timeZone: tz }); zone = tz; } } catch (e) {}
  const day = new Intl.DateTimeFormat("en-US", { timeZone: zone, weekday: "short", month: "short", day: "numeric" });
  const time = new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" });
  const timeZ = new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit", timeZoneName: "short" });
  const d1 = iso => day.format(new Date(iso)), dates = r => { const f = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric" }), [a, b] = r.split("/").map(x => f.format(new Date(x + "T12:00:00Z"))); return a === b ? a : `${a}–${b.split(" ")[0] === a.split(" ")[0] ? b.split(" ")[1] : b}`; };
  const groups = new Map();
  for (const c of mine) { const k = (c.world ? "w:" : "") + c.id; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(c); }
  const stamp = cs => cs.map(c => c.at).sort().pop();
  if (groups.size > 2) {
    const names = [...groups.values()].map(g => { const n = nameOf(g[0]); return n.event ? `${n.series} ${n.event}` : n.series; });
    return [{ title: `⏰ ${groups.size} race weekends changed`, body: names.slice(0, 3).join(" · ") + (names.length > 3 ? ` +${names.length - 3} more` : "") + ". Tap for the new times.", url: site + "#calendar", tag: "change:many:" + stamp(mine) }];
  }
  return [...groups.values()].map(g => {
    const cancelled = g.find(c => c.kind === "cancelled"), c = cancelled || g[g.length - 1], n = nameOf(c); // the last session is the main race
    const url = site + (c.world ? "?series=" : "?race=") + encodeURIComponent(c.id), tag = `change:${c.id}:${stamp(g)}`;
    if (cancelled) return { title: `❌ ${n.series}: ${n.event} is off`, body: `It was set for ${dates(c.from)}. Tap for the calendar.`, url, tag };
    if (c.kind === "dates") return { title: `⏰ ${n.series}: new dates`, body: `${n.event} is now ${dates(c.to)} (was ${dates(c.from)}).`, url, tag };
    const sameDay = d1(c.from) === d1(c.to), more = g.length - 1;
    const what = n.event && !/^(race|grand prix)$/i.test(c.title) && !n.event.includes(c.title) && !c.title.includes(n.event) ? `${n.event} ${c.title}` : (n.event && /^(race|grand prix)$/i.test(c.title) ? n.event : c.title);
    return { title: `⏰ ${n.series}: new start time`, body: `${what} is now ${d1(c.to)}, ${timeZ.format(new Date(c.to))} (was ${sameDay ? "" : d1(c.from) + ", "}${time.format(new Date(c.from))}).${more ? ` ${more} more session${more > 1 ? "s" : ""} changed.` : ""}`, url, tag };
  });
}
