import test from 'node:test'; import assert from 'node:assert/strict';
import * as C from '../getmycoat/store.js'; import * as D from '../getmycoat/pair.js'; import * as N from '../getmycoat/practice.js'; import { ticketText } from '../getmycoat/guest.js';
const add = (st, o, at) => { const r = C.checkIn(st, o, at); assert.ok(r.ok, r.error); return r; }, hang = l => l.map(i => i.hanger), three = () => { const a = add(C.fresh(), { hanger: 12, phone: '+12025550143', name: 'Test' }, 1000), b = add(a.state, { hanger: 40, party: C.partyOf(a.item), pieces: 2 }, 2000), c = add(b.state, { hanger: 7, party: C.partyOf(b.item) }, 3000), d = add(c.state, { hanger: 13 }, 4000); return { st: d.state, a: a.item, b: b.item, c: c.item, d: d.item }; };

test('one ticket: several coats belong together, whichever of them is scanned', () => {
  const { st, a, b, c, d } = three(); for (const i of [a, b, c]) assert.deepEqual(hang(C.together(st, i)), [12, 40, 7]); assert.deepEqual(hang(C.together(st, d)), [13]); assert.equal('party' in a, false, 'the first coat is not touched, so a ticket that was sent already stays good');
  const t = C.ticketOf(st, c); assert.deepEqual([t.id, t.hanger, t.also, t.pieces], [a.id, 12, [40, 7], 4]); assert.equal(C.ticketOf(st, d), st.items[3]);
  const l = C.ticketLink('https://x.example/', t, st), body = Buffer.from(l.split('#t=')[1], 'base64url').toString(), x = C.readLink(l); assert.doesNotMatch(body, /5550143|Test/); assert.deepEqual([x.id, x.hanger, x.also, x.pieces], [a.id, 12, [40, 7], 4]); assert.equal('also' in C.readLink(C.ticketLink('https://x.example/', C.ticketOf(st, d), st)), false);
  assert.match(ticketText({ ...t, hanger: '12, 40, 7' }, st, 'x', 'en'), /: 12, 40, 7\n/);
});
test('one ticket: all go at once, and one that left already is not given back again', () => {
  const { st, a, b, c } = three(), one = C.giveBack(st, b.id, 5000).state, r = C.giveAll(one, [a.id, b.id, c.id], 6000); assert.ok(r.ok); assert.deepEqual(hang(r.items), [12, 7]); assert.deepEqual(hang(C.active(r.state)), [13]); assert.equal(r.state.items.find(i => i.id === b.id).out, 5000); assert.equal(C.giveAll(r.state, [a.id], 7000).error, 'alreadyOut'); assert.equal(st.items[0].status, 'active', 'the old state is not touched');
  const p = C.payAll(st, [a.id, b.id, c.id], true); assert.equal(C.stats(p.state).paid, 9); assert.equal(C.payAll(p.state, [a.id], true).ok, false); const gone = C.cancel(st, a.id).state; assert.deepEqual(hang(C.together(gone, c)), [40, 7], 'a cancelled coat leaves the ticket'); assert.equal(C.ticketOf(gone, c).hanger, 40);
});
test('fetch list: in the order they hang, with the longest wait marked, and empty once they are out', () => {
  const { st, a, b, c, d } = three(); let s = C.want(st, [d.id], 5000).state; s = C.want(s, [a.id, b.id, c.id, d.id], 6000).state; assert.deepEqual(C.wanted(s).map(i => [i.hanger, i.first]), [[7, false], [12, false], [13, true], [40, false]]); assert.ok(C.wanted(C.want(st, [a.id, d.id], 1).state).every(i => !i.first), 'no first among equals'); assert.equal(C.want(s, [d.id], 7000).ok, false, 'a second scan of the same ticket changes nothing');
  s = C.giveBack(s, c.id, 8000).state; s = C.unwant(s, [b.id]).state; assert.deepEqual(hang(C.wanted(s)), [12, 13]); assert.equal('want' in s.items.find(i => i.id === c.id), false); s = C.undo(s, c.id).state; assert.deepEqual(hang(C.wanted(s)), [12, 13], 'a coat that comes back is not asked for');
  const shut = C.closeNight(s, 9000); assert.deepEqual(hang(C.wanted(shut)), []); assert.equal(shut.items.length, 4); assert.deepEqual(C.wanted(C.fresh()), []); assert.equal(C.wanted(C.readBackup(JSON.stringify(s))).length, 2);
});
test('fetch list: what is scanned at the door shows at the rail, and nonsense from outside does not', () => {
  const { st, a, c } = three(), left = { ...D.stamp(C.fresh(), st, 4000), pair: { id: 'p', me: 0 } }, right = D.greet(C.fresh(), JSON.parse(JSON.stringify(D.hello(left, 'p'))), 'p', 1).state; assert.deepEqual(hang(C.together(right, right.items[2])), [12, 40, 7]);
  const next = D.stamp(left, C.want(left, [a.id, c.id], 5000).state, 5000), there = D.news(left, next).reduce((s, m) => D.hear(s, JSON.parse(JSON.stringify(m))), right); assert.deepEqual(hang(C.wanted(there)), [7, 12]); assert.doesNotMatch(JSON.stringify(D.news(left, next)), /5550143|Test/);
  const done = D.stamp(there, C.giveAll(there, [a.id, c.id], 6000).state, 6000), home = D.news(there, done).reduce((s, m) => D.hear(s, JSON.parse(JSON.stringify(m))), next); assert.deepEqual(C.wanted(home), []); assert.equal(home.items[0].name, 'Test');
  const odd = D.merge(right, [{ ...D.outward(right.items[0]), u: 9e6, want: 'now', party: '<b>' }]).items[0]; assert.equal('want' in odd || 'party' in odd, false);
});
test('practice night: two tickets hold several coats, and a rush sends different guests', () => {
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, s = N.sampleNight(Date.now(), 'en', rnd), size = new Map(); for (const i of C.active(s)) size.set(C.partyOf(i), (size.get(C.partyOf(i)) || 0) + 1); assert.deepEqual([...size.values()].filter(n => n > 1).sort(), [2, 3]);
  const ids = N.rush(s, 4, rnd), l = s.items.filter(i => ids.includes(i.id)); assert.equal(new Set(l.map(C.partyOf)).size, 4); for (const i of l) assert.ok(C.together(s, i).filter(x => x.status === 'active').every(x => ids.includes(x.id)), 'nobody leaves without the coats of the friends'); assert.equal(N.rush(C.want(s, C.active(s).map(i => i.id)).state).length, 0);
});
test('a guest who goes out and comes back keeps the ticket: the coat hangs again and nothing is paid twice', () => {
  const s0 = C.fresh(), into = (st, o, t) => C.checkIn(st, o, t); let a = into(s0, { hanger: 1, paid: true }, 1000), st = a.state; const b = into(st, { hanger: 2, party: a.item.id }, 1100); st = C.giveAll(b.state, [a.item.id, b.item.id], 5000).state;
  const both = C.hangAgain(st, [a.item.id, b.item.id]); assert.deepEqual(both.items.map(i => [i.hanger, i.status, i.out, i.in, i.paid, i.was]), [[1, 'active', null, 1000, true, undefined], [2, 'active', null, 1100, false, undefined]]); assert.ok(both.items.every(i => !('bare' in i)));
  const full = C.stats(both.state, 6000), was = C.stats(b.state, 6000); assert.deepEqual([full.total, full.paid, full.inside], [was.total, was.paid, was.inside]);
  const taken = into(st, { hanger: 1 }, 5500).state, other = C.hangAgain(taken, [a.item.id, b.item.id]); assert.deepEqual(other.items.map(i => [i.hanger, i.was]), [[3, 1], [2, undefined]], 'its own hanger is taken, and the ticket still says 1');
  const later = C.hangAgain(into(C.giveBack(other.state, a.item.id, 7000).state, { hanger: 3 }, 7100).state, [a.item.id]); assert.deepEqual([later.item.hanger, later.item.was], [4, 1], 'the second time too');
  assert.equal(C.opened(later.state, { id: a.item.id }).coats.length, 2, 'the same ticket opens them');
  const small = { ...taken, settings: { ...taken.settings, hangers: 1 } }; assert.equal(C.hangAgain(small, [a.item.id]).error, 'full'); assert.equal(C.hangAgain(taken, [taken.items.at(-1).id]).ok, false, 'what hangs already is left alone'); assert.equal(C.hangAgain(C.cancel(taken, taken.items.at(-1).id).state, [taken.items.at(-1).id]).ok, false);
});
