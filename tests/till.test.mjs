import test from 'node:test'; import assert from 'node:assert/strict';
import * as C from '../getmycoat/store.js'; import * as D from '../getmycoat/pair.js'; import * as N from '../getmycoat/nights.js';
// Made-up nights. Friday is 6 March 2026.
const at = (d, h, m = 0) => +new Date(2026, 2, d, h, m), open = t => ({ ...C.fresh(), night: { started: t } }), take = (st, hanger, t, more = {}) => { const r = C.checkIn(st, { hanger, ...more }, t); assert.equal(r.ok, true); return r; }, brief = s => [s.total, s.returned, s.paid, s.unpaid, s.inside];

test('a coat that stayed from the night before is inside, and neither taken nor paid tonight', () => {
  let st = open(at(6, 20)); const a = take(st, 1, at(6, 21), { paid: true }), b = take(a.state, 2, at(6, 22), { paid: true }), c = take(b.state, 3, at(6, 23)); st = C.giveBack(c.state, a.item.id, at(7, 2)).state; assert.deepEqual(brief(C.stats(st, at(7, 3))), [3, 1, 6, 1, 2]);
  st = C.closeNight(st, at(7, 4)); assert.deepEqual([st.past[0].total, st.past[0].returned, st.past[0].left, st.past[0].paid], [3, 1, 2, 6]); assert.deepEqual(brief(C.stats(st, at(7, 20))), [0, 0, 0, 1, 2]); assert.deepEqual(C.stats(st, at(7, 20)).series, []);
  const d = take(st, 4, at(7, 21), { paid: true }); st = C.giveBack(d.state, b.item.id, at(7, 22)).state; const s = C.stats(st, at(7, 23)); assert.deepEqual(brief(s), [1, 1, 3, 1, 2]); assert.equal(s.series.length, 3, 'the hours start with tonight');
  st = C.closeNight(C.togglePaid(st, c.item.id, at(7, 23, 30)).state, at(8, 4)); assert.equal(st.past[0].paid, 6, 'paid tonight for a coat of yesterday'); assert.equal(st.past[0].paid + st.past[1].paid, 12, 'four coats at 3 each, each one counted once');
  assert.deepEqual(brief(C.stats(st, at(8, 20))), [0, 0, 0, 0, 2]);
});
test('money goes to the night it was paid on, also in the page of all nights and with a second device', () => {
  let st = open(at(6, 20)); const a = take(st, 1, at(6, 21)); st = take(C.closeNight(a.state, at(7, 4)), 2, at(7, 21), { paid: true }).state; const all = C.payAll(st, [a.item.id], true, at(7, 22)); assert.equal(all.items[0].paidAt, at(7, 22)); st = C.giveBack(all.state, a.item.id, at(7, 23)).state;
  const by = Object.fromEntries(N.nights(st, at(9, 12)).map(n => [n.day, [n.coats, n.paid, n.unpaid]])); assert.deepEqual(by, { '2026-03-07': [1, 6, 0], '2026-03-06': [1, 0, 0] });
  const off = C.togglePaid(all.state, a.item.id, at(7, 23)); assert.equal(off.item.paid, false); assert.ok(!('paidAt' in off.item)); assert.equal(C.stats(off.state, at(7, 23)).paid, 3);
  const far = D.merge({ ...C.fresh(), night: st.night }, D.stamp(a.state, all.state, at(7, 22)).items.map(D.outward)); assert.equal(C.stats(far, at(7, 23)).paid, 6, 'the other device counts the same'); assert.ok(!('paidAt' in D.merge(C.fresh(), [{ ...D.outward(a.item), u: 5e12, paid: true, paidAt: 'x' }]).items[0]));
});
test('a night that nobody closed is noticed after a long break, and closes where it ended', () => {
  let st = open(at(6, 20)); const a = take(st, 1, at(6, 21), { paid: true, phone: '6912345678' }), b = take(a.state, 2, at(6, 23)); st = C.giveBack(b.state, a.item.id, at(7, 3)).state; assert.equal(N.forgotten(st, at(7, 6)), null, 'only three hours later'); assert.equal(N.forgotten(C.fresh()), null);
  assert.deepEqual(N.forgotten(st, at(7, 12)), { day: '2026-03-06', at: at(7, 3) + 1 }); const c = take(st, 3, at(7, 21), { paid: true }); st = C.giveBack(c.state, c.item.id, at(7, 22)).state; const f = N.forgotten(st, at(7, 23)); assert.deepEqual(f, { day: '2026-03-06', at: at(7, 3) + 1 }, 'also when tonight has begun');
  const shut = C.closeNight(st, f.at); assert.deepEqual([shut.past[0].total, shut.past[0].paid, shut.past[0].left, shut.past[0].items.length, shut.past[0].items[0].phone], [2, 3, 1, 1, '']); assert.deepEqual(brief(C.stats(shut, at(7, 23))), [1, 1, 3, 1, 1], 'what was taken tonight stays in tonight'); assert.equal(N.forgotten(shut, at(7, 23)), null);
  assert.deepEqual(D.news(st, shut)[0], { t: 'close', at: f.at }); assert.deepEqual(D.hear(st, D.news(st, shut)[0]).items, shut.items, 'a second device closes it at the same moment'); assert.equal(N.forgotten({ ...st, practice: { done: [] } }, at(7, 23)), null);
});
test('a long party and two events in one evening are one night', () => {
  let st = open(at(6, 20)); for (let k = 0; k < 13; k++) st = take(st, k + 1, at(6, 22 + k)).state; assert.equal(N.forgotten(st, at(7, 11)), null, 'the last coat came at ten in the morning'); let two = take(open(at(6, 9)), 1, at(6, 10)).state; two = take(two, 2, at(6, 20)).state; assert.equal(N.forgotten(two, at(6, 23)), null);
});
