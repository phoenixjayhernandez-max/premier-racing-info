// Purple Sector Go: network first, saved copy when offline. Only touches its own cache.
const C="purple-5",F=["./","app.js","manifest.webmanifest","icon-192.png","/fonts/saira-condensed-latin-700-normal.woff2","/fonts/albert-sans-latin-400-normal.woff2","/fonts/albert-sans-latin-600-normal.woff2"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("purple-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(e.request,c)))}return r}).catch(()=>caches.match(e.request).then(m=>m||(e.request.mode==="navigate"?caches.match("./"):Response.error()))))});
