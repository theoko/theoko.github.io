// What members of the House reported buying and selling, brought into the shape of the backtest. Pure, so the collector, the page and the tests share it.
import { HOLDS, pick, shift, stats } from './backtest.js';

/** One person under every spelling of the first name: the last name with the state. */
export function personOf(name, district = '') { const w = name.replace(/,?\s+(Jr|Sr|II|III|IV|MD|FACS|Dr)\.?(?=[\s,]|$)/gi, '').trim().split(/\s+/); return `${(w.at(-1) || '').toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')} ${district.slice(0, 2)}`; }
/** The name as people say it. The index of the House puts titles in the middle of names. */
export const shown = name => name.replace(/,?\s+(?:MD|FACS|Dr|Hon|Mr|Mrs|Ms)\b\.?,?(?=\s|$)/gi, '').replace(/\s+/g, ' ').trim();
const KIND = /(?:\s*-)?\s+(?:\d?Class [A-Z]\b|(?:New )?Common\b|Ordinary\b|(?:American )?Depositary\b|(?:Un)?sponsored\b|UNSP\/ADR|ADR\b|N(?:ew )?Y(?:ork)? Registry|(?:[a-g] ){2,}).*$/i, KINDS = ['Class A Common Stock', 'Common Stock', 'Ordinary Shares', 'American Depositary Shares', 'Depositary Shares', 'New York Registry Shares'];
/** A company without the kind of share behind its name. The reports are cut at forty letters, often in the middle of “Common Stock”. */
export function company(name) {
  let s = String(name || '').trim().replace(KIND, ''); if (s.length >= 34) for (const k of KINDS) for (let n = k.length; n > 0; n--) { const end = k.slice(0, n), dash = ' - ' + end; if (s.endsWith(dash)) return s.slice(0, -dash.length).trim(); if (n > 2 && s.endsWith(' ' + end)) return s.slice(0, -n - 1).trim(); } return s.replace(/[\s-]+$/, '') || name;
}
/** Tickers as the price files write them: BRK.B becomes BRKB. */
export const symbolOf = t => (t || '').toUpperCase().replace(/[^A-Z]/g, '');

/**
 * filings: [{ name, district, filed, trades: [{ ticker, side: 1 | 0, date, lo }] }], one row per trade in shares. side 1 is a purchase.
 * Adds them up per company and filing day. A trade that a corrected report repeats counts once, on the day of the first report. Whoever buys and sells the same share in one report has not made up their mind, so it is left out.
 */
export function reported(filings) {
  const out = { buys: [], sells: [] }, told = new Set(), days = new Map(), list = [...filings].sort((a, b) => (a.filed < b.filed ? -1 : a.filed > b.filed ? 1 : 0));
  for (const f of list) {
    const who = personOf(f.name, f.district), mine = new Map();
    for (const x of f.trades) { const t = symbolOf(x.ticker), k = [who, t, x.side, x.date, x.lo].join('|'); if (!t || !x.date || x.date > f.filed) continue; const again = told.has(k) && !mine.get(t)?.own.has(k); if (again) continue; const m = mine.get(t) || { own: new Set(), buy: 0, sell: 0, date: '', top: -1 }; m.own.add(k); mine.set(t, m); m[x.side ? 'buy' : 'sell'] += x.lo || 0; m[x.side ? 'bought' : 'sold'] = true; if ((x.lo || 0) > m.top || ((x.lo || 0) === m.top && x.date > m.date)) { m.top = x.lo || 0; m.date = x.date; } }
    for (const [t, m] of mine) { for (const k of m.own) told.add(k); if (m.bought && m.sold) continue; const k = [m.bought ? 1 : 0, t, f.filed].join('|'), g = days.get(k) || { t, d: f.filed, side: m.bought ? 1 : 0, value: 0, who: new Set(), date: m.date }; days.set(k, g); g.value += m.bought ? m.buy : m.sell; g.who.add(who); if (m.date > g.date) g.date = m.date; }
  }
  const by = new Map(); for (const g of days.values()) { const k = g.side + g.t; if (!by.has(k)) by.set(k, []); by.get(k).push(g); }
  for (const l of by.values()) { l.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0)); l.forEach((g, i) => { const from = shift(g.d, -30), n = new Set(); for (let j = i; j >= 0 && l[j].d >= from; j--) for (const w of l[j].who) n.add(w); out[g.side ? 'buys' : 'sells'].push({ t: g.t, d: g.d, value: g.value, who: [...g.who], buyers: n.size, date: g.date, lag: Math.round((Date.parse(g.d) - Date.parse(g.date)) / 864e5) }); }); }
  for (const l of Object.values(out)) l.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : b.value - a.value || (a.t < b.t ? -1 : a.t > b.t ? 1 : 0))); return out;
}

