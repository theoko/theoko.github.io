import test from 'node:test'; import assert from 'node:assert/strict';
import * as C from '../getmycoat/store.js'; import * as S from '../getmycoat/shelves.js'; import { kinds } from '../getmycoat/drawer.js'; import * as D from '../getmycoat/pair.js'; import { ahead } from '../getmycoat/ahead.js';
const BAG = { n: 'Bag', p: 2, from: 501, to: 503 }, open = (settings = {}, more = {}) => ({ ...C.fresh(), settings: { ...C.DEFAULTS, hangers: 5, kinds: kinds([BAG, { n: 'Staff', p: 0 }]), ...settings }, ...more });
const take = (st, hanger, kind = '', t = Date.now()) => { const r = C.checkIn(st, { hanger, kind }, t); assert.equal(r.ok, true, r.error); return r.state; };
test('shelves: bags get numbers of their own, and a coat never gets one of those', () => {
  let st = open(); assert.deepEqual([C.nextHanger(st), C.nextHanger(st, 'Bag'), C.nextHanger(st, 'Staff')], [1, 501, 1]);
  st = take(take(take(st, 501, 'Bag'), 1), 503, 'Bag'); assert.deepEqual([C.nextHanger(st), C.nextHanger(st, 'Bag')], [2, 502]); st = take(st, 502, 'Bag'); assert.equal(C.nextHanger(st, 'Bag'), null, 'the shelf is full, and the hangers are not'); assert.equal(C.nextHanger(st), 2);
  assert.deepEqual(S.room(st).map(r => [r.n, r.total, r.used, r.free]), [['', 5, 1, 4], ['Bag', 3, 3, 0]]); assert.equal(C.stats(st).free, 4, 'three bags take no hanger'); assert.equal(C.stats(st).inside, 4);
  assert.deepEqual(C.beyond(take(st, 900)), [900], 'a shelf is not a number above the hangers');
});
test('shelves: a shelf may lie between the hangers', () => {
  let st = open({ kinds: kinds([{ n: 'Bag', p: 2, from: 2, to: 3 }]) }); assert.deepEqual(S.room(st).map(r => r.total), [3, 2]); st = take(st, 1); assert.equal(C.nextHanger(st), 4); st = take(take(st, 4), 5); assert.equal(C.nextHanger(st), null); assert.equal(C.nextHanger(st, 'Bag'), 2); assert.equal(C.stats(st).free, 0);
});
test('shelves: a number says what the thing is, and the other way round', () => {
  const s = open().settings; assert.equal(S.shelfAt(s, 502).n, 'Bag'); assert.equal(S.shelfAt(s, 504), undefined); assert.deepEqual([S.suits(s, 502, 'Bag'), S.suits(s, '4', 'Bag'), S.suits(s, 502), S.suits(s, 502, 'Staff'), S.suits(s, 4), S.suits(s, 900, 'Staff')], [true, false, false, false, true, true]);
});
test('shelves: numbers that cannot be are left out, and the thing keeps its price', () => {
  const own = l => kinds(l).map(k => [k.n, k.from, k.to]); assert.deepEqual(own([{ n: 'A', p: 1, from: 10, to: 5 }, { n: 'B', p: 1, from: 100, to: 700 }, { n: 'C', p: 1, from: '', to: '' }, { n: 'D', p: 1, from: 0, to: 4 }, { n: 'E', p: 1, from: 1.5, to: 4 }, { n: 'F', p: 1, from: 99990, to: 100001 }]), ['A', 'B', 'C', 'D', 'E', 'F'].map(n => [n, undefined, undefined]));
  assert.deepEqual(own([{ n: 'A', p: 1, from: 101, to: 150 }, { n: 'B', p: 1, from: 150, to: 160 }, { n: 'C', p: 1, from: '151', to: '160' }]), [['A', 101, 150], ['B', undefined, undefined], ['C', 151, 160]]); assert.deepEqual(kinds([{ n: 'A', p: 1 }]), [{ n: 'A', p: 1 }]);
});
test('shelves: two devices do not offer the same place, and both know the shelf', () => {
  const a = open({}, { pair: { id: 'x', me: 0, night: 1 } }), b = open({ kinds: [] }, { pair: { id: 'x', me: 1, night: 1 } }), got = D.hear(b, { t: 'settings', settings: D.settingsOf(a) }); assert.deepEqual(got.settings.kinds[0], BAG); assert.deepEqual([C.nextHanger(a, 'Bag'), C.nextHanger(got, 'Bag')].sort(), [501, 502]);
  const back = C.readBackup(JSON.stringify(a)); assert.deepEqual(back.settings.kinds[0], BAG);
});
test('shelves: a rush of bags does not make the hangers run out', () => {
  const now = +new Date(2026, 10, 27, 23), rush = kind => Array.from({ length: 30 }, (_, i) => ({ id: 'r' + i, hanger: (kind ? 501 : 1) + i, kind, pieces: 1, price: 2, paid: true, status: 'active', in: now - i * 6e4, out: null })), st = items => open({ hangers: 60, kinds: kinds([{ ...BAG, to: 600 }]) }, { items });
  assert.ok(ahead(st(rush('')), now).full, 'thirty coats in half an hour fill the other thirty hangers'); const bags = ahead(st(rush('Bag')), now); assert.deepEqual([bags.full, bags.free, bags.inside], [null, 60, 30]);
});
