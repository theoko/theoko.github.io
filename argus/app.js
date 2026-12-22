import { $, h, fill, tabs, download, toast } from '../assets/lib/dom.js';
import { toCsv } from '../assets/lib/csv.js';
import { parseToml } from './toml.js';
import { checkUrl } from './guard.js';
import { ERRORS, SOURCES, readManifest, run } from './engine.js';
import { PRESETS } from './presets.js';

const KEY = 'argus:v1', store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch { return false; } } };
let data = store.get(), last = null, busy = false; data.known ||= {};
const box = $('#manifest');
for (const [i, [n]] of PRESETS.entries()) $('#preset').append(h('option', { value: i }, n)); $('#preset').append(h('option', { value: 'mine', hidden: true }, 'My manifest'));
box.value = data.manifest || PRESETS[0][1]; if (data.manifest && !PRESETS.some(p => p[1] === data.manifest)) $('#preset').value = 'mine'; else $('#preset').value = Math.max(0, PRESETS.findIndex(p => p[1] === box.value));

function parse() {
  let m; try { m = parseToml(box.value); } catch (e) { fill($('#problems'), h('div', { class: 'note bad' }, e.message)); return null; }
  const r = readManifest(m); fill($('#problems'), !r.ok && h('div', { class: 'note bad' }, r.problems.map(p => h('div', {}, p)))); return r.ok ? r.manifest : null;
}
let t; box.addEventListener('input', () => { $('#preset').value = 'mine'; clearTimeout(t); t = setTimeout(() => { parse(); data.manifest = box.value; store.set(data); }, 350); });
$('#preset').onchange = e => { box.value = PRESETS[+e.target.value][1]; data.manifest = box.value; store.set(data); parse(); };
$('#save').onclick = () => download('manifest.toml', box.value, 'application/toml');

$('#go').onclick = async () => {
  if (busy) return; const m = parse(); if (!m) return; busy = true; $('#go').disabled = true;
  const cells = new Map(), names = [...m.sources.map(s => [s, SOURCES[s].name]), ...(m.pages.length ? [['web', 'Web pages']] : [])];
  fill($('#lanes'), h('div', { class: 'lanes' }, names.map(([id, n]) => { const c = h('span', { class: 'small muted' }, 'Searching…'); cells.set(id, c); return h('div', {}, h('strong', { style: 'font-weight:500' }, n), c); })));
  fill($('#results'), h('div', { class: 'panel row' }, h('span', { class: 'spin' }), 'Searching'));
  const known = new Set(data.known[m.name] || []);
  try { last = await run(m, { known, onLane: l => { const c = cells.get(l.id); c.textContent = l.found || !l.errors.length ? `${l.found} found${l.errors.length ? `, ${l.errors.join(', ')}` : ''}` : l.errors.join(', '); c.title = l.errors.map(e => ERRORS[e]).join('. '); if (l.errors.length) c.className = 'small warn'; } });
    const keys = [...new Set([...last.results.map(r => r.key), ...known])].slice(0, 3000); data.known = { ...data.known, [m.name]: keys }; const nm = Object.keys(data.known); if (nm.length > 20) delete data.known[nm[0]]; if (!store.set(data)) toast('This browser is not saving results, so the next run cannot show what is new.');
    render();
  } finally { busy = false; $('#go').disabled = false; }
};
let onlyNew = false, find = '';
function render() {
  const list = h('div', { class: 'panel' }), fresh = last.results.filter(r => r.fresh).length;
  const draw = () => { const w = find.toLowerCase(), rows = last.results.filter(r => (!onlyNew || r.fresh) && (!w || (r.title + r.about).toLowerCase().includes(w))); fill(list, rows.length ? rows.slice(0, 150).map(r => h('div', { class: 'hit' }, h('div', { class: 'row between' }, h('span', { class: 'label' }, `${r.sources.map(s => SOURCES[s]?.name || 'Web page').join(' + ')}${r.date ? ' · ' + r.date : ''}`), h('span', { class: 'row' }, r.fresh && h('span', { class: 'tag good' }, 'New'), h('span', { class: 'mono small', title: 'Score out of 100' }, r.score))), h('a', { href: r.url, target: '_blank', rel: 'noopener noreferrer' }, r.title), h('p', { class: 'small muted' }, r.about.slice(0, 260)), h('p', { class: 'small' }, r.why.join(', ')))) : h('div', { class: 'empty' }, last.results.length ? 'Nothing matches this filter.' : 'Nothing scored high enough. Add phrases, or lower min_score under [limits].')); };
  fill($('#results'), h('div', { class: 'stack' }, h('div', { class: 'row between' }, h('p', { class: 'muted' }, `${last.results.length} results from ${last.seen} found${fresh ? `, ${fresh} new since your last run` : ''}.`), h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: () => download('argus-results.json', JSON.stringify(last, null, 2), 'application/json') }, 'Download JSON'), h('button', { class: 'btn sm', onclick: () => download('argus-results.csv', toCsv([['score', 'date', 'title', 'url', 'sources', 'why', 'new'], ...last.results.map(r => [r.score, r.date, r.title, r.url, r.sources.join(' '), r.why.join('; '), r.fresh ? 'yes' : 'no'])]), 'text/csv') }, 'Download CSV'))), h('div', { class: 'row' }, h('input', { type: 'search', placeholder: 'Filter results', 'aria-label': 'Filter results', value: find, style: 'max-width:300px', oninput: e => { find = e.target.value; draw(); } }), h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: onlyNew, onchange: e => { onlyNew = e.target.checked; draw(); } }), 'Only new')), list)); draw();
}

const verdict = u => { const c = checkUrl(u); return c.ok ? [h('span', { class: 'tag good' }, 'Allowed'), ' ', h('span', { class: 'mono small' }, c.url)] : [h('span', { class: 'tag bad' }, c.error), ' ', c.why]; };
const g = () => fill($('#gout'), h('p', {}, verdict($('#gurl').value))); $('#gurl').oninput = g; g();
fill($('#gtable'), ['https://example.org/', 'http://2130706433/', 'http://0177.0.0.1/', 'http://[::ffff:10.0.0.1]/', 'http://169.254.169.254/latest/meta-data/', 'http://127.0.0.1.nip.io/', 'file:///etc/passwd', 'http://printer/'].map(u => h('tr', {}, h('td', { class: 'mono small' }, u), h('td', {}, verdict(u)))));
fill($('#etable'), Object.entries(ERRORS).map(([k, v]) => h('tr', {}, h('td', { class: 'mono small' }, k), h('td', {}, v))));
parse(); tabs($('.tabs'));
