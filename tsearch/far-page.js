// What the page shows from the large index: its pages among the results, the panel about one of them, and how fresh it all is.
import { h, fill } from '../assets/lib/dom.js';
import { nf, pictures } from './chrome.js';
import { sentences } from './engine.js';
import { Wide } from './far.js';
export { standing } from './far.js';
const HOUR = 36e5, short = (t, n) => (t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t);
/** "3:00 PM", with the day when it is not today. */
export const clock = (t, now = new Date()) => (now.toDateString() === t.toDateString() ? '' : t.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) + ', ') + t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
/** How long ago a page was edited, for the last two days. Older than that it is no news. */
export const edited = (seconds, now = Date.now()) => { const n = Math.floor((now - seconds * 1000) / HOUR); return !seconds || n < 0 || n >= 48 ? '' : n < 1 ? 'edited in the last hour' : n === 1 ? 'edited an hour ago' : n < 24 ? `edited ${n} hours ago` : 'edited yesterday'; };
export class Large {
  constructor(E, wide = new Wide(E)) { this.E = E; this.wide = wide; }
  start() { return this.wide.start(); }
  /** How many pages there are and when Wikipedia looked like this, from the small file that says so. */
  async about() { const w = await this.wide.start(); return { pages: w.pagesNow, at: new Date(w.at) }; }
  /** { hits, marks, engine, raw, told }: the results of a search, as the page lists them. A page that this site has itself keeps its place in the map and its links there, with the newer text. */
  async search(q, o) {
    const t = performance.now(), r = await this.wide.search(q, o), hits = r.hits.map(x => { const { core, ...d } = x.d; return { ...x, d: core ? { ...core, b: d.b, time: d.time, page: d.page } : { ...d, i: -1, far: true } }; });
    return { ...r, hits, raw: r.hits, told: `The best of ${nf(this.wide.pages)} pages, from Wikipedia as it was at ${clock(this.wide.at)} (${Math.max(0.01, (performance.now() - t) / 1000).toFixed(2)}s)` };
  }
  /** Does a page among the results have each of these words? */
  has(r, words) { return r.hits.length > 0 && words.every(w => r.engine.pages(r.engine.stem(w)).length > 0); }
  /** The panel about a page that only the large index has. */
  panel(d, { live, go, open }) {
    const from = d.el ? 'el.wikipedia.org' : 'en.wikipedia.org', about = h('span', {}, from), rel = h('div', { class: 'rel', hidden: true }), box = h('aside', { class: 'kpanel' }, h('h2', { class: 'h5' }, d.t), h('div', { class: 'src' }, about, ` · rank #${nf(this.wide.rank(d.page))} of ${nf(this.wide.pages)}`), h('div', { class: 'lead' }, short(sentences(d.b)[0] || d.b, 330)), h('div', { class: 'acts' }, h('a', open(d), 'read it'), h('a', { href: 'all.html?focus=' + encodeURIComponent(d.t) }, 'see it on the map')), rel);
    this.wide.near(d.page).then(l => { if (!l.length) return; rel.hidden = false; fill(rel, h('div', { class: 'rel-h' }, 'RELATED IN GRAPH'), l.slice(0, 8).map(([, t]) => h('button', { class: 'kg-chip', type: 'button', onclick: () => go(t) }, short(t, 34)))); }, () => {});
    if (!d.el) pictures([d.t]).then(m => { const p = m.get(d.t); if (!live()) return; if (p?.src) box.prepend(h('img', { src: p.src, alt: '', referrerpolicy: 'no-referrer', onerror: e => e.target.remove() })); if (p?.about) fill(about, p.about); }, () => {}); return box;
  }
}
