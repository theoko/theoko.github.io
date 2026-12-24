// Finds the sections of a documentation that answer a question, and says when there is none. No network and no DOM.
const SMALL = new Set('a an the of to in is are and or for on with at by from as it its how what who when where why which do does did done be been was were am will would could should can may might i you we they my your our their this that these those there here about any some much many s t d ll m re ve also such than then into without want need way best get let use using make please tell me if so just only one after before during between another other else own now still again set making getting having doing being'.split(' '));
export function stem(w) {
  if (!/^[a-z]+$/.test(w) || w.length < 4) return w; if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y'; if (/(?:ss|us|is)$/.test(w)) return w; if (/(?:xes|ches|shes|sses|zes)$/.test(w)) return w.slice(0, -2); if (w.endsWith('s')) w = w.slice(0, -1);
  for (const e of ['ing', 'ed']) if (w.endsWith(e) && w.length > e.length + 2 && /[aeiouy]/.test(w.slice(0, -e.length))) { const r = w.slice(0, -e.length); return /([bdfgmnprt])\1$/.test(r) ? r.slice(0, -1) : r.length > 4 && r.endsWith('e') ? r.slice(0, -1) : r; } return w.length > 5 && w.endsWith('e') ? w.slice(0, -1) : w;
}
/** Words of a text. A name in code gives its parts as well: "CORSMiddleware" is also cors and middleware, "status_code" also status and code. */
export function words(s) {
  const out = []; for (const [w] of s.matchAll(/[\p{L}\p{N}_]+(?:\+\+|#)?/gu)) { const parts = w.split('_').flatMap(p => p.split(/(?<=[a-z0-9])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])/)).filter(Boolean).map(p => p.toLowerCase()); if (parts.length > 1) out.push(w.toLowerCase()); for (const p of parts) { out.push(p); const bare = p.replace(/\d+$/, ''); if (bare !== p && bare.length > 3) out.push(bare); } } return out.map(stem);
}
const plain = q => q.replace(/\b(log|sign)(?:s|ged|ging)?[ -]in\b/gi, 'login').replace(/\bset(?:ting)? up\b/gi, 'configure').replace(/\breal[ -]time\b/gi, 'realtime');
/** The words of a question that say what it is about. */
export const asks = q => [...new Set(plain(q).match(/[\p{L}\p{N}_]+(?:\+\+|#)?/gu)?.flatMap(w => (SMALL.has(w.toLowerCase()) ? [] : [words(w)[0]])) || [])];

/** Other words for the same thing, as people ask and as documentation of web software says it. Not about one documentation. */
const SAME = [
  'frontend react vue angular cors origin', 'port origin', 'login auth authentication security password', 'startup start boot lifespan shutdown', 'upload file multipart', 'email background task', 'optional default none', '404 notfound missing exist error exception handl',
  'database db sql orm postgres mysql sqlite', 'config configuration setting', 'environment env variable setting', 'test pytest testclient', 'html template jinja', 'image css static javascript', 'split bigger structure router', 'several multiple', 'header', 'docker container image kubernet', 'worker process gunicorn', 'title description metadata', 'redirect redirectrespons',
  'validate validation constraint length pattern', 'character length string', 'most max maximum', 'least min minimum', 'hide exclude filter', 'update patch partial', 'list array nested', 'difference compare comparison alternative', 'async await concurrency', 'limit maximum size', 'realtime websocket sse stream push', 'reuse share dependency depend', 'measure time duration middleware', 'token jwt bearer oauth2', 'group tag', 'proxy nginx traefik prefix', 'https tls ssl certificate', 'debug debugger breakpoint', 'replace override', 'fixed enum choice predefined', 'install pip', 'cookie', 'query', 'chat websocket', 'turn disable', 'greater ge gt', 'less le lt', 'endpoint route path operation', 'hash bcrypt argon2',
].map(l => l.split(' ').map(stem));
const PRIOR = [[/^(?:tutorial|guide|learn)\//, 1.15], [/^advanced\//, 1.05], [/^how-?to\//, 0.85], [/^reference\//, 0.7], [/^(?:index|features|alternatives|benchmarks|history\S*|help\S*|project-\S*|about\/\S*)\.md$/, 0.8]];

/** Another word for a word of the question counts this much of the word itself. */
const SYN = 0.7;
export class Finder {
  constructor(sections) {
    this.sections = sections; const add = (m, l, w) => { for (const t of l) m.set(t, (m.get(t) || 0) + w); }; let total = 0; this.df = new Map(); this.pages = new Map();
    this.tf = sections.map(s => { const m = new Map(), body = words(s.blocks.filter(b => b.kind !== 'code').map(b => b.text).join(' ')), code = words(s.blocks.filter(b => b.kind === 'code').map(b => b.text).join(' ')); add(m, words(s.heading), 4); add(m, words(s.title), 2.5); add(m, words(s.path.replace(/\.mdx?$|index/g, ' ').replace(/[/-]/g, ' ')), 1); add(m, body, 1); add(m, code, 0.35); s.size = body.length + code.length * 0.35 + 20; total += s.size; for (const t of m.keys()) this.df.set(t, (this.df.get(t) || 0) + 1); if (!this.pages.has(s.path)) this.pages.set(s.path, []); this.pages.get(s.path).push(s.n); return m; });
    this.avg = total / (sections.length || 1);
  }
  idf(t) { const d = this.df.get(t) || 0; return Math.log(1 + (this.sections.length - d + 0.5) / (d + 0.5)); }
  /** The words of a question with their weights: [word, weight, the word it stands for]. */
  terms(question) { const own = asks(question), out = own.map(t => [t, 1, t]); for (const t of own) for (const g of SAME) if (g.includes(t)) for (const o of g) if (!own.includes(o) && this.df.has(o) && !out.some(x => x[0] === o)) out.push([o, SYN, t]); return out; }
  /** The best pages with their best sections, the best first: { section, score, more, code }. `more` are up to two other sections of the same page; `code` is its best section with an example, when the best one has none. */
  search(question, most = 5) {
    const terms = this.terms(question), k = 1.4, b = 0.6; if (!terms.length) return []; const scored = [];
    this.tf.forEach((tf, i) => { const by = new Map(); for (const [t, w, own] of terms) { const f = tf.get(t); if (!f) continue; const v = w * this.idf(t) * f * (k + 1) / (f + k * (1 - b + b * this.sections[i].size / this.avg)); by.set(own, (by.get(own) || 0) + v); } if (!by.size) return; let s = 0; for (const v of by.values()) s += v; const share = [...by.keys()].reduce((a, t) => a + this.idf(t), 0) / terms.filter(t => t[1] === 1).reduce((a, t) => a + this.idf(t[0]), 0); const path = this.sections[i].path; scored.push({ section: this.sections[i], score: s * (0.4 + 0.6 * share) * (PRIOR.find(p => p[0].test(path))?.[1] || 1) }); });
    const page = new Map(); for (const x of scored.sort((a, z) => z.score - a.score)) { const l = page.get(x.section.path) || []; if (l.length < 3) l.push(x.score); page.set(x.section.path, l); }
    for (const x of scored) { const l = page.get(x.section.path); x.page = l[0] + 0.25 * ((l[1] || 0) + (l[2] || 0)); x.rank = x.score + 0.35 * x.page; } const has = s => s.blocks.some(b => b.kind === 'code'); const out = new Map(); for (const x of scored.sort((a, z) => z.rank - a.rank || a.section.n - z.section.n)) { const p = out.get(x.section.path); if (!p) out.set(x.section.path, { section: x.section, score: x.score, more: [], code: null }); else { if (!p.code && has(x.section) && !has(p.section)) p.code = x.section; if (p.more.length < 2 && x.score > p.score * 0.5) p.more.push(x.section); } } return [...out.values()].slice(0, most);
  }
  /**
   * Does the best page speak of the question? `share` is how much of it the page covers, 0 to 1, `missing` the words that it does not have, `unknown` those that are nowhere in the documentation.
   * `sure` needs the names and the rare words of the question on that page: one about MongoDB is not answered by a page that speaks of transactions alone.
   */
  covers(question, hits) { const own = asks(question), terms = this.terms(question), unknown = own.filter(t => !this.df.has(t) && !terms.some(x => x[2] === t && x[1] < 1)); if (!hits.length || !own.length) return { share: 0, unknown, missing: own, sure: false }; const missing = [], at = this.pages.get(hits[0].section.path), all = own.reduce((a, t) => a + this.idf(t), 0); let got = 0; for (const t of own) { const has = o => at.some(i => this.tf[i].has(o)); if (has(t)) got += this.idf(t); else if (terms.some(x => x[1] < 1 && x[2] === t && has(x[0]))) got += 0.6 * this.idf(t); else missing.push(t); } const share = got / all, names = new Set((question.match(/(?<!^|[.?!]\s+)\b\p{Lu}[\p{L}\p{N}]*\b/gu) || []).map(w => words(w)[0])); return { share, unknown, missing, sure: share >= 0.4 && !missing.some(t => names.has(t) || (this.df.get(t) || 0) < this.sections.length / 150) }; }
}

/** The ranking of the first version, retrieve.py: BM25 over all words of the plain Markdown, no small words left out, no stems. */
export class First {
  constructor(pages) {
    this.chunks = []; for (const [path, md] of pages) { let head = '', body = [], fence = false; const end = () => { const t = body.join('\n').trim(); if (t.length >= 50) { let cur = ''; for (const p of t.split('\n\n')) { if (cur && cur.length + p.length > 2000) { this.chunks.push([path, head, cur]); cur = ''; } cur = cur ? `${cur}\n\n${p}` : p; } if (cur) this.chunks.push([path, head, cur]); } body = []; }; for (const line of md.split('\n')) { if (line.trimStart().startsWith('```')) fence = !fence; const m = fence ? null : /^(#{1,3}) +(.+?)\s*(\{.*\})?$/.exec(line); if (m) { end(); head = m[2]; } else body.push(line); } end(); }
    this.tf = this.chunks.map(c => { const m = new Map(); for (const [w] of `${c[1]} ${c[2]}`.toLowerCase().matchAll(/[a-z0-9_]+/g)) m.set(w, (m.get(w) || 0) + 1); return m; }); this.len = this.tf.map(m => [...m.values()].reduce((a, b) => a + b, 0)); this.avg = this.len.reduce((a, b) => a + b, 0) / (this.len.length || 1); this.df = new Map(); for (const m of this.tf) for (const w of m.keys()) this.df.set(w, (this.df.get(w) || 0) + 1);
  }
  search(q, most = 5) { const w = q.toLowerCase().match(/[a-z0-9_]+/g) || [], n = this.chunks.length; return this.tf.map((m, i) => [w.reduce((s, t) => { const f = m.get(t); if (!f) return s; const d = this.df.get(t); return s + Math.log(1 + (n - d + 0.5) / (d + 0.5)) * f * 2.5 / (f + 1.5 * (0.25 + 0.75 * this.len[i] / this.avg)); }, 0), i]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0] || b[1] - a[1]).slice(0, most).map(([score, i]) => ({ section: { path: this.chunks[i][0], heading: this.chunks[i][1] }, score })); }
}
/** The hits with only the best one of each page. */
export const byPage = hits => hits.filter((x, i) => hits.findIndex(y => y.section.path === x.section.path) === i);
export const right = (path, want) => want.some(w => (w.endsWith('/') ? path.startsWith(w) : path === w));
/** Place of the first right page among the hits, from 1; 0 when none is. */
export const place = (hits, want) => hits.findIndex(x => right(x.section.path, want)) + 1;
