// Five kinds of public filings, written by people who do not work together. For each share: which of them say yes, which say no, and how much agreement luck alone would bring. No DOM.
import { chosen as ownChoice } from './sales.js';
import { net } from './funds.js'; import { HOLDS, pick, stats } from './backtest.js';

/** In what order they are shown, and what counts as a yes or a no. */
export const VOICES = {
  insiders: ['Insiders', 'Yes: officers and directors bought $100,000 or more on the open market, and more than they sold where neither a fixed plan nor taxes made them. No: they only sold, $1 million or more by choice.'],
  house: ['House members', 'Yes: more members bought than sold. No: more sold than bought.'],
  pickers: ['Stock pickers', 'Yes: among managers with few shares, those who started or added outnumber those who left or cut by a tenth of the owners. No: the other way round.'],
  known: ['Well-known funds', 'Yes: more of them bought it or added to it than sold or cut it, among their largest holdings. No: the other way round.'],
  five: ['New owners of over 5%', 'Yes: somebody reported for the first time that they own more than 5%. Whoever reported this for more than two companies does not count, because index funds, banks and large managers end up there without choosing the company. Neither does somebody who is already heard as an insider or a well-known fund.'],
};
/** Managers whose size makes them cross 5% of almost any company, however few they report in the days at hand. */
export const INDEXERS = /\b(vanguard|blackrock|state street|ssga|geode|dimensional fund|charles schwab|northern trust|invesco|nuveen|legal & general|norges)\b/i;
const parts = s => new Set(String(s).toLowerCase().match(/[\p{L}\p{N}]{3,}/gu)?.filter(w => !/^(inc|llc|ltd|llp|the|and|fund|funds|capital|management|partners|holdings|group|trust|investment|investments|advisors|advisers|global|company|corp)$/.test(w)) || []);
/** The same person or firm under two spellings: two words in common, or the only word that one of them has. */
export function sameParty(a, b) { const x = parts(a), y = parts(b), n = [...x].filter(w => y.has(w)).length; return n >= 2 || (n === 1 && Math.min(x.size, y.size) === 1); }
/** New reports of more than 5% by holders that chose the company: those who reported it for one or two companies. */
export function chosen(five) {
  const first = five.filter(r => !/\/A$/.test(r.form) && r.pct >= 5 && !INDEXERS.test(r.holder)), of = new Map(), key = r => [...parts(r.holder)].join(' ') || r.holder; for (const r of first) of.set(key(r), (of.get(key(r)) || new Set()).add(r.cik));
  return first.filter(r => of.get(key(r)).size <= 2);
}
/** On the exchange for less than a quarter: a new listing or a part split off from another company. All its owners are new, whatever they think of it. */
export const isNew = s => s.all.was < s.all.own / 5;
/** What the stock pickers' last reports say about a share: 1 yes, -1 no, 0 neither, null when fewer than ten of them owned it. */
export function pickersSay(few) { const n = net(few), size = Math.max(few.own, few.was); return size < 10 ? null : Math.abs(n) >= Math.max(3, size / 10) ? Math.sign(n) : 0; }
const add = (m, k, f) => { const x = m.get(k) || {}; f(x); m.set(k, x); };

/**
 * insiders: trades that count, house: [{ ticker, side, name }], funds: the opened fund file, five: filings about holders over 5%, tickerOf: company number → ticker.
 * Returns one row per share that large funds report, without ETFs and new listings: { t, name, value, voices: { insiders: { say: 1 | -1, ... } } }.
 */
export function voices({ insiders = [], house = [], funds, five = [], tickerOf = () => null }) {
  const by = new Map(), out = [];
  for (const r of insiders) if (r.t && !/^\s*10% owner\s*$/i.test(r.r || '')) add(by, r.t, x => { const i = x.insiders ||= { bought: 0, sold: 0, who: new Set(), last: '' }; if (r.b) { i.bought += r.v; i.who.add(r.o); } else if (ownChoice(r)) i.sold += r.v; if (r.f > i.last) i.last = r.f; });
  for (const r of house) if (r.ticker) add(by, r.ticker, x => { const i = x.house ||= { buy: new Set(), sell: new Set() }; if (r.side === 'Buy') i.buy.add(r.name); else if (/sale/i.test(r.side)) i.sell.add(r.name); });
  for (const r of chosen(five)) { const t = tickerOf(r.cik); if (t) add(by, t, x => { (x.five ||= []).push(r); }); }
  for (const f of funds.known) { for (const h of f.hold) if (h.change === 'new' || Math.abs(h.change) >= 0.02) add(by, h.k, x => { const i = x.known ||= { buy: [], sell: [] }; (h.change === 'new' || h.change > 0 ? i.buy : i.sell).push(f.label); }); for (const h of f.out) add(by, h.k, x => { (x.known ||= { buy: [], sell: [] }).sell.push(f.label); }); }
  for (const s of funds.shares) {
    if (s.fund || isNew(s)) continue; const x = by.get(s.k) || {}, v = {}, say = pickersSay(s.few);
    if (x.insiders) { const i = x.insiders; if (i.bought >= 1e5 && i.bought > i.sold) v.insiders = { say: 1, ...i }; else if (!i.bought && i.sold >= 1e6) v.insiders = { say: -1, ...i }; }
    if (x.house && x.house.buy.size !== x.house.sell.size) v.house = { say: x.house.buy.size > x.house.sell.size ? 1 : -1, ...x.house };
    if (say) v.pickers = { say, net: net(s.few), own: s.few.own };
    if (x.known && x.known.buy.length !== x.known.sell.length) v.known = { say: x.known.buy.length > x.known.sell.length ? 1 : -1, ...x.known };
    const others = x.five?.filter(r => ![...(v.insiders?.who || []), ...(v.known ? [...v.known.buy, ...v.known.sell] : [])].some(n => sameParty(n, r.holder))); if (others?.length) v.five = { say: 1, list: others };
    out.push({ t: s.k, name: s.name, value: s.value, voices: v, yes: Object.values(v).filter(z => z.say > 0).length, no: Object.values(v).filter(z => z.say < 0).length });
  }
  return out;
}
/** The odds of 0, 1, 2 ... yeses when each voice speaks on its own with these odds. */
const alone = p => p.reduce((d, q) => { const e = Array(d.length + 1).fill(0); d.forEach((x, i) => { e[i] += x * (1 - q); e[i + 1] += x * q; }); return e; }, [1]);
/**
 * How many shares have 0, 1, 2 ... yeses, next to how many would if the voices had nothing to do with each other.
 * Large companies get more filings of every kind, so the odds are taken among companies of about the same size.
 */
