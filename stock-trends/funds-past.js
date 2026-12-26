// What would have come of buying what stock pickers reported, each time on the first close after the reports were due. Pure functions: the collector, the page and the tests share them.
import { COST, shift } from './backtest.js'; import { KNOWN, PICKER } from './funds.js';

/** Reports are due 45 days after a quarter ends, or on the next trading day. Returns that day and the place of the first close after it, or null when the prices do not reach it. */
export function due(period, days) { const d = shift(period, 45), i = days.findIndex(x => x >= d); return i < 0 || i + 1 >= days.length || days[i] > shift(d, 7) ? null : { day: days[i], buy: i + 1 }; }
/** Before 2023 managers wrote values in thousands of dollars. */
export const unitOf = period => (period < '2022-12-31' ? 1000 : 1);

/** The quarters that can say something about a day: its own, and at the turn of a quarter both, because some reports of that day count the old shares. */
export const around = day => [...new Set([-5, 0, 5].map(n => { const d = shift(day, n); return new Date(Date.UTC(+d.slice(0, 4), Math.ceil(+d.slice(5, 7) / 3) * 3, 0)).toISOString().slice(0, 10); }))];
/** The days on which a price really fell to a half, a third and so on, as a Set of "number day". `picks` is that of data/funds/past.json: each quarter lists the falls that were no split, and every quarter that can say something has to say so. */
export function fell(picks) {
  const says = (q, c, d) => !!picks[q]?.whole?.some(x => x[0] === c && x[1] === d); return new Set(Object.values(picks).flatMap(p => p.whole || []).filter(([c, d]) => around(d).every(q => says(q, c, d))).map(([c, d]) => `${c} ${d}`));
}

const word = n => (n || '').toUpperCase().replace(/^THE /, '').split(/[^A-Z0-9]+/)[0];
/**
 * A company gets a new number when it moves, merges or splits in reverse, and the SEC's files then write the old one as XOMXXXX or HONZZZZ. Without this, everyone would seem to sell the old number and to buy the new one.
 * rows: number → { t: its last symbol, name, last: the last day it was seen }. Returns { of: number → the newest number of that company, all: newest number → all of its numbers, oldest first }.
 */
export function families(rows) {
  const by = new Map(), of = new Map(), all = new Map(); for (const [id, r] of rows) { const t = r.t.length > 4 ? r.t.replace(/(XXXX|ZZZZ)$/, '') : r.t; if (!by.has(t)) by.set(t, []); by.get(t).push({ id, ...r }); }
  for (const l of by.values()) { l.sort((a, b) => (a.last < b.last ? 1 : a.last > b.last ? -1 : a.t.length - b.t.length || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))); while (l.length) { const top = l.shift(), mine = [top]; for (let i = 0; i < l.length; i++) if (l[i].id.slice(0, 6) === top.id.slice(0, 6) || word(l[i].name) === word(top.name)) mine.push(...l.splice(i--, 1)); for (const x of mine) of.set(x.id, top.id); all.set(top.id, mine.map(x => x.id).reverse()); } }
  return { of, all };
}

export const BASKETS = {
  held: ['What most stock pickers own', 'The 20 shares that the most stock pickers reported.'],
  bought: ['What most of them just bought', 'The 20 shares that the most stock pickers added as new, less those that sold out.'],
  best: ['Their largest positions', 'The 20 shares that stand most often among the five largest positions of a stock picker.'],
  sold: ['What most of them just sold', 'The 20 shares that the most stock pickers sold out of, less those that added them as new.'],
};
/** What the lists have to beat besides the index: the shares in which all managers together have the most money. Without it, a list of giants looks clever whenever giants do well. */
export const GIANTS = 'giants';
/** Twice as many are kept, because some no longer trade on the day of the purchase. The first twenty that do are bought. */
export const SIZE = 20, SPARE = 40;

