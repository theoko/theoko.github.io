import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as E from '../0dte/engine.js'; import { simulate, rng } from '../0dte/data.js'; import { readBars } from '../0dte/files.js'; import { coin, halves } from '../0dte/luck.js'; import { compare } from '../0dte/rules.js'; import { enter, mark } from '../0dte/replay.js'; import { exitMap } from '../0dte/exits.js';
const want = JSON.parse(fs.readFileSync(new URL('./fixtures/orb-reference.json', import.meta.url))).configs;
const configs = { live: {}, both_nocap: { direction: null, maxOrbRange: null }, dirgex: { direction: null, directionalGex: true, maxOrbRange: null }, nofilter: { direction: null, maxOrbRange: null, chopThreshold: 1e15 }, tight: { direction: null, maxOrbRange: null, stopPct: 0.002, targetPct: 0.003, chopThreshold: 1e15 } };
const result = { NO_BREAKOUT: 'NO_BREAKOUT', GEX_FILTERED: 'GEX_FILTERED', FILTERED: 'CUSTOM_FILTERED', TRADED: 'TRADED' }, why = { Stop: 'STOP_LOSS', Target: 'TAKE_PROFIT (DEFAULT_1PCT)', 'Target at call wall': 'TAKE_PROFIT (CALL_WALL)', 'Target at put wall': 'TAKE_PROFIT (PUT_WALL)', 'End of day': 'EOD_AUTO_CLOSE', 'Last bar': 'EOD_FALLBACK' };
const bars = simulate({ sessions: 120, seed: 11, end: Date.UTC(2026, 10, 30) }), days = E.groupDays(readBars('Datetime,Open,High,Low,Close\n' + bars.map(b => `${new Date(b.ms).toISOString()},${b.o},${b.h},${b.l},${b.c}`).join('\n')).bars);
for (const [name, o] of Object.entries(configs)) test(`matches the original Python backtester day by day: ${name}`, () => {
  const got = E.runBacktest(days, new E.Gex(), { ...E.DEFAULTS, fill: 'level', ...o }), w = want[name];
  assert.equal(got.length, w.rows.length);
  got.forEach((r, i) => {
    const [date, res, dir, entry, exit, , reason, points, dollars] = w.rows[i]; assert.deepEqual([r.date, result[r.result], r.direction ?? null, r.entryMin ?? null, r.exitMin ?? null], [date, res, dir, entry, exit]);
    if (r.result === 'TRADED') { assert.equal(why[r.reason], reason); assert.ok(Math.abs(r.points - points) < 0.0101 && Math.abs(r.dollars - dollars) < 0.0101, `${date}: ${r.dollars} is not ${dollars}`); }
  });
  const s = E.summarize(got); assert.equal(s.trades, w.summary.n); assert.ok(Math.abs(s.total - w.summary.total) < 0.01 * Math.max(1, s.trades));
  // The original measures these two in its own way: the fall from the best trade and not from zero, the Sharpe over the days with a trade. The trades have to give its numbers too. tests/yardsticks.test.mjs has ours.
  let top = -Infinity; const fall = Math.min(0, ...s.equity.map(v => v - (top = Math.max(top, v)))), pnl = got.filter(r => r.result === 'TRADED').map(r => r.dollars), sd = Math.sqrt(pnl.reduce((a, p) => a + (p - s.avg) ** 2, 0) / (pnl.length - 1));
  assert.ok(Math.abs(fall - w.summary.dd) < 0.5); if (w.summary.sharpe) assert.ok(Math.abs(s.avg / sd * Math.sqrt(252) - w.summary.sharpe) < 0.01);
});
test('days in words, whole on every line, and shorter ones under a chart', () => {
  assert.deepEqual(['2026-12-22', '2026-12', '2026 Q4', '2026'].map(d => E.when(d).replaceAll('\u00a0', ' ')), ['Dec 22, 2026', 'Dec 2026', '2026 Q4', '2026']); assert.doesNotMatch(E.when('2026-12-22'), / /);
  assert.deepEqual(E.axis(['2026-12-30', '2027-01-04']), ['Dec 30', 'Jan 4']); assert.deepEqual(E.axis(['2021-12-22', '2026-12-22']), ['Dec 2021', 'Dec 2026']); assert.deepEqual(E.axis([]), []);
});
test('settings that change nothing are not listed twice', () => {
  const base = { ...E.DEFAULTS, direction: null, maxOrbRange: null, chopThreshold: Infinity }, l = E.sweepGrid(base), capped = E.sweepGrid({ ...base, direction: 'SHORT', maxOrbPct: 0.005 }); assert.equal(new Set(l.map(v => JSON.stringify(v.cfg))).size, l.length); assert.equal(l[0].label, 'Your settings');
  assert.ok(!l.some(v => /No gamma limit|No filters/.test(v.label))); assert.ok(capped.some(v => v.label === 'No filters at all')); assert.ok(E.sweepGrid(E.DEFAULTS).some(v => v.label === 'No gamma limit'));
});
test('a session that still runs is not counted among those that are over', () => {
  const l = new Map(['2026-12-18', '2026-12-21', '2026-12-22'].map(d => [d, []])), at = t => [...E.closed(l, Date.parse(t)).keys()].at(-1); assert.equal(at('2026-12-22T14:29Z'), '2026-12-21'); assert.equal(at('2026-12-22T20:59Z'), '2026-12-21', 'one minute before the close'); assert.equal(at('2026-12-22T21:00Z'), '2026-12-22'); assert.equal(at('2026-12-23T02:00Z'), '2026-12-22', 'the evening after');
  assert.deepEqual([...E.closed(l, Date.parse('2026-12-21T15:00Z')).keys()], ['2026-12-18', '2026-12-22'], 'a file can hold days that are still to come');
});
test('New York clock in winter and summer', () => { assert.deepEqual(E.nyParts(Date.UTC(2026, 0, 5, 14, 30)), { date: '2026-01-05', min: 570, dow: 1 }); assert.deepEqual(E.nyParts(Date.UTC(2026, 6, 6, 13, 30)), { date: '2026-07-06', min: 570, dow: 1 }); });
test('the same seed gives the same market', () => { const a = rng(3), b = rng(3); assert.equal(a(), b()); assert.deepEqual(simulate({ sessions: 2, seed: 5, end: 1.7e12 }), simulate({ sessions: 2, seed: 5, end: 1.7e12 })); });

