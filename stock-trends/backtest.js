// Backtest of insider purchases. Everything here is pure, so the collector and the page share it and the tests can check it.
// Prices are the closing prices the SEC prints in its fails-to-deliver files, purchases come from its insider data sets. Both are public.

import { mirrored } from './market.js';

/** The table of a tab separated file as objects that hold only the wanted columns. */
export function* tsv(text, want) {
  let at = text.indexOf('\n'); const head = text.slice(0, at).replace(/\r$/, '').split('\t'), cols = want.map(w => head.indexOf(w));
  if (cols.some(c => c < 0)) throw Error('missing column ' + want.filter((_, i) => cols[i] < 0));
  while (at < text.length - 1) { let end = text.indexOf('\n', at + 1); if (end < 0) end = text.length; const f = text.slice(at + 1, end).replace(/\r$/, '').split('\t'); at = end; if (f.length < 2) continue; const o = {}; want.forEach((w, i) => { o[w] = f[cols[i]] || ''; }); yield o; }
}
const MONTHS = { JAN: '01', FEB: '02', MAR: '03', APR: '04', MAY: '05', JUN: '06', JUL: '07', AUG: '08', SEP: '09', OCT: '10', NOV: '11', DEC: '12' };
/** 05-NOV-2026 becomes 2026-11-05. */
export const isoDate = s => { const m = /^(\d{1,2})-([A-Z]{3})-(\d{4})$/i.exec(s.trim()); return m && MONTHS[m[2].toUpperCase()] ? `${m[3]}-${MONTHS[m[2].toUpperCase()]}-${m[1].padStart(2, '0')}` : /^\d{4}-\d\d-\d\d$/.test(s) ? s : ''; };
/** Filers type their ticker by hand: "NYSE: ABC", "abc", "BRK.B", "ABC, ABCW". */
export const cleanTicker = s => { if (/^\W*N\s*\/\s*A\W*$/i.test(s)) return ''; const t = s.toUpperCase().replace(/^[^A-Z]*(?:NYSE(?: AMERICAN| ARCA)?|NASDAQ|AMEX|OTC\w*)\s*[:\-]\s*/, '').trim().split(/[\s,;/()]+/)[0].replace(/[^A-Z]/g, ''); return /^(NONE|NA|NULL|PRIVATE)?$/.test(t) || t.length > 6 ? '' : t; };

