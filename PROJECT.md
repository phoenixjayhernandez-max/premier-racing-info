# Premier Racing Info: project notes for a new chat

Read this first. It replaces the long original chat (Oct–Nov 2026).

## What it is
Free race-weekend site/PWA at https://premierracinginfo.com (GitHub Pages, Cloudflare DNS only). Owner: Phoenix (San Antonio, TX; TikTok/YouTube ASHJAYLAPS). Times are shown in the visitor's time zone (default US Central).

## How it's built
- `index.html`: the whole app (one file: CSS in one `<style>`, data constants + UI in the first big `<script>`). Light/dark theme, electric-blue accent, Saira Condensed + Albert Sans (self-hosted in `/fonts`).
- Data constants in index.html: `RAW` (calendar: 13 series f1, nascar, indy, motogp, imsa, wec, gtwc, gte, gtas, gtau, psc, pccna, mustang; 2027 ids end `-27`), `SESSIONS` (UTC start times; finish times come from `sessMins`/`sessEnd` session lengths, races marked ~ as estimates; exact finishes go in `SESSION_END` as "id|Session": UTC end or minutes), `SESSION_WATCH` (per-session stream links), `WORLD_TIMES` (start times for other series), `STATS` + `MORE_STATS` (standings for 21 series), `WINNERS`, `LIVE`, `PODIUMS` (picks game; never remove lines), `P27`/`P27_FINAL` (2027 season predictions), `WATCH`, `TICKETS`, `CIRCUIT_SITES`, `GEO`, `PHOTO_QUERIES`/`PHOTO_NEED`/`OWN_PHOTOS`, `ESPORTS` (eSports tab: sim racing events, pro championships and official games; `asof` = date last checked).
- `world.js`: directory of 98 series (Series tab). Series with an `app` field are full calendars.
- `tools/build-pages.mjs`: generates ~530 SEO pages (races/, series/, tracks/, races-in/, calendar/, watch/, tickets/, about/, privacy/, terms/), `hero.js`, `llms.txt`, sitemap, and the crawlable block between `<!--seo-->` and `<!--/seo-->` in index.html. Run `node tools/build-pages.mjs` after data changes.
- eSports tab (`/#esports`, Nov 9, 2026): rendered by `renderEsports()` from `ESPORTS`. The header has no photos on purpose (the photo rules exclude sim/esports images), just a CSS grid-and-stripe band. build-pages.mjs also makes `/esports/` from the same data.
- `tools/build-ics.mjs`: calendar feeds in `calendar/`.
- `tools/track-guides.mjs`: visitor guides for big US tracks, used by build-pages.mjs. Written from each track's official fan pages; re-check before each season.
- `sw.js`: service worker, network-first. Bump the cache name (`pri-vNN`) on every UI change.
- GitHub Actions: news.yml (news.json), push.yml (alerts), pages.yml (daily rebuild). Supabase holds accounts/picks/alerts (publishable key only — never commit secrets).

## Logo (Nov 8, 2026)
- "Speed Cut" PRI mark + wide wordmark (PREMIER / RACING INFO), all in Archivo. The mark's outlines and a `markSVG()` helper live in `tools/logo.mjs`; index.html has an inline copy in its header. The cut is a transparent mask, so the mark works on any background.
- Colors: electric blue #2461E9 (stripe, light-mode "RACING INFO"), light blue #85B0FF ("RACING INFO" on dark), navy #00082E, night #07101C.
- Font: `fonts/archivo-logo-*.woff2`, subset to capitals, loaded as "Archivo Logo".
- Phones under 460px show just the PRI mark in the app header.
- Regenerate icons, favicon and share image with `python3 tools/make-icons.py`; bump `og.png?v=N` in index.html and build-pages.mjs when the share image changes.

