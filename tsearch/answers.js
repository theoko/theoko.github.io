// Answers that are not plain page results: how two things connect, which project is meant, what the filings say about a company. No DOM here.
import { words } from './text.js'; import { timely } from '../stock-trends/late.js';

/** The kinds of result: the word in the address (?cat=…) and the name on the tab. The first ones are always there, the others come with More. */
export const KINDS = [['web', 'Pages'], ['ai', 'Chat'], ['images', 'Images'], ['videos', 'Videos'], ['news', 'News'], ['forums', 'Forums'], ['finance', 'Insider trades'], ['notes', 'Notes'], ['maps', 'Places'], ['projects', 'Projects'], ['files', 'Your files']], FIRST = 5;

export const PROJECTS = [
  { id: 'tsearch', name: 'tSearch', about: 'The search you are using now: Wikipedia articles and short notes, ordered by words, meaning and links, and a map of how they connect.', keys: 'search engine teddy tsearch crawler elasticsearch laravel java index' },
  { id: 'argus', name: 'Argus', about: 'Describe a subject in a few words. Argus searches eight open sources for it and shows what is new since last time.', keys: 'argus reconnaissance radar monitor manifest toml watch sources' },
  { id: 'greek-events', name: 'Greek Events', about: 'Festivals, feast days, dances and food of the Greek community, city by city, with a calendar you can subscribe to.', keys: 'greek events festival community church calendar gatherings panigiri εκδηλωσεισ πανηγυρι' },
  { id: 'stock-trends', name: 'Stock Trends', about: 'How fearful or greedy the market is today, and more than 3,500 single stocks. And who is buying: insiders, Congress and big funds.', keys: 'stock trends insider congress lobbying options calculator trades filings market' },
  { id: '0dte', name: '0DTE Research Lab', about: 'Tests simple rules for trading options that end the same day, and lets you trade past sessions yourself.', keys: '0dte options spx same day expiry gamma gex backtest opening range' },
  { id: 'getmycoat', name: 'GetMyCoat', about: 'A coat check for clubs and events that runs on one phone, with QR tickets instead of paper ones.', keys: 'getmycoat coat check cloakroom qr ticket venue nightclub γκαρνταρομπα' },
  { id: 'dev-env-ai', name: 'Dev Env AI', about: 'Say what you want to build, and get the install script for your computer.', keys: 'dev env ai development environment stack install commands setup vscode ollama' },
  { id: 'filing-search', name: 'Filing search', about: 'Opens a company’s quarterly report and finds the sentences that name a phrase and state an amount, with the ones that the filter lost.', keys: 'filing search 10-q sec edgar tariff refund quarterly report sentences python' },
  { id: 'greece-news-sites', name: 'Greece news sites', about: 'The news sites of Greece in the order of how often they are opened in Greece, with the local papers of every region and what went up or down in a year.', keys: 'greek news media newspapers local list ranking python εφημεριδεσ ειδησεισ τοπικα νεα' },
  { id: 'supportbot', name: 'supportbot', about: 'Answers questions about FastAPI, or about the docs of any public repository, with the part of the documentation that says it, and admits it when there is none.', keys: 'support bot llm app build claude rag bm25 fastapi documentation docs questions episodes python mcp' },
  { id: 'teddyos', name: 'teddyOS', about: 'A Linux desktop that starts with a question. Its Search runs in the browser, over your own folder, its help and what tSearch has read.', keys: 'os operating system linux debian desktop gnome utm virtual machine iso intent permissions' },
];
/** Work that is public on GitHub and has no page here. `old`: finished and archived. Its name is a common word in most cases, so it is found on the projects tab only. */
export const CODE = [
  { repo: 'Kallendr', name: 'Kallendr', about: 'A calendar app for teams.', keys: 'calendar teams android', old: 1 },
  { repo: 'socket-radar-web', name: 'socket-radar', about: 'Reads and steers a radar built on an Arduino Uno from the browser.', keys: 'arduino uno radar socket.io', old: 1 },
  { repo: 'GameEngine', name: 'GameEngine', about: 'A game engine in Java on OpenGL.', keys: 'java opengl game engine', old: 1 },
  { repo: 'messenger', name: 'messenger', about: 'A messenger in PHP and JavaScript with MySQL.', keys: 'php mysql chat', old: 1 },
  { repo: 'PHPigeon', name: 'PHPigeon', about: 'A web application for mailing many people, made with Laravel 5.2.', keys: 'php laravel mail', old: 1 },
  { repo: 'fin-website-crawler', name: 'fin-website-crawler', about: 'Textual analysis for stocks, a project of the studies at WPI.', keys: 'stocks crawler text analysis python iqp', old: 1 },
  { repo: 'PDO_FUNCTIONS', name: 'PDO_FUNCTIONS', about: 'Methods in PHP that fetch from a database with little code.', keys: 'php pdo database query builder mysql', old: 1 },
  { repo: 'P2P-Botnet', name: 'P2P-Botnet', about: 'Coursework on network security: how machines of a botnet find each other without a center.', keys: 'network security coursework peer', old: 1 },
  { repo: 'cs3516-project1', name: 'HTTP client and server', about: 'Coursework: an HTTP client and an HTTP server in Python 2.7.', keys: 'http server client python coursework network', old: 1 },
  { repo: 'cs3013-project1', name: 'A simple shell', about: 'Coursework on operating systems: a shell in C.', keys: 'shell c coursework operating systems', old: 1 },
];
/** Work that is private: the owner chose on 2026-12-24 to name these five here, each with this one line. There is no link, and nothing else about them belongs in this repository. */
export const PRIVATE = [
  { name: 'Ergon', about: 'A work graph of an engineering organization, built from its real work signals.' },
  { name: 'Agentic Fleet Sim', about: 'A simulated factory floor, run by agents through MCP.' },
  { name: 'Downtime Watcher', about: 'A camera that notices when a machine stops.' },
  { name: 'Temporal Learning', about: 'A learning pack for Temporal and Playwright on Kubernetes.' },
  { name: 'Deisolate', about: 'A catalogue of ways back into a room, and one move a day.' },
].map(p => ({ ...p, keys: '', shut: 1 }));
/** Projects that a query names. A generic word alone, such as "search", is not enough for a card on the web tab. */
export function findProjects(query, loose = false) {
  const q = words(query), text = q.join(' '), all = [...PROJECTS, ...CODE, ...PRIVATE]; if (!q.length) return loose ? all : [];
  const hit = p => { const n = words(p.name).join(' '); if (p.repo) return (loose || !p.old) && (text === n || text === words(p.repo).join(' ')); if (p.shut) return text === n || (n.includes(' ') && (' ' + text + ' ').includes(' ' + n + ' ')); return text === n || text === p.id.replace(/-/g, ' ') || (n.length > 4 && (' ' + text + ' ').includes(' ' + n + ' ')) || (p.id === 'tsearch' && q.includes('teddy')) || (p.id === 'greek-events' && text === 'greek community events') || (p.id === 'getmycoat' && text.replace(/ /g, '').includes('getmycoat')); };
  const exact = all.filter(hit); if (exact.length || !loose) return exact;
  return all.map(p => { const k = new Set(words(p.name + ' ' + p.keys + ' ' + p.about)); return [p, q.filter(w => k.has(w)).length]; }).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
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
  if (!topic) return query; const w = words(query), vague = /^(?:and|also|what about|how about|και|κι)(?!\p{L})|(?<!\p{L})(?:it|its|they|them|their|he|she|his|her|this|that|these|those|αυτο|αυτοσ|αυτη|αυτα)(?!\p{L})/iu.test(w.join(' ')); return vague && w.length < 9 && !w.join(' ').includes(words(topic).join(' ')) ? `${topic} ${query}` : query;
}

