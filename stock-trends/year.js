// One year of a share: a closing price for every week, and the weeks in which insiders traded. The collector writes it, the page of a company draws it.
// Prices are the closing prices in the SEC's fails-to-deliver files, trades come from its quarterly insider data sets. Pure functions, no DOM.
import { cleanTicker, isoDate, shift } from './backtest.js';
import { mirrored, symbolOf } from './market.js';
import { chosen } from './sales.js';
export const STEP = 5;
/** Files by the first letter of the symbol, so that a page loads one of twenty-six. */
export const letterOf = t => symbolOf(t)[0] || 'A';
const short = x => +x.toPrecision(4);
/** The places of the weeks in a list of trading days: every fifth one, counted back from the last. */
export function weeks(n) { const out = []; for (let i = n - 1; i >= 0; i -= STEP) out.push(i); return out.reverse(); }
/** The last price that was printed in each week, 0 where there is none. */
export const weekly = a => weeks(a.length).map(i => { for (let k = i; k > i - STEP && k >= 0; k--) if (a[k] > 0) return short(a[k]); return 0; });
/** How many trading days before the end of its week each of these prices was printed, 0 to 4, as one string, and - where there is none. Two shares can only be compared day by day with this. */
export const daysBack = a => weeks(a.length).map(i => { for (let k = i; k > i - STEP && k >= 0; k--) if (a[k] > 0) return i - k; return '-'; }).join('');
/** The week a day belongs to: the first one that ends on it or later. -1 before the first week and after the last. */
export function weekOf(ends, day) { if (!ends.length || day > ends.at(-1) || day <= shift(ends[0], -7)) return -1; return ends.findIndex(d => day <= d); }

/** The years that a list of weeks touches, the first to the last. 52 weeks are a little longer than a year, so in the first days of January there are three. */
export const yearsOf = ends => { const a = +ends[0].slice(0, 4); return Array.from({ length: +ends.at(-1).slice(0, 4) - a + 1 }, (_, i) => a + i); };

/** The price of a week, or the nearest one within two months. */
const near = (a, w) => { for (let k = 0; a && k < 9; k++) { const p = a[w - k] || a[w + k]; if (p > 0) return p; } return 0; };
/** Trades whose price cannot be right: over four times the price of that week or under a quarter of it. Some filings give the whole amount as the price of one share. When two filings agree on the distance, it is the scale of the share that has changed, as after a split. */
function wrong(l, a) { const far = l.map(r => ({ r, q: r.p / near(a, r.w) })).filter(x => Number.isFinite(x.q) && (x.q > 4 || x.q < 0.25)); return new Set(far.filter(x => !far.some(y => y.r.id !== x.r.id && Math.abs(Math.log(x.q / y.q)) < 0.25)).map(x => x.r)); }
/**
 * Trades of officers, directors and large owners by symbol and week: { TICKER: [[week, buyers, $ bought, sellers, $ sold, $ of it that nobody chose to sell on that day], …] }. The last number is left out when it is zero. `v` holds the weekly prices.
 * Purchases that the footnotes place outside the market do not count (`way`, see deals.js). Trades that several filings report count once, and shares that go from one pocket to the other do not count. A trade at a price that cannot be right keeps its place without an amount.
 */