test('dashboard summaries: tallies, quantiles, cushions, weekdays and bins', async () => {
  const E = await import('../0dte/engine.js'); assert.deepEqual(E.tally([{ r: 'a' }, { r: 'b' }, { r: 'b' }], 'r'), [['b', 2], ['a', 1]]); assert.equal(E.quantile([], 0.5), null); assert.equal(E.quantile([4, 1, 3, 2], 0.5), 2.5); assert.equal(E.quantile([1, 2, 3], 1), 3); assert.equal(E.lateStats([]), null);
  const r = [-0.006, -0.002, 0, 0.001]; assert.deepEqual(E.byCushion(r, [0, 0.0025, 0.01]).map(x => x.wins), [1, 3, 4]); assert.deepEqual(E.lateStats(r).worst, -0.006);
  const late = [{ date: '2026-01-05', ret: 0 }, { date: '2026-01-05', ret: -0.01 }, { date: '2026-01-09', ret: 0.01 }]; assert.deepEqual(E.byWeekday(late, 0.0025).map(x => [x.day, x.n, x.rate]), [['Monday', 2, 0.5], ['Friday', 1, 1]]);
  const b = E.histogram([0, 1, 2, 3, 4], 4); assert.deepEqual(b.map(x => x.n), [1, 1, 1, 2]); assert.equal(E.histogram([2, 2], 3).reduce((s, x) => s + x.n, 0), 2);
});

