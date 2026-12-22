import { $, $$, h, fill } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { Engine, sentences } from './engine.js';
import { words } from './text.js';
import { chain } from './answers.js';
import { nf, pictures } from './chrome.js';
import { hue } from './palette.js';
import { StarMap, KINDS, warm } from './map.js';
warm();

let E, M, searching = false, step = 0, linking = false, from = -1; const note = (...t) => fill($('#note'), ...t), bare = t => t.split(' — ')[0], dot = c => h('span', { class: 'dot', style: `background:${c}` }), find = t => E.titles.get(words(t).join(' ')) ?? E.docs.find(d => bare(d.t) === t)?.i;
const address = p => history.replaceState(null, '', location.pathname + (p ? '?' + new URLSearchParams(p) : ''));

function card(i) {
  const box = $('#sheet'); if (i < 0) { box.hidden = true; fill(box); return; } const d = E.docs[i], nb = E.nb[i].slice().sort((a, b) => E.ix.pr[b] - E.ix.pr[a]), about = h('span', {}, d.note ? 'a note from the library' : 'encyclopedia page');
  fill(box, h('button', { class: 'x', type: 'button', 'aria-label': 'Close', onclick: () => pick(-1) }, '×'), h('div', {}, h('h2', {}, bare(d.t)), h('div', { class: 'sm' }, about, ` · rank #${nf(E.rank(i))} · ${nb.length} ${nb.length === 1 ? 'link' : 'links'}`), h('p', {}, (s => (s.length > 340 ? s.slice(0, 330).replace(/\s+\S*$/, '') + '…' : s))(sentences(d.b).slice(0, 2).join(' ')))),
    nb.length > 0 && [h('div', { class: 'hd' }, 'CONNECTS TO'), h('div', { class: 'sn' }, nb.slice(0, 14).map(j => h('button', { type: 'button', onclick: () => pick(j) }, dot(M.color(j)), M.name[j])))], h('div', { class: 'go' }, h('a', { href: './?q=' + encodeURIComponent(bare(d.t)) }, 'Search for this'), d.note ? h('a', { href: './?note=' + d.note }, 'Read the note') : h('a', { href: d.url, target: '_blank', rel: 'noopener' }, 'Wikipedia'))); box.hidden = false; box.scrollTop = 0;
  if (!d.note) pictures([d.t]).then(m => { const p = m.get(d.t); if (M.sel !== i) return; if (p.about) fill(about, p.about); if (p.src) box.prepend(h('img', { src: p.src, alt: '', referrerpolicy: 'no-referrer', onerror: e => e.target.remove() })); }, () => {});
}
function pick(i, travel = true) {
  $('#tip').hidden = true; if (linking && i >= 0) return link(i); if (M.path) { M.showPath(null); note(); } if (i < 0) { step = 0; M.only = null; } M.select(i, travel); card(i); $('#giso').disabled = i < 0; tools(); if (i >= 0) address({ focus: E.docs[i].t }); else address();
}
function tools() { const b = $('#giso'); b.setAttribute('aria-pressed', !!M.only); b.textContent = ['show only this', 'and what they link to', 'show everything'][M.only ? step : 0]; $('#gpath').setAttribute('aria-pressed', linking); }
$('#giso').onclick = () => { step = (step + 1) % 3; const n = M.isolate(step); note(n ? `${nf(n)} pages, ${step === 1 ? 'the ones it links to' : 'two steps away'}.` : ''); tools(); };

// ---------- the path between two pages ----------
function mode(on) { linking = on; from = -1; $('#to').hidden = !on; if (on) { pick0(); note('Pick two pages, here or on the map.'); $('#gq').value = ''; $('#gq').placeholder = 'From…'; $('#gq').focus(); } else { $('#gq').placeholder = 'Search for a name or an idea'; M.showPath(null); note(); address(); } tools(); }
const pick0 = () => { M.only = null; step = 0; M.showPath(null); M.select(-1, false); card(-1); $('#giso').disabled = true; };
function link(i) {
  if (from < 0 || M.path) { from = i; M.showPath(null); M.select(i, false); $('#gq').value = M.name[i]; $('#gq2').value = ''; note('Now the second one.'); $('#gq2').focus({ preventScroll: true }); return; } if (i === from) return; $('#gq2').value = M.name[i]; route(from, i);
}
function route(a, b) {
  const p = chain(E.nb, E.ix.pr, a, b, 14); M.select(-1, false); if (!p) { note(`No chain of links joins ${M.name[a]} and ${M.name[b]}.`); return; } M.showPath(p); address({ path: E.docs[a].t + '|' + E.docs[b].t });
  note(p.length === 2 ? 'They are linked directly.' : `${p.length - 1} steps: `, p.length > 2 && p.map((i, n) => [n > 0 && ' → ', h('a', { href: '#', onclick: e => { e.preventDefault(); linking = false; $('#to').hidden = true; tools(); pick(i); } }, M.name[i])]));
}
$('#gpath').onclick = () => mode(!linking);

