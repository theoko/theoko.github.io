import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm'; import { execFileSync } from 'node:child_process';
const ROOT = new URL('../', import.meta.url), CODE = fs.readFileSync(new URL('assets/fresh.js', ROOT), 'utf8');
const FILES = { '/app/app.js': "import { a } from './a.js';\nimport '../lib/b.js';\nconst c = () => import('./c.js'), v = import('../assets/vendor/big.js');", '/app/a.js': "export { b as a } from '../lib/b.js';", '/lib/b.js': 'export const b = 1;', '/app/c.js': 'export {};', '/app/app.css': 'p{}', '/app/': '<p>' };
/** The script in a page that is not a browser: what it asked for and how often it opened the page again. */
function page({ offline = false, kept = new Map() } = {}) {
  const asked = [], on = {}; let opened = 0; const at = 'https://site.test'; vm.runInNewContext(CODE, { URL, Date, Error, Number, String, Set, Promise, addEventListener: (t, f) => (on[t] = f), sessionStorage: { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) }, location: { origin: at, href: at + '/app/', reload: () => opened++ },
    document: { querySelectorAll: () => [{ src: at + '/app/app.js' }, { href: at + '/app/app.css' }, { href: 'https://fonts.test/x.css' }] }, fetch: async (u, o) => { if (offline) throw new TypeError('Failed to fetch'); const p = new URL(u).pathname; asked.push([p, o.cache]); return { ok: p in FILES, status: 404, text: async () => FILES[p] }; } });
  return { asked, kept, error: e => on.error(e), get opened() { return opened; } };
}
const MISFIT = { message: "Uncaught SyntaxError: The requested module './a.js' does not provide an export named 'a'" };
test('files that do not fit together are fetched again, each once, and the page is opened again', async () => {
  const p = page(); await p.error(MISFIT); assert.equal(p.opened, 1); assert.deepEqual(p.asked.map(x => x[0]).sort(), Object.keys(FILES).sort(), 'no other site and no library'); assert.ok(p.asked.every(x => x[1] === 'reload'));
  const again = page({ kept: p.kept }); await again.error(MISFIT); assert.equal(again.opened, 0, 'not in a circle'); assert.equal(again.asked.length, 0);
});
test('Safari, Firefox and a missing file count, an ordinary error does not', async () => {
  for (const e of [{ message: "SyntaxError: Importing binding name 'a' is not found." }, { message: "SyntaxError: The requested module 'https://site.test/app/a.js' doesn't provide an export named: 'a'" }, { target: { type: 'module', src: '/app/app.js' } }]) { const p = page(); await p.error(e); assert.equal(p.opened, 1, JSON.stringify(e)); }
  for (const e of [{ message: 'TypeError: x is not a function' }, { target: { type: '', src: '/photo.jpg' } }, {}]) { const p = page(); await p.error(e); assert.equal(p.opened, 0, JSON.stringify(e)); assert.equal(p.asked.length, 0); }
});
test('without a connection the page stays as it is, and a later try is allowed', async () => { const p = page({ offline: true }); await p.error(MISFIT); assert.equal(p.opened, 0); assert.equal(p.kept.size, 0); });
test('every page with modules has the script before its styles and modules', () => {
  const pages = execFileSync('git', ['ls-files', '*.html'], { cwd: ROOT, encoding: 'utf8' }).trim().split('\n').filter(f => fs.readFileSync(new URL(f, ROOT), 'utf8').includes('type="module"')); assert.ok(pages.length >= 12);
  for (const f of pages) { const s = fs.readFileSync(new URL(f, ROOT), 'utf8'), i = s.indexOf(`<script src="${'../'.repeat(f.split('/').length - 1)}assets/fresh.js"></script>`); assert.ok(i > 0 && i < s.indexOf('rel="stylesheet"') && i < s.indexOf('type="module"'), f); }
  assert.ok(fs.readFileSync(new URL('getmycoat/sw.js', ROOT), 'utf8').includes("'../assets/fresh.js'"));
});
