import test from 'node:test'; import assert from 'node:assert/strict';
import { at, big, cash, compact, joined, money, nextOpen, runs, session, signed, span } from '../0dte/live.js'; import * as E from '../0dte/engine.js'; import { cause, patience, simulate, stream } from '../0dte/data.js';

const iso = ms => new Date(ms).toISOString(), days = E.groupDays(simulate({ sessions: 260, seed: 3, end: Date.parse('2026-12-01') })), any = { ...E.DEFAULTS, direction: null, maxOrbRange: null, chopThreshold: Infinity };
/** A session of made-up bars from closes: each bar opens where the last one closed. */
const made = (closes, open = 100) => { let o = open; return closes.map((c, i) => { const b = { min: 570 + 5 * i, date: '2026-01-05', o, h: Math.max(o, c), l: Math.min(o, c), c }; o = c; return b; }); };

test('the page decides exactly what the backtest decides, with every kind of rule', () => {
  let trades = 0, skipped = 0;
  for (const rules of [any, {}, { directionalGex: true, direction: null }, { cash: 10000, maxOrbRange: null, maxOrbPct: 0.004, costPerTrade: 3 }]) for (const [date, bars] of days) {
    const cfg = { ...E.DEFAULTS, ...rules }, g = { net: (Math.round(bars[0].o) % 7 - 3) * 1e9, callWall: Math.ceil(bars[0].o / 25) * 25, putWall: Math.floor(bars[0].o / 25) * 25 }, r = E.simulateDay(bars, E.buildOrb(bars, cfg), { metrics: () => ({ ...g }) }, date, cfg), s = session({ date, bars, cfg, gamma: g });
    assert.equal(s.state, 'done'); assert.equal(!!s.trade, r.result === 'TRADED'); if (s.trade) { trades++; assert.deepEqual([s.trade.dollars, s.trade.exit, s.trade.tp, s.trade.sl, s.trade.open], [r.dollars, r.exit, r.tp, r.sl, false]); } else if (r.entryMin) { skipped++; assert.match(s.title, /breakout skipped$/); assert.ok(s.why); }
  }
  assert.ok(trades > 200 && skipped > 200);
});
test('what the engine wrote during the day never changes afterwards', () => {
  for (const [date, bars] of [...days].slice(0, 60)) { const whole = session({ date, bars, cfg: any }).log.map(l => l.text); for (let n = 1; n < bars.length; n += 4) { const l = session({ date, bars: bars.slice(0, n), min: bars[n].min + 1, cfg: any }).log.map(x => x.text); assert.deepEqual(l, whole.slice(0, l.length)); } }
});
test('from the first price to the end: each state, what comes next, and how far a breakout is', () => {
  const bars = made([101, 99, 100, 100.5, 102, 102.5, 102.2]), f = b => ({ ...b, min: b.min + 5, o: b.c, h: b.c, l: b.c }), go = (n, min, forming = null, cfg = any) => session({ date: '2026-01-05', bars: bars.slice(0, n), forming, min, cfg });
  assert.equal(go(0, 571).state, 'before'); const a = go(0, 571, bars[0]); assert.deepEqual([a.state, a.next.min], ['building', 585]);
  const w = go(4, 591, f(bars[3])); assert.deepEqual([w.state, w.next.min], ['waiting', 620]); assert.match(w.checks[2].text, /^Above 101\.00 \(\+0\.50%\) or below 99\.00 \(−1\.49%\), by 10:20$/);
  assert.match(go(4, 591, { ...f(bars[3]), c: 101.5 }).checks[2].text, /above it now\. The bar has to close there/);
  const o = go(5, 596, f(bars[4])); assert.deepEqual([o.state, o.trade.open, o.trade.long, o.trade.since, o.next.min, o.why], ['open', true, true, 595, 960, 'The rule bought, so it gains when the price rises.']); assert.equal(o.trade.dollars, -0.05, 'the entry is 0.01% of this price worse');
  const quiet = made(Array(20).fill(100.2)); assert.equal(session({ date: 'x', bars: quiet.slice(0, 10), min: 620, cfg: any }).title, 'No breakout'); assert.equal(session({ date: 'x', bars: quiet.slice(0, 9), min: 616, cfg: any }).state, 'waiting');
  const wide = go(3, 586, null, { ...any, maxOrbPct: 0.01 }); assert.deepEqual([wide.state, wide.title, wide.checks[1].state], ['done', 'No trade today', 'no']); assert.match(wide.why, /wider than 1% of the price/); assert.equal(go(2, 581, null).state, 'building');
  const late = session({ date: 'x', bars: bars.slice(5), min: 601, cfg: any }); assert.equal(late.title, 'No opening range');
});
test('the bar that is still open can end a trade, and a trade that ended so stays ended that way', () => {
  const bars = made([101, 99, 100, 102]), base = { date: '2026-01-05', bars, min: 592, cfg: any }, was = session(base).trade, bar = (h, l, c) => ({ min: 590, date: '2026-01-05', o: 102, h, l, c });
  const live = session({ ...base, forming: bar(102.4, 101.8, 102.3) }).trade; assert.equal(live.open, true); assert.ok(live.dollars > 0 && live.risks > 0);
  const up = session({ ...base, forming: bar(104, 102, 103.5) }); assert.deepEqual([up.trade.open, up.trade.reason, up.state], [false, 'Target', 'done']); assert.equal(up.trade.exit, was.tp);
  const both = { ...base, min: 596, bars: [...bars, bar(104, 100, 101)] }; assert.equal(session(both).trade.reason, 'Stop', 'a closed bar with both counts as the stop'); const kept = session({ ...both, before: up.trade }); assert.equal(kept.trade.reason, 'Target', 'but the target was seen first'); assert.equal(kept.log.at(-1).text, up.log.at(-1).text);
});
test('with single trades only, a page that opens after the stop was touched does not fill it at the first trade it hears', () => {
  const bars = made([101, 99, 100, 102]), base = { date: '2026-01-05', bars, min: 592, cfg: any }, sl = session(base).trade.sl, tick = { min: 590, date: '2026-01-05', o: 98, h: 98, l: 98, c: 98 }, open = joined(tick, bars.at(-1)); assert.ok(sl > 98 && sl < 102);
  const t = session({ ...base, forming: open }).trade; assert.deepEqual([t.reason, t.exit], ['Stop', sl]); assert.deepEqual([open.o, open.h, open.l, open.c], [102, 102, 98, 98]);
  assert.equal(joined(tick, bars.at(-2)), tick, 'the bar before it is not here yet'); assert.equal(joined(tick), tick);
});
test('a day ends with its last candle and not with the clock', () => {
  assert.deepEqual([[569], [570], [959, 945], [960, 950], [965, 950], [960, 955], [1200, 955], [965]].map(x => runs(...x)), [false, true, true, true, true, false, false, false]);
  const bars = made([101, 99, 100, 102, ...Array(74).fill(102.2)]), go = (n, min) => session({ date: '2026-01-05', bars: bars.slice(0, n), min, cfg: any }), said = s => s.log.map(l => l.text).join(' ');
  const cut = go(77, 965); assert.deepEqual([bars.length, cut.state, cut.trade.open], [78, 'open', true]); assert.doesNotMatch(said(cut), /Session closed|end of the day/, 'the price of 15:55 is not the close');
  const whole = go(78, 965); assert.deepEqual([whole.state, whole.trade.open], ['done', false]); assert.match(said(whole), /Session closed at 102\.20/);
  const quiet = made(Array(78).fill(100.2)), early = session({ date: 'x', bars: quiet.slice(0, 6), min: 965, cfg: any }); assert.equal(early.state, 'waiting'); assert.doesNotMatch(said(early), /No bar closed outside/, 'nobody saw the bars from 10:00 to 10:20');
});
test('gamma: a limit, a sign, a wall as the target, and no rule without a reading', () => {
  const bars = made([101, 99, 100, 102]), go = (gamma, cfg = {}) => session({ date: '2026-01-05', bars, min: 591, cfg: { ...any, ...cfg }, gamma }), g = net => ({ net, callWall: 103, putWall: 90 });
  const w = go(g(-2e6)); assert.deepEqual([w.trade.tp, w.trade.wall], [103 - 103 / 2500, true]); assert.equal(go(null).trade.wall, false); assert.match(go(null, { directionalGex: true }).checks.at(-1).text, /its rule is off/); assert.equal(go(null, { directionalGex: true }).state, 'open');
  const below = go(null, { chopThreshold: -2e9 }); assert.deepEqual([below.state, below.checks.at(-1).state], ['open', 'off'], 'a limit below zero is such a rule too'); assert.match(go(g(-1e9), { chopThreshold: -2e9 }).why, /1,000 million is over the limit of −\u2060\$2,000 million/);
  const sign = go(g(-2e6), { directionalGex: true }); assert.deepEqual([sign.state, sign.checks.at(-1).state], ['done', 'no']); assert.match(sign.why, /Gamma is negative, and long trades need it positive/); const limit = go(g(3e9), { chopThreshold: 1e9 }); assert.match(limit.why, /\+\$3,000 million is over the limit of \+\$1,000 million/);
});
test('time and numbers', () => {
  const late = new AbortController(); late.abort(); assert.equal(cause(late.signal.reason), 'no answer in time', 'what a browser says there is for programmers'); for (const m of ['Failed to fetch', 'network error', 'Load failed', 'The network connection was lost.', 'NetworkError when attempting to fetch resource.', 'Error in input stream']) assert.equal(cause(new TypeError(m)), 'no answer', 'Chrome, Safari and Firefox'); assert.equal(cause(new Error('HTTP 503')), 'HTTP 503');
  assert.equal(iso(nextOpen(Date.parse('2026-12-25T20:00Z'))), '2026-12-28T14:30:00.000Z'); assert.equal(iso(nextOpen(Date.parse('2026-07-01T12:00Z'))), '2026-07-01T13:30:00.000Z'); assert.equal(iso(nextOpen(Date.parse('2026-07-01T13:30Z'))), '2026-07-02T13:30:00.000Z'); assert.equal(iso(nextOpen(Date.parse('2026-12-23T21:00Z'))), '2026-12-28T14:30:00.000Z'); assert.equal(iso(nextOpen(Date.parse('2026-12-24T12:00Z'))), '2026-12-28T14:30:00.000Z'); assert.equal(iso(at('2026-12-22', 615)), '2026-12-22T15:15:00.000Z');
  assert.deepEqual([8130e3, 192e3, 59e3, -5, 3 * 864e5 + 5e6].map(span), ['2 h 15 min', '3:12', '0:59', '0:00', '3 days 1 h']); assert.deepEqual([0.0051, -0.0051, -0.00001].map(x => signed(x)), ['+0.51%', '−0.51%', '0.00%']); assert.equal(cash(1234.5), '+$1,234.50');
  assert.deepEqual([cash(-1234.5), money(-55), compact(-1.2e6), big(-2e6)], ['−\u2060$1,234.50', '−\u2060$55', '−\u2060$1.2M', '−\u2060$2 million'], 'no line ends between a minus and its dollar sign');
});
test('the line to the exchange: prices, a break, a quiet line, and an end', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); const open = [], got = [], states = []; class Socket { constructor(url) { this.url = url; this.sent = []; open.push(this); } send(x) { this.sent.push(x); } close() { this.closed = true; } }
  const k = (c, x = false) => ({ data: JSON.stringify({ e: 'kline', k: { t: 3e5, o: '1', h: '3', l: '0.5', c: String(c), x } }) }), end = stream({ market: 'BTC', source: 'Binance', Socket, onBar: b => got.push(b), onState: s => states.push(s) }); assert.match(open[0].url, /^wss:\/\/data-stream\.binance\.vision\/ws\/btcusdt@kline_5m$/);
  open[0].onmessage(k(2)); open[0].onmessage({ data: 'not json' }); open[0].onmessage({ data: '{"result":null}' }); open[0].onmessage(k(2.5, true)); assert.deepEqual(got, [[3e5, 1, 3, 0.5, 2, false], [3e5, 1, 3, 0.5, 2.5, true]]); assert.deepEqual(states, ['live']);
  open[0].onclose(); assert.deepEqual(states, ['live', 'lost']); assert.equal(open.length, 1); t.mock.timers.tick(patience(0)); assert.equal(open.length, 2); open[1].onerror(); t.mock.timers.tick(patience(0)); assert.equal(open.length, 2, 'the second pause is longer'); t.mock.timers.tick(patience(1)); assert.equal(open.length, 3); assert.deepEqual(states, ['live', 'lost'], 'one break is told once');
  open[2].onmessage(k(2)); assert.equal(states.at(-1), 'live'); t.mock.timers.tick(45000); assert.equal(states.at(-1), 'lost', 'a line that says nothing is lost too'); assert.ok(open[2].closed); end(); t.mock.timers.tick(1e6); assert.equal(open.length, 3); assert.equal(patience(20), 60000);
  const cb = []; stream({ market: 'ETH', source: 'Coinbase', Socket, onBar: b => cb.push(b) }); const s = open.at(-1); s.onopen(); assert.deepEqual(JSON.parse(s.sent[0]), { type: 'subscribe', product_ids: ['ETH-USD'], channels: ['ticker'] });
  const tick = (price, time) => s.onmessage({ data: JSON.stringify({ type: 'ticker', price, time }) }); tick('10', '2026-01-05T15:01:00Z'); tick('12', '2026-01-05T15:02:00Z'); tick('9', '2026-01-05T15:03:00Z'); tick('11', '2026-01-05T15:05:01Z'); s.onmessage({ data: '{"type":"subscriptions"}' });
  const m = Date.parse('2026-01-05T15:00Z'); assert.deepEqual(cb, [[m, 10, 10, 10, 10, false], [m, 10, 12, 10, 12, false], [m, 10, 12, 9, 9, false], [m + 3e5, 11, 11, 11, 11, false]]);
});
