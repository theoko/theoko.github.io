// What would have come of buying what stock pickers reported, each time on the first close after the reports were due. Pure functions: the collector, the page and the tests share them.
import { COST, shift } from './backtest.js'; import { KNOWN, PICKER } from './funds.js';

/** Reports are due 45 days after a quarter ends, or on the next trading day. Returns that day and the place of the first close after it, or null when the prices do not reach it. */
export function due(period, days) { const d = shift(period, 45), i = days.findIndex(x => x >= d); return i < 0 || i + 1 >= days.length || days[i] > shift(d, 7) ? null : { day: days[i], buy: i + 1 }; }
/** Before 2023 managers wrote values in thousands of dollars. */
export const unitOf = period => (period < '2022-12-31' ? 1000 : 1);

const word = n => (n || '').toUpperCase().replace(/^THE /, '').split(/[^A-Z0-9]+/)[0];
/**
 * A company gets a new number when it moves, merges or splits in reverse, and the SEC's files then write the old one as XOMXXXX or HONZZZZ. Without this, everyone would seem to sell the old number and to buy the new one.
 * rows: number → { t: its last symbol, name, last: the last day it was seen }. Returns { of: number → the newest number of that company, all: newest number → all of its numbers, oldest first }.
 */
export function families(rows) {
  const by = new Map(), of = new Map(), all = new Map(); for (const [id, r] of rows) { const t = r.t.length > 4 ? r.t.replace(/(XXXX|ZZZZ)$/, '') : r.t; if (!by.has(t)) by.set(t, []); by.get(t).push({ id, ...r }); }
  for (const l of by.values()) { l.sort((a, b) => (a.last < b.last ? 1 : a.last > b.last ? -1 : a.t.length - b.t.length || (a.id < b.id ? -1 : 1))); while (l.length) { const top = l.shift(), mine = [top]; for (let i = 0; i < l.length; i++) if (l[i].id.slice(0, 6) === top.id.slice(0, 6) || word(l[i].name) === word(top.name)) mine.push(...l.splice(i--, 1)); for (const x of mine) of.set(x.id, top.id); all.set(top.id, mine.map(x => x.id).reverse()); } }
  return { of, all };
}

export const BASKETS = {
  held: ['What most stock pickers own', 'The 20 shares that the most stock pickers reported.'],
  bought: ['What most of them just bought', 'The 20 shares that the most stock pickers added as new, less those that sold out.'],
  best: ['Their largest positions', 'The 20 shares that stand most often among the five largest positions of a stock picker.'],
  sold: ['What most of them just sold', 'The 20 shares that the most stock pickers sold out of, less those that added them as new.'],
};
/** Twice as many are kept, because some no longer trade on the day of the purchase. The first twenty that do are bought. */
export const SIZE = 20, SPARE = 40;

/** The baskets that one quarter's reports lead to. before may be null, and then only the two baskets that need no earlier quarter come back. */
export function baskets(before, after, { size = SPARE, least = 3 } = {}) {
  const A = after.list.managers, isPicker = m => after.count[m] >= PICKER.min && after.count[m] <= PICKER.max && after.worth[m] >= PICKER.value, pickers = new Set(A.map((_, m) => m).filter(isPicker)), n = new Map(), at = k => { let x = n.get(k); if (!x) n.set(k, x = { own: 0, best: 0, opened: 0, closed: 0, value: 0 }); return x; }, large = new Map();
  for (const [k, s] of after.shares) { if (s.fund) continue; for (const [m, c] of s.own) if (pickers.has(m)) { const x = at(k), v = c * s.price; x.own++; x.value += v; if (!large.has(m)) large.set(m, []); large.get(m).push([v, k]); } }
  for (const l of large.values()) for (const [, k] of l.sort((a, b) => b[0] - a[0]).slice(0, 5)) at(k).best++;
  if (before) {
    const place = new Map(before.list.managers.map((m, i) => [m.id, i])), was = A.map(m => place.get(m.id) ?? -1), now = new Map(was.map((b, a) => [b, a]).filter(x => x[0] >= 0));
    // A share whose number changed looks sold and bought at once, so a number that only one of the two quarters knows does not count.
    for (const [k, s] of after.shares) { const b = before.shares.get(k); if (s.fund || !b) continue; for (const m of s.own.keys()) if (pickers.has(m) && was[m] >= 0 && !b.own.has(was[m])) at(k).opened++; for (const o of b.own.keys()) { const m = now.get(o); if (m !== undefined && pickers.has(m) && !s.own.has(m)) at(k).closed++; } }
  }
  const top = f => [...n].map(([k, x]) => [k, f(x), x.value]).filter(x => x[1] >= least).sort((a, b) => b[1] - a[1] || b[2] - a[2] || (a[0] < b[0] ? -1 : 1)).slice(0, size).map(([k, c]) => [k, c]);
  return { pickers: pickers.size, held: top(x => x.own), best: top(x => x.best), ...(before && { bought: top(x => x.opened - x.closed), sold: top(x => x.closed - x.opened) }) };
}
/** The ten largest shares of each known fund with their part of the ten. Exchange-traded funds stay out. */
export function copies(after, { size = 10 } = {}) {
  const A = after.list.managers, out = {}; for (const [label, re] of KNOWN) {
    const m = A.map((_, i) => i).filter(i => re.test(A[i].name) && after.count[i]).sort((x, y) => after.worth[y] - after.worth[x])[0]; if (m === undefined) continue;
    const l = []; for (const [k, s] of after.shares) { const c = !s.fund && s.own.get(m); if (c) l.push([k, c * s.price]); } l.sort((a, b) => b[1] - a[1]); const ten = l.slice(0, size), sum = ten.reduce((a, x) => a + x[1], 0); if (ten.length >= 3) out[label] = ten.map(([k, v]) => [k, v / sum]);
  }
  return out;
}

