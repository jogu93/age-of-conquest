// Writes sw.js with a name made from the contents of every file, so phones notice a new version.
const fs = require('fs'), h = require('crypto').createHash('sha256');
const files = ['index.html', 'game.css', 'app.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'three.min.js', 'data.js', 'story.js', 'story2.js', 'exact.js', 'sim.js', 'orders.js', 'net.js', 'modes.js', 'ai.js', 'scene.js', 'audio.js', 'ui.js', 'touch.js', 'two.js', 'game.js', 'qr-make.js', 'qr-read.js', 'realm.js', 'offline.js', ...fs.readdirSync(__dirname + '/fonts').map(f => 'fonts/' + f)];
for (const f of files) h.update(fs.readFileSync(__dirname + '/' + f));
const id = h.digest('hex').slice(0, 12);
// two phones may only share a battle if they run the same version
fs.writeFileSync(__dirname + '/version.js', `const RELEASE = '${id}';\n`);
fs.writeFileSync(__dirname + '/sw.js', `const NAME = 'conquest-${id}', FILES = ${JSON.stringify(['./', 'version.js', ...files])};
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('conquest-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(NAME).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
`);
