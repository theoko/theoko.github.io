// Where bars come from: a seeded simulator, or live BTC candles from public exchange APIs.
import { makeBar, nyParts } from './engine.js';
import { getJson } from '../assets/lib/dom.js';

export function rng(seed) {
  let a = seed | 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

/** Simulated index sessions: 5-minute bars, U-shaped intraday volatility, calm and stressed regimes. No drift, so no built-in edge. */
export function simulate({ sessions = 250, seed = 7, start = 6000, end = Date.now() } = {}) {
  const r = rng(seed), gauss = () => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };
  const dates = [];
  for (let ms = Math.floor(end / 864e5) * 864e5 - 864e5; dates.length < sessions; ms -= 864e5) { const d = new Date(ms).getUTCDay(); if (d && d !== 6) dates.unshift(ms); }
  const bars = []; let px = start, vol = 0.009;
  for (const day of dates) {
    vol = Math.min(0.03, Math.max(0.004, vol * Math.exp(0.18 * gauss()) * (0.009 / vol) ** 0.12));
    px *= Math.exp(vol * 0.4 * gauss());
    const open = day + (nyParts(day + 14.5 * 36e5).min === 570 ? 14.5 : 13.5) * 36e5;   // 9:30 in New York, either side of DST
    for (let i = 0; i < 78; i++) {
      const u = (i - 38.5) / 38.5, shape = 0.55 + 0.6 * u * u + 2.2 * Math.exp(-i / 3), sd = vol / Math.sqrt(78) * shape;
      const o = px; let hi = o, lo = o;
      for (let k = 0; k < 6; k++) { px *= Math.exp(sd / Math.sqrt(6) * gauss()); hi = Math.max(hi, px); lo = Math.min(lo, px); }
      const q = x => Math.round(x * 100) / 100;
      bars.push(makeBar(open + i * 3e5, q(o), q(hi), q(lo), q(px)));
    }
  }
  return bars;
}

/** The New York weekdays from the one that holds `from` to the one that holds `now`, newest first. */
export function weekdays(from, now) { const out = []; for (let ms = Date.parse(nyParts(now).date + 'T00:00Z'), first = Date.parse(nyParts(from).date + 'T00:00Z'); ms >= first; ms -= 864e5) { const d = new Date(ms).getUTCDay(); if (d && d !== 6) out.push(new Date(ms).toISOString().slice(0, 10)); } return out; }
const STEP = 3e5, inSession = b => b.min >= 570 && b.min < 960, wait = ms => new Promise(r => setTimeout(r, ms));
// 13:30 to 21:00 UTC holds 9:30 to 16:00 in New York in summer and in winter: 90 candles, one request a session.
const span = day => [Date.parse(day + 'T13:30Z'), Date.parse(day + 'T21:00Z') - STEP];
export const MARKETS = { BTC: { name: 'Bitcoin', binance: 'BTCUSDT', coinbase: 'BTC-USD' }, ETH: { name: 'Ether', binance: 'ETHUSDT', coinbase: 'ETH-USD' } };
const FEEDS = [
  ['Binance', 24, 0, async (m, day) => { const [a, b] = span(day), rows = await getJson(`https://data-api.binance.vision/api/v3/klines?symbol=${m.binance}&interval=5m&startTime=${a}&endTime=${b}&limit=100`); if (!Array.isArray(rows)) throw new Error('no candles'); return rows.map(k => [k[0], +k[1], +k[2], +k[3], +k[4]]); }],
  ['Coinbase', 2, 230, async (m, day) => { const [a, b] = span(day), rows = await getJson(`https://api.exchange.coinbase.com/products/${m.coinbase}/candles?granularity=300&start=${new Date(a).toISOString()}&end=${new Date(b).toISOString()}`); return rows.map(([t, l, h, o, c]) => [t * 1000, o, h, l, c]); }],   // its public limit is about 10 requests a second
];
/** Runs `fn` over the items, `n` at a time. The first error stops the rest. */
export async function several(items, n, fn, gap = 0) { let i = 0, bad = null; await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length && !bad) { const k = i++; try { await fn(items[k], k); } catch (e) { bad ||= e; } if (gap) await wait(gap); } })); if (bad) throw bad; }
/**
 * Real five-minute candles of the New York stock-market session on weekdays, closed ones only. Sessions in `keep` (a Map of day to rows of [ms, o, h, l, c]) are not asked for again,
 * and finished sessions are added to it. Falls back from Binance to Coinbase.
 * An exchange that has answered and then stops is asked again after a pause, because both allow only so many questions a minute.
 */
