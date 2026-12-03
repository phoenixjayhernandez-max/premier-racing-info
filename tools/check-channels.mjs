// Checks candidate YouTube channels before they go into fetch-videos.mjs CHANNELS.
// Usage: node tools/check-channels.mjs tools/channel-candidates.txt
// Each line: <world.js id> <@handle or UC channel id> [more handles...]   (# comments allowed)
// For each candidate it opens the channel page (title, channel ID, verified badge, subscribers) and the RSS feed
// (exact author name, newest titles, how many look like race highlights). Run on GitHub Actions (verify-channels.yml),
// since YouTube isn't reachable from every machine.
import fs from "node:fs";

const UA = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36", "accept-language": "en-US,en;q=0.9", cookie: "CONSENT=YES+1" };
const KEEP = /highlights?|recap|key moments|best moments|race in \d+ minutes|in \d+ minutes|last lap|race replay|full race|extended|resumen|melhores momentos|destaques/i;
const dec = s => String(s || "").replace(/\\u0026/g, "&").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

async function page(ref) {
  const url = ref.startsWith("UC") ? `https://www.youtube.com/channel/${ref}` : `https://www.youtube.com/${ref.startsWith("@") ? ref : "@" + ref}`;
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!r.ok) return { ref, error: "HTTP " + r.status };
  const h = await r.text();
  if (process.env.DEBUG_VERIFIED && !globalThis.dumped) { globalThis.dumped = 1; const re = /.{0,120}(verif|subscriber).{0,120}/gi; let m, k = 0; while ((m = re.exec(h)) && k++ < 25) console.log("DEBUG", m[0].replace(/\s+/g, " ")); }
  const id = (h.match(/"externalId":"(UC[\w-]{22})"/) || h.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[\w-]{22})"/) || [])[1];
  const title = dec((h.match(/<meta property="og:title" content="([^"]*)"/) || [])[1]);
  // The channel's own header comes before any video/shelf renderers; only look there for the badge.
  const cut = h.indexOf('"tabs":');
  const head = cut > 0 ? h.slice(0, cut) : h.slice(0, 400000);
  const verified = /BADGE_STYLE_TYPE_VERIFIED|"CHECK_CIRCLE_THICK"|"iconName":"CHECK_CIRCLE_FILLED"|AUDIO_BADGE|BADGE_STYLE_TYPE_VERIFIED_ARTIST/.test(head);
  const subs = dec((head.match(/"content":"([\d.,]+[KMB]? subscribers)"/) || head.match(/"subscriberCountText":\{"simpleText":"([^"]+)"/) || head.match(/([\d.,]+[KMB]? subscribers)/) || [])[1]);
  const handle = (h.match(/"canonicalBaseUrl":"\/(@[^"]+)"/) || h.match(/"vanityChannelUrl":"https?:\/\/www\.youtube\.com\/(@[^"]+)"/) || [])[1];
  return { ref, id, title, handle: handle && decodeURIComponent(handle), verified, subs };
}

async function feed(id) {
  const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!r.ok) return { feedError: "HTTP " + r.status };
  const x = await r.text();
  const author = dec((x.match(/<author>\s*<name>([\s\S]*?)<\/name>/) || [])[1]);
  const entries = (x.match(/<entry\b[\s\S]*?<\/entry>/g) || []).map(e => ({ t: dec((e.match(/<title>([\s\S]*?)<\/title>/) || [])[1]), d: ((e.match(/<published>([^<]+)/) || [])[1] || "").slice(0, 10), s: /\/shorts\//.test(e) }));
  return { author, n: entries.length, hl: entries.filter(e => !e.s && KEEP.test(e.t)).length, last: entries[0] && entries[0].d, titles: entries.slice(0, 6).map(e => `${e.d} ${e.s ? "[short] " : ""}${e.t}`) };
}

const lines = fs.readFileSync(process.argv[2] || "tools/channel-candidates.txt", "utf8").split("\n").map(l => l.replace(/#.*/, "").trim()).filter(Boolean);
const out = [];
for (const line of lines) {
  const [series, ...refs] = line.split(/\s+/);
  for (const ref of refs) {
    let res;
    try { res = await page(ref); if (res.id) Object.assign(res, await feed(res.id)); } catch (e) { res = { ref, error: e.message }; }
    out.push({ series, ...res });
    const r = res;
    console.log(r.error || !r.id
      ? `${series.padEnd(18)} ${ref}  -> NOT FOUND ${r.error || ""}`
      : `${series.padEnd(18)} ${ref}  -> ${r.id} | page "${r.title}" | feed author "${r.author}" | ${r.verified ? "VERIFIED" : "not verified"} | ${r.subs || "? subs"} | ${r.n} in feed, ${r.hl} highlight-like, newest ${r.last}\n${(r.titles || []).map(t => "      " + t).join("\n")}`);
    await new Promise(r => setTimeout(r, 400));
  }
}
fs.writeFileSync("channel-check.json", JSON.stringify(out, null, 1));