/** What to look at. The amounts are ranges in the reports, and the lower end counts. */
export const PRESETS = { all: { min: 0 }, big: { min: 50000 }, several: { min: 0, buyers: 2 } };

/** Companies that both sides bought within `days` of each other, on the day the second one became public. a and b: purchases with t and d. */
export function consensus(a, b, days = 90) {
  const by = l => { const m = new Map(); for (const e of l) { if (!m.has(e.t)) m.set(e.t, []); m.get(e.t).push(e.d); } return m; }, A = by(a), B = by(b), near = (l, d) => l?.some(x => x <= d && x >= shift(d, -days)), out = new Map();
  for (const [l, other] of [[a, B], [b, A]]) for (const e of l) if (near(other.get(e.t), e.d)) { const k = e.t + e.d, o = out.get(k); if (!o || (o.value || 0) < (e.value || 0)) out.set(k, e); }
  return [...out.values()].sort((x, y) => (x.d < y.d ? -1 : x.d > y.d ? 1 : x.t < y.t ? -1 : x.t > y.t ? 1 : 0));
}

/** Each member's purchases on their own, those with enough of them to say anything. A share that the same member just bought is not counted again for 30 days. */
export function byMember(list, h, index, { least = 20, draws = 1000 } = {}) {
  const of = new Map(); for (const e of list) for (const w of e.who) { if (!of.has(w)) of.set(w, []); of.get(w).push(e); }
  return [...of].map(([who, l]) => ({ who, s: stats(pick(l, { min: 0 }), h, index, { draws }) })).filter(x => x.s?.n >= least).sort((a, b) => b.s.over - a.s.over);
}
/** How many of them did better than the index beyond what chance leaves open, and how many would by luck alone: one in forty. */
export function lucky(members) { const l = members.filter(m => m.s.range); return { tested: l.length, better: l.filter(m => m.s.range[0] > 0).length, worse: l.filter(m => m.s.range[1] < 0).length, luck: l.length / 40 }; }

const mid = l => { const s = [...l].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : null; };
/** The time between the trade and the report, and what the share did against the index in it. Nobody else could have that part. */
export function delay(list) { const l = list.filter(e => e.lag >= 0), g = l.filter(e => e.before != null); return l.length ? { n: l.length, days: mid(l.map(e => e.lag)), late: l.filter(e => e.lag > 45).length / l.length, before: g.length ? g.reduce((a, e) => a + e.before, 0) / g.length : null } : null; }

const small = v => (v == null ? null : Math.round(v * 1000));
/** Small rows for the page: ticker, filing day, thousands of dollars, buyers in 30 days, days since the trade, what the share did against the index in these days, the day it was bought, the returns, then the members by number. */
export const pack = (e, no) => [e.t, e.d, Math.round(e.value / 1000), e.buyers, e.lag, small(e.before), e.i, ...e.r.map(small), ...(e.who || []).map(no)];
export const unpack = (x, names = []) => ({ t: x[0], d: x[1], value: x[2] * 1000, buyers: x[3], lag: x[4], before: x[5] == null ? null : x[5] / 1000, i: x[6], r: x.slice(7, 7 + HOLDS.length).map(v => (v == null ? null : v / 1000)), who: x.slice(7 + HOLDS.length).map(n => shown(names[n] || '')) });
