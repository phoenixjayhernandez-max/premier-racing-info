// Dakar Rally 2027 guide: /races/dakar-rally-2027/ (built by build-pages.mjs).
// Update this file only, then run `node tools/build-pages.mjs`. During the rally, add each day's winners to that stage:
//   win: { bikes: "Rider (Bike)", cars: "Driver (Car)" }   and the overall top three to LEADERS when they're published.
// Set `over: true` and fill CHAMPS after Jan 23. Never guess: leave a stage without `win` until an official or trusted source has it.
// Distances are the organisers' revised figures (published Dec 24, after the start moved from Loulé to Portimão), in km; the page shows miles.
// Sources: 131offroad.com revised route (Dec 24, 2026), dakar.ma stage table (roadbook figures), RACER route story (Oct 30, 2026),
// carburando.com and 131offroad.com entry lists (Dec 29-30, 2026), Wikipedia 2026 Dakar Rally (2026 winners), FloRacing event page.
export const DAKAR = {
  url: "/races/dakar-rally-2027/", start: "2027-01-09", end: "2027-01-23", checked: "2027-01-01", over: false,
  // [date, label, route, timed km, total km, note, extra]
  stages: [
    { d: "2027-01-09", n: "Prologue", r: "Portimão loop, Portugal", ss: 23, t: 312, note: "Short timed run from the Algarve circuit, then the start podium at Vilamoura marina" },
    { d: "2027-01-10", n: "Stage 1", r: "Portimão to the ferry", ss: 118, t: 602, note: "Last stage in Europe, then the overnight crossing to Nador. Bikes cover 519 miles in all" },
    { d: "2027-01-11", n: "Transfer", r: "Nador to Bouarfa, Morocco", ss: 0, t: 444, note: "No racing today" },
    { d: "2027-01-12", n: "Stage 2", r: "Bouarfa loop", ss: 368, t: 505, note: "First stage in Africa" },
    { d: "2027-01-13", n: "Stage 3", r: "Bouarfa loop", ss: 388, t: 474 },
    { d: "2027-01-14", n: "Stage 4", r: "Bouarfa to Zagora", ss: 486, t: 736, note: "Merzouga dunes" },
    { d: "2027-01-15", n: "Stage 5", r: "Zagora loop", ss: 375, t: 552, note: "Erg Chegaga dunes" },
    { d: "2027-01-16", n: "Stage 6", r: "Zagora to Agadir", ss: 357, t: 757 },
    { d: "2027-01-17", n: "Rest day", r: "Agadir", ss: 0, t: 0, note: "No racing today" },
    { d: "2027-01-18", n: "Stage 7", r: "Agadir to Smara", ss: 498, t: 809, note: "The longest timed stage" },
    { d: "2027-01-19", n: "Stage 8", r: "Smara to the marathon camp", ss: 349, t: 502, note: "Marathon stage: no help from the team overnight" },
    { d: "2027-01-20", n: "Stage 9", r: "Marathon camp to Smara", ss: 379, t: 599, note: "Second half of the marathon" },
    { d: "2027-01-21", n: "Stage 10", r: "Smara loop", ss: 470, t: 559 },
    { d: "2027-01-22", n: "Stage 11", r: "Smara to Marrakech", ss: 340, t: 945, note: "The longest day of the rally" },
    { d: "2027-01-23", n: "Stage 12", r: "Marrakech loop", ss: 66, t: 241, note: "Finish" },
  ],
  leaders: null, // { after: "Stage 5", bikes: [["Rider", "Bike", "gap"]], cars: [...] }
  champs: [],    // [["Bikes", "Rider (Bike)"], ["Cars", "Driver / Co-driver (Car)"]]
  cars: [
    ["224", "Nasser Al-Attiyah / Max Delfino", "Ford Raptor", "Won Dakar 2026"],
    ["225", "Carlos Sainz / Daniel Oliveras", "Ford Raptor"],
    ["226", "Mattias Ekström / Emil Bergkvist", "Ford Raptor"],
    ["227", "Nani Roma / Álex Haro", "Ford Raptor", "2nd in 2026"],
    ["228", "Mitch Guthrie Jr. / Kellon Walch", "Ford Raptor", "USA"],
    ["201", "Yazeed Al-Rajhi / Timo Gottschalk", "Toyota Hilux"],
    ["202", "Henk Lategan / Brett Cummings", "Toyota Hilux"],
    ["203", "Seth Quintero / Andrew Short", "Toyota Hilux", "USA, 2026 rally-raid world champions"],
    ["214", "Fernando Alonso / Marc Coma", "Aston Martin Dreadnought", "Two-time F1 champion"],
    ["219", "Sébastien Loeb / Fabian Lurquin", "Aston Martin Dreadnought"],
    ["223", "Lucas Moraes / Pablo Moreno", "Aston Martin Dreadnought"],
  ],
  bikes: [
    ["77", "Luciano Benavides", "KTM", "Won Dakar 2026 by 2 seconds"],
    ["9", "Ricky Brabec", "Honda", "USA, 2nd in 2026"],
    ["1", "Daniel Sanders", "KTM"],
    ["73", "Edgar Canet", "KTM"],
    ["68", "Tosha Schareina", "Honda"],
    ["42", "Adrien Van Beveren", "Honda"],
    ["84", "Martim Ventura", "Honda"],
    ["10", "Skyler Howes", "ZXMoto", "USA"],
    ["46", "Ross Branch", "Hero"],
    ["11", "Ignacio Cornejo", "Hero"],
    ["19", "Michael Docherty", "Hero"],
  ],
  won26: [["Bikes", "Luciano Benavides", "KTM"], ["Cars", "Nasser Al-Attiyah / Fabian Lurquin", "Dacia Sandrider"], ["Trucks", "Vaidotas Žala and crew", "Iveco"], ["Challenger", "Pau Navarro / Jan Rosa", "Taurus"], ["SSV", "Brock Heger / Max Eddy", "Polaris RZR"], ["Stock", "Rokas Baciuška / Oriol Vidal", "Defender"]],
  src: [["131 Off-Road: revised route", "https://131offroad.com/2026/12/24/revised-new-2027-dakar-rally-route/"], ["Dakar.ma: stage table", "https://dakar.ma/en/stages-2027/"], ["RACER: route announcement", "https://racer.com/2026/10/30/dakar-rally-set-for-portugal-to-morocco-route-in-2027"], ["131 Off-Road: entry list", "https://131offroad.com/2026/12/19/2027-dakar-rally-fia-entry-list/"], ["Carburando: entry list", "https://www.carburando.com/internacional/lista-completa-de-inscriptos-del-dakar-2027-pilotos-equipos-y-numeros-id202372"], ["RacingNews365: Van den Brink out", "https://racingnews365.nl/van-den-brink-mist-dakar-door-ernstig-ongeluk"], ["Wikipedia: 2026 Dakar Rally (CC BY-SA 4.0)", "https://en.wikipedia.org/wiki/2026_Dakar_Rally"]],
};
const mi = km => Math.round(km * 0.621371);
const fD = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric" });
const num = n => n.toLocaleString("en-US");

