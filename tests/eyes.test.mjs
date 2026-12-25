import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { clear, gaze, seats } from '../argus/eyes.js';
const SHAPES = { desktop: { a0: 440, b0: 410, a1: 728, b1: 700 }, wide: { a0: 470, b0: 460, a1: 800, b1: 790 }, phone: { a0: 35, b0: 23, a1: 221, b1: 310 } };

test('Argus has a hundred eyes, whatever the size of the window', () => {
  for (const [name, s] of Object.entries(SHAPES)) {
    const l = seats(s); assert.equal(l.length, 100, name); for (const e of l) { const r = (a, b) => Math.hypot(e.x / a, e.y / b); assert.ok(e.y >= 0 && r(s.a0, s.b0) >= 0.999 && r(s.a1, s.b1) <= 1.001, `${name}: an eye sits in the words or outside`); assert.ok(e.s > 12 && e.s < 140, `${name}: ${e.s}`); assert.ok(Math.abs(e.t) <= Math.PI / 2 + 1e-9); }
    // Two eyes that touch would read as one. Each is taken as seven discs along its length, as high as the eye is there.
    const discs = l.map(e => [-0.48, -0.36, -0.19, 0, 0.19, 0.36, 0.48].map(k => [e.x + k * e.s * Math.cos(e.t), e.y - k * e.s * Math.sin(e.t), e.s * (0.21 - Math.abs(k) * 0.42)])); for (let i = 0; i < 100; i++) for (let j = i + 1; j < 100; j++) for (const [x, y, r] of discs[i]) for (const [u, v, q] of discs[j]) assert.ok(Math.hypot(x - u, y - v) > r + q, `${name}: ${i} and ${j} touch`);
    const rows = Math.max(...l.map(e => e.row)); assert.ok(l.find(e => e.row === rows).s > l.find(e => e.row === 0).s, 'the outer ones are larger');
  }
  assert.equal(seats(SHAPES.phone, 7).length, 7);
});
test('the arch clears every corner of the words, and no more than it has to', () => { const c = [[280, 350], [320, 80]], { a0, b0 } = clear(c, 0.95), r = c.map(([x, y]) => Math.hypot(x / a0, y / b0)); assert.ok(r.every(v => v <= 1 + 1e-9)); assert.ok(Math.max(...r) > 1 - 1e-9); });
test('an eye looks where the pointer is, also when it is turned, and never out of itself', () => {
  assert.deepEqual(gaze(0, 0), [0, 0]); const near = (a, b) => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-9, `${a} is not ${b}`); near(gaze(900, 0), [10, 0]); near(gaze(0, 900), [0, 5]); near(gaze(65, 0), [5, 0]);
  near(gaze(0, 900, Math.PI / 2), [10, 0]); near(gaze(0, -900, -Math.PI / 2), [10, 0]); for (let i = 0; i < 40; i++) { const [x, y] = gaze(Math.cos(i) * i * 30, Math.sin(i) * i * 30, i / 7); assert.ok(Math.hypot(x / 10, y / 5) <= 1 + 1e-9); }
});
test('Argus: every element that a script asks for is on its page', () => { for (const dir of ['argus/', 'argus/places/']) { const at = f => fs.readFileSync(new URL(`../${dir}${f}`, import.meta.url), 'utf8'), html = at('index.html'), ids = new Set([...at('app.js').matchAll(/\$\('#([\w-]*\w)[' ]/g)].map(m => m[1])); assert.ok(ids.size > 5); for (const id of ids) assert.equal(html.split(` id="${id}"`).length, 2, `${dir} #${id}`); } });
test('Places: every English word has its Greek one', () => {
  const at = f => fs.readFileSync(new URL(`../argus/places/${f}`, import.meta.url), 'utf8'), T = new Function(`return ${/const T = (\{[\s\S]*?\n\});/.exec(at('app.js'))[1]}`)(), page = [...at('index.html').matchAll(/data-(?:t|aria|hint)="(\w+)"/g)].map(m => m[1]);
  for (const k of page) assert.ok(!(k in T.en) && T.el[k], `${k} stands in the page in English, so only the Greek belongs in the script`); assert.deepEqual([...new Set([...Object.keys(T.en), ...page])].sort(), Object.keys(T.el).sort()); assert.equal(T.el.days.length, 7); const greek = Object.entries(T.el).filter(([k, v]) => typeof v === 'string' && !/[α-ωά-ώ]/i.test(v)).map(([k]) => k); assert.deepEqual(greek, ['work'], 'left in English');
});
