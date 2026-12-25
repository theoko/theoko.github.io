import test from 'node:test'; import assert from 'node:assert/strict';
import { BASKETS, GIANTS, against, around, baskets, carry, copies, due, families, fell, follow, openPast, periodOf, student, unitOf, verdict } from '../stock-trends/funds-past.js'; import { Quarter, whole } from '../stock-trends/funds.js'; import { Prices, parts } from '../stock-trends/backtest.js'; import { Moves } from '../stock-trends/puts.js';
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} is not ${b}`);
/** A made-up quarter: who owns how much of what, in dollars at $10 a share. */
function quarter(own, { unit = 1, names = {} } = {}) {
  const ids = Object.keys(own), list = { of: new Map(ids.map((m, i) => ['a' + m, i])), managers: ids.map(id => ({ id, name: names[id] || 'Sample Manager ' + id })) }, q = new Quarter(list, x => x, unit);
  for (const m of ids) for (const [k, v] of Object.entries(own[m])) q.add({ ACCESSION_NUMBER: 'a' + m, NAMEOFISSUER: k.startsWith('F') ? 'SAMPLE INDEX FUND' : 'SAMPLE ' + k, TITLEOFCLASS: 'COM', CUSIP: k, VALUE: String(v / unit), SSHPRNAMT: String(v / 10), SSHPRNAMTTYPE: 'SH', PUTCALL: '' }); return q.done();
}
const key = k => k.padStart(9, '0'), M = 1e6, five = { A: 90 * M, B: 80 * M, C: 70 * M, D: 60 * M, E: 50 * M };

test('the day the reports are due, and the first close after it', () => {
  const days = ['2026-08-12', '2026-08-13', '2026-08-14', '2026-08-17', '2026-08-18']; assert.deepEqual(due('2026-06-30', days), { day: '2026-08-14', buy: 3 });
  assert.deepEqual(due('2026-06-30', ['2026-08-13', '2026-08-17', '2026-08-18']), { day: '2026-08-17', buy: 2 }); // a holiday in between
  assert.equal(due('2026-09-30', days), null); assert.equal(due('2026-03-31', days), null); assert.equal(due('2026-06-30', days.slice(0, 3)), null); assert.equal(unitOf('2021-09-30'), 1000); assert.equal(unitOf('2022-12-31'), 1); assert.equal(unitOf('2026-06-30'), 1);
});
test('baskets count stock pickers, not index funds, small accounts or funds of funds', () => {
  const many = Object.fromEntries(Array.from({ length: 70 }, (_, i) => ['Z' + i, 9 * M])), before = quarter({ 1: { ...five, X: 5 * M }, 2: { ...five, X: 5 * M }, 3: { ...five, X: 5 * M }, 4: { ...five }, 5: many, 6: five }), after = quarter({ 1: { ...five, Y: 9 * M, F1: 99 * M }, 2: { ...five, Y: 9 * M, F1: 99 * M }, 3: { ...five, Y: 9 * M, F1: 99 * M }, 4: { ...five, Z1: 9 * M }, 5: { ...many, Y: 9 * M }, 6: { A: M, B: M, C: M, D: M, E: M } }), b = baskets(before, after);
  assert.equal(b.pickers, 4); assert.deepEqual(b.held.map(x => x[0]), ['A', 'B', 'C', 'D', 'E', 'Y'].map(key)); assert.deepEqual(b.held[5], [key('Y'), 3]); assert.deepEqual(b.best.map(x => x[1]), [4, 4, 4, 4, 4]);
  // Nobody reported Y a quarter earlier. It may be an old share under a new number, so it does not count as bought.
  assert.deepEqual(b.bought, []); const known = quarter({ 1: { ...five, X: 5 * M }, 2: { ...five, X: 5 * M }, 3: { ...five, X: 5 * M }, 4: five, 5: { ...many, Y: M } }), sell = quarter({ 1: { ...five, Y: 9 * M }, 2: { ...five, Y: 9 * M }, 3: { ...five, Y: 9 * M }, 4: five, 5: { ...many, X: M, Y: M } }), c = baskets(known, sell);
  assert.deepEqual(c.bought, [[key('Y'), 3]]); assert.deepEqual(c.sold, [[key('X'), 3]]); assert.equal(baskets(null, sell).bought, undefined); assert.equal(baskets(null, sell, { size: 2 }).held.length, 2); assert.deepEqual(Object.keys(BASKETS).sort(), Object.keys(baskets(known, sell)).filter(k => k !== 'pickers' && k !== GIANTS).sort());
});
test('values in thousands of dollars lead to the same baskets', () => { const a = quarter({ 1: five, 2: five, 3: five }), b = quarter({ 1: five, 2: five, 3: five }, { unit: 1000 }); assert.deepEqual(baskets(null, a), baskets(null, b)); near(b.shares.get(key('A')).price, 10); });
test('a known fund is copied by weight, without its index funds', () => {
  const c = copies(quarter({ 1: { A: 60 * M, B: 30 * M, C: 10 * M, F1: 500 * M }, 2: five }, { names: { 1: 'BERKSHIRE HATHAWAY INC' } })); assert.deepEqual(Object.keys(c), ['Berkshire Hathaway']); assert.deepEqual(c['Berkshire Hathaway'].map(x => [x[0], Math.round(x[1] * 100)]), [[key('A'), 60], [key('B'), 30], [key('C'), 10]]);
  assert.equal(copies(quarter({ 1: { ...five, G: 20 * M } }, { names: { 1: 'Berkshire Hathaway Inc' } }), { size: 3 })['Berkshire Hathaway'].length, 3); assert.deepEqual(copies(quarter({ 1: { A: M, B: M } }, { names: { 1: 'Berkshire Hathaway Inc' } })), {});
});
test('the account buys, holds, changes and pays for what it changes', () => {
  const P = { a: [10, 10, 11, 12, 12, 12], b: [20, 20, 20, 20, 20, 25], c: [0, 0, 0, 5, 5, 5] }, f = follow([{ i: 1, l: [['a', 1], ['b', 1]] }, { i: 3, l: [['b', 1]] }], k => P[k], 6, { cost: 0 });
  assert.equal(f.from, 1); assert.deepEqual(f.value.map(x => Math.round(x * 1e4) / 1e4), [1, 1.05, 1.1, 1.1, 1.375]); assert.deepEqual(f.quarters.map(q => [q.i, q.to, q.n]), [[1, 3, 2], [3, 5, 1]]); near(f.quarters[1].turn, 12 / 22);
  const paid = follow([{ i: 1, l: [['a', 1]] }, { i: 3, l: [['a', 1]] }], k => P[k], 6, { cost: 0.01 }); near(paid.value.at(-1), 1.2 * 0.995); // the first purchase costs half a round trip, and nothing changes after it
  const late = follow([{ i: 1, l: [['c', 1], ['x', 1]] }], k => P[k], 6, { cost: 0 }); assert.equal(late.missing, 1); assert.equal(late.asked, 2); assert.deepEqual(late.value, [1, 1, 1, 1, 1]); assert.equal(follow([], () => null, 6), null);
  assert.deepEqual(follow([{ i: 1, l: [['x', 1]] }], () => null, 4).value, [1, 1, 1]); // nothing to buy, the money waits
});
test('a share that stops trading keeps its last price, a gap is bridged', () => { const f = follow([{ i: 0, l: [['a', 1]] }], () => [10, 0, 12, 0, 0], 5, { cost: 0 }); assert.deepEqual(f.value, [1, 1, 1.2, 1.2, 1.2]); });
test('next to an index: no verdict without enough quarters, none from noise, one from a steady lead', () => {
  const run = (g, n) => { const q = 60, days = q * n + 1, idx = Array.from({ length: days }, (_, i) => 100 * 1.0002 ** i), v = [1], quarters = []; for (let k = 0; k < n; k++) { const s = v.at(-1), r = 1.0002 ** q * (1 + g(k)) - 1; for (let d = 1; d <= q; d++) v.push(s * (1 + r * d / q)); quarters.push({ i: k * q, to: (k + 1) * q, r }); } return against({ from: 0, value: v, quarters }, idx); };
  const a = run(() => 0.02, 20), b = run(k => [0.05, 0.03, -0.06, 0.02, -0.04][k % 5], 20), c = run(() => 0.02, 6), d = run(k => -0.02 - k % 3 / 100, 20); assert.equal(verdict(a), 'better'); assert.equal(a.won, 20); near(a.market, 1.0002 ** 1200, 1e-6); assert.equal(verdict(b), 'same'); assert.equal(verdict(c), 'early'); assert.equal(verdict(d), 'worse'); near(a.year, a.value ** (252 / 1200) - 1);
  assert.equal(against({ from: 0, value: [1, 1.1], quarters: [{ i: 0, to: 1, r: 0.1 }] }, [1, 1]).quarters, 0); // a quarter that has just begun does not count
});
test('an old and a new number are one company, a symbol that passed to somebody else is not', () => {
  const f = families(new Map([['30231G102', { t: 'SMPLXXXX', name: 'SAMPLE OIL CORP COM', last: '20260704' }], ['111111111', { t: 'SMPL', name: 'SAMPLE OIL CORPORATION', last: '20261101' }], ['222222222', { t: 'SMPL', name: 'UNRELATED INC', last: '20230105' }], ['333333333', { t: 'XXXX', name: 'FOUR LETTERS', last: '20261101' }], ['444444101', { t: 'ABCZZZZ', name: 'OLD NAME', last: '20250101' }], ['444444200', { t: 'ABC', name: 'NEW NAME', last: '20261101' }]]));
  assert.equal(f.of.get('30231G102'), '111111111'); assert.deepEqual(f.all.get('111111111'), ['30231G102', '111111111']); assert.equal(f.of.get('222222222'), '222222222'); assert.equal(f.of.get('333333333'), '333333333'); assert.equal(f.of.get('444444101'), '444444200');
});
test('what no longer trades is passed over for the next on the list', () => { const P = { a: [10, 11, 12], c: [10, 10, 20] }, f = follow([{ i: 0, l: [['a', 1], ['gone', 1], ['c', 1], ['d', 1]] }], k => P[k], 3, { cost: 0, size: 2 }); assert.deepEqual(f.bought, [['a', 'c']]); assert.deepEqual([f.asked, f.missing], [3, 1]); near(f.value.at(-1), 1.6); });
test('prices can be asked for by number as well as by symbol', () => { const p = new Prices(new Set(['037833100'])); p.add('SETTLEMENT DATE|CUSIP|SYMBOL|QUANTITY (FAILS)|DESCRIPTION|PRICE\n20260803|037833100|SMPL|5|SAMPLE CO|10.00\n20260804|037833100|SMPL|5|SAMPLE CO|11.00\n20260804|999999999|OTHR|5|OTHER CO|3.00\n20260805|037833100|SMPL|5|SAMPLE CO|12.00\n'); p.done(); assert.deepEqual([...p.shares.keys()], ['037833100']); assert.deepEqual([...p.path(p.shares.get('037833100'))], [11, 12]); });
test('the giants are counted over every manager, not only over stock pickers', () => { const many = Object.fromEntries([['Z0', 900 * M], ...Array.from({ length: 70 }, (_, i) => ['Z' + (i + 1), M])]), b = baskets(null, quarter({ 1: { ...five, F1: 5000 * M }, 2: many })); assert.deepEqual(b[GIANTS].slice(0, 2), [[key('Z0'), 1], [key('A'), 0]]); assert.equal(b.held.length, 0); });
test('a late report repeats the list before it, a silent or closed fund is left out', () => {
  assert.deepEqual(carry([undefined, 'a', undefined, 'b', 'c']), { start: 1, lists: ['a', 'a', 'b', 'c'], late: 1 }); assert.deepEqual(carry(['a', 'b', 'c', 'd', undefined]).lists.at(-1), 'd'); assert.equal(carry(['a', 'b', 'c', 'd', undefined, undefined]), null); assert.equal(carry([undefined, undefined, 'a', 'b']), null); assert.equal(carry([]), null); assert.equal(carry(['a', undefined, undefined, 'b', undefined, undefined, 'c', 'd']), null);
});
test('the range is the one of Student’s t, and grows with the number of accounts side by side', () => {
  near(student(0.025, 18), 2.10092, 1e-4); near(student(0.025, 7), 2.36462, 1e-4); near(student(0.005, 10), 3.16927, 1e-4); // printed tables
  const q = Array.from({ length: 19 }, (_, k) => ({ i: k * 60, to: k * 60 + 60, r: [0.01, 0.03, 0.02, -0.01, 0.05][k % 5] })), f = { from: 0, value: Array(1141).fill(1), quarters: q }, flat = Array(1141).fill(100), one = against(f, flat), many = against(f, flat, { looks: 30 }), g = q.map(x => x.r), m = g.reduce((a, b) => a + b) / 19, sd = Math.sqrt(g.reduce((s, x) => s + (x - m) ** 2, 0) / 18);
  near(one.range[1] - one.gap, 2.10092 * sd / Math.sqrt(19), 1e-6); assert.ok(many.range[0] < one.range[0] && many.range[1] > one.range[1]); assert.equal(verdict(one), 'better');
});
test('the saved file opens as accounts, and each purchase knows its quarter', () => {
  const days = Array.from({ length: 40 }, (_, i) => new Date(Date.UTC(2026, 7, 10) + i * 864e5).toISOString().slice(0, 10)), at = due('2026-06-30', days), n = 40 - at.buy, value = Array.from({ length: n }, (_, i) => 1 + i / 100), d = openPast({ days, index: { SPY: days.map(() => 5) }, baskets: { held: { from: at.buy, value, quarters: [[at.buy, 39, 0.3, 20, 0.5]], bought: [['x']] }, [GIANTS]: { from: at.buy, value, quarters: [], bought: [] } }, funds: { Sample: { from: at.buy, week: value.filter((_, i) => i % 5 === 0 || i === n - 1), quarters: [[at.buy, 39, 0.3, 10, 0.5]] } }, picks: { '2026-06-30': {}, '2026-09-30': {} } });
  assert.equal(periodOf(d, at.buy), '2026-06-30'); assert.equal(periodOf(d, 0), null); assert.deepEqual(d.baskets.held.quarters[0], { i: at.buy, to: 39, r: 0.3, n: 20, turn: 0.5 }); assert.equal(d.funds[0].label, 'Sample'); assert.equal(d.funds[0].value.length, n); assert.equal(d.funds[0].value.at(-1), value.at(-1)); assert.equal(d.funds[0].value[5], value[5]); assert.equal(d.index.BIG.length, 40); assert.equal(d.index.BIG[at.buy - 1], 1); assert.equal(d.index.BIG.at(-1), value.at(-1));
});
test('a fall by half is a split when the managers hold twice as many shares after it, and a real fall when they hold as many as before', () => {
  assert.deepEqual([parts(100, 50.9), parts(100, 33), parts(100, 70), parts(30, 15), parts(100, 101)], [2, 3, 0, 0, 0]);
  const hold = (n, x) => quarter(Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, { S: x(i) * M, C: 50 * M }]))), was = hold(12, i => 10 + i);
  assert.equal(whole(was, hold(12, i => 10 + i), key('S'), 2), true, 'nobody has more'); assert.equal(whole(was, hold(12, i => 2 * (10 + i)), key('S'), 2), false, 'a split'); assert.equal(whole(was, hold(12, i => (i < 9 ? 1 : 0.3) * (10 + i)), key('S'), 2), true, 'some sold');
  assert.equal(whole(was, hold(12, i => (i < 8 ? 1 : 2) * (10 + i)), key('S'), 2), false, 'the reports do not agree'); assert.equal(whole(hold(6, () => 10), hold(6, () => 10), key('S'), 2), false, 'too few can tell'); assert.equal(whole(was, was, key('N'), 2), false, 'nobody owned it');
});
test('at the turn of a quarter both quarters have to say that a fall was no split', () => {
  assert.deepEqual(around('2026-02-20'), ['2026-03-31']); assert.deepEqual(around('2025-12-31'), ['2025-12-31', '2026-03-31']); assert.deepEqual(around('2026-04-03'), ['2026-03-31', '2026-06-30']);
  const a = ['111111111', '2026-02-20'], b = ['222222222', '2025-12-31'], c = ['333333333', '2026-04-03']; assert.deepEqual([...fell({ '2025-12-31': { whole: [b] }, '2026-03-31': { whole: [a, b, c] }, '2026-06-30': {} })], ['222222222 2025-12-31', '111111111 2026-02-20']); assert.equal(fell({ '2026-03-31': {} }).size, 0, 'a file from before this check');
});
test('a real fall stays in the prices, for the backtests and for the year of a share', () => {
  const days = Array.from({ length: 200 }, (_, i) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10)), text = days.map((d, i) => `${d.replace(/-/g, '')}|111111111|SMPL|1|SAMPLE INC|${(i <= 30 ? 100 : 50) + (i % 7) / 10}`).join('\n'), day = days[30], real = new Set([`111111111 ${day}`]);
  const path = f => { const p = new Prices(new Set(['SMPL']), f); p.add(text); return Math.round(p.done().index('SMPL')[6]); }; assert.deepEqual([path(), path(real), path(new Set(['111111111 2026-01-05']))], [50, 100, 50]);
  const splits = f => { const m = new Moves(f); m.add(text); return m.done().year.splits.SMPL; }; assert.deepEqual(splits(), [[day, 2]]); assert.equal(splits(real), undefined);
});
