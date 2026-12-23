"use strict";
// Purple Sector on the phone. Reads the team's best laps that the PC app uploads. Read only.
const API="https://lpedwlvhaqjpeimgpbzx.supabase.co/rest/v1/rpc/",KEY="sb_publishable_jrEOVDLKlOaqmJ_Kut4SSQ_iNoaDcuz";
const $=q=>document.querySelector(q),M=$("#m");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const mem={};const ls={get(k){try{return localStorage.getItem("ps-"+k)}catch(e){return mem[k]??null}},set(k,v){mem[k]=v;try{localStorage.setItem("ps-"+k,v)}catch(e){}},del(k){delete mem[k];try{localStorage.removeItem("ps-"+k)}catch(e){}}};
const J=(s,d)=>{try{return JSON.parse(s)??d}catch(e){return d}};
let code=ls.get("code"),laps=J(ls.get("laps"),[]),people=J(ls.get("people"),{}),me=ls.get("me")||"",pin=ls.get("pin")||"",prof="",editing=false,want="",view="team",sel={track:"",a:"",b:"",s:""},zi=0,q=null,round=null,run=0,typed="";
let seen=J(ls.get("seen"),null);
const standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true,iOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
const readHash=()=>{if(!location.hash.startsWith("#code="))return"";try{return decodeURIComponent(location.hash.slice(6)).trim()}catch(e){return""}};
const inviteURL=()=>location.origin+location.pathname+"#code="+encodeURIComponent(code);
// An iPhone gives a Home Screen app its own empty storage. Leaving the code in the address (and dropping the
// manifest, whose start page would replace it) lets the Home Screen copy open already connected.
function holdCode(){if(iOS&&!standalone){document.querySelector("link[rel=manifest]")?.remove();if(code)history.replaceState(null,"","#code="+encodeURIComponent(code))}else if(location.hash)history.replaceState(null,"",location.pathname)}
{const c=readHash();if(c&&c!==code){if(code){laps=[];people={};me="";for(const k of["laps","people","me","seen","dirty","pin"])ls.del(k);pin="";seen=null}code=c;ls.set("code",c)}}
let installEvt=null;addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvt=e;if(view==="me"&&code&&me)draw()});
const COLORS=["#b98aff","#62b0ff","#ff7a70","#4fd18b","#f3c94f","#ff9ad5","#5fd9d4","#ff9f55"];
const nm=d=>people[d]?.name||d,col=d=>{
  if(COLORS.includes(people[d]?.color))return people[d].color; // else the next color nobody picked
  const taken=Object.values(people).map(p=>p.color),free=COLORS.filter(c=>!taken.includes(c)),left=[...new Set(laps.map(l=>l.driver).concat(Object.keys(people),d))].filter(x=>!COLORS.includes(people[x]?.color)).sort();
  const f=free.length?free:COLORS;return f[left.indexOf(d)%f.length]};
const mine=()=>people[me]||{};
const str=(v,n)=>typeof v==="string"?v.slice(0,n):"";
function clean(d){d=d&&typeof d==="object"?d:{};const o={name:str(d.name,30),color:str(d.color,9),car:str(d.car,40),wheel:str(d.wheel,40),focus:str(d.focus,200),num:/^\d{1,3}$/.test(d.num)?d.num:"",photo:typeof d.photo==="string"&&d.photo.length<40000&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(d.photo)?d.photo:"",goals:{},notes:{},quiz:{}};
  for(const[k,v]of Object.entries(d.quiz||{}).slice(0,60))if(Number.isInteger(v)&&v>=0&&v<=10)o.quiz[k]=v;
  for(const[k,v]of Object.entries(d.goals||{}).slice(0,60))if(typeof v==="number"&&isFinite(v))o.goals[k]=v;for(const[k,v]of Object.entries(d.notes||{}).slice(0,60))if(typeof v==="string")o.notes[k]=v.slice(0,500);return o}
async function saveMe(ch){people[me]=clean({...mine(),...ch});ls.set("people",JSON.stringify(people));ls.set("dirty","1");return pushMe()}
// true = the team has it, false = couldn't reach the server, "pin" = this phone's PIN no longer fits the account
async function pushMe(){if(!me||ls.get("dirty")!=="1")return true;const b=JSON.stringify(mine());try{const r=await rpc("ps_member_save",{p_code:code,p_driver:me,p_pin:pin,p_data:mine()});if(r.status!=="ok")return"pin";if(JSON.stringify(mine())===b)ls.del("dirty");return true}catch(e){return false}}
const savedMsg=r=>r===true?"Saved":r==="pin"?"Saved on this phone only. Your PIN changed, so sign out and back in.":"Saved on this phone. The team sees it once it syncs.";
const face=(d,z)=>{const p=people[d]||{};return p.photo?`<img class="face" src="${p.photo}" alt="" style="width:${z}px;height:${z}px;border-color:${col(d)}">`:`<span class="face" aria-hidden="true" style="width:${z}px;height:${z}px;font-size:${Math.round(z*.42)}px;background:${col(d)};border-color:${col(d)}">${esc(p.num||nm(d)[0]||"?")}</span>`};
async function pullPeople(){try{const r=await rpc("ps_member_list",{p_code:code}),o={};for(const m of r)o[m.driver]=clean(m.data);if(me&&ls.get("dirty")==="1"&&people[me])o[me]=people[me];const ch=JSON.stringify(o)!==JSON.stringify(people);people=o;ls.set("people",JSON.stringify(o));return ch}catch(e){return false}}
let tt;function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),2600)}

