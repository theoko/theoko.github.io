// Live BTC and ETH option chains from Deribit's public API. No key, readable from the browser.
import { getJson } from './dom.js';
const MON = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 };
/** "BTC-26MAR27-82000-C" -> parts. Deribit options expire at 08:00 UTC. */
export function parseName(n) { const m = n.match(/^(\w+)-(\d{1,2})([A-Z]{3})(\d\d)-(\d+(?:d\d+)?)-([CP])$/); return m && m[3] in MON ? { expiry: Date.UTC(2000 + +m[4], MON[m[3]], +m[2], 8), K: +m[5].replace('d', '.'), type: m[6] === 'C' ? 'call' : 'put' } : null; }
export function parseChain(json) {
  const rows = []; for (const r of json.result || []) { const p = parseName(r.instrument_name); if (!p || !(r.underlying_price > 0)) continue; const u = r.underlying_price; rows.push({ ...p, iv: r.mark_iv > 0 ? r.mark_iv / 100 : null, oi: r.open_interest || 0, F: u, mark: (r.mark_price || 0) * u, bid: r.bid_price ? r.bid_price * u : null, ask: r.ask_price ? r.ask_price * u : null, vol: r.volume_usd || 0 }); }
  return rows;
}
export async function chain(cur = 'BTC') {
  const [c, i] = await Promise.all([getJson(`https://www.deribit.com/api/v2/public/get_book_summary_by_currency?currency=${cur}&kind=option`), getJson(`https://www.deribit.com/api/v2/public/get_index_price?index_name=${cur.toLowerCase()}_usd`)]);
  const now = Date.now(), rows = parseChain(c).filter(r => r.expiry > now); if (!rows.length) throw new Error('Deribit sent no options'); return { spot: i.result.index_price, rows, at: now };
}
const pdf = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
/** Dealer gamma per strike in dollars for a 1% move, with the usual assumption that dealers are long calls and short puts. */
export function gammaByStrike(rows, spot, now) {
  const m = new Map(); for (const r of rows) { const T = (r.expiry - now) / 31536e6; if (!(r.iv > 0) || !(T > 0) || !r.oi) continue; const v = r.iv * Math.sqrt(T), g = pdf((Math.log(spot / r.K) + v * v / 2) / v) / (spot * v), x = g * r.oi * spot * spot * 0.01, o = m.get(r.K) || { K: r.K, call: 0, put: 0 }; r.type === 'call' ? (o.call += x) : (o.put -= x); m.set(r.K, o); }
  const list = [...m.values()].map(o => ({ ...o, net: o.call + o.put })).sort((a, b) => a.K - b.K);
  return { list, net: list.reduce((s, o) => s + o.net, 0), callWall: list.length ? list.reduce((a, b) => (b.call > a.call ? b : a)).K : null, putWall: list.length ? list.reduce((a, b) => (b.put < a.put ? b : a)).K : null };
}
/** Net gamma if the price stood somewhere else, and the nearest price at which its sign changes. Null when it keeps one sign within the span. */
export function gammaProfile(rows, spot, now, { span = 0.25, steps = 50 } = {}) {
  const points = Array.from({ length: steps + 1 }, (_, i) => spot * (1 - span + 2 * span * i / steps)).map(p => ({ p, net: gammaByStrike(rows, p, now).net })), at = [];
  for (let i = 1; i < points.length; i++) { const a = points[i - 1], b = points[i]; if (a.net * b.net < 0) at.push(a.p + (b.p - a.p) * a.net / (a.net - b.net)); }
  return { points, flip: at.length ? at.reduce((a, b) => (Math.abs(b - spot) < Math.abs(a - spot) ? b : a)) : null };
}
