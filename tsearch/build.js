// Everything that is computed ahead of time: LSA vectors, PageRank, communities and the graph layout. Pure functions, deterministic.
import { tokens, words, stem } from './text.js';
export const rng = seed => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Rows of [column, weight]: log tf × idf, unit length, terms seen in at least minDf documents. */
export function tfidf(docs, minDf = 2) {
  const tf = docs.map(d => { const m = new Map(); for (const w of tokens(`${d.t} ${d.t} ${d.b}`)) m.set(w, (m.get(w) || 0) + 1); return m; }), df = new Map(); for (const m of tf) for (const w of m.keys()) df.set(w, (df.get(w) || 0) + 1);
  const vocab = new Map(); for (const [w, n] of df) if (n >= minDf && n < docs.length * 0.4) vocab.set(w, vocab.size); const N = docs.length;
  const rows = tf.map(m => { const r = []; let s = 0; for (const [w, n] of m) if (vocab.has(w)) { const v = (1 + Math.log(n)) * Math.log(1 + N / df.get(w)); r.push([vocab.get(w), v]); s += v * v; } s = Math.sqrt(s) || 1; for (const x of r) x[1] /= s; return r; }); return { rows, vocab };
}
const mul = (rows, X, k) => { const Y = new Float64Array(rows.length * k); rows.forEach((r, i) => { for (const [j, v] of r) for (let c = 0; c < k; c++) Y[i * k + c] += v * X[j * k + c]; }); return Y; };
const mulT = (rows, m, Y, k) => { const X = new Float64Array(m * k); rows.forEach((r, i) => { for (const [j, v] of r) for (let c = 0; c < k; c++) X[j * k + c] += v * Y[i * k + c]; }); return X; };
function orth(Y, n, k) { for (let a = 0; a < k; a++) { for (let pass = 0; pass < 2; pass++) for (let b = 0; b < a; b++) { let d = 0; for (let i = 0; i < n; i++) d += Y[i * k + a] * Y[i * k + b]; for (let i = 0; i < n; i++) Y[i * k + a] -= d * Y[i * k + b]; } let s = 0; for (let i = 0; i < n; i++) s += Y[i * k + a] ** 2; s = Math.sqrt(s) || 1; for (let i = 0; i < n; i++) Y[i * k + a] /= s; } return Y; }
function jacobi(A, k) { const V = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => +(i === j))); for (let sweep = 0; sweep < 60; sweep++) { let off = 0; for (let p = 0; p < k; p++) for (let q = p + 1; q < k; q++) off += A[p][q] ** 2; if (off < 1e-18) break; for (let p = 0; p < k; p++) for (let q = p + 1; q < k; q++) { if (Math.abs(A[p][q]) < 1e-14) continue; const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c; for (let i = 0; i < k; i++) { const x = A[i][p], y = A[i][q]; A[i][p] = c * x - s * y; A[i][q] = s * x + c * y; } for (let i = 0; i < k; i++) { const x = A[p][i], y = A[q][i]; A[p][i] = c * x - s * y; A[q][i] = s * x + c * y; } for (let i = 0; i < k; i++) { const x = V[i][p], y = V[i][q]; V[i][p] = c * x - s * y; V[i][q] = s * x + c * y; } } } return { values: A.map((r, i) => r[i]), V }; }
/** Truncated SVD by subspace iteration. Returns U (documents × k, orthonormal columns) and the singular values, largest first. */
export function svd(rows, m, k, seed = 1, iters = 5) {
  const n = rows.length, l = Math.min(k + 10, n, m), rnd = rng(seed), G = new Float64Array(m * l).map(() => rnd() + rnd() + rnd() - 1.5); let Q = orth(mul(rows, G, l), n, l); for (let i = 0; i < iters; i++) { const Z = orth(mulT(rows, m, Q, l), m, l); Q = orth(mul(rows, Z, l), n, l); }
  const B = mulT(rows, m, Q, l), C = Array.from({ length: l }, () => Array(l).fill(0)); for (let j = 0; j < m; j++) for (let a = 0; a < l; a++) { const x = B[j * l + a]; if (x) for (let b = a; b < l; b++) C[a][b] += x * B[j * l + b]; } for (let a = 0; a < l; a++) for (let b = 0; b < a; b++) C[a][b] = C[b][a];
  const { values, V } = jacobi(C, l), ord = values.map((v, i) => [v, i]).sort((x, y) => y[0] - x[0]).slice(0, k), U = new Float64Array(n * ord.length); for (let i = 0; i < n; i++) ord.forEach(([, e], c) => { let s = 0; for (let a = 0; a < l; a++) s += Q[i * l + a] * V[a][e]; U[i * ord.length + c] = s; }); return { U, S: ord.map(([v]) => Math.sqrt(Math.max(0, v))), k: ord.length };
}
export function pagerank(links, d = 0.85, iters = 60) { const n = links.length; let p = new Float64Array(n).fill(1 / n); for (let t = 0; t < iters; t++) { const q = new Float64Array(n); let hang = 0; links.forEach((l, i) => { if (!l.length) hang += p[i]; else for (const j of l) q[j] += p[i] / l.length; }); for (let i = 0; i < n; i++) q[i] = (1 - d) / n + d * (q[i] + hang / n); p = q; } return p; }

