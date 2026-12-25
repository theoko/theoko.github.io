if (!document.querySelector('.site-bar')) throw new Error('module script: this page is older than its files');
import { $, $$, h, fill } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { Engine, sentences } from './engine.js';
import { chain } from './answers.js';
import { finder, icon, many, nf, pictures } from './chrome.js';
import { hue } from './palette.js';
import { StarMap, KINDS, warm } from './map.js';
warm();

let E, M, searching = false, step = 0, linking = false, from = -1; const note = (...t) => fill($('#note'), ...t), bare = t => t.split(' — ')[0], dot = c => h('span', { class: 'dot', style: `background:${c}` }), find = t => E.titles.as(t) ?? E.docs.find(d => bare(d.t) === t)?.i;
const address = p => history.replaceState(null, '', location.pathname + (p ? '?' + new URLSearchParams(p) : ''));

function card(i) {
  const box = $('#sheet'), had = box.contains(document.activeElement); if (i < 0) { box.hidden = true; fill(box); if (had) $('#sky').focus(); return; } const d = E.docs[i], nb = E.nb[i].slice().sort((a, b) => E.ix.pr[b] - E.ix.pr[a]), about = h('div', { class: 'sm' }, d.note ? 'A short note' : 'From Wikipedia');
  fill(box, h('button', { class: 'x', type: 'button', 'aria-label': 'Close', onclick: () => pick(-1) }, icon('close')), h('div', { class: 'about' }, h('h2', { tabindex: -1 }, bare(d.t)), about, h('p', {}, (s => (s.length > 340 ? s.slice(0, 330).replace(/\s+\S*$/, '') + '…' : s))(sentences(d.b).slice(0, 2).join(' ')))),
    h('div', { class: 'go' }, h('a', { class: 'btn sm primary', href: './?q=' + encodeURIComponent(bare(d.t)) }, 'Search for this'), d.note ? h('a', { class: 'btn sm', href: './?note=' + d.note }, 'Read the note') : h('a', { class: 'btn sm', href: d.url, target: '_blank', rel: 'noopener' }, 'Wikipedia'), nb.length > 0 && h('button', { class: 'btn sm', id: 'giso', type: 'button', onclick: around })),
    nb.length > 0 && [h('div', { class: 'hd' }, `${many(nb.length, 'link')} to other pages. It is number ${nf(E.rank(i))} of ${nf(E.base)}, the best linked first.`), h('div', { class: 'sn' }, nb.slice(0, 14).map(j => h('button', { class: 'kg-chip', type: 'button', onclick: () => pick(j) }, dot(M.color(j)), M.name[j])))]); box.hidden = false; box.scrollTop = 0; if (had) $('h2', box).focus({ preventScroll: true });
  if (!d.note) pictures([d.t]).then(m => { const p = m.get(d.t); if (M.sel !== i) return; if (p.about) fill(about, p.about); if (p.src) box.prepend(h('img', { src: p.src, alt: '', referrerpolicy: 'no-referrer', onerror: e => e.target.remove() })); }, () => {});
}
function pick(i, travel = true) {
  $('#tip').hidden = true; if (linking && i >= 0) return link(i); if (M.path) { M.showPath(null); note(); } if (i < 0) { step = 0; M.only = null; } M.select(i, travel); card(i); tools(); if (i >= 0) address({ focus: E.docs[i].t }); else address();
}
function tools() { const b = $('#giso'); if (b) b.textContent = ['Only its links', 'And what they link to', 'Show everything'][M.only ? step : 0]; $('#gpath').setAttribute('aria-pressed', linking); }
/** Only the chosen page with its links, then two steps, then everything again. */
function around() { step = (step + 1) % 3; const n = M.isolate(step); note(n ? `${many(n, 'page')}, at most ${step === 1 ? 'one step' : 'two steps'} away.` : ''); tools(); }

// ---------- the way between two pages ----------
function mode(on) { linking = on; from = -1; $('#to').hidden = !on; if (on) { pick0(); note('Pick two pages, here or on the map.'); $('#gq').value = ''; $('#gq').placeholder = 'From…'; $('#gq').focus(); } else { $('#gq').placeholder = 'Find a page'; $('#gq').value = ''; $('#gclr').hidden = true; M.showPath(null); note(); address(); } tools(); }
const pick0 = () => { M.only = null; step = 0; M.showPath(null); M.select(-1, false); card(-1); };
function link(i) {
  if (from < 0 || M.path) { from = i; M.showPath(null); M.select(i, false); $('#gq').value = M.name[i]; $('#gq2').value = ''; note('Now the second one.'); $('#gq2').focus({ preventScroll: true }); return; } if (i === from) return; $('#gq2').value = M.name[i]; route(from, i);
}
function route(a, b) {
  const p = chain(E.nb, E.ix.pr, a, b, 14); M.select(-1, false); if (!p) { note(`No chain of links joins ${M.name[a]} and ${M.name[b]}.`); return; } address({ path: E.docs[a].t + '|' + E.docs[b].t });
  note(p.length === 2 ? 'They are linked directly.' : `${p.length - 1} steps: `, p.length > 2 && p.map((i, n) => [n > 0 && ' → ', h('button', { class: 'linkish', type: 'button', onclick: () => { linking = false; $('#to').hidden = true; pick(i); } }, M.name[i])])); M.showPath(p); // last, so that it is drawn beside the panel as tall as it is now
}
$('#gpath').onclick = () => mode(!linking);

