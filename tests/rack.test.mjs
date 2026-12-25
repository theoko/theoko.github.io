import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as C from '../getmycoat/store.js'; import * as D from '../getmycoat/pair.js'; import { T } from '../getmycoat/i18n.js';
const H = 36e5, now = 100 * H, add = (st, o, at) => { const r = C.checkIn(st, o, at); assert.ok(r.ok, r.error); return r; };
const night = () => { const s = { ...C.fresh(), settings: { ...C.DEFAULTS, hangers: 10 } }, a = add(s, { hanger: 2, name: 'Test' }, now - 0.5 * H), b = add(a.state, { hanger: 5 }, now - 2 * H), c = add(b.state, { hanger: 6 }, now - 4 * H), d = add(c.state, { hanger: 40 }, now - H); return { st: d.state, a: a.item, b: b.item, c: c.item, d: d.item }; };

test('the rail shows every number once, how long each coat hangs, and what somebody has to bring', () => {
  const { st, b, c } = night(), l = C.slots(C.want(st, [b.id], now).state, 1, 10, now); assert.deepEqual(l.map(s => s.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]); assert.deepEqual(l.map(s => s.age), [0, 1, 0, 0, 2, 3, 0, 0, 0, 0]); assert.deepEqual(l.filter(s => s.want).map(s => s.n), [5]);
  assert.deepEqual(C.beyond(st), [40], 'a number above the hangers of the venue is not lost'); assert.equal(C.slots(C.giveBack(st, c.id, now).state, 6, 6, now)[0].age, 0, 'a coat that left makes its place free');
  assert.equal(C.slots(st, 5, 5, now)[0].coats[0].id, b.id); assert.deepEqual(C.slots(st, 3, 2, now), []);
});
test('a coat on another hanger keeps its ticket, and the first number still finds it', () => {
  const { st, a, b } = night(), r = C.move(st, a.id, 3); assert.ok(r.ok); assert.deepEqual([r.item.hanger, r.item.was, r.item.id, r.item.name], [3, 2, a.id, 'Test']); assert.equal(st.items[0].hanger, 2, 'the old state is untouched');
  assert.deepEqual(C.search(r.state, '2').map(i => i.id), [a.id]); assert.deepEqual(C.search(r.state, '3').map(i => i.id), [a.id]);
  const again = C.move(r.state, a.id, 7); assert.equal(again.item.was, 2, 'the ticket says the first number, not the one in between'); assert.equal('was' in C.move(again.state, a.id, 2).item, false);
  assert.deepEqual([C.move(st, a.id, b.hanger).error, C.move(st, a.id, 0).error, C.move(st, a.id, 'x').error, C.move(st, 'nobody', 3).error, C.move(C.giveBack(st, a.id).state, a.id, 3).error], ['hangerBusy', 'badHanger', 'badHanger', 'unknown', 'alreadyOut']);
  assert.equal(C.readBackup(JSON.stringify(again.state)).items[0].was, 2);
});
test('the other device hears of the move', () => {
  const { st, a } = night(), there = D.merge(C.fresh(), st.items.map(D.outward)), next = D.stamp(st, C.move(st, a.id, 3).state, now), told = D.merge(there, next.items.map(D.outward)), i = told.items.find(x => x.id === a.id); assert.deepEqual([i.hanger, i.was, i.name], [3, 2, '']);
  assert.equal('was' in D.merge(there, [{ ...D.outward(next.items[0]), was: 'x' }]).items.find(x => x.id === a.id), false);
});
test('the numbers on the rail can be read on every shade, in light and in dark', () => {
  const css = fs.readFileSync(new URL('../getmycoat/coat.css', import.meta.url), 'utf8'), lum = h => { const v = (h.length === 4 ? h.slice(1).split('').map(x => x + x) : h.slice(1).match(/../g)).map(x => parseInt(x, 16) / 255).map(x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  for (const start of ['\n.rack{', 'html[data-theme=dark] :is(.rack,.legend){']) { const part = css.slice(css.indexOf(start)).split('}')[0], get = k => part.match(new RegExp(`--${k}:(#[0-9a-f]{3,6})`))[1]; for (const k of ['a1', 'a2', 'a3']) { const [x, y] = [lum(get(k)), lum(get(k + 'i'))].sort((p, q) => q - p); assert.ok((x + 0.05) / (y + 0.05) >= 4.5, `${start} ${k}`); } }
  for (const l of ['en', 'el']) { assert.match(T[l].moved, /^[^{]*\{a\}[^{]*\{b\}[^{]*$/); assert.match(T[l].movedT, /^[^{]*\{n\}[^{]*$/); }
});