/** Louvain modularity clustering on a weighted, undirected graph given as adjacency maps. Returns a community per node. */
export function louvain(adj, seed = 1) {
  let g = adj.map(m => new Map(m)), node = adj.map((_, i) => i); const rnd = rng(seed);
  for (let level = 0; level < 12; level++) {
    const n = g.length, deg = g.map(m => [...m.values()].reduce((a, b) => a + b, 0)), m2 = deg.reduce((a, b) => a + b, 0) || 1, com = g.map((_, i) => i), tot = [...deg], ord = [...com].sort(() => rnd() - 0.5); let any = false, moved = true;
    for (let pass = 0; moved && pass < 30; pass++) { moved = false; for (const i of ord) { const w = new Map(); for (const [j, x] of g[i]) if (j !== i) w.set(com[j], (w.get(com[j]) || 0) + x); const old = com[i]; tot[old] -= deg[i]; let best = old, gain = (w.get(old) || 0) - tot[old] * deg[i] / m2; for (const [c, x] of w) { const v = x - tot[c] * deg[i] / m2; if (v > gain + 1e-12) { gain = v; best = c; } } tot[best] += deg[i]; if (best !== old) { com[i] = best; moved = any = true; } } }
    if (!any) break; const id = new Map(); for (const c of com) if (!id.has(c)) id.set(c, id.size); const h = Array.from({ length: id.size }, () => new Map()); g.forEach((m, i) => { const a = id.get(com[i]); for (const [j, x] of m) { const b = id.get(com[j]); h[a].set(b, (h[a].get(b) || 0) + x); } }); node = node.map(c => id.get(com[c])); g = h;
  } return node;
}
export function modularity(adj, com) { let m2 = 0, q = 0; const deg = adj.map(m => { let s = 0; for (const x of m.values()) s += x; m2 += s; return s; }), tot = new Map(); deg.forEach((d, i) => tot.set(com[i], (tot.get(com[i]) || 0) + d)); adj.forEach((m, i) => { for (const [j, x] of m) if (com[i] === com[j]) q += x; }); for (const t of tot.values()) q -= t * t / m2; return q / m2; }

