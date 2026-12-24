// The search engine that runs in the page: BM25 for words, LSA for meaning, PageRank for standing.
import { tokens, words, fold, stem } from './text.js';
import { Names } from './names.js';
import { Titles, spoken } from './titles.js';
import { Speller, close, otherKeys, price, room } from './spell.js';
import { unpack } from './pack.js';
import { Cases, isGreek, root, sameNoun } from './greek.js';
import { NEAR, alike, asksMost, clause, plainer, rank, says, superlative, worldly } from './told.js'; import { mostGreek } from './most.js'; import { seat } from './seat.js'; import { gist, numbered } from './gist.js'; import { deed, who } from './deeds.js'; import { EVERYDAY } from './everyday.js';
const K1 = 1.3, B = 0.6, NONE = [], TOLD = 1.4;
export class Engine {
  /** docs: [[title, text, greekTitle | 0, noteName?, sourceTitles?]], ix: output of build.js, ready: output of pack.js. Without it every page is read here. */
  constructor(docs, ix, ready = null) { this.ready = ready; for (const _ of this.steps(docs, ix)); }
  /** The same engine, built in short steps with a break between them, so that a phone can draw and answer the finger while it reads six thousand pages. `linked` is called early, when titles and links are known and only the search is missing. `ready` may still be on its way. */
  static async build(docs, ix, { slice = 12, rest = breath, linked, ready = null } = {}) { const e = Object.create(Engine.prototype), run = e.steps(docs, ix); let t = performance.now(); for (let s; !(s = run.next()).done;) { if (s.value === 'linked') { linked?.(e); e.ready = await ready; t = performance.now(); } if (performance.now() - t > slice) { await rest(); t = performance.now(); } } return e; }
  *steps(docs, ix) {
    this.docs = docs.map(([t, b, e, note, src], i) => ({ i, t, b, e: e || '', note: note || '', src: src || [], url: note ? '?note=' + encodeURIComponent(note) : 'https://en.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_')) })); this.ix = ix; const raw = atob(ix.vec); this.vec = new Int8Array(raw.length); for (let i = 0; i < raw.length; i++) this.vec[i] = raw.charCodeAt(i); this.base = this.docs.length; yield;
    this.nb = Array.from({ length: this.base }, () => []); for (let i = 0; i < ix.edges.length; i += 2) { this.nb[ix.edges[i]].push(ix.edges[i + 1]); this.nb[ix.edges[i + 1]].push(ix.edges[i]); }
    // A note gives way to a page, a Greek title to an English one, and then the page that more pages lead to goes first.
    this.titles = new Titles(); for (const d of this.docs) { for (const t of new Set([d.t, d.e, d.t.replace(/\s*\([^)]*\)$/, '')])) if (t) this.titles.put(t, d.i, [d.note ? 1 : 0, t === d.t ? 0 : t === d.e ? 1 : 2, -ix.pr[d.i] || 0]); if (d.i % 200 === 199) yield; } this.titles.done(); yield 'linked';
    // word → the number of the stem it is searched by, -1 for the small words. The pages of each stem come ready from the crawler, or every page is read here.
    this.ids = new Map(); this.weight = []; const box = this.box = unpack(this.ready, this.docs); this.ready = null; this.stemIds = box?.ids || new Map(); this.posts = Array(this.stemIds.size); this.dl = box?.dl || []; yield;
    if (!box) for (let i = 0; i < this.docs.length; i++) { this.index(this.docs[i]); if (i % 20 === 19) yield; } this.avg = this.dl.reduce((a, b) => a + b, 0) / (this.dl.length || 1);
    // Titles by their stems, so "black holes" and "kubernets" reach Black hole and Kubernetes.
    this.stems = new Map(); this.bare = new Map(); this.cases = new Cases(i => ix.pr[i]); this.kin = null; for (const d of this.docs) if (!d.note) { if (d.e) this.cases.add(tokens(d.e), d.i, d.e, words(d.e).length === tokens(d.e).length); for (const t of [d.t, d.e]) if (t && t.endsWith(')')) { const k = tokens(t.replace(/\s*\([^)]*\)$/, '')).join(' '), at = this.bare.get(k); if (k && (at == null || ix.pr[d.i] > ix.pr[at])) this.bare.set(k, d.i); if (t === d.e) this.cases.add(k.split(' '), d.i, t.replace(/\s*\([^)]*\)$/, ''), false); } for (const t of [d.t, d.e]) { const k = t && tokens(t).join(' '); if (k && !(this.stems.has(k) && words(t).length > tokens(t).length)) this.stems.set(k, d.i); if (d.i % 200 === 199) yield; } }
    this.leads = new WeakMap(); this.tops = new WeakMap(); this.names = new Names(this.docs, this.titles, ix.also, this.cases);
  }
  index(d) {
    const { ids, weight } = this, hit = []; let n = 0;
    for (const [text, by] of [[d.t, 3], [d.e, 3], [d.b, 1]]) if (text) for (const w of words(text)) { let s = ids.get(w); if (s === undefined) s = this.word(w); if (s < 0) continue; if (!weight[s]) { hit.push(s); weight[s] = 0; } weight[s] += by; n += by; }
    for (const s of hit) { this.list(s).push(d.i, weight[s]); weight[s] = 0; } this.dl[d.i] = n;
  }
  /** The number of a new word's stem, which gets one when it is new too. */
  word(w) { const t = tokens(w)[0]; let s = t ? this.stemIds.get(t) : -1; if (s === undefined) { this.stemIds.set(t, s = this.stemIds.size); this.posts[s] = []; this.kin = null; } this.ids.set(w, s); return s; }
  /** The pages of a stem by its number. A list from the crawler is opened when it is first asked for. */
  list(s) { return this.posts[s] ||= this.box.open(s); }
  /** How many pages have it. */
  spread(s) { return this.posts[s] ? this.posts[s].length / 2 : this.box.count[s]; }
  /** The stem of a word, or nothing for the small words that are not searched. */
  stem(w) { return tokens(w)[0] || ''; }
  /** The pages that have a stem: page, weight, page, weight, … A Greek word brings the pages of all its cases. */
  pages(s) { if (isGreek(s)) return this.family(s); const also = alike(s).map(w => this.stemIds.get(w)).filter(i => i !== undefined), i = this.stemIds.get(s); return also.length ? this.joined(i === undefined ? also : [i, ...also]) : i === undefined ? NONE : this.list(i); }
  joined(l) { if (l.length === 1) return this.list(l[0]); const m = new Map(); for (const i of l) { const p = this.list(i); for (let j = 0; j < p.length; j += 2) m.set(p[j], (m.get(p[j]) || 0) + p[j + 1]); } return [...m].sort((a, b) => a[0] - b[0]).flat(); }
  family(w) {
    if (!this.kin) { this.kin = new Map(); for (const [t, i] of this.stemIds) if (isGreek(t)) { const r = root(t), l = this.kin.get(r); if (l) l.push(i); else this.kin.set(r, [i]); } }
    const l = this.kin.get(root(w)); return l ? this.joined(l) : NONE;
  }
  /** Adds the visitor's own files. They live in this page only and are ranked by words, since they have no place in the LSA space. */
  addFiles(files) { for (const _ of this.adding(files)); }
  /** The same in short steps, for hundreds of files at once. */
  async grow(files, { slice = 12, rest = breath } = {}) { let t = performance.now(); for (const _ of this.adding(files)) if (performance.now() - t > slice) { await rest(); t = performance.now(); } }
  *adding(files) { for (const [n, f] of files.entries()) { const { name, text, ...more } = f, d = { url: '', ...more, i: this.docs.length, t: name, b: text, e: '', own: true }; this.docs.push(d); this.index(d); if (n % 10 === 9) yield; } this.avg = this.dl.reduce((a, b) => a + b, 0) / this.dl.length; this.titled = null; }
  /** Takes a file out again. Its words stay in the lists until the next visit, but no search finds them. */
  dropFile(id) { for (const d of this.docs) if (d.own && d.file === id) { d.gone = true; d.b = ''; } this.titled = null; }
  idf(w) { const n = this.pages(w).length / 2; return n ? Math.log(1 + (this.docs.length - n + 0.5) / (n + 0.5)) : 0; }
  /** The query's place in LSA space, folded in through the pages that contain its words: u_q = Σ a(d,w) u_d / σ. */
  fold(q) {
    const { k, sigma, len } = this.ix, v = new Float64Array(k); let any = false; for (const w of new Set(q)) { const p = this.pages(w); if (!p.length) continue; const idf = Math.log(1 + 2 * this.base / p.length); let s = 0; const t = new Float64Array(k); for (let j = 0; j < p.length; j += 2) { const i = p[j], f = p[j + 1]; if (i >= this.base) continue; const a = (1 + Math.log(f)) * idf / Math.sqrt(this.dl[i]); s += a * a; for (let c = 0; c < k; c++) t[c] += a * this.vec[i * k + c] / 127 * len[i] / (sigma[c] || 1); } if (!s) continue; any = true; for (let c = 0; c < k; c++) v[c] += idf * t[c] / Math.sqrt(s); }
    if (!any) return null; let n = 0; for (const x of v) n += x * x; n = Math.sqrt(n) || 1; return v.map(x => x / n);
  }
  cosTo(v, i) { const k = this.ix.k; let s = 0; for (let c = 0; c < k; c++) s += v[c] * this.vec[i * k + c]; return s / 127; }
  /** The query with other names written out: "ww2 battles" is "World War II battles". `plain` searches for the words as typed. */
  read(query) {
    const page = t => this.titles.as(t) != null; query = plainer(gist(numbered(query, t => page(t) || this.names.get(words(t).join(' ')) != null), page)); const greek = mostGreek(query), raw = greek === query ? [] : words(query);
    // “Πλίνιος ο Νεότερος” is a name and no question for the youngest one.
    const turned = greek !== query && !this.names.find(query).some(f => { const s = 'ο ' + raw.slice(f.from, f.to).join(' '); return f.to - f.from > 1 && mostGreek(s) !== s; }); if (turned) query = greek;
    const w = words(query), most = turned || w.some(x => superlative(x) !== x), found = this.names.find(query).filter(f => !(w.length > 1 && f.to - f.from === 1 && VERBS.has(w[f.from]))).filter(f => !most || f.to - f.from > 1 || !worldly(w[f.from])); if (!found.length) return { found, text: most ? w.filter(x => !worldly(x)).map(superlative).join(' ') : query, whole: null };
    // What is left in Greek, such as "discovered", finds nothing in English texts, unless a title has it.
    const idle = x => !tokens(x).length || (isGreek(x) && !this.noun(x)), text = w.flatMap((x, i) => { const f = found.find(f => i >= f.from && i < f.to); return f ? (i === f.from ? [this.docs[f.i].t.replace(/\s*\([^)]*\)$/, '')] : []) : superlative(x) !== x ? [superlative(x)] : most && worldly(x) ? [] : idle(x) && isGreek(x) ? [] : [x]; }).join(' ');
    return { found, text, whole: found.length === 1 && w.every((x, i) => (i >= found[0].from && i < found[0].to) || (idle(x) && superlative(x) === x)) ? found[0].i : null };
  }
  /** Is the Greek word in a title, in any case? */
  noun(x) { if (!this.nouns) { this.nouns = new Map(); for (const d of this.docs) if (!d.own) for (const t of new Set(tokens(`${d.t} ${d.e}`))) if (isGreek(t)) { const r = root(t, 'short'); if (!this.nouns.has(r)) this.nouns.set(r, new Set()); this.nouns.get(r).add(t); } } return [...(this.nouns.get(root(x, 'short')) || [])].some(t => sameNoun(x, t)); }
  /** The page whose title is the query, with or without the small words around it: "what is a black hole" is Black hole. A Greek title may stand in another case. "Mercury" is the best known of the pages called Mercury (…). */
  title(query) { const w = words(query), at = this.titles.as(query); if (at != null) return at; while (w.length && !tokens(w[0]).length) w.shift(); while (w.length && !tokens(w.at(-1)).length) w.pop(); return this.titles.get(w.join(' ')) ?? this.stems.get(tokens(query).join(' ')) ?? this.cases.get(tokens(query), spoken(query)) ?? this.bare.get(tokens(query).join(' ')); }
  search(query, { limit = 60, plain = false } = {}) {
    const { found, text, whole } = plain ? { found: [], text: query, whole: null } : this.read(query), typed = query; query = text;
    // "γιατί" only asks. It is also the beginning of a name, Γιατ-Σεν, so it counts only when it stands alone.
    const q = [...new Set(tokens(query))].filter((w, _, l) => l.length === 1 || (w !== 'γιατι' && !VERBS.has(w))); if (!q.length) return { q, marks: q, hits: [], total: 0, found }; const bm = new Map(), hit = new Map();
    q.forEach((w, n) => { const idf = this.idf(w); const p = this.pages(w); for (let j = 0; j < p.length; j += 2) { const i = p[j], f = p[j + 1]; if (this.docs[i].gone) continue; bm.set(i, (bm.get(i) || 0) + idf * f * (K1 + 1) / (f + K1 * (1 - B + B * this.dl[i] / this.avg))); hit.set(i, (hit.get(i) || 0) | (1 << Math.min(n, 30))); } });
    const top = Math.max(1e-9, ...bm.values()), v = this.fold(q), out = [], phrase = words(query).join(' '), ask = q.length > 1 ? clause(query, /[α-ω]/.test(fold(typed))) : null, page = whole ?? this.title(query),
      // "The first president of the united states" does not ask for the page about all of them.
      exact = page != null && ask?.nth.some(w => !words(this.docs[page].t).includes(w)) ? null : page, kin = exact != null && exact < this.base ? new Set(this.nb[exact]) : null, cnt = x => { let c = 0; for (; x; x &= x - 1) c++; return c; };
    // A page that has only the common half of the question ("black" of "black holes") is noise, unless it is close in meaning.
    const idfs = q.map(w => this.idf(w)), share = x => { let c = 0; q.forEach((_, n) => { if (x >> Math.min(n, 30) & 1) c += idfs[n]; }); return c; }; let full = 0; for (const x of hit.values()) full = Math.max(full, share(x));
    for (const d of this.docs) { if (d.gone) continue; const b = (bm.get(d.i) || 0) / top, l = v && d.i < this.base ? Math.max(0, this.cosTo(v, d.i)) : 0; if (!b && l < 0.62) continue; if (b && d.i !== exact && l < 0.8 && share(hit.get(d.i)) < 0.5 * full) continue; const cover = cnt(hit.get(d.i) || 0) / Math.min(q.length, 30), pr = d.own ? 0 : Math.log1p(99 * this.ix.pr[d.i]) / Math.log(100); let s = b * (0.55 + 0.45 * cover) + 0.5 * l + 0.14 * pr * (b ? 1 : 0.5); if (d.i === exact) s += 1; else if (kin?.has(d.i)) s += 0.15; else if (phrase.length > 3 && (' ' + words(d.t).join(' ') + ' ').includes(' ' + phrase + ' ')) s += 0.18; out.push({ d, score: s, parts: { words: b, meaning: l, rank: pr } }); }
    const best = (a, b) => b.score - a.score || a.d.i - b.d.i; out.sort(best);
    // Two subjects in one question: "capital of france" is answered by the page whose first sentence has both, and the page called France comes before the ones that only mention it.
    if (q.length > 1) { const all = idfs.reduce((a, b) => a + b, 0) || 1, part = t => { let c = 0; q.forEach((w, n) => { if (t.has(w) || alike(w).some(x => t.has(x))) c += idfs[n]; }); return c / all; }; const typedAs = words(query), twin = (t, i) => !typedAs.includes(t) && typedAs.some(w => stem(w) === stem(t) && (this.titles.as(w) ?? i) !== i); // the ocean is blue, and Blues is music
      for (const h of out.slice(0, 80)) { if (h.d.own) continue; const n = words(h.d.t.replace(/\s*\([^)]*\)$/, '')); if (n.length === 1 && twin(n[0], h.d.i)) { h.score *= 0.6; continue; } const t = new Set(tokens(n.join(' '))), l = this.lead(h.d), named = [...t].every(w => q.includes(w)) && (h.d.i !== page || exact != null) ? part(t) * (t.size > 1 && (' ' + phrase + ' ').includes(' ' + n.join(' ') + ' ') ? 1.5 : 1) : 0; h.score += 0.5 * named + 0.6 * part(l) ** 2; }
      if (ask) for (const h of out.slice(0, 200)) if (!h.d.own && cnt(hit.get(h.d.i) || 0) >= Math.min(q.length, 30) - q.filter(w => NEAR.has(w)).length) h.score += TOLD * this.told(h.d, ask); out.sort(best); }
    // "Founder of Apple" is answered by Steve Jobs, whose page says so or who is named on the page about Apple. That page comes next.
    const act = plain ? null : deed(typed), by = act ? who(this, act, sentences) : []; if (by.length) { const lead = out.find(h => !h.d.own)?.score || 1, raise = (d, to) => { let at = out.find(h => h.d === d); if (!at) out.push(at = { d, score: 0, parts: { words: 0, meaning: 0, rank: 0 } }); at.score = Math.max(at.score, to); }; by.forEach((x, n) => { raise(x.d, lead + 0.5 - 0.1 * n); raise(x.from, lead + 0.05); }); out.sort(best); }
    // The visitor's own files are in the visitor's words, so a query that was read as something else is also looked up there as it was typed.
    if (found.length && this.docs.length > this.base) { const mine = this.search(typed, { limit: Infinity, plain: true }).hits.filter(h => h.d.own); if (mine.length) { const at = new Map(out.filter(h => h.d.own).map(h => [h.d, h])); for (const h of mine) { const x = at.get(h.d); if (!x) out.push(h); else if (h.score > x.score) Object.assign(x, h); } out.sort(best); } }
    return { q, marks: found.length || q.some(w => alike(w).length) ? [...new Set([...q, ...q.flatMap(alike), ...tokens(typed)])] : q, total: out.length, hits: out.slice(0, limit), exact: exact != null, about: exact ?? null, found, ...(ask && { ask }), ...(by.length && { by }) };
  }
  /** Does the page say at its beginning that it is what the question asks for? The earlier, the more. */
  told(d, ask) { let v = 0; let l = this.tops.get(d); if (!l) this.tops.set(d, l = sentences(d.b.slice(0, 1600)).slice(0, 7)); l.forEach((s, n) => { v = Math.max(v, says(s, ask, d.t) * (1 - 0.07 * n)); }); return v; }
  /** The words of the title and the first sentence, which says what the page is about. */
  lead(d) { return this.leads.get(d) || this.leads.set(d, new Set([...tokens(d.t), ...tokens(sentences(d.b.slice(0, 700))[0] || '').slice(0, 8)])).get(d); }
  /** How much may be wrong in a word: 0 when it is known, and a word is known when a page has it. Only one slip, and only in a name, when no page has it as it is typed ("polise" is not a form of "polis"), or when it stands on one or two pages and is part of a longer query ("calender year"): alone it is what somebody looks for. An everyday word that no page has is not a slip. A Greek word that shares only the root of a known one ("οδύσεια" and "Οδυσσέας") may be another word that sounds the same. */
  strange(w, among = false) {
    const s = stem(w), n = this.pages(s).length / 2; if (w.length < 4 || /^\d+\D{0,2}$/.test(w) || !s || !tokens(w).length || EVERYDAY.has(s) || EVERYDAY.has(w) || this.names.get(w) != null || (isGreek(w) && this.noun(w))) return 0;
    const titled = this.titled ||= new Set(this.docs.flatMap(d => (d.gone ? [] : tokens(`${d.t} ${d.e}`)))); if (!n) return 3; if (isGreek(w)) return this.kin.get(root(w)).some(i => sameNoun(w, this.stemAt(i))) ? 0 : 0.5; if (among && n < 3 && !titled.has(s)) return 0.99;
    if (s === w || n > 40) return 0; const p = this.pages(s), as = new RegExp(`(?<![\\p{L}\\p{N}])${w}(?![\\p{L}\\p{N}])`, 'iu'); for (let j = 0; j < p.length; j += 2) { const d = this.docs[p[j]]; if (as.test(fold(d.t + ' ' + d.e)) || as.test(d.b)) return 0; } return 0.99;
  }
  /** Does no page have this word? A small word, a number and the name of a page in another form do not count. */
  absent(w) { return w.length > 2 && !/^\d+\D{0,2}$/.test(w) && tokens(w).length > 0 && !this.pages(stem(w)).length && this.names.get(w) == null && !(isGreek(w) && this.noun(w)); }
  /** The stem of a number. */
  stemAt(i) { if (this.byNumber?.length !== this.stemIds.size) this.byNumber = [...this.stemIds.keys()]; return this.byNumber[i]; }
  /** The names of all pages, to compare a slip with. */
  spelling() { if (this.speller) return this.speller; const x = this.speller = new Speller(), pr = this.ix.pr, plain = s => s.replace(/\s*\([^)]*\)$/, '').toLowerCase();
    for (const [k, i] of this.titles) { const d = this.docs[i], s = isGreek(k[0]) && d.e ? d.e : d.t, cut = s.endsWith(')') ? words(plain(s)).join(' ') : k; if (cut) x.add(cut, isGreek(k[0]) ? plain(s) : cut, d.note ? 0 : pr[i]); } for (const [k, v] of this.names.at) if (k.length > 4) x.add(k, k, pr[v.i], false); return x; }
  /** What was meant, when nobody knows a word of the query: a name typed on the other keyboard, a Greek one in Latin letters, a name with a slip, words on the other keyboard, and at last the closest word for each unknown one. The texts are in English, so a Greek word can be unknown without being wrong, and one inside a longer query stays as typed. */
  suggest(query) {
    const w = words(query), small = x => !tokens(x).length, accented = l => { const d = this.docs[this.titles.get(l.join(' '))]; return d?.e && words(d.e).join(' ') === l.join(' ') ? d.e.toLowerCase() : l.map(x => (isGreek(x) && !small(x) && this.pages(stem(x)).length ? this.spelled(stem(x)) : x)).join(' '); }, sure = l => this.titles.has(l.join(' ')) || this.names.get(l.join(' ')) != null, odd = w.map(x => this.strange(x, w.length > 1)), named = l => l.join('').length > 3 && (sure(l) || (isGreek(l[0]) && !!this.cases.best(l.flatMap(x => tokens(x)))?.sure));
    // The accent key of the Greek keyboard writes ";" on the English one: "au;hna".
    const keys = odd.some(Boolean) || /[a-z];[a-z]/i.test(query) ? otherKeys(query) : null, other = keys ? words(keys) : []; if (other.length && (odd.every((x, i) => x || small(w[i])) || /;/.test(query)) && named(other)) return accented(other);
    // A Greek name in Latin letters may stand on a page or two ("dimokratia"), and still the name is meant.
    if (!sure(w) && w.every((x, i) => odd[i] || small(x) || (x.length > 5 && this.strange(x, true)))) { const el = this.spelling().greek(w); if (el) return accented(words(el)); }
    if (!odd.some(Boolean)) return null; const names = this.spelling(), whole = names.whole(w, odd); if (whole) return whole;
    if (other.length && !isGreek(other[0]) && odd.every((x, i) => x || small(w[i])) && other.some(x => x.length > 3) && other.every(x => small(x) || (this.pages(stem(x)).length && !this.strange(x)))) return keys.trim();
    const many = tokens(query).length > 1, raw = query.toLowerCase().match(/[\p{L}\p{N}\p{M}]+(?:[+#]+)?/gu) || [], most = Math.log(this.docs.length); let changed = false;
    const out = w.map((x, i) => {
      const as = raw.length === w.length ? raw[i] : x, el = isGreek(x), s = stem(x); if (odd[i] < 1 || (el && (many || x.length < 6))) return as; const max = Math.min(room(x.length), el ? 1.2 : 1.6), near = names.word(x, max); let best = near && { t: near.w, name: true }, least = near ? near.score : Infinity;
      for (const [t, k] of this.stemIds) { if (!close(s, t) || isGreek(t) !== el) continue; const n = this.spread(k), title = this.titled.has(t); if (n < 3 && !title) continue; const c = price(s, t, Math.min(max, room(t.length))); if (c === Infinity) continue; const score = 3 * c - 0.9 * Math.log(n) / most - (title ? 0.2 : 0); if (score < least) { least = score; best = { t }; } }
      if (!best) return as; changed = true; return best.name && !el ? best.t : this.spelled(best.t);
    }); return changed ? out.join(' ') : null;
  }
  /** The word that most pages use for a stem, a Greek one with its accent. */
  spelled(s) { const p = this.pages(s), used = new Map(); let best = s, n = 0; for (let j = 0; j < p.length; j += 2) { const d = this.docs[p[j]]; const text = `${d.t} ${d.e} ${d.b}`; for (const w of new Set(isGreek(s) ? text.toLowerCase().match(/[\p{L}\p{M}]+/gu) : words(text))) if (stem(fold(w)) === s) used.set(w, (used.get(w) || 0) + 1); } for (const [w, k] of used) if (k > n) { best = w; n = k; } return best; }
  /** Place of a page when all are ordered by PageRank, 1 is the most linked. */
  rank(i) { let r = 1; for (const p of this.ix.pr) if (p > this.ix.pr[i]) r++; return r; }
  complete(q, n = 7) { const f = words(q).join(' '); if (f.length < 2) return []; const r = []; for (const d of this.docs) { if (d.own) continue; for (const t of [d.t, d.e]) { if (!t) continue; const x = words(t).join(' '); if (x.startsWith(f) || (' ' + x).includes(' ' + f)) { r.push([t, (x.startsWith(f) ? 1 : 0) + this.ix.pr[d.i], d.i]); break; } } } const m = this.names?.find(q) || []; if (m.length === 1 && this.read(q).whole != null && !r.some(x => x[2] === m[0].i)) r.push([this.docs[m[0].i].t, 9]); return r.sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]); }
  related(i, n = 6) { if (i >= this.base) return []; const k = this.ix.k, v = Float64Array.from({ length: k }, (_, c) => this.vec[i * k + c] / 127); return this.docs.slice(0, this.base).filter(d => d.i !== i).map(d => [d, this.cosTo(v, d.i) + (this.nb[i].includes(d.i) ? 0.1 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]); }
  /** An answer made only of sentences that are in the pages, each with its source. Nothing is generated. */
  overview(res, max = 3) {
    const q = res.q, W = new Map(q.map(w => [w, this.idf(w)])), sum = [...W.values()].reduce((a, b) => a + b, 0); if (!sum || !res.hits.length) return null; const cand = [], also = (res.marks || q).filter(w => !W.has(w)), part = (t, title) => { let c = 0; for (const w of q) if (t.has(w) || title?.has(w) || alike(w).some(x => t.has(x))) c += W.get(w); return c / sum; };
    // A search for one page stays with it and with the pages it is linked to: tech house says nothing about a house.
    const at = res.about ?? null, near = at != null && at < this.base ? new Set([at, ...this.nb[at]]) : null;
    const hits = res.hits.filter(h => !near || h.d.own || near.has(h.d.i)).slice(0, 8), lead = hits.find(h => !h.d.own)?.d, said = new Set((res.by || []).map(x => x.s));
    // “The eighth-largest country” does not answer which one is the largest. When no page says that, only what speaks of a largest country stays.
    const ask = said.size || at != null || !asksMost(res.ask) ? null : res.ask, none = !!ask && !hits.some(h => !h.d.own && this.told(h.d, ask) > 0.4), rest = none ? ask.seq.slice(2) : [], other = seat(q), beside = (s, d) => { if (other && !d.own && other(s, d.t, sentences(d.b).slice(0, 14))) return true; if (!ask) return false; const r = rank(s, ask, d.t), t = none && r > 0 ? new Set(tokens(`${d.t} ${s}`)) : null; return r < 0 || (none && (!r || !rest.every(w => t.has(w)))); };
    // The first page opens the overview with what it is about only when that is what was asked for: when the sentence has half of the question, or the question names the page. “Ring size chart” is not about the Ring of Fire. Greek words cannot be looked for in an English sentence.
    const foreign = q.some(isGreek);
    hits.forEach((h, r) => sentences(h.d.b).slice(0, 14).forEach((s, n) => { const t = new Set(tokens(s)), title = new Set(tokens(h.d.t + ' ' + h.d.e)); const c = Math.max(part(t, n === 0 ? title : null), h.d.own && also.length ? also.filter(w => t.has(w)).length / also.length : 0), opens = n === 0 && (h.d.i === at || (h.d === lead && h.parts.words > 0.3 && (c >= 0.5 || foreign || this.named(h.d, q)))); const tells = said.has(s); if (beside(s, h.d) || !opens && !tells && (c < 0.5 || s.length < 40)) return; cand.push({ s, d: h.d, n, c: opens || tells ? 1 : c, x: (tells ? 3 : opens ? 2 : c) + 0.5 * h.score / res.hits[0].score - 0.07 * r - 0.05 * n - (s.length > 320 ? 0.2 : 0), t }); }));
    // Next to a sentence with the whole question, one with half of it is about something else.
    const full = Math.max(0, ...cand.map(c => c.c)); cand.sort((a, b) => b.x - a.x); const pick = []; for (const c of cand) { if (pick.length === max) break; if ((c.c < 0.7 * full && c.d !== lead) || pick.filter(p => p.d === c.d).length > (c.d.i === at ? 2 : 1) || pick.some(p => overlap(p.t, c.t) > 0.6)) continue; pick.push(c); } return pick.length ? standing(pick.sort((a, b) => res.hits.findIndex(h => h.d === a.d) - res.hits.findIndex(h => h.d === b.d) || a.n - b.n), said) : null;
  }
  /** Whether a question names a page: it holds every word of the English or of the Greek name. What stands in brackets may be missing. */
  named(d, q) {
    const holds = w => q.includes(w) || alike(w).some(x => q.includes(x)) || (isGreek(w) && q.some(x => isGreek(x) && root(x) === root(w)));
    return [d.t, d.e].some(t => { const l = t ? tokens(t.replace(/\s*\([^)]*\)$/, '')) : []; return l.length > 0 && l.every(holds); });
  }
  snippet(d, q, max = 230) { const S = sentences(d.b); let best = 0, bs = -1; S.forEach((s, n) => { const t = new Set(tokens(s)); let c = 0; for (const w of q) if (t.has(w) || alike(w).some(x => t.has(x))) c += this.idf(w) + 0.5; c -= n * 0.02; if (c > bs) { bs = c; best = n; } }); let s = S[best] || d.b; if (s.length < 110 && S[best + 1]) s += ' ' + S[best + 1]; if (s.length <= max) return s; const at = words(s).length ? firstHit(s, q) : 0, from = Math.max(0, Math.min(at - 70, s.length - max)); return (from ? '…' + s.slice(from).replace(/^\S*\s/, '') : s).slice(0, max).replace(/\s+\S*$/, '') + '…'; }
}
/** Greek verbs that look like a name in another case: “μιλάνε” is not Milan and “γράφει” no desk. */
const VERBS = new Set(['μιλανε', 'γραφει']);
/** Lets the page draw and take input. A message comes back at once, a timer would wait four milliseconds each time. */
const breath = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
/** The subject of a sentence is "it" or "one of her", at the start or behind an opening phrase: "As a gland, it", "In 305 BC he". */
const LEANS = /^["“(]?(?:(?:It|Its|He|His|She|Her|They|Their|This|These|Those|That|Such)|(?:[^;]{1,150}?,|(?:In|On|At|By|From|After|Before|During|Since|Until|For|To) [^,]{1,40}?|(?:\S+ ){1,3}of) (?:it|its|he|his|she|her|they|their|this|these))\b/;
/** "The Mona Lisa is a painting. It is located on the Right Bank of the Seine." The second sentence is about the Louvre, so it stands only after one from its own page, or in the first place when it is the answer (said). How a page begins (n is 0) always stands. */
export const standing = (l, said = new Set()) => { const out = []; for (const x of l) if (out.at(-1)?.d === x.d || x.n === 0 || (!out.length && said.has(x.s)) || !LEANS.test(x.s)) out.push(x); return out.length ? out : l; };
const overlap = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n / Math.min(a.size, b.size || 1); };
const firstHit = (s, q) => { for (const m of s.matchAll(/[\p{L}\p{N}]+/gu)) if (q.includes(stem(fold(m[0])))) return m.index; return 0; };
/** “Για άλλες χρήσεις, δείτε: Διόδια (αποσαφήνιση).” above a page of the Greek Wikipedia points somewhere else and says nothing about the subject. */
const ELSEWHERE = /^(?:Για [^.;]{2,140}?,? δείτε(?: επίσης)?:? [^.;]{2,140}\. (?=\S)){1,3}/u;
export const sentences = s => s.replace(/\s+/g, ' ').replace(ELSEWHERE, '').split(/(?<=[.!?·]["”’)]?|[\u0370-\u03ff\u1f00-\u1fff];)\s+(?=["“(]?[\p{Lu}\p{N}])/u).reduce((a, x) => { const p = a.at(-1); if (p && (/(?:\b(?:c|ca|e\.g|i\.e|St|Dr|Mr|Mrs|vs|approx|no|fl|d|b|r|U\.S|Jr|Sr|Gen|Col|Lt|Capt|Prof|Rev)|\b\p{Lu}|(?<![\p{L}.])\p{Lu}|(?<!\p{L})(?:αρ|αριθ|αγ|Αγ|βλ|δηλ|π\.χ|λ\.χ|κ|κα|σ|σελ|στρ|Στρ|δρ|Δρ|καθ))\.$/u.test(p) || (/\b(?:Nos?|Vol|Op|pp)\.$/.test(p) && /^\d/.test(x)) || p.length < 25 || (p.match(/\(/g) || []).length > (p.match(/\)/g) || []).length)) a[a.length - 1] = p + ' ' + x; else a.push(x); return a; }, []);
/** Splits text into [piece, isMatch] so the page can mark query words without building HTML from strings. */
export function mark(s, q) { const out = []; let at = 0; for (const m of s.matchAll(/[\p{L}\p{N}]+/gu)) if (q.includes(stem(fold(m[0])))) { if (m.index > at) out.push([s.slice(at, m.index), false]); out.push([m[0], true]); at = m.index + m[0].length; } if (at < s.length) out.push([s.slice(at), false]); return out; }
