// How bad the same trades can run: the next ones drawn by luck from those of the backtest, thousands of times. No DOM.
import { quantile } from './engine.js';
import { rng } from './data.js';

/** Where a list of results ends, its deepest fall from the highest point so far (counted from zero on), and the most losses in a row. */
export function run(list) { let end = 0, top = 0, fall = 0, row = 0, most = 0; for (const x of list) { end += x; if (end > top) top = end; if (top - end > fall) fall = top - end; if (x < 0) { if (++row > most) most = row; } else row = 0; } return { end, fall, row: most }; }

/** The next trades. `bad` is what one run in twenty reaches or goes beyond, `below` the share of runs that end with a loss. */
export function ahead(list, { next = 100, runs = 5000, seed = 1 } = {}) {
  if (list.length < 10) return null; const rnd = rng(seed), l = [], one = new Array(next); for (let i = 0; i < runs; i++) { for (let k = 0; k < next; k++) one[k] = list[Math.floor(rnd() * list.length)]; l.push(run(one)); }
  const of = (k, q) => quantile(l.map(x => x[k]), q); return { next, runs, fall: { mid: of('fall', 0.5), bad: of('fall', 0.95) }, row: { mid: Math.round(of('row', 0.5)), bad: Math.round(of('row', 0.95)) }, end: { low: of('end', 0.05), mid: of('end', 0.5), high: of('end', 0.95) }, below: l.filter(x => x.end < 0).length / runs, falls: l.map(x => x.fall) };
}
/** The same trades in another order. The end stays the same, the way there does not. `deeper` is the share of orders that fell further than the real one. */
export function orders(list, { runs = 5000, seed = 2 } = {}) {
  if (list.length < 10) return null; const rnd = rng(seed), l = [...list], real = run(list).fall, falls = []; for (let i = 0; i < runs; i++) { for (let k = l.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [l[k], l[j]] = [l[j], l[k]]; } falls.push(run(l).fall); }
  return { real, mid: quantile(falls, 0.5), deeper: falls.filter(x => x > real + 1e-9).length / runs, runs };
}
/** The account of which a fall is a given share. */
export const account = (fall, share) => fall / share;
/** The exact chance of at least `k` losses in a row among `n` trades that are lost with chance `q` each. */
export function rowChance(n, k, q) { if (k < 1) return 1; const at = new Array(k).fill(0); at[0] = 1; let hit = 0; for (let i = 0; i < n; i++) { const alive = at.reduce((s, x) => s + x, 0); hit += at[k - 1] * q; for (let j = k - 1; j > 0; j--) at[j] = at[j - 1] * q; at[0] = alive * (1 - q); } return hit; }
