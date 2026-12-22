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

const session = b => { const p = nyParts(b.ms); return p.dow && p.dow !== 6 && b.min >= 570 && b.min < 960; };

async function binance(from, to, step, onProgress) {
  const out = [];
  for (let t = from; t < to;) {
    const rows = await getJson(`https://data-api.binance.vision/api/v3/klines?symbol=BTCUSDT&interval=${step / 6e4}m&startTime=${t}&limit=1000`);
    if (!Array.isArray(rows) || !rows.length) break;
    for (const k of rows) out.push(makeBar(k[0], +k[1], +k[2], +k[3], +k[4]));
    t = rows[rows.length - 1][0] + step;
    onProgress?.(Math.min(1, (t - from) / (to - from)));
  }
  return out;
}
async function coinbase(from, to, step, onProgress) {
  const out = [];
  for (let t = from; t < to; t += 300 * step) {
    const e = Math.min(to, t + 299 * step);
    const rows = await getJson(`https://api.exchange.coinbase.com/products/BTC-USD/candles?granularity=${step / 1000}&start=${new Date(t).toISOString()}&end=${new Date(e).toISOString()}`);
    for (const [s, l, h, o, c] of rows) out.push(makeBar(s * 1000, o, h, l, c));
    onProgress?.(Math.min(1, (e - from) / (to - from)));
    await new Promise(r => setTimeout(r, 130));   // public limit is about 10 requests a second
  }
  return out.sort((a, b) => a.ms - b.ms);
}

/** Real BTC candles, cut to New York stock-market hours on weekdays. Falls back from Binance to Coinbase. */
export async function btcBars({ days = 60, step = 3e5, now = Date.now(), onProgress } = {}) {
  const from = Math.floor((now - days * 864e5) / step) * step;
  const errors = [];
  for (const [name, get] of [['Binance BTC/USDT', binance], ['Coinbase BTC-USD', coinbase]]) {
    try {
      const bars = (await get(from, now, step, onProgress)).filter(b => b.ms + step <= now).filter(session);   // closed bars only
      if (bars.length) return { bars, source: name };
      errors.push(`${name}: no candles`);
    } catch (e) { errors.push(`${name}: ${e.message}`); }
  }
  throw new Error('No exchange answered: ' + errors.join('; '));
}
