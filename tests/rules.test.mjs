import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as E from '../0dte/engine.js'; import * as R from '../0dte/rules.js'; import { simulate } from '../0dte/data.js'; import { minutes } from './fixtures/minutes.mjs';
const want = JSON.parse(fs.readFileSync(new URL('./fixtures/earlier-rules.json', import.meta.url))), bare = { ...E.DEFAULTS, slipEntry: 0 }, rule = id => R.EARLIER.find(r => r.id === id), day1 = E.groupDays(minutes(1)), hours = E.groupDays(minutes(60));
const ret = r => (r.direction === 'LONG' ? 1 : -1) * (r.exit - r.entry) / r.entry * 100, traded = l => l.filter(r => r.result === 'TRADED');

test('earlier rules: the second break matches the original script trade by trade', () => {
  const got = traded(R.runRule(day1, rule('again'), bare)); assert.ok(want.again.length > 25); assert.equal(got.length, want.again.length);
  got.forEach((r, i) => { const [date, side, at, pct, why] = want.again[i]; assert.deepEqual([r.date, r.direction, E.hhmm(r.entryMin), r.reason], [date, side, at, why]); assert.ok(Math.abs(ret(r) - pct) < 0.006, `${date}: ${ret(r)} is not ${pct}`); });
});
for (const [id, days] of [['scalp', day1], ['hour', hours]]) test(`earlier rules: ${rule(id).name.toLowerCase()} matches the original script trade by trade`, () => {
  // The original counted a signal in the very last candle as a trade that makes nothing. Here it is no trade.
  const w = want[id].filter(x => !(x[3] === 'Last bar' && x[4] === 0)), got = traded(R.runRule(days, rule(id), bare)); assert.ok(w.length > 60); assert.equal(got.length, w.length);
  got.forEach((r, i) => { const [date, side, price, why, pct, at] = w[i]; assert.deepEqual([r.date, r.direction, r.entry, r.reason], [date, side, price, why]); if (at) assert.equal(E.hhmm(r.exitMin), at); else assert.ok(Math.abs(ret(r) - pct) < 0.006, `${date}: ${ret(r)} is not ${pct}`); });
});
test('earlier rules: an hour read from one-minute bars gives the same trades as hourly bars, with finer exits', () => {
  const a = traded(R.runRule(day1, rule('hour'), bare)), b = traded(R.runRule(hours, rule('hour'), bare)); assert.deepEqual(a.map(r => [r.date, r.direction, r.entry]), b.map(r => [r.date, r.direction, r.entry])); assert.ok(a.every(r => (r.entryMin + 1 - 570) % 60 === 0 && r.exitMin > r.entryMin));
});
test('bars shorter than a minute count as one minute long, so that no time stands still', () => { assert.deepEqual([[570, 570, 571], [570, 575, 580], [570, 585]].map(l => R.spacing(l.map(min => ({ min })))), [1, 5, 15]); });
test('earlier rules: bars longer than the opening range cannot answer', () => {
  assert.equal(R.runRule(hours, rule('scalp')), null); const c = R.compare(hours, [], E.DEFAULTS); assert.deepEqual(c.rows.map(r => r.id), ['live', 'hour']); assert.equal(c.rows[0].need, null);
});
test('earlier rules: a break on the other side ends the day, and one that never came back does not count', () => {
  const c = (o, x) => ({ o, c: x, end: 0 }), up = c(11, 12), down = c(4, 3), inside = c(8, 8); assert.equal(R.signal([up, up, up], 10, 5, true), null); assert.equal(R.signal([up, inside, down, up], 10, 5, true), null); assert.equal(R.signal([up, inside, up], 10, 5, true).long, true); assert.equal(R.signal([c(9, 12), down], 10, 5, false).long, false);
});
test('comparison: totals add up, and the needed win rate is where wins and losses cancel out', () => {
  const cfg = { ...E.DEFAULTS, cash: 10000, costPerTrade: 5, direction: null, maxOrbRange: null }, live = E.runBacktest(day1, new E.Gex(cfg), cfg), { rows, dates } = R.compare(day1, live, cfg); assert.equal(rows.length, 4);
  for (const r of rows) { assert.equal(r.sum.length, dates.length); assert.ok(Math.abs(r.sum.at(-1) - r.s.total) < 1e-6); if (r.need != null) { assert.ok(Math.abs(r.need * r.s.avgWin + (1 - r.need) * r.s.avgLoss) < 1e-9); assert.equal(r.s.winRate > r.need, r.s.total > 0); } }
  const s = rows.find(r => r.id === 'scalp'); assert.ok(s.need > 0.75 && s.need < 0.95, `a target a fifth of the stop needs many wins, not ${s.need}`);
});
test('verdict: a market without an edge is not declared one, and a planted edge is seen', () => {
  const cfg = { ...E.DEFAULTS, cash: 10000, costPerTrade: 5, direction: 'SHORT', maxOrbRange: null, maxOrbPct: 0.006 }, gexOf = c => new E.Gex(c); let stands = 0;
  for (let seed = 1; seed <= 12; seed++) { const v = R.verdict(E.groupDays(simulate({ sessions: 250, seed, end: Date.UTC(2026, 10, 30) })), gexOf, cfg, { runs: 300 }); assert.ok(v.mine.trades < v.all.trades); assert.ok(v.p >= 0 && v.p <= 1); assert.equal(v.fails && v.stands, false); if (v.stands && v.sure && v.p < 0.05) stands++; } assert.ok(stands <= 1, `${stands} of 12`);
  // Every session falls after 10:00 when the opening range is narrow, and rises when it is wide: the cap on the range is then worth a lot.
  const flat = E.groupDays(simulate({ sessions: 160, seed: 4, end: Date.UTC(2026, 10, 30) })), built = new Map([...flat].map(([d, l]) => { const o = E.buildOrb(l), narrow = o.high - o.low < 0.006 * l[0].o, px = o.low * 0.999; return [d, l.map(b => { if (b.min < 585) return b; const k = b.min - 585, c = px * (1 + (narrow ? -1 : 1) * k * 5e-5); return { ...b, o: c, h: c, l: c, c }; })]; }));
  const v = R.verdict(built, gexOf, { ...cfg, chopThreshold: Infinity }, { runs: 300 }); assert.ok(v.enough && v.stands && v.sure && v.helps, JSON.stringify({ ...v, mine: v.mine.avg, all: v.all.avg })); assert.ok(v.p < 0.01);
  const none = R.verdict(built, gexOf, { ...cfg, direction: null, maxOrbPct: null, chopThreshold: Infinity }, { runs: 50 }); assert.equal(none.helps, null); assert.equal(none.p, null);
  const quiet = R.verdict(built, gexOf, { ...cfg, direction: null, maxOrbPct: null, chopThreshold: Infinity, skipNews: true }, { runs: 50 }); assert.ok(quiet.mine.trades < quiet.all.trades && quiet.helps !== null, 'a day skipped for its news is a breakout like any other when there is no filter');
});
test('3:30 by volatility: three equal groups from calm to wild, and too few days say nothing', () => {
  const rows = Array.from({ length: 31 }, (_, i) => ({ date: `d${i}`, ret: i < 20 ? 0 : -0.01 })), vols = new Map(rows.map((r, i) => [r.date, 30 + i])), g = R.byCalm(rows, vols, 0.0025, l => l.length); assert.deepEqual(g.map(x => [x.name, x.n, x.rate]), [['Calm', 10, 1], ['Middle', 11, 10 / 11], ['Wild', 10, 0]]); assert.deepEqual([g[0].from, g[2].to], [30, 60]); assert.equal(R.byCalm(rows.slice(0, 29), vols, 0, () => 0), null);
});
