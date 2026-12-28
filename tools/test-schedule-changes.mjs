// node tools/test-schedule-changes.mjs : checks the schedule-change rules with made-up data (sends nothing).
import assert from "node:assert/strict";
import { snapshot, findChanges, mergeChanges, dueChanges, changeAlerts } from "./schedule-changes.mjs";
const now = Date.parse("2027-01-22T18:00Z"); // Friday noon Central
const raw = (o = {}) => [["r24", "imsa", "Rolex 24 at Daytona", "Daytona", "FL", "2027-01-28", "2027-01-31", [], o.status || "", ], ["d500", "nascar", "Daytona 500", "Daytona", "FL", o.start || "2027-02-18", o.end || "2027-02-21", [], ""]];
const ses = (race = "2027-01-30T18:40Z", q = "2027-01-28T19:10Z") => ({ r24: [["Qualifying", q], ["Rolex 24 at Daytona", race], ["Cup race", "2027-01-29T18:00Z", 1]] });
const run = (R0, S0, W0, R1, S1, W1, t = now) => findChanges(snapshot(R0, S0, W0, t), snapshot(R1, S1, W1, t), R1, t);
const SITE = "https://x/", nm = c => ({ series: c.series, event: c.id === "r24" ? "Rolex 24 at Daytona" : c.world ? "" : "Daytona 500" });

assert.equal(run(raw(), ses(), {}, raw(), ses(), {}).length, 0, "no change");
let f = run(raw(), ses(), {}, raw(), ses("2027-01-30T17:40Z"), {});
assert.equal(f.length, 1); assert.equal(f[0].kind, "time");
let a = changeAlerts(f.map(c => ({ ...c, at: "z" })), "America/Chicago", nm, SITE);
assert.match(a[0].body, /Rolex 24 at Daytona is now Sat, Jan 30, 11:40.AM CST \(was 12:40.PM\)/); assert.equal(a[0].url, SITE + "?race=r24");
assert.match(changeAlerts(f, "America/New_York", nm, SITE)[0].body, /12:40.PM EST \(was 1:40.PM\)/);
assert.equal(run(raw(), ses(), {}, raw(), ses("2027-01-30T18:42Z"), {}).length, 0, "2 minute tidy-up");
assert.equal(run(raw(), { r24: [["Race", "2027-01-30T18:40Z"]] }, {}, raw(), ses(), {}).length, 0, "renamed or added sessions aren't changes");
const s2 = ses(); s2.r24[2][1] = "2027-01-29T20:00Z"; assert.equal(run(raw(), ses(), {}, raw(), s2, {}).length, 0, "support race");
// Rain delay: the old start passed an hour ago
assert.equal(run(raw(), ses("2027-01-22T17:00Z"), {}, raw(), ses("2027-01-22T20:00Z"), {}).length, 1, "rain delay");
// Cancelled, and new dates
f = run(raw(), ses(), {}, raw({ status: "cancelled" }), ses(), {}); assert.deepEqual(f.map(c => c.kind), ["cancelled"]);
assert.match(changeAlerts(f, "", nm, SITE)[0].body, /Jan 28–31/);
f = run(raw(), {}, {}, raw({ start: "2027-02-19", end: "2027-02-22" }), {}, {}); assert.deepEqual(f.map(c => c.kind), ["dates"]);
assert.match(changeAlerts(f, "", nm, SITE)[0].body, /now Feb 19–22 \(was Feb 18–21\)/);
// Directory series: a moved night counts, next week's round with the same name doesn't
const w = t => ({ hl: [["Race", t, "Net", "https://n"]] });
assert.equal(run(raw(), {}, w("2027-01-24T10:00Z"), raw(), {}, w("2027-01-24T12:00Z")).length, 1);
assert.equal(run(raw(), {}, w("2027-01-24T10:00Z"), raw(), {}, w("2027-01-31T10:00Z")).length, 0);
// Merging: two moves before sending keep the first time; moved back = nothing; after sending, moving back is news
const one = run(raw(), ses(), {}, raw(), ses("2027-01-30T17:40Z"), {}), two = run(raw(), ses("2027-01-30T17:40Z"), {}, raw(), ses("2027-01-30T16:40Z"), {}), back = run(raw(), ses("2027-01-30T17:40Z"), {}, raw(), ses(), {});
let m = mergeChanges([], one, now); assert.equal(mergeChanges(m, two, now)[0].from, "2027-01-30T18:40Z");
assert.equal(mergeChanges(m, back, now).length, 0);
m[0].sent = true; assert.equal(mergeChanges(m, back, now).filter(c => !c.sent).length, 1);
// Quiet hours: found 10:45 PM Central waits for the morning, unless the race is within 12 hours
const night = Date.parse("2027-01-23T04:45Z"), morning = Date.parse("2027-01-23T14:05Z"), eve = Date.parse("2027-01-30T10:00Z");
m = mergeChanges([], one, night); assert.equal(dueChanges(m, night).length, 0); assert.equal(dueChanges(m, morning).length, 1); assert.equal(dueChanges(m, eve).length, 1);
assert.equal(mergeChanges(m, [], Date.parse("2027-02-02T00:00Z")).length, 0, "old changes drop off");
// Lots at once become one alert
const many = ["a", "b", "c", "d"].map(id => ({ ...one[0], id, at: "z" })); assert.equal(changeAlerts(many, "", nm, SITE).length, 1);
console.log("Schedule change rules: all good");
