// What the page shows from the large index: its pages among the results, the panel about one of them, and how fresh it all is.
import { h, fill } from '../assets/lib/dom.js';
import { nf, pictures } from './chrome.js';
import { sentences } from './engine.js';
import { Wide, address, basis } from './far.js';
import { greek } from './figures.js';
import { words } from './text.js';
import { sited } from './website-card.js';
import { calls } from './website.js';
export { standing, basis } from './far.js';
const HOUR = 36e5, short = (t, n) => (t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t);
/** "3:00 PM", with the day when it is not today. In Greek "15:00". */
export const clock = (t, now = new Date(), el = false) => (now.toDateString() === t.toDateString() ? '' : t.toLocaleDateString(el ? 'el-GR' : 'en-US', { month: 'long', day: 'numeric' }) + ', ') + t.toLocaleTimeString(el ? 'el-GR' : 'en-US', el ? { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' } : { hour: 'numeric', minute: '2-digit' });
/** How long ago a page was edited, for the last two days. Older than that it is no news. */
export const edited = (seconds, now = Date.now(), el = false) => { const n = Math.floor((now - seconds * 1000) / HOUR), say = (en, gr) => (el ? gr : en); return !seconds || n < 0 || n >= 48 ? '' : n < 1 ? say('edited in the last hour', 'άλλαξε την τελευταία ώρα') : n === 1 ? say('edited an hour ago', 'άλλαξε πριν από μία ώρα') : n < 24 ? say(`edited ${n} hours ago`, `άλλαξε πριν από ${n} ώρες`) : say('edited yesterday', 'άλλαξε χθες'); };
/** Who asks in Greek gets the page of the Greek Wikipedia, when it has one about the same thing. The English name stays with it, for pictures and for the map. */
export const inGreek = (d, el) => (el && d.g && d.e ? { ...d, t: d.e, e: '', b: d.g, g: '', en: d.t, el: true, url: address('el', d.e) } : d);
/** Over some pages Wikipedia says which other pages have a name like theirs. That is no beginning of a text, and it would be quoted as the answer. */
const HAT = /^(?:(?:Για [^.]{2,120}?, δείτε[^.]*\.|Αυτό το λήμμα αφορά[^.]*\.|\S+ «[^»]+» ανακατευθύνει εδώ\.|Να μη συγχέεται [^.]*\.|Look up [^.]{1,120} in Wiktionary, the free dictionary\.)\s*)+/u, clean = d => ({ ...d, b: opening(d.b), g: opening(d.g) });
export const opening = t => (t || '').replace(HAT, '') || t || '';
/** A page that only lists what its name can mean has no sentence that could be quoted. */
export const meanings = t => /^[^.]{0,120}(?:(?:may|can|could) (?:also )?refer to|most (?:commonly|often) refers to|μπορεί να (?:αναφέρεται|σημαίνει))/.test(t);
/** "December 20", in Greek "20 Δεκεμβρίου". */
export const day = (t, el = false) => t.toLocaleDateString(el ? 'el-GR' : 'en-US', { month: 'long', day: 'numeric' });
/** What a number of pages is based on. The best known pages are at most some hours old, the others come from Wikimedia's weekly files. */
export const asOf = ({ at, others }, el = false) => (el ? `από τη Βικιπαίδεια όπως ήταν στις ${clock(at, undefined, true)}${others?.at ? `, οι λιγότερο γνωστές όπως ήταν στις ${day(others.at, true)}` : ''}` : `from Wikipedia as it was at ${clock(at)}${others?.at ? `, the less known ones as of ${day(others.at)}` : ''}`);
export class Large {
  constructor(E, wide = new Wide(E)) { this.E = E; this.wide = wide; }
  start() { return this.wide.start(); }
  /** The pages of this site come later than the large index may be asked. */
  mind(E) { this.E = this.wide.core = E; return this; }
  /** The first pages of a search, as the page lists them, while the pages of this site still load. */
  async early(q) { const el = greek(q), { hits } = await this.wide.early(q); return hits.map(d => inGreek({ ...clean(d), i: -1, far: true }, el)); }
  /** { hits, marks, engine, raw, told }: the results of a search, as the page lists them. A page that this site has itself keeps its place in the map and its links there, with the newer text. What answers a question for the most of something is said in English, because only there the sentences are understood.
   *  `name`: whose website the search is for. When the page that is called so has one, `door` is that page. It stands first, before the others for the name. */
  async search(q, { name = '', ...o } = {}) {
    const t = performance.now(), own = name ? await this.wide.search(name, o) : null, at = this.site(own, name, q), r = at ? { ...own, hits: [at, ...own.hits.filter(h => h !== at)] } : await this.wide.search(q, o), known = calls(r.hits[0]?.d.site, at ? name : q), hits = r.hits.map(x => { const { core, ...d } = clean(x.d); return { ...x, d: inGreek(core ? { ...core, b: d.b, g: d.g, time: d.time, page: d.page, site: d.site } : { ...d, i: -1, far: true }, r.el) }; });
    return { ...r, hits, door: at ? hits[0].d : null, known, called: r.called || known, raw: r.ask ? r.hits : r.hits.map(x => ({ ...x, d: inGreek(clean(x.d), r.el) })).filter(x => !meanings(x.d.b)), told: this.told(r, Math.max(0.01, (performance.now() - t) / 1000)), lost: this.lost(r) };
  }
  /** The page with that name, when it has a website. When it has none, or is only one of several things with that name, as brackets in its title say, it is the best known one of those whose website is called so: of Tesla the company and not the inventor, and of Outlook the mail and not a magazine. Null when there is none. What is itself called like the whole search is no website of something: World Heritage Site. */
  site(r, name, q) { const l = (r?.hits || []).filter(h => h.d.site && (h.called || calls(h.d.site, name))), c = l.find(h => h.called), h = c && !/\(/.test(c.d.t) ? c : l.sort((a, b) => b.parts.rank - a.parts.rank)[0], as = words(q).join(' '); return h && ![h.d.t, h.d.e].some(t => t && words(t).join(' ') === as) ? h : null; }
  /** The line over the results: what they were chosen from. When the host of the less known pages did not answer, they were not among it. */
  told({ index, silent, el }, s) {
    const { pages, at, others } = basis(index.now), none = silent && others, n = none ? pages - others.pages : pages, of = asOf({ at, others: none ? null : others }, el);
    return el ? `Οι καλύτερες από ${n.toLocaleString('el-GR')} σελίδες, ${of}, σε ${s.toLocaleString('el-GR', { maximumFractionDigits: 2 })} δευτερόλεπτα${this.lost({ index, silent, el })}` : `The best of ${nf(n)} pages, ${of}, found in ${s.toFixed(2)} s${this.lost({ index, silent, el })}`;
  }
  /** What was not searched, for the end of that line. It is said over an empty list too. */
  lost({ index, silent, el }) { const { others } = basis(index.now) || {}; return !silent || !others ? '' : el ? `. Το ευρετήριο με τις ${others.pages.toLocaleString('el-GR')} λιγότερο γνωστές σελίδες δεν απάντησε.` : `. The index of ${nf(others.pages)} less known pages did not answer.`; }
  /** Does a page among the results have each of these words? What it is also called, or its website, is one that its text need not have. */
  has(r, words) { return r.known || !!r.door || (r.hits.length > 0 && words.every(w => r.engine.pages(r.engine.stem(w)).length > 0)); }
  /** The panel about a page that only the large index has, built like the one of the other pages. `el`: the search was in Greek. */
  panel(d, { live, go, open, index, el = false }) {
    const say = (en, gr) => (el ? gr : en), num = n => n.toLocaleString(el ? 'el-GR' : 'en-US'), about = h('span', {}, d.el ? say('From Wikipedia in Greek', 'Από τη Βικιπαίδεια') : say('From Wikipedia', 'Από τη Βικιπαίδεια στα αγγλικά')), en = d.en || (!d.el && d.t), pic = en && h('div', { class: 'pic' }), rel = h('div', { class: 'rel', hidden: true }), lang = d.el ? 'el' : null;
    const box = h('aside', { class: 'kpanel' }, pic, h('h2', { lang }, d.t), h('div', { class: 'src' }, about), h('div', { class: 'lead', lang }, short(sentences(d.b)[0] || d.b, 330)), h('div', { class: 'acts' }, h('a', { class: 'btn sm', ...open(d) }, say('Wikipedia', 'Βικιπαίδεια')), this.wide.mapped(d.page, index) && h('a', { class: 'btn sm', href: 'all.html?focus=' + encodeURIComponent(d.t) }, say('On the map', 'Στον χάρτη'))), rel, h('div', { class: 'ov-note' }, say(`It is number ${num(this.wide.rank(d.page, index))} of ${num(this.wide.pages)}, the best known first.`, `Είναι στη θέση ${num(this.wide.rank(d.page, index))} από ${num(this.wide.pages)}, με πρώτες τις πιο γνωστές σελίδες.`)));
    this.wide.near(d.page, index).then(l => { if (!l.length) return; rel.hidden = false; fill(rel, h('div', { class: 'rel-h', lang: el ? 'el' : null }, say('Linked with', 'Συνδέεται με')), l.slice(0, 8).map(([, t]) => h('button', { class: 'kg-chip', type: 'button', onclick: () => go(t) }, short(t, 34)))); }, () => {});
    if (en) pictures([en]).then(m => { const p = m.get(en); if (!live()) return; if (p?.src) fill(pic, h('img', { src: p.src, alt: '', referrerpolicy: 'no-referrer', onerror: () => pic.remove() })); else pic.remove(); if (p?.about && !d.el) fill(about, p.about); }, () => pic.remove()); return sited(box, d, el);
  }
}
