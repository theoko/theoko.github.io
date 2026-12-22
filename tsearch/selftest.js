import { $, h, fill } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { nf, theme } from './chrome.js';
import { Engine } from './engine.js';
import { CASES, check } from './cases.js';

const link = q => './?' + new URLSearchParams({ q }), pct = x => `${Math.round(100 * x)}%`, tick = ok => h('span', { class: ok ? 'yes' : 'no' }, ok ? '✓ first' : '✗');
const tile = (n, t) => h('div', { class: 'st-tile' }, h('b', {}, n), h('span', {}, t));
let E = null;

/** The three parts of the score of the first results, for one search. */
function inside(q) {
  const t = performance.now(), better = E.suggest(q), r = E.search(better || q, { limit: 8 }), ms = performance.now() - t;
  fill($('#mine'), h('p', { class: 'sub' }, better && [`“${q}” corrected to “${better}”. `], r.found.map(f => `“${f.name}” read as ${E.docs[f.i].t}. `), r.hits.length ? `${nf(r.total)} pages in ${ms.toFixed(1)} ms. The score adds words, meaning and links.` : 'Nothing in this index fits these words.'),
    r.hits.length > 0 && h('table', {}, h('thead', {}, h('tr', {}, ['#', 'Page', 'Words', 'Meaning', 'Links', 'Score'].map((x, i) => h('th', { class: i > 1 ? 'num' : i ? '' : 'rank' }, x)))), h('tbody', {}, r.hits.map((x, i) => h('tr', {}, h('td', { class: 'rank' }, i + 1), h('td', {}, x.d.t), [['Words', pct(x.parts.words)], ['Meaning', pct(x.parts.meaning)], ['Links', pct(x.parts.rank)], ['Score', x.score.toFixed(2)]].map(([l, v]) => h('td', { class: 'num', 'data-l': l }, v)))))));
}

async function run() {
  const t0 = performance.now(), [d, ix, ready] = await Promise.all([loadData('tsearch/docs.json'), loadData('tsearch/index.json'), loadData('tsearch/words.json').catch(() => null)]), t1 = performance.now(); E = await Engine.build(d.docs, ix, { ready }); const t2 = performance.now();
  const rows = []; for (const c of CASES) { const t = performance.now(), r = check(E, c); rows.push({ ...c, ...r, ms: performance.now() - t }); if (rows.length % 8 === 0) await new Promise(k => setTimeout(k)); }
  const good = rows.filter(r => r.ok).length, near = rows.filter(r => !r.ok && r.place > 0 && r.place <= 5).length, notes = d.docs.filter(x => x[3]).length, names = (ix.also || []).reduce((s, x) => s + (x ? x.split('|').length : 0), 0), mid = rows.map(r => r.ms).sort((a, b) => a - b)[rows.length >> 1];
  fill($('#sub'), h('b', {}, `${good} of ${rows.length}`), ` searches put the right page first${near ? `, and ${near} more have it in the first five` : ''}. They ran just now, in your browser, on the same index and code as the search page. The list was written by hand and shows the misses too.`);
  fill($('#tiles'), tile(nf(d.docs.length - notes), 'Wikipedia articles'), tile(nf(notes), 'notes'), tile(nf(ix.edges.length / 2), 'links'), tile(nf(names), 'other names'), tile(new Date(d.updated).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), 'pages last read'), tile(`${Math.round(t2 - t1)} ms`, `to build the index here, after ${((t1 - t0) / 1000).toFixed(1)} s of loading`), tile(`${mid.toFixed(1)} ms`, 'for a middling search')); $('#tiles').hidden = $('#look').hidden = false;
  fill($('#board'), [...new Set(rows.map(r => r.group))].map(g => { const l = rows.filter(r => r.group === g); return [h('h2', { class: 'part' }, g, h('span', {}, ` ${l.filter(r => r.ok).length} of ${l.length}`)), h('table', {}, h('thead', {}, h('tr', {}, ['Search', 'Must come first', 'Came first', 'Result'].map(t => h('th', {}, t)))), h('tbody', {}, l.map(r => h('tr', {}, h('td', {}, h('a', { class: 'tk', href: link(r.q) }, r.q)), h('td', { 'data-l': 'Must come first' }, r.want.replace(' *', ' …').replace('* ', '… ')), h('td', { 'data-l': 'Came first' }, r.got ? r.got.t : 'nothing'), h('td', { 'data-l': 'Result' }, tick(r.ok), !r.ok && h('span', { class: 'why' }, r.place ? ` came number ${r.place}` : r.known ? ' not in the first 50' : ' the page is not in the index'))))))]; }));
  const hubs = d.docs.map((x, i) => [x[0], ix.pr[i], i]).filter(x => !d.docs[x[2]][3]).sort((a, b) => b[1] - a[1]).slice(0, 12), top = hubs[0][1]; fill($('#hubs'), h('table', {}, h('tbody', {}, hubs.map(([t, p, i], n) => h('tr', {}, h('td', { class: 'rank' }, n + 1), h('td', {}, h('a', { class: 'tk', href: link(t) }, t)), h('td', { class: 'bar-cell' }, h('div', { class: 'bar-track' }, h('div', { class: 'bar-fill', style: `width:${Math.max(3, 100 * p / top)}%` })), h('span', { class: 'imp' }, `${nf(E.nb[i].length)} links`)))))));
  $('#look').addEventListener('submit', e => { e.preventDefault(); const q = $('#q').value.trim(); if (q) inside(q); });
}
theme(); run().catch(e => { console.error(e); fill($('#sub'), 'The index did not load. Check your connection and reload the page.'); });
