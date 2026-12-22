// Answers that are not plain page results: how two things connect, which project is meant, what the filings say about a company. No DOM here.
import { words } from './text.js';

export const PROJECTS = [
  { id: 'tsearch', name: 'tSearch', about: 'The search engine you are using: a crawler, an index, a ranking made of words, meaning and links, and a map of how the pages connect.', keys: 'search engine teddy tsearch crawler elasticsearch laravel java index' },
  { id: 'argus', name: 'Argus', about: 'Many eyes on many sources. Describe what you want to follow in a small manifest and it sweeps the open web for it.', keys: 'argus reconnaissance radar monitor manifest toml watch sources' },
  { id: 'greek-events', name: 'Greek Community Events', about: 'Festivals, dances and gatherings of Greek communities, city by city, with a calendar you can subscribe to.', keys: 'greek events festival community church calendar panigiri εκδηλωσεισ πανηγυρι' },
  { id: 'stock-trends', name: 'Stock Trends', about: 'What insiders, members of Congress, lobbyists and large holders report, next to an options calculator.', keys: 'stock trends insider congress lobbying options trades filings market' },
  { id: '0dte', name: '0DTE Research Lab', about: 'Tests rules for options that expire the same day, with an opening range, dealer gamma and an honest result.', keys: '0dte options spx same day expiry gamma gex backtest opening range' },
  { id: 'getmycoat', name: 'GetMyCoat', about: 'A coat check for venues that runs on a phone, with QR codes in place of paper tickets.', keys: 'getmycoat coat check cloakroom qr ticket venue nightclub γκαρνταρομπα' },
  { id: 'dev-env-ai', name: 'Dev Env AI', about: 'Describe your stack and get the install commands for your computer, with an AI model that runs in the page.', keys: 'dev env ai development environment install setup vscode ollama' },
];
/** Projects that a query names. A generic word alone, such as "search", is not enough for a card on the web tab. */
export function findProjects(query, loose = false) {
  const q = words(query), text = q.join(' '); if (!q.length) return loose ? PROJECTS : [];
  const hit = p => { const n = words(p.name).join(' '); return text === n || text === p.id.replace(/-/g, ' ') || (n.length > 4 && (' ' + text + ' ').includes(' ' + n + ' ')) || (p.id === 'tsearch' && q.includes('teddy')) || (p.id === 'getmycoat' && text.replace(/ /g, '').includes('getmycoat')); };
  const exact = PROJECTS.filter(hit); if (exact.length || !loose) return exact;
  return PROJECTS.map(p => { const k = new Set(words(p.name + ' ' + p.keys + ' ' + p.about)); return [p, q.filter(w => k.has(w)).length]; }).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
}