/**
 * One account that follows a list of shares from quarter to quarter. steps: [{ i, l: [[key, weight]] }], where i is the day of the purchase.
 * price(key, i) gives the closing prices of a share that trades around day i, 0 where there is none. A share without a price within ten days is passed over, and the first `size` of the list that have one are bought.
 * What stops trading keeps its last price until the next purchase. Returns the value for every day from the first purchase, and each quarter by itself.
 */
export function follow(steps, price, n, { cost = COST, size = SIZE } = {}) {
  if (!steps.length) return null; const value = [1], quarters = [], bought = []; let held = new Map(), missing = 0, asked = 0;
  steps.forEach(({ i, l }, s) => {
    const to = Math.min(n - 1, steps[s + 1]?.i ?? n - 1), have = []; for (const [k, w] of l) { if (have.length === size) break; asked++; const a = price(k, i); let j = i; if (a) while (j < Math.min(i + 10, n) && !a[j]) j++; if (!a || !a[j] || j >= to) { missing++; continue; } have.push({ k, w, a, from: j, last: a[j], base: a[j] }); } bought.push(have.map(h => h.k));
    const sum = have.reduce((x, h) => x + h.w, 0), start = value.at(-1); if (!sum) { for (let d = i + 1; d <= to; d++) value.push(start); held = new Map(); quarters.push({ i, to, r: 0, n: 0, turn: 0 }); return; }
    for (const h of have) h.w /= sum; let turn = 0; const goal = new Map(have.map(h => [h.k, h.w])); for (const k of new Set([...goal.keys(), ...held.keys()])) turn += Math.abs((goal.get(k) || 0) - (held.get(k) || 0)); turn /= 2;
    const paid = start * (1 - cost * (s ? turn : 0.5)); for (let d = i + 1; d <= to; d++) { let v = 0; for (const h of have) { if (d > h.from && h.a[d]) h.last = h.a[d]; v += h.w * h.last / h.base; } value.push(paid * v); }
    const end = have.map(h => [h.k, h.w * h.last / h.base]), all = end.reduce((x, e) => x + e[1], 0); held = new Map(end.map(([k, v]) => [k, v / all])); quarters.push({ i, to, r: value.at(-1) / start - 1, n: have.length, turn });
  });
  return { from: steps[0].i, value, quarters, bought, missing, asked };
}
const mean = l => l.reduce((a, b) => a + b, 0) / l.length;
/** An account next to an index over the same days: both as a year's return, the quarters it won, and the range that the average gap would have if the quarters had come in another mix. Runs of two quarters are drawn together. */
export function against(f, index, { draws = 2000 } = {}) {
  const full = f.quarters.filter(q => q.to - q.i > 40), gap = full.map(q => q.r - (index[q.to] / index[q.i] - 1)), years = (f.value.length - 1) / 252, last = f.from + f.value.length - 1, a = f.value.at(-1), b = index[last] / index[f.from]; let seed = 20260814, range = null; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  if (gap.length >= 8) { const d = []; for (let k = 0; k < draws; k++) { const l = []; while (l.length < gap.length) { const at = Math.floor(rnd() * gap.length); l.push(gap[at], gap[(at + 1) % gap.length]); } d.push(mean(l.slice(0, gap.length))); } d.sort((x, y) => x - y); range = [d[Math.floor(draws * 0.025)], d[Math.floor(draws * 0.975)]]; }
  return { value: a, market: b, year: a ** (1 / years) - 1, marketYear: b ** (1 / years) - 1, quarters: full.length, won: gap.filter(x => x > 0).length, gap: gap.length ? mean(gap) : null, range };
}
/** What the numbers allow one to say. */
export const verdict = s => (!s.range ? 'early' : s.range[0] > 0 ? 'better' : s.range[1] < 0 ? 'worse' : 'same');