export function insiderWeeks(ends, sets, v = {}) {
  const by = new Map(), told = new Set();
  for (const { submissions, owners, trades } of sets) {
    const sub = new Map(), who = new Map(), rows = new Map(); for (const s of submissions) if (s.DOCUMENT_TYPE === '4') { const t = cleanTicker(s.ISSUERTRADINGSYMBOL); if (t) sub.set(s.ACCESSION_NUMBER, t); }
    for (const o of owners) if (sub.has(o.ACCESSION_NUMBER) && !who.has(o.ACCESSION_NUMBER)) who.set(o.ACCESSION_NUMBER, o.RPTOWNERCIK);
    for (const x of trades) if ((x.TRANS_CODE === 'P' || x.TRANS_CODE === 'S') && sub.has(x.ACCESSION_NUMBER)) { const l = rows.get(x.ACCESSION_NUMBER); if (l) l.push(x); else rows.set(x.ACCESSION_NUMBER, [x]); }
    for (const [id, l] of rows) {
      const t = sub.get(id), ok = l.map(x => ({ b: x.TRANS_CODE === 'P', d: isoDate(x.TRANS_DATE), n: +x.TRANS_SHARES, p: +x.TRANS_PRICEPERSHARE, left: x.SHRS_OWND_FOLWNG_TRANS, x })).filter(r => r.d && r.n > 0 && r.p > 0 && !/preferred|warrant|note|bond|debenture/i.test(r.x.SECURITY_TITLE)), gone = new Set();
      for (const r of ok) if (r.b) { const s = ok.find(o => !o.b && !gone.has(o) && mirrored(r.n, r.p, o.n, o.p)); if (s) { gone.add(r); gone.add(s); } }
      const mine = new Set(); for (const r of ok) {
        if (gone.has(r) || (r.b && r.x.way && r.x.way !== 'm')) continue; const same = [t, r.b, r.d, r.n, r.p, r.left].join('|'), w = weekOf(ends, r.d); if (w < 0 || (told.has(same) && !mine.has(same))) continue; told.add(same); mine.add(same);
        const g = by.get(t), one = { w, id, b: r.b, n: r.n, p: r.p, set: !r.b && !chosen({ b: 0, w: r.x.way ?? '' }), who: who.get(id) || id }; if (g) g.push(one); else by.set(t, [one]);
      }
    }
  }
  return Object.fromEntries([...by].map(([t, l]) => {
    const bad = wrong(l, Object.hasOwn(v, t) ? v[t] : null), g = new Map(); for (const r of l) { let c = g.get(r.w); if (!c) g.set(r.w, c = { B: new Set(), S: new Set(), b: 0, s: 0, q: 0 }); c[r.b ? 'B' : 'S'].add(r.who); if (!bad.has(r)) { c[r.b ? 'b' : 's'] += r.n * r.p; if (r.set) c.q += r.n * r.p; } }
    return [t, [...g].sort((a, b) => a[0] - b[0]).map(([w, c]) => [w, c.B.size, Math.round(c.b), c.S.size, Math.round(c.s), ...(c.q >= 1 ? [Math.round(c.q)] : [])])];
  }));
}

/** The weekly closes of data/backtest/weekly on other weeks: for each share the close of the first week that ends on that day or later, 0 where there is none. */
export function closesOn(ends, books) { const out = {}; for (const f of books) { const at = ends.map(d => f.weeks.findIndex(x => x >= d)); for (const t of Object.keys(f.v)) out[t] = at.map(w => (w < 0 ? 0 : f.v[t][w])); } return out; }

/** The last day of a quarter such as 2026q3. The SEC's sets hold what was filed until then. */
export const quarterEnd = q => shift(`${+q.slice(0, 4) + (q[5] === '4' ? 1 : 0)}-${String(q[5] % 4 * 3 + 1).padStart(2, '0')}-01`, -1);
/** The files by letter: { A: { till, weeks, v: { TICKER: [price, …] }, i: { TICKER: [[week, …], …] }, s: { TICKER: [[day, parts], …] }, b: { TICKER: '0010-…' } } }, b from daysBack(). Trades are kept only where there is a price to put them on, here or in `closes`, the shares whose prices stand in data/backtest/weekly. `till` is the last day that the trades cover, `s` holds the steps that were taken out as share splits. */
export function files(ends, v, i, till, back = {}, splits = {}, closes = {}) { const out = {}; for (const t of [...Object.keys(v), ...Object.keys(i).filter(t => !Object.hasOwn(v, t) && Object.hasOwn(closes, t))].sort()) { const f = out[letterOf(t)] ||= { till, weeks: ends, v: {}, i: {}, s: {}, b: {} }; if (Object.hasOwn(v, t)) f.v[t] = v[t]; if (Object.hasOwn(back, t)) f.b[t] = back[t]; if (Object.hasOwn(i, t)) f.i[t] = i[t]; if (Object.hasOwn(splits, t)) f.s[t] = splits[t]; } return out; }

