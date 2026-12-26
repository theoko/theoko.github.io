import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../getmycoat/store.js';
import * as D from '../getmycoat/pair.js';

// Two devices play a whole night with a Wi-Fi that comes and goes. What really happened to every coat is written down apart, and at the end both devices have to say the same as that.
const random = s => () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const copy = m => JSON.parse(JSON.stringify(m)), EVENING = Date.UTC(2026, 0, 10, 20), PRICE = 3;

class Desk {
  constructor(me, skew) { this.me = me; this.skew = skew; this.st = { ...C.fresh(), night: { started: EVENING - 6e4 }, settings: { ...C.DEFAULTS, price: PRICE, cards: true } }; }
  /** The same as in app.js: a change gets its time, is kept, and goes to the other device. */
  commit(r, now, say) { if (!r.ok) return false; const old = this.st; this.st = D.stamp(old, r.state, now); for (const m of D.news(old, this.st)) say(m); return true; }
  hear(m, say) { if (m.t !== 'hello') { this.st = D.hear(this.st, m); return; } const r = D.greet(this.st, m, 'pair-1', this.me); this.st = r.state; if (r.late) say(r.late); if (r.reply) say(r.reply === 'hello' ? D.hello(this.st, 'pair-1') : D.coats(this.st)); }
  /** Every coat that this device knows, also those of closed nights. The later place counts. */
  all() { return new Map([...this.st.past.flatMap(p => p.items), ...this.st.items].map(i => [i.id, i])); }
}

