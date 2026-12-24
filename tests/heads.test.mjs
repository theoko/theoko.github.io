import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { PAGES, headed, modules, stamp } from '../scripts/heads.mjs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), at = f => new URL('../' + f, import.meta.url).pathname;

test('each page names all of its modules in its head', () => { for (const p of PAGES) assert.equal(read(p), headed(p), `${p}: run node scripts/heads.mjs`); });
test('a script that changes gets a new address, in the page and in everything that imports it', () => {
  for (const p of PAGES) {
    const s = read(p), dir = p.slice(0, p.lastIndexOf('/') + 1), real = u => new URL(u.split('?')[0], 'file:///' + dir).pathname.slice(1), good = u => assert.equal(u.split('?v=')[1], stamp(at(real(u))), `${p}: ${u}`), maps = [...s.matchAll(/<script type="importmap">(.*)<\/script>/g)]; assert.equal(maps.length, 1, p);
    const { imports } = JSON.parse(maps[0][1]), entry = [...s.matchAll(/<script type="module" src="([^"]+)"/g)].map(m => m[1]), heads = [...s.matchAll(/rel="modulepreload" href="([^"]+)"/g)].map(m => m[1]), own = [...s.matchAll(/<script src="([^"]+)"|<link rel="stylesheet"[^>]* href="([^"]+)"/g)].map(m => m[1] || m[2]).filter(u => !u.includes('://'));
    for (const [from, to] of Object.entries(imports)) { assert.match(from, /^\.\.?\//); assert.equal(to.split('?')[0], from); good(to); } for (const u of [...entry, ...heads, ...own]) good(u); assert.ok(own.length, p);
    const known = new Set(Object.values(imports).map(real)); for (const u of [...entry, ...heads]) assert.ok(known.has(real(u)), `${p}: ${u}`); assert.ok(s.indexOf('type="importmap"') < s.indexOf('rel="modulepreload"') && s.indexOf('type="importmap"') < s.indexOf('type="module"'), 'a browser reads the list before the first module');
  }
  const later = JSON.parse(/<script type="importmap">(.*)<\/script>/.exec(read('tsearch/index.html'))[1]).imports; assert.ok(later['./files-page.js'] && later['./pdf.js'], 'what is fetched later has an address too'); assert.ok(!read('tsearch/index.html').includes('modulepreload" href="pdf.js'), 'and is not fetched at once');
});
test('tSearch: the cards that answer are not in the way of the page, and all of them can be asked for at once', () => {
  const s = read('tsearch/index.html'), next = JSON.parse(/<script type="application\/json" id="later">(.*?)<\/script>/.exec(s)[1]).map(u => u.split('?v=')), first = [...s.matchAll(/rel="modulepreload" href="([^"?]+)/g)].map(m => m[1]), name = f => f.replace(at('tsearch/'), '').replace(at(''), '../');
  const now = [...modules(at('tsearch/app.js'))].map(name), all = [...modules(at('tsearch/replies.js'))].map(name); assert.deepEqual(first.sort(), now.sort()); for (const f of ['cards.js', 'instant.js', 'elements.js', 'fact-card.js', 'deep-card.js']) assert.ok(!now.includes(f), `${f} would hold the page up`);
  assert.deepEqual(next.map(u => u[0]).sort(), all.filter(f => !now.includes(f)).sort()); for (const [f, v] of next) assert.equal(v, stamp(at('tsearch/' + f)), f); assert.ok(next.length > now.length, 'most of the code comes later');
  // Everything that app.js takes from there is there.
  const app = read('tsearch/app.js'), there = [...read('tsearch/replies.js').matchAll(/export \{ ([^}]+) \}/g)].flatMap(m => m[1].split(', ')); assert.deepEqual(/\(\{ ([^}]+) \} = m\)/.exec(app)[1].split(', ').sort(), there.sort());
});
test('every page with a module is in the list', () => {
  const found = []; (function walk(d) { for (const e of readdirSync(at(d) || '.', { withFileTypes: true })) if (e.isDirectory()) { if (!/^(\.|node_modules$|assets$|data$|tests$|scripts$)/.test(e.name)) walk(`${d}${e.name}/`); } else if (e.name.endsWith('.html') && read(d + e.name).includes('type="module"')) found.push(d + e.name); })('');
  assert.deepEqual(found.sort(), [...PAGES].sort());
});
test('a module leads to those that it imports, once each', () => {
  const l = [...modules(at('tsearch/app.js'))].map(f => f.replace(at(''), '')); assert.equal(l[0], 'tsearch/app.js'); assert.ok(l.includes('tsearch/names.js'), 'an import of an import'); assert.equal(new Set(l).size, l.length); assert.ok(l.every(f => existsSync(at(f))));
});
test('no page asks another company for its fonts', () => {
  for (const p of PAGES) { const s = read(p); assert.doesNotMatch(s, /fonts\.(googleapis|gstatic)\.com/, p); for (const [, f] of s.matchAll(/rel="preload" href="([^"]+)"/g)) assert.ok(existsSync(new URL(f, new URL('../' + p, import.meta.url))), `${p}: ${f}`); }
  const css = read('assets/vendor/fonts/fonts.css'); for (const [, f] of css.matchAll(/url\(([^)]+)\)/g)) assert.ok(existsSync(at('assets/vendor/fonts/' + f)), f);
});
test('every picture that a page names is there', () => {
  for (const p of PAGES) for (const [, f] of read(p).matchAll(/<(?:img|source)\b[^>]*? src(?:set)?="([^"]+)"/g)) if (!/^(https?:|data:|#|$)/.test(f)) assert.ok(existsSync(new URL(f.split(/[?\s]/)[0], new URL('../' + p, import.meta.url))), `${p}: ${f}`);
  assert.equal([...read('index.html').matchAll(/<img\b[^>]*? src="images\/apps\/([^"]+)"/g)].length, 11, 'a picture of each project on the home page');
});
