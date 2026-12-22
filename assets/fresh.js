// GitHub Pages lets a browser keep a file for ten minutes. Right after a new version goes out, a page can get an old file next to a new one that needs more from it, and then nothing starts.
// When that happens this fetches the files of the page again and opens the page once more. A classic script, because it has to run before the modules.
(() => {
  const KEY = 'fresh', AGAIN = 5 * 60e3, MISFIT = /provide an export|importing binding name|module script|dynamically imported module/i, IMPORT = /(?:\bfrom|\bimport)\s*\(?\s*['"](\.[^'"]+)['"]/g; let busy = false;
  const own = u => u.origin === location.origin && !u.pathname.includes('/vendor/');
  async function renew() {
    const seen = new Set(), get = async u => { if (seen.has(u.href) || !own(u)) return; seen.add(u.href); const r = await fetch(u.href, { cache: 'reload' }); if (!r.ok) throw new Error(String(r.status)); if (u.pathname.endsWith('.js')) await Promise.all([...(await r.text()).matchAll(IMPORT)].map(m => get(new URL(m[1], u)))); };
    await Promise.all([...document.querySelectorAll('script[type="module"][src], link[rel="stylesheet"]')].map(x => get(new URL(x.src || x.href)))); await fetch(location.href, { cache: 'reload' });
  }
  addEventListener('error', async e => {
    const lost = e.target?.type === 'module' && !!e.target.src; if (busy || !(lost || MISFIT.test(e.message || ''))) return; busy = true;
    // Once is enough. If the files still do not fit together, the reason is another one.
    try { if (Date.now() - (Number(sessionStorage.getItem(KEY)) || 0) < AGAIN) return; await renew(); sessionStorage.setItem(KEY, String(Date.now())); location.reload(); } catch { /* no connection, or a private window without storage: the page stays as it is */ }
  }, true);
})();
