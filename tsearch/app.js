import { $, h, fill, tabs, toast } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { Engine, mark } from './engine.js';
import { words } from './text.js';
import { SEEDS } from './seeds.js';
import { Graph } from './graph.js';

let E = null, G = null, shown = 10, last = null, show;
const pieces = (s, q) => mark(s, q).map(([t, m]) => (m ? h('mark', {}, t) : t)), nf = n => n.toLocaleString('en-US');
const url = d => d.own ? null : d.url;

function run(query, push = true) {
  query = query.trim(); $('#q').value = query; hide(); if (!E) return; if (!query) { last = null; return fill($('#out'), ideas()); }
  if (push) history.pushState(null, '', '?q=' + encodeURIComponent(query) + '#search'); document.title = query + ' — tSearch'; const t0 = performance.now(), r = E.search(query, { limit: 200 }), ms = performance.now() - t0; last = { ...r, query, ms }; shown = 10; draw();
}
function draw() {
  const r = last, q = r.q, sug = E.suggest(r.query), again = (t, label = t) => h('a', { href: '?q=' + encodeURIComponent(t), onclick: e => { e.preventDefault(); run(t); } }, label);
  if (!r.hits.length) return fill($('#out'), h('div', { class: 'panel empty', style: 'margin-top:24px' }, sug ? ['Nothing matches. Did you mean ', again(sug), '?'] : 'Nothing in this index matches. Try other words, or browse the knowledge graph.'));
  const ov = E.overview(r), src = ov ? [...new Set(ov.map(o => o.d))] : [], first = r.hits[0].d, near = E.related(first.i, 7);
  fill($('#out'), h('p', { class: 'small muted', style: 'margin-top:18px' }, `${nf(r.total)} ${r.total === 1 ? 'page' : 'pages'} in ${r.ms < 1 ? 'under 1' : Math.round(r.ms)} ms`, sug && ['. Did you mean ', again(sug), '?']), h('div', { class: 'res' }, h('div', { class: 'stack' },
    ov && h('div', { class: 'panel stack ans' }, h('p', { class: 'label' }, 'From the pages'), h('p', {}, ov.map(o => [pieces(o.s, q), h('sup', {}, h('a', { href: url(o.d) || '#', title: o.d.t, ...(url(o.d) && { target: '_blank', rel: 'noopener' }) }, `[${src.indexOf(o.d) + 1}]`)), ' '])), h('p', { class: 'small muted' }, src.map((d, i) => [i ? ' · ' : '', `[${i + 1}] `, d.t]))),
    h('div', {}, r.hits.slice(0, shown).map(x => h('article', { class: 'r' }, h('h3', {}, url(x.d) ? h('a', { href: x.d.url, target: '_blank', rel: 'noopener' }, pieces(x.d.t, q)) : pieces(x.d.t, q)), h('p', { class: 'small muted' }, x.d.own ? 'Your file' : ['en.wikipedia.org', x.d.e && [' · ', h('a', { href: 'https://el.wikipedia.org/wiki/' + encodeURIComponent(x.d.e.replace(/ /g, '_')), target: '_blank', rel: 'noopener', lang: 'el' }, x.d.e)]]), h('p', {}, pieces(E.snippet(x.d, q), q)), h('div', { class: 'parts small muted' }, `Words ${Math.round(x.parts.words * 100)}`, h('span', {}, `Meaning ${Math.round(x.parts.meaning * 100)}`), h('span', {}, `Standing ${Math.round(x.parts.rank * 100)}`), !x.d.own && h('a', { href: '#graph', onclick: e => { e.preventDefault(); show('graph', true); G?.fly(x.d.i); } }, 'Show in graph'))))),
    r.hits.length > shown && h('button', { class: 'btn', style: 'justify-self:start', onclick: () => { shown += 10; draw(); } }, 'More results')),
    near.length > 0 && h('aside', { class: 'panel stack' }, h('h3', {}, `Near “${first.t}”`), h('div', { class: 'stack', style: 'gap:10px' }, near.map(d => h('div', {}, again(d.t)))))));
}
const ideas = () => h('div', { class: 'row', style: 'margin-top:22px' }, ['how does gravity bend light', 'who invented the computer', 'why do prices rise', 'κρήτη', 'what makes a hash table fast', 'poets who won the nobel prize'].map(t => h('button', { class: 'btn sm', type: 'button', onclick: () => run(t) }, t)));

