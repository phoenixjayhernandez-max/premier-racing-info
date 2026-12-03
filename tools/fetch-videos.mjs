// Collects race highlight videos from official series YouTube channels and writes videos.json.
// Run by GitHub Actions every 30 minutes with the news (.github/workflows/news.yml). No dependencies; Node 18+.
// Uses each channel's public RSS feed (no API key). Only official channels, checked by channel ID; a feed whose
// channel name doesn't match is skipped, so a wrong ID can never pull in someone else's videos.
// The site plays them with YouTube's own embedded player (youtube-nocookie), which YouTube allows for public videos.
import fs from "node:fs";
import { RULES } from "./series-rules.mjs";

// [channel ID, expected channel name (feed <author><name>), base series tags (world.js ids), title rules that replace the base tags,
//  options: { needTag: true } = multi-sport/multi-series channel, keep only videos whose title names a series we follow]
// Add a channel only after checking it with tools/check-channels.mjs (run by .github/workflows/verify-channels.yml).
const CHANNELS = [
  // --- Checked Nov 30, 2026 ---
  ["UCB_qr75-ydFVKSF9Dmo6izg", "FORMULA 1", ["f1"], [["f2", /\bF2\b|Formula 2\b/i], ["f3", /\bF3\b|Formula 3\b/i], ["f1academy", /F1 Academy/i]]],
  ["UCuN9hYw2RpoAW8rZ3VK3isA", "NASCAR", ["nascar-cup"], [["nascar-oreilly", /O['’]Reilly|Xfinity/i], ["nascar-truck", /Truck Series|\bTrucks?\b/i], ["arca", /\bARCA\b/], ["whelen-mod", /Whelen Modified|Modified Tour/i]]],
  ["UCy1F61QvUUQXAXi2Voa_fUw", "NTT INDYCAR SERIES", ["indycar"], [["indynxt", /Indy NXT/i]]],
  ["UC8pYaQzbBBXg9GIOHRvTmDQ", "MotoGP", ["motogp"], [["moto2", /Moto2/i], ["moto3", /Moto3/i]]],
  ["UC9D9hRoUT2OatfVtmnOBXzg", "IMSA", ["imsa"], [["mpc", /Pilot Challenge/i], ["vpsc", /VP Racing SportsCar Challenge/i], ["mustang-challenge", /Mustang Challenge/i], ["carrera-cup-na", /Carrera Cup/i], ["mx5cup", /MX-5 Cup/i]]],
  ["UCwU7U7PiarcJKLjDJTnANjw", "FIA World Endurance Championship", ["wec"], []],
  ["UC-yHapH6mW1ceZ_5PDUf1_g", "GTWorld", [], []],
  ["UC-DuRqsBQOEk_5o1q4Ze-Fg", "Formula E", ["formulae"], []],
  ["UC5G6kTnHXDz0WIBC2VGBOqg", "FIA World Rally Championship", ["wrc"], []],
  ["UCeQf8mZkzUswAL42uQs84iA", "WorldSBK", ["wsbk"], [["wssp", /WorldSSP|Supersport/i]]],
  ["UCkaNo2FUEWips2z4BkOHl6Q", "Monster Energy Supercross", ["supercross"], [["promotocross", /Pro Motocross/i], ["smx", /SuperMotocross|\bSMX\b/]]],
  ["UCJcErqlzaBzFmAh2uIxeqxQ", "NHRA", ["nhra"], []],
  // --- Added Dec 3, 2026 (tools/check-channels.mjs on GitHub Actions). "site" = linked from the series' own website;
  //     "verified" = YouTube's verified badge; "name" = exact official name + the series' own race content. ---
  ["UCNtiHO5dvgowvZScesaKUqA", "F1 Academy", ["f1academy"], []],                                   // site, verified
  ["UCcCBrelNGfpchXKLFt8gtKg", "Supercars", ["supercars"], []],                                      // verified
  ["UCwKq447rYMVI5dAQWMmFnfg", "DTM", ["dtm"], []],                                                  // verified
  ["UCU8C8RqGhqH4nhk4mlN1Vwg", "European Le Mans Series", ["elms"], []],                             // site, verified
  ["UCDc_cN2tfvBYmym3D1CeB3g", "Le Mans Cup", ["lmc"], []],                                          // site
  ["UCYnmhsw6smiACWopUlPAfOg", "Asian Le Mans Series", ["alms"], []],                                // site
  ["UC0Sj3veUgMwNA-dCSYd9RKw", "World Rally-Raid Championship", ["w2rc"], []],                      // site, verified (Dakar)
  ["UCmvH9672W7cW6AsmGqjdwig", "FIA European Rally Championship", ["erc"], []],                      // name
  ["UCxEEivORLl9PYtkkvuQOEAg", "ARA Rally", ["ara"], []],                                            // site
  ["UCBRZGokm2-SNYfvFWy3hfYg", "SUPER FORMULA Official", ["superformula"], []],                      // site
  ["UCMoJc2knK1Bll7_E-1MYpqQ", "SUPER FORMULA LIGHTS", ["sflights"], []],                            // name
  ["UCy-v0TWgjklAlOq-chcI4GA", "SUPER GT Official Channel", ["supergt"], []],                        // site
  ["UC8sfQKfk_4_JePSHSupvT4w", "Super Taikyu / Stai TV", ["stai"], []],                              // site, verified
  ["UCrCEln9HtJvw5TDIDli1Rwg", "FIA Formula Regional European Championship", ["freca"], []],         // site
  ["UCjnv2xZH8SHDvLG-CnTxv_w", "EuroCup-3", ["eurocup3"], []],                                       // name
  ["UCedPzacBuNSiy_klT7Zt6Wg", "Italian F4 Championship | E4 Championship", [], [["italianf4", /Italian F4/i]], { needTag: true }], // name
  ["UCpdhdlId-0vH47-xno0at5g", "EuroFormula Open", ["euroformula"], []],                            // site (GT Open)
  ["UCRQP2rK1XOo75J49iL0kewQ", "GTCupOpen Series", ["gtcup"], []],                                   // site
  ["UC0EpATpkwxGJyJCXXq3nxrg", "FR Americas", ["framericas"], []],                                   // site
  ["UC0T52SVSDiw8tF2HQM5AQ4A", "F4 U.S. Championship", ["f4us"], []],                                // name
  ["UCmBaJqxGBm3_1K2MS7npc7g", "USF Pro Championships", [], [], { needTag: true }],                  // name (USF Pro 2000, USF2000, USF Juniors)
  ["UCiHiIqZHBj_qj0TNkoUlHJg", "USF2000Series", ["usf2000"], []],                                    // site
  ["UCiE5yv68stA0pjdSPHCWokw", "USF Juniors", ["usf-juniors"], []],                                  // site
  ["UC1mZOPkJD822Jx01i_bd8XA", "GAZOO Racing New Zealand", [], [], { needTag: true }],               // site (FR Oceania)
  ["UCMehJkatrBnXQnjQ7dWID7A", "ADAC Motorsports", [], [], { needTag: true }],                       // site (GT Masters)
  ["UCQU0BQ0FK1X-t1MXw_6q9yQ", "Nürburgring Langstrecken-Serie", ["nls"], []],                       // site
  ["UCopWjPe1QbOFNf1dMs97E-w", "Creventic Motorsports TV", ["24h"], []],                             // site
  ["UCO2SBo6hz0FewMjl6n5Md-Q", "Lamborghini Squadra Corse", [], [["lstna", /Super Trofeo North America/i]], { needTag: true }], // name
  ["UCTWpHjcOgtFOr_Bq8zpuDIg", "Porsche Sixt Carrera Cup Deutschland", ["pccd"], []],                // name
  ["UCch613iK0dXuGLlvFSePzwA", "Porsche Motorsport North America", [], [], { needTag: true }],       // site (Carrera Cup NA, Supercup)
  ["UC9LEpI9knvfz_Ck87eWXxgw", "PorscheMotorsportAU", ["pccau"], []],                                // site
  ["UCjMWm7UE5s-OoHRXeYeiVew", "Porsche Motorsport Asia Pacific", [], [["pccas", /Carrera Cup Asia/i]], { needTag: true }], // name
  ["UCoSlmLSprEnTz7HjmMb7HBw", "TCR TV", [], [], { needTag: true }],                                 // site (TCR World Tour, TCR Europe)
  ["UCo_cTHiN67iWW1eLpLtj8gg", "Bradesco TCR South America", ["tcr-south-america"], []],             // name
  ["UCPfVLE1ksDAP9A0Pmo7haHg", "BTCC", ["btcc"], []],                                                // name
  ["UCrkRKvn30Y7tzuyOBduzKXA", "Bradesco Stock Car Pro Series", ["stock-car-pro"], []],             // name
  ["UC9db14DyuJj6IBNnoruCDNA", "ACTC Argentina", ["turismo-carretera"], []],                         // verified
  ["UCBC6q0W_XvlektRSbjJ4mgg", "NASCAR Euro Series", ["nascar-euro"], []],                           // name
  ["UCRoJcv-l0tYWJW8A2bgTT9w", "NASCAR Brasil Series", ["nascar-brasil"], []],                       // name
  ["UCRc0Xu2Nt8-_DSGph2WW1SA", "NASCAR México Series", ["nascar-mexico"], []],                       // name
  ["UCwnzV6ZzdCi7fhhwcDs_1yQ", "Trans Am", ["transam"], []],                                         // site
  ["UCld8e8p_u1EUSfqX-b_4JMA", "WorldofOutlaws", ["woo"], [["woo-lm", /Late Model/i]]],              // name
  ["UCITfaUtH41-I-UFuftZ1vqw", "DIRTcarRacing", [], [], { needTag: true }],                          // site (Super DIRTcar)
  ["UCwiL5whrSY5bSYwAPovKQXg", "USAC Racing", ["usac-sprint"], []],                                  // site
  ["UC3w_HJe70vyh2MpfGziFmtA", "Lucas Oil Late Model Dirt Series", ["lucas-lm"], []],               // name
  ["UCLqU1MEK55LYkV3M8W8DbhQ", "Formula DRIFT", ["fd"], []],                                         // name
  ["UC6rwUxdTOtORA3KL3q3r7pQ", "Drift Masters", ["dm"], []],                                         // site
  ["UCmSTaHlDxvjpXzY4_DFUVog", "SCORE International Off-Road Racing", ["score"], []],                // site
  ["UCUIngLx57uBKvpOwrtQQ26A", "Ultra4 USA", ["ultra4"], []],                                        // name
  ["UC4NrWZNuSs1KcPi5czf7cdA", "King of the Hammers", ["ultra4"], []],                               // name
  ["UCvcpmyBd9Z-KhHGmFXN6_PQ", "Pikes Peak International Hill Climb", ["ppihc"], []],                // name
  ["UC2LnjzvWORxZ1b8im7ZwzCw", "Stadium SUPER Trucks", ["sst"], []],                                 // site, verified
  ["UC8FBfniYNHDS9Izu8diHH7A", "24hoursoflemons", ["lemons"], []],                                   // name
  ["UCN2Pl_bflnLpy_cdv8lV1gQ", "MotoAmerica", ["motoamerica"], [["kotb", /King of the Baggers|Baggers/i]]], // site, verified
  ["UCt_yQ2pbZ4Rk5vU7yLmiNcw", "britishsuperbike", ["bsb"], []],                                     // name
  ["UC-9Xt9VR4Y7mPl6lGp-gojA", "FIM EWC", ["ewc"], []],                                              // name
  ["UCMuZWi5NewtOTyJp4F2xl9Q", "Isle of Man TT Races", ["iomtt"], []],                               // site
  ["UCKtQ4DDoVusEa1i_Q8OEyew", "Pro Motocross Championship", ["promotocross"], []],                  // site
  ["UCOlCqreTEPtLeuNu3hJhEBQ", "mxgptv", ["mxgp"], []],                                              // site, verified
  ["UChi93Xpz5u2lCC4zrM6UIpQ", "FIM Speedway Grand Prix", ["speedway"], []],                         // site
  ["UCYAM_tD0f3AkHCIQ-_XpYbw", "American Flat Track", ["aft"], []],                                  // site
  ["UCpcdCmL8n2q3zW61V9e2CMA", "RacerTV", [], [], { needTag: true }],                                // site (GNCC)
];

// Race highlights only: no shorts, interviews, trailers or livestream VODs of practice.
const KEEP = /highlights?|recap|round ?up|resumen|melhores momentos|destaques|compacto|ハイライト|ダイジェスト|key moments|best moments|race in \d+ minutes|in \d+ minutes|last lap|race replay|full race|extended/i;
const DROP = /#shorts|trailer|teaser|press conference|interview|podcast|reaction|preview|live stream|livestream|watch live|\bLIVE\b:|\| LIVE \||\btest(ing)? (day|highlights)|\btest\b.*highlights|highlights.*\btest\b/i;
// Archive uploads ("2006 Valencia GP | Full Race") would be matched to this year's race; drop titles naming a season
// older than last year.
const OLD_YEAR = (title, t) => (title.match(/\b(19[5-9]\d|20\d\d)\b/g) || []).some(y => +y < new Date(t).getUTCFullYear() - 1);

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

// 8 feeds at a time so YouTube doesn't throttle the run.
const pool = async (list, n, fn) => { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < list.length) await fn(list[i++]); })); };
await pool(CHANNELS, 8, async ([cid, name, base, own, opts = {}]) => {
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
      if (!KEEP.test(title) || DROP.test(title) || OLD_YEAR(title, t)) continue;
      const tags = tagsFor(title, base, own);
      if (opts.needTag && !tags.length) continue;
      items.push({ id, title, ch: name, time: new Date(t).toISOString(), tags });
      n++;
    }
    report.push(`${name}: ${entries.length} in feed, ${n} highlights kept`);
  } catch (e) { failed.add(name); report.push(`${name}: FAILED ${e.message}`); }
});

// A feed only lists its newest 15 videos, so keep earlier highlights (and everything from a feed that failed this run) for 45 days.
for (const x of (prev && prev.items) || []) if (now - Date.parse(x.time) <= keepMs && !items.some(y => y.id === x.id) && !DROP.test(x.title) && !OLD_YEAR(x.title, x.time)) items.push(x);

items.sort((a, b) => b.time.localeCompare(a.time));
const out = items.slice(0, 400);
for (const line of report.sort()) console.log(line);
if (!out.length) { console.log("No videos fetched; keeping the old videos.json"); process.exit(0); }
if (prev && JSON.stringify(prev.items) === JSON.stringify(out)) { console.log("No new videos"); process.exit(0); }
fs.writeFileSync("videos.json", JSON.stringify({ updated: new Date().toISOString(), items: out }));
console.log(`videos.json written: ${out.length} videos`);
