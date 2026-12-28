const CACHE='manuland-v0.2.0';
const ASSETS=["./","./index.html","./manifest.webmanifest","./css/styles.css","./js/app.js","./js/content.js","./js/engine.js","./js/progress.js","./js/audio.js","./js/voice-bank.js","./data/colors.json","./data/shapes.json","./data/numbers.json","./data/letters.json","./assets/icons/icon-192.png","./assets/icons/icon-512.png","./assets/icons/maskable-512.png","./assets/audio/es/manuland-es.mp3","./assets/audio/en/manuland-en.mp3"];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('manuland-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
 if(req.mode==='navigate'){event.respondWith(fetch(req).catch(()=>caches.match('./index.html')));return}
 event.respondWith(caches.match(req).then(hit=>hit||fetch(req)));
});
