// What the page shows from the large index: its pages among the results, the panel about one of them, and how fresh it all is.
import { h, fill } from '../assets/lib/dom.js';
import { nf, pictures } from './chrome.js';
import { sentences } from './engine.js';
import { Wide, address, basis } from './far.js';
export { standing, basis } from './far.js';
const HOUR = 36e5, short = (t, n) => (t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t);
/** "3:00 PM", with the day when it is not today. */
export const clock = (t, now = new Date()) => (now.toDateString() === t.toDateString() ? '' : t.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) + ', ') + t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
/** What a number of pages is based on. The best known pages are at most some hours old, the others come from Wikimedia's weekly files. */
export const asOf = ({ at, others }) => `from Wikipedia as it was at ${clock(at)}${others?.at ? `, the less known ones as of ${others.at.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}` : ''}`;
/** How long ago a page was edited, for the last two days. Older than that it is no news. */
export const edited = (seconds, now = Date.now()) => { const n = Math.floor((now - seconds * 1000) / HOUR); return !seconds || n < 0 || n >= 48 ? '' : n < 1 ? 'edited in the last hour' : n === 1 ? 'edited an hour ago' : n < 24 ? `edited ${n} hours ago` : 'edited yesterday'; };
/** Who asks in Greek gets the page of the Greek Wikipedia, when it has one about the same thing. The English name stays with it, for pictures and for the map. */
export const inGreek = (d, el) => (el && d.g && d.e ? { ...d, t: d.e, e: '', b: d.g, g: '', en: d.t, el: true, url: address('el', d.e) } : d);
export class Large {
  constructor(E, wide = new Wide(E)) { this.E = E; this.wide = wide; }
  start() { return this.wide.start(); }
  /** { hits, marks, engine, raw, told }: the results of a search, as the page lists them. A page that this site has itself keeps its place in the map and its links there, with the newer text. What answers a question for the most of something is said in English, because only there the sentences are understood. */
  async search(q, o) {
    const t = performance.now(), r = await this.wide.search(q, o), hits = r.hits.map(x => { const { core, ...d } = x.d; return { ...x, d: inGreek(core ? { ...core, b: d.b, g: d.g, time: d.time, page: d.page } : { ...d, i: -1, far: true }, r.el) }; });
    return { ...r, hits, raw: r.ask ? r.hits : r.hits.map(x => ({ ...x, d: inGreek(x.d, r.el) })), told: this.told(r.index, (performance.now() - t) / 1000) };
  }
  /** What the results were chosen from. When the host of the less known pages did not answer, they were not among it. */
  told(index, seconds) { const { pages, at, others } = basis(index.now), none = index.silent && others; return `The best of ${nf(none ? pages - others.pages : pages)} pages, ${asOf({ at, others: none ? null : others })} (${Math.max(0.01, seconds).toFixed(2)}s)${none ? `. The index of ${nf(others.pages)} less known pages did not answer.` : ''}`; }
  /** Does a page among the results have each of these words? */
  has(r, words) { return r.hits.length > 0 && words.every(w => r.engine.pages(r.engine.stem(w)).length > 0); }
  /** The panel about a page that only the large index has. */
  panel(d, { live, go, open, index }) {
    const from = d.el ? 'el.wikipedia.org' : 'en.wikipedia.org', about = h('span', {}, from), rel = h('div', { class: 'rel', hidden: true }), box = h('aside', { class: 'kpanel' }, h('h2', { class: 'h5' }, d.t), h('div', { class: 'src' }, about, ` · rank #${nf(this.wide.rank(d.page, index))} of ${nf(this.wide.pages)}`), h('div', { class: 'lead' }, short(sentences(d.b)[0] || d.b, 330)), h('div', { class: 'acts' }, h('a', open(d), 'read it'), this.wide.mapped(d.page, index) && h('a', { href: 'all.html?focus=' + encodeURIComponent(d.t) }, 'see it on the map')), rel);
    this.wide.near(d.page, index).then(l => { if (!l.length) return; rel.hidden = false; fill(rel, h('div', { class: 'rel-h' }, 'RELATED IN GRAPH'), l.slice(0, 8).map(([, t]) => h('button', { class: 'kg-chip', type: 'button', onclick: () => go(t) }, short(t, 34)))); }, () => {});
    const en = d.en || (!d.el && d.t); if (en) pictures([en]).then(m => { const p = m.get(en); if (!live()) return; if (p?.src) box.prepend(h('img', { src: p.src, alt: '', referrerpolicy: 'no-referrer', onerror: e => e.target.remove() })); if (p?.about && !d.el) fill(about, p.about); }, () => {}); return box;
  }
}