/** What a purchase on the market may be: the filing says so, or it says nothing. See deals.js for the letters. */
export const MARKET = ['m', ''], COMPANY = ['o', 'c'];
/** Purchases by officers and directors, added up per company and filing day: those on the market, or those whose `way` is in `ways`. Shares that the same filing also reports as sold at that price do not count, and a trade that several holders of the same shares report counts once. */
export function purchases({ submissions, owners, trades }, { min = 100000, ways = MARKET } = {}) {
  const sub = new Map(), who = new Map(), days = new Map(), sold = new Map(), bought = [], told = new Map();
  for (const s of submissions) if (s.DOCUMENT_TYPE === '4') { const t = cleanTicker(s.ISSUERTRADINGSYMBOL), d = isoDate(s.FILING_DATE); if (t && d) sub.set(s.ACCESSION_NUMBER, { t, d, c: s.ISSUERNAME }); }
  for (const o of owners) { if (!sub.has(o.ACCESSION_NUMBER)) continue; const r = o.RPTOWNER_RELATIONSHIP, x = who.get(o.ACCESSION_NUMBER) || { id: o.RPTOWNERCIK, in: false, top: false }; if (/director|officer/i.test(r)) x.in = true; if (/\b(chief executive|ceo|chief financial|cfo|president|chair)/i.test(o.RPTOWNER_TITLE)) x.top = true; who.set(o.ACCESSION_NUMBER, x); }
  for (const t of trades) {
    if (t.TRANS_CODE === 'S') { const l = sold.get(t.ACCESSION_NUMBER); if (l) l.push(t); else if (sub.has(t.ACCESSION_NUMBER)) sold.set(t.ACCESSION_NUMBER, [t]); }
    if (t.TRANS_CODE === 'P' && t.TRANS_ACQUIRED_DISP_CD === 'A') bought.push(t);
  }
  for (const t of bought) {
    const s = sub.get(t.ACCESSION_NUMBER), w = who.get(t.ACCESSION_NUMBER), n = +t.TRANS_SHARES, p = +t.TRANS_PRICEPERSHARE; if (!s || !w?.in || !(n > 0) || !(p > 0) || /preferred|warrant|note|bond|debenture/i.test(t.SECURITY_TITLE)) continue;
    const other = sold.get(t.ACCESSION_NUMBER), at = other ? other.findIndex(x => mirrored(n, p, +x.TRANS_SHARES, +x.TRANS_PRICEPERSHARE)) : -1; if (at >= 0) { other.splice(at, 1); continue; }
    const left = +t.SHRS_OWND_FOLWNG_TRANS, same = [s.t, t.TRANS_DATE, n, p, t.SHRS_OWND_FOLWNG_TRANS].join('|'); if (left && left !== n && told.has(same) && told.get(same) !== t.ACCESSION_NUMBER) continue; told.set(same, t.ACCESSION_NUMBER); if (!ways.includes(t.way || '')) continue;
    const k = s.t + ' ' + s.d; let g = days.get(k); if (!g) days.set(k, g = { t: s.t, d: s.d, c: s.c, value: 0, shares: 0, who: new Set(), top: false }); g.value += n * p; g.shares += n; g.who.add(w.id); g.top ||= w.top;
  }
  const by = new Map(); for (const g of days.values()) { if (!by.has(g.t)) by.set(g.t, []); by.get(g.t).push(g); }
  const out = []; for (const l of by.values()) { l.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0)); l.forEach((g, i) => { const from = shift(g.d, -30), ids = new Set(); for (let j = i; j >= 0 && l[j].d >= from; j--) for (const x of l[j].who) ids.add(x); if (g.value >= min) out.push({ t: g.t, c: g.c, d: g.d, value: Math.round(g.value), price: g.value / g.shares, buyers: ids.size, top: g.top }); }); }
  return out.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : b.value - a.value));
}
export const shift = (d, n) => new Date(Date.parse(d + 'T00:00Z') + n * 864e5).toISOString().slice(0, 10);

/**
 * Closing prices from the SEC files. The price in a row is the close of the trading day before its settlement date. Prices are kept by CUSIP number,
 * because a symbol can pass to another company, a company can change its symbol, and a reverse split gives the same company a new number.
 */
