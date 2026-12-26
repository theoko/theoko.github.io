// GitHub Pages lets a browser keep a file for ten minutes. Right after a new version goes out, a page can get an old file next to a new one that needs more from it, and then nothing starts.
// The other way round, an old page with new files, each page's own script looks for the bar on top first, and stops with an error that starts with "module script" when it is not there.
// When that happens this fetches the files of the page again and opens the page once more. When that does not help, for example without a connection, it says so instead of leaving the page half empty. A classic script, because it has to run before the modules.
(() => {
  const KEY = 'fresh ' + location.pathname, AGAIN = 5 * 60e3, SOON = 20e3, MOST = 4, MISFIT = /provide an export|importing binding name|exported binding name|module script|dynamically imported module/i, IMPORT = /(?:\bfrom|\bimport)\s*\(?\s*['"](\.[^'"]+)['"]/g; let busy = false;
  const own = u => u.origin === location.origin && !u.pathname.includes('/vendor/');
  async function renew() {
    const seen = new Set(), get = async u => { if (seen.has(u.href) || !own(u)) return; seen.add(u.href); const r = await fetch(u.href, { cache: 'reload' }); if (!r.ok) throw new Error(String(r.status)); if (u.pathname.endsWith('.js')) await Promise.all([...(await r.text()).matchAll(IMPORT)].map(m => get(new URL(m[1], u)))); };
    await Promise.all([...document.querySelectorAll('script[type="module"][src], link[rel="stylesheet"]')].map(x => get(new URL(x.src || x.href)))); await fetch(location.href, { cache: 'reload' });
  }
  const coat = location.pathname.includes('/getmycoat/'); // its page says that it is in Greek until its script has seen the language of the device
  const el = () => { let l = ''; try { l = coat && (localStorage.getItem('getmycoat:lang') || navigator.language); } catch { l = navigator.language; } return /^el/i.test(l || document.documentElement.lang); };
  /** Without its desk a coat check gives no coat back. So GetMyCoat then lists what hangs there, straight from what this device keeps. An address for a guest shows no other guest. */
  function coats() {
    try {
      const main = document.querySelector('#app .wait')?.parentNode, l = main && coat && !/^#[tdr]=/.test(location.hash) ? JSON.parse(localStorage.getItem('getmycoat:v1')).items.filter(i => i.status === 'active').sort((a, b) => a.hanger - b.hanger) : []; if (!l.length) return;
      const line = (n, ...more) => { const p = document.createElement('p'), b = document.createElement('b'), rest = document.createElement('span'); b.textContent = n; rest.textContent = more.filter(Boolean).map(x => ' · ' + x).join(''); p.append(b, rest); return p; }; main.style.paddingBottom = '130px'; main.replaceChildren(line(`${el() ? 'Μέσα τώρα' : 'Inside now'}: ${l.length}`), ...l.map(i => line(i.hanger, i.name, i.phone, i.kind, i.note)));
    } catch { /* nothing is kept here */ }
  }
  function tell(old) {
    if (document.getElementById('unfinished')) return; coats(); const box = document.createElement('div'), text = document.createElement('span'), again = document.createElement('button'); box.id = 'unfinished'; box.setAttribute('role', 'alert');
    box.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:520px;margin:0 auto;padding:12px 12px 12px 18px;border-radius:12px;background:#1f2937;color:#fff;font:15px/1.5 system-ui,sans-serif;display:flex;gap:14px;align-items:center;justify-content:space-between;box-shadow:0 8px 30px rgba(0,0,0,.35)';
    text.textContent = old ? (el() ? 'Αυτός ο browser είναι πολύ παλιός, και η σελίδα δεν δουλεύει ολόκληρη σε αυτόν. Ενημερώστε τον. Στο iPhone ενημερώνεται μαζί με το iOS.' : 'This browser is too old, so not all of this page works in it. Update it. On an iPhone that happens together with iOS.') : el() ? 'Η σελίδα δεν φόρτωσε ολόκληρη. Ελέγξτε τη σύνδεσή σας.' : 'This page did not load completely. Check your connection.'; again.type = 'button'; again.textContent = old ? (el() ? 'Κλείσιμο' : 'Close') : el() ? 'Ξανά' : 'Reload'; again.onclick = () => (old ? box.remove() : location.reload());
    again.style.cssText = 'flex:none;min-height:44px;padding:0 18px;border:0;border-radius:9px;background:#fff;color:#1f2937;font:600 15px system-ui,sans-serif;cursor:pointer'; box.append(text, again); document.body.append(box);
  }
  // Chrome from 89 to 96 reads our files and lacks functions that many of them use.
  addEventListener('DOMContentLoaded', () => { if (!Object.hasOwn || ![].findLast) tell(true); });
  addEventListener('error', async e => {
    const lost = e.target?.type === 'module' && !!e.target.src, said = e.message || '', file = (e.filename || '').split(/[?#]/)[0]; if (busy) return;
    if (!lost && !MISFIT.test(said)) { if (/SyntaxError/.test(said) && !/JSON/i.test(said) && file.startsWith(location.origin + '/') && /\.m?js$/.test(file) && document.readyState !== 'complete') tell(true); return; } // one of our own files that this browser cannot read, such as Safari before 16.4. A script that an extension writes into the page has the address of the page
    busy = true;
    // Once is enough. If the files still do not fit together right after that, the reason is another one. A later visit gets its own try, because a browser can keep one copy of a page for links and another one for the address bar.
    try { const now = Date.now(), tries = (sessionStorage.getItem(KEY) || '').split(' ').map(Number).filter(t => t && now - t < AGAIN); if (tries.length >= MOST || now - (tries.at(-1) || 0) < SOON) return tell(); await renew(); sessionStorage.setItem(KEY, [...tries, Date.now()].join(' ')); location.reload(); } catch { tell(); /* no connection, or a private window without storage */ }
  }, true);
})();
