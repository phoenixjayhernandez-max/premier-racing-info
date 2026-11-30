// Collects race highlight videos from official series YouTube channels and writes videos.json.
// Run by GitHub Actions every 30 minutes with the news (.github/workflows/news.yml). No dependencies; Node 18+.
// Uses each channel's public RSS feed (no API key). Only official channels, checked by channel ID; a feed whose
// channel name doesn't match is skipped, so a wrong ID can never pull in someone else's videos.
// The site plays them with YouTube's own embedded player (youtube-nocookie), which YouTube allows for public videos.
import fs from "node:fs";
import { RULES } from "./series-rules.mjs";

// [channel ID, expected channel name (feed <author><name>), base series tags (world.js ids), title rules that replace the base tags]
// IDs checked Nov 30, 2026 by opening youtube.com/channel/<ID>. Add a channel only after checking it the same way.
const CHANNELS = [
  ["UCB_qr75-ydFVKSF9Dmo6izg", "FORMULA 1", ["f1"], [["f2", /\bF2\b|Formula 2\b/i], ["f3", /\bF3\b|Formula 3\b/i], ["f1academy", /F1 Academy/i]]],
  ["UCuN9hYw2RpoAW8rZ3VK3isA", "NASCAR", ["nascar-cup"], [["nascar-oreilly", /O['’]Reilly|Xfinity/i], ["nascar-truck", /Truck Series|\bTrucks?\b/i], ["arca", /\bARCA\b/]]],
  ["UCy1F61QvUUQXAXi2Voa_fUw", "NTT INDYCAR SERIES", ["indycar"], [["indynxt", /Indy NXT/i]]],
  ["UC8pYaQzbBBXg9GIOHRvTmDQ", "MotoGP", ["motogp"], [["moto2", /Moto2/i], ["moto3", /Moto3/i]]],
  ["UC9D9hRoUT2OatfVtmnOBXzg", "IMSA", ["imsa"], [["mpc", /Pilot Challenge/i], ["vpsc", /VP Racing SportsCar Challenge/i], ["mustang-challenge", /Mustang Challenge/i], ["carrera-cup-na", /Carrera Cup/i]]],
  ["UCwU7U7PiarcJKLjDJTnANjw", "FIA World Endurance Championship", ["wec"], []],
  ["UC-yHapH6mW1ceZ_5PDUf1_g", "GTWorld", [], []],
  ["UC-DuRqsBQOEk_5o1q4Ze-Fg", "Formula E", ["formulae"], []],
  ["UC5G6kTnHXDz0WIBC2VGBOqg", "FIA World Rally Championship", ["wrc"], []],
  ["UCeQf8mZkzUswAL42uQs84iA", "WorldSBK", ["wsbk"], [["wssp", /WorldSSP|Supersport/i]]],
  ["UCkaNo2FUEWips2z4BkOHl6Q", "Monster Energy Supercross", ["supercross"], [["promotocross", /Pro Motocross/i], ["smx", /SuperMotocross|\bSMX\b/]]],
  ["UCJcErqlzaBzFmAh2uIxeqxQ", "NHRA", ["nhra"], []],
];

// Race highlights only: no shorts, interviews, trailers or livestream VODs of practice.
const KEEP = /highlights?|recap|key moments|best moments|race in \d+ minutes|in \d+ minutes|last lap|race replay|full race|extended/i;
const DROP = /#shorts|trailer|teaser|press conference|interview|podcast|reaction|preview|live stream|livestream|watch live|\bLIVE\b:/i;

const decode = s => String(s || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const tag = (xml, name) => { const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i")); return m ? m[1] : ""; };
const attr = (xml, name, a) => { const m = xml.match(new RegExp(`<${name}\\b[^>]*\\b${a}=["']([^"']+)["']`, "i")); return m ? m[1] : ""; };

function tagsFor(title, base, own){
  const hit = own.filter(([, re]) => re.test(title)).map(([id]) => id);
  if (hit.length) return hit;
  const t = new Set(base);
  if (!base.length) for (const [id, re, not] of RULES) if (re.test(title) && !(not && not.test(title))) t.add(id);
  return [...t];
}

const now = Date.now(), keepMs = 45 * 86400000, report = [], items = [];
const prev = fs.existsSync("videos.json") ? JSON.parse(fs.readFileSync("videos.json", "utf8")) : null;
const failed = new Set();

await Promise.all(CHANNELS.map(async ([cid, name, base, own]) => {
  try {
    const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${cid}`, { headers: { "user-agent": "PremierRacingInfo/1.0 (+https://github.com/phoenixjayhernandez-max/premier-racing-info)" }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const xml = await r.text(), author = decode(tag(tag(xml, "author"), "name"));
    if (author !== name) throw new Error(`channel name is "${author}", expected "${name}"`);
    const entries = xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
    let n = 0;
    for (const b of entries) {
      const id = decode(tag(b, "yt:videoId")), title = decode(tag(b, "title")), link = attr(b, "link", "href"), t = Date.parse(decode(tag(b, "published")));
      if (!/^[\w-]{11}$/.test(id) || !title || !t || now - t > keepMs || /\/shorts\//.test(link)) continue;
      if (!KEEP.test(title) || DROP.test(title)) continue;
      items.push({ id, title, ch: name, time: new Date(t).toISOString(), tags: tagsFor(title, base, own) });
      n++;
    }
    report.push(`${name}: ${entries.length} in feed, ${n} highlights kept`);
  } catch (e) { failed.add(name); report.push(`${name}: FAILED ${e.message}`); }
}));

// A feed only lists its newest 15 videos, so keep earlier highlights (and everything from a feed that failed this run) for 45 days.
for (const x of (prev && prev.items) || []) if (now - Date.parse(x.time) <= keepMs && !items.some(y => y.id === x.id)) items.push(x);

items.sort((a, b) => b.time.localeCompare(a.time));
const out = items.slice(0, 400);
for (const line of report.sort()) console.log(line);
if (!out.length) { console.log("No videos fetched; keeping the old videos.json"); process.exit(0); }
if (prev && JSON.stringify(prev.items) === JSON.stringify(out)) { console.log("No new videos"); process.exit(0); }
fs.writeFileSync("videos.json", JSON.stringify({ updated: new Date().toISOString(), items: out }));
console.log(`videos.json written: ${out.length} videos`);