function play(seed, { closing = true, skew = 0, moves = 60 } = {}) {
  const r = random(seed), pick = l => l[Math.floor(r() * l.length)], desks = [new Desk(0, 0), new Desk(1, Math.round((r() - 0.5) * skew))], wire = [[], []], truth = new Map(); let t = EVENING, up = false;
  const now = d => t + d.skew, say = d => m => { if (up) wire[1 - d.me].push([t + 20 + Math.floor(r() * 200), copy(m)]); };
  /** Delivers what has arrived until a moment, in the order in which it was sent. */
  const wait = until => { for (;;) { const [d] = desks.filter(x => wire[x.me].length).sort((a, b) => wire[a.me][0][0] - wire[b.me][0][0]); if (!d || wire[d.me][0][0] > until) break; const [at, m] = wire[d.me].shift(); t = Math.max(t, at); d.hear(m, say(d)); } t = Math.max(t, until); };
  const wifi = on => { up = on; if (on) for (const d of desks) say(d)(D.hello(d.st, 'pair-1')); else for (const w of wire) w.length = 0; };
  wifi(true); wait(t + 5000);
  for (let n = 0; n < moves; n++) {
    wait(t + 1 + Math.floor(r() * (r() < 0.3 ? 100 : 60000))); const d = pick(desks), { st } = d, x = r(), inside = C.active(st), there = inside.filter(i => truth.get(i.id).here), one = pick(inside), at = now(d), go = res => d.commit(res, at, say(d));
    if (x < 0.08) wifi(!up);
    else if (x < 0.11) { if (closing) go({ ok: true, state: C.closeNight(st, at) }); }
    else if (x < 0.45) { const res = C.checkIn(st, { hanger: C.nextHanger(st), paid: r() < 0.4, how: r() < 0.5 ? 'card' : '' }, at); if (go(res)) truth.set(res.item.id, { here: true, paid: res.item.paid }); }
    else if (x < 0.62) { const i = pick(there); if (i && go(r() < 0.5 ? C.giveBack(st, i.id, at) : C.giveAll(st, [i.id], at))) truth.get(i.id).here = false; }
    else if (x < 0.7) { if (one && go(C.payAll(st, [one.id], true, at, r() < 0.5 ? 'card' : ''))) truth.get(one.id).paid = true; }
    else if (x < 0.78) { if (one) go(C.want(st, [one.id], at)); }
    else if (x < 0.86) { if (one) go(C.shown(st, [one.id])); }
    else if (x < 0.93) { if (one) go(C.move(st, one.id, 100 + Math.floor(r() * 100))); }
    else { const i = pick(st.items.filter(y => y.status === 'collected')); if (i && go(r() < 0.5 ? C.undo(st, i.id) : C.hangAgain(st, [i.id]))) truth.get(i.id).here = true; }
  }
  wait(t + 10000); wifi(false); wait(t + 1000); wifi(true); wait(t + 20000); return { desks, truth, now };
}
const plain = d => [...d.all().values()].map(i => { const { far, u, at, ...o } = D.outward(i); return o; }).sort((a, b) => (a.id < b.id ? -1 : 1));
/** With clocks far apart nobody can know which of two moves came first when both happen before the devices talk, so there `exact` is false: still nothing is lost, and both devices agree. */
function check({ desks, truth, now }, seed, exact = true) {
  const say = `night ${seed}`, coats = [...truth.values()], [a, b] = desks; assert.deepEqual(plain(a), plain(b), `${say}: both lists say the same`); assert.equal(a.st.night.started, b.st.night.started, say);
  for (const d of desks) {
    const all = d.all(); assert.equal(all.size, truth.size, `${say}: no coat is lost`); assert.equal(d.st.items.length + d.st.past.reduce((n, p) => n + p.items.length, 0), truth.size, `${say}: none is there twice`);
    for (const [id, was] of truth) { const i = all.get(id); assert.equal(i.paid, was.paid, `${say}: a payment stays`); if (i.status === 'active') assert.ok(d.st.items.includes(i), say); if (exact) assert.equal(i.status === 'active', was.here, `${say}: a coat is inside only when it is`); }
    if (!exact) continue; const s = C.stats(d.st, now(d)), sum = k => d.st.past.reduce((n, p) => n + p[k], 0) + s[k];
    assert.deepEqual([sum('total'), sum('returned'), Math.round(sum('paid') * 100) / 100, s.inside], [coats.length, coats.filter(w => !w.here).length, coats.filter(w => w.paid).length * PRICE, coats.filter(w => w.here).length], `${say}: the numbers of all nights together`);
  }
}
test('two devices: 400 nights with a Wi-Fi that comes and goes, and nights closed on either one', () => { for (let s = 1; s <= 400; s++) check(play(s), s); });
test('two devices: clocks that are up to two minutes apart lose nothing either', () => { for (let s = 1; s <= 300; s++) check(play(s, { skew: 240000 }), s, false); });

const start = () => ({ ...C.fresh(), night: { started: 1000 }, settings: { ...C.DEFAULTS, cards: true } }), take = (st, o, at) => D.stamp(st, C.checkIn(st, o, at).state, at), now = (st, r, at) => { assert.ok(r.ok, r.error); return D.stamp(st, r.state, at); };
/** The two meet again after a while apart. */
function meet(a, b) { const d = [new Desk(0, 0), new Desk(1, 0)], q = [[1, D.hello(a, 'pair-1')], [0, D.hello(b, 'pair-1')]]; d[0].st = a; d[1].st = b; let n = 0; while (q.length) { assert.ok(++n < 20, 'they never stop talking'); const [to, m] = q.shift(); d[to].hear(copy(m), x => q.push([1 - to, x])); } return d.map(x => x.st); }
const says = st => st.items.map(i => `${i.hanger} ${i.status}${i.paid ? ' paid' : ''}`);