// ---------- suggestions ----------
let sel = -1; const hide = () => { $('#sug').hidden = true; $('#q').setAttribute('aria-expanded', 'false'); sel = -1; };
$('#q').addEventListener('input', () => { if (!E) return; const l = E.complete($('#q').value); if (!l.length) return hide(); sel = -1; fill($('#sug'), l.map(t => h('button', { type: 'button', role: 'option', onclick: () => run(t) }, t))); $('#sug').hidden = false; $('#q').setAttribute('aria-expanded', 'true'); });
$('#q').addEventListener('keydown', e => { const b = [...$('#sug').children]; if (e.key === 'Escape') return hide(); if ($('#sug').hidden || !['ArrowDown', 'ArrowUp'].includes(e.key)) return; e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + b.length + 1) % (b.length + 1); if (sel === b.length) sel = -1; b.forEach((x, i) => x.setAttribute('aria-selected', i === sel)); if (sel >= 0) $('#q').value = b[sel].textContent; });
document.addEventListener('click', e => { if (!e.target.closest('.box')) hide(); });
$('#form').onsubmit = e => { e.preventDefault(); run($('#q').value); $('#q').blur(); };
addEventListener('popstate', () => { const q = new URLSearchParams(location.search).get('q'); if ((q || '') !== (last?.query || '')) run(q || '', false); });

// ---------- your files ----------
$('#own').onchange = async e => {
  if (!E) return; const out = [], bad = []; for (const f of e.target.files) { if (f.size > 5e6) { bad.push(f.name); continue; } let s = await f.text(); if (/\u0000/.test(s.slice(0, 4000))) { bad.push(f.name); continue; } if (/\.html?$/i.test(f.name)) { const d = new DOMParser().parseFromString(s, 'text/html'); d.querySelectorAll('script,style,noscript').forEach(x => x.remove()); s = d.body.textContent; } s = s.replace(/\s+/g, ' ').trim(); if (!s) { bad.push(f.name); continue; } const parts = s.match(/[\s\S]{1,6000}(?:\s|$)/g) || [s]; parts.forEach((p, i) => out.push({ name: parts.length > 1 ? `${f.name}, part ${i + 1}` : f.name, text: p })); }
  e.target.value = ''; E.addFiles(out); const own = E.docs.filter(d => d.own); fill($('#ownOut'), own.length > 0 && h('p', { class: 'good' }, `${own.length} ${own.length === 1 ? 'piece' : 'pieces'} of your files can be searched now.`), bad.length > 0 && h('p', { class: 'warn' }, `Not added, because they are empty, over 5 MB or not text: ${bad.join(', ')}.`), own.length > 0 && h('button', { class: 'btn', type: 'button', style: 'margin-top:10px', onclick: () => { show('search', true); $('#q').focus(); } }, 'Search'));
};

// ---------- start ----------
fill($('#out'), h('div', { class: 'panel row', style: 'margin-top:24px' }, h('span', { class: 'spin' }), 'Loading the index'));
show = tabs($('.tabs'), id => { if (id === 'graph') G?.start(); });
Promise.all([loadData('tsearch/docs.json'), loadData('tsearch/index.json')]).then(([d, ix]) => {
  E = new Engine(d.docs, ix); G = new Graph($('#g canvas'), $('#gcard'), E, t => { show('search', true); run(t); }); const when = new Date(d.updated).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), links = ix.edges.length / 2;
  $('#sub').textContent = `${nf(d.docs.length)} encyclopedia pages, searched by words, meaning and links. The whole engine runs in this page.`; $('#corpus').textContent = `A crawler starts from ${SEEDS.length} topics and follows the links they share until it has ${nf(d.docs.length)} English Wikipedia pages. It keeps the opening section and the Greek title of each, so a Greek name finds the page too. This index was built on ${when}; the graph shows its ${nf(links)} strongest links.`;
  G.legend($('#legend')); $('#gq').oninput = () => fill($('#glist'), E.complete($('#gq').value, 10).map(t => h('option', { value: t }))); $('#gform').onsubmit = e => { e.preventDefault(); const q = $('#gq').value, i = E.titles.get(words(q).join(' ')) ?? E.search(q).hits.find(x => !x.d.own)?.d.i; i == null ? toast('No page with that name.') : G.fly(i); };
  $('#zin').onclick = () => G.zoom(1.5); $('#zout').onclick = () => G.zoom(1 / 1.5); $('#zfit').onclick = () => G.fit(); if (location.hash === '#graph') G.start(); run(new URLSearchParams(location.search).get('q') || '', false);
}).catch(() => { $('#sub').textContent = 'A search engine that runs in this page.'; fill($('#out'), h('div', { class: 'note bad', style: 'margin-top:24px' }, 'The index did not load. Check your connection and reload the page.')); });