/** Force layout: links pull, a grid of cell averages pushes, communities start on a spiral, the largest in the middle. Coordinates end up in ±1000. */
export function layout(edges, com, n, { iters = 260, seed = 3 } = {}) {
  const rnd = rng(seed), k = Math.max(...com) + 1, x = new Float64Array(n), y = new Float64Array(n), R = 30 * Math.sqrt(n); for (let i = 0; i < n; i++) { const a = com[i] * 2.39996, d = Math.sqrt((com[i] + 0.5) / k) * 1.1; x[i] = Math.cos(a) * R * d + (rnd() - 0.5) * R * 0.5; y[i] = Math.sin(a) * R * d + (rnd() - 0.5) * R * 0.5; }
  const deg = new Float64Array(n); for (const [a, b] of edges) { deg[a]++; deg[b]++; } let span = 2 * R; for (let t = 0; t < iters; t++) {
    const fx = new Float64Array(n), fy = new Float64Array(n), cool = 1 - t / iters, cell = Math.max(90, span / 34), cells = new Map(); for (let i = 0; i < n; i++) { const key = Math.floor(x[i] / cell) * 100003 + Math.floor(y[i] / cell); let c = cells.get(key); if (!c) cells.set(key, c = { x: 0, y: 0, n: 0, m: [], gx: Math.floor(x[i] / cell), gy: Math.floor(y[i] / cell) }); c.x += x[i]; c.y += y[i]; c.n++; c.m.push(i); } const cs = [...cells.values()]; for (const c of cs) { c.x /= c.n; c.y /= c.n; }
    for (const c of cs) for (const o of cs) { if (Math.abs(c.gx - o.gx) <= 1 && Math.abs(c.gy - o.gy) <= 1) { for (const i of c.m) for (const j of o.m) if (i !== j) { const dx = x[i] - x[j], dy = y[i] - y[j], d2 = dx * dx + dy * dy + 25, f = 900 / d2; fx[i] += dx * f; fy[i] += dy * f; } } else { const dx = c.x - o.x, dy = c.y - o.y, f = 900 * o.n / (dx * dx + dy * dy); for (const i of c.m) { fx[i] += dx * f; fy[i] += dy * f; } } }
    for (const [a, b] of edges) { const dx = x[b] - x[a], dy = y[b] - y[a], f = 0.09 / Math.sqrt(Math.min(deg[a], deg[b])) * (com[a] === com[b] ? 1.6 : 0.5); fx[a] += dx * f; fy[a] += dy * f; fx[b] -= dx * f; fy[b] -= dy * f; }
    for (let i = 0; i < n; i++) { fx[i] -= x[i] * 0.012; fy[i] -= y[i] * 0.012; const s = Math.hypot(fx[i], fy[i]) || 1, step = Math.min(s, 60 * cool + 1); x[i] += fx[i] / s * step; y[i] += fy[i] / s * step; }
    span = 0; for (let i = 0; i < n; i++) span = Math.max(span, Math.abs(x[i]) * 2, Math.abs(y[i]) * 2); // cells grow with the map, so their number stays bounded
  } const r = [...x].map((v, i) => Math.hypot(v, y[i])).sort((a, b) => a - b)[Math.floor(n * 0.98)] || 1; return [...x].map((v, i) => [Math.round(v / r * 1000), Math.round(y[i] / r * 1000)]);
}
/** Raise it when groupNames changes, so that the names are made again without a new crawl. */
export const NAMING = 2;
/** What each group of pages is about: { top: its pages, the one that names it first, size, terms: its main words }, for the forty largest.
 * The page with the most links inside is often too narrow for a name, such as Techno for all of music. So the words that set the group apart from the rest choose among the well-linked pages: Music. Notes give no names, unless there is nothing else. */
