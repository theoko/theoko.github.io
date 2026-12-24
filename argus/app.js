import { $, h, fill, tabs, download, toast } from '../assets/lib/dom.js';
import { TONE, warning } from './notes.js';
import { toCsv } from '../assets/lib/csv.js'; import { has } from '../assets/lib/alike.js';
import { checkUrl } from './guard.js';
import { ERRORS, SOURCES, keyOf, run, score, shorten } from './engine.js';
import { groups } from './groups.js';
import { ADVICE, again, hints, mark, tally, view, worth } from './learn.js';
import { AGES, fromForm, read, readingList, save, saved, toToml } from './manifest.js'; import { heard, understood } from './sentence.js'; import { nearby } from './nearby.js';
import { PRESETS } from './presets.js';
import { trendBox } from './trend-box.js';
import { rootsBox } from './roots-box.js';
import { deepBox } from './deep-box.js';
import { turn } from './deep.js';
import { whoBox } from './who-box.js';
import { takenBox } from './taken-box.js';
import { missedBox } from './missed-box.js';
import { mend } from './missed.js';
import { joined as rejoined, moved } from './address.js';
import { ago, dated, deaf, forget, recall, remember, stale } from './past.js';

const KEY = 'argus:v1', store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch { return false; } } };
let data = store.get(), last = null, lastOf = null, busy = false, doing = null; data.known ||= {}; data.saved = saved(data.saved);
// By subject: what the visitor kept or left out, what each source brought, and when it last ran.
for (const k of ['marks', 'ledger', 'ran']) if (!data[k] || typeof data[k] !== 'object' || Array.isArray(data[k])) data[k] = {};
if (data.keys !== 2) Object.assign(data, moved(data), { keys: 2 });
const marksOf = n => data.marks[n] || {}, keptIn = n => Object.values(marksOf(n)).filter(x => x.v === 'keep').length, results = n => `${n} ${n === 1 ? 'result' : 'results'}`;
const box = $('#manifest'), seen = new Map(), mine = () => Object.entries(data.saved);
box.value = data.manifest || PRESETS[0][1];
/** Examples and saved subjects as pills. A text that is neither is the visitor's draft. */
function pills() {
  const now = box.value, known = !now || [...mine(), ...PRESETS].some(p => p[1] === now), go = text => { if (!known) data.mine = box.value; box.value = text; keep(true); };
  const pill = ([n, text], own) => h('button', { class: 'pill-b', type: 'button', 'aria-pressed': text === now, onclick: () => go(text) }, n, own && seen.get(n)?.fresh > 0 && !seen.get(n).read && h('i', {}, `${seen.get(n).fresh} new`));
  fill($('#presets'), h('button', { class: 'pill-b', type: 'button', 'aria-pressed': !now, onclick: blank }, '+ New'), mine().map(p => pill(p, true)), PRESETS.filter(p => !mine().some(([, x]) => x === p[1])).map(p => pill(p)), (!known || (data.mine && ![...mine(), ...PRESETS].some(p => p[1] === data.mine))) && h('button', { class: 'pill-b', type: 'button', 'aria-pressed': !known, onclick: () => { if (known) go(data.mine); } }, 'My draft'));
  fill($('#saved'), mine().length > 0 && h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', disabled: busy, onclick: all }, mine().length > 1 ? `Search all ${mine().length} saved subjects` : 'Search the saved subject'), mine().some(p => p[1] === now) && h('button', { class: 'btn sm', type: 'button', onclick: () => { const n = mine().find(p => p[1] === now)[0]; for (const k of ['saved', 'known', 'marks', 'ledger', 'ran']) delete data[k][n]; seen.delete(n); forget(n); keep(true); toast(`“${n}” is no longer saved.`); } }, (k => k ? `Forget this one and the ${results(k)} you kept` : 'Forget this one')(keptIn(mine().find(p => p[1] === now)[0])))));
}
function keep(open) {
  data.manifest = box.value; store.set(data); const m = parse(); if (open) { show = 'all'; most = 100; asking = null; lay(m); } pills(); form(m); if (open) wake(m);
}
/** On a phone the form is over the results, so it folds to one line once there is something to read. */
const left = $('#form').parentElement;
function fold(on) { left.classList.toggle('folded', on); $('#fold').setAttribute('aria-expanded', !on); }
/** Puts on the screen what is known about a subject: its last run, or only what was kept, or nothing yet. */
function lay(m) {
  fold(Boolean(m && (seen.has(m.name) || keptIn(m.name) || !data.asleep)));
  const r = m && seen.get(m.name); if (doing && doing.name === m?.name) fill($('#lanes'), doing.eyes); else if (r) looked(r.last); else rest();
  if (r) { r.read = true; last = r.text === box.value ? r.last : { ...r.last, results: again(r.last.results, m) }; lastOf = r.also ? { ...m, also: r.also } : m; render(); }
  else if (m && keptIn(m.name)) { last = { name: m.name, at: data.ran[m.name], lanes: [], results: [], seen: 0 }; lastOf = m; show = 'kept'; render(); }
  else { last = null; fill($('#results'), doing ? h('div', { class: 'panel row' }, h('span', { class: 'spin' }), doing.name === m?.name ? 'Searching' : `Still searching for ${doing.name}`) : h('div', { class: 'empty' }, 'Press “Open the eyes” to search. Results stay in this browser.')); }
}
/** Opening a subject searches it when nothing is there from the last half day. A draft waits for the button. */
function wake(m) { if (!m || busy || data.asleep || navigator.onLine === false || ![...mine(), ...PRESETS].some(p => p[1] === box.value)) return; const r = seen.get(m.name); if (!r || stale(r.last.at)) search(m, true); }
let took = null;   // what was made of a sentence, and for which phrases
function parse() { const r = read(box.value); fill($('#problems'), !r.ok ? h('div', { class: 'note bad' }, r.problems.map(p => h('div', {}, p))) : took?.of === r.manifest.phrases.join('|') && h('div', { class: 'note' }, took.text, took.near && [took.text && ' ', 'Argus reads what people write and has no map. ', h('a', { href: took.near.href }, took.near.name), ` ${took.near.what}.`])); return r.ok ? r.manifest : null; }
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
function write(over = {}) {
  const on = [...$('#fSources').children], next = fromForm(base, { phrases: F.phrases.value, prefer: F.prefer.value, exclude: F.exclude.value, days: over.days || days.value, sources: over.sources || Object.keys(SOURCES).filter((_, i) => on[i].getAttribute('aria-pressed') === 'true') }), missing = !next.phrases.length ? 'Write what to look for.' : !next.sources.length ? 'Choose at least one source.' : '';
  if (missing) { fill($('#problems'), h('div', { class: 'note' }, missing)); return false; } box.value = toToml(next); keep(); return true;
}
function blank() { fold(false); if (![...mine(), ...PRESETS].some(p => p[1] === box.value) && box.value) data.mine = box.value; box.value = ''; last = null; pills(); fill($('#problems')); fill($('#results'), h('div', { class: 'empty' }, 'Write what to look for, then press “Open the eyes”.')); rest(); form({ name: 'Untitled', language: 'en', phrases: [], prefer: [], require: [], exclude: [], sources: Object.keys(SOURCES), pages: [], perSource: 25, days: 365, minScore: 1 }); F.phrases.focus(); }
for (const i of Object.values(F)) i.addEventListener('input', () => { clearTimeout(t); t = setTimeout(write, 350); }); days.onchange = () => write();
/** A whole sentence in the box becomes the subject it is about, before anything is asked. */
F.phrases.addEventListener('change', () => { const near = nearby(F.phrases.value), said = understood(near ? near.phrase : F.phrases.value), got = said || (near && { phrases: [near.phrase], prefer: [], days: null, sources: null }); if (!got) return; clearTimeout(t); F.phrases.value = got.phrases.join(', '); if (got.prefer.length && !F.prefer.value.trim()) F.prefer.value = got.prefer.join(', '); took = { of: got.phrases.join('|'), text: heard(got), near }; write(got); });

/** Searches one subject and remembers what it found. */
async function look(m, text, onLane) {
  const known = new Set(data.known[m.name] || []), before = seen.get(m.name), r = dated(await run(m, { known, onLane }), before?.last);
  if (deaf(r)) return r;
  data.known = { ...data.known, [m.name]: [...new Set([...r.results.map(x => x.key), ...known])].slice(0, 3000) }; const names = Object.keys(data.known); if (names.length > 20) { const n = names.find(n => !data.saved[n]) ?? names[0]; delete data.known[n]; delete data.ledger[n]; }
  data.ledger = { ...data.ledger, [m.name]: tally(data.ledger[m.name], r) }; data.ran = { ...data.ran, [m.name]: r.at };
  seen.set(m.name, { text, last: r, fresh: r.results.filter(x => x.fresh).length }); stay(m.name); return r;
}
const stay = n => { const { text, last, fresh, also, read } = seen.get(n); remember(n, { text, last, fresh, also, read }); };
const kept = () => { if (!store.set(data)) toast('This browser is not saving results, so the next run cannot show what is new.'); };
$('#form').onsubmit = async e => {
  e.preventDefault(); clearTimeout(t); if (busy) return; if ((!box.value || Object.values(F).includes(document.activeElement)) && !write()) return void F.phrases.focus(); const m = parse(); if (m) await search(m);
};
/** Searches a subject. `own` says that Argus started by itself: then an earlier run stays on the screen until the new one is in. */
async function search(m, own = false) {
  busy = true; $('#go').disabled = true; const text = box.value, before = seen.get(m.name), here = () => read(box.value).manifest?.name === m.name;
  const cells = new Map(), names = [...m.sources.map(s => [s, SOURCES[s].name]), ...(m.pages.length ? [['web', 'Web pages']] : [])];
  fold(true); doing = { name: m.name, eyes: h('div', { class: 'eyes' }, names.map(([id, n]) => { const note = h('span', {}, 'looking'), c = eye(n, note, 'look'); cells.set(id, [c, note]); return c; })) }; fill($('#lanes'), doing.eyes);
  if (!own || !last) fill($('#results'), h('div', { class: 'panel row' }, h('span', { class: 'spin' }), 'Searching')); if (!own) below();
  if (!PRESETS.some(p => p[1] === box.value)) { data.saved = save(data.saved, m.name, box.value); if (data.mine === box.value) delete data.mine; }
  let r; try { r = await look(m, text, l => { const [c, note] = cells.get(l.id); note.textContent = saw(l); c.title = l.errors.map(e => ERRORS[e]).join('. '); c.className = `eye ${saws(l)}`; }); kept(); }
  finally { busy = false; doing = null; $('#go').disabled = false; pills(); }
  if (!here()) { const other = parse(); if (other && !last) lay(other); return wake(other); }
  const put = () => { show = show === 'fresh' ? show : 'all'; most = 100; lastOf = m; if (deaf(r) && before) { last = before.last; toast(`No source answered. These are the results from ${ago(last.at)}.`); } else { last = r; if (seen.has(m.name)) { seen.get(m.name).read = true; stay(m.name); } } render(); pills(); };
  // Someone who is already reading the earlier results is asked first, so that the list does not change under their eyes.
  const reading = own && before && !deaf(r) && ($('#results').contains(document.activeElement) || $('#results').getBoundingClientRect().top < 0), fresh = r.results.filter(x => x.fresh).length;
  if (reading) $('#results').prepend(h('div', { class: 'note row between arrived', role: 'status' }, fresh ? `Argus searched again and found ${fresh} new ${fresh === 1 ? 'result' : 'results'}.` : 'Argus searched again and found nothing new.', h('button', { class: 'btn sm', type: 'button', onclick: () => { put(); $('#results').scrollIntoView({ block: 'start' }); } }, 'Show the new list'))); else put();
}
/** Every saved subject, one after the other, so that no source gets many requests at once. */
async function all() {
  if (busy) return; busy = true; $('#go').disabled = true; pills(); below(); const rows = [];
  try { for (const [n, text] of mine()) { const r = read(text); const say = text => fill($('#results'), h('div', { class: 'panel row' }, h('span', { class: 'spin' }), text)); for (let ms; r.ok && (ms = turn(r.manifest)) > 0;) { say(`Next is ${n}. GitHub takes ten searches a minute, so it waits ${Math.ceil(ms / 1000)} seconds.`); await new Promise(ok => setTimeout(ok, Math.min(ms, 1000))); }
    say(`Searching for ${n}`); if (r.ok) rows.push([n, text, await look(r.manifest, text)]); } kept(); } finally { busy = false; $('#go').disabled = false; pills(); }
  const total = rows.reduce((s, [, , r]) => s + r.results.filter(x => x.fresh).length, 0); last = null; rest();
  fill($('#results'), h('div', { class: 'stack' }, h('p', { class: 'muted' }, total ? `${total} new ${total === 1 ? 'result' : 'results'} since your last run.` : 'Nothing new since your last run.'), rows.map(([n, text, r]) => { const fresh = r.results.filter(x => x.fresh); return h('div', { class: 'panel stack' }, h('div', { class: 'row between' }, h('h3', {}, n), h('button', { class: 'btn sm', type: 'button', onclick: () => { box.value = text; keep(true); } }, `Open all ${r.results.length}`)), fresh.length ? h('ul', { class: 'news' }, fresh.slice(0, 5).map(x => h('li', {}, h('a', { href: x.url, target: '_blank', rel: 'noopener noreferrer' }, x.title), h('span', { class: 'small muted' }, ` ${SOURCES[x.sources[0]]?.name || 'Web page'}`)))) : h('p', { class: 'small muted' }, 'Nothing new.')); })));
}
/** On a phone the results are under the form. */
const below = () => { if (matchMedia('(max-width:900px)').matches) $('#lanes').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
const rest = () => fill($('#lanes'), h('div', { class: 'eyes' }, Object.values(SOURCES).map(x => eye(x.name, h('span', {}, 'at rest')))));
const words = errors => errors.map(e => (ERRORS[e] || e).toLowerCase()).join(', ');
const saw = l => (l.found || !l.errors.length ? `${l.found} found${l.errors.length ? `, ${words(l.errors)}` : ''}` : words(l.errors)), saws = l => (l.errors.length && !l.found ? 'err' : 'found');
/** The eyes as they were at the end of a run. */
const looked = run => fill($('#lanes'), h('div', { class: 'eyes' }, run.lanes.map(l => { const c = eye(l.name, h('span', {}, saw(l)), saws(l)); c.title = l.errors.map(e => ERRORS[e]).join('. '); return c; })));
async function forClaude() { const only = lined(), text = readingList(last, lastOf, { only }); try { await navigator.clipboard.writeText(text); toast('The reading list is copied. Paste it into Claude.'); } catch { download('argus-reading-list.md', text, 'text/markdown'); } }
/** One eye per source: closed at rest, open while it looks, gold when it found something. */
const eye = (name, note, state = '') => h('div', { class: `eye ${state}` }, h('svg', { viewBox: '0 0 46 30', 'aria-hidden': 'true' }, h('path', { class: 'shut', d: 'M3 13Q23 27 43 13M9 18l-3 5M17 21l-1.5 5.5M29 21l1.5 5.5M37 18l3 5', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round' }), h('g', { class: 'lid' }, h('path', { d: 'M2 15Q23-9 44 15 23 39 2 15Z', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }), h('g', { class: 'iris' }, h('circle', { cx: 23, cy: 15, r: 7, fill: 'currentColor' }), h('circle', { cx: 25.4, cy: 12.6, r: 1.9, fill: '#fff' })))), h('strong', {}, name), note);
let show = 'all', find = '', most = 100, asking = null;
const VIEWS = [['all', 'All'], ['fresh', 'New'], ['kept', 'Kept'], ['out', 'Left out']], NONE = { all: 'Nothing scored high enough. Add phrases, or lower min_score under [limits].', fresh: 'Nothing new since your last run.', kept: 'You have not kept anything yet.', out: 'You have not left anything out.' };
/** The rows on the screen: the chosen view, through the filter. */
function shown() { const w = find.trim(), rows = view(last.results, marksOf(last.name))[show]; return w ? rows.filter(r => has([r.title, r.about, ...(r.notes || []).map(n => n.text)].join(' '), w)) : rows; }
/** The rows on the screen, each group in the place of its best result, or every result by itself. */
const joined = () => (data.apart ? shown().map(r => ({ head: r, more: [] })) : groups(shown(), lastOf));
const lined = () => joined().flatMap(g => [g.head, ...g.more.map(x => ({ ...x.r, with: g.head.url }))]);
const unfolded = new Set(), nameOf = s => SOURCES[s]?.name || 'Web page', where = r => `${r.sources.map(nameOf).join(' + ')}${r.date ? ' · ' + r.date : ''}`, listed = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0]);
function render() {
  const list = h('div'), caution = h('div'), brings = h('div', { class: 'panel source' }), asks = h('div', { class: 'asks' }), seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Show' }), side = h('div', { class: 'stack' }), tie = h('label', { class: 'check small' }), ran = last.lanes.length > 0;
  const choose = (r, v, at) => {
    data.marks = { ...data.marks, [last.name]: mark(marksOf(last.name), r, v) }; if (!Object.keys(data.marks[last.name]).length) delete data.marks[last.name]; if (!store.set(data)) toast('This browser is not saving, so this choice is lost when you leave.'); draw(); learned(); pills();
    const rows = [...list.children], row = [...list.querySelectorAll('[data-key]')].find(x => x.dataset.key === r.key) || rows[Math.min(at, rows.length - 1)]; (row?.querySelector(`[data-v=${v}]`) || seg.querySelector('[aria-pressed=true]')).focus({ preventScroll: true });
  };
  const button = (r, v, name, at) => h('button', { type: 'button', 'data-v': v, 'aria-pressed': marksOf(last.name)[r.key]?.v === v, onclick: () => choose(r, v, at) }, name);
  const marks = (r, at) => h('div', { class: 'marks', role: 'group', 'aria-label': r.title }, button(r, 'keep', 'Keep', at), button(r, 'drop', 'Leave out', at)), link = r => h('a', { href: r.url, target: '_blank', rel: 'noopener noreferrer' }, r.title), known = r => r.notes?.length > 0 && h('p', { class: 'notes' }, r.notes.map(n => { const c = n.url && checkUrl(n.url), tag = `tag ${TONE[n.k] || ''}`; return c?.ok ? h('a', { class: tag, href: c.url, target: '_blank', rel: 'noopener noreferrer' }, n.text) : h('span', { class: tag }, n.text); }));
  const open = g => [g.head, ...g.more.map(x => x.r)].filter(r => !marksOf(last.name)[r.key]), none = (g, at) => { const l = open(g); for (const r of l.slice(1)) data.marks = { ...data.marks, [last.name]: mark(marksOf(last.name), r, 'drop') }; choose(l[0], 'drop', at); toast(`${results(l.length)} left out. You find them under “Left out”.`); };
  /** The other results about the same thing, folded under the best one. */
  const also = (g, at) => g.more.length > 0 && h('details', { class: 'also', open: unfolded.has(g.head.key), ontoggle: e => unfolded[e.currentTarget.open ? 'add' : 'delete'](g.head.key) }, h('summary', {}, `${g.more.length} more about this, from ${listed([...new Set(g.more.flatMap(x => x.r.sources.map(nameOf)))])}`),
    g.more.map(({ r, why }) => h('div', { class: 'one', 'data-key': r.key }, h('div', { class: 'row between' }, h('span', { class: 'label' }, where(r)), marks(r, at)), link(r), known(r), h('p', { class: 'small muted' }, `Score ${r.score}. ${why[0].toUpperCase()}${why.slice(1)}.`))), show !== 'out' && open(g).length > 1 && h('button', { class: 'btn sm', type: 'button', onclick: () => none(g, at) }, `Leave out ${open(g).length > g.more.length ? 'all' : 'the other'} ${open(g).length}`));
  const draw = () => {
    const v = view(last.results, marksOf(last.name)), rows = shown(), count = Object.fromEntries(Object.entries(v).map(([k, l]) => [k, l.length]));
    fill(seg, VIEWS.filter(([k]) => ran || k === 'kept' || k === 'out').map(([k, n]) => h('button', { type: 'button', 'aria-pressed': k === show, onclick: () => { show = k; draw(); seg.querySelector('[aria-pressed=true]').focus(); } }, n, h('b', {}, count[k]))));
    const all = joined(), under = rows.length - all.length; fill(tie, h('input', { type: 'checkbox', checked: !data.apart, onchange: e => { data.apart = !e.target.checked; store.set(data); draw(); } }), `Put results about the same thing together${under ? ` (${under})` : ''}`); tie.hidden = rows.length < 2;
    const rest = all.length - most, alarm = warning(rows); fill(caution, alarm && h('div', { class: 'note warn' }, alarm)); fill(list, rows.length ? all.slice(0, most).map((g, i) => { const r = g.head; return h('div', { class: 'hit', 'data-key': r.key }, h('span', { class: 'score', title: 'Score out of 100' }, r.score || '–'), h('div', { class: 'row between' }, h('div', { class: 'row', style: 'gap:8px' }, h('span', { class: 'label' }, where(r)), r.fresh ? h('span', { class: 'tag good' }, 'New') : r.first && h('span', { class: 'small muted' }, `first seen on ${r.first}`)), marks(r, i)), link(r), h('div', {}, known(r), h('p', { class: 'small muted' }, shorten(r.about, 260)), h('p', { class: 'small', style: 'color:var(--accent)' }, r.why.join(', '))), also(g, i)); }).concat(rest > 0 ? h('button', { class: 'btn', type: 'button', style: 'margin-top:14px', onclick: () => { const at = most; most += 100; draw(); list.children[at]?.querySelector('a')?.focus(); } }, `Show ${Math.min(100, rest)} more of ${rest}`) : []) : h('div', { class: 'empty' }, v[show].length ? 'Nothing matches this filter.' : show === 'all' && last.results.length ? 'You left out everything this run found.' : ran && deaf(last) ? 'No source answered. Check your connection, then open the eyes again.' : NONE[show]));
  };
  /** Writes a change of the subject into the form and the manifest, and scores what is there again. */
  const change = (more, said) => { const from = base?.name === lastOf.name ? base : lastOf; if (from === lastOf && box.value && ![...mine(), ...PRESETS].some(p => p[1] === box.value)) data.mine = box.value; const m = { ...from, ...more(from), ...(lastOf.also && { also: lastOf.also }) }; box.value = toToml(m); if (data.saved[m.name]) data.saved = save(data.saved, m.name, box.value); lastOf = m; last = { ...last, results: again(last.results, m) }; if (seen.has(m.name)) seen.get(m.name).last = last; keep(); render(); toast(said); };
  /** What the choices and the past runs say, with one button for each change. Nothing changes by itself. */
  const learned = () => {
    const marks = marksOf(last.name), ids = [...lastOf.sources, ...(lastOf.pages.length ? ['web'] : [])], rows = worth(data.ledger[last.name], marks, ids), w = hints(marks, lastOf), bad = rows.filter(r => r.advice), runs = Math.max(0, ...rows.map(r => r.runs));
    const add = (k, word, sign) => h('button', { class: 'pill-b', type: 'button', onclick: () => change(m => ({ [k]: [...m[k], word] }), k === 'prefer' ? `Results that mention “${word}” now score higher.` : `Results that mention “${word}” are now left out.`) }, `${sign} ${word}`);
    const drop = r => r.id !== 'web' && lastOf.sources.length > 1 && h('button', { class: 'btn sm', type: 'button', onclick: () => change(m => ({ sources: m.sources.filter(x => x !== r.id) }), `${r.name} is off for this subject. Turn it on again in the form.`) }, 'Stop asking it');
    fill(side, (w.prefer.length > 0 || w.exclude.length > 0) && h('div', { class: 'panel stack learned' }, h('h3', {}, 'From what you chose'), w.prefer.length > 0 && h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'You keep results that mention'), w.prefer.map(x => add('prefer', x, '+'))), w.exclude.length > 0 && h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'You leave out results that mention'), w.exclude.map(x => add('exclude', x, '−'))), h('p', { class: 'small muted' }, 'Press a word to score it higher or leave it out. It goes into the form, where you can take it away.')),
      bad.length > 0 && h('div', { class: 'note warn stack' }, bad.map(r => h('div', { class: 'row between' }, h('span', {}, h('b', {}, r.name), `. ${ADVICE[r.advice](r)}.`), drop(r)))));
    fill(brings, h('h3', {}, `What each source brings, after ${runs} ${runs === 1 ? 'run' : 'runs'}`), h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, ['Source', 'Found', 'Kept', 'Only here', 'Left out', 'Last found something'].map((x, i) => h('th', { class: i > 0 && i < 5 && 'num' }, x)))), h('tbody', {}, rows.map(r => h('tr', {}, h('td', {}, r.name), [r.found, r.kept, r.only, r.dropped].map(n => h('td', { class: 'num' }, n)), h('td', {}, r.last || 'Never')))))), h('p', { class: 'small muted' }, 'Found counts everything a source returned in all runs, before scoring. Only here counts the kept results that no other source had.'));
  };
  /** A work from the panel joins the kept results, as one that the search itself found would. */
  const found = x => { const item = { key: keyOf(x.url), url: x.url, title: x.title, about: `${x.year ? x.year + ', ' : ''}cited ${x.cited.toLocaleString('en-US')} ${x.cited === 1 ? 'time' : 'times'}`, date: null, weight: x.cited, source: 'openalex', sources: ['openalex'] }; data.marks = { ...data.marks, [last.name]: mark(marksOf(last.name), last.results.find(r => r.key === item.key) || { ...item, ...score(item, lastOf), why: ['shares its references with your subject'] }, 'keep') }; if (!store.set(data)) toast('This browser is not saving, so this choice is lost when you leave.'); draw(); learned(); pills(); };
  const head = h('p', { class: 'muted' }), told = () => { const fresh = last.results.filter(r => r.fresh).length; fill(head, ran ? `${last.results.length.toLocaleString('en-US')} ${last.results.length === 1 ? 'result' : 'results'} from ${last.seen.toLocaleString('en-US')} found${fresh ? `, ${fresh.toLocaleString('en-US')} new since the run before` : ''}. Searched ${ago(last.at)}.` : `The results you kept${last.at ? `. You last searched this on ${last.at.slice(0, 10)}` : ''}. Open the eyes to see what is new.`); };
  /** The panel that reads on: it changes the results in place, so that nothing jumps while someone reads. */
  const deep = ran && deepBox(lastOf, { at: last.at, results: () => last.results, set: (results, also, more) => { lastOf = { ...lastOf, also }; last = { ...last, results, seen: last.seen + more }; if (seen.has(last.name)) { Object.assign(seen.get(last.name), { last, also }); stay(last.name); } told(); draw(); learned(); },
    known: keys => { data.known = { ...data.known, [last.name]: [...new Set([...(data.known[last.name] || []), ...keys])].slice(0, 1500) }; store.set(data); },
adopt: names => { const { also, ...from } = base?.name === lastOf.name ? base : lastOf, m = { ...from, phrases: [...new Set([...from.phrases, ...names])].slice(0, 6) }; box.value = toToml(m); if (data.saved[m.name]) data.saved = save(data.saved, m.name, box.value); keep(true); toast('From now on every search of this subject uses these names too. You find them in the form.'); } });
  /** A link that the visitor brought. It is kept like a result, and a change of the subject counts from the next search on. */
  const missed = missedBox(lastOf, { at: last.at, results: () => last.results, marks: () => marksOf(last.name), change: fix => change(m => mend(m, fix), 'Your subject is changed. Open the eyes to search again.'), keep: r => { if (marksOf(last.name)[r.key]?.v !== 'keep') data.marks = { ...data.marks, [last.name]: mark(marksOf(last.name), last.results.find(x => x.key === r.key) || r, 'keep') }; if (!store.set(data)) toast('This browser is not saving, so this choice is lost when you leave.'); draw(); learned(); pills(); } });
  const file = () => lined().map(({ full, ...r }) => ({ ...r, kept: marksOf(last.name)[r.key]?.v === 'keep' }));
  fill($('#results'), h('div', { class: 'stack' }, h('div', { class: 'row between' }, head, h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: forClaude, title: 'A reading list of the results on the screen, with a question for Claude' }, 'Copy for Claude'), h('button', { class: 'btn sm', onclick: () => download('argus-results.json', JSON.stringify({ ...last, results: file() }, null, 2), 'application/json') }, 'JSON'), h('button', { class: 'btn sm', onclick: () => download('argus-results.csv', toCsv([['score', 'date', 'title', 'url', 'sources', 'why', 'new', 'kept', 'about the same as', 'to know'], ...file().map(r => [r.score, r.date, r.title, r.url, r.sources.join(' '), r.why.join('; '), r.fresh ? 'yes' : 'no', r.kept ? 'yes' : 'no', r.with || '', (r.notes || []).map(n => n.text).join('; ')])]), 'text/csv') }, 'CSV'))), side, asks, h('div', { class: 'row' }, seg, h('input', { type: 'search', placeholder: 'Filter, such as “free to read”', 'aria-label': 'Filter results', value: find, style: 'max-width:240px', oninput: e => { find = e.target.value; draw(); } }), tie), caution, list)); told(); draw(); learned();
  /** What else can be asked about the subject: one question at a time opens above the list. A question that needs no more words is asked at once. */
  const roots = rootsBox(lastOf, { state: u => (marksOf(last.name)[keyOf(u)]?.v === 'keep' ? 'kept' : last.results.some(x => x.key === keyOf(u)) ? 'found' : ''), keep: found }), more = [['trend', 'Is it growing?', trendBox(lastOf), true], ['who', 'Who is behind it?', whoBox(lastOf), true], ['roots', 'What is it built on?', roots, true], ['taken', 'Was anything retracted?', takenBox(lastOf), true], ['deep', 'Is this everything?', deep], ['missed', 'Something missing?', missed], ['brings', 'What does each source bring?', data.ledger[last.name] && brings]].filter(x => x[2]);
  const ask = at => { asking = at; for (const b of asks.firstChild.children) b.setAttribute('aria-expanded', b.dataset.ask === at); const x = more.find(x => x[0] === at); fill(asks.lastChild, x?.[2]); if (x?.[3]) x[2].querySelector(':scope > .row.between > button')?.click(); };
  fill(asks, h('div', { class: 'ask-row', role: 'group', 'aria-label': 'Ask about this subject' }, more.map(([id, name]) => h('button', { class: 'pill-b', type: 'button', 'data-ask': id, 'aria-expanded': 'false', onclick: () => ask(asking === id ? null : id) }, name))), h('div', { class: 'asked' })); ask(more.some(x => x[0] === asking) ? asking : null);
}

