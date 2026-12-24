// The page around the map of the large index: finding a page, the sheet about one, the largest areas.
import { $, $$, h, fill } from '../assets/lib/dom.js';
import { nf, pictures } from './chrome.js';
import { sentences } from './engine.js';
import { Wide } from './far.js';
import { clock, edited } from './far-page.js';
import { hue } from './palette.js';
import { warm } from './map.js';
import { WorldMap } from './all-map.js';
warm();
let I, M, turn = 0; const wide = new Wide(null, { rest: false }), note = (...t) => fill($('#note'), ...t), say = t => fill($('#said'), t), dot = c => h('span', { class: 'dot', style: `background:${c}` }), address = t => history.replaceState(null, '', location.pathname + (t ? '?' + new URLSearchParams({ focus: t }) : '')), wiki = d => (d.wiki === 2 ? 'el' : 'en') + '.wikipedia.org';
const lost = e => { console.warn(e); note('The large index did not answer. Check your connection and try again.'); };
/** Opens the index again when its files have moved on, which happens every hour. With a new large index all pages have other numbers, and the map begins anew at the same page. */
let again = null; const reopen = () => (again ||= wide.anew().then(i => { if (i.now.large.path !== I.now.large.path) { location.reload(); return new Promise(() => {}); } I = i; if (M) M.index = i; }).finally(() => { again = null; }));
/** Asks the index, and once more when it had to be opened again. */
const ask = f => f().catch(e => { if (!/answered 4\d\d/.test(e.message)) throw e; return reopen().then(f); });
let gap = false; const hole = e => { gap = true; console.warn(e); note('A part of the map did not arrive. It is asked for again every few seconds.'); if (/answered 4\d\d/.test(e.message)) reopen().catch(() => {}); };

/** Opens a page by its number: its place, its text, and the pages it is tied to with their places. A page that changed has another number every hour, so its title goes along. */
async function pick(page, travel = true, title = '') {
  const mine = ++turn; $('#tip').hidden = true; note(); if (page < 0) { M.choose(null); $('#sheet').hidden = true; fill($('#sheet')); return address(); }
  try {
    const first = I, [[d], spot, [{ near }]] = await ask(async () => { if (I !== first && page >= I.n) page = await I.titled(title); page = page === null ? null : await I.newest(page); return page === null ? [[]] : Promise.all([I.pages([page]), I.spot(page), I.near([page])]); }).then(l => (l.length === 3 ? l : [[], null, [{ near: [] }]])); if (mine !== turn) return;
    if (!d) { M.choose(null); $('#sheet').hidden = true; address(); return note(`Wikipedia no longer has ${title ? `the page “${title}”` : 'this page'}.`); } const spots = await Promise.all(near.map(([k]) => I.spot(k).catch(() => null))); if (mine !== turn) return;
    const list = near.map(([k, t], n) => ({ page: k, t, x: spots[n]?.[0], y: spots[n]?.[1] })), there = list.filter(p => p.x != null), mid = a => { const l = there.map(p => p[a]).sort((x, y) => x - y); return l[l.length >> 1]; }, at = spot || (there.length ? [mid('x'), mid('y')] : null);
    sheet(d, list); address(d.t); if (!at) { M.choose(null); return note('This page is newer than the map and has no place on it yet.'); } say(`${d.t} is open, with ${near.length} pages that it is tied to.`); if (!spot) note('This page is newer than the map. It stands for now among the pages that it is tied to.'); M.choose({ page, t: d.t, x: at[0], y: at[1], near: list }, travel);
  } catch (e) { if (mine === turn) lost(e); }
}
function sheet(d, near) {
  const box = $('#sheet'), about = h('span', {}, wiki(d)), text = sentences(d.b).slice(0, 2).join(' '), url = `https://${wiki(d)}/wiki/${encodeURIComponent(d.t.replace(/ /g, '_'))}`;
  fill(box, h('button', { class: 'x', type: 'button', 'aria-label': 'Close', onclick: () => pick(-1) }, '×'), h('div', {}, h('h2', {}, d.t), h('div', { class: 'sm' }, about, ` · rank #${nf(wide.rank(d.page))} of ${nf(wide.pages)} on this map`, edited(d.time) && ` · ${edited(d.time)}`), h('p', {}, text.length > 340 ? text.slice(0, 330).replace(/\s+\S*$/, '') + '…' : text)),
    near.length > 0 && [h('div', { class: 'hd' }, 'CONNECTS TO'), h('div', { class: 'sn' }, near.map(p => h('button', { type: 'button', onclick: () => pick(p.page, true, p.t) }, p.t)))], h('div', { class: 'go' }, h('a', { href: './?q=' + encodeURIComponent(d.t) }, 'Search for this'), h('a', { href: url, target: '_blank', rel: 'noopener' }, 'Wikipedia'))); box.hidden = false; box.scrollTop = 0;
  if (d.wiki !== 2) pictures([d.t]).then(m => { const p = m.get(d.t); if (!p || !about.isConnected) return; if (p.about) fill(about, p.about); if (p.src) box.prepend(h('img', { src: p.src, alt: '', referrerpolicy: 'no-referrer', onerror: e => e.target.remove() })); }, () => {});
}

