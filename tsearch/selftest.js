if (!document.querySelector('.site-bar')) throw new Error('module script: this page is older than its files');
import { $, h, fill } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { many, nf, theme } from './chrome.js';
import { Engine } from './engine.js';
import { CASES, check } from './cases.js';

const link = q => './?' + new URLSearchParams({ q }), pct = x => `${Math.round(100 * x)}%`;
const tile = (n, t) => h('div', {}, h('div', { class: 'k' }, t), h('div', { class: 'v' }, n)), board = (...t) => h('div', { class: 'tw' }, h('table', {}, ...t));
let E = null;

/** The three parts of the score of the first results, for one search. */
function inside(q) {
  const t = performance.now(), better = E.suggest(q), r = E.search(better || q, { limit: 8 }), ms = performance.now() - t;
  fill($('#mine'), h('p', { class: 'fine' }, better && [`“${q}” corrected to “${better}”. `], r.found.map(f => `“${f.name}” read as ${E.docs[f.i].t}. `), r.hits.length ? `${nf(r.total)} pages in ${ms.toFixed(1)} ms. The score adds words, meaning and links.` : 'No page fits these words.'),
    r.hits.length > 0 && board(h('thead', {}, h('tr', {}, ['', 'Page', 'Words', 'Meaning', 'Links', 'Score'].map((x, i) => h('th', { class: i > 1 ? 'r' : '' }, x)))), h('tbody', {}, r.hits.map((x, i) => h('tr', {}, h('td', { class: 'rank' }, i + 1), h('td', {}, x.d.t), [pct(x.parts.words), pct(x.parts.meaning), pct(x.parts.rank), x.score.toFixed(2)].map(v => h('td', { class: 'r' }, v))))))); 
}

async function run() {
  const t0 = performance.now(), [d, ix, ready] = await Promise.all([loadData('tsearch/docs.json'), loadData('tsearch/index.json'), loadData('tsearch/words.json').catch(() => null)]), t1 = performance.now(); E = await Engine.build(d.docs, ix, { ready }); const t2 = performance.now();
  const rows = []; for (const c of CASES) { const t = performance.now(), r = check(E, c); rows.push({ ...c, ...r, ms: performance.now() - t }); if (rows.length % 8 === 0) await new Promise(k => setTimeout(k)); }
  const good = rows.filter(r => r.ok).length, near = rows.filter(r => !r.ok && r.place > 0 && r.place <= 5).length, notes = d.docs.filter(x => x[3]).length, names = (ix.also || []).reduce((s, x) => s + (x ? x.split('|').length : 0), 0), mid = rows.map(r => r.ms).sort((a, b) => a - b)[rows.length >> 1];
  fill($('#sub'), h('b', {}, `${good} of ${rows.length}`), ` searches put the right page first${near ? `, and ${near} more have it in the first five` : ''}. They ran just now, in your browser, on the same pages and code as the search. The list was written by hand, and a miss would show in it.`);
  fill($('#tiles'), tile(nf(d.docs.length - notes), 'Wikipedia articles'), tile(nf(notes), 'Short notes'), tile(nf(ix.edges.length / 2), 'Links'), tile(nf(names), 'Other names of pages'), tile(new Date(d.updated).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), 'Pages last read'), tile(`${nf(Math.round(t1 - t0))} ms`, 'To load them'), tile(`${Math.round(t2 - t1)} ms`, 'To prepare the search'), tile(`${mid.toFixed(1)} ms`, 'For a typical search')); $('#tiles').hidden = $('#look').hidden = false;
  fill($('#board'), [...new Set(rows.map(r => r.group))].map(g => { const l = rows.filter(r => r.group === g); return [h('h2', { class: 'group' }, g, h('span', {}, ` ${l.filter(r => r.ok).length} of ${l.length}`)), board(h('thead', {}, h('tr', {}, ['Search', 'Came first', ''].map(t => h('th', {}, t)))), h('tbody', {}, l.map(r => h('tr', {}, h('td', {}, h('a', { class: 'tk', href: link(r.q) }, r.q)), h('td', {}, r.got ? r.got.t : 'nothing'), h('td', { class: r.ok ? 'yes' : 'no' }, r.ok ? 'right' : `should be ${r.want.replace(' *', ' …').replace('* ', '… ')}, which ${r.place ? `came number ${r.place}` : r.known ? 'is not in the first 50' : 'is not among the pages'}`)))))]; }));
  const hubs = d.docs.map((x, i) => [x[0], ix.pr[i], i]).filter(x => !d.docs[x[2]][3]).sort((a, b) => b[1] - a[1]).slice(0, 12), top = hubs[0][1]; fill($('#hubs'), board(h('tbody', {}, hubs.map(([t, p, i], n) => h('tr', {}, h('td', { class: 'rank' }, n + 1), h('td', {}, h('a', { class: 'tk', href: link(t) }, t)), h('td', { class: 'bar-cell' }, h('div', { class: 'bar-track' }, h('div', { class: 'bar-fill', style: `width:${Math.max(3, 100 * p / top)}%` })), h('span', { class: 'imp' }, many(E.nb[i].length, 'link'))))))));
  $('#look').addEventListener('submit', e => { e.preventDefault(); const q = $('#q').value.trim(); if (q) inside(q); });
}
theme(); run().catch(e => { console.error(e); fill($('#sub'), 'The pages did not load. Check your connection and open this page again.'); });