export function groupNames(docs, com, pr, edges, most = 40) {
  const n = docs.length, has = docs.map(d => new Set(tokens(`${d.t} ${d.b}`))), count = list => { const m = new Map(); for (const i of list) for (const w of has[i]) m.set(w, (m.get(w) || 0) + 1); return m; }, all = count(docs.keys()), nb = docs.map(() => []); for (let i = 0; i < edges.length; i += 2) { nb[edges[i]].push(edges[i + 1]); nb[edges[i + 1]].push(edges[i]); }
  const groups = []; com.forEach((c, i) => { if (c < most) (groups[c] ||= []).push(i); });
  return groups.map((ids, c) => {
    const pages = ids.filter(i => !docs[i].n), list = pages.length ? pages : ids, inside = count(list), own = w => { const a = (inside.get(w) || 0) / list.length, b = ((all.get(w) || 0) - (inside.get(w) || 0)) / Math.max(1, n - list.length); return Math.max(0, a * Math.log((a + 0.002) / (b + 0.002))); };
    const tell = [...inside.keys()].map(w => [w, own(w)]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).slice(0, 400), weight = new Map(tell.map(([w, x]) => [w, x / (tell[0][1] || 1)]));
    const score = i => { const t = tokens((docs[i].t || '').replace(/\s*\([^)]*\)$/, '')), fit = t.reduce((s, w) => s + (weight.get(w) || 0), 0) / (t.length || 1), near = nb[i].filter(j => com[j] === c).length; return (0.02 + fit * fit) * (near * (0.4 + Math.sqrt(pr[i]))) ** 0.4 * (0.5 + near / (nb[i].length || 1)) * (t.length > 1 ? 0.85 : 1); };
    const by = new Map(list.map(i => [i, score(i)])), top = [...list].sort((a, b) => by.get(b) - by.get(a) || a - b).slice(0, 3), shown = tell.slice(0, 4).map(x => x[0]), forms = new Map(shown.map(w => [w, new Map()]));
    for (const i of list) for (const w of words(docs[i].b || '')) { const m = forms.get(stem(w)); if (m) m.set(w, (m.get(w) || 0) + 1); }
    return { top, size: ids.length, terms: shown.map(w => [...forms.get(w)].sort((a, b) => b[1] - a[1])[0]?.[0] || w) };
  });
}
/** docs: [{ t, b, e, links: [index] }] -> the two files the page loads. */
export function build(docs, { k = 64 } = {}) {
  const n = docs.length, { rows, vocab } = tfidf(docs), { U, S, k: kk } = svd(rows, vocab.size, Math.min(k, n - 1)), vec = new Int8Array(n * kk), len = new Float64Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let c = 0; c < kk; c++) s += (U[i * kk + c] * S[c]) ** 2; len[i] = s = Math.sqrt(s) || 1; for (let c = 0; c < kk; c++) vec[i * kk + c] = Math.round(Math.max(-1, Math.min(1, U[i * kk + c] * S[c] / s)) * 127); }
  const cos = (a, b) => { let s = 0; for (let c = 0; c < kk; c++) s += vec[a * kk + c] * vec[b * kk + c]; return s / 16129; }, links = docs.map((d, i) => [...new Set(d.links)].filter(j => j !== i && j >= 0 && j < n)), pr = pagerank(links), indeg = new Uint32Array(n); for (const l of links) for (const j of l) indeg[j]++;
  // The full link graph is a hairball. Keep each page's most telling links: close in meaning and not pointing at a page everyone links to.
  const seen = new Set(), edges = []; links.forEach((l, i) => l.map(j => [j, Math.max(0, cos(i, j)) + (links[j].includes(i) ? 0.25 : 0) - 0.04 * Math.log1p(indeg[j])]).sort((a, b) => b[1] - a[1]).slice(0, 5).forEach(([j]) => { const key = i < j ? i * n + j : j * n + i; if (!seen.has(key)) { seen.add(key); edges.push([Math.min(i, j), Math.max(i, j)]); } }));
  // A page without any link would float alone. Tie it to the two pages closest in meaning.
  const tied = new Uint8Array(n); for (const [a, b] of edges) tied[a] = tied[b] = 1; for (let i = 0; i < n; i++) if (!tied[i]) { let a = -1, b = -1, ca = 0.2, cb = 0.2; for (let j = 0; j < n; j++) if (j !== i) { const c = cos(i, j); if (c > ca) { b = a; cb = ca; a = j; ca = c; } else if (c > cb) { b = j; cb = c; } } for (const j of [a, b]) if (j >= 0) { const key = i < j ? i * n + j : j * n + i; if (!seen.has(key)) { seen.add(key); edges.push([Math.min(i, j), Math.max(i, j)]); } } }
  const adj = Array.from({ length: n }, () => new Map()); for (const [a, b] of edges) { const w = 0.2 + Math.max(0, cos(a, b)); adj[a].set(b, w); adj[b].set(a, w); } const raw = louvain(adj), size = new Map(); raw.forEach(c => size.set(c, (size.get(c) || 0) + 1)); const order = [...size].sort((a, b) => b[1] - a[1]).map(x => x[0]), com = raw.map(c => order.indexOf(c)), q = modularity(adj, com);
  const best = Math.max(...pr), rank = [...pr].map(x => +(x / best).toFixed(4)), names = groupNames(docs, com, rank, edges.flat());
  return { k: kk, sigma: S.map(x => +x.toFixed(4)), len: [...len].map(x => +x.toFixed(4)), vec: Buffer.from(vec.buffer).toString('base64'), pr: rank, com, names, naming: NAMING, modularity: +q.toFixed(3), xy: layout(edges, com, n), edges: edges.flat() };
}
const OTHER_SPACE = /^:?\s*(file|image|media|category|help|wikipedia|wp|portal|template|special|draft|user|talk|module|mos|wikt|wiktionary|commons|species|[a-z]{2,3}(-[a-z]+)?)\s*:/i;
/** Titles of the articles that a page's wikitext links to, in order, each once. Links inside notes and comments are left out. */
export function wikiLinks(text) {
  const out = new Set(); for (const m of text.replace(/<!--[\s\S]*?-->/g, '').replace(/<ref[^>]*\/>/gi, '').replace(/<ref[\s\S]*?<\/ref>/gi, '').matchAll(/\[\[([^[\]|#\n]+)(?:#[^[\]|\n]*)?(?:\|[^[\]]*)?\]\]/g)) { if (OTHER_SPACE.test(m[1])) continue; const t = m[1].replace(/_/g, ' ').replace(/\s+/g, ' ').replace(/^[:\s]+|\s+$/g, ''); if (t) out.add(t[0].toUpperCase() + t.slice(1)); }
  return [...out];
}
/** Which pages to read next. votes: title -> Map(seed -> weight). The seed with the fewest pages so far chooses first, so no field crowds out the others. Every second place goes to the page that is wanted most by all of them together. */
export function choose(votes, size, n) {
  const by = new Map(); for (const [t, m] of votes) { let all = 0, seed = null, top = -1; for (const [o, w] of m) { all += w; if (w > top) { top = w; seed = o; } } if (!by.has(seed)) by.set(seed, []); by.get(seed).push([t, all]); }
  for (const l of by.values()) l.sort((a, b) => b[1] - a[1]); const count = new Map([...by.keys()].map(o => [o, size.get(o) || 0])), out = [];
  while (out.length < n && by.size) { let seed = null, low = Infinity; for (const [o, l] of by) { const x = out.length % 2 ? -l[0][1] : count.get(o); if (x < low) { low = x; seed = o; } } const l = by.get(seed); out.push([l.shift()[0], seed]); count.set(seed, count.get(seed) + 1); if (!l.length) by.delete(seed); }
  return out;
}
/** What the notes point to, most wanted first, as Wikipedia writes titles. These articles are read before any link is followed. */
export function topics(notes) {
  const n = new Map(); for (const [, , , links, src = []] of notes) for (const t of new Set([...src, ...links])) { const k = t[0].toUpperCase() + t.slice(1); n.set(k, (n.get(k) || 0) + 1); }
  return [...n].sort((a, b) => b[1] - a[1]).map(x => x[0]);
}
/** Articles followed by the notes. A note links to the articles it names and to notes with that title; find() turns a name into an article's place. */
export function withNotes(articles, notes, find) {
  const base = articles.length, title = new Map(notes.map(([t], i) => [t.toLowerCase(), base + i]));
  return [...articles, ...notes.map(([t, b, n, links, src = []]) => ({ t, b, e: 0, n, src, links: [...new Set([...src, ...links].map(x => find(x[0].toUpperCase() + x.slice(1)) ?? title.get(x.toLowerCase())).filter(i => i != null))] }))];
}
