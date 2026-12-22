import { $, h, fill, tabs, download, toast } from '../assets/lib/dom.js';
import { toCsv } from '../assets/lib/csv.js';
import { parseToml } from './toml.js';
import { checkUrl } from './guard.js';
import { ERRORS, SOURCES, readManifest, run } from './engine.js';
import { PRESETS } from './presets.js';

const KEY = 'argus:v1', store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch { return false; } } };
let data = store.get(), last = null, busy = false; data.known ||= {};
const box = $('#manifest');
box.value = data.manifest || PRESETS[0][1];
/** The examples as pills. A manifest that differs from all of them is the visitor's own. */
function pills() { const at = PRESETS.findIndex(p => p[1] === box.value); fill($('#presets'), PRESETS.map(([n, text], i) => h('button', { class: 'pill-b', type: 'button', 'aria-pressed': i === at, onclick: () => { if (at < 0) data.mine = box.value; box.value = text; keep(); } }, n)), (at < 0 || data.mine) && h('button', { class: 'pill-b', type: 'button', 'aria-pressed': at < 0, onclick: () => { if (at >= 0) { box.value = data.mine; keep(); } } }, 'My manifest')); }
function keep() { data.manifest = box.value; store.set(data); pills(); parse(); }

function parse() {
  let m; try { m = parseToml(box.value); } catch (e) { fill($('#problems'), h('div', { class: 'note bad' }, e.message)); return null; }
  const r = readManifest(m); fill($('#problems'), !r.ok && h('div', { class: 'note bad' }, r.problems.map(p => h('div', {}, p)))); return r.ok ? r.manifest : null;
}
let t; box.addEventListener('input', () => { clearTimeout(t); t = setTimeout(keep, 350); });
$('#save').onclick = () => download('manifest.toml', box.value, 'application/toml');

$('#go').onclick = async () => {
  if (busy) return; const m = parse(); if (!m) return; busy = true; $('#go').disabled = true;
  const cells = new Map(), names = [...m.sources.map(s => [s, SOURCES[s].name]), ...(m.pages.length ? [['web', 'Web pages']] : [])];
  fill($('#lanes'), h('div', { class: 'eyes' }, names.map(([id, n]) => { const note = h('span', {}, 'looking'), c = eye(n, note, 'look'); cells.set(id, [c, note]); return c; })));
  fill($('#results'), h('div', { class: 'panel row' }, h('span', { class: 'spin' }), 'Searching'));
  const known = new Set(data.known[m.name] || []);
  try { last = await run(m, { known, onLane: l => { const [c, note] = cells.get(l.id); note.textContent = l.found || !l.errors.length ? `${l.found} found${l.errors.length ? `, ${l.errors.join(', ')}` : ''}` : l.errors.join(', '); c.title = l.errors.map(e => ERRORS[e]).join('. '); c.className = `eye ${l.errors.length && !l.found ? 'err' : 'found'}`; } });
    const keys = [...new Set([...last.results.map(r => r.key), ...known])].slice(0, 3000); data.known = { ...data.known, [m.name]: keys }; const nm = Object.keys(data.known); if (nm.length > 20) delete data.known[nm[0]]; if (!store.set(data)) toast('This browser is not saving results, so the next run cannot show what is new.');
    render();
  } finally { busy = false; $('#go').disabled = false; }
};
/** One eye per source: closed at rest, open while it looks, gold when it found something. */
const eye = (name, note, state = '') => h('div', { class: `eye ${state}` }, h('svg', { viewBox: '0 0 46 30', 'aria-hidden': 'true' }, h('path', { class: 'shut', d: 'M3 13Q23 27 43 13M9 18l-3 5M17 21l-1.5 5.5M29 21l1.5 5.5M37 18l3 5', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round' }), h('g', { class: 'lid' }, h('path', { d: 'M2 15Q23-9 44 15 23 39 2 15Z', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }), h('g', { class: 'iris' }, h('circle', { cx: 23, cy: 15, r: 7, fill: 'currentColor' }), h('circle', { cx: 25.4, cy: 12.6, r: 1.9, fill: '#fff' })))), h('strong', {}, name), note);
let onlyNew = false, find = '';
function render() {
  const list = h('div'), fresh = last.results.filter(r => r.fresh).length;
  const draw = () => { const w = find.toLowerCase(), rows = last.results.filter(r => (!onlyNew || r.fresh) && (!w || (r.title + r.about).toLowerCase().includes(w))); fill(list, rows.length ? rows.slice(0, 150).map(r => h('div', { class: 'hit' }, h('span', { class: 'score', title: 'Score out of 100' }, r.score), h('div', { class: 'row', style: 'gap:8px' }, h('span', { class: 'label' }, `${r.sources.map(s => SOURCES[s]?.name || 'Web page').join(' + ')}${r.date ? ' · ' + r.date : ''}`), r.fresh && h('span', { class: 'tag good' }, 'New')), h('a', { href: r.url, target: '_blank', rel: 'noopener noreferrer' }, r.title), h('div', {}, h('p', { class: 'small muted' }, r.about.slice(0, 260)), h('p', { class: 'small', style: 'color:var(--accent)' }, r.why.join(', ')))))  : h('div', { class: 'empty' }, last.results.length ? 'Nothing matches this filter.' : 'Nothing scored high enough. Add phrases, or lower min_score under [limits].')); };
  fill($('#results'), h('div', { class: 'stack' }, h('div', { class: 'row between' }, h('p', { class: 'muted' }, `${last.results.length} results from ${last.seen} found${fresh ? `, ${fresh} new since your last run` : ''}.`), h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: () => download('argus-results.json', JSON.stringify(last, null, 2), 'application/json') }, 'Download JSON'), h('button', { class: 'btn sm', onclick: () => download('argus-results.csv', toCsv([['score', 'date', 'title', 'url', 'sources', 'why', 'new'], ...last.results.map(r => [r.score, r.date, r.title, r.url, r.sources.join(' '), r.why.join('; '), r.fresh ? 'yes' : 'no'])]), 'text/csv') }, 'Download CSV'))), h('div', { class: 'row' }, h('input', { type: 'search', placeholder: 'Filter results', 'aria-label': 'Filter results', value: find, style: 'max-width:300px', oninput: e => { find = e.target.value; draw(); } }), h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: onlyNew, onchange: e => { onlyNew = e.target.checked; draw(); } }), 'Only new')), list)); draw();
}

const verdict = u => { const c = checkUrl(u); return c.ok ? [h('span', { class: 'tag good' }, 'Allowed'), ' ', h('span', { class: 'mono small' }, c.url)] : [h('span', { class: 'tag bad' }, c.error), ' ', c.why]; };
const g = () => fill($('#gout'), h('p', {}, verdict($('#gurl').value))); $('#gurl').oninput = g; g();
fill($('#gtable'), ['https://example.org/', 'http://2130706433/', 'http://0177.0.0.1/', 'http://[::ffff:10.0.0.1]/', 'http://169.254.169.254/latest/meta-data/', 'http://127.0.0.1.nip.io/', 'file:///etc/passwd', 'http://printer/'].map(u => h('tr', {}, h('td', { class: 'mono small' }, u), h('td', {}, verdict(u)))));
fill($('#etable'), Object.entries(ERRORS).map(([k, v]) => h('tr', {}, h('td', { class: 'mono small' }, k), h('td', {}, v))));
fill($('#lanes'), h('div', { class: 'eyes' }, Object.values(SOURCES).map(x => eye(x.name, h('span', {}, 'at rest'))))); pills(); parse(); tabs($('.tabs'));
