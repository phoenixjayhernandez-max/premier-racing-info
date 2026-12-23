// The phone app moved to fierrovector.com/app. This removes the old saved copy from phones that had it.
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("purple-")).map(x=>caches.delete(x)))).then(()=>self.registration.unregister())));
