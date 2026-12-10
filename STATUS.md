# Site status

Checked 2026-12-09 by `node tools/check-site.mjs`. Sections are in the order we work through them (see SECTIONS.md).

| # | Section | To do |
|---|---|---|
| 1 | Calendar & race pages | ✅ 0 |
| 2 | Results & picks | ⚠️ 1 |
| 3 | Standings | ✅ 0 |
| 4 | Series directory | ✅ 0 |
| 5 | Watch | ⚠️ 3 |
| 6 | Tickets | ✅ 0 |
| 7 | Tracks & races near you | ✅ 0 |
| 8 | News | ✅ 0 |
| 9 | Search pages | ✅ 0 |
| 14 | eSports | ⚠️ 5 |
| 15 | Series data files | ⚠️ 11 |
| 10 | Photos | by hand |
| 11 | Accounts, alerts & picks game | by hand |
| 12 | Design & speed | by hand |
| 13 | Legal pages | by hand |

## 1. Calendar & race pages
_Race dates, session start times and per-session stream links (RAW, SESSIONS, SESSION_WATCH)_

- Nothing to do.

## 2. Results & picks
_Winners on race pages and the top three used to score picks (WINNERS, PODIUMS, RESULT_FOR)_

- [ ] No highlights video yet: Abu Dhabi Grand Prix (Formula 1, 2026-12-06) (add to HIGHLIGHTS)

<details><summary>Up to date (14)</summary>

- Winner saved: Las Vegas Grand Prix (Formula 1, 2026-11-21)
- Winner saved: Qatar Grand Prix (Formula 1, 2026-11-29)
- Winner saved: Abu Dhabi Grand Prix (Formula 1, 2026-12-06)
- Winner saved: Adelaide (GT World Challenge Australia, 2026-11-29)
- Winner saved: Portuguese Grand Prix (MotoGP, 2026-11-22)
- Winner saved: Valencia Grand Prix (MotoGP, 2026-11-29)
- Highlights video: Qatar Grand Prix (Formula 1, 2026-11-29)
- Highlights video: Valencia Grand Prix (MotoGP, 2026-11-29)
- Picks scored: United States Grand Prix (Formula 1, 2026-10-25)
- Picks scored: Mexico City Grand Prix (Formula 1, 2026-11-01)
- Picks scored: São Paulo Grand Prix (Formula 1, 2026-11-08)
- Picks scored: Las Vegas Grand Prix (Formula 1, 2026-11-21)
- Picks scored: Qatar Grand Prix (Formula 1, 2026-11-29)
- Picks scored: Abu Dhabi Grand Prix (Formula 1, 2026-12-06)

</details>

## 3. Standings
_Last race, standings and notes for all 21 series (STATS, MORE_STATS)_

- Nothing to do.

<details><summary>Up to date (20)</summary>

- Formula 1: current (Abu Dhabi Grand Prix (season finale))
- IMSA WeatherTech: current (Motul Petit Le Mans (season finale))
- FIA WEC: current (6 Hours of Monza (season finale))
- GT Europe: current (3 Hours of Portimão)
- GT Asia: current (Shanghai finale)
- Supercup: current (Monza (season finale))
- Carrera Cup NA: current (Circuit of The Americas (season finale))
- Mustang: current (Circuit of The Americas (season finale))
- GT Australia: current (Adelaide (season finale))
- GT America: current (Indianapolis 8 Hour (season finale))
- NASCAR Cup: current (Championship Race)
- IndyCar: current (Grand Prix of Monterey (season finale))
- MotoGP: current (Valencia GP (season finale))
- Formula E: last race London ePrix (season finale) (2026-08-16)
- WRC: last race Rally Italia Sardegna (2026-10-04)
- Supercars: last race Adelaide Grand Final (Race 37, season finale) (2026-11-29)
- Super GT: last race Motegi Grand Final (season finale) (2026-11-08)
- DTM: last race Hockenheim finale, Race 2 (2026-10-11)
- Formula 2: last race Abu Dhabi Feature Race (season finale) (2026-12-06)
- ELMS: last race 4 Hours of Portimão (season finale) (2026-10-10)

</details>

## 4. Series directory
_All 109 series: status, champion or leader, next round, season dates (world.js)_

- Nothing to do.

<details><summary>Up to date (2)</summary>

- Directory last researched Dec 3, 2026 (6 days ago)
- Every series has a current status and next round

</details>

## 5. Watch
_Where to watch in the US, per series and per session (WATCH, world.js watch, WORLD_TIMES)_

