// Several shares on one scale, from the weekly prices in year.js. Pure functions, no DOM.
import { between, yearOf } from './year.js';
/** How many shares one chart holds. */
export const MOST = 4;
const middle = l => { const s = [...l].sort((a, b) => a - b), k = s.length >> 1; return s.length ? (s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2) : null; };
/** The largest fall from an earlier high, as a fraction at or below zero. Weeks without a price are passed over. */
export function worstFall(prices) { let top = 0, worst = 0; for (const p of prices) if (p > 0) { top = Math.max(top, p); worst = Math.min(worst, p / top - 1); } return worst; }
/** How far the price goes from one week to the next in a week in the middle, up or down. Only weeks that follow each other count. */
export function usualWeek(prices) { const l = []; for (let i = 1; i < prices.length; i++) if (prices[i] > 0 && prices[i - 1] > 0) l.push(Math.abs(prices[i] / prices[i - 1] - 1)); return l.length < 10 ? null : middle(l); }
/**
 * `list` holds { t, file } with the file of the first letter of t. Gives { days, lines: [{ t, v, change, fall, week }] }, where v is how far the share has come since the first
 * week in which every one of them had a price, as a fraction. Null when they have fewer than ten weeks in common.
 */
export function sideBySide(list) {
  const all = list.map(({ t, file }) => ({ t, y: yearOf(file, t) })); if (!all.length || all.some(x => !x.y)) return null;
  const at = all.map(({ y }) => new Map(y.list.map((x, i) => [x.day, { price: x.price, line: between(y.list, i) }]))), shared = all[0].y.list.map(x => x.day).filter(d => at.every(m => m.has(d)));
  const first = shared.findIndex(d => at.every(m => m.get(d).price)), days = first < 0 ? [] : shared.slice(first); if (days.length < 10) return null;
  return { days, lines: all.map(({ t }, k) => { const p = days.map(d => at[k].get(d)), base = p[0].price, real = p.map(x => x.price), v = p.map(x => x.line / base - 1); return { t, v, change: v.at(-1), fall: worstFall(real), week: usualWeek(real) }; }) };
}
/** "NVDA,AMD,SPY" in an address: the first is the company of the page, the others stand beside it. A name such as "Foo, Inc" is not a list. */
export function listOf(arg) { return /^[A-Z][A-Z.\-]{0,6}(,[A-Z][A-Z.\-]{0,6})+$/i.test(arg || '') ? [...new Set(arg.toUpperCase().split(',').map(t => t.replace('.', '-')))].slice(0, MOST) : null; }
/** Moves labels apart that would lie on each other: the places in the order they came, at least `gap` from each other and inside `lo` to `hi`. */
export function apart(places, gap, lo, hi) {
  const l = places.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y); for (let i = 0; i < l.length; i++) l[i].y = Math.max(l[i].y, i ? l[i - 1].y + gap : lo);
  for (let i = l.length - 1; i >= 0; i--) l[i].y = Math.min(l[i].y, i === l.length - 1 ? hi : l[i + 1].y - gap); const out = []; for (const x of l) out[x.i] = x.y; return out;
}
