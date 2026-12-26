import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm'; import { execFileSync } from 'node:child_process'; import { createHash } from 'node:crypto';
const ROOT = new URL('../', import.meta.url), CODE = fs.readFileSync(new URL('assets/fresh.js', ROOT), 'utf8');
const FILES = { '/app/app.js': "import { a } from './a.js';\nimport '../lib/b.js';\nconst c = () => import('./c.js'), v = import('../assets/vendor/big.js');", '/app/a.js': "export { b as a } from '../lib/b.js';", '/lib/b.js': 'export const b = 1;', '/app/c.js': 'export {};', '/app/app.css': 'p{}', '/app/': '<p>' };
/** The script in a page that is not a browser: what it asked for and how often it opened the page again. */
function page({ offline = false, kept = new Map(), lang = 'en', path = '/app/', store = {}, main = null, device = 'en-US', hash = '', before = '' } = {}) {
  const asked = [], on = {}, said = [], node = () => ({ style: {}, kids: [], setAttribute() {}, append(...l) { this.kids.push(...l); }, remove() { said.splice(said.indexOf(this), 1); } }); let opened = 0; const at = 'https://site.test'; vm.runInNewContext(before + CODE, { URL, Date, Error, Number, String, Set, Promise, addEventListener: (t, f) => (on[t] = f), sessionStorage: { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) }, localStorage: { getItem: k => store[k] ?? null }, navigator: { language: device }, location: { origin: at, pathname: path, hash, href: at + path + hash, reload: () => opened++ },
    document: { documentElement: { lang }, body: { append: x => said.push(x) }, createElement: node, getElementById: id => said.find(x => x.id === id) || null, querySelector: q => (q === '#app .wait' && main ? { parentNode: main } : null), querySelectorAll: () => [{ src: at + '/app/app.js' }, { href: at + '/app/app.css' }, { href: 'https://fonts.test/x.css' }] }, fetch: async (u, o) => { if (offline) throw new TypeError('Failed to fetch'); const p = new URL(u).pathname; asked.push([p, o.cache]); return { ok: p in FILES, status: 404, text: async () => FILES[p] }; } });
  return { asked, kept, said, ready: () => on.DOMContentLoaded(), error: e => on.error(e), get opened() { return opened; } };
}
const MISFIT = { message: "Uncaught SyntaxError: The requested module './a.js' does not provide an export named 'a'" };
test('files that do not fit together are fetched again, each once, and the page is opened again', async () => {
  const p = page(); await p.error(MISFIT); assert.equal(p.opened, 1); assert.deepEqual(p.asked.map(x => x[0]).sort(), Object.keys(FILES).sort(), 'no other site and no library'); assert.ok(p.asked.every(x => x[1] === 'reload'));
  const again = page({ kept: p.kept }); await again.error(MISFIT); assert.equal(again.opened, 0, 'not in a circle'); assert.equal(again.asked.length, 0);
  for (const [list, opens] of [[[19], 0], [[40], 1], [[200, 100, 40], 1], [[280, 200, 100, 40], 0], [[400, 350, 310, 40], 1]]) { const x = page({ kept: new Map([...p.kept.keys()].map(k => [k, list.map(s => Date.now() - s * 1000).join(' ')])) }); await x.error(MISFIT); assert.equal(x.opened, opens, `tries ${list.join(', ')} seconds ago`); assert.equal(x.said.length, opens ? 0 : 1); }
  const other = page({ kept: p.kept, path: '/other/' }); await other.error(MISFIT); assert.equal(other.opened, 1, 'the next page of the same visit gets its own try');
  assert.equal(p.said.length, 0, 'nothing to say when it helps'); assert.equal(again.said.length, 1, 'it did not help'); const [text, button] = again.said[0].kids; assert.match(text.textContent, /did not load completely/); button.onclick(); assert.equal(again.opened, 1);
});
test('a browser that is too old for the page says so, and another error of ours does not', async () => {
  const filename = 'https://site.test/app/a.js?v=1'; for (const message of ['SyntaxError: Invalid regular expression: invalid group specifier name', 'Uncaught SyntaxError: Invalid regular expression: /(?<!a)b/: Invalid group', 'SyntaxError: invalid regexp group']) {
    const p = page(), g = page({ lang: 'el' }); for (const x of [p, g]) { await x.error({ message, filename }); assert.equal(x.opened, 0); assert.equal(x.asked.length, 0, 'the same files again would not help'); } assert.match(p.said[0].kids[0].textContent, /too old/); assert.match(g.said[0].kids[0].textContent, /πολύ παλιός/); assert.deepEqual([p, g].map(x => x.said[0].kids[1].textContent), ['Close', 'Κλείσιμο'], 'no button that opens the page once more'); p.said[0].kids[1].onclick(); assert.equal(p.said.length, 0); assert.equal(p.opened, 0);
  }
  for (const e of [{ message: 'Uncaught SyntaxError: Unexpected token < in JSON at position 0', filename }, { message: 'SyntaxError: Unexpected token', filename: 'https://other.test/x.js' }, { message: 'SyntaxError: Unexpected token' }, { message: 'Uncaught SyntaxError: Unexpected token )', filename: 'https://site.test/app/' }, { message: 'SyntaxError: x', filename: 'https://site.test/app/?go=a.js' }, { message: 'SyntaxError: x', filename: 'chrome-extension://abc/a.js' }]) { const p = page(); await p.error(e); assert.equal(p.said.length, 0, `a script that an extension put into the page is none of ours: ${JSON.stringify(e)}`); }
  const now = page(); now.ready(); assert.equal(now.said.length, 0); for (const before of ['delete Object.hasOwn;', 'delete Array.prototype.findLast;']) { const p = page({ before }); p.ready(); assert.match(p.said[0].kids[0].textContent, /too old/, before); }
});
test('Safari, Firefox and a missing file count, an ordinary error does not', async () => {
  for (const e of [{ message: "SyntaxError: Importing binding name 'a' is not found." }, { message: "SyntaxError: Indirectly exported binding name 'a' is not found." }, { message: "SyntaxError: The requested module 'https://site.test/app/a.js' doesn't provide an export named: 'a'" }, { target: { type: 'module', src: '/app/app.js' } }]) { const p = page(); await p.error(e); assert.equal(p.opened, 1, JSON.stringify(e)); }
  for (const e of [{ message: 'TypeError: x is not a function' }, { target: { type: '', src: '/photo.jpg' } }, {}]) { const p = page(); await p.error(e); assert.equal(p.opened, 0, JSON.stringify(e)); assert.equal(p.asked.length, 0); assert.equal(p.said.length, 0); }
});
test('a page older than its files is one of those: each script that starts a page looks for the bar on top first', async () => {
  const p = page(); await p.error({ message: 'Uncaught Error: module script: this page is older than its files' }); assert.equal(p.opened, 1);
  const starts = execFileSync('git', ['ls-files', '*.html'], { cwd: ROOT, encoding: 'utf8' }).trim().split('\n').flatMap(f => { const s = fs.readFileSync(new URL(f, ROOT), 'utf8'); return s.includes('class="site-bar') ? [...s.matchAll(/<script type="module" src="([^"?]+)/g)].map(m => new URL(m[1], new URL(f, ROOT))) : []; }); assert.ok(starts.length >= 18);
  globalThis.document = { querySelector: s => (s === 'script[src*="fresh.js?v=487fe770"]' ? {} : null) }; globalThis.location = { pathname: '/argus/' }; await assert.rejects(import('../assets/lib/dom.js?older'), /^Error: module script: /, 'also when only the shared file is new'); location.pathname = '/getmycoat/'; assert.ok((await import('../assets/lib/dom.js?coat')).h, 'the coat check opens on a bad line too'); delete globalThis.document; delete globalThis.location;
  for (const f of starts) assert.match(fs.readFileSync(f, 'utf8'), /^(\/\/.*\n)*if \(!document\.querySelector\('\.site-bar'\)\) throw new Error\('module script: /, f.pathname);
});
test('without a connection the page says so once, in its language, and a later try is allowed', async () => {
  const p = page({ offline: true, lang: 'el' }); await p.error(MISFIT); await p.error(MISFIT); assert.equal(p.opened, 0); assert.equal(p.kept.size, 0); assert.equal(p.said.length, 1); assert.match(p.said[0].kids[0].textContent, /δεν φόρτωσε ολόκληρη/);
});
test('GetMyCoat without its desk lists the coats that hang, and no other page reads them', async () => {
  const coat = (hanger, name, more) => ({ hanger, name, phone: '', note: '', status: 'active', ...more }), store = { 'getmycoat:v1': JSON.stringify({ items: [coat(12, 'Test <b>Guest</b>', { note: 'blue' }), coat(3, '', { phone: '6900000001', kind: 'Bag' }), coat(5, 'Given', { status: 'collected' }), coat(6, 'Taken back', { status: 'cancelled' })] }) };
  const show = async o => { const main = { put: null, style: {}, replaceChildren(...l) { this.put = l; } }, p = page({ offline: true, path: '/getmycoat/', lang: 'el', store, main, ...o }); await p.error(MISFIT); assert.equal(p.said.length, 1); return main.put?.map(x => x.kids.map(k => k.textContent).join('')); };
  assert.deepEqual(await show(), ['Inside now: 2', '3 · 6900000001 · Bag', '12 · Test <b>Guest</b> · blue']); assert.equal((await show({ device: 'el-GR' }))[0], 'Μέσα τώρα: 2'); assert.equal((await show({ device: 'el-GR', store: { ...store, 'getmycoat:lang': 'en' } }))[0], 'Inside now: 2', 'the page is written in Greek, the device or its owner decides');
  assert.equal(await show({ path: '/argus/' }), undefined); assert.equal(await show({ hash: '#t=abc' }), undefined, 'the ticket of a guest shows no other guest'); assert.equal(await show({ main: null }), undefined, 'the desk stands already'); for (const x of [{}, { 'getmycoat:v1': '{' }, { 'getmycoat:v1': '{"items":[]}' }]) assert.equal(await show({ store: x }), undefined);
});
test('every page with modules has the script before its modules', () => {
  const pages = execFileSync('git', ['ls-files', '*.html'], { cwd: ROOT, encoding: 'utf8' }).trim().split('\n').filter(f => fs.readFileSync(new URL(f, ROOT), 'utf8').includes('type="module"')); assert.ok(pages.length >= 12);
  for (const f of pages) { const s = fs.readFileSync(new URL(f, ROOT), 'utf8'), i = s.search(new RegExp(`<script src="${'../'.repeat(f.split('/').length - 1)}assets/fresh\\.js\\?v=[0-9a-f]{8}"></script>`)); assert.ok(i > 0 && i < s.indexOf('type="module"'), f); }
  assert.ok(fs.readFileSync(new URL('getmycoat/sw.js', ROOT), 'utf8').includes("'../assets/fresh.js'"));
});

