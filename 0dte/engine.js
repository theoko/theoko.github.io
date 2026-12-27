// 0DTE Research Lab — the ORB + GEX backtester, running entirely in the browser.
// A port of the Python research engine's decision logic: same opening range, same trigger,
// same filters, same bar-by-bar exits. tests/0dte.test.mjs checks it against output from the
// Python original on the same bars.
import { csvObjects } from '../assets/lib/csv.js';
import { range } from './range.js';
import { KINDS, NONE, known, newsName, newsOn } from './news.js';
import { against, priors } from './prior.js';

export const DEFAULTS = Object.freeze({
  orbStart: 570, orbEnd: 584,            // 9:30–9:44, minutes after midnight New York
  breakoutStart: 585, noEntryAfter: 615, // watch from 9:45, no new entries after the 10:15 bar
  eodClose: 955,                         // flat by 15:55
  targetPct: 0.010, stopPct: 0.005,
  chopThreshold: 1e9,                    // net GEX above this is treated as a chop regime
  direction: 'SHORT',                    // 'SHORT' | 'LONG' | null for both
  directionalGex: false,                 // short only in negative gamma, long only in positive
  maxOrbRange: 30,                       // points, null for no cap
  maxOrbPct: null,                       // the same cap as a share of the price, for markets whose price has moved a lot
  fill: 'close',                         // 'close': fill at the trigger bar's close. 'level': fill at the ORB level, as the
                                         // original did. The bar has already closed past the level by then, so 'level' books
                                         // a price that was no longer available and shows a profit even on random data.
  slipEntry: 0.25,                       // points of slippage added to the fill
  wallOffset: 1.0,                       // exit this far before a wall
  pointsFrom: 2500,                      // both are points of an index. Below this price they shrink with it, or they would be larger than the stop of a $40 share
  contracts: 1, multiplier: 5,           // MES: $5 a point
  cash: null,                            // dollars put into every trade; replaces contracts and multiplier when set
  costPerTrade: 0,                       // round trip, dollars
  proxyLookback: 20, gexMaxStaleDays: 4, // `skipNews` and `prior`, what has to have come before the day (prior.js), stand here only when they are set
});