/**
 * What the page draws for one share, or null when it has fewer than ten weeks with a price. House trades are { t, b, d, who }.
 * `recent` holds what this site has collected day by day since the SEC's last set: { since, rows } with rows of { b, d, f, o, v }. `dark` marks the weeks between the two, whose insider trades are not all known yet.
 */
export function yearOf(file, ticker, house = [], recent = null) {
  const t = symbolOf(ticker), p = file && Object.hasOwn(file.v, t) ? file.v[t] : null; if (!p || p.filter(x => x > 0).length < 10) return null;
  const at = file.weeks.map((d, w) => ({ day: d, price: p[w] || null, insiders: null, house: null, dark: Boolean(file.till) && d > shift(file.till, -3) && !(recent?.since && shift(file.weeks[w - 1] || d, 1) >= recent.since) })), first = at.findIndex(x => x.price);
  for (const [w, nb, b, ns, s, q = 0] of (Object.hasOwn(file.i, t) && file.i[t]) || []) if (at[w]) at[w].insiders = { buyers: nb, bought: b, sellers: ns, sold: s, set: q };
  const late = new Map(); for (const r of recent?.rows || []) { const w = !file.till || r.f <= file.till ? -1 : weekOf(file.weeks, r.d); if (w < 0) continue; let c = late.get(w); if (!c) late.set(w, c = { B: new Set(), S: new Set(), b: 0, s: 0, q: 0 }); c[r.b ? 'B' : 'S'].add(r.o); c[r.b ? 'b' : 's'] += r.v; if (!r.b && !chosen(r)) c.q += r.v; }
  for (const [w, c] of late) { const x = at[w].insiders ||= { buyers: 0, bought: 0, sellers: 0, sold: 0, set: 0 }; x.buyers += c.B.size; x.bought += Math.round(c.b); x.sellers += c.S.size; x.sold += Math.round(c.s); x.set += Math.round(c.q); }
  for (const r of house) { const w = symbolOf(r.t) === t ? weekOf(file.weeks, r.d) : -1; if (w >= 0) { const c = at[w].house ||= { bought: new Set(), sold: new Set() }; c[r.b ? 'bought' : 'sold'].add(r.who); } }
  for (const x of at) if (x.house) x.house = { bought: [...x.house.bought], sold: [...x.house.sold] };
  const list = at.slice(first), known = list.filter(x => x.price), a = known[0].price, z = known.at(-1).price, low = known.reduce((m, x) => (x.price < m.price ? x : m)), high = known.reduce((m, x) => (x.price > m.price ? x : m));
  return { list, from: known[0], to: known.at(-1), change: z / a - 1, low, high };
}
/** The trades in shares of House members, one row for each: { t, b, d, who }. files: the reports of whole years, daily: the reports read through the day, which count once. */
export function houseRows(files, daily) {
  const now = daily?.filings || {}, rows = files.flatMap(j => Object.entries(j?.filings || {}).filter(([id, x]) => x.rows && !Object.hasOwn(now, id)).flatMap(([, x]) => x.rows.map(([t, b, d]) => ({ t, b, d, who: x.name }))));
  return [...rows, ...Object.values(now).flatMap(x => (x.trades || []).filter(t => t.ticker && (t.kind === 'ST' || !t.kind) && t.side !== 'Exchange').map(t => ({ t: t.ticker, b: t.side === 'Buy' ? 1 : 0, d: t.date, who: x.name })))];
}
/** The price of a week, on a straight line between its neighbours where none was printed. */
export function between(list, w) { if (list[w].price) return list[w].price; let a = w, b = w; while (a >= 0 && !list[a].price) a--; while (b < list.length && !list[b].price) b++; return a < 0 ? list[b].price : b >= list.length ? list[a].price : list[a].price + (list[b].price - list[a].price) * (w - a) / (b - a); }