export async function candles({ market = 'BTC', days = 60, now = Date.now(), onProgress, keep = new Map(), get, rest = 20000 } = {}) {
  const m = MARKETS[market], all = weekdays(now - days * 864e5, now), errors = [], today = nyParts(now).date;
  for (const [name, n, gap, ask] of get ? [['Test', 4, 0, get]] : FEEDS) {
    const got = new Map(), old = keep.source && keep.source !== name ? new Map() : keep, need = all.filter(d => !old.has(d)); let done = 0;
    try {
      // What arrives goes into `keep` at once, so a download that is cut short goes on from there the next time.
      const store = (d, rows) => { if (d < today && rows.length) { keep.source = name; keep.set(d, rows); } };
      const patient = async d => { for (let k = 1; ; k++) try { return await ask(m, d); } catch (e) { if (!done || k === 3) throw e; onProgress?.(done / need.length, true); await wait(rest * k); } };
      await several(need, n, async d => { const rows = (await patient(d)).filter(r => r[0] + STEP <= now).sort((a, b) => a[0] - b[0]); got.set(d, rows); if (old === keep) store(d, rows); onProgress?.(++done / need.length); }, gap);
      if (old !== keep) { keep.clear(); for (const [d, rows] of got) store(d, rows); }
      const bars = []; for (const d of [...all].reverse()) for (const r of got.get(d) || old.get(d) || []) { const b = makeBar(...r); if (inSession(b)) bars.push(b); }
      if (bars.length) return { bars, source: `${name} ${market}`, asked: need.length }; errors.push(`${name}: no candles`);
    } catch (e) { errors.push(`${name}: ${e.message}`); }
  }
  throw new Error('No exchange answered: ' + errors.join('; '));
}

/** Candles of whole days, midnight to midnight UTC, weekends included, from `from` to yesterday. Rows of [ms, o, h, l, c], oldest first. */
export async function wholeDays({ market = 'BTC', from, now = Date.now(), get } = {}) {
  const m = MARKETS[market], D = 864e5, end = Math.floor(now / D) * D - 1, errors = [];
  const ways = get ? [['Test', 1000, get]] : [['Binance', 1000, async (a, b) => (await getJson(`https://data-api.binance.vision/api/v3/klines?symbol=${m.binance}&interval=1d&startTime=${a}&endTime=${b}&limit=1000`)).map(k => [k[0], +k[1], +k[2], +k[3], +k[4]])], ['Coinbase', 300, async (a, b) => (await getJson(`https://api.exchange.coinbase.com/products/${m.coinbase}/candles?granularity=86400&start=${new Date(a).toISOString()}&end=${new Date(b).toISOString()}`)).map(([t, l, h, o, c]) => [t * 1000, o, h, l, c])]];
  for (const [name, n, ask] of ways) try {
    const rows = []; for (let a = Date.parse(from + 'T00:00Z'); a < end; a += n * D) rows.push(...await ask(a, Math.min(a + n * D - 1, end))); if (rows.length) return rows.sort((a, b) => a[0] - b[0]); errors.push(`${name}: no candles`);
  } catch (e) { errors.push(`${name}: ${e.message}`); }
  throw new Error('No exchange answered: ' + errors.join('; '));
}

/** Deribit's volatility index (DVOL) at the last full hour before a half hour of the New York day, in percent a year, for each day it exists. `at` is that minute: 3:30 PM, or 570 for the open at 9:30. It starts in March 2021. */
export async function volatility({ market = 'BTC', days, keep = new Map(), onProgress, get, at = 930 } = {}) {
  const need = days.filter(d => !keep.has(d) && d >= '2021-03-24'), H = 36e5, ask = get || (async (cur, a, b) => (await getJson(`https://www.deribit.com/api/v2/public/get_volatility_index_data?currency=${cur}&start_timestamp=${a}&end_timestamp=${b}&resolution=3600`)).result?.data || []);
  // Forty days of hours fit into one answer.
  const parts = []; for (const d of [...need].sort()) { const p = parts.at(-1); if (p && Date.parse(d) - Date.parse(p[0]) < 40 * 864e5) p.push(d); else parts.push([d]); } let done = 0;
  await several(parts, 3, async p => { const rows = new Map((await ask(market, Date.parse(p[0] + 'T00:00Z'), Date.parse(p.at(-1) + 'T23:00Z'))).map(r => [r[0], r[4]])); for (const d of p) { const summer = Date.parse(d + 'T00:00Z') + (at + 240) * 6e4, half = nyParts(summer).min === at ? summer : summer + H, v = rows.get(half - 1.5 * H); if (v > 0) keep.set(d, v); } onProgress?.(++done / parts.length); }, 120);
  return keep;
}