export function dakarPage({ esc, faqHTML, faqLD, page, SITE, today }){
  const G = DAKAR, tot = mi(G.stages.reduce((a, s) => a + s.ss, 0)), all = mi(G.stages.reduce((a, s) => a + s.t, 0));
  const done = G.over || today > G.end, started = today >= G.start, anyWin = G.stages.some(s => s.win), last = [...G.stages].reverse().find(s => s.win);
  const ans = G.champs.length ? `${G.champs.map(c => `${c[1]} won in ${c[0].toLowerCase()}`).join(", and ")} at the 2027 Dakar Rally, which ran January 9 to 23 from Portugal to Morocco.`
    : `The 2027 Dakar Rally runs January 9 to 23. It starts in Portimão, Portugal, crosses to Morocco by ferry and finishes in Marrakech, with a prologue and 12 stages. In the US, it streams on FloRacing.`;
  const css = `<style>.dk{width:100%}.dk td,.dk th{vertical-align:top}.dk .r{white-space:nowrap}.dk tr.now td{background:color-mix(in oklab,var(--sig) 14%,transparent)}.dk tr.off td{color:var(--sub)}.dk small{display:block}.dk .tg{display:inline-block;background:var(--sig);color:#fff;border-radius:4px;padding:1px 7px;font-size:.75rem;font-weight:700;margin-left:6px}</style>`;
  const row = s => `<tr data-d="${s.d}"${s.ss ? "" : ` class="off"`}><td style="white-space:nowrap">${fD.format(new Date(s.d + "T12:00Z")).replace(", ", "<br>")}</td><td><b>${esc(s.n)}</b><small>${esc(s.r)}</small>${s.note ? `<small>${esc(s.note)}</small>` : ""}${s.win ? `<small><b>Bikes:</b> ${esc(s.win.bikes || "TBC")}</small><small><b>Cars:</b> ${esc(s.win.cars || "TBC")}</small>` : ""}</td><td class="r">${s.ss ? num(mi(s.ss)) : "–"}</td><td class="r">${s.t ? num(mi(s.t)) : "–"}</td></tr>`;
  const ent = L => `<table><tr><th>No.</th><th>Driver</th><th>Vehicle</th></tr>${L.map(x => `<tr><td>${x[0]}</td><td>${esc(x[1])}${x[3] ? `<br><small>${esc(x[3])}</small>` : ""}</td><td>${esc(x[2])}</td></tr>`).join("")}</table>`;
  const top3 = (t, L) => L && L.length ? `<h3>${t}</h3><table><tr><th>Pos</th><th>Name</th><th class="r">Gap</th></tr>${L.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x[0])}<br><small>${esc(x[1] || "")}</small></td><td class="r">${esc(x[2] || (i ? "" : "Leader"))}</td></tr>`).join("")}</table>` : "";
  const qa = [
    ["When is the 2027 Dakar Rally?", "January 9 to 23, 2027. The rest day is Sunday, January 17, in Agadir, Morocco."],
    ["Where is the 2027 Dakar Rally?", "In Portugal and Morocco. It starts at the Algarve circuit in Portimão and finishes in Marrakech. The Dakar had been in Saudi Arabia since 2020."],
    ["Why did the Dakar leave Saudi Arabia?", "Organizers moved the 2027 rally because of the conflict in the Middle East. They plan to go back to Saudi Arabia for the 50th edition."],
    ["How can I watch the Dakar Rally in the US?", `FloRacing streams it in the US, with a subscription. Official highlights go up on YouTube.`],
    ["What time do Dakar stages start?", "Early in the morning in Portugal and Morocco, which is the middle of the night in the US. Most results are in by the US morning or early afternoon."],
    ["How long is the 2027 Dakar Rally?", `About ${num(all)} miles for cars, with about ${num(tot)} of them timed. Bikes drive a longer road section on Stage 1.`],
    ["What is a marathon stage?", "Two days with no help in between. On January 19 and 20, crews spend the night at a remote camp and fix their own vehicles."],
    ["Who won the 2026 Dakar Rally?", "Luciano Benavides won in bikes for KTM, by 2 seconds over Ricky Brabec. Nasser Al-Attiyah won in cars for Dacia. Al-Attiyah drives a Ford in 2027."],
  ];
  if (G.champs.length) qa.unshift(["Who won the 2027 Dakar Rally?", `${G.champs.map(c => `${esc(c[0])}: ${esc(c[1])}`).join(". ")}.`]);
  const body = `${css}<p class="answer">${esc(ans)}</p>