const fmt=t=>{const ms=Math.round(t*1000),m=Math.floor(ms/60000);return m+":"+((ms%60000)/1000).toFixed(3).padStart(6,"0")};
const TEAMS=[["Iron Lynx","Mercedes-AMG"],["Garage 59","McLaren"],["The Bend Manthey","Porsche"]];
const car=c=>{const t=TEAMS.find(x=>c.startsWith(x[0]));return t?t[1]+" "+(c.match(/#\d+/)||[""])[0]:c.replace(/:\w+$/,"")};
const brand=c=>car(c).replace(/ #\d+$/,"");
const parseT=v=>{const m=String(v).trim().match(/^(?:(\d{1,2}):)?(\d{1,3}(?:\.\d{1,3})?)$/);if(!m)return null;const t=(+m[1]||0)*60+ +m[2];return t>20&&t<1200&&(!m[1]||+m[2]<60)?t:null};
const shortTrack=t=>t.replace(/ International( Circuit)?$| Speedway$|^Circuit de /g,"");
const mph=k=>Math.round(k*.621371),ft=m=>Math.round(m*3.28084/5)*5;
const ord=n=>n<1?"Neutral":n+(["th","st","nd","rd"][n]||"th");

async function rpc(fn,body){
  const r=await fetch(API+fn,{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store"});
  if(!r.ok){const j=await r.json().catch(()=>({}));throw Object.assign(new Error(j.message||"HTTP "+r.status),{bad:/bad team code/.test(j.message||"")})}
  return r.json();
}
// Lap traces are kept on the phone so they open with no signal.
const idb=new Promise(res=>{try{const r=indexedDB.open("purple-sector",1);r.onupgradeneeded=()=>r.result.createObjectStore("laps");r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)}catch(e){res(null)}});
const store=async(op,...a)=>{const d=await idb;if(!d)return;return new Promise(res=>{try{const r=d.transaction("laps",op==="get"||op==="getAllKeys"?"readonly":"readwrite").objectStore("laps")[op](...a);r.onsuccess=()=>res(r.result);r.onerror=()=>res()}catch(e){res()}})};
const cache=new Map();
async function raw(l){const k=l.id+"|"+l.rev;let b=await store("get",k);if(!b){b=await rpc("ps_sync_get",{p_code:code,p_id:l.id});if(!b)throw new Error("gone");await store("put",b,k)}return b}
async function load(l){
  const k=l.id+"|"+l.rev;if(cache.has(k))return cache.get(k);
  const b=await raw(l),u=Uint8Array.from(atob(b.replace(/\s/g,"")),c=>c.charCodeAt(0));
  const o=JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).text());
  const x=prep(o);cache.set(k,x);return x;
}
// Put the lap on an even grid of points so two laps line up by position on track.
const N=1200;
function prep(o){
  const c=o.ch,L=o.meta.track_len||c.d[c.d.length-1],g={L,meta:o.meta,t:[],spd:[],thr:[],brk:[],gear:[],x:[],z:[]};let i=0;const n=c.d.length;
  for(let k=0;k<N;k++){const d=k/N*L;while(i<n-2&&c.d[i+1]<d)i++;
    const f=Math.min(1,Math.max(0,(d-c.d[i])/((c.d[i+1]-c.d[i])||1)));
    for(const m of["t","spd","thr","brk","x","z"])g[m][k]=c[m][i]+(c[m][i+1]-c[m][i])*f;
    if(o.meta.game==="LMU")g.x[k]=-g.x[k]; // LMU's x axis runs the other way, so flip it or the map is mirrored
    g.gear[k]=c.gear[f<.5?i:i+1];if(c.lat&&c.edge){(g.lat??=[])[k]=c.lat[i]+(c.lat[i+1]-c.lat[i])*f;(g.edge??=[])[k]=c.edge[f<.5?i:i+1]}}
  g.zones=zones(g);return g;
}
// Slow spots: dips in speed of at least 12 km/h. These are numbered by us, not official turn numbers.
function zones(g){
  const s=g.spd.map((_,i)=>{let a=0;for(let j=-3;j<=3;j++)a+=g.spd[(i+j+N)%N];return a/7}),mins=[];
  let hi=s[0],hiI=0,lo=s[0],loI=0,down=true;
  for(let i=1;i<N;i++){if(down){if(s[i]<lo){lo=s[i];loI=i}else if(s[i]>lo+12){if(hi-lo>12)mins.push({i:loI,from:hiI});down=false;hi=s[i];hiI=i}}
    else{if(s[i]>hi){hi=s[i];hiI=i}else if(s[i]<hi-12){down=true;lo=s[i];loI=i}}}
  return mins.map((m,j)=>({i:m.i,from:j?m.from:0,to:j+1<mins.length?mins[j+1].from:N-1}));
}
// The gear held longest around the slowest point, so a half-finished downshift or neutral doesn't count.
function settled(g,m){const w=Math.round(25/g.L*N),c={};for(let i=m-w;i<=m+w;i++){const x=g.gear[(i+N)%N];if(x>0)c[x]=(c[x]||0)+1}return+(Object.entries(c).sort((a,b)=>b[1]-a[1])[0]||[g.gear[m]])[0]}
function facts(g,z){
  const near=Math.max(2,Math.round(25/g.L*N));let mi=z.i;
  for(let i=z.from;i<=z.to;i++)if(g.spd[i]<g.spd[mi])mi=i;
  // Of the separate presses of the pedal before the slow point, the one that takes off the most speed is the braking point.
  let st=null,top=0,e0=null,last=0;const done=()=>{if(e0===null)return;const d=g.spd[e0]-g.spd[Math.min(N-1,last+1)];if(d>top){top=d;st=e0}e0=null};
  for(let i=z.from;i<=Math.min(N-1,mi+near);i++)if(g.brk[i]>.1){if(e0===null)e0=i;last=i}else if(e0!==null&&i-last>near)done();done();
  if(st!==null&&st>=mi)st=null;
  let th=null;for(let i=mi;i<=z.to;i++)if(g.thr[i]>.5){th=i;break}
  const M1=g.L/N;return{mi,min:g.spd[mi],gear:settled(g,mi),brake:st,entry:st===null?null:g.spd[st],dist:st===null?null:Math.max(0,(mi-st)*M1),thr:th,thrDist:th===null?null:(th-mi)*M1,time:g.t[z.to]-g.t[z.from]};
}

const best=()=>{const o={};for(const l of laps){const T=o[l.game+"|"+l.track]??={track:l.track,game:l.game,d:{}};const c=T.d[l.driver];if(!c||l.lap_time<c.lap_time)T.d[l.driver]=l}
  return Object.values(o).map(T=>({...T,rows:Object.values(T.d).sort((a,b)=>a.lap_time-b.lap_time)}))};
const key=l=>l.game+"|"+l.track,byId=i=>laps.find(l=>l.id===i),onTrack=()=>laps.filter(l=>key(l)===sel.track).sort((a,b)=>a.lap_time-b.lap_time);
function fix(){ // keep the picks valid: A = your lap, B = the fastest other driver's
  if(!laps.length)return;if(!laps.some(l=>key(l)===sel.track))sel.track=key(laps[laps.length-1]);
  const on=onTrack();
  if(!on.some(l=>l.id===sel.a))sel.a=(on.find(l=>l.driver===me)||on[0]).id;
  if(!on.some(l=>l.id===sel.s))sel.s=on[0].id;
  if(!on.some(l=>l.id===sel.b)||sel.b===sel.a)sel.b=(on.find(l=>l.id!==sel.a&&l.driver!==byId(sel.a).driver)||on.find(l=>l.id!==sel.a)||{id:""}).id;
}
const lapName=l=>`${nm(l.driver)} ${fmt(l.lap_time)} · ${car(l.car)}`;
const pickTrack=()=>`<div style="margin-bottom:10px"><label for="st">Track</label><select id="st">${best().map(T=>{const k=T.game+"|"+T.track;return`<option value="${esc(k)}"${k===sel.track?" selected":""}>${esc(shortTrack(T.track))}</option>`}).join("")}</select></div>`;
const pickLap=(id,lab,w)=>`<div><label for="${id}">${lab}</label><select id="${id}" data-w="${w}">${onTrack().map(l=>`<option value="${esc(l.id)}"${l.id===sel[w]?" selected":""}>${esc(lapName(l))}</option>`).join("")}</select></div>`;

function mapSVG(g,o={}){
  const x0=Math.min(...g.x),x1=Math.max(...g.x),z0=Math.min(...g.z),z1=Math.max(...g.z),turn=(z1-z0)>(x1-x0)*1.1;
  const W=turn?z1-z0:x1-x0,H=turn?x1-x0:z1-z0,k=Math.min(600/W,400/H),P=i=>{const a=g.x[i]-x0,b=g.z[i]-z0;return turn?[b*k+30,(H-a)*k+30]:[a*k+30,b*k+30]};
  const lo=Math.min(...g.spd),hi=Math.max(...g.spd);let s="";const step=6;
  for(let i=0;i<N;i+=step){const a=P(i),b=P((i+step)%N);let c="#5d5472";
    if(o.col)c=o.col(i);else if(!o.focus){const f=(g.spd[i]-lo)/(hi-lo||1);c=`hsl(${Math.round(8+f*140)} 72% 60%)`}
    if(o.focus&&i>=o.focus.from&&i<=o.focus.to)c="#b98aff";
    s+=`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${c}" stroke-width="${o.focus&&c==="#b98aff"?13:8}" stroke-linecap="round"/>`}
  (o.zones||[]).forEach((z,j)=>{if(o.only!=null&&o.only!==j)return;const p=P(z.i);s+=`<circle cx="${p[0]}" cy="${p[1]}" r="15" fill="#0d0b12" stroke="#f3f0f8" stroke-width="2"/><text x="${p[0]}" y="${p[1]+7}" text-anchor="middle" font-size="20" fill="#f3f0f8">${o.names?o.names[j]:j+1}</text>`});
  const p=P(0);s+=`<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="#f3f0f8"/><circle id="dot" r="11" fill="#f3f0f8" stroke="#0d0b12" stroke-width="3" visibility="hidden"/>`;
  mapSVG.P=P;return`<div class="map"><svg viewBox="0 0 ${(W*k+60).toFixed(0)} ${(H*k+60).toFixed(0)}" role="img" aria-label="Track map">${s}</svg></div>`;
}
function chart(title,series,h,unit){
  let lo=Math.min(...series.flatMap(s=>s.v)),hi=Math.max(...series.flatMap(s=>s.v));if(unit==="s"){lo=Math.min(lo,0);hi=Math.max(hi,0)}const Y=v=>6+(h-12)*(1-(v-lo)/((hi-lo)||1));
  const lab=v=>unit==="s"?(v>0?"+":"")+v.toFixed(2):Math.round(v);
  return`<div class="row sm mu"><span>${title}</span><span class="num">${lab(lo)} to ${lab(hi)}${unit==="s"?" s":unit}</span></div><svg class="ch" viewBox="0 0 600 ${h}" preserveAspectRatio="none" style="height:${h*.62}px;margin-bottom:10px" role="img" aria-label="${title}">${unit==="s"?`<line x1="0" x2="600" y1="${Y(0)}" y2="${Y(0)}" stroke="#5d5472" stroke-dasharray="5 5"/>`:""}${series.map(s=>`<path d="${s.v.filter((_,i)=>i%2===0).map((v,i)=>(i?"L":"M")+(i/N*1200).toFixed(1)+" "+Y(v).toFixed(1)).join("")}" fill="none" stroke="${s.c}" stroke-width="2.2" vector-effect="non-scaling-stroke"/>`).join("")}<line class="cur" y1="0" y2="${h}" x1="-9" x2="-9" stroke="#f3f0f8" vector-effect="non-scaling-stroke"/></svg>`;
}
function scrub(say){const r=$("#sc");if(!r)return;const go=()=>{const i=+r.value,p=mapSVG.P(i),d=$("#dot");d.setAttribute("cx",p[0]);d.setAttribute("cy",p[1]);d.setAttribute("visibility","visible");document.querySelectorAll(".cur").forEach(c=>{c.setAttribute("x1",i/N*600);c.setAttribute("x2",i/N*600)});$("#rd").textContent=say(i)};r.oninput=go;go();document.querySelectorAll("svg.ch").forEach(c=>{const mv=e=>{const b=c.getBoundingClientRect();r.value=Math.max(0,Math.min(N-1,Math.round((e.clientX-b.left)/b.width*N)));go()};c.onpointerdown=e=>{mv(e);c.onpointermove=mv};c.onpointerup=c.onpointercancel=()=>{c.onpointermove=null}})}

const steps=n=>`<div class="steps" role="img" aria-label="Step ${n} of 3">${[1,2,3].map(i=>`<i${i<=n?' class="on"':""}></i>`).join("")}</div>`;
let setup=false;
async function draw(){
  const id=++run;$("#nav").hidden=!code||!me||setup||!!want;document.querySelectorAll("nav button").forEach(b=>b.dataset.v===view?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));
  if(!code)return askCode();
  if(want)return askPin();
  if(!me)return askWho();
  if(setup)return askInfo();
  if(view==="me")return meView();
  if(!laps.length){M.innerHTML=`<h2>No laps yet</h2><p class="mu">Open Purple Sector on your PC, type your name as <b>${esc(me)}</b>, and drive a clean lap. It shows up here about a minute after you're back in the menus.</p><button id="ck">Check again</button>`;$("#ck").onclick=async()=>{await sync();draw()};return}
  fix();
  if(view==="team")return team();
  M.innerHTML=`<div class="sk" style="height:46px"></div><div class="sk" style="height:300px"></div><div class="sk" style="height:150px"></div>`;
  try{const a=await load(byId(view==="study"?sel.s:sel.a)),b=view==="cmp"&&sel.b?await load(byId(sel.b)):null;if(id!==run)return;
    view==="lap"?lapView(a):view==="cmp"?cmpView(a,b):studyView(a)}
  catch(e){console.error(e);if(id===run){M.innerHTML=`${pickTrack()}<div class="card"><h3>This lap didn't load</h3><p class="mu">${navigator.onLine?"Try again in a moment.":"You're offline and this lap isn't saved on your phone yet."}</p><button id="again">Try again</button></div>`;bind();$("#again").onclick=draw}}
}
function askCode(){
  M.innerHTML=`${steps(1)}<h2>Join your team</h2><p class="mu">Easiest way: open the invite link a teammate sent you. Or paste the team code here.</p><form id="cf"><label for="ci">Team code or invite link</label><input id="ci" autocomplete="off" autocapitalize="off" spellcheck="false" required value="${esc(typed)}"><p id="ce" class="sm bad" role="alert">${esc(draw.err||"")}</p><button class="p wide">Join</button></form><details><summary>Where do I find the code?</summary><p class="mu">On your PC, open the Purple Sector folder, then data, then team.json. The code is in that file. Anyone already in the app can also send you a link from their Me tab.</p></details>`;
  $("#cf").onsubmit=async e=>{e.preventDefault();typed=$("#ci").value.trim();let v=typed;const m=v.match(/#code=([^\s&]+)/);if(m)try{v=decodeURIComponent(m[1])}catch(x){}v=v.replace(/^"|"$/g,"");$("#ce").textContent="Checking…";code=v;if(await sync(true)){ls.set("code",v);typed="";holdCode();draw()}};
}
function askWho(){
  const ds=[...new Set(laps.map(l=>l.driver).concat(Object.keys(people)))].sort();
  M.innerHTML=`${steps(2)}<h2>Which driver are you?</h2><p class="mu">Pick the name you use in Purple Sector on your PC. That links your laps to this phone.</p>${ds.map(d=>{const n=laps.filter(l=>l.driver===d).length;return`<button class="who" data-d="${esc(d)}">${face(d,44)}<span><b>${esc(nm(d))}</b>${nm(d)!==d?` <span class="mu sm">${esc(d)} on the PC</span>`:""}<br><span class="mu sm">${people[d]?"Has an account, needs the PIN":n?n+(n===1?" lap":" laps")+" uploaded, no account yet":"No laps yet"}</span></span></button>`}).join("")}
  <details${ds.length?"":" open"}><summary>I'm not on the list</summary><form id="wf" style="margin-top:8px"><label for="wn">Your name in Purple Sector</label><input id="wn" maxlength="30" required autocomplete="off"><p class="mu sm">Type it exactly as it is on your PC, capitals too. Your laps link up once you drive.</p><button class="wide">Use this name</button></form></details>`;
  const go=d=>{if(people[d]){want=d;draw();scrollTo(0,0);return}enter(d,true)};
  document.querySelectorAll(".who").forEach(b=>b.onclick=()=>go(b.dataset.d));$("#wf").onsubmit=e=>{e.preventDefault();const v=$("#wn").value.trim();if(v)go(v)};
}
function enter(d,fresh){me=d;want="";ls.set("me",d);sel.a=sel.b="";setup=fresh;prof="";editing=false;view="team";draw();scrollTo(0,0)}
const PIN='inputmode="numeric" pattern="[0-9]{4,8}" minlength="4" maxlength="8" autocomplete="off" type="password" required';
const pinErr=st=>st==="locked"?"Too many wrong tries. Wait 15 minutes, then try again.":"That PIN isn't right.";
function askPin(){const d=want;
  M.innerHTML=`<h2>Sign in</h2><div class="dn card" style="display:flex;align-items:center;gap:12px">${face(d,56)}<h3>${esc(nm(d))}</h3></div><form id="lf"><label for="lp">Your PIN</label><input id="lp" ${PIN}><p class="sm bad" id="le" role="alert"></p><button class="p wide">Sign in</button></form><button class="wide" id="lb">Back</button><p class="mu sm">Forgot it? Ask whoever runs the team to reset it. Your laps aren't affected.</p>`;
  $("#lb").onclick=()=>{want="";draw()};
  $("#lf").onsubmit=async e=>{e.preventDefault();const v=$("#lp").value;$("#le").textContent="Checking…";try{const r=await rpc("ps_member_login",{p_code:code,p_driver:d,p_pin:v});if(r.status==="ok"||r.status==="none"){pin=v;ls.set("pin",v);enter(d,r.status==="none");pushMe()}else{$("#le").textContent=pinErr(r.status);$("#lp").select()}}catch(x){$("#le").textContent="Couldn't reach the team. Check your signal and try again."}};
}
let shot=null;
const infoFields=()=>{const p=mine();shot=p.photo||"";return`<div style="display:flex;align-items:center;gap:14px"><span id="fp">${face(me,72)}</span><div><label class="btn" for="ph" style="margin:0">${p.photo?"Change photo":"Add a photo"}</label><input id="ph" type="file" accept="image/*" class="vh"></div><button type="button" id="phx"${p.photo?"":" hidden"}>Remove</button></div>
  <div class="two" style="grid-template-columns:2fr 1fr;margin:0"><div><label for="pn">Name the team sees</label><input id="pn" maxlength="30" required autocomplete="off" value="${esc(p.name||me)}"></div><div><label for="pu">Number</label><input id="pu" inputmode="numeric" pattern="[0-9]{1,3}" maxlength="3" autocomplete="off" value="${esc(p.num||"")}"></div></div>
  <label for="pc">Main car</label><input id="pc" maxlength="40" autocomplete="off" placeholder="Mercedes-AMG GT3" value="${esc(p.car||"")}">
  <label for="pw">Wheel and pedals</label><input id="pw" maxlength="40" autocomplete="off" placeholder="Wheel base, pedals" value="${esc(p.wheel||"")}">
  <label for="pf">What you're working on</label><input id="pf" maxlength="200" autocomplete="off" placeholder="Trail braking into slow corners" value="${esc(p.focus||"")}">
  <fieldset><legend>Your color</legend><div class="cols">${COLORS.map((c,i)=>`<label class="sw"><input type="radio" name="pcol" value="${c}"${c===col(me)?" checked":""} aria-label="Color ${i+1}"><i style="background:${c}"></i></label>`).join("")}</div></fieldset>`};
const readInfo=()=>({name:$("#pn").value.trim()||me,num:$("#pu").value.trim(),photo:shot||"",car:$("#pc").value.trim(),wheel:$("#pw").value.trim(),focus:$("#pf").value.trim(),color:$("[name=pcol]:checked")?.value||""});
function bindPhoto(){ // shrink to a small square so it loads fast and drops the photo's location data
  const show=()=>{$("#fp").innerHTML=shot?`<img class="face" src="${shot}" alt="Your photo" style="width:72px;height:72px">`:`<span class="face" style="width:72px;height:72px;font-size:30px;background:${col(me)}">${esc(($("#pn").value||me)[0])}</span>`;$("#phx").hidden=!shot};
  $("#phx").onclick=()=>{shot="";show()};
  $("#ph").onchange=e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{const z=Math.min(i.naturalWidth,i.naturalHeight),c=document.createElement("canvas");c.width=c.height=200;c.getContext("2d").drawImage(i,(i.naturalWidth-z)/2,(i.naturalHeight-z)/2,z,z,0,0,200,200);shot=c.toDataURL("image/jpeg",.78);if(shot.length>39000)shot=c.toDataURL("image/jpeg",.5);URL.revokeObjectURL(u);show()};i.onerror=()=>{URL.revokeObjectURL(u);toast("That photo didn't open. Try another one.")};i.src=u};
}
function askInfo(){
  M.innerHTML=`${steps(3)}<h2>Make your account</h2><p class="mu">Your team sees your profile. You need a name and a PIN, and the rest can wait.</p><form id="pf1">${infoFields()}<label for="p1">Pick a PIN, 4 to 8 numbers</label><input id="p1" ${PIN}><p class="mu sm">Only you can change your profile, and the PIN signs you in on another phone. Don't reuse your bank or phone PIN.</p><button class="p wide">Make my account</button></form>`;
  bindPhoto();$("#pf1").onsubmit=async e=>{e.preventDefault();pin=$("#p1").value;ls.set("pin",pin);const r=await saveMe(readInfo());if(r==="pin"){const d=me;me="";ls.del("me");ls.del("dirty");pin="";ls.del("pin");setup=false;want=d;await pullPeople();draw();toast("That driver already has an account. Sign in with its PIN.");return}setup=false;draw();scrollTo(0,0);toast("You're in. Tap a track to start.")};
}
function team(){
  const isNew=l=>seen&&!seen.includes(l.id+"|"+l.rev)&&l.driver!==me;
  const hint=!standalone&&ls.get("nohint")!=="1"?`<div class="card hint"><p><b>Put this on your Home Screen</b><br><span class="mu sm">${iOS?"In Safari, tap Share, then Add to Home Screen.":installEvt?"Opens like a normal app and works with no signal.":"In your browser menu, tap Add to Home screen."}</span></p><div class="row">${installEvt?`<button class="p" id="ins">Install</button>`:"<span></span>"}<button id="nh">Not now</button></div></div>`:"";
  const list=best().reverse();
  M.innerHTML=hint+`<h2>Team bests</h2>`+list.map(T=>{const g=mine().goals?.[T.game+"|"+T.track],my=T.d[me];
    return`<button class="trk" data-t="${esc(T.game+"|"+T.track)}"><div class="row"><h3>${esc(shortTrack(T.track))}</h3>${T.rows.some(isNew)?'<span class="new">New</span>':""}</div><div class="lb">${T.rows.map((l,i)=>`<span class="dn"><i style="background:${col(l.driver)}"></i><b>${esc(nm(l.driver))}</b> <span class="mu sm">${esc(brand(l.car))}</span></span><span class="num${i?"":" first"}">${fmt(l.lap_time)}</span><span class="num mu" style="text-align:right">${i?"+"+(l.lap_time-T.rows[0].lap_time).toFixed(3):""}</span>`).join("")}</div>${my?g?`<p class="sm ${my.lap_time<=g?"good":"mu"}">${my.lap_time<=g?"Goal of "+fmt(g)+" beaten":(my.lap_time-g).toFixed(3)+"s to your goal of "+fmt(g)}</p>`:"":`<p class="sm mu">You haven't set a lap here yet</p>`}</button>`}).join("");
  seen=laps.map(l=>l.id+"|"+l.rev);ls.set("seen",JSON.stringify(seen));
  document.querySelectorAll(".trk").forEach(b=>b.onclick=()=>{sel={track:b.dataset.t,a:"",b:"",s:""};zi=0;q=round=null;view="lap";draw();scrollTo(0,0)});
  if($("#nh"))$("#nh").onclick=()=>{ls.set("nohint","1");draw()};if($("#ins"))$("#ins").onclick=async()=>{const e=installEvt;installEvt=null;e.prompt();await e.userChoice;draw()};
}
function stats(d){const T=best(),on=T.filter(t=>t.d[d]),p=people[d]||{};return{on,first:on.filter(t=>t.rows.length>1&&t.rows[0].driver===d).length,shared:on.filter(t=>t.rows.length>1).length,goals:on.filter(t=>p.goals?.[t.game+"|"+t.track]>=t.d[d].lap_time).length,set:Object.keys(p.goals||{}).length,quiz:Object.values(p.quiz||{})}}
function profile(d){
  const p=people[d]||{},S=stats(d),self=d===me;
  const h2h=self?[]:S.on.filter(t=>t.d[me]),won=h2h.filter(t=>t.d[me].lap_time<t.d[d].lap_time).length;
  return`<div class="hero" style="border-top-color:${col(d)}">${face(d,84)}<div><h2 style="margin:0">${esc(nm(d))}${p.num?` <span style="color:${col(d)}">#${esc(p.num)}</span>`:""}</h2>${p.car?`<p class="mu" style="margin:2px 0 0">${esc(p.car)}</p>`:""}${p.wheel?`<p class="mu sm" style="margin:0">${esc(p.wheel)}</p>`:""}</div></div>
  ${p.focus?`<p>Working on: ${esc(p.focus)}</p>`:""}
  <div class="tiles"><div><b>${S.on.length}</b><span>${S.on.length===1?"track":"tracks"}</span></div><div><b>${S.first} of ${S.shared}</b><span>fastest on team</span></div><div>${self||S.set?`<b>${S.goals} of ${S.set}</b><span>goals beaten</span>`:`<b>${S.quiz.length?Math.max(...S.quiz):0}</b><span>best quiz of 10</span>`}</div></div>
  ${!self&&h2h.length?`<div class="card"><h3>You vs ${esc(nm(d))}</h3><p class="mu sm">You're quicker at ${won} of ${h2h.length} shared ${h2h.length===1?"track":"tracks"}</p>${h2h.map(t=>{const g=t.d[me].lap_time-t.d[d].lap_time;return`<button class="rec" data-c="${esc(t.game+"|"+t.track)}"><span>${esc(shortTrack(t.track))}</span><span class="num ${g<0?"good":"bad"}">${g<0?"-":"+"}${Math.abs(g).toFixed(3)}</span></button>`}).join("")}</div>`:""}
  <h2>${self?"Your":"Personal"} bests</h2>${S.on.length?`<div class="card">${S.on.map(t=>{const l=t.d[d],g=l.lap_time-t.rows[0].lap_time;return`<button class="rec" data-l="${esc(l.id)}"><span>${esc(shortTrack(t.track))}<br><span class="mu sm">${esc(brand(l.car))}${p.quiz?.[t.game+"|"+t.track]!=null?`, quiz ${p.quiz[t.game+"|"+t.track]} of 10`:""}</span></span><span class="num${g?"":" first"}" style="text-align:right">${fmt(l.lap_time)}${g?`<br><span class="mu sm">+${g.toFixed(3)}</span>`:""}</span></button>`}).join("")}</div>`:`<p class="mu">${self?`Set your name to "${esc(me)}" in Purple Sector on your PC, then drive a clean lap.`:"No laps uploaded yet."}</p>`}`;
}
function bindProfile(){
  document.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{const l=byId(b.dataset.l);sel={track:key(l),a:l.id,b:"",s:""};zi=0;q=round=null;view="lap";draw();scrollTo(0,0)});
  document.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{const T=best().find(t=>t.game+"|"+t.track===b.dataset.c);sel={track:b.dataset.c,a:T.d[me].id,b:T.d[prof].id,s:""};zi=0;q=round=null;view="cmp";draw();scrollTo(0,0)});
}
function meView(){
  if(prof&&prof!==me){M.innerHTML=`<button id="bk" style="margin:4px 0 12px">Back</button>${profile(prof)}`;$("#bk").onclick=()=>{prof="";draw();scrollTo(0,0)};return bindProfile()}
  if(editing){M.innerHTML=`<h2>Edit profile</h2><form class="card" id="pf2">${infoFields()}<button class="p wide">Save</button><button type="button" class="wide" id="ec">Cancel</button></form>`;bindPhoto();$("#ec").onclick=()=>{editing=false;draw();scrollTo(0,0)};$("#pf2").onsubmit=async e=>{e.preventDefault();const r=await saveMe(readInfo());editing=false;draw();scrollTo(0,0);toast(savedMsg(r))};return}
  const n=laps.filter(l=>l.driver===me).length,others=[...new Set(laps.map(l=>l.driver).concat(Object.keys(people)))].filter(d=>d!==me).sort();
  M.innerHTML=profile(me)+`<button class="wide" id="ed" style="margin-top:0">Edit profile</button>
  ${others.length?`<h2>Teammates</h2>${others.map(d=>`<button class="who" data-d="${esc(d)}">${face(d,44)}<span><b>${esc(nm(d))}</b><br><span class="mu sm">${esc(people[d]?people[d].focus||people[d].car||"On the team":"Hasn't made an account yet")}</span></span></button>`).join("")}`:""}
  <h2>Invite a teammate</h2><div class="card"><p class="mu sm" style="margin-top:0">Send this link to a teammate. It signs their phone in to the team, so only send it to people you race with.</p><button class="p wide" id="inv">Share invite link</button><input id="invt" readonly hidden aria-label="Invite link" style="margin-top:10px"></div>
  <h2>Account</h2><div class="card"><p style="margin-top:0"><b>${n?"Purple Sector linked":"Waiting for your first lap"}</b><br><span class="mu sm">${n?`${n} best ${n===1?"lap":"laps"} from "${esc(me)}" on your PC`:`Drive a clean lap as "${esc(me)}" on your PC`}</span></p>
  <details style="margin:0"><summary>Change PIN</summary><form id="cp"><label for="c0">Current PIN</label><input id="c0" ${PIN}><label for="c1">New PIN, 4 to 8 numbers</label><input id="c1" ${PIN}><p class="sm bad" id="cpe" role="alert"></p><button class="wide">Change PIN</button></form></details>
  <button id="sw" class="wide">Sign out</button><button id="out" class="wide">Leave the team on this phone</button><p class="mu sm">Neither one deletes your account or laps.</p></div>`;
  bindProfile();$("#ed").onclick=()=>{editing=true;draw();scrollTo(0,0)};
  document.querySelectorAll(".who").forEach(b=>b.onclick=()=>{prof=b.dataset.d;draw();scrollTo(0,0)});
  const unsent=async b=>{const r=await pushMe();if(r===true||b.dataset.sure)return false;b.dataset.sure="1";b.textContent="Changes not shared yet. Tap again to lose them";return true};
  $("#sw").onclick=async e=>{if(await unsent(e.target))return;for(const k of["dirty","me","pin"])ls.del(k);me=pin="";await pullPeople();draw();scrollTo(0,0)};
  $("#cp").onsubmit=async e=>{e.preventDefault();const a=$("#c0").value,b=$("#c1").value;try{const r=await rpc("ps_member_pin",{p_code:code,p_driver:me,p_pin:a,p_new:b});if(r.status==="ok"){pin=b;ls.set("pin",b);pushMe();draw();toast("PIN changed")}else $("#cpe").textContent=r.status==="none"?"Your account hasn't reached the team yet. Try again when you have signal.":pinErr(r.status)}catch(x){$("#cpe").textContent="Couldn't reach the team. Your PIN didn't change."}};
  $("#inv").onclick=async()=>{const u=inviteURL();try{if(navigator.share){await navigator.share({title:"Purple Sector Go",text:"Join our Purple Sector team",url:u});return}}catch(e){if(e.name==="AbortError")return}try{await navigator.clipboard.writeText(u);toast("Invite link copied")}catch(e){const i=$("#invt");i.hidden=false;i.value=u;i.select()}};
  let armed=false;$("#out").onclick=async e=>{if(await unsent(e.target))return;if(!armed&&!e.target.dataset.sure){armed=true;$("#out").textContent="Tap again to leave";return}for(const k of["code","laps","me","people","seen","dirty","pin"])ls.del(k);code=null;me=pin="";laps=[];people={};seen=null;cache.clear();await store("clear");history.replaceState(null,"",location.pathname);$("#sync").textContent="";view="team";draw()};
}
function bind(){
  const t=$("#st");if(t)t.onchange=()=>{sel={track:t.value,a:"",b:"",s:""};zi=0;q=round=null;draw()};
  document.querySelectorAll("select[data-w]").forEach(s=>s.onchange=()=>{sel[s.dataset.w]=s.value;zi=0;q=round=null;draw()});
}
const readout=`<input type="range" id="sc" min="0" max="${N-1}" value="0" aria-label="Move around the lap"><p id="rd" class="num" style="font-size:19px"></p>`;
function mineHere(){const p=mine(),g=p.goals?.[sel.track],others=Object.keys(people).filter(d=>d!==me&&people[d].notes?.[sel.track]);
  return`<form class="card" id="gf"><h3>Your notes for this track</h3><label for="gl">Goal lap time</label><input id="gl" autocomplete="off" placeholder="1:50.000" value="${g?fmt(g):""}"><label for="gn">Notes</label><textarea id="gn" rows="3" maxlength="500" placeholder="What to remember next time">${esc(p.notes?.[sel.track]||"")}</textarea><p class="sm bad" id="ge" role="alert"></p><button class="p wide">Save</button>${others.map(d=>`<p style="margin-top:14px"><b style="color:${col(d)}">${esc(nm(d))}</b><br>${esc(people[d].notes[sel.track])}</p>`).join("")}</form>`}
function bindHere(){$("#gf").onsubmit=async e=>{e.preventDefault();const v=$("#gl").value.trim(),t=v?parseT(v):null;if(v&&!t){$("#ge").textContent="Write the time like 1:50.000";$("#gl").focus();return}$("#ge").textContent="";const goals={...mine().goals},notes={...mine().notes},n=$("#gn").value.trim();if(t)goals[sel.track]=t;else delete goals[sel.track];if(n)notes[sel.track]=n;else delete notes[sel.track];toast(savedMsg(await saveMe({goals,notes})))}}
function lapView(g){
  M.innerHTML=pickTrack()+`<div style="margin-bottom:12px">${pickLap("sa","Lap","a")}</div><div class="card">${mapSVG(g,{zones:g.zones})}<p class="sm mu">Red is slow, green is fast. Numbers mark the slow spots, not official turns.</p>${readout}</div><div class="card">${chart("Speed",[{v:g.spd.map(v=>v*.621371),c:"#b98aff"}],150," mph")}${chart("Throttle (green) and brake (red)",[{v:g.thr.map(v=>v*100),c:"#4fd18b"},{v:g.brk.map(v=>v*100),c:"#ff7a70"}],110,"%")}</div>`+mineHere();
  bind();bindHere();scrub(i=>`${mph(g.spd[i])} mph · ${ord(g.gear[i])} gear · throttle ${Math.round(g.thr[i]*100)}% · brake ${Math.round(g.brk[i]*100)}%`);
}
function cmpView(a,b){
  const A=byId(sel.a),B=byId(sel.b);
  if(!b){M.innerHTML=pickTrack()+`<div class="card"><h3>Only one lap here</h3><p class="mu">You need a second lap at this track, in another car or from a teammate.</p></div>`;bind();return}
  const who=A.driver===B.driver?"the other lap":nm(B.driver),df=a.t.map((t,i)=>t-b.t[i]);
  const ls2=b.zones.map((z,j)=>{const fa=facts(a,z),fb=facts(b,z),loss=fa.time-fb.time,m=a.L/N,w=[];let head="Small differences";const early=fa.brake!==null&&fb.brake!==null?(fb.brake-fa.brake)*m:0,late=fa.thr!==null&&fb.thr!==null?(fa.thr-fb.thr)*m:0,dv=mph(fa.min)-mph(fb.min);
    head=dv<=-2?"Slower through the middle":early>8?"Braking early":late>10?"Late on the throttle":dv>=2?"Quicker in the middle, still loses":head;
    if(fa.brake!==null&&fb.brake!==null){const d=(fb.brake-fa.brake)*m;if(Math.abs(d)>8)w.push(`brakes ${ft(Math.abs(d))} ft ${d>0?"earlier":"later"}`)}
    const v=mph(fa.min)-mph(fb.min);if(Math.abs(v)>=2)w.push(`${Math.abs(v)} mph ${v>0?"faster":"slower"} at the slowest point`);
    if(fa.thr!==null&&fb.thr!==null){const d=(fa.thr-fb.thr)*m;if(Math.abs(d)>10)w.push(`on throttle ${ft(Math.abs(d))} ft ${d>0?"later":"sooner"}`)}
    if(fa.gear!==fb.gear)w.push(`${ord(fa.gear)} gear, not ${ord(fb.gear)}`);return{j,loss,w,head}}).filter(x=>x.loss>.03).sort((x,y)=>y.loss-x.loss).slice(0,5);
  M.innerHTML=pickTrack()+`<div class="two">${pickLap("sa","This lap","a")}${pickLap("sb","Against","b")}</div>
  <div class="card">${mapSVG(b,{zones:b.zones,col:i=>{const d=df[Math.min(N-1,i+18)]-df[Math.max(0,i-18)];return d>.015?"#ff7a70":d<-.015?"#4fd18b":"#5d5472"}})}<p class="sm mu">Red: ${esc(nm(A.driver))}'s lap loses time here. Green: it gains.</p>${readout}</div>
  <h2>${A.lap_time>B.lap_time?`${(A.lap_time-B.lap_time).toFixed(3)}s to find`:"Where time is still lost"}</h2>${ls2.length?ls2.map(x=>`<button class="loss" data-z="${x.j}"><span class="zn">${x.j+1}</span><span><b>${x.head}</b>${x.w.length?`<br><span class="mu sm">${esc(x.w[0][0].toUpperCase()+x.w.join(", ").slice(1))}</span>`:""}</span><span class="num" style="color:var(--rd);font-size:19px">+${x.loss.toFixed(2)}s</span></button>`).join(""):`<p class="mu">This lap doesn't lose much to ${esc(who)} at any one spot.</p>`}
  <div class="card" style="margin-top:14px"><div class="lg" style="margin-bottom:10px"><span><i style="background:#b98aff"></i>${esc(nm(A.driver))} ${fmt(A.lap_time)}</span><span><i style="background:#f3c94f"></i>${esc(nm(B.driver))} ${fmt(B.lap_time)}</span></div>
  ${chart("Gap (up is time lost)",[{v:df,c:"#f3f0f8"}],100,"s")}${chart("Speed",[{v:b.spd.map(v=>v*.621371),c:"#f3c94f"},{v:a.spd.map(v=>v*.621371),c:"#b98aff"}],150," mph")}${chart("Brake",[{v:b.brk.map(v=>v*100),c:"#f3c94f"},{v:a.brk.map(v=>v*100),c:"#b98aff"}],90,"%")}${chart("Throttle",[{v:b.thr.map(v=>v*100),c:"#f3c94f"},{v:a.thr.map(v=>v*100),c:"#b98aff"}],90,"%")}</div>`;
  bind();scrub(i=>`${df[i]>=0?"+":""}${df[i].toFixed(2)}s · ${mph(a.spd[i])} mph vs ${mph(b.spd[i])} mph`);
  document.querySelectorAll(".loss").forEach(x=>x.onclick=()=>{const r=$("#sc");r.value=b.zones[+x.dataset.z].i;r.oninput();$(".map").scrollIntoView({behavior:"smooth",block:"center"})});
}
function ask(g){
  const c=[];g.zones.forEach((z,j)=>{const f=facts(g,z);c.push({j,k:"gear",a:f.gear},{j,k:"min",a:Math.round(mph(f.min)/5)*5});if(f.dist>15)c.push({j,k:"brake",a:Math.round(f.dist*3.28084/50)*50})});
  const p=c.filter(x=>!q||x.j!==q.j||x.k!==q.k),n=p[Math.floor(Math.random()*p.length)];
  const step=n.k==="gear"?1:n.k==="min"?10:n.a>400?150:100,lo=n.k==="gear"?1:n.k==="min"?20:50,hi=n.k==="gear"?7:999;
  // Four evenly spaced choices with the right one in a random place, staying inside sensible limits.
  const spots=[0,1,2,3].filter(k=>n.a-k*step>=lo&&n.a+(3-k)*step<=hi),k0=spots.length?spots[Math.floor(Math.random()*spots.length)]:0;
  const o=[0,1,2,3].map(i=>n.a+(i-k0)*step);const say=v=>n.k==="gear"?ord(v)+" gear":n.k==="min"?v+" mph":v?v+" ft":"Under 25 ft";
  return{...n,o,say,done:null,text:n.k==="gear"?"What gear at the slowest point?":n.k==="min"?"About how slow does it get?":"How far before the slowest point does braking start?"};
}
// ---- Braking points, drawn from the laps themselves
// The sim reports how far the car is from the middle of the road and where the edge is on its side.
// The edge on the far side is taken as the same distance, so that side is close but not exact.
function road(g){
  if(!g.lat)return null;const W=i=>(i+N)%N,c=[],o=[];
  for(let i=0;i<N;i++){const dx=g.x[W(i+1)]-g.x[W(i-1)],dz=g.z[W(i+1)]-g.z[W(i-1)],n=Math.hypot(dx,dz)||1,nx=-dz/n,nz=dx/n;c[i]=[g.x[i]-nx*g.lat[i],g.z[i]-nz*g.lat[i]];o[i]=[nx,nz]}
  const hw=g.edge.map((_,i)=>{const a=[];for(let j=-4;j<=4;j++)a.push(Math.abs(g.edge[W(i+j)]));return Math.min(12,Math.max(3.5,a.sort((x,y)=>x-y)[4]))});
  return{c,o,hw};
}
function brakes(g){return g.zones.map((z,j)=>{const f=facts(g,z);let off=f.brake;if(off!==null)for(let i=f.brake,miss=0;i<=Math.min(N-1,f.mi+6)&&miss*g.L/N<25;i++)if(g.brk[i]>.1){off=i;miss=0}else miss++;
  let mx=0;if(off!==null)for(let i=f.brake;i<=off;i++)mx=Math.max(mx,g.brk[i]);return{j,z,f,off,mx}}).filter(b=>b.f.brake!==null&&b.f.dist>12)}
function cornerSVG(g,R,b,mates){
  const m=g.L/N,a=Math.max(0,b.f.brake-Math.round(55/m)),e=Math.min(N-1,Math.max(b.f.mi+Math.round(60/m),(b.f.thr??b.f.mi)+Math.round(45/m)));
  const i0=Math.max(1,b.f.brake),ang=Math.atan2(g.z[i0+2]-g.z[i0-2],g.x[i0+2]-g.x[i0-2]),r=-Math.PI/2-ang,co=Math.cos(r),si=Math.sin(r),rot=(x,z)=>[x*co-z*si,x*si+z*co];
  const side=(i,k)=>rot(R.c[i][0]+R.o[i][0]*R.hw[i]*k,R.c[i][1]+R.o[i][1]*R.hw[i]*k),L=[],Q=[],car=[];
  for(let i=a;i<=e;i++){L.push(side(i,-1));Q.push(side(i,1));car.push(rot(g.x[i],g.z[i]))}
  const all=L.concat(Q),x0=Math.min(...all.map(p=>p[0])),x1=Math.max(...all.map(p=>p[0])),y0=Math.min(...all.map(p=>p[1])),y1=Math.max(...all.map(p=>p[1])),k=Math.min(200/(x1-x0),290/(y1-y0),2.6),H=(y1-y0)*k+36,ox=(360-(x1-x0)*k)/2,T=q=>[(q[0]-x0)*k+ox,(q[1]-y0)*k+18],f1=v=>v.toFixed(1),pt=q=>T(q).map(f1).join(" ");
  const across=(i,c,w,ext,d)=>{const u=T(side(i,-ext)),v=T(side(i,ext));return`<line x1="${f1(u[0])}" y1="${f1(u[1])}" x2="${f1(v[0])}" y2="${f1(v[1])}" stroke="${c}" stroke-width="${w}"${d?` stroke-dasharray="${d}"`:""}/>`};
  let o=`<polygon points="${L.concat(Q.slice().reverse()).map(pt).join(" ")}" fill="#2a2536"/><polyline points="${L.map(pt).join(" ")}" fill="none" stroke="#6b6282" stroke-width="1.5"/><polyline points="${Q.map(pt).join(" ")}" fill="none" stroke="#6b6282" stroke-width="1.5"/>`;
  for(let q=1;q*30.48<b.f.dist-4;q++){const i=Math.round(b.f.mi-q*30.48/m);if(i>a)o+=across(i,"#4a4360",1,1,"2 5")}
  for(let i=a;i<e;i++){const u=T(car[i-a]),v=T(car[i-a+1]),c=g.brk[i]>.1?"#ff5a4f":g.thr[i]>.5?"#4fd18b":"#f3f0f8";o+=`<line x1="${f1(u[0])}" y1="${f1(u[1])}" x2="${f1(v[0])}" y2="${f1(v[1])}" stroke="${c}" stroke-width="${g.brk[i]>.1?3+2*g.brk[i]:2.5}" stroke-linecap="round"/>`}
  for(const t of mates)if(t.i>a&&t.i<e)o+=across(t.i,t.c,3,1.12);
  o+=across(b.f.brake,"#ff5a4f",4,1.12);
  const marks=[[b.f.brake,"Brake","#ff8a80",`${mph(b.f.entry)} mph`],[b.f.mi,`${mph(b.f.min)} mph`,"#f3f0f8",`${ord(b.f.gear)} gear`]];
  if(b.f.thr!==null&&b.f.thr<=e&&b.f.thrDist>18)marks.push([b.f.thr,"Gas","#4fd18b",""]);
  const pm=T(rot(g.x[b.f.mi],g.z[b.f.mi]));o+=`<circle cx="${f1(pm[0])}" cy="${f1(pm[1])}" r="6" fill="#f3f0f8" stroke="#0d0b12" stroke-width="2"/>`;
  // Labels sit beside the road, on whichever side has clear space.
  const pts=[];for(let i=0;i<L.length;i+=2)pts.push(T(L[i]),T(Q[i]),T(car[i]));const used=[];
  for(const[i,t,c,u]of marks){const w=Math.max(t.length*8,u.length*6.5)+6,h=u?30:17;let best=null;const p=T(rot(g.x[i],g.z[i]));
    for(let r2=26;r2<150;r2+=6)for(let q=0;q<16;q++){const cx=p[0]+Math.cos(q*Math.PI/8)*(r2+w/2),cy=p[1]+Math.sin(q*Math.PI/8)*(r2+h/4),B=[cx-w/2,cy-h/2,cx+w/2,cy+h/2];
      if(B[0]<2||B[2]>358||B[1]<0||B[3]>H)continue;if(pts.some(z=>z[0]>B[0]-5&&z[0]<B[2]+5&&z[1]>B[1]-4&&z[1]<B[3]+4)||used.some(z=>z[0]<B[2]&&z[2]>B[0]&&z[1]<B[3]&&z[3]>B[1]))continue;
      const d=Math.hypot(cx-p[0],cy-p[1]);if(!best||d<best.d)best={d,B,cx,cy}}
    if(!best)continue;used.push(best.B);const ex=Math.max(best.B[0],Math.min(best.B[2],p[0])),ey=Math.max(best.B[1],Math.min(best.B[3],p[1]));
    o+=`<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(ex)}" y2="${f1(ey)}" stroke="${c}" stroke-width="1" stroke-opacity=".5"/><text x="${f1(best.cx)}" y="${f1(best.B[1]+14)}" text-anchor="middle" font-size="15" fill="${c}">${t}</text>${u?`<text x="${f1(best.cx)}" y="${f1(best.B[1]+28)}" text-anchor="middle" font-size="12" fill="#aaa2bb">${u}</text>`:""}`}
  return`<svg viewBox="0 0 360 ${H.toFixed(0)}" role="img" aria-label="Close-up of spot ${b.j+1}. Brake at ${mph(b.f.entry)} mph, ${ft(b.f.dist)} feet before the slowest point.">${o}</svg>`;
}
async function brakeView(g,top){
  const id=run,l=byId(sel.s),B=brakes(g),T=best().find(t=>t.game+"|"+t.track===sel.track),others=T.rows.filter(r=>r.driver!==l.driver);
  const M2=[];for(const r of others)try{M2.push({l:r,g:await load(r)})}catch(e){}
  let R=road(g);for(const r of onTrack()){if(R)break;try{R=road(await load(r))}catch(e){}}
  if(id!==run||mode!=="brake")return;
  const on=new Set();B.forEach(b=>{for(let i=b.f.brake;i<=b.off;i++)on.add(i)});
  const cards=B.map(b=>{const near=M2.map((x,n)=>{const f=facts(x.g,b.z);return f.brake===null?null:{i:f.brake,c:["#62b0ff","#f3c94f","#ff9ad5","#5fd9d4"][n%4],n:nm(x.l.driver),d:(f.brake-b.f.brake)*g.L/N}}).filter(Boolean);
    return`<div class="card bc"><div class="row"><h3>Spot ${b.j+1}</h3><span class="mu sm">Brakes ${ft(b.f.dist)} ft out</span></div>${R?cornerSVG(g,R,b,near):""}<div class="st"><div><b>${mph(b.f.entry)}</b><span>mph, ${ord(g.gear[Math.max(0,b.f.brake-1)])} gear</span></div><div><b>${Math.round(b.mx*100)}%</b><span>peak pedal</span></div><div><b>${ft((b.off-b.f.brake+1)*g.L/N)}</b><span>ft on brakes</span></div></div>${near.map(x=>`<p class="sm mate"><i style="background:${x.c}"></i><span>${esc(x.n)} brakes ${Math.abs(x.d)<5?"at about the same spot":ft(Math.abs(x.d))+" ft "+(x.d>0?"later":"earlier")}</span></p>`).join("")}</div>`}).join("");
  M.innerHTML=top+`<div id="bp"><div class="card"><div class="row"><h3>${esc(shortTrack(l.track))}</h3><span class="mu sm">${esc(nm(l.driver))} ${fmt(l.lap_time)}</span></div>${mapSVG(g,{zones:B.map(b=>g.zones[b.j]),names:B.map(b=>b.j+1),col:i=>{for(let k=0;k<6;k++)if(on.has(i+k))return"#ff5a4f";return"#5d5472"}})}<p class="sm mu" style="margin-bottom:0">Red is where the brakes are on. Feet are counted back from the slowest point, the white dot. Spot numbers aren't official turn numbers.</p></div>
  <div class="lg mu" style="margin-bottom:10px"><span><i style="background:#ff5a4f"></i>braking</span><span><i style="background:#f3f0f8"></i>coasting</span><span><i style="background:#4fd18b"></i>on the gas</span><span>Dashed lines are 100 ft apart</span></div><div class="bg">${cards||`<p class="mu">No real braking on this lap.</p>`}</div></div>`;
  bind();bindModes(g);
}
let mode="brake";
function swipe(el,next,prev){let x=null,y=0;el.addEventListener("touchstart",e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});el.addEventListener("touchend",e=>{if(x===null)return;const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;x=null;if(Math.abs(dx)>50&&Math.abs(dx)>2*Math.abs(dy))dx<0?next():prev()},{passive:true})}
function studyView(g){
  const Z=g.zones;if(zi>=Z.length)zi=0;const l=byId(sel.s);
  const top=pickTrack()+`<div style="margin-bottom:12px">${pickLap("ss","Learn from this lap","s")}</div><div class="two" style="grid-template-columns:repeat(3,1fr)"><button data-mode="brake"${mode==="brake"?' class="p"':""}>Braking</button><button data-mode="guide"${mode==="guide"?' class="p"':""}>Guide</button><button data-mode="quiz"${mode==="quiz"?' class="p"':""}>Quiz</button></div>`;
  if(!Z.length){M.innerHTML=top+`<p class="mu">No slow spots found on this lap.</p>`}
  else if(mode==="brake"){M.innerHTML=top+`<div class="sk" style="height:300px"></div>`;bind();bindModes(g);return brakeView(g,top)}
  else if(mode==="guide"){const f=facts(g,Z[zi]);
    M.innerHTML=top+`<div class="card">${mapSVG(g,{focus:Z[zi],zones:Z,only:zi})}<div class="row"><h3>Spot ${zi+1} of ${Z.length}</h3><span class="mu sm">${esc(nm(l.driver))} ${fmt(l.lap_time)}</span></div>
    <div class="facts">${f.dist>3?`<div><b>${ft(f.dist)} ft before</b><span>braking starts</span></div><div><b>${mph(f.entry)} mph</b><span>when braking starts</span></div>`:`<div><b>No real braking</b><span>a lift or a steady corner</span></div><div></div>`}<div><b>${mph(f.min)} mph</b><span>at the slowest point</span></div><div><b>${ord(f.gear)} gear</b><span>at the slowest point</span></div><div><b>${f.thrDist===null?"After this":f.thrDist<3?"Right away":ft(f.thrDist)+" ft after"}</b><span>back past half throttle</span></div><div><b>${f.time.toFixed(2)} s</b><span>through this section</span></div></div></div>
    <div class="two"><button id="pv">Previous</button><button id="nx">Next</button></div><p class="mu sm">Swipe the card to move between spots.</p>`;swipe($(".card"),()=>$("#nx").click(),()=>$("#pv").click());
    $("#pv").onclick=()=>{zi=(zi+Z.length-1)%Z.length;studyView(g)};$("#nx").onclick=()=>{zi=(zi+1)%Z.length;studyView(g)}}
  else{if(!round)round={n:0,ok:0};
    if(round.n>=10&&q===null){const was=mine().quiz?.[sel.track],b=Math.max(was??0,round.ok);if(was==null||b>was)saveMe({quiz:{...mine().quiz,[sel.track]:b}});M.innerHTML=top+`<div class="card" style="text-align:center;padding:28px 14px"><p class="mu">You got</p><h2 style="font-size:44px;margin:0">${round.ok} of 10</h2><p class="mu">Your best here is ${b}</p><button class="p wide" id="rg">Go again</button></div>`;$("#rg").onclick=()=>{round=null;studyView(g)}}
    else{if(!q)q=ask(g);
    M.innerHTML=top+`<div class="card">${mapSVG(g,{focus:Z[q.j],zones:Z,only:q.j})}<p class="mu sm" role="status">Question ${round.n+(q.done===null?1:0)} of 10, ${round.ok} right</p><h3>Spot ${q.j+1}: ${q.text}</h3>${q.o.map(v=>`<button class="opt${q.done!==null?(v===q.a?" ok":v===q.done?" no":""):""}" data-a="${v}"${q.done!==null?" disabled":""}>${q.say(v)}${q.done!==null&&v===q.a?" (correct)":""}</button>`).join("")}${q.done!==null?`<button class="p wide" id="nq" style="margin-top:12px">${round.n>=10?"See your score":"Next question"}</button>`:""}</div>`;
    document.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{q.done=+b.dataset.a;round.n++;if(q.done===q.a)round.ok++;studyView(g);$("#nq").scrollIntoView({block:"nearest",behavior:"smooth"})});if($("#nq"))$("#nq").onclick=()=>{q=round.n>=10?null:ask(g);studyView(g)}}}
  bind();bindModes(g);
}
function bindModes(g){document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{mode=b.dataset.mode;studyView(g)})}
let busy=false;
async function sync(first){
  if(!code||busy)return false;busy=true;
  try{const r=await rpc("ps_sync_list",{p_code:code});const s=JSON.stringify(r),changed=s!==JSON.stringify(laps);laps=r;ls.set("laps",s);draw.err="";
    $("#sync").textContent="Updated "+new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});
    await pushMe();const pc=await pullPeople();if((changed||pc)&&!first&&!setup&&!want&&!editing&&!M.contains(document.activeElement)&&(!me||view==="team"||(laps.length&&view!=="me"&&!byId(sel.a))))draw();
    (async()=>{const keep=new Set(r.map(l=>l.id+"|"+l.rev));for(const k of await store("getAllKeys")||[])if(!keep.has(k))store("delete",k);for(const l of r)try{await raw(l)}catch(e){break}})();
    return true}
  catch(e){if(e.bad){draw.err="That team code didn't work. Check it and try again.";code=null;laps=[];ls.del("code");ls.del("laps");history.replaceState(null,"",location.pathname);draw()}
    else{$("#sync").textContent=navigator.onLine?"Can't reach the team":"Offline, saved laps";if(first&&!ls.get("code")){code=null;draw.err="Couldn't reach the server. Check your signal and try again.";draw()}}return false}
  finally{busy=false}
}
$("#nav").onclick=e=>{const v=e.target.closest("button")?.dataset.v;if(v){view=v;prof="";editing=false;draw();scrollTo(0,0)}};
holdCode();draw();if(code)sync();
setInterval(()=>{if(!document.hidden)sync()},60000);addEventListener("online",()=>sync());document.addEventListener("visibilitychange",()=>{if(!document.hidden)sync()});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
