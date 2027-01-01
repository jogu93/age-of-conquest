const NAME = 'conquest-19409f51cb95', FILES = ["./","index.html","game.css","app.webmanifest","icon-180.png","icon-192.png","icon-512.png","three.min.js","data.js","story.js","story2.js","sim.js","modes.js","ai.js","scene.js","audio.js","ui.js","touch.js","game.js","realm.js","offline.js","fonts/alegreya-sans-500.woff2","fonts/alegreya-sans-700.woff2","fonts/alegreya-sans-800.woff2","fonts/almendra-700.woff2"];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('conquest-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(NAME).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