const free = { ...E.DEFAULTS, direction: null, maxOrbRange: null, chopThreshold: Infinity };
test('coin: a market without an edge does not look like one', () => {
  let low = 0, sum = 0; const N = 30; for (let seed = 1; seed <= N; seed++) { const d = E.groupDays(simulate({ sessions: 80, seed, end: Date.UTC(2026, 10, 30) })), k = coin(d, E.runBacktest(d, new E.Gex(free), free), free, { runs: 400 }); sum += k.p; if (k.p < 0.05) low++; }
  assert.ok(sum / N > 0.35 && sum / N < 0.65, `mean ${sum / N}`); assert.ok(low <= 5, `${low} of ${N} looked special`);
});
test('coin: a rule that always picks the right side stands out, and the wrong side is priced with the same rules', () => {
  const d = E.groupDays(simulate({ sessions: 80, seed: 2, end: Date.UTC(2026, 10, 30) })), real = E.runBacktest(d, new E.Gex(free), free).filter(t => t.result === 'TRADED'), side = (t, long) => { const e = t.entry; return { ...t, direction: long ? 'LONG' : 'SHORT', ...E.leave(d.get(t.date), t.entryMin, { e, long, sl: e * (1 + (long ? -1 : 1) * free.stopPct), tp: e * (1 + (long ? 1 : -1) * free.targetPct) }, free) }; };
  const flat = { ...free, slipEntry: 0 }, wise = real.map(t => { const a = side(t, true), b = side(t, false); return a.dollars > b.dollars ? a : b; }), k = coin(d, wise, flat); assert.equal(k.p, 0); assert.ok(k.other < k.real && k.mid < k.real); assert.ok(Math.abs(k.mid - (k.real + k.other) / 2) < Math.abs(k.real - k.other) / 10);
  assert.deepEqual(coin(d, wise, flat).p, k.p); assert.equal(coin(d, wise.slice(0, 4), flat), null);
});
test('coin: the other side starts from the price that the real one saw, at the close, at the edge of the range and at $40', () => {
  for (const [fill, k] of [['close', 1], ['level', 1], ['close', 1 / 150], ['level', 1 / 150]]) {
    const cfg = { ...free, fill, cash: 10000 }, d = new Map([...days].map(([date, l]) => [date, l.map(b => ({ ...b, o: b.o * k, h: b.h * k, l: b.l * k, c: b.c * k }))])), res = E.runBacktest(d, new E.Gex(cfg), cfg), t = res.filter(r => r.result === 'TRADED'); assert.ok(t.length > 60);
    const other = t.map(r => { const long = r.direction === 'SHORT', saw = fill === 'level' ? (long ? r.orbLow : r.orbHigh) : d.get(r.date).find(b => b.min === r.entryMin).c, e = E.filled(saw, long ? 1 : -1, cfg); return E.leave(d.get(r.date), r.entryMin, { e, long, ...E.aims({ ...r, entry: e, direction: long ? 'LONG' : 'SHORT' }, cfg) }, cfg).dollars; });
    assert.ok(Math.abs(coin(d, res, cfg, { runs: 1 }).other - other.reduce((a, b) => a + b, 0)) < 0.02, `${fill} at ${k}`);
  }
});
test('halves: the winner is chosen before the cut and judged after it', () => {
  const gexOf = c => new E.Gex(c), w = halves(days, gexOf, free, { least: 5 }), dates = [...days.keys()]; assert.equal(w.cut, dates[60]); assert.ok(w.rows.every(r => r.first.trades < 5 || r.first.avg <= w.best.first.avg)); assert.ok(w.rank >= 1 && w.rank <= w.of);
  // Both halves are the trades of the whole run. A half that is run alone forgets the days before it, and with them the estimate of the gamma walls.
  const all = c => E.runBacktest(days, gexOf(c), c), cfg = E.sweepGrid(free).find(v => v.label === w.best.label).cfg; assert.equal(w.best.second.total, E.summarize(all(cfg).filter(r => r.date >= w.cut)).total); const own = w.rows[0], s = E.summarize(all(free)); assert.equal(own.label, 'Your settings'); assert.equal(own.first.trades + own.second.trades, s.trades); assert.ok(Math.abs(own.first.total + own.second.total - s.total) < 1e-6); assert.equal(halves(new Map([...days].slice(0, 30)), gexOf, free), null);
});
test('a share at $40 gives the trades of the same share at $2,000: the points of an entry and of a wall shrink with the price', () => {
  const one = simulate({ sessions: 80, seed: 9, start: 1500, end: Date.UTC(2026, 10, 30) }), cfg = { ...free, cash: 10000, costPerTrade: 5 }; assert.ok(Math.max(...one.map(b => b.h)) < 2500);
  const run = (k, c = cfg) => { const d = E.groupDays(one.map(b => ({ ...b, o: b.o * k, h: b.h * k, l: b.l * k, c: b.c * k }))), res = E.runBacktest(d, new E.Gex(c), c), t = res.filter(r => r.result === 'TRADED'), b = d.get(t[0].date); return { why: t.map(r => `${r.date} ${r.reason}`), money: [...t.map(r => r.dollars), coin(d, res, c, { runs: 1 }).other, ...compare(d, res, c).rows.map(r => r.s.total), ...exitMap(d, res, c).rows.flat().map(x => x.avg), 1e4 * mark(b, 5, enter(b, 5, 'LONG', c), c).made] }; }, a = run(1), b = run(1 / 40);
  assert.ok(a.why.length > 40 && a.why.some(x => /wall/.test(x)) && a.why.some(x => /Target$/.test(x))); assert.deepEqual(b.why, a.why); a.money.forEach((x, i) => assert.ok(Math.abs(x - b.money[i]) < 0.5, `${x} is not ${b.money[i]}`));
  [[6000, 1, 6000.25], [2500, -1, 2499.75], [40, 1, 40.004]].forEach(([p, side, want]) => assert.ok(Math.abs(E.filled(p, side) - want) < 1e-9, `${p}`));
  // Settings from before this rule do not name the price from which it holds. They keep their points everywhere, and no number is missing.
  const { pointsFrom, ...old } = cfg, was = run(1 / 40, old); assert.equal(pointsFrom, 2500); assert.ok(was.money.every(Number.isFinite)); assert.deepEqual(was, run(1 / 40, { ...old, pointsFrom: 0 })); assert.notDeepEqual(was.money, b.money);
});
test('a file whose times cannot be read says which form is wanted, and that form is read', () => {
  const of = time => readBars(`Datetime,Open,High,Low,Close\n${time},1,1,1,1`), want = /a time like (2026-12-23 09:30) and/; let said; try { of('x'); } catch (e) { said = e.message; } const [b] = of(said.match(want)[1]).bars; assert.deepEqual([b.date, b.min], ['2026-12-23', 570]);
});
test('trade log: choices of one kind add up, and different kinds narrow each other', () => {
  const r = (date, result, direction, reason) => ({ date, result, direction, reason }), all = [r('2026-01-05', 'TRADED', 'LONG', 'Target'), r('2026-01-06', 'TRADED', 'SHORT', 'Stop'), r('2026-01-06', 'NO_BREAKOUT'), r('2026-01-12', 'TRADED', 'SHORT', 'Target'), r('2026-01-13', 'FILTERED', 'LONG', 'Range too wide')];
  const f = E.logFilters(all); assert.deepEqual(f.map(x => x[0]), ['result', 'side', 'reason', 'day', 'news']); assert.deepEqual(f[4][2], [['No such news', 4], ['CPI', 1]]); assert.deepEqual(f[3][2], [['Monday', 2], ['Tuesday', 3]]); assert.deepEqual(f[2][2], [['Target', 2], ['Stop', 1]], 'why a session was skipped is not an exit');
  const n = on => E.pickLog(all, Object.fromEntries(Object.entries(on).map(([k, v]) => [k, new Set(v)]))).length; assert.equal(n({}), 5); assert.equal(n({ side: [] }), 5); assert.equal(n({ side: ['Long', 'Short'] }), 4); assert.equal(n({ side: ['Short'], reason: ['Target'] }), 1); assert.equal(n({ result: ['TRADED'], day: ['Monday'] }), 2); assert.equal(n({ news: ['CPI', 'Fed decision'] }), 1); assert.equal(n({ news: ['No such news'], side: ['Long'] }), 1);
  const c = (on, key) => Object.fromEntries(E.logCounts(all, Object.fromEntries(Object.entries(on).map(([k, v]) => [k, new Set(v)])), key)), days = c({ result: ['TRADED'] }, 'day'); for (const d of ['Monday', 'Tuesday']) assert.equal(days[d] || 0, n({ result: ['TRADED'], day: [d] }), 'a button says how many it would show'); assert.deepEqual(c({}, 'day'), { Monday: 2, Tuesday: 3 }); assert.deepEqual(c({ day: ['Monday'] }, 'day'), { Monday: 2, Tuesday: 3 }, 'choices of the same kind add up, so they do not narrow each other');
});
test('daily gamma: one reading a day, the first one stays, and the oldest go when it is full', async () => {
  const { addDay, reading, unpack } = await import('../0dte/history.js'), g = { net: 1234.6, callWall: 110, putWall: 90 }, a = addDay([], reading('2026-01-02', 100.129, g, 99.6)), b = addDay(a, reading('2026-01-02', 1, g, null)); assert.equal(b, a);
  const c = addDay(a, reading('2026-01-01', 50, g, null)); assert.deepEqual(c.map(x => x[0]), ['2026-01-01', '2026-01-02']); assert.deepEqual(addDay(c, reading('2026-01-03', 1, g, null), 2).map(x => x[0]), ['2026-01-02', '2026-01-03']);
  assert.deepEqual(unpack({ days: { BTC: a } }, 'BTC'), [{ date: '2026-01-02', price: 100.13, net: 1235, callWall: 110, putWall: 90, flip: 100 }]); assert.deepEqual(unpack(null, 'BTC'), []);
});