// ---------- finding a page ----------
function finder(input, list, done) {
  let items = [], sel = 0; const close = () => { list.hidden = true; items = []; }; const pickOne = t => { const i = E.titles.get(words(t).join(' ')); input.value = bare(t); close(); input.blur(); if (i != null) done(i); };
  input.addEventListener('input', () => { if (!E) return; if (input.id === 'gq') $('#gclr').hidden = !input.value; items = E.complete(input.value, 9); if (searching && !items.length && input.value.trim().length > 2) items = E.search(input.value, { limit: 7 }).hits.map(x => x.d.t); sel = 0; list.hidden = !items.length; fill(list, items.map((t, n) => { const i = E.titles.get(words(t).join(' ')); return h('div', { class: 'gs-item' + (n ? '' : ' sel'), onpointerdown: e => { e.preventDefault(); pickOne(t); } }, h('i', { style: `background:${i == null ? '#5f7482' : M.color(i)}` }), t); })); });
  input.addEventListener('keydown', e => { if (e.key === 'Escape') { close(); input.blur(); return; } if (!items.length) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; [...list.children].forEach((x, n) => { x.classList.toggle('sel', n === sel); if (n === sel) x.scrollIntoView({ block: 'nearest' }); }); } else if (e.key === 'Enter') { e.preventDefault(); pickOne(items[sel]); } }); input.addEventListener('blur', () => setTimeout(close, 150));
}
finder($('#gq'), $('#gslist'), i => pick(i)); finder($('#gq2'), $('#gslist2'), i => pick(i)); $('#gclr').onclick = () => { $('#gq').value = ''; $('#gclr').hidden = true; if (!linking) pick(-1); $('#gq').focus(); };
addEventListener('keydown', e => { if (/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) return; if (e.key === '/') { e.preventDefault(); $('#gq').focus(); } else if (e.key === 'Escape') { if (linking) mode(false); else pick(-1); } });

function legend() {
  const ix = E.ix; if (M.mode === 'kind') { const n = E.docs.filter(d => d.note).length; return fill($('#leg-items'), KINDS.map(([k, c, t]) => h('span', { class: 'k' }, dot(c), t, h('em', {}, nf(k === 'note' ? n : E.base - n))))); }
  const known = ix.names.slice(0, 24), rest = new Set(ix.com).size - known.length; fill($('#leg-items'), known.map((x, c) => h('button', { type: 'button', 'aria-pressed': M.club === c, onclick: () => { if (!linking) pick(-1); M.cluster(M.club === c ? -1 : c); legend(); } }, dot(hue(c)), M.centers[c].name, h('em', {}, nf(x.size)))), rest > 0 && h('span', { class: 'k' }, `+ ${rest} smaller`));
}
$$('.lmode').forEach(b => { b.onclick = () => { M.mode = b.dataset.m; M.club = -1; $$('.lmode').forEach(x => x.classList.toggle('sel', x === b)); legend(); M.paint(); }; });
const tip = (i, x, y) => { const t = $('#tip'); if (i < 0 || i === M.sel) { t.hidden = true; return; } const d = E.docs[i]; if (t.dataset.i !== String(i)) { t.dataset.i = i; fill(t, h('b', {}, d.t), h('span', { class: 'pr' }, `rank #${nf(E.rank(i))} · ${E.nb[i].length} links`), h('div', { class: 'li' }, d.b.slice(0, 120).replace(/\s+\S*$/, '') + '…')); } t.hidden = false; const b = t.getBoundingClientRect(); t.style.left = Math.min(x + 16, innerWidth - b.width - 10) + 'px'; t.style.top = (y + 18 + b.height > innerHeight ? y - b.height - 12 : y + 18) + 'px'; };

const ready = loadData('tsearch/words.json').catch(() => null); Promise.all([loadData('tsearch/docs.json'), loadData('tsearch/index.json'), document.fonts?.load('500 14px Roboto').catch(() => {})]).then(async ([d, ix]) => {
  const done = Engine.build(d.docs, ix, { ready, linked: e => { E = e; begin(e.ix); } }); await done; searching = true; for (const id of ['#gq', '#gq2']) if (document.activeElement === $(id) && $(id).value) $(id).dispatchEvent(new Event('input'));
}).catch(e => { console.error(e); fill($('#stats'), 'The index did not load. Check your connection and reload the page.'); });
/** Draws the map as soon as the links are known. The search in the text is ready a moment later. */
function begin(ix) {
  M = new StarMap($('#sky'), E, { pick: i => pick(i), hover: tip, covers: () => $$('.glass').map(x => x.getBoundingClientRect()), empty: () => { if (M.club >= 0) { M.club = -1; legend(); M.paint(); } if (!linking && M.sel >= 0) pick(-1, false); } }); window.teddyMap = M; const hub = M.byRank[0];
  fill($('#stats'), `${nf(E.base)} pages · ${nf(ix.edges.length / 2)} connections · ${new Set(ix.com).size} clusters · most connected: `, h('a', { href: '#', onclick: e => { e.preventDefault(); pick(hub); } }, M.name[hub])); $('#giso').disabled = true; legend();
  $('#zin').onclick = () => M.zoom(1.6, undefined, undefined, 260); $('#zout').onclick = () => M.zoom(1 / 1.6, undefined, undefined, 260); $('#zfit').onclick = () => { M.club = -1; legend(); M.fit(); };
  const p = new URLSearchParams(location.search), f = p.get('focus'), two = p.get('path')?.split('|'); const at = f ? find(f) : null, a = two && find(two[0]), b = two?.[1] && find(two[1]); if (a != null && b != null) { linking = true; $('#to').hidden = false; $('#gq').value = M.name[a]; $('#gq2').value = M.name[b]; from = a; tools(); route(a, b); } else if (at != null) pick(at); else M.open();
}
