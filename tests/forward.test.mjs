import test from 'node:test'; import assert from 'node:assert/strict';
import { DEFAULTS, groupDays, makeBar, runBacktest, Gex } from '../0dte/engine.js'; import { rng } from '../0dte/data.js';
import { LEAST, anyLuck, clean, firstFrom, firstSession, freeze, judge, odds, promise, replay, weeks } from '../0dte/forward.js';

const CFG = { ...DEFAULTS, direction: null, chopThreshold: Infinity, directionalGex: false, maxOrbRange: null, maxOrbPct: null, cash: 10000, costPerTrade: 0 };
/** Weekday sessions that break out at 9:45 and then run up by `win` or down by `loss`, made up. */
function sessions(from, n, wins, { win = 0.02, loss = 0.02 } = {}) {
  const bars = [], days = []; for (let ms = Date.parse(from + 'T14:30Z'), i = 0; i < n; ms += 864e5) { const wd = new Date(ms).getUTCDay(); if (!wd || wd === 6) continue; const day = new Date(ms).toISOString().slice(0, 10), open = ms - (day >= '2025-03-09' && day < '2025-11-02' ? 36e5 : 0), up = wins(i++), at = (k, o, c) => bars.push(makeBar(open + k * 3e5, 600 * o, 600 * Math.max(o, c), 600 * Math.min(o, c), 600 * c)); days.push(day);
    at(0, 100, 100.1); at(1, 100.1, 99.9); at(2, 99.9, 100); at(3, 100, 100.2); for (let k = 4; k < 78; k++) { const f = x => 100.2 * (1 + (up ? win : -loss) * Math.min(1, x / 20)); at(k, f(k - 4), f(k - 3)); } }
  return { days: groupDays(bars), dates: days };
}
const run = days => runBacktest(days, new Gex(CFG), CFG);