/** The page of a company by the name it files under: "NVIDIA CORP" is Nvidia. The company Fox is not the animal, so the page has to begin like one about a company. */
export function pageOf({ titles, docs }, name, sentences) {
  for (let w = words(name).map(x => ({ corp: 'corporation', co: 'company' })[x] || x); w.length; w.pop()) { const d = docs[titles.get(w.join(' '))]; if (d && !d.note && /\b(Inc|Corporation|Company)\b|^.{0,90}? is an? [A-Z]/.test(sentences(d.b)[0])) return d; if (!/^(inc|corp|corporation|co|company|ltd|plc|holdings?|group|nv|sa|se|ag|com|de|new|the|trust|class|[a-z])$/.test(w.at(-1))) return null; } return null;
}

/** Companies ranked by how many separate people and firms reported something about them. A trade that a House member reported more than 90 days after it was made says nothing about now, so it does not count, and neither does a holder who reports to have fallen under 5%. Buying counts more than selling, since people sell for many reasons. */
export function rankCompanies({ insiders = [], congress = [], holders = [] }) {
  const by = new Map(), get = (key, t, c) => { let g = by.get(key); if (!g) by.set(key, g = { t: t || '', c: c || '', buyers: new Set(), sellers: new Set(), bought: 0, sold: 0, members: new Set(), holders: new Set(), last: '' }); g.t ||= t || ''; g.c ||= c || ''; return g; };
  const names = new Map(), norm = s => words(s || '').filter(w => !/^(inc|corp|corporation|co|company|ltd|plc|holdings|group|class|common|stock|the|sa|nv|de)$/.test(w)).join(' ');
  for (const r of insiders) { if (!r.t) continue; const g = get(r.t, r.t, r.c); names.set(norm(r.c), r.t); (r.b ? g.buyers : g.sellers).add(r.o); g[r.b ? 'bought' : 'sold'] += r.v || 0; if (r.f > g.last) g.last = r.f; }
  for (const r of congress) { if (!r.ticker || !timely(r)) continue; const g = get(r.ticker, r.ticker, r.asset); g.members.add(r.name); if (r.filed > g.last) g.last = r.filed; }
  for (const r of holders) { const t = names.get(norm(r.company)); if (!t || (r.pct != null && r.pct < 5)) continue; const g = by.get(t); g.holders.add(r.holder); if (r.f > g.last) g.last = r.f; }
  const rows = [...by.values()].map(g => ({ t: g.t, c: g.c.replace(/\s+-\s+(class [a-z] )?(common|ordinary|capital).*$/i, ''), buyers: g.buyers.size, sellers: g.sellers.size, bought: g.bought, sold: g.sold, members: g.members.size, holders: g.holders.size, last: g.last, score: 3 * g.buyers.size + 2 * g.members.size + 2 * g.holders.size + g.sellers.size })); const top = Math.max(1, ...rows.map(r => r.score));
  return rows.map(r => ({ ...r, share: r.score / top })).sort((x, y) => y.score - x.score || y.bought + y.sold - x.bought - x.sold || (x.t < y.t ? -1 : x.t > y.t ? 1 : 0));
}