const verdict = u => { const c = checkUrl(u); return c.ok ? [h('span', { class: 'tag good' }, 'Allowed'), ' ', h('span', { class: 'mono small' }, c.url)] : [h('span', { class: 'tag bad' }, c.error), ' ', c.why]; };
const g = () => fill($('#gout'), h('p', {}, verdict($('#gurl').value))); $('#gurl').oninput = g; g();
fill($('#gtable'), ['https://example.org/', 'http://2130706433/', 'http://0177.0.0.1/', 'http://[::ffff:10.0.0.1]/', 'http://169.254.169.254/latest/meta-data/', 'http://127.0.0.1.nip.io/', 'file:///etc/passwd', 'http://printer/'].map(u => h('tr', {}, h('td', { class: 'mono small' }, u), h('td', {}, verdict(u)))));
fill($('#etable'), Object.entries(ERRORS).map(([k, v]) => h('tr', {}, h('td', { class: 'mono small' }, k), h('td', {}, v))));
$('#fold').onclick = () => fold(!left.classList.contains('folded'));
const wakes = $('#fWake'); wakes.checked = !data.asleep; wakes.onchange = () => { data.asleep = !wakes.checked; store.set(data); if (wakes.checked) wake(parse()); };
rest(); pills(); form(parse());
let connected = false; tabs($('.tabs'), id => { if (id !== 'claude' || connected) return; connected = true; const at = $('[data-panel=claude]'); import('./claude-page.js').then(x => x.claudePage(at, () => box.value), () => { connected = false; fill(at, h('div', { class: 'note bad' }, 'This part did not load. Check your connection and open it again.')); }); });
for (const [n, x] of await recall()) seen.set(n, { ...x, last: { ...x.last, results: rejoined(x.last.results) } });
keep(true);