export function byLuck(rows, groups = 10) {
  const keys = Object.keys(VOICES), l = [...rows].sort((a, b) => b.value - a.value), luck = Array(keys.length + 1).fill(0);
  for (let g = 0; g < groups; g++) { const part = l.slice(Math.round(g * l.length / groups), Math.round((g + 1) * l.length / groups)); if (part.length) alone(keys.map(k => part.filter(r => r.voices[k]?.say > 0).length / part.length)).forEach((x, i) => { luck[i] += x * part.length; }); }
  return luck.map((x, i) => ({ yes: i, found: rows.filter(r => r.yes === i).length, luck: x }));
}
/** How often luck alone gives n or more shares when it gives so many on average (Poisson). */
export function atLeast(n, average) { let p = Math.exp(-average), below = 0; for (let i = 0; i < n; i++) { below += p; p *= average / (i + 1); } return Math.max(0, 1 - below); }
/** Shares with at least so many yeses, the clearest first. no: also those that somebody speaks against. */
export const agreeing = (rows, { least = 2, no = false } = {}) => rows.filter(r => r.yes >= least && (no || !r.no)).sort((a, b) => b.yes - b.no - (a.yes - a.no) || b.yes - a.yes || b.value - a.value);

/** What the stock pickers said about each share after one quarter, by the symbol it had then. rows: the result of compare(). symbol: key → symbol or ''. */
export function votes(rows, symbol) { const out = { yes: [], no: [], even: [] }; for (const r of rows) { const s = r.fund || isNew(r) ? null : pickersSay(r.few), t = s !== null && symbol(r.k); if (t) out[s > 0 ? 'yes' : s < 0 ? 'no' : 'even'].push(t); } for (const l of Object.values(out)) l.sort(); return out; }
export const SAID = ['yes', 'even', 'no'];
/**
 * Purchases by insiders in past years, split by what the stock pickers' newest public reports said about the same share on the day the purchase was filed.
 * trades: the purchases of the backtest. quarters: [{ by, yes, no, even }] with the day the reports were due, oldest first. A quarter counts until the next one is due, or for 100 days.
 */
export function together(trades, quarters) {
  const out = { yes: [], even: [], no: [] }, sets = quarters.map(q => ({ by: q.by, of: new Map(SAID.flatMap(k => q[k].map(t => [t, k]))) }));
  for (const e of pick(trades)) { let i = sets.length - 1; while (i >= 0 && sets[i].by >= e.d) i--; if (i < 0 || Date.parse(e.d) - Date.parse(sets[i].by) > 100 * 864e5) continue; const k = sets[i].of.get(e.t); if (k) out[k].push(e); }
  return out;
}
/** How far apart two groups of purchases ended up, against the index, with the range that luck leaves open: whole stretches of months are redrawn for both groups at once. */
export function apart(a, b, h, index, { draws = 2000 } = {}) {
  const A = stats(a, h, index, { draws: 0 }), B = stats(b, h, index, { draws: 0 }); if (!A || !B) return null; const sum = s => new Map(s.months.map(m => [m.month, [m.over * m.n, m.n]])), x = sum(A), y = sum(B), months = [...new Set([...x.keys(), ...y.keys()])].sort(), span = Math.max(1, Math.round(HOLDS[h] / 21)), gap = A.over - B.over;
  if (months.length < 6 * span) return { gap, range: null }; let seed = 12345; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648), d = [];
  for (let k = 0; k < draws; k++) { const s = [0, 0, 0, 0]; for (let got = 0; got < months.length; got += span) { const at = Math.floor(rnd() * months.length); for (let j = 0; j < span; j++) { const m = months[(at + j) % months.length], p = x.get(m), q = y.get(m); if (p) { s[0] += p[0]; s[1] += p[1]; } if (q) { s[2] += q[0]; s[3] += q[1]; } } } if (s[1] && s[3]) d.push(s[0] / s[1] - s[2] / s[3]); }
  d.sort((p, q) => p - q); return { gap, range: [d[Math.floor(d.length * 0.025)], d[Math.floor(d.length * 0.975)]] };
}
