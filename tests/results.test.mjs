import test from 'node:test'; import assert from 'node:assert/strict';
import { around, calendar, leaps, moved, record, size, usual, warn } from '../stock-trends/results.js'; import { Moves } from '../stock-trends/puts.js';
// Every share, company and price in this file is made up.
const near = (a, b, e = 1e-3) => assert.ok(Math.abs(a - b) < e, `${a} is not ${b}`);
/** Trading days without weekends from a Monday on. */
const weekdays = (n, from = '2026-01-05') => { const l = []; for (let t = Date.parse(from); l.length < n; t += 864e5) { const d = new Date(t); if (d.getUTCDay() % 6) l.push(d.toISOString().slice(0, 10)); } return l; };
/** A calm share that jumps: { day index: factor }. Every price stays from that day on. */
const share = (n, jumps, hole = () => false) => { let p = 50; return Array.from({ length: n }, (_, i) => { p *= (jumps[i] || 1) * (i % 2 ? 1.002 : 1 / 1.002); return hole(i) ? 0 : p; }); };

test('largest steps: the jumps are found with their day, and a hole makes one longer step', () => {
  const l = leaps(share(250, { 60: 1.12, 125: 0.9, 190: 1.05 }), 3); assert.deepEqual([l[0], l[1], l[3], l[4], l[6], l[7]], [59, 1, 124, 1, 189, 1]); near(l[2] / 1000, 0.12, 0.004); near(l[5] / 1000, -0.1, 0.004); near(l[8] / 1000, 0.05, 0.004);
  const holes = leaps(share(250, { 60: 1.12 }, i => i % 2 === 0), 1); assert.deepEqual(holes.slice(0, 5), [0, 1, null, 59, 2], 'what is before the first price is unknown');
  assert.equal(leaps(share(250, { 60: 1.12 }, i => i % 3 > 0)), null, 'too few prices to know that nothing else was larger'); assert.equal(leaps([]), null);
  assert.deepEqual(leaps(share(250, { 100: 2, 200: 1.3 }, i => i > 90 && i < 100), 1).filter((x, i) => i % 3 < 2 || x === null), [90, 10, null, 199, 1], 'a long hole stands in the list without a number'); assert.deepEqual(leaps(share(250, { 60: 1.12 }, i => i > 245), 1).slice(-3), [245, 4, null], 'and so does the end of the year without a price');
});
const dates = weekdays(250), file = { gaps: true, dates, v: { HOLE: leaps(share(250, { 60: 1.12, 100: 0.6 }, i => i > 90 && i < 100)), AAA: leaps(share(250, { 60: 1.12, 125: 0.9, 190: 0.8 })), GAP: leaps(share(250, { 60: 1.12 }, i => i % 2 === 0)) } };
test('a day of results: before the open or after the close, the move is found', () => {
  near(around(file, 'AAA', dates[60]).move, 0.12, 0.01); near(around(file, 'AAA', dates[59]).move, 0.12, 0.01); assert.equal(around(file, 'AAA', dates[63]).move, undefined); assert.ok(around(file, 'AAA', dates[63]).under < 0.01);
  near(around(file, 'GAP', dates[60]).move, 0.12, 0.01); near(around(file, 'GAP', dates[59]).move, 0.12, 0.01); near(around(file, 'GAP', dates[61]).move, 0.12, 0.01);
  const saturday = '2026-03-28', monday = dates.indexOf('2026-03-30'); assert.deepEqual(around({ dates, v: { AAA: [monday - 1, 1, 70] } }, 'AAA', saturday), { day: saturday, move: 1.07 - 1 });
});
test('a day of results: a fall that no price shows is never told as a small one', () => {
  assert.equal(around(file, 'HOLE', dates[96]), null); assert.equal(around(file, 'HOLE', dates[100]), null, 'the first price after the hole'); assert.ok(around(file, 'HOLE', dates[110]).under > 0); assert.equal(around({ ...file, gaps: undefined }, 'HOLE', dates[110]), null, 'an older file does not know its holes'); near(around({ ...file, gaps: undefined }, 'HOLE', dates[60]).move, 0.12, 0.01);
});
test('a day of results: two steps next to each other count together, and unknown days are not a calm share', () => {
  const two = { gaps: true, dates, v: { AAA: [99, 1, 100, 100, 1, 50, 200, 1, 40] } }; near(around(two, 'AAA', dates[100]).move, 1.1 * 1.05 - 1, 1e-9); assert.equal(around(two, 'AAA', dates[150]).day, dates[150]); near(around(two, 'AAA', dates[150]).under, 1.04 ** 2 - 1, 1e-9);
  assert.equal(around(file, 'NOPE', dates[60]), null); assert.equal(around(file, 'AAA', '2027-06-01'), null, 'after the last price'); assert.equal(around(file, 'AAA', dates[0]), null); assert.equal(around(file, 'AAA', dates[249]), null, 'the move after it is not known yet'); assert.equal(around(null, 'AAA', dates[60]), null);
  const days = [dates[190], dates[125], '2024-01-01', dates[60]]; assert.deepEqual(record(file, 'AAA', days).map(x => x.day), [dates[190], dates[125], dates[60]]); assert.deepEqual(record(file, 'AAA'), []);
});
test('usual move and words: the middle of the last results, and “under” stays “under”', () => {
  const l = [{ move: 0.12 }, { move: -0.081 }, { under: 0.042 }, { move: 0.15 }].map((x, i) => ({ ...x, day: `2026-${['10', '07', '04', '01'][i]}-20` })), on = (...u) => u.map((under, i) => ({ under, day: l[i].day })); assert.deepEqual(usual(l), { size: 0.081, atMost: false }); assert.deepEqual(usual([{ under: 0.04 }, { under: 0.05 }, { move: 0.2 }]), { size: 0.05, atMost: true }); assert.equal(usual([{ move: 0.1 }]), null);
  const days = [dates[190], dates[125]], part = record({ ...file, gaps: undefined }, 'AAA', days); near(usual(record(file, 'AAA', days)).size, 0.1, 0.01); assert.equal(part.length, 2); assert.equal(usual(part), null, 'a file that cannot tell calm results from unknown ones shows only the large moves, and those are not the usual ones');
  assert.equal(moved(l), '+12% in October, −8.1% in July, less than 4.2% either way in April and +15% in January'); assert.equal(moved([{ move: -0.2, day: '2026-10-20' }]), '−20% in October'); assert.equal(moved([]), ''); assert.equal(moved(on(0.03, 0.02, 0.01)), 'less than 3.0% either way in October, July and April'); assert.equal(size({ move: -0.2 }), '−20%'); assert.equal(moved(on(0.03)), 'less than 3.0% either way in October');
});
test('a put and the results: before the end, just after it, later, overdue and unknown', () => {
  const o = { today: '2026-12-22', days: 30, under: 0.1 }, past = [{ move: 0.12, day: '2026-10-14' }, { move: -0.14, day: '2026-07-15' }, { under: 0.04, day: '2026-04-15' }], at = day => ({ day, was: '2025-01-01' });
  const a = warn({ ...o, next: at('2027-01-14'), past }); assert.equal(a.inside, true); assert.equal(a.text, 'Results are expected around Jan 14, before this put ends. When results came before, the share moved +12% in October, −14% in July and less than 4.0% either way in April. One of these moves went further down than from here to the strike.');
  assert.match(warn({ ...o, under: 0.15, next: at('2027-01-14'), past }).text, /None of these moves went down as far as from here to the strike\.$/); assert.match(warn({ ...o, under: 0.01, next: at('2027-01-14'), past: [{ move: -0.1, day: '2026-10-14' }, { move: -0.2, day: '2026-07-15' }] }).text, /Each of these moves went further down/);
  // "Under 4%" says nothing about a strike that is 2% away, so nothing is said.
  assert.match(warn({ ...o, under: 0.02, next: at('2027-01-14'), past: [{ move: 0.1, day: '2026-10-14' }, { move: null, under: 0.04, day: '2026-07-15' }] }).text, /less than 4\.0% either way in July\.$/);
  const b = warn({ ...o, next: at('2027-01-25'), past }); assert.equal(b.inside, null); assert.match(b.text, /just after this put ends\. The day is an estimate/);
  const c = warn({ ...o, next: at('2027-03-02'), past }); assert.equal(c.inside, false); assert.equal(c.text, 'No results are expected before this put ends. The next ones should come around Mar 2.');
  const d = warn({ ...o, next: at('2026-12-15'), past: [] }); assert.equal(d.inside, true); assert.equal(d.text, 'Results are expected any day now, before this put ends.'); assert.equal(warn({ ...o, next: null }).inside, null);
});
test('results ahead: soonest first, only the coming weeks, and a company without an answer is left out', () => {
  const g = (k, t, v = 1) => ({ k, t, v }), next = day => ({ next: { day, was: '' }, days: [dates[60]] }), l = calendar([g(1, 'AAA'), g(2, 'BBB'), g(3, 'CCC'), g(4, 'DDD'), g(5, 'EEE'), g(6, 'FFF', 9)], { 1: next('2027-01-20'), 2: next('2026-12-19'), 3: next('2027-04-01'), 4: { next: null, days: [] }, 6: next('2027-01-20') }, file, '2026-12-22');
  assert.deepEqual(l.map(x => [x.g.t, x.late, x.past.length]), [['BBB', true, 0], ['FFF', false, 0], ['AAA', false, 1]]);
});
test('SEC price files: the largest steps come with the trading days, a split is not one of them', () => {
  const days = weekdays(251).map(d => d.replace(/-/g, '')), p = share(251, { 60: 1.3, 120: 0.5 }), m = new Moves(); m.add(['SETTLEMENT DATE|CUSIP|SYMBOL|QUANTITY (FAILS)|DESCRIPTION|PRICE', ...days.map((d, i) => `${d}|A1|AAA|10|SAMPLE CO|${p[i].toFixed(4)}`), ...days.map((d, i) => `${d}|P1|FEW|10|SAMPLE CO|${i % 4 ? '.' : 20 + (i % 3)}`)].join('\n'));
  const { leaps: r } = m.done(); assert.equal(r.dates.length, 250); assert.equal(r.dates[0], '2026-01-05'); assert.deepEqual(Object.keys(r.v), ['AAA']); const at = r.v.AAA.findIndex((x, i) => i % 3 === 2 && x > 250); assert.deepEqual(r.v.AAA.slice(at - 2, at), [58, 1], 'a price belongs to the day before its settlement date'); assert.ok(r.v.AAA.filter((_, i) => i % 3 === 2).every(x => x > -100));
});
test('a day of results: “less than” holds also when the steps before and after it add up', () => {
  // Eight larger steps fill the list, so the two of 3.9% around the results are not in it.
  const big = Object.fromEntries([10, 30, 50, 70, 90, 110, 130, 150].map((d, i) => [d, i % 2 ? 1.06 : 1 / 1.06])), p = share(250, { ...big, 200: 1.039, 201: 1.039 }), f = { gaps: true, dates, v: { AAA: leaps(p) } }, x = around(f, 'AAA', dates[200]), real = p[201] / p[199] - 1;
  assert.equal(x.move, undefined); assert.ok(real > 0.07 && real < x.under, `${real} is less than ${x.under}`);
});
