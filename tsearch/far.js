// The large index beside the pages that every visitor has. Those pages (the core) read the question: spelling, other names, Greek cases, the other keyboard. The large index brings the best of all pages, and the engine orders the two together by its own rules, with word counts from the whole collection.
// The index stands on this host under /tsearch-index/, with a file that says what is current and the code that opens it. How it is made: github.com/theoko/tsearch-index. No DOM here.
import { Engine } from './engine.js'; import { words, tokens } from './text.js'; import { root } from './greek.js';
const TAKE = 24, HOME = new URL('../tsearch-index/', import.meta.url).href;
const address = (wiki, t) => `https://${wiki}.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, '_'))}`;
export class Wide {
  /** core: the engine of this page. `load(address)` gives { now, open }, for tests. */
  constructor(core, { home = HOME, load = current } = {}) { Object.assign(this, { core, home, load, index: null, opening: null, kept: new Map() }); }
  /** Reads what is current and the tables that every search needs. It is called early, when somebody begins to type. */
  start() { return this.opening ||= this.load(this.home).then(async ({ now, open }) => { const index = open(now, this.home); await Promise.all([index.large.start(), index.ready, index.small?.start()]); return (this.index = index); }).catch(e => { this.opening = null; throw e; }); }
  /** How many pages there are, and when Wikipedia looked like this. */
  get pages() { return this.index?.pagesNow || 0; } get at() { return this.index ? new Date(this.index.at) : null; }
  /** { asked, hits: [{ d, score }], engine, marks, called }: the best pages of both, best first. `called` says that a page has the search as its name. A page that the core has keeps its number `i` there. */
  search(query, o) { const k = JSON.stringify([query, o]), had = this.kept.get(k); if (had) return had; const p = this.look(query, o); this.kept.set(k, p); p.catch(() => this.kept.delete(k)); if (this.kept.size > 30) this.kept.delete(this.kept.keys().next().value); return p; }
  async look(query, { limit = 60, plain = false } = {}) { try { return this.join(query, await this.bring(query, plain), limit, plain); } catch (e) { if (!/answered 4\d\d/.test(e.message) || !this.index) throw e; /* The hour is over and the files have moved on. */ this.opening = this.index = null; return this.join(query, await this.bring(query, plain), limit, plain); } }
  /** What the large index has for the question as the core reads it. */
  async bring(query, plain) {
    const { core } = this, index = await this.start(), typed = core.search(query, { limit: 60, plain }), better = plain ? null : core.suggest(query), fixed = better && core.search(better, { limit: 60 }), use = fixed?.hits.length && fixed.hits[0].score > (typed.hits[0]?.score || 0) * 0.8, near = use ? fixed : typed, asked = use ? better : query, read = plain ? { found: [], text: query } : core.read(asked);
    // A question that the core understood goes out twice in one: as it was read, and as it was typed. A name that the core does not have is only in the second.
    const texts = [...new Set([read.text, asked].map(t => words(t).join(' ')).filter(Boolean))], got = await Promise.all(texts.map(t => index.rank(t, { limit: TAKE }))), best = new Map(); got.forEach((g, n) => { for (const h of g.hits) { const x = best.get(h.page); if (!x || x.score < h.score) best.set(h.page, { ...h, by: n }); } });
    const list = [...best.values()].sort((a, b) => b.score - a.score).slice(0, TAKE + 8), pages = await index.pages(list.map(h => h.page)); return { near, asked, read, texts, found: got.flatMap(g => g.found), list, pages };
  }
  join(query, { near, asked, read, texts, found, list, pages }, limit, plain) {
    const { core, index } = this, docs = [], pr = [], also = [], from = [], at = new Map(), lift = x => (100 ** x - 1) / 99, key = (t, el) => (el ? 'el:' : '') + t;
    const add = (d, p, el) => { const k = key(d[0], el); if (at.has(k)) return at.get(k); at.set(k, docs.length); docs.push(d); pr.push(p); also.push(0); return docs.length - 1; };
    pages.forEach((d, n) => { const el = d.wiki === 2, i = add([d.t, d.g ? d.b + ' ' + d.g : d.b, d.e || 0], lift(index.prior(d.page)), el); from[i] = { ...d, el }; if (list[n].name === 1) also[i] = texts[list[n].by]; });
    for (const h of near.hits) { const d = h.d; if (d.own) continue; const i = add([d.t, d.b, d.e || 0, d.note || undefined], core.ix.pr[d.i], false); from[i] = { ...from[i], core: d }; if (!also[i] && core.ix.also?.[d.i]) also[i] = core.ix.also[d.i]; }
    if (!docs.length) return { asked, hits: [], engine: null, marks: tokens(query) }; const n = docs.length, all = index.n, E = new Engine(docs, { k: 1, sigma: [1], len: Array(n).fill(1), vec: btoa('\0'.repeat(n)), pr, com: Array(n).fill(0), names: [], edges: [], also });
    // How rare a word is comes from all pages and not from the few that are here.
    const own = E.idf.bind(E), df = new Map(found.map(t => [t.w, t.df])); E.idf = w => { const x = df.get(root(w)); return x ? Math.log(1 + (all - x + 0.5) / (x + 0.5)) : own(w); }; E.avg = index.avg;
    // Both speak the same scale. A page of the core keeps the points it has there, where its place by meaning is known too.
    const r = E.search(read.found.length ? read.text : asked, { limit: 60, plain }), score = new Map(r.hits.map(h => [h.d.i, h.score])); for (const h of near.hits) { if (h.d.own) continue; const i = at.get(key(h.d.t)); score.set(i, Math.max(score.get(i) ?? -1, h.score)); }
    const hits = [...score].map(([i, s]) => { const x = from[i], c = x.core, d = E.docs[i]; Object.assign(d, x.t ? { b: x.b, g: x.g, page: x.page, time: x.time, el: x.el, url: address(x.el ? 'el' : 'en', x.t) } : { url: c.url }, c && { note: c.note, src: c.src }); d.core = c || null; return { d, score: s, parts: { words: 1, meaning: 0, rank: pr[i] } }; }).sort((a, b) => b.score - a.score || a.d.i - b.d.i).slice(0, limit);
    return { asked, hits, engine: E, marks: r.marks, exact: r.exact, about: r.about, ask: r.ask, q: r.q, called: list.some(h => h.name === 1) };
  }
  /** The pages that a page is tied to, with their titles. */
  async near(page) { const i = await this.start(); return (await i.near([page]))[0].near; }
  /** Where a page stands among all: 1 is the best known. */
  rank(page) { const { index } = this; return Math.max(1, Math.round((1 + index.n) ** (1 - index.prior(page)))); }
}
/** What the small file says that goes with the index: how many pages, as of when, where the files are. */
export async function standing(home = HOME) { const r = await fetch(home + 'now.json', { cache: 'no-cache' }); if (!r.ok) throw new Error(`the large index answered ${r.status}`); return r.json(); }
async function current(home) { const now = await standing(home); return { now, open: (await import(home + now.reader)).open }; }
