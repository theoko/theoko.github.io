// GetMyCoat over many nights: which night a coat belongs to, how full it got, and that no list of coats is lost before its summary is made.
import test from 'node:test'; import assert from 'node:assert/strict';
import * as N from '../getmycoat/nights.js'; import * as C from '../getmycoat/store.js'; import { sampleNight } from '../getmycoat/practice.js';
const at = (d, hh, mm = 0) => +new Date(2026, 11, d, hh, mm); let id = 0;   // December 2026: the 18th is a Friday
const coat = (inn, out, more = {}) => ({ id: 'c' + ++id, hanger: id, phone: '', name: '', note: '', pieces: 1, paid: true, price: 3, in: inn, out: out || null, status: out ? 'collected' : 'active', ...more });
const closed = (from, to, items, left = 0) => ({ from, to, total: items.length + left, returned: items.length, left, paid: 3 * items.length, items });

test('a night runs from 7 to 7', () => {
  assert.equal(N.nightOf(at(18, 23)), '2026-12-18'); assert.equal(N.nightOf(+new Date(2027, 0, 1, 4)), '2026-12-31'); assert.equal(N.nightOf(at(19, 2)), '2026-12-18'); assert.equal(N.nightOf(at(19, 6, 59)), '2026-12-18'); assert.equal(N.nightOf(at(19, 7)), '2026-12-19'); assert.equal(N.weekday('2026-12-18'), 5); assert.deepEqual([22, 0, 6, 7].map(N.place), [15, 17, 23, 0]); assert.equal(N.nightOf(+new Date(2027, 0, 1, 3)), '2026-12-31');
});
test('the list of tonight is named after the evening of the coats, not after the minute the last night was closed', () => {
  const night = started => ({ night: { started }, items: [] }), st = night(at(19, 3)); assert.equal(N.eveningOf(st), '2026-12-18', 'no coats yet'); st.items.push(coat(at(19, 22)), coat(at(20, 1))); assert.equal(N.eveningOf(st), '2026-12-19'); st.items.reverse(); assert.equal(N.eveningOf(st), '2026-12-19');
});
test('one night: hours, stay, what was left, and the most that hung at the same time', () => {
  const [n, ...rest] = N.sums([coat(at(18, 22, 0), at(19, 1, 0)), coat(at(18, 22, 10), at(18, 23, 10), { pieces: 2, paid: false }), coat(at(18, 23, 10), at(19, 2, 10)), coat(at(19, 0, 30), at(20, 12)), coat(at(18, 21), at(18, 21, 5), { status: 'cancelled' })], at(21, 12));
  assert.deepEqual(rest, []); assert.deepEqual([n.day, n.coats, n.pieces, n.paid, n.unpaid, n.back, n.left], ['2026-12-18', 4, 5, 9, 1, 3, 1]); assert.deepEqual(n.hours, { 22: 2, 23: 1, 0: 1 }); assert.deepEqual([...n.stays].sort((a, b) => a - b), [60, 180, 180]); assert.equal(n.first, at(18, 22)); assert.equal(n.last, at(19, 0, 30));
  assert.equal(n.peak, 3); assert.equal(n.peakAt, at(19, 0, 30)); assert.equal(n.rush, 2); assert.equal(n.rushAt, at(18, 22));   // at 23:10 one leaves before the next one comes
});
test('coats of an earlier night still take up a hanger', () => { const l = N.sums([coat(at(18, 22)), coat(at(19, 22), at(19, 23)), coat(at(19, 22, 5), at(19, 23))], at(20, 12)); assert.deepEqual(l.map(n => [n.day, n.peak, n.left]), [['2026-12-18', 1, 1], ['2026-12-19', 3, 0]]); });
test('a night that was closed says at once what was left, and a night that runs does not', () => {
  const l = [coat(at(18, 22), at(19, 1)), coat(at(18, 23)), coat(at(18, 23, 5))], open = { ...C.fresh(), night: { started: at(18, 20) }, items: l }, shut = C.closeNight(open, at(19, 4)); const see = (st, now) => N.nights(st, now).map(n => [n.day, n.coats, n.left, n.over]);
  assert.deepEqual(see(open, at(19, 4)), [['2026-12-18', 3, 0, false]]); assert.deepEqual(see(shut, at(19, 4, 1)), [['2026-12-18', 3, 2, true]]); assert.equal(N.overview(N.nights(shut, at(19, 4, 1))).left, 2); assert.deepEqual(see(shut, at(19, 12)), [['2026-12-18', 3, 2, true]], 'and the same at noon');
});
test('nights: a coat that carried over counts once, a forgotten closing does not join two evenings, and tonight waits', () => {
  const kept = coat(at(18, 23), at(19, 20)), st = { ...C.fresh(), night: { started: at(20, 5) }, items: [coat(at(20, 22))], past: [closed(at(19, 4), at(20, 5), [kept, coat(at(19, 22), at(20, 1))]), closed(at(11, 4), at(19, 4), [coat(at(12, 22), at(12, 23)), coat(at(18, 22), at(19, 1))], 1)] };
  const l = N.nights(st, at(20, 23)); assert.deepEqual(l.map(n => [n.day, n.coats, n.left, n.over]), [['2026-12-20', 1, 0, false], ['2026-12-19', 1, 0, true], ['2026-12-18', 2, 1, true], ['2026-12-12', 1, 0, true]]);
  const o = N.overview(l); assert.deepEqual([o.nights, o.coats, o.left, o.paid, o.first, o.last, o.best.day], [3, 4, 1, 12, '2026-12-12', '2026-12-19', '2026-12-18']); assert.equal(o.each, 4 / 3); assert.deepEqual(o.days.map(d => [d.d, d.nights, d.coats]), [[5, 1, 2], [6, 2, 1]]); assert.deepEqual(o.columns, [22, 23]); assert.deepEqual(o.days[1].hours, { 22: 1 }); assert.equal(o.top, 22);
  const shut = C.closeNight({ ...st, items: [coat(at(20, 22), at(20, 23))] }, at(21, 3)); assert.equal(N.nights(shut, at(21, 3))[0].over, true); assert.equal(N.overview([]), null); assert.equal(N.overview(N.nights(C.fresh())), null);
});
test('a night with totals only is listed, and makes up no hours', () => {
  const st = { ...C.fresh(), past: [{ from: at(4, 21), to: at(5, 4), total: 40, returned: 38, left: 2, paid: 114, items: [] }] }, l = N.nights(st, at(20, 12)), o = N.overview(l); assert.deepEqual(l.map(n => [n.day, n.coats, n.bare]), [['2026-12-04', 40, true]]); assert.deepEqual([o.nights, o.full, o.each, o.stay, o.top], [1, 0, 40, null, null]); assert.deepEqual([o.days, o.columns], [[], []]);
});
test('closing: after 60 nights the oldest lists turn into summaries that say the same', () => {
  let st = C.fresh(); const day = n => +new Date(2026, 0, 1 + n, 22); for (let n = 0; n < 70; n++) { st = { ...st, items: [...st.items, coat(day(n), day(n) + 36e5), coat(day(n) + 6e5, n % 7 ? day(n) + 72e5 : null)] }; if (n % 7 === 1) st = { ...st, items: st.items.map(i => (i.status === 'active' ? { ...i, status: 'collected', out: day(n) } : i)) }; st = C.closeNight(st, day(n) + 5 * 36e5); }
  assert.equal(st.past.length, 70); assert.equal(st.past.filter(p => p.items.length).length, 60); assert.ok(st.past.slice(60).every(p => p.sums && !p.items.length)); const l = N.nights(st, day(80)), o = N.overview(l); assert.equal(l.length, 70); assert.equal(o.coats, 140); assert.equal(o.paid, 420); assert.equal(o.left, 10); assert.deepEqual(l.at(-1).hours, { 22: 2 }); assert.deepEqual(C.readBackup(JSON.stringify(st)).past, st.past);
  assert.ok(!JSON.stringify(st.past.slice(60).map(p => p.sums)).match(/phone|name|note/));
});
test('a damaged list does not stop the page', () => { const st = { ...C.fresh(), past: [{ from: 1, to: 2, total: 0, items: 'x' }, { from: at(4, 21), to: at(5, 4), total: 1, left: 0, returned: 1, paid: 3, items: [null, { id: 'a', status: 'collected', in: 'soon' }, coat(at(4, 22), at(4, 23))] }] }; assert.deepEqual(N.nights(st, at(20, 12)).map(n => n.coats), [1]); });
test('the practice night has eight nights behind it, on two weekdays', () => {
  for (const now of [at(18, 23, 30), at(19, 0, 30), at(18, 10)]) { const s = sampleNight(now, 'en'), l = N.nights(s, now), o = N.overview(l); assert.equal(o.nights, 8); assert.equal(o.days.length, 2); assert.ok(o.each > 40 && o.each < 60); assert.ok(o.days.every(d => d.nights === 4)); assert.ok(l.filter(n => n.over).every(n => n.peak <= s.settings.hangers)); assert.equal(o.left, 8); }
});