## Race highlights (Nov 26, 2026)
- `videos.json` + `tools/fetch-videos.mjs`: official race highlights from 74 official YouTube channels (12 checked Nov 30, 62 added Dec 3, 2026; see `tools/check-channels.mjs`), fetched every 30 min with the news (`news.yml`). Highlights only (title filter), no shorts, kept 45 days, tagged with world.js ids using `tools/series-rules.mjs` (shared with fetch-news). A feed whose channel name doesn't match is skipped. Shown in the Videos tab (`/#videos`), the home "Latest highlights" row, a Videos tab in each series sheet, and race sheets (`autoHighlight()` finds the race's own video when `HIGHLIGHTS` has none). Static `/videos/` page is rebuilt daily. To add a channel: open youtube.com/channel/<ID>, confirm the name, add a line to `CHANNELS`.
- `HIGHLIGHTS` in index.html: "race id": ["YouTube video id", "channel"], official series channel or US broadcaster only, confirmed with `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=ID&format=json`. With an id, race sheets play it in place (youtube-nocookie, loads on tap) and race pages embed it; without one they show a "Watch highlights on YouTube" search button. check-site section 2 lists big-series races from the last 10 days with no video.

## Finding and checking highlight channels (Dec 3, 2026)
- `tools/check-channels.mjs` runs on GitHub Actions (`verify-channels.yml`; YouTube isn't reachable from every machine). `--sites` opens every world.js series' official website and checks the YouTube channels it links to; a candidates file (`tools/channel-candidates.txt`, lines `<series> @handle` or `<series> ?search words`) checks or searches others. Each check reports channel ID, exact feed name (what fetch-videos compares), YouTube verified badge, subscribers and recent titles.
- Rule for adding a channel: linked from the series' own site, or YouTube-verified, or the exact official name posting that series' own race footage. Multi-series or brand channels get `{ needTag: true }` so only videos whose title names a series we follow are kept.
- Still no official channel found: High Limit Racing (site links a dead channel), TC2000, CARS Tour, ASA STARS, Ferrari Challenge, Toyota GR Cup, Carrera Cup GB, Formula Regional Oceania beyond GAZOO Racing NZ. MotoGP posts race highlights only on motogp.com, so `HIGHLIGHTS` can hold a link (["https://…", "MotoGP.com"]) instead of a YouTube id.

## Race share images and results titles (Nov 27, 2026)
- Every race page has its own link-preview image (`icons/races/<slug>.jpg`, 1200x630): series, race, track, dates, and the race start (Central) or the winner. `tools/make-share-images.py` renders them from `tools/.share-cards.json` (written by build-pages.mjs) and only re-renders cards whose text changed (hash in `icons/races/manifest.json`, used as `?v=` so previews refresh). pages.yml runs it on every rebuild. Bump `DESIGN` in the script after changing the card design.
- Finished races (or race day once WINNERS has the winner) get a "Results, Winner & Highlights" title and description instead of "Start Times".

## Instagram results post (Nov 26, 2026)
- `python3 tools/make-results-post.py [YYYY-MM-DD]` makes "Weekend results" for the weekend just finished: `01-results.png` (feed, 1080x1350), `story.png` (1080x1920) and `caption.txt`, from WINNERS plus directory series in MORE_STATS (`tools/results-data.mjs`). Output goes to `results-post/` (git-ignored); for Phoenix to post by hand on Sunday night or Monday.

## Instagram weekend post (Nov 8, 2026)
- `python3 tools/make-weekend-post.py [YYYY-MM-DD]` makes the "This weekend in racing" set for the Fri–Sun weekend (current if Fri–Sun, else next): `01-weekend.png` (feed, 1080x1350), one carousel slide per race with every session, `story.png` (1080x1920, footer kept above the reply bar) and `caption.txt`. Times are Central; "where to watch" is the race's SESSION_WATCH entry or the series' first WATCH link.
- Data comes from `tools/weekend-data.mjs` (RAW, SESSIONS, WATCH, WORLD_TIMES for "Also racing").
- Instagram: @premier.racing.info (https://www.instagram.com/premier.racing.info/), linked in the site footer (an Instagram-logo "Follow" card, click event `instagram_click`), Settings and Organization schema sameAs. Personal only: output goes to `weekend-post/` (git-ignored) and is never published on the site. The Thursday auto-update run makes it and sends it to Phoenix to post by hand. No tracked races = no post.

## Team profiles (Nov 27, 2026)
- `teams.js` (`window.TEAMS`): one entry per team. build-pages.mjs makes `/teams/`, `/teams/<id>/` and the add/claim form `/teams/claim/`, and adds a "Teams" card to every series page. Drivers, power unit and standing come from `STATS`/`MORE_STATS` via the team's `stats` label, so they update with the standings.
- Unclaimed = public facts only (no logos, photos or team text). Verified = only what the team sent through the form, after confirming it with the team. Team photos go in `teams/media/<id>/`. Full process and outreach messages: `OUTREACH.md`.
- Form submissions go to Supabase table `team_claims` (insert-only for visitors; run `setup/team-claims.sql` once). If the insert fails, the form opens a pre-filled email to contact@ instead. GA events `team_claim_open`, `team_claim_submit`.
- Terms ("Team profiles", `#teams`) and Privacy cover the form.

## Rules we settled on
- Photos: only licensed photos (Wikimedia Commons searches per series, Openverse backup), credited. Strict per-series matching: F1≠F2≠F3≠F4≠FE, NASCAR Cup only Cup, MotoGP≠Moto2≠Moto3; only GT3 regions and Porsche Cups share. No photo is better than a wrong one. F1 photos must be current-season (`PHOTO_FRESH`: 2026+ only, no older filler) and never show teams that left F1 (Sauber/Stake/Kick, Alfa Romeo, AlphaTauri, etc.). Each new season or team change: bump `PHOTO_FRESH`, the F1 queries, and `PHOTOKEY`. Friends' photos go in `OWN_PHOTOS` once they give written permission (incl. commercial use).
- Legal: Terms + Privacy pages, "not affiliated" notice, EU/UK analytics consent, no press-agency photos. Don't publish Phoenix's personal email on the site.
- Analytics: Google Analytics G-2XEE8686TF + Cloudflare Web Analytics. Custom events go through `track()` in index.html; key events are pick_saved, alerts_on, sign_up. Search Console verified, sitemap submitted.
- SEO: answer sentence + "Questions fans ask" FAQ (FAQPage schema) on race/series/watch pages; titles ≤60 chars.

## Automatic updater (scheduled task "Premier Racing Info auto-update")
Runs Thu, Sat and Sun at 10:25 PM Central. It starts from `node tools/check-site.mjs` sections 1–5 and works every item. Thursday: start times, watch links, late results, Series directory. Sat/Sun: results and standings. It edits only the data constants and pushes to main.

## Working tips
- Clone: `git clone https://github.com/phoenixjayhernandez-max/premier-racing-info`
- Test locally: `python3 -m http.server 8765` then load it with Playwright (Chromium is preinstalled).
- Commit, then push with `git pull --rebase` retries (robots push often).
- Plans and ideas: see `ROADMAP.md`. Affiliate links (built, switched off): see `MONETIZATION.md`; settings are `AFFILIATE` in index.html.

## Keeping it up to date, section by section
The site is split into 13 sections (calendar, results, standings, series directory, watch, tickets, tracks, news, search pages, photos, accounts, design, legal). See `SECTIONS.md`. Run `node tools/check-site.mjs` to list what's out of date in each one (the daily rebuild saves it to `STATUS.md`), then fix one section at a time, lowest number first.

## Dakar 2027 guide (Jan 1, 2027)
- `/races/dakar-rally-2027/`, all data and text in `tools/dakar.mjs`. From Jan 9 to 23, add each stage's bike and car winner (`win`) and the overall top three (`leaders`) every day, then run `node tools/build-pages.mjs` and commit. After the finish fill `champs` and set `over: true`. Update `checked` each time.
- Re-check on Jan 5-8: distances, entry list, start times, FloRacing's schedule.
- Linked from the home "Race guides" list and the W2RC sheet through `WORLD_GUIDES` in index.html (hidden after Jan 26, and for people hiding W2RC results once it starts). Use the same list for other big races outside the app's 13 calendars.

## Spoiler-free mode and season years (Jan 1, 2027)
- Spoiler-free mode: fans pick series (Settings, or "Hide results" on a race or series sheet) and the app hides winners, standings, champions, headlines and videos for them. Code sits next to `APP_TO_WORLD` in index.html. `hushed(id)` is the one check (app or world.js id): wrap any new place that shows a result in it. "Show results" opens one series for 6 hours (`SPOIL_MS`). Saved on the phone (`SPKEY`) and sent with the alert settings as `prefs.spoil`.
- Alerts: result alerts for those series say "The result is in" and open the race sheet; pole and mid-race updates aren't sent (`quiet` in send-push.mjs).
- Not covered: the static race, series and recap pages, and untagged headlines. GA events `spoiler_open`, `spoiler_free`, `spoiler_show`.
- Champion years come from each series' world.js `season` text (`champYear()` / `yearIn()`), never today's date. In January the latest champions are still last year's. Keep a year in every `season` text.

## Time changed alerts (Dec 28, 2026)
- Every push run compares RAW dates/status, SESSIONS and WORLD_TIMES with the last run (`state.sched` in push-state.json; rules in `tools/schedule-changes.mjs`, test with `node tools/test-schedule-changes.mjs`). Moved sessions, new race dates and cancellations go to followers of that series, 8 AM to 10 PM Central unless the session is within 12 hours. Moves under 5 minutes and renamed sessions are ignored, and races over 60 days out get a tag but no alert.
- To announce a change, just edit the time and keep the session name the same.
- `schedule-changes.json` (written by the push robot) feeds the "Updated, was 1:40 PM" tags in the app and on race pages. On by default; people can switch it off under Alerts ("Start time changed or race cancelled", `types.change`).
- Also fixed: old winners were sent again every 30 days (results now only go out within 10 days of the race), and races named after themselves (Rolex 24, Daytona 500, The Clash) now count as races for "Races" followers.

## Daytona 500 and Clash guides, next-race links (Dec 21, 2026)
- `tools/race-guides.mjs` now has the Daytona 500 and the Clash. New optional fields are listed at the top of that file (`on`/`onText` name the race's real channel instead of every NASCAR partner). Re-check entry lists, practice times and the No. 99 and Keselowski entries in late January and again on race week.
- Every race page has "Next races to follow": the next race in the series plus upcoming guides. The home page has a "Race guides" list (`GUIDE_LINKS` in index.html, GA event `race_guide_click`). Add a line there with each new guide.
- GA4 has an active "Bot Traffic" filter (traffic_type = bot) since Dec 21, 2026, so sessions drop from that date.

## Bot traffic, race-page reminders, trip links (Dec 14, 2026)
- Bot traffic: GA showed lots of Direct, 0-second visits from screen size 1280x1200 (plus 1600x1600, 800x600, 1280x1600 etc.), mostly China/Singapore and data centers. The GA snippet (index.html and `ANALYTICS` in build-pages.mjs) tags these, plus `navigator.webdriver` and bot/headless user agents, with `traffic_type: "bot"`. A GA4 data filter (Admin › Data collection › Data filters, type Internal traffic, value `bot`) drops them. Filters only apply going forward.
- "🔔 Remind me" was removed from the home hero and featured card (no taps). The hero button is now "Times, TV & tickets" (opens the race sheet, `home_race_tap` from `hero_btn`). Every upcoming race page has a "Don't miss the start" card near the top: add the series calendar feed, or lock-screen alerts (`/?alerts=<s>&from=race_top`). GA event `race_alert_click` (race, kind calendar|push).
- `STAY` in index.html: trip links for big travel races (Daytona 24 for now). Those race pages get a "Plan your trip" card right under the intro with tickets and hotels, and their bottom Tickets card is skipped. `hotelSearch()` is a Google Hotels search until the Booking.com affiliate is switched on. GA event `trip_click` (race, kind tickets|stay).
- Fixed: race-page FAQ ("Questions fans ask") wasn't being inserted since Nov 16 because the bottom button row changed.

## Big-race guides (Dec 18, 2026)
- `tools/race-guides.mjs`: deep guide for one race page, keyed by race id (Rolex 24 2027 first). Adds jump links, weekend highlights, the full entry list, TV windows, a going-to-the-race section, extra FAQ, and its own search title/description. It switches off once the race is done.
- After editing it, run `node tools/build-pages.mjs` and commit the output (pages.yml isn't triggered by this file; the daily rebuild also picks it up).
- Rolex 24: re-check IMSA's schedule, the entry list (TBD drivers), parking and camping weekly, and daily in race week; update `checked`.
