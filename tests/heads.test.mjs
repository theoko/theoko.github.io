import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { PAGES, headed, modules } from '../scripts/heads.mjs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), at = f => new URL('../' + f, import.meta.url).pathname;

test('each page names all of its modules in its head', () => { for (const p of PAGES) assert.equal(read(p), headed(p), `${p}: run node scripts/heads.mjs`); });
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
