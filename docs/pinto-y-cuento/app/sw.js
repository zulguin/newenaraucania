const key='pintoycuento-v1',paths=['./','index.html','app.webmanifest','game.js','../style.css','../common.js','../data.js','../Nunito_700Bold.ttf','../small.png','../icon.png','../animales.png','../cosas.png']
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(paths)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('pintoycuento-')&&k!==key).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{if(paths.some(p=>new URL(p,self.location).href===e.request.url.split("#")[0]))e.respondWith(caches.open(key).then(async c=>(await c.match(e.request))||fetch(e.request)))}
