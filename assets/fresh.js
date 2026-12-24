// GitHub Pages lets a browser keep a file for ten minutes. Right after a new version goes out, a page can get an old file next to a new one that needs more from it, and then nothing starts.
// The other way round, an old page with new files, each page's own script looks for the bar on top first, and stops with an error that starts with "module script" when it is not there.
// When that happens this fetches the files of the page again and opens the page once more. When that does not help, for example without a connection, it says so instead of leaving the page half empty. A classic script, because it has to run before the modules.
(() => {
  const KEY = 'fresh', AGAIN = 5 * 60e3, MISFIT = /provide an export|importing binding name|module script|dynamically imported module/i, IMPORT = /(?:\bfrom|\bimport)\s*\(?\s*['"](\.[^'"]+)['"]/g; let busy = false;
  const own = u => u.origin === location.origin && !u.pathname.includes('/vendor/');
  async function renew() {
    const seen = new Set(), get = async u => { if (seen.has(u.href) || !own(u)) return; seen.add(u.href); const r = await fetch(u.href, { cache: 'reload' }); if (!r.ok) throw new Error(String(r.status)); if (u.pathname.endsWith('.js')) await Promise.all([...(await r.text()).matchAll(IMPORT)].map(m => get(new URL(m[1], u)))); };
    await Promise.all([...document.querySelectorAll('script[type="module"][src], link[rel="stylesheet"]')].map(x => get(new URL(x.src || x.href)))); await fetch(location.href, { cache: 'reload' });
  }
  const el = () => /^el/i.test(document.documentElement.lang);
  function tell() {
    if (document.getElementById('unfinished')) return; const box = document.createElement('div'), text = document.createElement('span'), again = document.createElement('button'); box.id = 'unfinished'; box.setAttribute('role', 'alert');
    box.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:520px;margin:0 auto;padding:12px 12px 12px 18px;border-radius:12px;background:#1f2937;color:#fff;font:15px/1.5 system-ui,sans-serif;display:flex;gap:14px;align-items:center;justify-content:space-between;box-shadow:0 8px 30px rgba(0,0,0,.35)';
    text.textContent = el() ? 'Η σελίδα δεν φόρτωσε ολόκληρη. Ελέγξτε τη σύνδεσή σας.' : 'This page did not load completely. Check your connection.'; again.type = 'button'; again.textContent = el() ? 'Ξανά' : 'Reload'; again.onclick = () => location.reload();
    again.style.cssText = 'flex:none;min-height:44px;padding:0 18px;border:0;border-radius:9px;background:#fff;color:#1f2937;font:600 15px system-ui,sans-serif;cursor:pointer'; box.append(text, again); document.body.append(box);
  }
  addEventListener('error', async e => {
    const lost = e.target?.type === 'module' && !!e.target.src; if (busy || !(lost || MISFIT.test(e.message || ''))) return; busy = true;
    // Once is enough. If the files still do not fit together, the reason is another one.
    try { if (Date.now() - (Number(sessionStorage.getItem(KEY)) || 0) < AGAIN) return tell(); await renew(); sessionStorage.setItem(KEY, String(Date.now())); location.reload(); } catch { tell(); /* no connection, or a private window without storage */ }
  }, true);
})();