- [ ] Old start times to clear from WORLD_TIMES: f2, tcr-south-america, turismo-carretera, lemons
- [ ] Stock Car Pro races this weekend (Super Final, Interlagos · Dec 13) with no start time
- [ ] TC2000 races this weekend (Gran Premio Coronación, Alta Gracia (finale) · Dec 12–13) with no start time

<details><summary>Up to date (14)</summary>

- Formula 1: Apple TV, F1 live timing
- IMSA WeatherTech: Peacock, NBC / USA Network
- World Endurance: HBO Max, truTV
- GT World Challenge America: GT World on YouTube, Twitch, FS1
- GT World Challenge Europe: GT World on YouTube, Twitch
- GT World Challenge Asia: GT World on YouTube, Twitch
- GT World Challenge Australia: GT World on YouTube, Twitch
- Porsche Mobil 1 Supercup: Apple TV
- Porsche Carrera Cup North America: IMSA on YouTube, Peacock
- Ford Mustang Challenge: IMSA on YouTube, Peacock
- NASCAR Cup Series: FOX Sports / FS1, Prime Video, TNT / HBO Max, NBC / USA / Peacock
- IndyCar: FOX Sports / FS1
- MotoGP: FOX Sports / FS1
- Lemons: start time saved for this weekend

</details>

## 6. Tickets
_Official ticket links per race and per series (TICKETS, SERIES_TICKETS, CIRCUIT_SITES)_

- Nothing to do.

<details><summary>Up to date (1)</summary>

- 3 of 3 races in the next 60 days have an official ticket or circuit link

</details>

## 7. Tracks & races near you
_Track pages and the state/country lists (GEO, CIRCUIT_SITES)_

- Nothing to do.

<details><summary>Up to date (1)</summary>

- All 96 upcoming circuits have a location and website

</details>

## 8. News
_Headlines collected every 30 minutes (news.json, news.yml)_

- Nothing to do.

<details><summary>Up to date (1)</summary>

- News last collected 0.1 hours ago (600 headlines)

</details>

## 9. Search pages
_The ~530 generated pages, sitemap and the crawlable block in index.html (tools/build-pages.mjs, pages.yml)_

- Nothing to do.

<details><summary>Up to date (2)</summary>

- Pages last rebuilt December 10, 2026
- 568 pages in the sitemap

</details>

## 14. eSports
_Sim racing championships, upcoming events and official games on the eSports tab (ESPORTS in index.html)_

- [ ] eSports tab last checked 2026-11-26 (13 days ago)
- [ ] 2 upcoming eSports events listed — add the next iRacing special events, pro finals and new seasons
- [ ] F1 Sim Racing World Championship: check whether the next season has been announced
- [ ] Porsche Esports Supercup: check whether the next season has been announced
- [ ] Gran Turismo World Series: finals are over, add the champion and set status to Finished

<details><summary>Up to date (3)</summary>

- F1 Sim Racing World Championship: Finished
- eNASCAR Coca-Cola iRacing Series: Finished
- Porsche Esports Supercup: Finished

</details>

## 15. Series data files
_Calendar, results, standings and entry lists for the 96 series outside the app (data/series/<id>.json, SERIES-DATA.md)_

- [ ] Japanese Super Formula Championship: check whether the 2027 calendar is out
- [ ] FIA Formula 2 Championship: no winner for Yas Marina (finale)
- [ ] FIA Formula 2 Championship: check whether the 2027 calendar is out
- [ ] FIA Formula 3 Championship: check whether the 2027 calendar is out
- [ ] F1 Academy: check whether the 2027 calendar is out
- [ ] No data file yet (full tier): Indy NXT by Firestone → data/series/indynxt.json
- [ ] No data file yet (full tier): ABB FIA Formula E World Championship → data/series/formulae.json
- [ ] No data file yet (full tier): European Le Mans Series → data/series/elms.json
- [ ] No data file yet (full tier): DTM (Deutsche Tourenwagen Masters) → data/series/dtm.json
- [ ] No data file yet (full tier): Super GT Series → data/series/supergt.json
- [ ] 87 more series still without a data file (see data/series/tiers.json)

<details><summary>Up to date (4)</summary>

- Japanese Super Formula Championship (full): 7 rounds, checked 2026-11-30
- FIA Formula 2 Championship (full): 14 rounds, checked 2026-12-03
- FIA Formula 3 Championship (full): 9 rounds, checked 2026-12-03
- F1 Academy (full): 7 rounds, checked 2026-12-03

</details>