export class Prices {
  /** want: symbols or numbers. fell: a Set of "number day" where a price really fell, from fell() in funds-past.js. */
  constructor(want, fell = new Set()) { this.want = want; this.fell = fell; this.dates = new Set(); this.shares = new Map(); this.symbols = new Map(); }
  add(text) {
    for (const line of text.split('\n')) {
      const f = line.split('|'); if (f.length < 6 || !/^\d{8}$/.test(f[0])) continue; this.dates.add(f[0]); const p = +f[5], t = f[2].replace(/[^A-Z]/g, ''), id = /^(?!0+$)[0-9A-Z]{9}$/.test(f[1]) ? f[1] : '~' + t, mine = this.want.has(t) || this.want.has(id); if (!(p > 0)) continue;
      let x = this.shares.get(id); if (!x) { if (!mine) continue; this.shares.set(id, x = { id, name: f[4], rows: new Map() }); } x.rows.set(f[0], p);
      if (mine) { let m = this.symbols.get(t); if (!m) this.symbols.set(t, m = new Map()); const o = m.get(id); if (!o) m.set(id, [f[0], f[0]]); else { if (f[0] < o[0]) o[0] = f[0]; if (f[0] > o[1]) o[1] = f[0]; } }
    }
  }
  /** days: trading days. A share's prices are 0 where the SEC printed none. */
  done() {
    const s = [...this.dates].sort(), at = new Map(s.map((d, i) => [d, i - 1])); this.days = s.slice(0, -1).map(d => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`); this.splits = 0; this.odd = 0;
    for (const x of this.shares.values()) { const a = new Float64Array(this.days.length); for (const [d, p] of x.rows) if (at.get(d) >= 0) a[at.get(d)] = p; x.rows = null; this.odd += misprints(a); x.raw = Float64Array.from(a); this.splits += unsplit(a, undefined, i => this.fell.has(`${x.id} ${this.days[i]}`)); x.a = a; x.first = a.findIndex(p => p); x.last = a.findLastIndex(p => p); }
    for (const [t, m] of this.symbols) { const l = [...m].map(([id, [a, b]]) => ({ x: this.shares.get(id), from: Math.max(0, at.get(a)), to: at.get(b) })).filter(o => o.x.first >= 0).sort((a, b) => a.from - b.from); this.symbols.set(t, l); for (let i = 1; i < l.length; i++) this.link(l[i - 1].x, l[i].x); } return this;
  }
  /** Joins the old and the new number of one company. The prices after a reverse split are divided by it. */
  link(a, b) {
    if (a === b || a.next || b.first < a.first || a.last > b.first + 5 || b.first - a.last > 15 || !(a.id.slice(0, 6) === b.id.slice(0, 6) || word(a.name) === word(b.name))) return; let k = Math.min(b.first - 1, a.last); while (k >= 0 && !a.a[k]) k--; if (k < 0) return;
    const r = b.a[b.first] / a.a[k], by = r > 1.6 ? CLEAN.reduce((x, c) => (Math.abs(Math.log(r / c)) < Math.abs(Math.log(r / x)) ? c : x)) : r > 0.6 ? 1 : 0; if (!by) return; a.next = { b, by }; if (by > 1) this.splits++;
  }
  /** The share that traded under a symbol on day i or in the next `wait` days, and that day. */
  find(t, i, wait = 10) { for (let k = i; k < Math.min(i + wait, this.days.length); k++) for (const o of this.symbols.get(t) || []) if (k >= o.from && k <= o.to && o.x.raw[k]) return { x: o.x, i: k }; return null; }
  /** What the same share cost under this symbol in the ten days before day i, as it was printed then: before a split, also before one that gave it a new number. 0 when nothing was printed. */
  before(t, i, x) { for (let k = i - 1; k >= Math.max(0, i - 10); k--) for (const o of this.symbols.get(t) || []) if (k >= o.from && k <= o.to && o.x.raw[k]) { let y = o.x; while (y && y !== x) y = y.next?.b; if (y) return o.x.raw[k]; } return 0; }
  /** All prices of a share on one scale, also under the numbers it got later. */
  path(x) { if (!x.path) { x.path = Float64Array.from(x.a); if (x.next) { const p = this.path(x.next.b); for (let k = x.next.b.first; k < p.length; k++) x.path[k] = p[k] / x.next.by; } } return x.path; }
  index(t) { const l = this.symbols.get(t); if (!l?.length) throw Error('no prices for ' + t); return this.path(l[0].x); }
  /** First trading day after a date. */
  after(d) { let lo = 0, hi = this.days.length; while (lo < hi) { const m = (lo + hi) >> 1; this.days[m] <= d ? lo = m + 1 : hi = m; } return lo; }
}
const word = n => (n || '').toUpperCase().replace(/^THE /, '').split(/[^A-Z0-9]+/)[0];
const flat = s => (s || '').toUpperCase().replace(/^THE /, '').replace(/[^A-Z0-9 ]/g, ''), words = s => flat(s).split(' ').filter(w => w.length > 3 && !/^(CORP|CORPORATION|COMPANY|HOLDINGS?|GROUP|COMMON|STOCK|CLASS|SHARES?|ORDINARY|INCORPORATED|LIMITED|TRUST|INTERNATIONAL|AMERICAN|UNITED|NATIONAL|FIRST|GLOBAL)$/.test(w));
/** Two spellings of one company: the same beginning, or a telling word in common. */
export const alike = (a, b) => { const x = flat(a).replace(/ /g, ''), y = flat(b).replace(/ /g, ''); return !x || !y || x.slice(0, 4) === y.slice(0, 4) || words(a).some(w => words(b).some(v => v.slice(0, 5) === w.slice(0, 5))); };
const CLEAN = [2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 25, 30, 35, 40, 50, 60, 75, 100, 150, 200];

/** Drops a price that is three times off for one day only. */
export function misprints(a) {
  let n = 0, p = -1, q = -1; for (let i = 0; i < a.length; i++) { if (!a[i]) continue; if (p >= 0) { const out = a[q] / a[p], back = a[i] / a[p]; if ((out > 3 || out < 1 / 3) && back > 0.6 && back < 1.6) { a[q] = 0; q = p; n++; } } p = q; q = i; } return n;
}
/** By how much a share was split when its price went from `from` to `to`, or 0. A split is told by a clean fraction of a high price. A real fall by half looks the same. */
export const parts = (from, to) => (from >= 40 && CLEAN.find(c => Math.abs(to / from * c - 1) < 0.06)) || 0;
/** Puts the prices before a normal share split on the new scale. The share keeps its number then. note(i, k) hears about each one. real(i) says that the fall on day i was no split: funds-past.js knows that for the quarters whose reports are out. */
export function unsplit(a, note = () => {}, real = () => false) {
  let last = -1, n = 0; for (let i = 0; i < a.length; i++) { if (!a[i]) continue; if (last >= 0 && i - last <= 3) { const k = parts(a[last], a[i]); if (k && !real(i)) { for (let j = 0; j < i; j++) a[j] /= k; n++; note(i, k); } } last = i; } return n;
}

export const HOLDS = [21, 63, 126, 252], COST = 0.002;
/** What each purchase returned after 1, 3, 6 and 12 months. Bought at the first close after the filing became public. note(purchase, share) hears about tickers that belong to another company. */
export function outcomes(list, prices, note = () => {}) {
  const out = [], lost = { price: 0, mismatch: 0, penny: 0 }, end = prices.days.length - 1;
  for (const e of list) {
    const i0 = prices.after(e.d); if (i0 > end) continue; const f = prices.find(e.t, i0); if (!f) { lost.price++; continue; } const i = f.i, a = prices.path(f.x), seen = f.x.raw[i];
    // The insider's own price shows whether the ticker belongs to this company. When the share was split between the purchase and the next day, the price from before the split is the one to compare. Below one dollar a small investor could not trade at the printed price.
    // A report without a price names the company, and then the names have to agree.
    const far = p => !p || p / e.price > 3 || p / e.price < 1 / 3; if (e.price ? far(seen) && far(prices.before(e.t, i0, f.x)) : e.c && !alike(e.c, f.x.name)) { lost.mismatch++; note(e, f.x); continue; } if (seen < 1) { lost.penny++; continue; }
    const r = HOLDS.map(h => { const j = i + h; if (j > end) return null; let k = j; while (k > i && !a[k]) k--; return k === i ? null : a[k] / a[i] - 1; }); out.push({ ...e, i, r, a, p: seen });
  }
  return { list: out, lost };
}
/** An index as one price for every day. */
export const filled = a => { const b = Float64Array.from(a); let last = b.find(x => x) || 0; for (let i = 0; i < b.length; i++) b[i] ? last = b[i] : b[i] = last; return b; };

export const PRESETS = { all: {}, cluster: { buyers: 3 }, top: { top: true }, big: { min: 1e6 } };
/** Purchases that fit the filter. A company that was just picked is not picked again for `gap` days. */
export function pick(list, { min = 100000, buyers = 1, top = false, gap = 30 } = {}) {
  const last = new Map(), out = []; for (const e of list) { if (e.value < min || e.buyers < buyers || (top && !e.top)) continue; const p = last.get(e.t); if (p && e.d < shift(p, gap)) continue; last.set(e.t, e.d); out.push(e); } return out;
}
const mean = l => l.reduce((a, b) => a + b, 0) / l.length, median = l => { const s = [...l].sort((a, b) => a - b), n = s.length >> 1; return s.length % 2 ? s[n] : (s[n - 1] + s[n]) / 2; };
/** Averages for one holding time next to an index over the same days, after costs, with a 95% range where there are enough separate periods to tell. */
export function stats(list, h, index, { cost = COST, draws = 1000 } = {}) {
  const l = list.filter(e => e.r[h] != null); if (!l.length) return null; const net = l.map(e => e.r[h] - cost), same = l.map(e => index[e.i + HOLDS[h]] / index[e.i] - 1), over = net.map((x, i) => x - same[i]), sorted = [...over].sort((a, b) => b - a), cut = Math.ceil(l.length * 0.01), months = new Map();
  l.forEach((e, i) => { const k = e.d.slice(0, 7); if (!months.has(k)) months.set(k, []); months.get(k).push(over[i]); });
  // Purchases of one month share one market, and a long holding time overlaps the next months, so whole stretches of that length are redrawn together.
  const M = [...months.values()].map(x => [x.reduce((a, b) => a + b, 0), x.length]), span = Math.max(1, Math.round(HOLDS[h] / 21)); let seed = 12345, range = null; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  if (M.length >= 6 * span) { const d = []; for (let k = 0; k < draws; k++) { let s = 0, n = 0; for (let got = 0; got < M.length; got += span) { const at = Math.floor(rnd() * M.length); for (let j = 0; j < span; j++) { const x = M[(at + j) % M.length]; s += x[0]; n += x[1]; } } d.push(s / n); } d.sort((a, b) => a - b); range = [d[Math.floor(draws * 0.025)], d[Math.floor(draws * 0.975)]]; }
  return { n: l.length, mean: mean(net), median: median(net), market: mean(same), over: mean(over), won: over.filter(x => x > 0).length / l.length, trimmed: l.length > 20 ? mean(sorted.slice(cut)) : null, range, months: [...months].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).map(([m, x]) => ({ month: m, n: x.length, over: mean(x) })) };
}
/** One account that puts the same amount in every pick and sells it after `hold` trading days, day by day. With fewer than `least` picks it waits in cash. */
export function curve(list, { hold = 63, cost = COST, least = 5 } = {}) {
  const n = list[0]?.a.length || 0, worth = new Float64Array(n), gain = new Float64Array(n), cnt = new Int32Array(n), fees = new Float64Array(n);
  for (const e of list) { const a = e.a, to = Math.min(n - 1, e.i + hold); let v = 1, last = a[e.i]; for (let k = e.i + 1; k <= to; k++) { const p = a[k] || last, g = v * (p / last - 1); worth[k] += v; gain[k] += g; cnt[k]++; v += g; last = p; } if (to > e.i) { fees[e.i + 1] += cost / 2; if (e.i + hold < n) fees[to] += v * cost / 2; } }
  const from = cnt.findIndex(c => c >= least); if (from < 0) return null; const value = [1]; for (let k = from; k < n; k++) value.push(value.at(-1) * (cnt[k] >= least ? 1 + (gain[k] - fees[k]) / worth[k] : 1));
  return { from: from - 1, value, held: [0, ...cnt.slice(from)] };
}
/** The deepest fall from a peak. */
export const drawdown = l => { let top = -Infinity, low = 0; for (const x of l) { top = Math.max(top, x); low = Math.min(low, x / top - 1); } return low; };

/** Small rows for the page: ticker, filing day, thousands of dollars, buyers, top officer, the day it was bought, then the returns in tenths of a percent. */
export const pack = e => [e.t, e.d, Math.round(e.value / 1000), e.buyers, e.top ? 1 : 0, e.i, ...e.r.map(v => (v == null ? null : Math.round(v * 1000)))];
export const unpack = x => ({ t: x[0], d: x[1], value: x[2] * 1000, buyers: x[3], top: !!x[4], i: x[5], r: x.slice(6, 6 + HOLDS.length).map(v => (v == null ? null : v / 1000)) });

/** What the numbers allow one to say, in words. */
export function answer(s) {
  if (!s) return ['none', 'No purchases fit.']; if (!s.range) return ['wait', 'Too early to tell.'];
  return s.range[0] > 0 ? ['yes', 'Yes, these purchases did better.'] : s.range[1] < 0 ? ['no', 'No, these purchases did worse.'] : ['same', 'No clear difference.'];
}