// ---------- finding a page ----------
const input = $('#gq'), list = $('#gslist'); let items = [], of = '', sel = 0, wait = 0, asked = 0, early = null; const mark = () => { input.setAttribute('aria-expanded', !list.hidden); if (list.hidden) input.removeAttribute('aria-activedescendant'); else input.setAttribute('aria-activedescendant', 'gs-' + sel); }, close = () => { list.hidden = true; items = []; mark(); }, choose = p => { asked++; clearTimeout(wait); input.value = p.t; $('#gclr').hidden = false; close(); input.blur(); pick(p.page, true, p.t); };
const show = () => { list.hidden = !items.length; fill(list, items.map((p, n) => h('div', { class: 'gs-item' + (n === sel ? ' sel' : ''), id: 'gs-' + n, role: 'option', 'aria-selected': n === sel, onpointerdown: e => { e.preventDefault(); choose(p); } }, p.t))); mark(); };
async function look(go) { const q = input.value.trim(), mine = ++asked; if (q.length < 2) return close(); if (!I) { early = { go }; return; } try { const r = await ask(() => I.search(q, { limit: 8 })); if (mine !== asked) return; items = r.hits; of = q; sel = 0; note(items.length ? '' : `No page has “${q}”.`); if (go && items.length) return choose(items[0]); if (document.activeElement === input) show(); } catch (e) { if (mine === asked) lost(e); } }
input.addEventListener('input', () => { $('#gclr').hidden = !input.value; clearTimeout(wait); wait = setTimeout(() => look(false), 220); }); input.addEventListener('blur', () => setTimeout(close, 150));
input.addEventListener('keydown', e => { if (e.key === 'Escape') { close(); input.blur(); } else if (e.key === 'Enter') { e.preventDefault(); clearTimeout(wait); if (items.length && of === input.value.trim()) choose(items[sel]); else look(true); } else if (items.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; show(); list.children[sel].scrollIntoView({ block: 'nearest' }); } });
$('#gclr').onclick = () => { input.value = ''; $('#gclr').hidden = true; pick(-1); input.focus(); };
addEventListener('keydown', e => { if (/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) return; if (e.key === '/') { e.preventDefault(); input.focus(); } else if (e.key === 'Escape' && M) pick(-1); });

function legend() { fill($('#leg-items'), M.areas.map(a => h('button', { type: 'button', 'aria-pressed': M.club === a.group, onclick: () => { if (M.node) pick(-1); M.cluster(M.club === a.group ? -1 : a.group); legend(); } }, dot(hue(a.group)), a.name.replace(/ \([^)]*\)$/, ''), h('em', {}, nf(a.pages))))); }
/** The name of the dot under the pointer. Most names are not in the squares and are fetched when the pointer rests. */
let over = -1, rest = 0; const names = new Map(); function tip(i, x, y) {
  const t = $('#tip'); clearTimeout(rest); if (i < 0) { over = -1; t.hidden = true; return; } const p = M.dot(i), put = d => { fill(t, h('b', {}, d.t), h('span', { class: 'pr' }, `rank #${nf(wide.rank(p.page))}`), d.b && h('div', { class: 'li' }, d.b.slice(0, 120).replace(/\s+\S*$/, '') + '…')); t.hidden = false; const b = t.getBoundingClientRect(); t.style.left = Math.min(x + 16, innerWidth - b.width - 10) + 'px'; t.style.top = (y + 18 + b.height > innerHeight ? y - b.height - 12 : y + 18) + 'px'; };
  over = p.page; if (names.has(p.page)) return put(names.get(p.page)); if (p.t) put(p); else t.hidden = true; rest = setTimeout(() => I.pages([p.page]).then(([d]) => { names.set(p.page, d); if (over === p.page) put(d); }, () => {}), 110);
}

wide.start().then(async index => {
  I = index; if (!I.root) throw new Error('This index has no map.'); await document.fonts?.load('500 14px Roboto').catch(() => {});
  M = new WorldMap($('#sky'), I, { pick: i => { const p = M.dot(i); pick(p.page, false, p.t); }, hover: tip, lost: hole, draws: late => { if (gap && !late) { gap = false; note(); } }, covers: () => $$('.glass').map(x => x.getBoundingClientRect()), empty: () => { if (M.club >= 0) { M.club = -1; legend(); M.paint(); } if (M.node) pick(-1); } }); window.teddyMap = M; legend();
  fill($('#stats'), `${nf(I.n)} pages of Wikipedia · ${nf(I.now.large.head.links || 0)} connections · texts as of ${clock(wide.at)}`); $('#zin').onclick = () => M.zoom(1.8, undefined, undefined, 260); $('#zout').onclick = () => M.zoom(1 / 1.8, undefined, undefined, 260); $('#zfit').onclick = () => { M.club = -1; legend(); M.fit(); };
  const f = new URLSearchParams(location.search).get('focus'), page = f ? await ask(() => I.titled(f)) : null; if (early && input.value.trim().length > 1) { M.open(); look(early.go); } else if (page !== null) { input.value = f; $('#gclr').hidden = false; pick(page, true, f); } else { if (f) note(`No page is called “${f}”.`); M.open(); }
}).catch(e => { console.error(e); fill($('#stats'), 'The large index did not answer. Check your connection and reload the page. ', h('a', { href: 'graph.html' }, 'The map of the pages that came with this site'), ' does not need it.'); });