test('forward: the first session that counts has not begun yet', () => {
  assert.equal(firstSession(Date.parse('2026-01-06T14:00Z')), '2026-01-06'); assert.equal(firstSession(Date.parse('2026-01-06T14:30Z')), '2026-01-07'); assert.equal(firstSession(Date.parse('2026-12-23T21:00Z')), '2026-12-28'); assert.equal(firstSession(Date.parse('2026-01-09T20:00Z')), '2026-01-12'); assert.equal(firstSession(Date.parse('2026-01-10T03:00Z')), '2026-01-12'); assert.equal(firstSession(Date.parse('2026-07-06T13:29Z')), '2026-07-06');
  assert.equal(firstSession(Date.parse('2026-12-24T12:00Z')), '2026-12-28', 'before 9:30 on a short day'); assert.deepEqual(['2026-12-23', '2026-12-24', '2026-12-25'].map(firstFrom), ['2026-12-23', '2026-12-28', '2026-12-28']);
});
test('forward: rules without an edge pass at most once in ten times, whatever the number of trades, and more trades help rules that have one', () => {
  const r = rng(4), pnl = Array.from({ length: 300 }, () => (r() < 0.5 ? 60 + 60 * r() : -40 - 30 * r())), mean = pnl.reduce((a, b) => a + b) / pnl.length, flat = pnl.map(x => x - mean); assert.ok(mean > 0);
  const kept = LEAST.map(n => { const o = odds(pnl, n), end = Array.from({ length: 4000 }, () => { let t = 0; for (let k = 0; k < n; k++) t += flat[Math.floor(r() * flat.length)]; return t; }), luck = end.filter(t => t > o.bar).length / end.length; assert.ok(luck > 0.06 && luck < 0.14, `${n}: ${luck}`); assert.ok(Math.abs(o.luck - luck) < 0.03); assert.ok(o.luck <= 0.1); assert.equal(o.low.length, n); assert.ok(o.low.every((x, i) => x <= o.mid[i] && o.mid[i] <= o.high[i])); return o.kept; });
  assert.ok(kept[0] < kept[1] && kept[1] < kept[2]); assert.equal(odds([1, 2], 40), null); assert.ok(Math.abs(anyLuck(3) - 0.271) < 1e-9);
});
test('forward: a test survives being saved, and wrong data does not', () => {
  const { days } = sessions('2025-01-06', 40, i => i % 2), t = freeze({ id: 'x', market: 'BTC', cfg: CFG, results: run(days), least: 40, now: Date.parse('2025-03-03T20:00Z') }), back = clean(JSON.parse(JSON.stringify([t, { id: 5 }, null, { ...t, market: 'XYZ' }, { ...t, least: 9999 }]))); assert.equal(back.length, 1); assert.deepEqual(back[0], t); assert.equal(t.cfg.chopThreshold, null); assert.equal(t.from, '2025-03-04'); assert.equal(t.was.trades, 40); assert.equal(t.was.pnl.length, 40); assert.deepEqual(clean('x'), []);
});
const TEST = (wins, least, from) => { const { days } = sessions('2024-10-01', 60, i => i % 5 < 3); return { id: 'x', market: 'BTC', cfg: JSON.parse(JSON.stringify({ ...CFG, chopThreshold: null })), least, from, was: promise(run(days)) }; };
test('forward: a test that was frozen when every price had the same points is judged as before, and a new one by its price', () => {
  const { days, dates } = sessions('2025-01-06', 12, () => true), cheap = new Map([...days].map(([d, l]) => [d, l.map(b => ({ ...b, o: b.o / 1500, h: b.h / 1500, l: b.l / 1500, c: b.c / 1500 }))])), t = TEST(null, 40, dates[0]), { pointsFrom, ...before } = t.cfg, close = cheap.get(dates[0])[3].c, entry = cfg => judge({ ...t, cfg }, cheap, Date.parse('2026-01-05T12:00Z')).results[0].entry;
  assert.equal(pointsFrom, 2500); assert.ok(close > 40 && close < 41); assert.equal(entry(before), close + 0.25); assert.ok(Math.abs(entry(t.cfg) - close * 1.0001) < 1e-9);
});
test('forward: only finished sessions from the first day on count', () => {
  const { days, dates } = sessions('2025-01-06', 30, () => true), t = TEST(null, 40, dates[10]), last = dates.at(-1), noon = Date.parse(last + 'T17:00Z'), closed = Date.parse(last + 'T21:00Z'); assert.equal(judge(t, days, noon).n, 19); const j = judge(t, days, closed); assert.equal(j.n, 20); assert.equal(j.sessions, 20); assert.equal(j.state, 'high'); assert.equal(j.done, false); assert.equal(judge({ ...t, from: '2026-01-05' }, days, closed).state, 'waiting'); assert.equal(weeks(t.was, 40), 8);
});
test('forward: the verdict falls at the chosen trade and later trades do not change it', () => {
  const now = Date.parse('2026-01-05T12:00Z'), won = sessions('2025-01-06', 40, i => i % 5 < 4), a = judge(TEST(null, 40, '2025-01-06'), won.days, now); assert.equal(a.state, 'held'); assert.equal(a.after, 0);
  const then = sessions('2025-01-06', 90, i => i < 40 && i % 5 < 4), b = judge(TEST(null, 40, '2025-01-06'), then.days, now); assert.equal(b.state, 'held'); assert.equal(b.after, 50); assert.equal(b.total, a.total);
  assert.equal(judge(TEST(null, 40, '2025-01-06'), sessions('2025-01-06', 40, i => i % 5 < 1).days, now).state, 'failed'); assert.equal(judge(TEST(null, 40, '2025-01-06'), sessions('2025-01-06', 20, () => false).days, now).state, 'low');
});
test('forward: a replay judges days that the promise has not seen', () => {
  const { days, dates } = sessions('2025-01-06', 100, i => i < 50), now = Date.parse('2026-01-05T12:00Z'), r = replay(days, CFG, dates[50], 40, now); assert.equal(r.test.was.trades, 50); assert.equal(r.test.was.until, dates[49]); assert.equal(r.test.was.winRate, 1); assert.equal(r.now.state, 'failed'); assert.equal(r.now.results[0].date, dates[50]); assert.equal(replay(days, CFG, dates[5], 40, now), null);
});