/** The offline copy of GetMyCoat in a browser that is not one: `net` answers for the network, or is null without a connection. A number is an answer without a file, and what is not named in it hangs. */
function desk() {
  const at = 'https://site.test/getmycoat/', kept = new Map(), on = {}, asked = []; let net = null; const bare = u => u.split('?')[0], href = r => new URL(typeof r === 'string' ? r : r.url, at).href;
  const cache = { addAll: async l => { for (const r of l) { asked.push([href(r), r.cache]); kept.set(href(r), net?.[href(r).slice(at.length)] ?? 'first'); } }, put: async (r, x) => void kept.set(href(r), await x.text()), delete: async r => kept.delete(href(r)), keys: async () => [...kept.keys()].map(url => ({ url })), match: async (r, o) => { const k = [...kept.keys()].find(x => (o?.ignoreSearch ? bare(x) === bare(href(r)) : x === href(r))); return k && new Response(kept.get(k)); } };
  vm.runInNewContext(fs.readFileSync(new URL('getmycoat/sw.js', ROOT), 'utf8'), { URL, crypto, setTimeout: (f, ms) => setTimeout(f, ms / 20), clearTimeout, Response, Request: class { constructor(u, o) { this.url = new URL(u, at).href; this.cache = o?.cache; } }, location: new URL(at), self: { addEventListener: (t, f) => (on[t] = f), skipWaiting() {}, clients: { claim() {} } }, caches: { open: async () => cache, keys: async () => [], delete: async () => true }, fetch: async r => { if (!net) throw new TypeError('Failed to fetch'); const x = net[href(r).slice(at.length)]; if (x === undefined) return new Promise((_, no) => setTimeout(no, 450)); return typeof x === 'number' ? new Response('sorry', { status: x }) : new Response(x); } });
  const event = async (type, x = {}) => { const wait = []; let answer; on[type]({ ...x, waitUntil: p => wait.push(p), respondWith: p => (answer = p) }); const r = answer && (await answer); for (let n = 0; n < wait.length; n++) await wait[n].catch(() => {}); return r && r.text().catch(() => ''); };
  return { kept, asked, install: () => event('install'), get: (u, o) => event('fetch', { request: { url: at + u, method: 'GET', mode: u ? 'no-cors' : 'navigate', ...o } }), online: x => (net = x) };
}
test('GetMyCoat: the offline copy is filled from the site and not from what the browser kept', async () => { const d = desk(); await d.install(); assert.ok(d.asked.length > 20); assert.ok(d.asked.every(([, how]) => how === 'reload')); assert.equal(await d.get('app.js?v=11111111'), 'first', 'a version that was never seen is answered with the one that is there'); });
/** What the site holds when it has these files: its page names each of them with the first letters of its checksum. */
const named = (f, text) => `${f}?v=${createHash('sha256').update(text).digest('hex').slice(0, 8)}`, site = files => { const l = Object.entries(files).map(([f, text]) => [named(f, text), text]); return { '': `<script type="importmap">${JSON.stringify(l.map(x => './' + x[0]))}</script>`, ...Object.fromEntries(l) }; };
const ONE = { 'app.js': 'one', 'store.js': 'uno', 'coat.css': 'p{}' }, TWO = { ...ONE, 'app.js': 'two', 'store.js': 'dos' };
const shows = async (d, files, why) => { assert.equal(await d.get(''), site(files)[''], why); for (const [f, text] of Object.entries(files)) assert.equal(await d.get(named(f, text)), text, `${why}: ${f}`); };
test('GetMyCoat: after one visit every file is kept under the address by which the page asks for it', async () => {
  const d = desk(); d.online({ ...site(ONE), ...ONE }); await d.install(); d.online({}); await shows(d, ONE, 'the line hangs right after it'); for (const f of Object.keys(ONE)) assert.ok(![...d.kept.keys()].some(k => k.endsWith('/' + f)), f + ' is kept once');
});
test('GetMyCoat: a new version takes the place of the old one as a whole', async () => {
  const d = desk(); await d.install(); const n = d.kept.size; d.online(site(ONE)); await shows(d, ONE, 'the first'); d.online(site(TWO)); await shows(d, TWO, 'the page comes from the network first'); assert.equal(d.kept.size, n, 'nothing piles up'); d.online(null); await shows(d, TWO, 'and without a connection');
});
test('GetMyCoat: as long as one file of a new version does not get through, the desk goes on with the whole version before it', async () => {
  const half = () => new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('do')); c.error(new Error('the line broke')); } }), store = named('store.js', 'dos');
  for (const [why, x] of [['it hangs', undefined], ['it is not there yet', 404], ['the line breaks in the middle', half()], ['the site still sends the old one', 'uno']]) {
    const d = desk(); await d.install(); d.online(site(ONE)); await d.get(''); d.online({ ...site(TWO), [store]: x }); await shows(d, ONE, why); d.online(null); await shows(d, ONE, why + ', then no connection'); d.online({ ...site(TWO), [named('app.js', 'two')]: undefined }); await shows(d, TWO, why + ', then a line that brings the rest');
  }
});
test('GetMyCoat: a page that hangs and an error page of the server leave the desk open', async () => {
  const d = desk(); await d.install(); d.online(site(ONE)); await d.get(''); for (const x of [undefined, 404, 503]) { d.online({ '': x }); await shows(d, ONE, String(x)); }
  d.online({ 'icon.svg': 'icon' }); assert.equal(await d.get('icon.svg', { mode: 'navigate' }), 'icon', 'a picture that somebody opens by itself'); d.online(null); await shows(d, ONE, 'does not take the place of the page');
});
test('GetMyCoat: a file with its version in its address does not wait for the network, and who asks for the real file gets it', async () => {
  const d = desk(), app = named('app.js', 'one'); await d.install(); d.online(site(ONE)); await d.get(''); d.online({ ...site(ONE), [app]: 'something else', 'icon.svg': 'icon' }); assert.equal(await d.get(app), 'one'); assert.equal(await d.get(app), 'one', 'what comes later under the same address is not taken for it'); assert.equal(await d.get(app, { cache: 'reload' }), 'something else'); assert.equal(await d.get(app), 'one'); assert.equal(await d.get('icon.svg'), 'icon');
});