// ---------- finding a page ----------
/** Titles that begin like this, the one that is written just so first. When the texts are read, also the pages that a search finds. */
const offers = t => { if (!E) return []; const same = E.titles.as(t); let l = E.complete(t, 9); if (searching && !l.length && t.trim().length > 2) l = E.search(E.suggest(t) || t, { limit: 7 }).hits.map(x => x.d.t); return l.map(name => ({ name, id: E.titles.as(name) })).filter(x => x.id != null).sort((a, b) => (b.id === same) - (a.id === same)).map(x => ({ ...x, color: M.color(x.id) })); };
finder($('#gq'), $('#gslist'), t => { const l = offers(t); $('#gclr').hidden = !t; if (!linking && !M?.path) note(searching && t.trim().length > 2 && !l.length ? 'No page here fits these words.' : ''); return l; }, i => pick(i)); finder($('#gq2'), $('#gslist2'), offers, i => pick(i)); $('#gclr').onclick = () => { $('#gq').value = ''; $('#gclr').hidden = true; if (!linking) pick(-1); $('#gq').focus(); };
addEventListener('keydown', e => { if (/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) return; if (e.key === '/') { e.preventDefault(); $('#gq').focus(); } else if (e.key === 'Escape') { if (linking) mode(false); else pick(-1); } });

function legend() {
  const ix = E.ix; if (M.mode === 'kind') { const n = E.docs.filter(d => d.note).length; return fill($('#leg-items'), KINDS.map(([k, c, t]) => h('span', {}, dot(c), t, h('em', {}, nf(k === 'note' ? n : E.base - n))))); }
  const known = ix.names.slice(0, 24), rest = new Set(ix.com).size - known.length; fill($('#leg-items'), known.map((x, c) => h('button', { type: 'button', 'aria-pressed': M.club === c, onclick: () => { if (!linking) pick(-1); M.cluster(M.club === c ? -1 : c); legend(); $$('#leg-items button')[c].focus(); } }, dot(hue(c)), M.centers[c].name, h('em', {}, nf(x.size)))), rest > 0 && h('span', {}, `and ${rest} smaller ones`));
}
$$('.lmode').forEach(b => { b.onclick = () => { if (!M) return; M.mode = b.dataset.m; M.club = -1; $$('.lmode').forEach(x => x.setAttribute('aria-pressed', x === b)); legend(); M.paint(); }; });
const tip = (i, x, y) => { const t = $('#tip'); if (i < 0 || i === M.sel) { t.hidden = true; return; } const d = E.docs[i]; if (t.dataset.i !== String(i)) { t.dataset.i = i; fill(t, h('b', {}, d.t), h('span', { class: 'pr' }, many(E.nb[i].length, 'link')), h('div', { class: 'li' }, d.b.slice(0, 120).replace(/\s+\S*$/, '') + '…')); } t.hidden = false; const b = t.getBoundingClientRect(); t.style.left = Math.min(x + 16, innerWidth - b.width - 10) + 'px'; t.style.top = (y + 18 + b.height > innerHeight ? y - b.height - 12 : y + 18) + 'px'; };

const ready = loadData('tsearch/words.json').catch(() => null); Promise.all([loadData('tsearch/docs.json'), loadData('tsearch/index.json'), document.fonts?.load('500 14px Inter').catch(() => {})]).then(async ([d, ix]) => {
  const done = Engine.build(d.docs, ix, { ready, linked: e => { E = e; begin(e.ix); } }); await done; searching = true; for (const id of ['#gq', '#gq2']) if (document.activeElement === $(id) && $(id).value) $(id).dispatchEvent(new Event('input'));
}).catch(e => { console.error(e); fill($('#stats'), 'The pages did not load. Check your connection and open this page again.'); });
/** Draws the map as soon as the links are known. The search in the text is ready a moment later. */
function begin(ix) {
  M = new StarMap($('#sky'), E, { pick: i => pick(i), hover: tip, covers: () => $$('.glass,.site-bar').map(x => x.getBoundingClientRect()), panel: () => $('#hud').getBoundingClientRect().bottom, empty: () => { if (M.club >= 0) { M.club = -1; legend(); M.paint(); } if (!linking && M.sel >= 0) pick(-1, false); } }); window.teddyMap = M; const hub = M.byRank[0];
  fill($('#stats'), `Every dot is one of ${nf(E.base)} pages, every line one of ${nf(ix.edges.length / 2)} links. The largest dot is `, h('button', { class: 'linkish', type: 'button', onclick: () => pick(hub) }, M.name[hub])); legend();
  $('#zin').onclick = () => M.zoom(1.6, undefined, undefined, 260); $('#zout').onclick = () => M.zoom(1 / 1.6, undefined, undefined, 260); $('#zfit').onclick = () => { M.club = -1; legend(); M.fit(); };
  const p = new URLSearchParams(location.search), f = p.get('focus'), two = p.get('path')?.split('|'); const at = f ? find(f) : null, a = two && find(two[0]), b = two?.[1] && find(two[1]); if (a != null && b != null) { linking = true; $('#to').hidden = false; $('#gq').value = M.name[a]; $('#gq2').value = M.name[b]; from = a; tools(); route(a, b); } else if (at != null) pick(at); else { M.open(); const lost = f || (two && (a == null ? two[0] : two[1])); if (lost) note(`No page on this map is called “${lost}”.`); }
}
