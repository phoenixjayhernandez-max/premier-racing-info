// Checks candidate YouTube channels before they go into fetch-videos.mjs CHANNELS.
// Usage: node tools/check-channels.mjs tools/channel-candidates.txt
// Each line: <world.js id> <@handle or UC channel id> [more handles...]   (# comments allowed)
// For each candidate it opens the channel page (title, channel ID, verified badge, subscribers) and the RSS feed
// (exact author name, newest titles, how many look like race highlights). Run on GitHub Actions (verify-channels.yml),
// since YouTube isn't reachable from every machine.
import fs from "node:fs";

const UA = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36", "accept-language": "en-US,en;q=0.9", cookie: "CONSENT=YES+1" };
const KEEP = /highlights?|recap|round ?up|key moments|best moments|race in \d+ minutes|in \d+ minutes|last lap|race replay|full race|extended|resumen|melhores momentos|destaques/i;
const dec = s => String(s || "").replace(/\\u0026/g, "&").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

async function page(ref) {
  const url = ref.startsWith("UC") ? `https://www.youtube.com/channel/${ref}` : `https://www.youtube.com/${ref.startsWith("@") ? ref : "@" + ref}`;
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!r.ok) return { ref, error: "HTTP " + r.status };
  const h = await r.text();

  const id = (h.match(/"externalId":"(UC[\w-]{22})"/) || h.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[\w-]{22})"/) || [])[1];
  const title = dec((h.match(/<meta property="og:title" content="([^"]*)"/) || [])[1]);
  // The channel's own header (title, badge, subscriber count) is the "header" object; video lockups elsewhere carry other badges.
  const hi = h.search(/"header":\{"(pageHeaderRenderer|c4TabbedHeaderRenderer)"/);
  const head = hi > 0 ? h.slice(hi, hi + 20000) : "";
  if (process.env.DEBUG_VERIFIED && !globalThis.dumped) { globalThis.dumped = 1; console.log("DEBUG", hi, head.slice(0, 4000)); }
  const verified = /"accessibilityLabel":"Verified"|CHECK_CIRCLE_FILLED|BADGE_STYLE_TYPE_VERIFIED|OFFICIAL_ARTIST_BADGE/.test(head);
  const subs = dec((head.match(/"content":"([\d.,]+[KMB]? subscribers?)"/) || head.match(/([\d.,]+[KMB]? subscribers?)/) || [])[1]);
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

// "?words" in a candidates line = search YouTube for channels and list the top results (ID, name, badge, handle).
async function search(q) {
  const r = await fetch(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&sp=EgIQAg%253D%253D`, { headers: UA, signal: AbortSignal.timeout(20000) });
  const h = await r.text(), out = [];
  for (const part of h.split('"channelRenderer":').slice(1, 7)) {
    const seg = part.slice(0, 8000);
    const id = (seg.match(/"channelId":"(UC[\w-]{22})"/) || [])[1];
    const title = dec((seg.match(/"title":\{"simpleText":"([^"]*)"/) || [])[1]);
    const handle = (seg.match(/"canonicalBaseUrl":"\/(@[^"]+)"/) || [])[1];
    const subs = dec((seg.match(/"videoCountText":\{[^}]*"simpleText":"([^"]+)"/) || seg.match(/"subscriberCountText":\{[^}]*"simpleText":"([^"]+)"/) || [])[1]);
    const verified = /BADGE_STYLE_TYPE_VERIFIED|"Verified"/.test(seg.slice(0, seg.indexOf('"descriptionSnippet"') > 0 ? seg.indexOf('"descriptionSnippet"') : 8000));
    if (id) out.push(`${id} | "${title}" | ${handle ? decodeURIComponent(handle) : "-"} | ${verified ? "VERIFIED" : "not verified"} | ${subs || "?"}`);
  }
  if (!out.length && process.env.DEBUG_VERIFIED) console.log("DEBUG search", h.length, (h.match(/"[a-zA-Z]+(Renderer|ViewModel)"/g) || []).slice(0, 60).join(" "));
  return out;
}

// --sites: for every series in world.js, open its official website and collect the YouTube channels it links to,
// then check each one. A channel linked from the series' own site is the proof that it's the official one.
if (process.argv[2] === "--sites") {
  globalThis.window = {}; await import("../world.js");
  const only = process.argv[3] ? process.argv[3].split(",") : null;
  const res = [];
  for (const x of window.WORLD.series) {
    if (only && !only.includes(x.id)) continue;
    const site = x.site; let links = [], err = "";
    if (site) try {
      const r = await fetch(site, { headers: UA, redirect: "follow", signal: AbortSignal.timeout(20000) });
      const h = await r.text();
      links = [...new Set((h.match(/https?:\/\/(?:www\.|m\.)?youtube\.com\/(?:channel\/UC[\w-]{22}|@[\w.%-]+|c\/[\w.%-]+|user\/[\w.%-]+)/gi) || []).map(u => u.replace(/^https?:\/\/(?:www\.|m\.)?youtube\.com\//i, "").replace(/\/$/, "")))];
      if (!r.ok) err = "HTTP " + r.status;
    } catch (e) { err = e.message; }
    const chans = [];
    for (const l of links.slice(0, 4)) {
      let c; try {
        const ref = l.startsWith("channel/") ? l.slice(8) : l.startsWith("@") ? l : l;
        c = ref.startsWith("UC") || ref.startsWith("@") ? await page(ref) : await page2(l);
        if (c.id) Object.assign(c, await feed(c.id));
      } catch (e) { c = { ref: l, error: e.message }; }
      chans.push(c); await new Promise(r => setTimeout(r, 300));
    }
    res.push({ series: x.id, name: x.name, site, err, links, chans });
    console.log(`${x.id.padEnd(18)} ${site || "(no site)"} ${err}${links.length ? "" : "  -> no YouTube link on site"}`);
    for (const c of chans) console.log(c.id ? `      ${c.ref} -> ${c.id} | "${c.title}" | feed "${c.author}" | ${c.verified ? "VERIFIED" : "not verified"} | ${c.subs || "? subs"} | ${c.n} in feed, ${c.hl} highlight-like, newest ${c.last}\n${(c.titles || []).slice(0, 4).map(t => "          " + t).join("\n")}` : `      ${c.ref} -> NOT FOUND ${c.error || ""}`);
  }
  fs.writeFileSync("channel-check.json", JSON.stringify(res, null, 1));
  process.exit(0);
}
async function page2(path) {
  const r = await fetch(`https://www.youtube.com/${path}`, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!r.ok) return { ref: path, error: "HTTP " + r.status };
  const h = await r.text(), id = (h.match(/"externalId":"(UC[\w-]{22})"/) || [])[1];
  return id ? Object.assign(await page(id), { ref: path }) : { ref: path, error: "no channel id" };
}

const lines = fs.readFileSync(process.argv[2] || "tools/channel-candidates.txt", "utf8").split("\n").map(l => l.replace(/#.*/, "").trim()).filter(Boolean);
const out = [];
for (const line of lines) {
  if (/^\S+\s+\?/.test(line)) {
    const [series, q] = [line.split(/\s+/)[0], line.replace(/^\S+\s+\?/, "")];
    let res = []; try { res = await search(q); } catch (e) { res = ["search failed " + e.message]; }
    console.log(`${series.padEnd(18)} SEARCH "${q}"\n${res.map(x => "      " + x).join("\n") || "      (no channels)"}`);
    out.push({ series, search: q, results: res });
    await new Promise(r => setTimeout(r, 4000));
    continue;
  }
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