<section class="card"><h2>How to watch in the US</h2><div class="btns"><a class="btn" href="https://www.floracing.com/events/16484192-2027-the-dakar-rally" rel="noopener">FloRacing</a><a class="btn" href="https://www.youtube.com/results?search_query=Dakar+Rally+2027+highlights" rel="noopener">YouTube highlights</a><a class="btn p" href="/?alerts=w2rc&amp;from=race">🔔 Get rally-raid alerts</a></div><p><small>FloRacing needs a subscription. Stages run overnight in the US, so most results are in by the US morning or early afternoon.</small></p></section>
${G.leaders ? `<section class="card"><h2>Overall after ${esc(G.leaders.after)}</h2>${top3("Bikes", G.leaders.bikes)}${top3("Cars", G.leaders.cars)}</section>` : ""}
<section class="card"><h2>${anyWin ? "Stages and winners" : "Every stage, in miles"}</h2>${last && !done ? `<p>Latest: ${esc(last.n)}.</p>` : ""}<table class="dk"><tr><th>Date</th><th>Stage</th><th class="r">Timed</th><th class="r">Total</th></tr>${G.stages.map(row).join("")}<tr><td></td><td><b>Whole rally</b><small>Car distances</small></td><td class="r"><b>${num(tot)}</b></td><td class="r"><b>${num(all)}</b></td></tr></table><p><small>Timed miles decide the rally. The rest is driving to and from the timed part. These are the organizers' revised distances from late December, and they can still change.</small></p></section>
<section class="card"><h2>Cars to watch</h2>${ent(G.cars)}</section>
<section class="card"><h2>Bikes to watch</h2>${ent(G.bikes).replace("<th>Driver</th><th>Vehicle</th>", "<th>Rider</th><th>Bike</th>")}</section>
<section class="card"><h2>Also racing</h2><p>American Sara Price and 14-time Dakar winner Stéphane Peterhansel drive for Defender in the Stock class. Vaidotas Žala is back to defend his truck win. Dutch truck driver Martin van den Brink is out after a serious accident in late December. The provisional list in December had 393 entries.</p></section>
<section class="card"><h2>2026 winners</h2><table><tr><th>Class</th><th>Winner</th><th>Vehicle</th></tr>${G.won26.map(x => `<tr><td>${x[0]}</td><td>${esc(x[1])}</td><td>${esc(x[2])}</td></tr>`).join("")}</table></section>
<section class="card"><h2>Seeing it in Portugal</h2><p>The start podium is at Vilamoura marina on Saturday, January 9. First vehicles are expected around 9 a.m. local time, and the big names between about 12:30 and 3 p.m. Autograph sessions are planned at the Algarve circuit January 6 to 8. Spectator maps are due January 5, so check the official Dakar site before you go.</p></section>
${faqHTML(qa)}
<p><a class="btn" href="/series/w2rc/">Rally-raid championship</a> <a class="btn" href="/calendar/">Race calendar</a></p>
<p><small>Sources: ${G.src.map(s => `<a href="${esc(s[1])}" rel="noopener">${esc(s[0])}</a>`).join(" · ")}. Checked ${new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "long", day: "numeric", year: "numeric" }).format(new Date(G.checked + "T12:00Z"))}.</small></p>
<script>(function(){var n=new Date(),k=n.getFullYear()+"-"+String(n.getMonth()+1).padStart(2,"0")+"-"+String(n.getDate()).padStart(2,"0"),r=document.querySelector('tr[data-d="'+k+'"]');if(r){r.classList.add("now");var b=r.querySelector("b");if(b)b.insertAdjacentHTML("afterend",'<span class="tg">Today</span>')}})()</script>`;
  const title = G.champs.length ? "Dakar Rally 2027 Results: Winners, Stages & Standings" : anyWin ? "Dakar Rally 2027 Results, Stage Winners & Route" : "Dakar Rally 2027: Stages, Dates, Route & How to Watch";
  const desc = `Dakar Rally 2027, January 9–23: every stage from Portugal to Morocco with dates and miles, top cars and bikes, and how to watch in the US.`;
  return page({ url: G.url, title, desc, h1: "Dakar Rally 2027", photo: ["w2rc"], appLink: "/?series=w2rc", tick: ["Dakar Rally", "Portugal to Morocco", "January 9–23", "12 stages", "Marrakech finish"],
    crumbs: [{ name: "W2RC / Dakar", item: SITE + "/series/w2rc/" }, { name: "Dakar Rally 2027", item: SITE + G.url }], body,
    jsonld: [{ "@context": "https://schema.org", "@type": "SportsEvent", name: "Dakar Rally 2027", sport: "Rally raid", startDate: G.start, endDate: G.end, eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode", url: SITE + G.url, location: { "@type": "Place", name: "Portimão, Portugal to Marrakech, Morocco", address: { "@type": "PostalAddress", addressLocality: "Portimão", addressCountry: "PT" } }, description: desc }, faqLD(qa)] });
}
