// GetMyCoat: a coat that is not on its hanger, and hangers that are not in use. All guests, numbers and coats here are made up.
import test from 'node:test'; import assert from 'node:assert/strict'; import * as C from '../getmycoat/store.js'; import * as D from '../getmycoat/pair.js';
import { alike, missing, trail } from '../getmycoat/missing.js'; import { LANGS, missText } from '../getmycoat/guest.js'; import { bell, waiting } from '../getmycoat/last.js'; import { gaps, idle, nextFree, room, toggle } from '../getmycoat/shelves.js'; import { T } from '../getmycoat/i18n.js';

const at = (h, m = 0) => +new Date(2026, 11, h < 12 ? 27 : 26, h, m), now = at(2, 30);
/** Hangers 12 to 301: [hanger, came, left, note, more]. */
const ROWS = [[40, at(22, 10), null, 'Red scarf, long'], [41, at(22, 12), null, 'Black, long'], [42, at(22, 14), null, 'Black, wool', { phone: '+306900000001', name: 'Maria' }], [43, at(22, 15), at(1, 5), 'Black, leather', { bare: true, phone: '+4915100000002', lang: 'de' }], [24, at(21, 40), null, 'Blue, puffer'], [15, at(23, 5), at(1, 30), 'Black, wool'], [12, at(22, 50), at(1, 40), 'Grey parka'], [77, at(23, 20), at(1, 55), 'Pink raincoat'], [78, at(21, 10), at(22, 5), 'Black, wool']];
const base = { ...C.fresh(), settings: { ...C.fresh().settings, venue: 'Demo Club', hangers: 100, until: '05:00' }, night: { started: at(21) }, items: ROWS.map(([hanger, time, out, note, more]) => ({ id: 'c' + hanger, hanger, in: time, out, status: out ? 'collected' : 'active', name: '', note, phone: '', price: 3, paid: true, pieces: 1, ...more })) }, coat = (st, n) => st.items.find(i => i.hanger === n);

