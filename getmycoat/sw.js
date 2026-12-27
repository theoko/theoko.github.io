// Keeps the desk working without internet. The page itself comes from the network first, so a new version shows up as soon as there is a connection.
// The page names the version of each of its scripts and styles (?v=, the first letters of the sha-256 of the file). A new page is shown, and takes the place of the one before, only once all of them are here. On a weak line right after a change the desk would otherwise get half of each version, and then nothing starts.
// What has its version in its address, or is somebody else's and never changes (assets/vendor, a new CACHE fetches it again), comes from the copy at once. On a phone with one bar of reception every request may hang, and then the desk waits for the page and not for one file after the other.
const CACHE = 'getmycoat-40', FILES = ['./', 'coat.css', 'app.js', 'front.js', 'store.js', 'ask.js', 'shelves.js', 'missing.js', 'missing-page.js', 'finds.js', 'finds-page.js', 'tally.js', 'last.js', 'nights.js', 'ahead.js', 'plan.js', 'plan-page.js', 'ready.js', 'ready-page.js', 'drawer.js', 'till-page.js', 'photos.js', 'pair.js', 'i18n.js', 'guest.js', 'prints.js', 'slip.js', 'scan.js', 'practice.js', 'icon.svg', 'icon-192.png', 'app.webmanifest', '../assets/app.css', '../assets/fresh.js', '../assets/vendor/fonts/inter-latin.woff2', '../assets/vendor/fonts/inter-latin-ext.woff2', '../assets/vendor/fonts/inter-greek.woff2', '../assets/vendor/fonts/instrument-serif-latin.woff2', '../assets/vendor/fonts/instrument-serif-latin-italic.woff2', '../assets/vendor/fonts/ibm-plex-mono-latin.woff2', '../assets/lib/dom.js', '../assets/lib/alike.js', '../assets/lib/csv.js', '../assets/lib/chart.js', '../assets/vendor/qrcode.mjs', '../assets/vendor/jsQR.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => { await c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))); await turn(c, await c.match(PAGE)).catch(() => {}); }).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('getmycoat-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
const PAGE = new URL('./', location).href, bare = u => u.split(/[?#]/)[0];
/** Waits, but not for long. What arrives later is kept all the same. */
const soon = async p => { let t; try { return await Promise.race([p, new Promise((_, no) => { t = setTimeout(no, 3500); })]); } finally { clearTimeout(t); } };
/** An error page of the server is no better than no answer. */
const ask = async (req, o) => { const r = await fetch(req, o); if (r.status >= 400) throw new Error(r.status); return r; };
/** Whether a file is the version that its address names. */
const fits = async (u, r) => !!r && u.endsWith([...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer()))].slice(0, 4).map(b => b.toString(16).padStart(2, '0')).join(''));
/** Fetches what a page names and is not here yet. When nothing is missing any more, it keeps the page and drops the files of the one before. What did arrive stays, so on a bad line the next try has less to do. */
async function turn(c, page) {
  const need = new Set([...(await page.clone().text()).matchAll(/[\w./-]+\?v=[0-9a-f]{8}/g)].map(m => new URL(m[0], PAGE).href)), names = new Set([...need].map(bare)), have = (await c.keys()).map(r => r.url);
  const got = await Promise.allSettled([...need].filter(u => !have.includes(u)).map(async u => { let r = await c.match(bare(u)); if (!(await fits(u, r))) r = await ask(u, { cache: 'no-store' }); if (!(await fits(u, r))) throw new Error(u); await c.put(u, r); })); if (got.some(x => x.status === 'rejected')) throw new Error('not whole');
  await c.put(PAGE, page); await Promise.all(have.filter(u => names.has(bare(u)) && !need.has(u)).map(u => c.delete(u)));
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), versioned = u.searchParams.has('v'); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), page = [PAGE, PAGE + 'index.html'].includes(bare(u.href)), kept = await c.match(page ? PAGE : e.request); if (kept && (versioned || u.pathname.includes('/vendor/')) && e.request.cache !== 'reload') return kept;
    const got = ask(e.request).then(async r => { if (r.ok && page) await turn(c, r.clone()); else if (r.ok && !versioned) e.waitUntil(c.put(e.request, r.clone())); return r; }); e.waitUntil(got.catch(() => {}));
    try { return await soon(got); } catch { return kept || (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && (await c.match(PAGE))) || Response.error(); }
  })());
});