/** The baskets that one quarter's reports lead to, and the giants next to them. before may be null, and then the two baskets that need an earlier quarter are missing. */
export function baskets(before, after, { size = SPARE, least = 3 } = {}) {
  const A = after.list.managers, isPicker = m => after.count[m] >= PICKER.min && after.count[m] <= PICKER.max && after.worth[m] >= PICKER.value, pickers = new Set(A.map((_, m) => m).filter(isPicker)), n = new Map(), at = k => { let x = n.get(k); if (!x) n.set(k, x = { own: 0, best: 0, opened: 0, closed: 0, value: 0 }); return x; }, large = new Map();
  for (const [k, s] of after.shares) { if (s.fund) continue; for (const [m, c] of s.own) if (pickers.has(m)) { const x = at(k), v = c * s.price; x.own++; x.value += v; if (!large.has(m)) large.set(m, []); large.get(m).push([v, k]); } }
  for (const l of large.values()) for (const [, k] of l.sort((a, b) => b[0] - a[0]).slice(0, 5)) at(k).best++;
  if (before) {
    const place = new Map(before.list.managers.map((m, i) => [m.id, i])), was = A.map(m => place.get(m.id) ?? -1), now = new Map(was.map((b, a) => [b, a]).filter(x => x[0] >= 0));
    // A share whose number changed looks sold and bought at once, so a number that only one of the two quarters knows does not count.
    for (const [k, s] of after.shares) { const b = before.shares.get(k); if (s.fund || !b) continue; for (const m of s.own.keys()) if (pickers.has(m) && was[m] >= 0 && !b.own.has(was[m])) at(k).opened++; for (const o of b.own.keys()) { const m = now.get(o); if (m !== undefined && pickers.has(m) && !s.own.has(m)) at(k).closed++; } }
  }
  const top = f => [...n].map(([k, x]) => [k, f(x), x.value]).filter(x => x[1] >= least).sort((a, b) => b[1] - a[1] || b[2] - a[2] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).slice(0, size).map(([k, c]) => [k, c]);
  const whole = [...after.shares].filter(x => !x[1].fund).map(([k, s]) => [k, Math.round([...s.own.values()].reduce((a, c) => a + c, 0) * s.price / 1e9)]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).slice(0, size);
  return { pickers: pickers.size, [GIANTS]: whole, held: top(x => x.own), best: top(x => x.best), ...(before && { bought: top(x => x.opened - x.closed), sold: top(x => x.closed - x.opened) }) };
}
/** The ten largest shares of each known fund with their part of the ten, in thousandths. Exchange-traded funds stay out. */
export function copies(after, { size = 10 } = {}) {
  const A = after.list.managers, out = {}; for (const [label, re] of KNOWN) {
    const m = A.map((_, i) => i).filter(i => re.test(A[i].name) && after.count[i]).sort((x, y) => after.worth[y] - after.worth[x])[0]; if (m === undefined) continue;
    const l = []; for (const [k, s] of after.shares) { const c = !s.fund && s.own.get(m); if (c) l.push([k, c * s.price]); } l.sort((a, b) => b[1] - a[1]); const ten = l.slice(0, size), sum = ten.reduce((a, x) => a + x[1], 0); if (ten.length >= 3) out[label] = ten.map(([k, v]) => [k, Math.round(1000 * v / sum) / 1000]); // as it is kept in the file, so that a later run counts the same
  }
  return out;
}

/**
 * A known fund from its first report on. Somebody who follows it keeps the old list when a report comes late, so a gap repeats the list before it.
 * lists: one entry per quarter, undefined where the fund had not reported in time. Returns { start, lists, late }, or null when it was silent too often or has stopped.
 */