test('two devices: the money taken here and the coat given back there both count', () => {
  const [a, b] = meet(take(start(), { hanger: 1 }, 2000), start()), { id } = a.items[0], [x, y] = meet(now(a, C.giveBack(a, id, 3000), 3000), now(b, C.payAll(b, [id], true, 3500, 'card'), 3500));
  assert.deepEqual([says(x), says(y)], [['1 collected paid'], ['1 collected paid']]); assert.deepEqual([x.items[0].out, x.items[0].paidAt, x.items[0].how], [3000, 3500, 'card']); assert.deepEqual([C.stats(x, 4000).card, C.stats(y, 4000).card], [3, 3]);
});
test('two devices: a ticket shown here does not hang a coat up again that left there', () => {
  const [a, b] = meet(take(start(), { hanger: 1 }, 2000), start()), { id } = a.items[0], [x, y] = meet(now(a, C.giveBack(a, id, 3000), 3000), now(b, C.move(now(b, C.shown(b, [id]), 3400), id, 8), 3500));
  assert.deepEqual([says(x), says(y)], [['8 collected'], ['8 collected']]); assert.deepEqual([x.items[0].shown, y.items[0].shown, x.items[0].was], [true, true, 1]);
});
test('two devices: a coat that left in a night closed there is not inside here', () => {
  const [a, b] = meet(take(take(start(), { hanger: 1 }, 2000), { hanger: 2 }, 2100), start()), { id } = a.items[0]; let x = now(a, C.giveBack(a, id, 3000), 3000); x = D.stamp(x, C.closeNight(x, 4000), 4000); let y; [x, y] = meet(x, b);
  assert.deepEqual([says(x), says(y)], [['2 active'], ['2 active']]); for (const s of [x, y]) assert.deepEqual([s.past.length, s.past[0].total, s.past[0].returned, s.past[0].left, s.past[0].items.map(i => i.hanger)], [1, 2, 1, 1, [1]]);
  assert.deepEqual(D.greet(y, D.hello(x, 'pair-1'), 'pair-1', 1).late, undefined, 'and once told, it is not told again');
});
test('two devices: a coat that came and left here while the night was closed there is in the numbers of both', () => {
  const [a, b] = meet(take(start(), { hanger: 1, paid: true }, 2000), start()); let y = take(b, { hanger: 2, paid: true }, 2500); y = now(y, C.giveBack(y, y.items[1].id, 3000), 3000); const [x, z] = meet(D.stamp(a, C.closeNight(a, 4000), 4000), y);
  for (const s of [x, z]) { assert.deepEqual(says(s), ['1 active paid']); assert.deepEqual([s.past[0].total, s.past[0].returned, s.past[0].left, s.past[0].paid], [2, 1, 1, 6]); }
});
test('a night that is closed as of an earlier moment holds only what had happened by then', () => {
  let s = take(take(start(), { hanger: 1 }, 2000), { hanger: 2 }, 2100); s = now(s, C.payAll(s, [s.items[0].id], true, 5000), 5000); s = now(s, C.giveBack(s, s.items[0].id, 5100), 5100); s = C.closeNight(s, 3000);
  assert.deepEqual([s.past[0].total, s.past[0].returned, s.past[0].left, s.past[0].paid, s.past[0].items], [2, 0, 2, 0, []]); const t = C.stats(s, 6000); assert.deepEqual([t.total, t.returned, t.paid, t.inside], [0, 1, 3, 1]);
  s = C.closeNight(s, 7000); assert.deepEqual([s.past[0].total, s.past[0].returned, s.past[0].paid, s.past[1].paid], [0, 1, 3, 0]);
});
test('a device with an older version still gets on: the later copy of the coat counts', () => {
  const [a, b] = meet(take(start(), { hanger: 1 }, 2000), start()), old = i => { const { at, ...o } = D.outward(i); return o; }, back = now(b, C.giveBack(b, b.items[0].id, 3000), 3000); assert.equal(D.merge(a, back.items.map(old)).items[0].status, 'collected');
  const paid = now(a, C.payAll(a, [a.items[0].id], true, 3500), 3500); assert.equal(D.merge(paid, [{ ...old(back.items[0]), u: 3000 }]).items[0].paid, true); const bad = { ...D.outward(paid.items[0]), at: [1, 'x', 3, 4, 5] }; assert.equal(D.merge(a, [bad]).items[0].paid, true, 'times that cannot be are not believed');
});
