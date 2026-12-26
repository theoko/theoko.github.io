// The large index beside the pages that every visitor has. Those pages (the core) read the question: spelling, other names, Greek cases, the other keyboard. The large index brings the best of all pages, and the engine orders the two together by its own rules, with word counts from the whole collection.
// The index stands on this host under /tsearch-index/, with a file that says what is current and the code that opens it. How it is made: github.com/theoko/tsearch-index. No DOM here.
import { Engine } from './engine.js'; import { words, tokens } from './text.js'; import { root } from './greek.js'; import { alike, superlative } from './told.js'; import { written } from './titles.js'; import { greek } from './figures.js';
/** What counts beside the words, fitted on 258 questions and tried on those that were left out: github.com/theoko/tsearch-index, src/judge.mjs. */
const SURE = { told: 1.5, top: 0.6, list: 1.3, note: 0.8, own: 0.1, whole: 0.7 }, LIST = /^(?:lists? of|κατάλογος|κατάλογοι|λίστα)(?![\p{L}])/iu, scarce = (df, of) => Math.log(1 + (of - (df || 0.5) + 0.5) / ((df || 0.5) + 0.5));
const TAKE = 24, HOME = new URL('../tsearch-index/', import.meta.url).href;
export const address = (wiki, t) => `https://${wiki}.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, '_'))}`;
export class Wide {
  /** core: the engine of this page. `load(address)` gives { now, open }, for tests. `rest`: also search the index of all other pages, which stands on another host. */
  constructor(core, { home = HOME, load = current, rest = true } = {}) { Object.assign(this, { core, home, load, rest, index: null, opening: null, kept: new Map() }); }
  /** Reads what is current and the tables that every search needs. It is called early, when somebody begins to type. */
  start() { return this.opening ||= this.load(this.home).then(async ({ now, open }) => { const index = open(now, this.home, undefined, { rest: this.rest }); await index.start(); return (this.index = index); }).catch(e => { this.opening = null; throw e; }); }
  /** Opens the index again: the hour is over and the files have moved on. */
  anew() { this.opening = this.index = null; this.kept.clear(); return this.start(); }
  /** How many pages there are, and when Wikipedia looked like this. The less known pages are read once a week and not every hour. */
  get pages() { return this.index?.pagesNow || 0; } get at() { return this.index ? new Date(this.index.at) : null; }
  get basis() { return basis(this.index?.now); }
  /** Pages of the other host have no place on the map. */
  mapped(page, index = this.index) { return !(page >= index.last); }
  /** { asked, hits: [{ d, score, called }], engine, marks, called, typed }: the best pages of both, best first. `called` says that a page has the search as its name, `typed` that it is meant as it was typed and not as the core corrected or read it. A page that the core has keeps its number `i` there. */
  search(query, o) { const k = JSON.stringify([query, o]), had = this.kept.get(k); if (had) return had; const p = this.look(query, o); this.kept.set(k, p); p.then(r => { if (r.silent) this.kept.delete(k); }, () => this.kept.delete(k)); if (this.kept.size > 30) this.kept.delete(this.kept.keys().next().value); return p; }
  async look(query, { limit = 60, plain = false } = {}) { try { return this.join(query, await this.bring(query, plain), limit, plain); } catch (e) { if (!/answered 4\d\d/.test(e.message) || !this.index) throw e; await this.anew(); return this.join(query, await this.bring(query, plain), limit, plain); } }
  /** The best pages for a question before the core is there, in the order of the index alone: { index, silent, hits }. Nothing is corrected and nothing is read into it. */
  async early(query, limit = 10) { const index = await this.start(), { hits, silent } = await index.search(query, { limit }); return { index, silent, hits: hits.filter(d => d.t).map(d => ({ ...d, el: d.wiki === 2, url: address(d.wiki === 2 ? 'el' : 'en', d.t) })) }; }
  /** What the large index has for the question as the core reads it. */
  async bring(query, plain) {
    const { core } = this, index = await this.start(), as = words(query).join(' '), all = [], bring = t => { const p = index.rank(t, { limit: TAKE }); all.push(p); return p; }, typed = core.search(query, { limit: 60, plain }), sent = as && bring(as); let better = plain ? null : core.suggest(query), undone = false;
    // The core corrects what none of its pages has. What a page of the large index is called is no slip, nor are words that it has together on a page. One word alone is: among so many pages every slip stands somewhere.
    // Of a longer question no page may have every word. Then the pages say which was meant: what is found for the words as they were typed, or for the corrected ones, whichever fits its question better.
    if (better && as) { const { found, hits } = await sent; if (hits.some(h => h.name === 1) || (found.length > 1 && found.every(t => t.df > 2) && hits.some(h => h.has === found.length)) || (found.length > 2 && (hits[0]?.score || 0) >= ((await bring(better)).hits[0]?.score || 0))) { better = null; undone = true; } }
    const fixed = better && core.search(better, { limit: 60 }), use = fixed?.hits.length && fixed.hits[0].score > (typed.hits[0]?.score || 0) * 0.8, near = use ? fixed : typed, asked = use ? better : query, read = plain ? { found: [], text: query } : core.read(asked);
    // A question that the core understood goes out twice in one: as it was read, and as it was typed. A name that the core does not have is only in the second.
    const texts = [...new Set([read.text, asked].map(t => words(t).join(' ')).filter(Boolean))], got = await Promise.all(texts.map(t => (t === as ? sent : bring(t)))), rare = new Map(got.flatMap(g => g.found.map(t => [t.w, scarce(t.df, index.of)]))), kept = texts.length > 1 ? this.share(asked, read, rare) : 1, best = new Map();
    // What the reading left out of the question counts against it: "λίμνη Πλαστήρα" is read as "Lake", and that is only half of it.
    got.forEach((g, n) => { const own = n === texts.length - 1, by = own ? 1 : kept; for (const h of g.hits) { const x = best.get(h.page), score = by * (h.score - (h.name || 0)), name = by > 0.99 ? h.name || 0 : 0, worth = name ? h.worth ?? index.prior(h.page) : 0; if (!x) best.set(h.page, { page: h.page, score, name, worth, by: n, own: own && name > 0 }); else { x.score = Math.max(x.score, score); x.worth = Math.max(x.worth, worth); if (name >= x.name) { x.name = name; x.by = n; x.own ||= own && name > 0; } } } });
    let list = [...best.values()], pages = await index.pages(list.map(h => h.page));
    // A page that came into the index of the best known ones, or changed there, may still stand among the others as it was. The newer one counts.
    const id = d => `${d.wiki === 2} ${d.t}`, newer = new Set(pages.filter(d => d.page < index.last).map(id)), stay = pages.map(d => !(d.page >= index.last && newer.has(id(d)))); list = list.filter((_, n) => stay[n]); pages = pages.filter((_, n) => stay[n]);
    // `silent`: why the host of the other pages was not heard for a part of this search.
    this.call(asked, list, pages); return { index, near, asked, read, texts, rare, kept, found: got.flatMap(g => g.found), list, pages, undone, silent: (await Promise.all(all)).map(r => r.silent).find(Boolean) || null };
  }
  /** Of all pages that carry the question as a name only one is meant: one that is written just so, accent and all ("Αθηνά" is not Αθήνα), and otherwise the one that the name is worth most for, which is mostly the best known. That a page is called as it was typed, and not in another case, counts too: "Ηράκλειο" is no Ηράκλειος. */
  call(asked, list, pages) {
    const as = words(asked).join(' '), said = written(asked).toLowerCase(), l = list.map((x, n) => ({ x, d: pages[n] })).filter(o => o.x.name), near = l.filter(o => ![0.8, 0.3].includes(o.x.name)), all = near.length ? near : l, just = said === as ? [] : all.filter(({ d }) => [d.t, d.e].some(t => t && written(t.replace(/\s*\([^)]*\)$/, '')).toLowerCase() === said)), worth = o => o.x.worth + (o.x.own ? SURE.own : 0);
    const first = (just.length ? just : all).sort((a, b) => worth(b) - worth(a))[0]; for (const o of l) { o.x.name = o === first ? (near.length ? 1 : 0.8) : near.includes(o) ? 0.45 : 0.3; o.x.first = o === first; } for (const x of list) x.score += x.name;
  }
  /** How much of a question is still in its reading, 0 to 1. A rare word that was left out weighs more than a common one. */
  share(asked, read, rare) { const still = new Set(tokens(read.text).map(w => root(w))); let all = 0, here = 0; words(asked).forEach((w, i) => { const t = tokens(w)[0]; if (!t) return; const x = rare.get(root(t)) || 0; all += x; if (superlative(w) !== w || still.has(root(t)) || read.found.some(f => i >= f.from && i < f.to)) here += x; }); return all ? here / all : 1; }
  /** How much of a question is on a page, 0 to 1: a rare word is more of it than a common one, and “largest” is “biggest” too. */
  cover(d, text, rare) { const q = [...new Set(tokens(text).map(w => root(w)))], on = new Set([d.t, d.e, d.b].filter(Boolean).flatMap(t => tokens(t).map(w => root(w)))), sum = l => l.reduce((s, w) => s + (rare.get(w) || 0), 0); return sum(q.filter(w => [w, ...alike(w)].some(x => on.has(root(x))))) / (sum(q) || 1); }
  /** The words of a question in a page that only the core brought, on the scale of the large index. */
  points(d, text, rare, avg) { const q = [...new Set(tokens(text).map(w => root(w)))], all = q.reduce((s, w) => s + (rare.get(w) || 0), 0) || 1, n = new Map(); let len = 0; for (const [t, by] of [[d.t, 3], [d.e, 3], [d.b, 1]]) if (t) for (const w of tokens(t)) { const r = root(w); n.set(r, (n.get(r) || 0) + by); len += by; } let s = 0, c = 0; for (const w of q) { const f = n.get(w); if (!f) continue; const x = (rare.get(w) || 0) / all; c += x; s += x * f / (f + 1.3 * (0.4 + 0.6 * len / avg)); } return 0.7 * s + 0.9 * c; }
  join(query, { index, near, asked, read, texts, rare, kept, list, pages, undone, silent }, limit, plain) {
    const { core } = this, docs = [], pr = [], also = [], from = [], base = [], at = new Map(), lift = x => (100 ** x - 1) / 99, key = d => (d.el ? 'el:' : d.note ? 'note:' : '') + d.t;
    const add = (k, d, p) => { if (at.has(k)) return at.get(k); at.set(k, docs.length); docs.push(d); pr.push(p); also.push(0); base.push(-1); return docs.length - 1; };
    pages.forEach((d, n) => { const el = d.wiki === 2, i = add(key({ t: d.t, el }), [d.t, d.g ? d.b + ' ' + d.g : d.b, d.e || 0], lift(index.prior(d.page))); from[i] = { ...d, el, called: !!list[n].first }; base[i] = list[n].score; if (list[n].first) also[i] = texts[list[n].by]; });
    near.hits.forEach((h, n) => { const d = h.d; if (d.own) return; const i = add(key(d), [d.t, d.b, d.e || 0, d.note || undefined], core.ix.pr[d.i]); from[i] = { ...from[i], core: d }; if (base[i] < 0) base[i] = kept * this.points(d, texts[0], rare, index.avg) + 0.5 * Math.log1p(99 * pr[i]) / Math.log(100); if (!also[i] && core.ix.also?.[d.i]) also[i] = core.ix.also[d.i]; if (!n) from[i].top = true; });
    if (!docs.length) return { index, silent, asked, hits: [], engine: null, marks: tokens(query), el: greek(asked) }; const n = docs.length, E = new Engine(docs, { k: 1, sigma: [1], len: Array(n).fill(1), vec: btoa('\0'.repeat(n)), pr, com: Array(n).fill(0), names: [], edges: [], also });
    // How rare a word is comes from all pages and not from the few that are here.
    const own = E.idf.bind(E); E.idf = w => rare.get(root(w)) ?? own(w); E.avg = index.avg;
    const r = E.search(read.found.length ? read.text : asked, { limit: 60, plain }), by = new Set(); for (const [l, of] of [[near.by, d => at.get(key(d))], [r.by, d => d.i]]) for (const x of l || []) { const i = of(x.d); if (i !== undefined) by.add(i); }
    // A page that says it is what was asked for, or whose subject did what was asked, comes before one that only has the words. A list is no answer to a question for one thing.
    // The page that is called like the rest of the question is about all of them: "first Roman emperor" is not the page Roman emperor.
    // What is the name of a page asks for that page: “Ματ Ντέιμον” is no question for a film that says it has them. Only a page that is better known than the one with the name can still be the answer, as Berlin is for “capital of Germany”.
    const q = new Set(tokens(asked)), all = d => r.ask?.most && tokens(d.t.replace(/\s*\([^)]*\)$/, '')).every(w => q.has(w)), named = Math.max(-1, ...pages.map((x, n) => (list[n].first && list[n].name === 1 && list[n].own ? pr[at.get(key({ t: x.t, el: x.wiki === 2 }))] : -1))), told = d => (!r.ask || pr[d.i] < named || LIST.test(d.t) || all(d) ? 0 : E.told(d, r.ask)), few = !LIST.test(asked);
    const hits = docs.map((_, i) => { const x = from[i], c = x.core, d = E.docs[i], score = base[i] + kept * (SURE.told * told(d) + (x.top ? SURE.top * Math.max(...texts.map(t => this.cover(c, t, rare))) ** 2 : 0)) - (few && LIST.test(d.t) ? SURE.list : 0) - (d.note ? SURE.note : 0); Object.assign(d, x.t ? { b: x.b, g: x.g, page: x.page, time: x.time, site: x.site || '', el: x.el, url: address(x.el ? 'el' : 'en', x.t) } : { url: c.url }, c && { note: c.note, src: c.src }); d.core = c || null; return { d, score, called: !!x.called, parts: { words: 1, meaning: 0, rank: pr[i] } }; }), lead = Math.max(...hits.map(h => h.score));
    [...by].forEach((i, n) => { hits[i].score = Math.max(hits[i].score, lead + 0.5 - 0.1 * n); }); hits.sort((a, b) => b.score - a.score || a.d.i - b.d.i).splice(limit);
    // Of “λίμνη Πλαστήρα” the reading knows only the lake. What is said about the question then goes by the words that were typed, and not by the half that was read. A question in Greek whose first page has a Greek text is told in Greek, so its own words count there too.
    const el = greek(asked), full = kept >= SURE.whole, whole = r.ask || !read.found.length || (full && !(el && hits[0]?.d.g)) ? r : E.search(asked, { limit: 60, plain });
    return { index, silent, asked, hits, engine: E, marks: whole.marks, exact: whole.exact, about: whole === r || full ? r.about : null, ask: r.ask, el, q: whole.q, called: list.some(h => h.first), typed: undone || (texts.length > 1 && list.some((h, n) => h.first && h.by === texts.length - 1 && !read.found.some(f => core.docs[f.i].t === pages[n].t))) };
  }
  /** The pages that a page is tied to, with their titles. */
  async near(page, index = null) { const i = index || await this.start(); return (await i.near([page]))[0].near; }
  /** Where a page stands among all: 1 is the best known. */
  rank(page, index = this.index) { return Math.max(1, Math.round((1 + index.of) ** (1 - index.prior(page)))); }
}
/** What that file says for people: { pages, at, others: { pages, at } }. `others` are the less known pages, when there is an index of them. */
export const basis = now => { if (!now?.at) return null; const { rest } = now, d = /^(\d{4})(\d\d)(\d\d)$/.exec(rest?.read || ''), others = rest ? { pages: rest.head.pages, at: d ? new Date(+d[1], d[2] - 1, +d[3]) : null } : null; return { pages: now.pages + (others?.pages || 0), at: new Date(now.at), others }; };
/** What the small file says that goes with the index: how many pages, as of when, where the files are. */
export async function standing(home = HOME) { const r = await fetch(home + 'now.json', { cache: 'no-cache' }); if (!r.ok) throw new Error(`the large index answered ${r.status}`); return r.json(); }
async function current(home) { const now = await standing(home); return { now, open: (await import(home + now.reader)).open }; }