export function carry(lists, { most = 3, least = 4 } = {}) {
  const start = lists.findIndex(Boolean); if (start < 0 || lists.length - start < least || !lists.slice(-2).some(Boolean)) return null; let late = 0, was = null;
  const out = lists.slice(start).map(l => { if (!l) late++; return (was = l || was); }); return late > most ? null : { start, lists: out, late };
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
    const sum = have.reduce((x, h) => x + h.w, 0), start = value.at(-1); if (!sum) { const turn = held.size ? 0.5 : 0, left = start * (1 - cost * turn); for (let d = i + 1; d <= to; d++) value.push(left); held = new Map(); quarters.push({ i, to, r: left / start - 1, n: 0, turn }); return; }
    for (const h of have) h.w /= sum; let turn = 0; const goal = new Map(have.map(h => [h.k, h.w])); for (const k of new Set([...goal.keys(), ...held.keys()])) turn += Math.abs((goal.get(k) || 0) - (held.get(k) || 0)); turn /= 2;
    const paid = start * (1 - cost * (s ? turn : 0.5)); for (let d = i + 1; d <= to; d++) { let v = 0; for (const h of have) { if (d > h.from && h.a[d]) h.last = h.a[d]; v += h.w * h.last / h.base; } value.push(paid * v); }
    const end = have.map(h => [h.k, h.w * h.last / h.base]), all = end.reduce((x, e) => x + e[1], 0); held = new Map(end.map(([k, v]) => [k, v / all])); quarters.push({ i, to, r: value.at(-1) / start - 1, n: have.length, turn });
  });
  return { from: steps[0].i, value, quarters, bought, missing, asked };
}
const mean = l => l.reduce((a, b) => a + b, 0) / l.length;
/** The value that a Student t variable with df degrees of freedom exceeds with probability p on one side. Found by halving, from the area under the curve. */
export function student(p, df) {
  const f = x => (1 + x * x / df) ** (-(df + 1) / 2), area = (a, b, n = 400) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; };
  const g = u => f(u / (1 - u)) / (1 - u) ** 2, half = (() => { const n = 2000; let s = g(0); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * g(i / n); return s / n / 3; })(); let lo = 0, hi = 200; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (0.5 - area(0, m) / (2 * half) > p) lo = m; else hi = m; } return (lo + hi) / 2;
}
const cut = new Map(), at95 = (df, looks) => { const k = df + '/' + looks; if (!cut.has(k)) cut.set(k, student(0.025 / looks, df)); return cut.get(k); };
/**
 * An account next to an index over the same days: both as a year's return, the quarters it won, and the range around the average gap that chance leaves open.
 * looks: how many accounts are compared side by side. The more there are, the more likely it is that one of them looks special by luck, so the range grows with them.
 */
export function against(f, index, { looks = 1 } = {}) {
  const full = f.quarters.filter(q => q.to - q.i > 40), gap = full.map(q => q.r - (index[q.to] / index[q.i] - 1)), n = gap.length, years = (f.value.length - 1) / 252, last = f.from + f.value.length - 1, a = f.value.at(-1), b = index[last] / index[f.from], m = n ? mean(gap) : null;
  const wide = n >= 8 ? at95(n - 1, looks) * Math.sqrt(gap.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1) / n) : null;
  return { value: a, market: b, year: a ** (1 / years) - 1, marketYear: b ** (1 / years) - 1, quarters: n, won: gap.filter(x => x > 0).length, gap: m, range: wide == null ? null : [m - wide, m + wide] };
}
/** What the numbers allow one to say. */
export const verdict = s => (!s.range ? 'early' : s.range[0] > 0 ? 'better' : s.range[1] < 0 ? 'worse' : 'same');

/** The saved file as accounts that against() can read. A known fund is kept week by week, so its value stands still for the days between. */
export function openPast(d) {
  const quarters = l => l.map(([i, to, r, n, turn]) => ({ i, to, r, n, turn })), n = d.days.length;
  return { ...d, baskets: Object.fromEntries(Object.entries(d.baskets).map(([k, f]) => [k, { ...f, quarters: quarters(f.quarters) }])), funds: Object.entries(d.funds).map(([label, f]) => { const size = n - f.from; return { label, ...f, quarters: quarters(f.quarters), value: Array.from({ length: size }, (_, i) => (i === size - 1 ? f.week.at(-1) : f.week[Math.floor(i / 5)])) }; }), periods: Object.keys(d.picks).sort(), index: { ...d.index, BIG: whole(d.baskets[GIANTS], n) } };
}
/** An account as an index: one value for every day, 1 before it starts. */
const whole = (f, n) => Array.from({ length: n }, (_, i) => (i < f.from ? 1 : f.value[i - f.from]));
/** The quarter whose reports led to a purchase on day i. */
export const periodOf = (d, i) => d.periods.find(p => due(p, d.days)?.buy === i) || null;