test('numbers that are easily taken for another', () => {
  assert.deepEqual(alike(42), { digits: [24], turned: null }); assert.deepEqual(alike(16), { digits: [61], turned: 91 }); assert.deepEqual(alike(66), { digits: [], turned: 99 }); assert.deepEqual(alike(123), { digits: [132, 213, 321], turned: null });
  assert.deepEqual(alike(8), { digits: [], turned: null }); assert.deepEqual(alike(10), { digits: [], turned: null }, 'no hanger is called 01'); assert.deepEqual(alike(69), { digits: [96], turned: null }, 'upside down it is the same');
});
test('where to look first: beside it, the digits the other way round, and the coats of the same minutes', () => {
  const { look } = trail(base, coat(base, 42), '', now), why = n => look.find(x => x.n === n)?.why; assert.deepEqual(why(41), ['beside', 'together']); assert.deepEqual(why(43), ['beside', 'together']); assert.deepEqual(why(24), ['digits']); assert.deepEqual(why(44), ['close']); assert.equal(why(42), undefined, 'not its own hanger');
  assert.deepEqual(look.slice(0, 2).map(x => x.n), [41, 43], 'two reasons before one'); assert.deepEqual(look.find(x => x.n === 41).coats.map(i => i.hanger), [41]); assert.deepEqual(look.find(x => x.n === 43).coats, [], 'nothing should hang there');
  const first = { ...base, items: [{ ...coat(base, 42), hanger: 1 }] }; assert.deepEqual(trail(first, first.items[0], '', now).look.map(x => x.n), [2, 3], 'no hanger 0');
  const moved = C.move(base, 'c42', 60).state; assert.equal(trail(moved, coat(moved, 60), '', now).look[0].n, 42, 'where it hung before comes first');
});
test('who may have left with it: only those who left after it came, and what hangs in its place decides', () => {
  const t = trail(base, coat(base, 42), '', now); assert.equal(t.since, 4); assert.deepEqual(t.who.map(x => x.item.hanger), [43, 15], 'the neighbour that nobody checked, then the same kind of coat'); assert.ok(t.who[0].why.includes('bare')); assert.ok(!t.who.some(x => x.item.hanger === 78), 'left before it came');
  const seen = trail(base, coat(base, 42), 'pink', now); assert.equal(seen.who[0].item.hanger, 77); assert.equal(seen.who[0].fit.length, 1);
  const early = trail(base, coat(base, 42), '', at(0)); assert.deepEqual([early.since, early.who], [0, []]);
});
test('a coat that is marked stays on the list, but nobody asks its guest to come and get it', () => {
  const busy = C.want(base, ['c42'], at(2)).state, st = C.lose(busy, 'c42', at(2, 20)).state, i = coat(st, 42); assert.deepEqual([i.status, i.lost, i.want], ['active', at(2, 20), undefined]); assert.deepEqual(missing(st).map(x => x.hanger), [42]); assert.equal(C.lose(st, 'c42', at(2, 25)).state.items.find(x => x.id === 'c42').lost, at(2, 20), 'the first moment counts');
  assert.ok(waiting(base).some(g => g.coats.some(x => x.hanger === 42))); assert.ok(!waiting(st).some(g => g.coats.some(x => x.hanger === 42))); assert.equal(bell(st, at(4, 50)).n, bell(base, at(4, 50)).n - 1); assert.notEqual(C.want(st, ['c42']).ok, true, 'nobody can bring it');
  assert.deepEqual(C.search(st, 'not found', now).map(x => x.hanger), [42]); assert.deepEqual(C.search(st, 'δεν βρέθηκαν', now).map(x => x.hanger), [42]); assert.equal(C.slots(st, 42, 42)[0].lost, true);
  const back = C.turnUp(st, 'c42').state; assert.deepEqual([missing(back), 'lost' in coat(back, 42)], [[], false]); assert.equal('lost' in coat(C.giveBack(st, 'c42', now).state, 42), false, 'a coat that was given back is not missing');
  assert.equal(coat(C.reach(st, 'c42', '6900000009').state, 42).phone, '+306900000009'); assert.deepEqual(C.reach(st, 'c42', '12'), { ok: false, error: 'badPhone' }); assert.deepEqual(C.readBackup(JSON.stringify(st)).items.find(x => x.id === 'c42').lost, at(2, 20));
});
test('the other device hears of it, and of its being found', () => {
  const a = { ...base, items: base.items.map(i => ({ ...i, u: i.in })) }, lost = D.stamp(a, C.lose(a, 'c42', at(2, 20)).state, at(2, 20)), b = D.merge(a, lost.items.map(D.outward)); const there = s => (s.st || s.state || s).items.find(i => i.id === 'c42'); assert.equal(there(b).lost, at(2, 20));
  const found = D.stamp(lost, C.turnUp(lost, 'c42').state, at(2, 40)), c = D.merge(b.st || b.state || b, found.items.map(D.outward)); assert.equal(there(c).lost, undefined);
});
test('the three messages exist in every language, with the venue and the number, and without what is unknown', () => {
  for (const l of LANGS) for (const what of ['sorry', 'swap', 'back']) { const s = missText(what, coat(base, 42), base, l); assert.ok(s.startsWith('Demo Club: '), `${l} ${what}`); assert.match(s, /42/, `${l} ${what}`); assert.doesNotMatch(s, /\{|undefined/, `${l} ${what}`); }
  assert.equal(new Set(LANGS.map(l => missText('swap', coat(base, 42), base, l))).size, LANGS.length); for (const k of Object.keys(T.en).filter(x => /^(miss|skip|askNight)/.test(x))) { const [a, b] = ['el', 'en'].map(l => JSON.stringify(T[l][k])); assert.ok(a, k); assert.deepEqual((a.match(/\{\w+\}/g) || []).sort(), (b.match(/\{\w+\}/g) || []).sort(), k); if (typeof T.en[k] === 'object') assert.deepEqual(Object.keys(T.el[k]), Object.keys(T.en[k]), k); }
});
test('hangers that are not in use: read from a text, left out of the next free one and of the room', () => {
  for (const [s, want] of [['', ''], ['17', '17'], ['17, 40-45', '17, 40-45'], ['45 - 40;17 18', '17-18, 40-45'], ['1,2,3', '1-3'], ['x', null], ['3-', null], ['0', null]]) assert.equal(gaps(s), want, s);
  const S = { ...C.DEFAULTS, hangers: 10, skip: '1-2, 5' }, st = { ...C.fresh(), settings: S }; assert.deepEqual([1, 2, 3, 5, 6].map(n => idle(S, n)), [true, true, false, true, false]); assert.equal(nextFree(st), 3); assert.deepEqual([room(st)[0].total, room({ ...st, settings: { ...S, skip: '' } })[0].total], [7, 10]);
  assert.equal(toggle(S, 3), '1-3, 5'); assert.equal(toggle(S, 2), '1, 5'); assert.equal(toggle({ ...S, skip: '4' }, 4), ''); const hung = C.checkIn(st, { hanger: 5 }, now).state; assert.equal(room(hung)[0].total, 8, 'a coat that hangs there anyway takes a place'); assert.equal(C.slots(st, 5, 5)[0].off, true);
  assert.equal(C.readBackup(JSON.stringify({ ...st, settings: { ...S, skip: 'nonsense' } })).settings.skip, ''); assert.equal(D.settingsOf(st).skip, '1-2, 5');
});
