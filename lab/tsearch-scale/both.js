// The search of the site on top of the far index. The pages that every visitor already has (the core) read the question: spelling, other names, Greek cases, the other keyboard.
// The far index brings candidates from all pages, and the engine of the site orders the best of both by its own rules, with word counts from the whole collection. No DOM here.
import { Engine } from '../../tsearch/engine.js'; import { tokens } from '../../tsearch/text.js'; import { root } from '../../tsearch/greek.js';
export class Both {
  constructor(core, far, { take = 24 } = {}) { Object.assign(this, { core, far, take }); }
  async search(query, { limit = 10 } = {}) {
    const { core, far } = this, typed = core.search(query, { limit: 20 }), better = core.suggest(query), fixed = better && core.search(better, { limit: 20 }), use = fixed?.hits.length && fixed.hits[0].score > (typed.hits[0]?.score || 0) * 0.8, near = use ? fixed : typed, asked = use ? better : query, text = core.read(asked).text;
    const got = await far.rank(text, { limit: this.take }), pages = await far.pages(got.hits.map(h => h.page)), docs = [], pr = [], also = [], at = new Map(), all = far.h.pages, lift = x => (100 ** x - 1) / 99;
    const add = (t, b, e, p, page) => { const had = at.get(t); if (had != null) { docs[had].page ??= page; return had; } at.set(t, docs.length); docs.push(Object.assign([t, b, e || 0], { page })); pr.push(p); also.push(0); return docs.length - 1; };
    pages.forEach((d, n) => { const i = add(d.t, d.g ? d.b + ' ' + d.g : d.b, d.e, lift(far.prior(d.page)), d.page); if (d.page === got.exact) also[i] = text; });
    const notes = new Map(); for (const h of near.hits) if (!at.has(h.d.t)) { const i = add(h.d.t, h.d.b, h.d.e, core.ix.pr[h.d.i], null); if (core.ix.also?.[h.d.i]) also[i] = core.ix.also[h.d.i]; if (h.d.note) notes.set(i, h.d.note); }
    if (!docs.length) return { hits: [], asked }; for (const [i, n] of notes) { docs[i][3] = n; }
    const n = docs.length, E = new Engine(docs, { k: 1, sigma: [1], len: Array(n).fill(1), vec: btoa('\0'.repeat(n)), pr, com: Array(n).fill(0), names: [], edges: [], also });
    // How rare a word is comes from all pages and not from the few that are here.
    const own = E.idf.bind(E), seen = new Map(got.found?.map(t => [t.w, t.df])); E.idf = w => { const df = seen.get(root(w)); return df ? Math.log(1 + (all - df + 0.5) / (df + 0.5)) : own(w); }; E.avg = far.h.avg;
    // Both speak the same scale. A page of the core keeps the points it has there, where its place by meaning is known too.
    const r = E.search(core.read(asked).found.length ? text : asked, { limit: 40 }), best = new Map(r.hits.map(h => [h.d.t, { t: h.d.t, b: h.d.b, score: h.score, page: docs[h.d.i].page }]));
    for (const h of near.hits) { const x = best.get(h.d.t); if (!x) best.set(h.d.t, { t: h.d.t, b: h.d.b, score: h.score, page: null }); else x.score = Math.max(x.score, h.score); }
    return { asked, hits: [...best.values()].sort((a, b) => b.score - a.score).slice(0, limit) };
  }
}
