// The map of owners: well-known funds and members of the House on one side, the companies they bought on the other. It has the shape that the map of pages draws. No DOM.
import { layout, louvain } from './build.js';
import { title } from '../stock-trends/daily.js';
import { company as plain } from '../stock-trends/house.js'; import { OLD } from '../stock-trends/late.js';

export const KINDS = [['company', '#4fc3f7', 'Companies'], ['fund', '#ffd54f', 'Funds'], ['member', '#f06292', 'Members of the House']];
const MOST = 15, day = (d, n) => new Date(Date.parse(d + 'T00:00Z') - n * 864e5).toISOString().slice(0, 10);

/** What each member bought in the last year: the largest amounts first, then the newest, then by ticker, so that every browser keeps the same ones. At most as many as a fund shows. buys: rows of the House backtest. A purchase that was reported more than 90 days late can be years old and is left out. */
export function lately(buys, until, days = 365) {
  const from = day(until, days), by = new Map(); for (const e of buys) if (e.d > from && !(e.lag > OLD)) for (const w of e.who) { const m = by.get(w) || by.set(w, new Map()).get(w), o = m.get(e.t) || { k: e.t, value: 0, d: e.d }; o.value += e.value / e.who.length; if (e.d > o.d) o.d = e.d; m.set(e.t, o); }
  return [...by].map(([who, m]) => ({ who, hold: [...m.values()].sort((a, b) => b.value - a.value || (a.d < b.d ? 1 : a.d > b.d ? -1 : a.k < b.k ? -1 : a.k > b.k ? 1 : 0)).slice(0, MOST) }));
}
const END = /[\s,.]+(inc|incorpor\w*|corp|corporat\w*|co|compa|compan|company|ltd|limit|limite|limited|p\.?l\.?c|com|new|del|the|and|n\.?v|s\.?a|l\.?p|ag|se|spa|ads|adr|s a|n v|(?<=inc|ltd|plc|hldgs) [su]|hldgs?|holdings?|grp|group|class [a-c]|cl [a-c]|common stock.*|ordinary shares?.*|american depositary.*|sponsored.*|shs.*)$/i;
/** The name people use: “AMAZON COM INC” is Amazon. */
export function brief(name, k = '') {
  const loud = !/[a-z]/.test(plain(name)); let s = plain(name).replace(/\s+-\s+.*$/, '').replace(/\/[A-Z]{2,3}\/?$/i, '').trim(); for (let i = 0; i < 6; i++) { const t = s.replace(/[\s,.&]+$/, '').replace(END, ''); if (t === s || t.length < 2) break; s = t; }
  // A name in capitals does not say which words are initials. A ticker of three letters or without a syllable is: CVS, ASML, but not Meta.
  const initials = k.length < 4 || /[^AEIOUY]{3}/.test(k); if (loud) s = title(s).split(' ').map(w => (w.length > 1 && initials && w.toUpperCase() === k ? k : w)).join(' '); return s.replace(/^The /i, '');
}
/**
 * funds: [{ label, value, hold: [{ k, name, part, change, fund }] }], where fund marks shares of an index fund, which are no company. members: from lately(). names: ticker -> company.
 * Nodes carry what the page says about them, ties what an owner has in a company. Two kinds of shares of one company are one company.
 */
export function owners(funds, members, names = {}) {
  const nodes = [], at = new Map(), tie = new Map(), node = (id, x) => { if (!at.has(id)) { at.set(id, nodes.length); nodes.push({ id, ...x }); } return at.get(id); };
  const company = (k, name) => { const full = names[k.replace('-', '')] || name || k, b = brief(full, k); return node('c:' + b.toLowerCase(), { kind: 'company', k, name: b, full }); };
  const add = (a, b, x) => { const key = a + '|' + b, t = tie.get(key); if (!t) return void tie.set(key, { a, b, ...x }); if (x.part != null) { t.part += x.part; if (t.change !== x.change) t.change = null; } if (x.value != null) { t.value = (t.value || 0) + x.value; if (x.d > (t.d || '')) t.d = x.d; } };
  for (const f of funds) { const a = node('f:' + f.label, { kind: 'fund', name: f.label, value: f.value }); for (const x of f.hold) if (!x.fund) add(a, company(x.k, x.name), { part: x.part, change: x.change }); }
  for (const m of members) if (m.hold.length) { const a = node('m:' + m.who, { kind: 'member', name: m.who }); for (const x of m.hold) add(a, company(x.k), { value: x.value, d: x.d }); }
  const ties = [...tie.values()], nb = nodes.map(() => []); for (const t of ties) { nb[t.a].push(t.b); nb[t.b].push(t.a); } return { nodes, nb, tie, ties };
}
/** Only the companies with at least so many owners, and the owners that still have one. */
export function common(g, least = 2) {
  const keep = new Set(g.nodes.flatMap((x, i) => (x.kind === 'company' && g.nb[i].length >= least ? [i] : []))), old = g.nodes.flatMap((x, i) => (keep.has(i) || (x.kind !== 'company' && g.nb[i].some(j => keep.has(j))) ? [i] : [])), no = new Map(old.map((i, n) => [i, n])), nodes = old.map(i => ({ ...g.nodes[i], all: g.nb[i].length }));
  const ties = g.ties.filter(t => no.has(t.a) && no.has(t.b)).map(t => ({ ...t, a: no.get(t.a), b: no.get(t.b) })), nb = nodes.map(() => []); for (const t of ties) { nb[t.a].push(t.b); nb[t.b].push(t.a); } return { nodes, nb, ties, tie: new Map(ties.map(t => [t.a + '|' + t.b, t])) };
}
/** Positions, clusters and sizes, in the form that the map of pages takes: { base, nb, docs, titles, ix, rank }. */
export function drawable(g) {
  const n = g.nodes.length, adj = g.nodes.map(() => new Map()); for (const t of g.ties) { const w = 1 + 8 * (t.part || 0); adj[t.a].set(t.b, w); adj[t.b].set(t.a, w); }
  const raw = louvain(adj), size = new Map(); for (const c of raw) size.set(c, (size.get(c) || 0) + 1); const order = [...size].sort((a, b) => b[1] - a[1]).map(x => x[0]), com = raw.map(c => order.indexOf(c)), edges = g.ties.map(t => [t.a, t.b]);
  const top = Math.max(...g.nodes.map((x, i) => (x.kind === 'company' ? g.nb[i].length : 0)), 1), pr = g.nodes.map((x, i) => (x.kind === 'company' ? (g.nb[i].length / top) ** 1.6 : Math.min(0.32, 0.05 + g.nb[i].length / 60))), byPr = [...pr.keys()].sort((a, b) => pr[b] - pr[a]), rank = new Map(byPr.filter(i => g.nodes[i].kind === 'company').map((i, r) => [i, r + 1]));
  const lead = c => byPr.filter(i => com[i] === c), names = order.map((_, c) => ({ top: lead(c), size: size.get(order[c]) }));
  return { base: n, nb: g.nb, docs: g.nodes.map((x, i) => ({ i, t: x.name })), ix: { xy: layout(edges, com, n, { iters: 320 }), pr, com, names, edges: edges.flat() }, rank: i => rank.get(i) || 0 };
}
