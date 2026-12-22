import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm'; import { execFileSync } from 'node:child_process';
const ROOT = new URL('../', import.meta.url), CODE = fs.readFileSync(new URL('assets/fresh.js', ROOT), 'utf8');
const FILES = { '/app/app.js': "import { a } from './a.js';\nimport '../lib/b.js';\nconst c = () => import('./c.js'), v = import('../assets/vendor/big.js');", '/app/a.js': "export { b as a } from '../lib/b.js';", '/lib/b.js': 'export const b = 1;', '/app/c.js': 'export {};', '/app/app.css': 'p{}', '/app/': '<p>' };
/** The script in a page that is not a browser: what it asked for and how often it opened the page again. */
function page({ offline = false, kept = new Map(), lang = 'en' } = {}) {
  const asked = [], on = {}, said = [], node = () => ({ style: {}, kids: [], setAttribute() {}, append(...l) { this.kids.push(...l); } }); let opened = 0; const at = 'https://site.test'; vm.runInNewContext(CODE, { URL, Date, Error, Number, String, Set, Promise, addEventListener: (t, f) => (on[t] = f), sessionStorage: { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) }, location: { origin: at, href: at + '/app/', reload: () => opened++ },
    document: { documentElement: { lang }, body: { append: x => said.push(x) }, createElement: node, getElementById: id => said.find(x => x.id === id) || null, querySelectorAll: () => [{ src: at + '/app/app.js' }, { href: at + '/app/app.css' }, { href: 'https://fonts.test/x.css' }] }, fetch: async (u, o) => { if (offline) throw new TypeError('Failed to fetch'); const p = new URL(u).pathname; asked.push([p, o.cache]); return { ok: p in FILES, status: 404, text: async () => FILES[p] }; } });
  return { asked, kept, said, error: e => on.error(e), get opened() { return opened; } };
}
const MISFIT = { message: "Uncaught SyntaxError: The requested module './a.js' does not provide an export named 'a'" };
test('files that do not fit together are fetched again, each once, and the page is opened again', async () => {
  const p = page(); await p.error(MISFIT); assert.equal(p.opened, 1); assert.deepEqual(p.asked.map(x => x[0]).sort(), Object.keys(FILES).sort(), 'no other site and no library'); assert.ok(p.asked.every(x => x[1] === 'reload'));
  const again = page({ kept: p.kept }); await again.error(MISFIT); assert.equal(again.opened, 0, 'not in a circle'); assert.equal(again.asked.length, 0);
  assert.equal(p.said.length, 0, 'nothing to say when it helps'); assert.equal(again.said.length, 1, 'it did not help'); const [text, button] = again.said[0].kids; assert.match(text.textContent, /did not load completely/); button.onclick(); assert.equal(again.opened, 1);
});
test('Safari, Firefox and a missing file count, an ordinary error does not', async () => {
  for (const e of [{ message: "SyntaxError: Importing binding name 'a' is not found." }, { message: "SyntaxError: The requested module 'https://site.test/app/a.js' doesn't provide an export named: 'a'" }, { target: { type: 'module', src: '/app/app.js' } }]) { const p = page(); await p.error(e); assert.equal(p.opened, 1, JSON.stringify(e)); }
  for (const e of [{ message: 'TypeError: x is not a function' }, { target: { type: '', src: '/photo.jpg' } }, {}]) { const p = page(); await p.error(e); assert.equal(p.opened, 0, JSON.stringify(e)); assert.equal(p.asked.length, 0); assert.equal(p.said.length, 0); }
});
test('without a connection the page says so once, in its language, and a later try is allowed', async () => {
  const p = page({ offline: true, lang: 'el' }); await p.error(MISFIT); await p.error(MISFIT); assert.equal(p.opened, 0); assert.equal(p.kept.size, 0); assert.equal(p.said.length, 1); assert.match(p.said[0].kids[0].textContent, /δεν φόρτωσε ολόκληρη/);
});
test('every page with modules has the script before its modules', () => {
  const pages = execFileSync('git', ['ls-files', '*.html'], { cwd: ROOT, encoding: 'utf8' }).trim().split('\n').filter(f => fs.readFileSync(new URL(f, ROOT), 'utf8').includes('type="module"')); assert.ok(pages.length >= 12);
  for (const f of pages) { const s = fs.readFileSync(new URL(f, ROOT), 'utf8'), i = s.search(new RegExp(`<script src="${'../'.repeat(f.split('/').length - 1)}assets/fresh\\.js\\?v=[0-9a-f]{8}"></script>`)); assert.ok(i > 0 && i < s.indexOf('type="module"'), f); }
  assert.ok(fs.readFileSync(new URL('getmycoat/sw.js', ROOT), 'utf8').includes("'../assets/fresh.js'"));
});