const CUES = new Set(words('connect connected connects connection related relate relates relationship relation versus compare comparison linked link links between vs path common σχεση συνδεονται συνδεεται συνδεση μεταξυ κοινο'));
/** Pages a query names, longest names first, in the order they appear. */
export function named(engine, query) {
  const w = words(query), used = Array(w.length).fill(false), out = [], short = engine.names?.find(query) || [];
  for (let n = Math.min(6, w.length); n > 0; n--) for (let i = 0; i + n <= w.length; i++) { if (used.slice(i, i + n).some(Boolean)) continue; const k = w.slice(i, i + n).join(' '), other = short.find(f => f.from === i && f.to === i + n); if (n === 1 && !other && (w[i].length < 3 || CUES.has(w[i]))) continue; const d = other ? other.i : engine.titles.get(k); if (d == null || out.some(o => o.d === d)) continue; out.push({ d, at: i }); used.fill(true, i, i + n); }
  return out.sort((a, b) => a.at - b.at).map(o => o.d);
}
/** Shortest chain of links between two pages, going around the pages everyone links to when another way of the same length exists. */
export function chain(nb, weight, a, b, max = 7) {
  if (a === b) return [a]; const from = new Map([[a, -1]]); let ring = [a];
  for (let step = 0; step < max && ring.length; step++) { const next = new Map(); for (const i of ring) for (const j of nb[i]) if (!from.has(j) && (!next.has(j) || weight[i] < weight[next.get(j)])) next.set(j, i); for (const [j, i] of next) from.set(j, i); if (next.has(b)) { const p = [b]; while (p[0] !== a) p.unshift(from.get(p[0])); return p; } ring = [...next.keys()]; }
  return null;
}
/** "How is A connected to B": the chain of links, shared neighbours and a sentence that names both, when there is one. */
export function relation(engine, query, sentences) {
  if (!words(query).some(w => CUES.has(w))) return null; const [a, b] = named(engine, query); return a == null || b == null ? null : between(engine, a, b, sentences);
}
/** How two pages connect: the chain of links, the pages both link to, and a sentence that names both. */
export function between(engine, a, b, sentences) {
  const { nb, ix, docs } = engine, path = chain(nb, ix.pr, a, b), shared = nb[a].filter(i => nb[b].includes(i)).sort((x, y) => ix.pr[y] - ix.pr[x]).slice(0, 6), key = i => words(docs[i].t.replace(/\s*\(.*$/, '')).join(' '), ka = key(a), kb = key(b); let quote = null;
  // On a third page, "his writings" is about somebody else, so only sentences that stand alone are quoted from there.
  for (const i of [a, b, ...shared, ...nb[a], ...nb[b]]) { const s = sentences(docs[i].b).find(s => { if (i !== a && i !== b && /\b(he|she|his|her|him|it|its|they|their|them|this|these)\b/i.test(s)) return false; const f = ' ' + words(s).join(' ') + ' '; return f.includes(' ' + ka + ' ') && f.includes(' ' + kb + ' '); }); if (s) { quote = { s, d: docs[i] }; break; } }
  return { a, b, path, shared, quote };
}

/** A short follow-up such as "and when was it built" is about the previous answer, so the previous subject joins the words. */
export function followUp(query, topic) {
  if (!topic) return query; const w = words(query), vague = /^(and|also|what about|how about|και|κι)\b|\b(it|its|they|them|their|he|she|his|her|this|that|these|those|αυτο|αυτοσ|αυτη|αυτα)\b/i.test(w.join(' ')); return vague && w.length < 9 && !w.join(' ').includes(words(topic).join(' ')) ? `${topic} ${query}` : query;
}

/** Companies ranked by how many separate people and firms reported something about them. Buying counts more than selling, since people sell for many reasons. */
export function rankCompanies({ insiders = [], congress = [], holders = [] }) {
  const by = new Map(), get = (key, t, c) => { let g = by.get(key); if (!g) by.set(key, g = { t: t || '', c: c || '', buyers: new Set(), sellers: new Set(), bought: 0, sold: 0, members: new Set(), holders: new Set(), last: '' }); g.t ||= t || ''; g.c ||= c || ''; return g; };
  const names = new Map(), norm = s => words(s || '').filter(w => !/^(inc|corp|corporation|co|company|ltd|plc|holdings|group|class|common|stock|the|sa|nv|de)$/.test(w)).join(' ');
  for (const r of insiders) { if (!r.t) continue; const g = get(r.t, r.t, r.c); names.set(norm(r.c), r.t); (r.b ? g.buyers : g.sellers).add(r.o); g[r.b ? 'bought' : 'sold'] += r.v || 0; if (r.f > g.last) g.last = r.f; }
  for (const r of congress) { if (!r.ticker) continue; const g = get(r.ticker, r.ticker, r.asset); g.members.add(r.name); if (r.filed > g.last) g.last = r.filed; }
  for (const r of holders) { const t = names.get(norm(r.company)); if (!t) continue; const g = by.get(t); g.holders.add(r.holder); if (r.f > g.last) g.last = r.f; }
  const rows = [...by.values()].map(g => ({ t: g.t, c: g.c.replace(/\s+-\s+(class [a-z] )?(common|ordinary|capital).*$/i, ''), buyers: g.buyers.size, sellers: g.sellers.size, bought: g.bought, sold: g.sold, members: g.members.size, holders: g.holders.size, last: g.last, score: 3 * g.buyers.size + 2 * g.members.size + 2 * g.holders.size + g.sellers.size })); const top = Math.max(1, ...rows.map(r => r.score));
  return rows.map(r => ({ ...r, share: r.score / top })).sort((x, y) => y.score - x.score || y.bought + y.sold - x.bought - x.sold || (x.t < y.t ? -1 : 1));
}
