import test from 'node:test'; import assert from 'node:assert/strict';
import { HALF, SESSION, byLevel, byYear, expected, held, inside, left, moves, shape, shared, sum, touched, whole, wilson } from '../0dte/moves.js'; import { headline, hours, lines } from '../0dte/moves-page.js'; import { volatility, wholeDays } from '../0dte/data.js';
const near = (a, b, e = 1e-3) => assert.ok(Math.abs(a - b) < e, `${a} is not near ${b}`);
/** A session with its first bar, its furthest points and its last close. Every number is made up. */
const day = (open, high, low, close, last = 955) => [{ min: 570, o: open, h: open, l: open, c: open }, { min: 700, o: open, h: high, l: low, c: open }, { min: last, o: open, h: open, l: open, c: close }, { min: 965, o: open, h: open * 2, l: open, c: open * 2 }];

test('expected move: a yearly reading for six and a half hours of a market that never closes', () => {
  near(expected(100, 1), 1); near(expected(50), 0.5 * Math.sqrt(6.5 / 8760), 1e-9); near(expected(50) * 100, 1.362); assert.equal(left(570), 1); assert.equal(left(765), 0.5); assert.equal(left(300), 1); assert.equal(left(1000), 1); near(SESSION * 8760, 6.5, 1e-9);
});
test('the yardsticks: how often a bell curve ends inside, and how often a wandering price has been outside', () => {
  near(inside(1), 0.6827); near(inside(2), 0.9545); near(touched(1), 0.6292, 2e-3); near(touched(3), 0.0054, 1e-3); let x = 7, r = () => (x = x * 16807 % 2147483647) / 2147483647, out = 0; const n = 4000, steps = 400;
  for (let i = 0; i < n; i++) { let p = 0, hit = false; for (let k = 0; k < steps; k++) { p += r() < 0.5 ? -1 : 1; if (Math.abs(p) >= Math.sqrt(steps)) { hit = true; break; } } out += hit; } near(out / n, touched(1), 0.03);   // the same thing tried out
});
test('one row for each full session with a reading: the bars after 4 PM and half sessions do not count', () => {
  const vol = 50, s = expected(vol), days = new Map([['2026-01-05', day(100, 100 * (1 + 2 * s), 99.9, 100 * (1 + s))], ['2026-01-06', day(100, 100.1, 100 * (1 - 3 * s), 100)], ['2026-01-07', day(100, 101, 99, 100)], ['2026-01-08', day(100, 101, 99, 100, 800)], ['2026-01-09', day(100, 101, 99, 100).slice(1)]]);
  const r = moves(days, new Map([['2026-01-05', vol], ['2026-01-06', vol], ['2026-01-08', vol], ['2026-01-09', vol]])); assert.deepEqual(r.map(x => x.date), ['2026-01-05', '2026-01-06']); near(r[0].z, 1); near(r[0].reach, 2); near(r[1].z, 0); near(r[1].reach, 3);
});
const rows = zs => zs.map((z, i) => ({ date: `${2020 + i % 2}-01-01`, vol: 40 + i, sigma: 0.01, move: z * 0.01, far: Math.abs(z) * 0.01, z, reach: Math.abs(z) }));
test('together: shares inside, what the seller kept, and nothing without rows', () => {
  assert.equal(sum([]), null); const s = sum(rows([0, 0.5, -0.5, 3])); assert.equal(s.in1, 0.75); assert.equal(s.in2, 0.75); assert.equal(s.out, 0.25); near(s.wait, HALF * 0.01, 1e-9); near(s.real, 0.01, 1e-9); near(s.kept, (HALF - 1) * 0.01, 1e-9); assert.ok(s.keptCi[0] < s.kept && s.kept < s.keptCi[1]); near(s.size, Math.sqrt(9.5 / 4), 1e-9);
});
test('the picture: every session is in one step, and the steps of the bell curve add up to one', () => {
  const l = shape(rows([-9, -0.1, 0, 0.49, 0.5, 9])); assert.equal(l.length, 12); near(l.reduce((a, x) => a + x.n, 0), 1, 1e-9); near(l.reduce((a, x) => a + x.bell, 0), 1, 1e-6); near(l[0].n, 1 / 6); near(l[6].n, 2 / 6); near(l[7].n, 1 / 6); near(l[11].n, 1 / 6); near(l[5].bell + l[6].bell, 0.3829);
});
test('years and three groups from calm to wild; few days make no groups', () => {
  assert.deepEqual(byYear(rows([0, 0, 0, 2])).map(x => [x.name, x.n, x.in1]), [['2020', 2, 1], ['2021', 2, 0.5]]); assert.deepEqual(byLevel(rows([0, 1])), []); const g = byLevel(rows(Array.from({ length: 61 }, (_, i) => (i < 20 ? 0 : 2)))); assert.deepEqual(g.map(x => x.name), ['Calm', 'Middle', 'Wild']); assert.equal(g.reduce((a, x) => a + x.n, 0), 61); assert.equal(g[0].in1, 1); assert.equal(g[2].in1, 0); assert.ok(g[0].to < g[1].from && g[1].to < g[2].from);
});
test('the title follows what the seller kept, and where that may be nothing, the share of closes inside, when its range leaves out the bell curve', () => {
  const s = (n, in1, in1ci, keptCi = [-0.001, 0.001]) => headline({ n, in1, in1ci, keptCi, kept: (keptCi[0] + keptCi[1]) / 2 }); assert.match(s(40, 0.7, [0.6, 0.8]), /28 of 40 days, 70%.*68%.*moved less than options expected, which chance could explain\.$/); assert.match(s(42, 0.57, [0.42, 0.71], [-0.0089, 0.0005]), /moved more than options expected, which chance could explain\.$/); assert.match(s(1300, 0.8, [0.75, 0.85]), /1,040 of 1,300 days.*moved less than options expected\.$/); assert.match(s(40, 0.5, [0.45, 0.55]), /moved more than options expected\.$/);
  assert.match(s(261, 0.64, [0.58, 0.696], [-0.0036, -0.0008]), /moved more than options expected\.$/, 'the seller lost by more than chance explains'); assert.match(s(261, 0.66, [0.6, 0.71], [0.0002, 0.002]), /moved less than options expected\.$/);
});
test('live: the sentence under the chart follows the last bar, from inside the expected range to outside of it', async t => {
  const had = [globalThis.fetch, globalThis.document]; t.after(() => { [globalThis.fetch, globalThis.document] = had; }); globalThis.fetch = async () => ({ ok: true, json: async () => ({ result: { data: [[Date.parse('2026-12-21T13:00Z'), 0, 0, 0, 73]] } }) }); globalThis.document = { createElement: () => ({ setAttribute() {}, append(x) { this.text = x; } }), createTextNode: x => x };
  const { say, levels } = await lines('BTC', '2026-12-21', [{ min: 570, o: 100, c: 100.1 }]), at = c => say({ c }).map(x => x.text ?? x).join(''); near(levels[0].v, 100 * (1 + expected(73)), 1e-9);
  assert.equal(at(100.4), 'Options expected 1.99% either way from the open. The last bar closed 0.40% above it, inside that range.'); assert.match(at(98.1), /closed 1\.90% below it, inside/); assert.match(at(97.9), /closed 2\.10% below it, outside/); assert.match(at(102.5), /closed 2\.50% above it, outside/);
});
test('the reading of the open was known at 9:30 in New York, winter and summer', async () => {
  const H = 36e5, get = async (cur, a, b) => { const out = []; for (let t = a; t <= b; t += H) out.push([t, 0, 0, 0, 1 + new Date(t).getUTCHours()]); return out; };
  assert.deepEqual([...await volatility({ days: ['2026-12-21', '2026-07-06'], at: 570, get })], [['2026-07-06', 13], ['2026-12-21', 14]]);   // the hour that began at 8:00 and closed at 9:00 in New York
});
test('whole days: the last reading before the day, never its own, and none that is older than four days', () => {
  const t = d => Date.parse(d + 'T00:00Z'), vols = new Map([['2026-01-02', 40], ['2026-01-05', 80]]), s = expected(40, 1 / 365), r = whole([[t('2026-01-02'), 100, 101, 99, 100], [t('2026-01-03'), 100, 100, 100 * (1 - 2 * s), 100 * (1 - s)], [t('2026-01-05'), 100, 101, 100, 100], [t('2026-01-06'), 100, 101, 100, 100], [t('2026-01-20'), 100, 101, 100, 100]], vols);
  assert.deepEqual(r.map(x => [x.date, x.vol]), [['2026-01-03', 40], ['2026-01-05', 40], ['2026-01-06', 80]]); near(r[0].z, -1); near(r[0].reach, 2);
});
test('the part of the movement that fell into the session', () => {
  const l = Array.from({ length: 24 }, (_, i) => ({ date: `2026-01-${String(i + 1).padStart(2, '0')}`, move: 0.01 })), d = l.map(x => ({ ...x, move: 0.02 })); near(held(l, d).part, 0.25, 1e-9); assert.equal(held(l, d).n, 24); assert.equal(held(l.slice(5), d), null);
  const s = (in1, a, b) => ({ n: 40, in1, in1ci: [a, b], keptCi: [-0.001, 0.001] }); assert.match(hours(s(0.5, 0.45, 0.55), s(0.75, 0.72, 0.78), { part: 0.4 }), /moved less than options expected: it closed inside on 30 of 40 days, 75%.*27% of the day’s hours and held 40%.*not too cheap/); assert.doesNotMatch(hours(s(0.5, 0.45, 0.55), s(0.6, 0.55, 0.62), null), /not too cheap|held/);
});
test('whole days come in parts, end yesterday, and say so when nobody answers', async () => {
  const asked = [], get = async (a, b) => { asked.push([a, b].map(x => new Date(x).toISOString().slice(0, 10)).join(' ')); return [[a, 1, 1, 1, 1]]; }, r = await wholeDays({ from: '2023-01-01', now: Date.parse('2026-12-22T15:00Z'), get }); assert.deepEqual(asked, ['2023-01-01 2025-09-26', '2025-09-27 2026-12-21']); assert.equal(r.length, 2); await assert.rejects(wholeDays({ from: '2026-01-01', get: async () => [] }), /No exchange answered/);
});
test('the range of a share for few days: 34 of 42 is not yet a difference, 170 of 210 is', () => {
  const [a, b] = wilson(34 / 42, 42); near(a, 0.667, 1e-3); near(b, 0.900, 1e-3); assert.ok(a < inside(1)); assert.ok(wilson(170 / 210, 210)[0] > inside(1)); assert.ok(wilson(1, 10)[0] < 0.75); near(wilson(1, 10)[1], 1, 1e-9);
});
test('the day shared out as the price moves: twice the share of the hours makes the expected move the root of two larger', () => {
  const l = rows([1, -1.4, 3]), even = SESSION * 365, r = shared(l, 2 * even); near(r[0].sigma, 0.01 * Math.SQRT2, 1e-9); near(r[0].z, Math.SQRT1_2, 1e-9); near(r[2].reach, 3 / Math.SQRT2, 1e-9); assert.equal(sum(l).in1, 1 / 3); assert.equal(sum(r).in1, 2 / 3); assert.deepEqual(shared(l, even).map(x => x.z), l.map(x => x.z)); assert.equal(l[0].sigma, 0.01);
});