// ---------- time ----------
const nyFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
const offCache = new Map();
/** Minutes New York is ahead of UTC at this instant (-300 or -240), cached per UTC hour. */
function nyOffset(ms) {
  const hour = Math.floor(ms / 36e5);
  let o = offCache.get(hour);
  if (o === undefined) {
    const p = Object.fromEntries(nyFmt.formatToParts(hour * 36e5).map(x => [x.type, x.value]));
    o = (Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute) - hour * 36e5) / 6e4;
    offCache.set(hour, o);
  }
  return o;
}
export function nyParts(ms) {
  const d = new Date(ms + nyOffset(ms) * 6e4);
  return { date: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes(), dow: d.getUTCDay() };
}
export const hhmm = m => m == null ? '' : `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const dayNo = iso => Date.parse(iso + 'T00:00:00Z') / 864e5;
const words = o => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', ...o }), FULL = words({ day: 'numeric', year: 'numeric' }), MONTH = words({ year: 'numeric' }), SHORT = words({ day: 'numeric' });
/** 2026-12-22 is "Dec 22, 2026" and 2026-12 is "Dec 2026", in one piece on every line. A year or a quarter stays as it is. */
export const when = d => (d.length === 10 ? FULL.format(Date.parse(d)) : /^\d{4}-\d\d$/.test(d) ? MONTH.format(Date.parse(d)) : d).replaceAll(' ', '\u00a0');
/** The days under a chart, where there is little room: "Dec 22", or "Dec 2026" when they go over most of a year. */
export const axis = l => { const f = l.length && Date.parse(l.at(-1)) - Date.parse(l[0]) > 300 * 864e5 ? MONTH : SHORT; return l.map(d => f.format(Date.parse(d))); };

// ---------- bars ----------
export function makeBar(ms, o, h, l, c) { const p = nyParts(ms); return { ms, date: p.date, min: p.min, o, h, l, c }; }

export function groupDays(bars) {
  const m = new Map();
  for (const b of bars) { let d = m.get(b.date); if (!d) m.set(b.date, d = []); d.push(b); }
  return new Map([...m].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)));
}

/** All sessions but the one that still runs at `now`: it has no close yet, so nothing may be counted from it. Later days can only come from a file, and they count. */
export function closed(days, now) { const t = nyParts(now); return new Map([...days].filter(([d]) => d !== t.date || t.min >= 960)); }

// ---------- GEX ----------
const pick = (o, names) => { for (const k of Object.keys(o)) if (names.includes(k.toLowerCase().trim())) return k; };
/** Gamma exposure per day: real rows where a file has them, otherwise a price-action proxy. */
export class Gex {
  constructor(cfg = DEFAULTS) { this.cfg = cfg; this.rows = null; this.dates = []; this.avgRange = new Map(); }

  load(text) {
    const raw = csvObjects(text);
    if (!raw.length) throw new Error('The GEX file has no data rows.');
    const names = { date: ['date'], net: ['net_gex', 'net_gex_$m', 'total_net_gex', 'net gex'], cw: ['call_wall', 'call_wall_strike', 'callwall'], pw: ['put_wall', 'put_wall_strike', 'putwall'] };
    const k = Object.fromEntries(Object.entries(names).map(([n, v]) => [n, pick(raw[0], v)]));
    if (!k.date || !k.net) throw new Error('The GEX file needs at least the columns date and net_gex.');
    const inMillions = k.net.toLowerCase().includes('$m');
    const num = v => v === '' || v == null || !Number.isFinite(+v) ? NaN : +v;
    let rows = raw.map(r => ({ date: isoDate(r[k.date]), net: num(r[k.net]) * (inMillions ? 1e6 : 1), cw: k.cw ? num(r[k.cw]) : NaN, pw: k.pw ? num(r[k.pw]) : NaN })).filter(r => r.date && Number.isFinite(r.net));
    // SPY-scale strikes (a few hundred) are scaled to SPX.
    const med = a => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : NaN; };
    if ([med(rows.map(r => r.cw)), med(rows.map(r => r.pw))].some(m => m > 0 && m < 1500)) rows = rows.map(r => ({ ...r, cw: r.cw * 10, pw: r.pw * 10 }));
    this.rows = new Map(rows.map(r => [r.date, r]));   // a repeated date keeps its last row
    this.dates = [...this.rows.keys()].sort();
    return this.rows.size;
  }

  /** Rows are end-of-day snapshots, so day D may only see a row dated strictly before D. No lookahead. */
  asOf(date) {
    let lo = 0, hi = this.dates.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (this.dates[mid] < date) lo = mid + 1; else hi = mid; }
    if (!lo) return null;
    const prior = this.dates[lo - 1];
    return dayNo(date) - dayNo(prior) > this.cfg.gexMaxStaleDays ? null : prior;
  }

  prepare(days) {
    const list = [];
    for (const [date, bars] of days) {
      if (bars.length < 4) continue;
      const o = bars[0].o, hi = Math.max(...bars.map(b => b.h)), lo = Math.min(...bars.map(b => b.l));
      const back = list.slice(Math.max(0, list.length - this.cfg.proxyLookback));
      this.avgRange.set(date, back.length < 5 ? 1 : back.reduce((s, x) => s + x, 0) / back.length);
      list.push((hi - lo) / o * 100);
    }
  }

  metrics(date, spot, orbHigh, orbLow) {
    const prior = this.rows && this.asOf(date);
    if (prior) {
      const r = this.rows.get(prior);
      return { net: r.net, callWall: r.cw > 0 ? r.cw : spot * 1.005, putWall: r.pw > 0 ? r.pw : spot * 0.995, source: 'file' };
    }
    const avg = this.avgRange.get(date) ?? 1;
    const ratio = avg > 0 ? (spot > 0 ? (orbHigh - orbLow) / spot * 100 : 0) / avg : 1;
    const net = ratio < 0.6 ? 2.5e9 : ratio < 0.8 ? 1.2e9 : ratio < 1 ? 5e8 : ratio < 1.3 ? -2e8 : -1.5e9;
    const off = avg / 100 * spot * 0.6;
    return { net, callWall: orbHigh + off, putWall: orbLow - off, source: 'proxy' };
  }
}
function isoDate(v) {
  const s = String(v).trim();
  let m = s.match(/^(\d{4})-(\d\d)-(\d\d)/); if (m) return m[0];
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); if (m) return `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`;
  m = s.match(/^(\d{4})(\d\d)(\d\d)$/); return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

// ---------- one day ----------
export function buildOrb(bars, cfg = DEFAULTS) {
  const w = bars.filter(b => b.min >= cfg.orbStart && b.min <= cfg.orbEnd);
  return w.length ? { high: Math.max(...w.map(b => b.h)), low: Math.min(...w.map(b => b.l)) } : null;
}

const points = (n, price, cfg) => n * Math.min(1, price / (cfg.pointsFrom || 0));   // settings from before pointsFrom have the same points at every price
/** The price that an order gets: worse than the one on the screen, by 0.25 points or by 0.01% of the price where that is less. `sg` is 1 for buying and -1 for selling short. */
export const filled = (price, sg, cfg = DEFAULTS) => price + sg * points(cfg.slipEntry, price, cfg);
const round2 = x => Math.round((x + Number.EPSILON) * 100) / 100;

export function simulateDay(bars, orb, gex, date, cfg = DEFAULTS, facts = null) {
  const g = gex.metrics(date, bars[0].o, orb.high, orb.low);
  const later = bars.filter(b => b.min >= cfg.breakoutStart);
  if (!later.length) return null;
  const out = { date, result: '', direction: null, orbHigh: orb.high, orbLow: orb.low, orbRange: orb.high - orb.low, netGex: g.net, gexSource: g.source, callWall: g.callWall, putWall: g.putWall, entry: null, exit: null, entryMin: null, exitMin: null, reason: null, points: 0, dollars: 0, spotOpen: bars[0].o, spotClose: bars[bars.length - 1].c };

  // Trigger: a bar CLOSE beyond the opening range, no later than the cutoff bar.
  let trig = null;
  for (const b of later) {
    if (b.min > cfg.noEntryAfter) break;
    if (b.c > orb.high) { trig = b; out.direction = 'LONG'; out.entry = filled(cfg.fill === 'level' ? orb.high : b.c, 1, cfg); break; }
    if (b.c < orb.low) { trig = b; out.direction = 'SHORT'; out.entry = filled(cfg.fill === 'level' ? orb.low : b.c, -1, cfg); break; }
  }
  if (!trig) return { ...out, result: 'NO_BREAKOUT' };
  out.entryMin = trig.min;

  if (cfg.skipNews && newsOn(date).length) return { ...out, result: 'FILTERED', reason: `News day: ${newsName(date)}` };
  const before = cfg.prior && against(cfg.prior, facts, out.direction); if (before) return { ...out, result: 'FILTERED', reason: `Before: ${before}` };
  if (g.net > cfg.chopThreshold) return { ...out, result: 'GEX_FILTERED', reason: 'Net GEX above the chop threshold' };
  const long = out.direction === 'LONG';
  if (cfg.direction && out.direction !== cfg.direction) return { ...out, result: 'FILTERED', reason: `${out.direction} blocked` };
  if (cfg.directionalGex && (long ? g.net < 0 : g.net > 0)) return { ...out, result: 'FILTERED', reason: `${out.direction} against the gamma sign` };
  if (cfg.maxOrbRange && out.orbRange > cfg.maxOrbRange) return { ...out, result: 'FILTERED', reason: `Opening range over ${cfg.maxOrbRange} points` };
  if (cfg.maxOrbPct && out.orbRange > cfg.maxOrbPct * bars[0].o) return { ...out, result: 'FILTERED', reason: `Opening range over ${+(cfg.maxOrbPct * 100).toFixed(2)}% of the price` };

  const { sl, tp, tpWhy } = aims(out, cfg);
  return { ...out, ...leave(bars, trig.min, { e: out.entry, long, tp, sl, tpWhy }, cfg), result: 'TRADED', tp, sl };
}
/** Where a trade { entry, direction, callWall, putWall } gets out: the stop, and the target or the gamma wall before it. */
export function aims({ entry: e, direction, callWall, putWall }, cfg = DEFAULTS) {
  const long = direction === 'LONG', sg = long ? 1 : -1, sl = e * (1 - sg * cfg.stopPct), far = e * (1 + sg * cfg.targetPct), wall = long ? callWall : putWall;
  const atWall = long ? e < wall && wall <= far : e > wall && wall >= far; return { sl, tp: atWall ? wall - sg * points(cfg.wallOffset, wall, cfg) : far, tpWhy: atWall ? (long ? 'Target at call wall' : 'Target at put wall') : 'Target' };
}
/** How a position that opened at the close of the bar `min` ends, and what it makes. `way` is one of manage.js, or null for the rule as it is. A stop that moves counts from the next bar on, since nobody knows what came first inside this one. */
export function leave(bars, min, { e, long, tp, sl, tpWhy = 'Target' }, cfg = DEFAULTS, way = null) {
  const last = bars[bars.length - 1], out = { exit: last.c, exitMin: last.min, reason: 'Last bar' }, end = (exit, reason, b) => Object.assign(out, { exit, reason, exitMin: b.min });
  const first = sl, near = (a, b) => (long ? Math.max(a, b) : Math.min(a, b)); let best = e;
  for (const b of bars) {
    if (b.min <= min || b.min < cfg.breakoutStart) continue;
    if (way?.out && b.min >= way.out) { end(b.o, 'Time', b); break; }
    if (long ? b.l <= sl : b.h >= sl) { end(long ? Math.min(sl, b.o) : Math.max(sl, b.o), sl === first ? 'Stop' : 'Moved stop', b); break; }   // stop first: the conservative order. A bar that opens past the stop fills there, since the stop's own price is gone
    if (!way?.free && (long ? b.h >= tp : b.l <= tp)) { end(tp, tpWhy, b); break; }
    if (b.min >= cfg.eodClose) { end(b.c, 'End of day', b); break; }
    if (way) { best = near(best, long ? b.h : b.l); if (way.trail) sl = near(sl, long ? best - e * way.trail : best + e * way.trail); if (way.even && Math.abs(best - e) >= e * way.even) sl = near(sl, e); }
  }
  const pts = (long ? 1 : -1) * (out.exit - e); return { ...out, points: round2(pts), dollars: round2(pts * (cfg.cash ? cfg.cash / e : cfg.multiplier * cfg.contracts) - cfg.costPerTrade) };
}

// ---------- full run ----------
export function runBacktest(days, gex, cfg = DEFAULTS) {
  gex.cfg = cfg; gex.prepare(days);
  const out = [], facts = priors(days);
  for (const [date, bars] of days) {
    if (bars.length < 4) continue;   // three bars of range and one that can break it, so that a session counts from 9:50 on
    const orb = buildOrb(bars, cfg);
    if (!orb || orb.high <= orb.low) continue;
    const r = simulateDay(bars, orb, gex, date, cfg, facts.get(date));
    if (r) out.push({ ...r, prior: facts.get(date) });
  }
  return out;
}

/** What the trades of a run add up to. The deepest fall counts from the money at the start, so it is never smaller than the loss in total. Sharpe is a year's worth over all sessions, and a day without a trade counts as zero. The original takes the days with a trade alone and calls 252 of them a year, which flatters rules that trade seldom. */
export function summarize(results) {
  const t = results.filter(r => r.result === 'TRADED'), pnl = t.map(r => r.dollars), n = pnl.length;
  const count = k => results.filter(r => r.result === k).length;
  const s = { days: results.length, trades: n, noBreakout: count('NO_BREAKOUT'), gexFiltered: count('GEX_FILTERED'), filtered: count('FILTERED') };
  if (!n) return { ...s, total: 0, avg: 0, winRate: 0, avgWin: 0, avgLoss: 0, profitFactor: null, sharpe: null, maxDrawdown: 0, ci: null, equity: [] };
  const sum = a => a.reduce((x, y) => x + y, 0), wins = pnl.filter(p => p > 0), losses = pnl.filter(p => p <= 0), total = sum(pnl), avg = total / n;
  const sd = n > 1 ? Math.sqrt(sum(pnl.map(p => (p - avg) ** 2)) / (n - 1)) : 0;
  const each = total / results.length, swing = Math.sqrt((sum(pnl.map(p => (p - each) ** 2)) + (results.length - n) * each ** 2) / (results.length - 1));
  let c = 0, peak = 0, dd = 0; const equity = pnl.map(p => { c += p; peak = Math.max(peak, c); dd = Math.min(dd, c - peak); return c; });
  return { ...s, total, avg, winRate: wins.length / n, avgWin: wins.length ? sum(wins) / wins.length : 0, avgLoss: losses.length ? sum(losses) / losses.length : 0,
    profitFactor: sum(losses) !== 0 ? Math.abs(sum(wins) / sum(losses)) : null, sharpe: swing > 0 ? each / swing * Math.sqrt(252) : null, maxDrawdown: dd,
    ci: sd > 0 ? range(avg, sd, n) : null, equity };
}

/** The settings with one of them changed at a time. A change that changes nothing, such as no cap where there is none, is left out. */
export function sweepGrid(base) {
  const v = (label, o) => ({ label, cfg: { ...base, ...o } }), rng = base.maxOrbRange;
  const g = [v('Your settings', {})];
  for (const x of [0.6, 0.8, 1.2, 1.5]) g.push(v(`Stop ${(base.stopPct * x * 100).toFixed(2)}%`, { stopPct: base.stopPct * x }));
  for (const x of [0.5, 0.7, 1.5, 2]) g.push(v(`Target ${(base.targetPct * x * 100).toFixed(2)}%`, { targetPct: base.targetPct * x }));
  if (rng) { g.push(v(`Opening range ≤ ${Math.round(rng * .8)}`, { maxOrbRange: Math.round(rng * .8) }), v(`Opening range ≤ ${Math.round(rng * 1.2)}`, { maxOrbRange: Math.round(rng * 1.2) }), v('No opening-range cap', { maxOrbRange: null })); }
  if (base.maxOrbPct) { const p = x => (base.maxOrbPct * x * 100).toFixed(2); g.push(v(`Opening range ≤ ${p(.8)}%`, { maxOrbPct: base.maxOrbPct * .8 }), v(`Opening range ≤ ${p(1.2)}%`, { maxOrbPct: base.maxOrbPct * 1.2 }), v('No opening-range cap', { maxOrbPct: null })); }
  for (const d of ['SHORT', 'LONG', null]) if (d !== base.direction) g.push(v(d ? `${d[0]}${d.slice(1).toLowerCase()} only` : 'Both directions', { direction: d }));
  g.push(base.skipNews ? v('News days too', { skipNews: false }) : v('Skip news days', { skipNews: true }));
  if (base.prior) g.push(v('Whatever came before', { prior: null })); else g.push(v('Only with the trend', { prior: { trend: 'with' } }), v('Only against the trend', { prior: { trend: 'against' } }));
  g.push(v('Only with the sign of gamma', { direction: null, directionalGex: true }), v('No gamma limit', { chopThreshold: Infinity }), v('No filters at all', { chopThreshold: Infinity, direction: null, directionalGex: false, maxOrbRange: null, maxOrbPct: null, skipNews: false, prior: null }));
  const all = c => JSON.stringify({ skipNews: false, prior: null, ...c }); return g.filter((x, i) => !i || all(x.cfg) !== all(base));   // settings without the key take the days with news too
}

/** The lengths of the opening range that the page compares, in minutes, and the length that a rule has. */
export const LENGTHS = [5, 15, 30, 60], rangeMinutes = cfg => cfg.orbEnd - cfg.orbStart + 1;
/** The rule with an opening range of so many minutes. It waits for a break as long as before, now from the end of that range on. */
export const ranged = (cfg, mins) => ({ ...cfg, orbEnd: cfg.orbStart + mins - 1, breakoutStart: cfg.orbStart + mins, noEntryAfter: cfg.orbStart + mins + cfg.noEntryAfter - cfg.breakoutStart });
/** The rule with each other length that bars of `step` minutes can show. */
export const otherRanges = (cfg, step = 5, more = []) => [...new Set([...LENGTHS, ...more])].filter(v => v !== rangeMinutes(cfg) && v % step === 0).sort((a, b) => a - b).map(v => ({ mins: v, label: `Opening range of ${v} minutes`, cfg: ranged(cfg, v) }));

// ---------- 3:30 bull put spread ----------
/** Return from the 15:30 price to the close for each session that has both. */
export function lateReturns(days) {
  const out = [];
  for (const [date, bars] of days) {
    const at = bars.find(b => b.min === 930), last = bars.filter(b => b.min >= 930 && b.min < 960).pop();
    if (at && last && last.min > 930) out.push({ date, p330: at.o, close: last.c, ret: last.c / at.o - 1 });
  }
  return out;
}
const cdf = x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989422804014327 * Math.exp(-x * x / 2), p = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - p : p; };
/** Black and Scholes price of a put with half an hour left, as a share of the spot price. `vol` is a yearly rate such as 0.5, and the market of the option never closes. */
export function halfHourPut(cushion, vol) { const k = 1 - cushion, sd = vol * Math.sqrt(0.5 / 8760); if (!(sd > 0)) return Math.max(k - 1, 0); const d1 = (-Math.log(k) + sd * sd / 2) / sd; return k * cdf(sd - d1) - cdf(-d1); }
/** The spread sold at a price made from each day's volatility reading, and what it paid back. `late` holds { date, ret }, `vols` a Map of day to percent a year. Amounts are shares of the width. */
export function pricedSpread(late, vols, cushion, width, times = 1) {
  const rows = late.filter(x => vols.has(x.date)).map(x => { const v = vols.get(x.date) / 100 * times, credit = (halfHourPut(cushion, v) - halfHourPut(cushion + width, v)) / width, loss = Math.min(Math.max(-(x.ret + cushion), 0), width) / width; return { date: x.date, credit, loss, net: credit - loss }; }), n = rows.length; if (!n) return null;
  const mean = k => rows.reduce((s, r) => s + r[k], 0) / n, net = mean('net'), sd = n > 1 ? Math.sqrt(rows.reduce((s, r) => s + (r.net - net) ** 2, 0) / (n - 1)) : 0; return { n, rows, credit: mean('credit'), loss: mean('loss'), net, ci: range(net, sd, n) };
}
/** Loss given breach for a spread `width` wide with the short strike `cushion` out of the money (both as fractions of spot). */
export function spreadExpectancy(rets, cushion, width) {
  const depth = rets.map(r => Math.min(Math.max(-(r + cushion), 0), width)), n = depth.length;
  const expLoss = depth.reduce((a, b) => a + b, 0) / n / width;
  return { n, pBreach: depth.filter(d => d > 0).length / n, pMax: depth.filter(d => d >= width).length / n, breakeven: expLoss, ev: credit => credit - expLoss };
}

// ---------- summaries for the dashboard ----------
/** How often each value of `key` appears, most frequent first. */
export function tally(rows, key) { const m = new Map(); for (const r of rows) m.set(r[key], (m.get(r[key]) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); }
/** Quantile with linear interpolation between the two nearest values. */
export function quantile(values, q) { const s = [...values].sort((a, b) => a - b); if (!s.length) return null; const p = (s.length - 1) * q, i = Math.floor(p); return s[i] + ((s[i + 1] ?? s[i]) - s[i]) * (p - i); }
export const lateStats = rets => (rets.length ? { n: rets.length, mean: rets.reduce((a, b) => a + b, 0) / rets.length, p5: quantile(rets, 0.05), worst: Math.min(...rets) } : null);
/** Share of sessions that closed above a short strike `c` below the 3:30 price. */
export const byCushion = (rets, cushions) => cushions.map(c => { const wins = rets.filter(r => r > -c).length; return { c, wins, n: rets.length, rate: rets.length ? wins / rets.length : 0 }; });
export function byWeekday(late, c) { return ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day, i) => { const l = late.filter(x => new Date(x.date + 'T12:00Z').getUTCDay() === i + 1), wins = l.filter(x => x.ret > -c).length; return { day, n: l.length, wins, rate: l.length ? wins / l.length : null }; }).filter(x => x.n); }
/** Equal-width bins from the lowest to the highest value; the highest value falls in the last bin. */
export function histogram(values, bins) { const lo = Math.min(...values), hi = Math.max(...values), w = (hi - lo) / bins || 1, out = Array.from({ length: bins }, (_, i) => ({ from: lo + i * w, to: lo + (i + 1) * w, n: 0 })); for (const v of values) out[Math.min(bins - 1, Math.floor((v - lo) / w))].n++; return out; }
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], SIDE = { LONG: 'Long', SHORT: 'Short' };
const TRAIT = { result: r => r.result, side: r => SIDE[r.direction] || null, reason: r => (r.result === 'TRADED' ? r.reason : null), day: r => DAY[new Date(r.date + 'T00:00Z').getUTCDay()], news: r => (known(r.date) ? newsOn(r.date).map(k => KINDS[k].name).concat(newsOn(r.date).length ? [] : NONE) : null) };
const of = (k, r) => [TRAIT[k](r)].flat().filter(Boolean);   // a day can have two kinds of news
/** What the trade log can be narrowed by: [key, label, [[value, sessions]]]. */
export const logFilters = all => [['result', 'Result'], ['side', 'Side'], ['reason', 'Exit'], ['day', 'Day'], ['news', 'News']].map(([k, label]) => { const m = new Map(); for (const r of all) for (const v of of(k, r)) m.set(v, (m.get(v) || 0) + 1); const l = [...m]; return [k, label, k === 'day' ? l.sort((a, b) => DAY.indexOf(a[0]) - DAY.indexOf(b[0])) : l.sort((a, b) => b[1] - a[1])]; }).filter(x => x[2].length);
/** Choices of one kind add up, and different kinds narrow each other. A kind with nothing chosen does not count. */
export const pickLog = (all, on) => all.filter(r => Object.entries(on).every(([k, s]) => !s?.size || of(k, r).some(v => s.has(v))));
/** How many sessions each choice of one kind has under what is chosen of the other kinds: a Map from choice to number. With only the traded days shown, “Monday” counts the traded Mondays. */
export const logCounts = (all, on, key) => new Map(logFilters(pickLog(all, { ...on, [key]: null })).find(x => x[0] === key)?.[2]);
