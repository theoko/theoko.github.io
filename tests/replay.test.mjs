import test from 'node:test'; import assert from 'node:assert/strict';
import { DEFAULTS, buildOrb, Gex, groupDays, runBacktest } from '../0dte/engine.js'; import { simulate } from '../0dte/data.js';
import { clean, costs, dealt, enter, hide, mark, pick, playable, ruled, score, verdict } from '../0dte/replay.js';

const cfg = { ...DEFAULTS, direction: null, maxOrbRange: null, chopThreshold: Infinity, slipEntry: 0, cash: 10000, costPerTrade: 5 }, near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
// A made-up session of 5-minute candles: flat, except where a test says otherwise.
const session = (put = {}) => Array.from({ length: 78 }, (_, i) => { const min = 570 + 5 * i, c = put[min] || {}; return { ms: min * 6e4, date: '2026-03-02', min, o: 100, h: i < 3 ? 100.1 : 100.05, l: i < 3 ? 99.9 : 99.95, c: 100, ...c }; });

test('only whole sessions are played, each once, and drawn at random', () => {
  const days = new Map([['2026-03-02', session()], ['2026-03-03', session().slice(20)], ['2026-03-04', session().slice(0, 40)], ['2026-03-05', session()], ['2026-03-06', session().slice(0, 3)]]);
  assert.deepEqual(playable(days, cfg), ['2026-03-02', '2026-03-05']); assert.equal(pick(['a', 'b', 'c'], ['b'], () => 0.99), 'c'); assert.equal(pick(['a', 'b', 'c'], ['b'], () => 0), 'a'); assert.equal(pick(['a'], ['a']), null); assert.equal(pick(['a', 'b'], [], () => 1), 'b');
});
test('the hidden view shows percent from the open and starts with the opening range', () => {
  const b = session().map(x => ({ ...x, o: x.o * 640, h: x.h * 640, l: x.l * 640, c: x.c * 640 })), v = hide(b); near(v[0].o, 0); near(v[0].h, 0.1); near(v[5].l, -0.05); assert.equal(v[7].min, b[7].min); assert.ok(v.every(x => Math.abs(x.h) < 1), 'no price is left'); assert.equal(dealt(b, cfg), 3);
});
test('a trade opens at the last close and ends at its stop, its target or the close of the day', () => {
  const p = enter(session(), 4, 'LONG', cfg); assert.deepEqual([p.e, p.min, +p.tp.toFixed(4), +p.sl.toFixed(4)], [100, 585, 101, 99.5]); near(mark(session(), 4, p, cfg).made, -0.0005); assert.equal(mark(session(), 4, p, cfg).open, true);
  const up = session({ 600: { h: 101.5 } }), down = session({ 600: { l: 99 }, 605: { h: 102 } }); assert.equal(mark(up, 6, p, cfg).open, true); const m = mark(up, 7, p, cfg); assert.deepEqual([m.open, m.reason, m.exitMin], [false, 'Target', 600]); near(m.made, 0.0095);
  const d = mark(down, 78, p, cfg); assert.equal(d.reason, 'Stop'); near(d.made, -0.0055); const s = enter(session(), 4, 'SHORT', cfg); assert.ok(s.tp < s.e && s.sl > s.e); assert.equal(mark(down, 7, s, cfg).reason, 'Target');
  assert.equal(mark(session(), 78, p, cfg).reason, 'End of day'); assert.equal(mark(session(), 77, p, cfg).open, true);
});
test('whoever trades exactly like the rules ends level with them', () => {
  const days = groupDays(simulate({ sessions: 60, seed: 5 })), c = { ...cfg, multiplier: 5, cash: null, slipEntry: 0.25 }, g = new Gex(c), res = runBacktest(days, g, c).filter(r => r.result === 'TRADED' && !/wall/.test(r.reason)); assert.ok(res.length > 20);
  for (const r of res) { const b = days.get(r.date), i = b.findIndex(x => x.min === r.entryMin) + 1, p = enter(b, i, r.direction, c), m = mark(b, b.length, p, c); assert.equal(m.reason, r.reason); near(m.made, ruled(r, c)); assert.ok(Math.abs(ruled(r, c) * r.entry * 5 - r.dollars) < 0.02, 'the same money as in the backtest'); }
  assert.equal(ruled({ result: 'NO_BREAKOUT' }, c), 0); assert.equal(ruled(undefined, c), 0); near(costs(5000, { ...c, costPerTrade: 25 }), 0.001);
});
test('the score compares the same days and does not call luck a win', () => {
  const r = (y, rule, i = 0) => ({ d: `2026-03-${String(i + 1).padStart(2, '0')}`, m: 'BTC', y, r: rule, s: y ? 'LONG' : null }); let s = score([r(0.01, -0.005), r(0, 0.01)]); near(s.you, 0.01); near(s.rules, 0.005); assert.deepEqual([s.n, s.traded, s.won, s.gap, verdict(s)], [2, 1, 1, null, 'few']);
  s = score([0.01, -0.01, 0.01, -0.01, 0.01].map((y, i) => r(y, 0, i))); near(s.gap.mean, 0.002); near(s.gap.hi - s.gap.mean, 2.776 * Math.sqrt(0.00012) / Math.sqrt(5)); assert.equal(verdict(s), 'luck');
  assert.equal(verdict(score(Array.from({ length: 30 }, (_, i) => r(0.008 + (i % 3) / 1000, -0.002, i)))), 'better'); assert.equal(verdict(score(Array.from({ length: 30 }, (_, i) => r(-0.005, (i % 2) / 1000, i)))), 'worse');
});
test('what the browser kept is read with care', () => { const ok = { d: '2026-03-02', m: 'BTC', y: 0.01, r: 0, s: 'LONG' }; assert.deepEqual(clean([ok, { ...ok, y: '1' }, { ...ok, d: 'x' }, { ...ok, s: 'UP' }, { ...ok, m: 5 }, { ...ok, r: 7 }, null, { ...ok, s: null, y: 0 }]), [ok, { ...ok, s: null, y: 0 }]); assert.deepEqual(clean('x'), []); assert.equal(clean(Array(1200).fill(ok)).length, 1000); });