/** The offline copy of GetMyCoat in a browser that is not one: `net` answers for the network, or is null without a connection. */
function desk() {
  const at = 'https://site.test/getmycoat/', kept = new Map(), on = {}, asked = []; let net = null; const bare = u => u.split('?')[0], href = r => new URL(typeof r === 'string' ? r : r.url, at).href;
  const cache = { addAll: async l => { for (const r of l) { asked.push([href(r), r.cache]); kept.set(href(r), 'first'); } }, put: async (r, x) => void kept.set(href(r), await x.text()), delete: async (r, o) => { for (const k of [...kept.keys()]) if (o?.ignoreSearch ? bare(k) === bare(href(r)) : k === href(r)) kept.delete(k); }, match: async (r, o) => { const k = [...kept.keys()].find(x => (o?.ignoreSearch ? bare(x) === bare(href(r)) : x === href(r))); return k && new Response(kept.get(k)); } };
  vm.runInNewContext(fs.readFileSync(new URL('getmycoat/sw.js', ROOT), 'utf8'), { URL, Promise, AbortController, setTimeout, clearTimeout, Response, Request: class { constructor(u, o) { this.url = new URL(u, at).href; this.cache = o?.cache; } }, location: new URL(at), self: { addEventListener: (t, f) => (on[t] = f), skipWaiting() {}, clients: { claim() {} } }, caches: { open: async () => cache, keys: async () => [], delete: async () => true }, fetch: async r => { if (!net) throw new TypeError('Failed to fetch'); return new Response(net[r.url.slice(at.length)]); } });
  const event = async (type, x = {}) => { const wait = []; let answer; on[type]({ ...x, waitUntil: p => wait.push(p), respondWith: p => (answer = p) }); const r = answer && (await answer); await Promise.all(wait); return r && r.text().catch(() => ''); };
  return { kept, asked, install: () => event('install'), get: u => event('fetch', { request: { url: at + u, method: 'GET', mode: u ? 'no-cors' : 'navigate' } }), online: x => (net = x) };
}
test('GetMyCoat: the offline copy is filled from the site and not from what the browser kept', async () => { const d = desk(); await d.install(); assert.ok(d.asked.length > 20); assert.ok(d.asked.every(([, how]) => how === 'reload')); assert.equal(await d.get('app.js?v=11111111'), 'first', 'a version that was never seen is answered with the one that is there'); });
test('GetMyCoat: a new version of a file takes the place of the old one', async () => {
  const d = desk(); await d.install(); const n = d.kept.size; d.online({ 'app.js?v=1': 'one', 'app.js?v=2': 'two', '': 'page' }); assert.equal(await d.get('app.js?v=1'), 'one'); assert.equal(await d.get('app.js?v=2'), 'two'); await d.get(''); assert.equal(d.kept.size, n, 'nothing piles up'); d.online(null); assert.equal(await d.get('app.js?v=2'), 'two'); assert.equal(await d.get('app.js?v=1'), 'two'); assert.equal(await d.get(''), 'page');
});
