// Keeps the desk working without internet. Network first, so a new version shows up as soon as there is a connection.
const CACHE = 'getmycoat-13', FILES = ['./', 'coat.css', 'app.js', 'store.js', 'nights.js', 'ahead.js', 'photos.js', 'pair.js', 'i18n.js', 'guest.js', 'prints.js', 'scan.js', 'practice.js', 'icon.svg', 'icon-192.png', 'app.webmanifest', '../assets/app.css', '../assets/fresh.js', '../assets/vendor/fonts/fonts.css', '../assets/vendor/fonts/inter-latin.woff2', '../assets/vendor/fonts/inter-greek.woff2', '../assets/lib/dom.js', '../assets/lib/csv.js', '../assets/lib/chart.js', '../assets/vendor/qrcode.mjs', '../assets/vendor/jsQR.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('getmycoat-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => { const c = await caches.open(CACHE); try { const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 3500), r = await fetch(e.request, { signal: ctl.signal }); clearTimeout(t); if (r.ok) c.put(e.request, r.clone()); return r; } catch { return (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && (await c.match('./'))) || Response.error(); } })());
});
