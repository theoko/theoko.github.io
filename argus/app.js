import { $, h, fill, tabs, download, toast } from '../assets/lib/dom.js';
import { toCsv } from '../assets/lib/csv.js';
import { checkUrl } from './guard.js';
import { ERRORS, SOURCES, run } from './engine.js';
import { AGES, fromForm, read, readingList, save, saved, toToml } from './manifest.js';
import { PRESETS } from './presets.js';

const KEY = 'argus:v1', store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch { return false; } } };
let data = store.get(), last = null, lastOf = null, busy = false; data.known ||= {}; data.saved = saved(data.saved);
const box = $('#manifest'), seen = new Map(), mine = () => Object.entries(data.saved);
box.value = data.manifest || PRESETS[0][1];
/** Examples and saved subjects as pills. A text that is neither is the visitor's draft. */
function pills() {
  const now = box.value, known = !now || [...mine(), ...PRESETS].some(p => p[1] === now), go = text => { if (!known) data.mine = box.value; box.value = text; keep(true); };
  const pill = ([n, text], own) => h('button', { class: 'pill-b', type: 'button', 'aria-pressed': text === now, onclick: () => go(text) }, n, own && seen.get(n)?.fresh > 0 && h('i', {}, `${seen.get(n).fresh} new`));
  fill($('#presets'), h('button', { class: 'pill-b', type: 'button', 'aria-pressed': !now, onclick: blank }, '+ New'), mine().map(p => pill(p, true)), PRESETS.filter(p => !mine().some(([, x]) => x === p[1])).map(p => pill(p)), (!known || (data.mine && ![...mine(), ...PRESETS].some(p => p[1] === data.mine))) && h('button', { class: 'pill-b', type: 'button', 'aria-pressed': !known, onclick: () => { if (known) go(data.mine); } }, 'My draft'));
  fill($('#saved'), mine().length > 0 && h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', disabled: busy, onclick: all }, mine().length > 1 ? `Search all ${mine().length} saved subjects` : 'Search the saved subject'), mine().some(p => p[1] === now) && h('button', { class: 'btn sm', type: 'button', onclick: () => { const n = mine().find(p => p[1] === now)[0]; delete data.saved[n]; delete data.known[n]; seen.delete(n); keep(); toast(`“${n}” is no longer saved.`); } }, 'Forget this one')));
}
function keep(show) {
  data.manifest = box.value; store.set(data); pills(); const m = parse(); form(m); if (!show) return; const r = m && seen.get(m.name);
  if (r) { last = r.last; lastOf = m; render(); } else { last = null; fill($('#results'), h('div', { class: 'empty' }, 'Press “Open the eyes” to search. Results stay in this browser.')); rest(); }
}
function parse() { const r = read(box.value); fill($('#problems'), !r.ok && h('div', { class: 'note bad' }, r.problems.map(p => h('div', {}, p)))); return r.ok ? r.manifest : null; }
let t; box.addEventListener('input', () => { clearTimeout(t); t = setTimeout(keep, 350); });
$('#save').onclick = () => download('manifest.toml', box.value, 'application/toml');

// The form writes the manifest and the manifest fills the form. The field that has the cursor is left alone.
const F = { phrases: $('#fPhrases'), prefer: $('#fPrefer'), exclude: $('#fExclude') }, days = $('#fDays'); let base = null;
function form(m) {
  $('#form').classList.toggle('off', !m); if (!m) return; base = m; for (const [k, i] of Object.entries(F)) if (i !== document.activeElement || !m.phrases.length) i.value = m[k].join(', ');
  const ages = AGES.some(a => a[0] === m.days) ? AGES : [...AGES, [m.days, `Last ${m.days} days`]].sort((a, b) => a[0] - b[0]); fill(days, ages.map(([d, n]) => h('option', { value: d }, n))); days.value = m.days;
  fill($('#fSources'), Object.entries(SOURCES).map(([id, s]) => h('button', { class: 'pill-b', type: 'button', 'aria-pressed': m.sources.includes(id), onclick: e => { e.currentTarget.setAttribute('aria-pressed', e.currentTarget.getAttribute('aria-pressed') !== 'true'); write(); } }, s.name)));
}
/** Returns false, and says what is missing, while the form cannot make a manifest. */
function write() {
  const on = [...$('#fSources').children], next = fromForm(base, { phrases: F.phrases.value, prefer: F.prefer.value, exclude: F.exclude.value, days: days.value, sources: Object.keys(SOURCES).filter((_, i) => on[i].getAttribute('aria-pressed') === 'true') }), missing = !next.phrases.length ? 'Write what to look for.' : !next.sources.length ? 'Choose at least one source.' : '';
  if (missing) { fill($('#problems'), h('div', { class: 'note' }, missing)); return false; } box.value = toToml(next); keep(); return true;
}
function blank() { if (![...mine(), ...PRESETS].some(p => p[1] === box.value) && box.value) data.mine = box.value; box.value = ''; last = null; pills(); fill($('#problems')); fill($('#results'), h('div', { class: 'empty' }, 'Write what to look for, then press “Open the eyes”.')); rest(); form({ name: 'Untitled', language: 'en', phrases: [], prefer: [], require: [], exclude: [], sources: Object.keys(SOURCES), pages: [], perSource: 25, days: 365, minScore: 1 }); F.phrases.focus(); }
for (const i of Object.values(F)) i.addEventListener('input', () => { clearTimeout(t); t = setTimeout(write, 350); }); days.onchange = write;

/** Searches one subject and remembers what it found. */
async function look(m, onLane) {
  const known = new Set(data.known[m.name] || []), r = await run(m, { known, onLane });
  data.known = { ...data.known, [m.name]: [...new Set([...r.results.map(x => x.key), ...known])].slice(0, 3000) }; const names = Object.keys(data.known); if (names.length > 20) delete data.known[names.find(n => !data.saved[n]) ?? names[0]];
  seen.set(m.name, { last: r, fresh: r.results.filter(x => x.fresh).length }); return r;
}
const kept = () => { if (!store.set(data)) toast('This browser is not saving results, so the next run cannot show what is new.'); };
$('#form').onsubmit = async e => {
  e.preventDefault(); clearTimeout(t); if (busy) return; if ((!box.value || Object.values(F).includes(document.activeElement)) && !write()) return void F.phrases.focus(); const m = parse(); if (!m) return; busy = true; $('#go').disabled = true;
  const cells = new Map(), names = [...m.sources.map(s => [s, SOURCES[s].name]), ...(m.pages.length ? [['web', 'Web pages']] : [])];
  fill($('#lanes'), h('div', { class: 'eyes' }, names.map(([id, n]) => { const note = h('span', {}, 'looking'), c = eye(n, note, 'look'); cells.set(id, [c, note]); return c; })));
  fill($('#results'), h('div', { class: 'panel row' }, h('span', { class: 'spin' }), 'Searching')); below();
  if (!PRESETS.some(p => p[1] === box.value)) { data.saved = save(data.saved, m.name, box.value); if (data.mine === box.value) delete data.mine; }
  try { last = await look(m, l => { const [c, note] = cells.get(l.id); note.textContent = l.found || !l.errors.length ? `${l.found} found${l.errors.length ? `, ${l.errors.join(', ')}` : ''}` : l.errors.join(', '); c.title = l.errors.map(e => ERRORS[e]).join('. '); c.className = `eye ${l.errors.length && !l.found ? 'err' : 'found'}`; }); lastOf = m; kept(); render(); }
  finally { busy = false; $('#go').disabled = false; pills(); }
};
/** Every saved subject, one after the other, so that no source gets many requests at once. */
async function all() {
  if (busy) return; busy = true; $('#go').disabled = true; pills(); below(); const rows = [];
  try { for (const [n, text] of mine()) { const r = read(text); fill($('#results'), h('div', { class: 'panel row' }, h('span', { class: 'spin' }), `Searching for ${n}`)); if (r.ok) rows.push([n, text, await look(r.manifest)]); } kept(); } finally { busy = false; $('#go').disabled = false; pills(); }
  const total = rows.reduce((s, [n]) => s + seen.get(n).fresh, 0); rest();
  fill($('#results'), h('div', { class: 'stack' }, h('p', { class: 'muted' }, total ? `${total} new ${total === 1 ? 'result' : 'results'} since your last run.` : 'Nothing new since your last run.'), rows.map(([n, text, r]) => { const fresh = r.results.filter(x => x.fresh); return h('div', { class: 'panel stack' }, h('div', { class: 'row between' }, h('h3', {}, n), h('button', { class: 'btn sm', type: 'button', onclick: () => { box.value = text; keep(true); } }, `Open all ${r.results.length}`)), fresh.length ? h('ul', { class: 'news' }, fresh.slice(0, 5).map(x => h('li', {}, h('a', { href: x.url, target: '_blank', rel: 'noopener noreferrer' }, x.title), h('span', { class: 'small muted' }, ` ${SOURCES[x.sources[0]]?.name || 'Web page'}`)))) : h('p', { class: 'small muted' }, 'Nothing new.')); })));
}
/** On a phone the results are under the form. */
const below = () => { if (matchMedia('(max-width:900px)').matches) $('#lanes').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
const rest = () => fill($('#lanes'), h('div', { class: 'eyes' }, Object.values(SOURCES).map(x => eye(x.name, h('span', {}, 'at rest')))));
async function forClaude() { const only = last.results.filter(r => !onlyNew || r.fresh), text = readingList(last, lastOf, { only }); try { await navigator.clipboard.writeText(text); toast('The reading list is copied. Paste it into Claude.'); } catch { download('argus-reading-list.md', text, 'text/markdown'); } }
/** One eye per source: closed at rest, open while it looks, gold when it found something. */
const eye = (name, note, state = '') => h('div', { class: `eye ${state}` }, h('svg', { viewBox: '0 0 46 30', 'aria-hidden': 'true' }, h('path', { class: 'shut', d: 'M3 13Q23 27 43 13M9 18l-3 5M17 21l-1.5 5.5M29 21l1.5 5.5M37 18l3 5', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round' }), h('g', { class: 'lid' }, h('path', { d: 'M2 15Q23-9 44 15 23 39 2 15Z', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }), h('g', { class: 'iris' }, h('circle', { cx: 23, cy: 15, r: 7, fill: 'currentColor' }), h('circle', { cx: 25.4, cy: 12.6, r: 1.9, fill: '#fff' })))), h('strong', {}, name), note);
let onlyNew = false, find = '';
function render() {
  const list = h('div'), fresh = last.results.filter(r => r.fresh).length;
  const draw = () => { const w = find.toLowerCase(), rows = last.results.filter(r => (!onlyNew || r.fresh) && (!w || (r.title + r.about).toLowerCase().includes(w))); fill(list, rows.length ? rows.slice(0, 150).map(r => h('div', { class: 'hit' }, h('span', { class: 'score', title: 'Score out of 100' }, r.score), h('div', { class: 'row', style: 'gap:8px' }, h('span', { class: 'label' }, `${r.sources.map(s => SOURCES[s]?.name || 'Web page').join(' + ')}${r.date ? ' · ' + r.date : ''}`), r.fresh && h('span', { class: 'tag good' }, 'New')), h('a', { href: r.url, target: '_blank', rel: 'noopener noreferrer' }, r.title), h('div', {}, h('p', { class: 'small muted' }, r.about.slice(0, 260)), h('p', { class: 'small', style: 'color:var(--accent)' }, r.why.join(', ')))))  : h('div', { class: 'empty' }, last.results.length ? 'Nothing matches this filter.' : 'Nothing scored high enough. Add phrases, or lower min_score under [limits].')); };
  fill($('#results'), h('div', { class: 'stack' }, h('div', { class: 'row between' }, h('p', { class: 'muted' }, `${last.results.length} results from ${last.seen} found${fresh ? `, ${fresh} new since your last run` : ''}.`), h('div', { class: 'row' }, last.results.length > 0 && h('button', { class: 'btn sm', onclick: forClaude, title: 'A reading list of the best results, with a question for Claude' }, 'Copy for Claude'), h('button', { class: 'btn sm', onclick: () => download('argus-results.json', JSON.stringify(last, null, 2), 'application/json') }, 'JSON'), h('button', { class: 'btn sm', onclick: () => download('argus-results.csv', toCsv([['score', 'date', 'title', 'url', 'sources', 'why', 'new'], ...last.results.map(r => [r.score, r.date, r.title, r.url, r.sources.join(' '), r.why.join('; '), r.fresh ? 'yes' : 'no'])]), 'text/csv') }, 'CSV'))), h('div', { class: 'row' }, h('input', { type: 'search', placeholder: 'Filter results', 'aria-label': 'Filter results', value: find, style: 'max-width:300px', oninput: e => { find = e.target.value; draw(); } }), h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: onlyNew, onchange: e => { onlyNew = e.target.checked; draw(); } }), 'Only new')), list)); draw();
}

const verdict = u => { const c = checkUrl(u); return c.ok ? [h('span', { class: 'tag good' }, 'Allowed'), ' ', h('span', { class: 'mono small' }, c.url)] : [h('span', { class: 'tag bad' }, c.error), ' ', c.why]; };
const g = () => fill($('#gout'), h('p', {}, verdict($('#gurl').value))); $('#gurl').oninput = g; g();
fill($('#gtable'), ['https://example.org/', 'http://2130706433/', 'http://0177.0.0.1/', 'http://[::ffff:10.0.0.1]/', 'http://169.254.169.254/latest/meta-data/', 'http://127.0.0.1.nip.io/', 'file:///etc/passwd', 'http://printer/'].map(u => h('tr', {}, h('td', { class: 'mono small' }, u), h('td', {}, verdict(u)))));
fill($('#etable'), Object.entries(ERRORS).map(([k, v]) => h('tr', {}, h('td', { class: 'mono small' }, k), h('td', {}, v))));
rest(); keep(); tabs($('.tabs'));
