if (!document.querySelector('.site-bar')) throw new Error('module script: this page is older than its files');
import { $, $$, h, fill, download, toast } from '../assets/lib/dom.js';
import { TONE, warning } from './notes.js';
import { toCsv } from '../assets/lib/csv.js'; import { dayOf } from '../assets/lib/day.js'; import { measure, told as named, refines, through, wanted } from './finds.js';
import { checkUrl } from './guard.js';
import { ERRORS, SOURCES, fold as plain, idle, keyOf, parts, run, score, shorten } from './engine.js';
import { groups } from './groups.js';
import { ADVICE, again, hints, mark, tally, view, worth } from './learn.js';
import { AGES, EMPTY, clean, cleared, fromForm, letters, narrowed, read, readingList, save, saved, still, toToml, trouble, widened, written } from './manifest.js'; import { flatOf, heard, understood } from './sentence.js'; import { inEnglish } from './english.js'; import { naming, pieces } from './question.js'; import { nearby } from './nearby.js'; import { vague } from './vague.js';
import { PRESETS } from './presets.js';
import { eye, fly, watch } from './eyes.js';
import { hold } from './hold.js';
import { trendBox } from './trend-box.js';
import { rootsBox } from './roots-box.js';
import { deepBox } from './deep-box.js'; import { reached } from './deep.js';
import { turn } from './deep.js';
import { whoBox } from './who-box.js';
import { takenBox } from './taken-box.js';
import { gistBox } from './gist-box.js';
import { missedBox } from './missed-box.js';
import { mend } from './missed.js';
import { joined as rejoined, moved } from './address.js';
import { ago, bare, brought, cut, dated, day, deaf, forget, listed, noted, recall, remember, silent, since, stale, when } from './past.js';

const KEY = 'argus:v1', store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch { return false; } } };
let data = store.get(), last = null, lastOf = null, page, sweep = false, redraw = null, refine = null; data.known ||= {}; data.saved = saved(data.saved);
// The version before opened its first example for everybody. Whoever kept nothing of it did not ask for it, and begins at the start screen.
// Subjects that asked every source ask the new ones too. It happens once, so that a source can be left out again.
if (!(data.eyes >= 10)) { data.saved = Object.fromEntries(Object.entries(data.saved).map(([k, t]) => [k, widened(t)])); for (const k of ['manifest', 'mine']) if (data[k]) data[k] = widened(data[k]); data.eyes = 10; }
if (!data.v) { if (data.manifest === PRESETS[0][1] && !Object.keys(data.marks?.[PRESETS[0][0]] || {}).length) data.manifest = ''; data.v = 2; }
// page: the subject whose results are on the screen, ALL for all of them, null on the start screen. going: the searches that run now, by the name of their subject. Several can, and each one shows what it brings only on its own page.
const ALL = Symbol('all'), going = new Map(), SOON = 5000;
// By subject: what the visitor kept or left out, what each source brought, and when it last ran.
for (const k of ['marks', 'ledger', 'ran']) if (!data[k] || typeof data[k] !== 'object' || Array.isArray(data[k])) data[k] = {};
if (data.keys !== 2) Object.assign(data, moved(data), { keys: 2 });
const marksOf = n => data.marks[n] || {}, keptIn = n => Object.values(marksOf(n)).filter(x => x.v === 'keep').length, nf = n => n.toLocaleString('en-US'), results = n => `${nf(n)} ${n === 1 ? 'result' : 'results'}`;
const box = $('#manifest'), seen = new Map(), mine = () => Object.entries(data.saved), known = text => [...mine(), ...PRESETS].some(p => p[1] === text), icon = d => h('svg', { class: 'icon', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d }));
const root = document.documentElement, first = () => root.dataset.at === 'start', tongue = (name, m) => letters(name) || m?.language, glide = () => (matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth');
box.value = data.manifest || '';

// ---------- the start screen, the subject, and the two pages that explain ----------
const field = watch($('#watch'), [...$$('.hail > *'), $('.ask'), $('#unnamed'), $('#presets')], $('#fPhrases')); const HOME = document.title; let leaving = false, place = 0;
const title = () => { const at = root.dataset.at, n = $('#name').textContent; document.title = at === 'how' ? 'How Argus works' : at === 'claude' ? 'Ask from Claude · Argus' : at === 'work' && n ? `${n} · Argus` : HOME; };
const aside = at => at === 'how' || at === 'claude';
function face(at) { root.dataset.at = at; for (const a of $$('.site-nav a')) if (a.hash) a.setAttribute('aria-current', a.hash === (aside(at) ? '#' + at : '#run') ? 'page' : 'false'); title(); }
/** From the start screen to a subject. The eyes close, and one for each source comes along. The way back leads to the start screen. */
async function leave(then) {
  if (!first()) return then(); if (leaving) return; leaving = true; const from = await field.close(); leaving = false; if (!first()) return;
  history.replaceState(null, '', '#new'); history.pushState(null, '', '#run'); face('work'); scrollTo(0, place = 0); then(); if (from) fly($$('#lanes .eye'), from);
}
const aim = q => $(q).focus({ preventScroll: true }), desk = matchMedia('(hover:hover) and (pointer:fine)'); // on a phone the field would open the keyboard
/** What Claude can ask is for few, so its script comes when somebody opens that page. It is tried with the subject that is open, or else with the first example. */
const claude = () => import('./claude-page.js').then(x => x.claudePage($('#connect'), [box.value, data.manifest, PRESETS[0][1]].find(x => x && read(x).ok)), () => fill($('#connect'), h('div', { class: 'note bad' }, 'This part did not load. Check your connection and open it again.')));
/** #new is the start screen, #how, #guard and #claude explain, and everything else is the subject that was open last. `moved` says that the address changed: then the keyboard goes along to the new page. */
function route(moved) {
  const to = location.hash.slice(1), from = root.dataset.at, at = to === 'guard' ? 'how' : to; if (at === 'claude' || from === 'claude') $('.site-nav').scrollLeft = at === 'claude' ? 999 : 0; // The last link stands under the fading edge of a phone.
  if (aside(at)) { face(at); scrollTo(0, 0); if (to === 'claude') claude(); if (to === 'guard') $('#guard').scrollIntoView(); if (moved) aim(to === 'guard' ? '#guard h2' : `#${at} h1`); return; }
  // Whoever only read one of these pages finds everything as it was: the list, its place, and words that wait in the field.
  if (moved && aside(from) && page !== undefined && (page === null || to !== 'new')) { face(page === null ? 'start' : 'work'); scrollTo(0, page === null ? 0 : place); return aim(page !== null ? '#name' : desk.matches ? '#fPhrases' : '#ask'); }
  if (to !== 'new') box.value ||= data.manifest || ''; if (to === 'new' || !box.value) return blank(moved); face('work');
  if (moved) F.phrases.blur(); keep(true); // The start screen left the cursor in the field, and there the form would not fill it.
  if (moved) { if (from === 'start') scrollTo(0, place); aim('#name'); } // The start screen is too short for the place in the list, so the browser cannot go back to it by itself.
}
addEventListener('scroll', () => { if (root.dataset.at === 'work' && location.hash !== '#new') place = scrollY; }, { passive: true }); // On the way back Chrome scrolls up before the page has changed.
function blank(moved) {
  fold(false); if (moved) F.phrases.value = ''; if (box.value && !known(box.value)) { data.mine = box.value; store.set(data); } box.value = ''; last = lastOf = page = null; fill($('#problems')); fill($('#unnamed')); fill($('#results')); fill($('#lanes')); face('start'); field.open(); pills(); form(EMPTY); scrollTo(0, 0);
  if (F.phrases.value) write(); if (desk.matches) aim('#fPhrases'); else if (moved) aim('#ask');
}
/** Opens a subject. Words that were typed and never searched are searched now, because that is what they wait for. */
const pick = text => leave(() => { if (box.value && !known(box.value)) data.mine = box.value; typed = false; fill($('#unnamed')); box.value = text; keep(true); const m = !known(text) && parse(); if (m && !seen.has(m.name) && !going.has(m.name)) search(m); aim('#name'); });
/** The subjects as buttons. The start screen has the visitor's own and the examples. Over the results stand only the own ones that are not open. */
function pills() {
  const now = box.value, name = now && read(now).manifest?.name, own = mine(), start = first(), draft = data.mine && !known(data.mine) && data.mine !== now && (read(data.mine).manifest?.name || 'My draft');
  const pill = ([n, text], said = n) => { const r = seen.get(n), fresh = own.some(p => p[0] === n) && r && !r.read ? r.fresh : 0; return h('button', { class: 'pill', type: 'button', lang: tongue(n), onclick: () => pick(text) }, said, fresh > 0 && h('b', {}, `${fresh} new`)); }, others = own.filter(p => p[0] !== name), row = (label, said, l, ...kids) => h('div', { class: 'row', role: 'group', 'aria-label': label }, h('span', { class: 'small muted' }, said), l.map(p => pill(p)), kids);
  const every = own.length > 1 && h('button', { class: 'quiet', type: 'button', disabled: sweep, onclick: () => leave(all) }, icon('M20 11a8 8 0 1 0-2.3 6.7M20 4v7h-7'), `Search all ${own.length}`), wrote = draft && row('Your words', 'You typed', [], pill([draft, data.mine], own.some(p => p[0] === draft) ? `${draft}, changed` : draft));
  hold($('#presets'), start ? [own.length > 0 && row('Your subjects', 'You watch', own, every), wrote, row('Examples', own.length ? 'Examples' : 'Or try', PRESETS.filter(p => !own.some(([, x]) => x === p[1])))] : [others.length > 0 && row('Your other subjects', name ? 'You also watch' : 'You watch', others.slice(0, 5), others.length > 5 && h('a', { class: 'quiet', href: '#new' }, `${others.length - 5} more`), every), wrote]);
  const n = keptIn(name), b = $('#forget'); b.hidden = !data.saved[name]; b.textContent = n ? `Forget this subject and the ${results(n)} you kept` : 'Forget this subject'; b.onclick = () => { for (const k of ['saved', 'known', 'marks', 'ledger', 'ran']) delete data[k][name]; seen.delete(name); going.delete(name); forget(name); data.manifest = box.value = ''; store.set(data); toast(`“${name}” is forgotten.`); if (first()) blank(true); else location.hash = '#new'; };
}
/** Takes over what the text says now. The next visit opens the subject that was open last, and not words that were only typed. */
function keep(open) {
  const m = parse(); if (open || (!first() && (!m || m.name === page))) data.manifest = box.value; store.set(data); if (open) { show = 'all'; most = 100; find = ''; asking = null; lay(m); } pills(); form(m); if (open) wake(m);
}
function fold(on) { $('#narrow').hidden = !on; $('#fold').setAttribute('aria-expanded', on); }
$('#fold').onclick = () => { fold($('#narrow').hidden); if (!$('#narrow').hidden) $('#narrow').scrollIntoView({ block: 'nearest', behavior: glide() }); };
/** The name of what is on the screen, and a sentence or two about it. */
function say(name, m, ...what) { const n = $('#name'); n.textContent = name; n.lang = tongue(name, m) || 'en'; fill($('#told'), what); title(); made(m); offer(m); }
const waiting = () => h('div', { class: 'duo', 'aria-hidden': 'true' }, h('div', { class: 'list' }, Array.from({ length: 6 }, () => h('div', { class: 'blank' }))));
/** Puts on the screen what is known about a subject: its last run, or only what was kept, or nothing yet. */
function lay(m) {
  page = m ? m.name : ''; if (!m) { last = null; fill($('#lanes')); fill($('#results')); return say('This subject', null, 'Its text has a mistake, so Argus cannot search for it. The reason stands over the text.'); }
  const r = seen.get(m.name), now = going.get(m.name); if (now) fill($('#lanes'), now.eyes); else looked(r ? r.last : { lanes: m.sources.map(id => ({ id, name: SOURCES[id].name, idle: 'at rest' })) });
  if (now?.part) { last = now.part; lastOf = m; render(); }
  else if (r) { r.read = true; last = r.text === box.value ? r.last : { ...r.last, results: again(r.last.results, m) }; lastOf = r.also ? { ...m, also: r.also } : m; render(); }
  else if (keptIn(m.name)) { last = { name: m.name, at: data.ran[m.name], lanes: [], results: [], seen: 0 }; lastOf = m; show = 'kept'; render(); }
  else { last = null; lastOf = m; say(m.name, m, now ? asked(m) : navigator.onLine === false ? 'There is no connection. Press Search when it is back.' : 'Not searched yet. Press Search.'); fill($('#results'), now && waiting()); }
}
/** Opening a subject searches it when nothing is there from the last half day. A draft waits for the button. */
function wake(m) { if (!m || going.has(m.name) || data.asleep || navigator.onLine === false || !known(box.value)) return; const r = seen.get(m.name); if (!r || stale(r.last.at)) search(m, true); }
let took = null, stands = null;   // what was made of a sentence, and what of it stands on the page
/** What was made of a sentence stands under the name of the subject, for as long as it is true of it. It is written once, because every change is read aloud. */
function made(m) { const now = took && m && still(took, m) ? took : null; if (now === stands) return; stands = now; fill($('#took'), now && [now.near && h('div', { class: 'note row between' }, h('span', {}, `Argus reads what people write and has no map. ${now.near.name} ${now.near.what}.`), h('a', { class: 'btn sm', href: now.near.href }, `Open ${now.near.name}`)), h('p', { class: 'small muted' }, now.text)]); }
const abroad = new Map(); let offered = '';
/** Most sources know only English. A subject in Greek alone gets its English words from the Greek Wikipedia, and one press searches for them too. */
function offer(m) {
  const key = m?.language === 'el' && m.phrases.length < 6 && m.phrases.every(p => /\p{sc=Greek}/u.test(p)) ? m.phrases.join('|') : ''; if (key === offered) return; offered = key; const host = $('#english'); fill(host); if (!key || navigator.onLine === false) return;
  if (!abroad.has(key)) abroad.set(key, inEnglish(m.phrases)); abroad.get(key).then(({ phrases = [], error }) => {
    if (error) abroad.delete(key); if (offered !== key || !phrases.length) return; const said = phrases.map(p => `“${p}”`).join(' and ');
    fill(host, h('div', { class: 'note row between' }, h('span', {}, `Most sources are in English, where this is ${said}, going by the Greek Wikipedia.`), h('button', { class: 'btn sm', type: 'button', onclick: () => { const from = base?.name === m.name ? base : m, next = { ...from, phrases: [...new Set([...from.phrases, ...phrases])].slice(0, 6) }; box.value = toToml(next); keep(); search(next); aim('#name'); } }, 'Search in English too')));
  });
}
function parse() { const r = read(box.value); fill($('#problems'), !r.ok && h('div', { class: 'note bad' }, r.problems.map(p => h('div', {}, p)))); if (!r.ok) fold(true); return r.ok ? r.manifest : null; }
let t, typed = false, owed = false; /* owed: what stands in the form is not in the manifest yet */ box.addEventListener('input', () => { typed = owed = false; clearTimeout(t); t = setTimeout(keep, 350); });
$('#save').onclick = () => download('manifest.toml', box.value, 'application/toml');

// The form writes the manifest and the manifest fills the form. The field that has the cursor is left alone.
const F = { phrases: $('#fPhrases'), prefer: $('#fPrefer'), exclude: $('#fExclude'), by: $('#fBy') }, days = $('#fDays'), edges = [$('#fFrom'), $('#fUntil')], DATES = 'dates'; let base = null;
fill($('#fSources'), Object.entries(SOURCES).map(([id, s]) => h('button', { class: 'pill look', type: 'button', 'data-id': id, onclick: e => { e.currentTarget.setAttribute('aria-pressed', e.currentTarget.getAttribute('aria-pressed') !== 'true'); write(); } }, eye(), s.name)));
function form(m) {
  $('#form').classList.toggle('off', !m); if (!m) return; base = m; for (const [k, i] of Object.entries(F)) if (i !== document.activeElement) i.value = k === 'by' ? m.by : m[k].join(', ') || (k === 'phrases' ? written(m.by) : '');
  const dated = !!(m.from || m.until), ages = dated || AGES.some(a => a[0] === m.days) ? AGES : [...AGES, [m.days, m.days === 1 ? 'Last day' : m.days > 700 ? `Last ${Math.round(m.days / 36.5) / 10} years` : `Last ${m.days} days`]].sort((a, b) => a[0] - b[0]); fill(days, [...ages, [DATES, 'Between two days']].map(([d, n]) => h('option', { value: d }, n))); days.value = dated ? DATES : m.days;
  $('#fEdges').hidden = !dated; for (const [i, k] of ['from', 'until'].entries()) { if (edges[i] !== document.activeElement) edges[i].value = m[k]; }
  for (const b of $('#fSources').children) b.setAttribute('aria-pressed', m.sources.includes(b.dataset.id)); $('#fold b').textContent = narrowed(m) || '';
}
/** Returns false while the form cannot make a manifest. */
function write(over = {}) {
  const time = over.days ? { days: over.days, from: over.start, until: over.until } : days.value !== DATES ? { days: days.value } : edges.some(i => !i.validity.valid) ? null : { days: EMPTY.days, from: edges[0].value, until: edges[1].value }; if (!time) return false;
  const next = fromForm(base, { phrases: F.phrases.value, prefer: F.prefer.value, exclude: F.exclude.value, by: F.by.value, ...time, sources: over.sources || [...$('#fSources').children].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.id) }, data.saved);
  const no = trouble(next), nothing = !next.phrases.length && !next.by; if (no) fill($('#problems'), h('div', { class: 'note bad' }, no)); if (nothing) { if (base.by && F.phrases.value === written(base.by)) F.phrases.value = ''; base = next; if (first()) box.value = ''; } if (nothing || no) return false; owed = false; box.value = toToml(next); keep(); return true;
}
F.phrases.addEventListener('input', () => { typed = true; fill($('#unnamed')); }); for (const i of Object.values(F)) i.addEventListener('input', () => { owed = true; F.phrases.setCustomValidity(''); clearTimeout(t); t = setTimeout(write, 350); });
days.onchange = () => { if (days.value === DATES) edges[0].value = dayOf(Date.now() - Math.min(base.days, 3650) * 864e5); write(); }; for (const i of edges) i.addEventListener('input', () => { owed = true; clearTimeout(t); t = setTimeout(write, 700); });
/** A whole sentence in the box becomes the subject it is about, before anything is asked. What narrowed an open subject down does not follow it to another one, as with a phrase that is typed over it. The start screen has no name to put the note under, so there it stands in “Narrow it down”. */
/** A line that names no subject, such as "what's new", is not looked for: the note under the field names the pages that show what is on. `anyway` is the line that the visitor wants looked for word for word. */
let anyway = null; const unnamed = () => (typed && F.phrases.value !== anyway && !F.by.value.trim() && (vague(F.phrases.value) || (refines(F.phrases.value) && { pages: [] }))) || null;
const nameIt = ({ pages, papers }) => {
  /** The line asks about the list that is open: the field gets its subject back, and the filter takes the line. */
  const text = F.phrases.value, el = /[α-ω]/i.test(text), on = !first() && last?.results.length > 0 && refines(text) ? text : null, back = () => { const { also, ...m } = lastOf; clearTimeout(t); typed = owed = false; box.value = seen.get(m.name)?.text || toToml(m); F.phrases.value = m.phrases.join(', ') || written(m.by); fill($('#unnamed')); keep(); refine(on); };
  fill($('#unnamed'), h('div', { class: 'note stack' }, h('p', {}, el ? `Αυτό δεν λέει για ποιο θέμα. ${papers ? 'Πρόσθεσε ένα, όπως «έρευνες για τον ύπνο».' : `Πρόσθεσε ένα, όπως «νέα για φωτοβολταϊκά»${pages.length ? ', ή δες τι παίζει τώρα:' : '.'}`}` : `This names no subject. ${papers ? 'Add a field, such as “papers about sleep” or “papers on batteries this month”.' : `Add one, such as “news about solar panels”${pages.length ? ', or see what is on right now:' : '.'}`}`), (pages.length > 0 || on) && h('div', { class: 'row' }, on && h('button', { class: 'btn sm', type: 'button', onclick: back }, el ? `${wanted(on)?.panel ? 'Ρώτησέ το για' : 'Φιλτράρισε'} τα ${nf(last.results.length)} αποτελέσματα για «${last.name}»` : `${wanted(on)?.panel ? 'Ask this about' : 'Filter'} the ${results(last.results.length)} for “${last.name}”`), pages.map(([name, url]) => h('a', { class: 'btn sm', href: url }, name))), h('div', {}, h('button', { class: 'quiet', type: 'button', onclick: () => { anyway = F.phrases.value; $('#form').requestSubmit(); } }, el ? 'Ψάξε αυτές τις λέξεις έτσι κι αλλιώς' : 'Look for these words anyway'))));
};
F.phrases.addEventListener('change', () => { if (unnamed()) return void (took = null); const near = nearby(F.phrases.value), said = understood(near ? near.phrase : F.phrases.value), got = said || (near && { phrases: [near.phrase], prefer: [], days: null, sources: null }); if (!got) return void (took = null); clearTimeout(t); if (typed && !first() && write()) form(cleared(base, got.phrases, lastOf, got.by)); typed = false; F.phrases.value = got.phrases.join(', ') || written(got.by); if (got.by) F.by.value = got.by; for (const k of ['prefer', 'exclude']) if (got[k]?.length && !F[k].value.trim()) F[k].value = got[k].join(', '); took = { ...got, text: heard(got), near }; write(got); if (first()) fill($('#problems'), h('p', { class: 'small muted', role: 'status' }, took.text)); });

const stay = n => { const { text, last, fresh, also, read } = seen.get(n); remember(n, { text, last, fresh, also, read }); };
let mute = false; const kept = () => { if (!store.set(data) && !mute) { mute = true; toast('This browser is not saving results, so the next run cannot show what is new.'); } };
$('#form').onsubmit = e => {
  e.preventDefault(); clearTimeout(t); if (leaving) return; const none = unnamed(); if (none) return nameIt(none); fill($('#unnamed')); const before = first() || !typed ? null : lastOf, wrong = days.value === DATES && edges.find(i => !i.validity.valid); if (wrong) { fold(true); return void wrong.reportValidity(); }
  if ((!box.value || owed || Object.values(F).includes(document.activeElement)) && !write()) { if (F.phrases.value.trim()) return fold(true); F.phrases.setCustomValidity('Write what to look for.'); return void F.phrases.reportValidity(); }
  let m = parse(); if (!m) return; const own = clean(m, before); typed = false; if (own !== m) { box.value = toToml(m = own); keep(); }
  leave(() => { if (going.get(m.name)?.text === box.value) lay(m); else search(m); aim('#name'); });
};
const asked = m => { const n = m.sources.filter(id => !idle(id, m)).length + (m.pages.length ? 1 : 0); return `Asking ${n} ${n === 1 ? 'source' : 'sources'}`; };
/** Searches the subject in the box. `own` says that Argus started by itself: then an earlier run stays on the screen until the new one is in. */
function search(m, own = false) {
  const text = box.value, me = look(m, text); if (page !== m.name) { show = 'all'; find = ''; asking = null; } page = m.name; data.manifest = text; if (!PRESETS.some(p => p[1] === text)) data.saved = save(data.saved, m.name, text); if (data.mine === text) delete data.mine; store.set(data);
  fold(false); fill($('#lanes'), me.eyes); if (!own || !last) { last = null; lastOf = m; say(m.name, m, asked(m)); fill($('#results'), waiting()); } if (!own) scrollTo({ top: 0, behavior: glide() }); pills();
}
/** Asks the sources for one subject and remembers what they bring. A search of the same subject that was changed since takes the place of this one. */
function look(m, text) {
  const known = new Set(data.known[m.name] || []), before = seen.get(m.name), me = live(m), from = Date.now(); let so = null; me.text = text; going.set(m.name, me);
  // One slow source does not keep the others waiting: after a moment the page shows what is there.
  const early = () => { if (!so || me.part || last || page !== m.name || going.get(m.name) !== me) return; const r = dated(so(), before?.last); if (!r.results.length) return; me.part = last = r; me.at = Date.now(); lastOf = m; render(); }, timer = setTimeout(early, SOON);
  me.done = (async () => {
    let r, mine; try { r = dated(await run(m, { known, onLane: (l, f) => { me.on(l); so = f; if (Date.now() - from >= SOON) early(); } }), before?.last); } finally { clearTimeout(timer); mine = going.get(m.name) === me; if (mine) going.delete(m.name); }
    if (!mine) return null;
    if (!deaf(r)) {
      data.known = { ...data.known, [m.name]: noted(r.results.map(x => x.key), known) }; const names = Object.keys(data.known); if (names.length > 20) { const n = names.find(n => !data.saved[n]) ?? names[0]; delete data.known[n]; delete data.ledger[n]; }
      data.ledger = { ...data.ledger, [m.name]: tally(data.ledger[m.name], r) }; data.ran = { ...data.ran, [m.name]: r.at }; seen.set(m.name, { text, last: r, fresh: r.results.filter(x => x.fresh).length }); stay(m.name); kept();
    }
    if (page === m.name) arrive(m, text, r, me, before); pills(); return r;
  })();
  return me;
}
/** The end of a search on its page. Someone who is already reading is asked first, so that the list does not change under their eyes. */
function arrive(m, text, r, me, before) {
  const put = () => {
    const now = read(box.value).manifest, as = box.value !== text && now?.name === m.name ? now : m; show = show === 'fresh' ? show : 'all'; most = 100; lastOf = as;
    if (deaf(r) && before) { last = before.last; looked(last); toast(`No source answered. These are the results from ${ago(last.at)}.`); } else { last = as === m ? r : { ...r, results: again(r.results, as) }; if (seen.has(m.name)) { seen.get(m.name).read = true; stay(m.name); } } render(); pills();
  };
  const host = $('#results'), part = me.part, reading = last && !deaf(r) && (host.contains(document.activeElement) || host.getBoundingClientRect().top < 0 || (part && Date.now() - me.at > 1500)); if (!reading) return put();
  const had = new Set(part?.results.map(x => x.key)), n = r.results.filter(x => (part ? !had.has(x.key) : x.fresh)).length; if (part) { last = { ...(n ? last : r), part: n ? [] : undefined }; if (!n) return host.contains(document.activeElement) ? redraw() : render(); redraw(); }
  if (!n) return toast('Argus searched again and found nothing new.');
  const said = part ? `${listed(r.lanes.filter(l => l.found && part.part.includes(l.name)).map(bare))} answered too, with ${nf(n)} more ${n === 1 ? 'result' : 'results'}.` : `Argus searched again and found ${nf(n)} new ${n === 1 ? 'result' : 'results'}.`;
  $('.arrived')?.remove(); $('.list')?.prepend(h('div', { class: 'note row between arrived', role: 'status' }, said, h('button', { class: 'btn sm', type: 'button', onclick: () => { put(); host.scrollIntoView({ block: 'start' }); aim('#name'); } }, part ? 'Show them' : 'Show the new list')));
}
/** Every saved subject, one after the other, so that no source gets many requests at once. It goes on when someone opens another page meanwhile. */
async function all() {
  if (sweep) return; sweep = true; page = ALL; last = lastOf = null; fold(false); say('What is new', null, 'Searching'); fill($('#results'), waiting()); pills(); aim('#name'); const rows = [], l = mine();
  try { for (const [i, [n, text]] of l.entries()) {
    const m = read(text).manifest, at = `${n}, ${i + 1} of ${l.length}`; if (!m) continue;
    // Only the first sentence is read aloud. The number in it counts down without a voice.
    for (let ms, left; !going.has(n) && (ms = turn(m)) > 0; await new Promise(ok => setTimeout(ok, Math.min(ms, 1000)))) { const s = Math.ceil(ms / 1000); if (page !== ALL) continue; if (!left?.isConnected) say('What is new', null, `Next is ${at}. GitHub takes ten searches a minute, so this waits `, left = h('b', { 'aria-live': 'off' }), '.'); left.textContent = `${s} ${s === 1 ? 'second' : 'seconds'}`; }
    if (!data.saved[n]) continue; const me = going.get(n) || look(m, text); if (page === ALL) { fill($('#lanes'), me.eyes); say('What is new', null, `Searching for ${at}`); } const r = await me.done; if (r) rows.push([n, text, r]);
  } } finally { sweep = false; pills(); }
  if (page !== ALL) return; const total = rows.reduce((s, [, , r]) => s + r.results.filter(x => x.fresh).length, 0); fill($('#lanes')); if (rows.every(([, , r]) => deaf(r))) say('What is new', null, 'No source answered, so this is not known yet.'); else say('What is new', null, total ? h('b', {}, `${nf(total)} new ${total === 1 ? 'result' : 'results'}`) : 'Nothing new', ` in ${l.length} subjects since you last searched them.`);
  fill($('#results'), h('div', { class: 'grid2' }, rows.map(([n, text, r]) => { const fresh = r.results.filter(x => x.fresh); return h('section', { class: 'panel stack' }, h('div', { class: 'row between' }, h('h2', { lang: tongue(n) }, n), h('button', { class: 'btn sm', type: 'button', onclick: () => pick(text) }, `Open all ${((deaf(r) && seen.get(n)?.last) || r).results.length}`)), deaf(r) ? h('p', { class: 'small bad' }, cut(r) ? 'No source answered.' : silent(r)) : fresh.length ? h('ul', { class: 'news' }, fresh.slice(0, 5).map(x => h('li', {}, h('a', { href: x.url, target: '_blank', rel: 'noopener noreferrer' }, x.title), h('span', { class: 'small muted' }, ` ${nameOf(x.source || x.sources[0])}`)))) : h('p', { class: 'small muted' }, 'Nothing new.')); })));
}

// ---------- one eye for each source: closed until it answers ----------
const paint = (c, l) => { const no = l.errors?.length > 0 && !l.found; c.className = `lane ${l.idle ? 'idle' : no ? 'no' : 'open'}`; c.title = (l.errors || []).map(e => ERRORS[e]).join('. '); c.lastChild.textContent = l.idle || (no ? 'no answer' : nf(l.found)); return c; };
const lane = l => paint(h('div', { class: 'lane' }, eye(), h('span', {}, l.name.replace(/ papers$/, '')), h('b', {})), l), looked = r => fill($('#lanes'), r.lanes.length > 0 && h('div', { class: 'lanes' }, r.lanes.map(lane)));
function live(m) { const cells = new Map([...m.sources.map(id => [id, SOURCES[id].name]), ...(m.pages.length ? [['web', 'Web pages']] : [])].map(([id, name]) => [id, lane({ name, idle: 'asking' })])); return { name: m.name, eyes: h('div', { class: 'lanes' }, [...cells.values()]), on: l => paint(cells.get(l.id), l) }; }

async function forClaude() { const only = lined(), text = readingList(last, lastOf, { only }); try { await navigator.clipboard.writeText(text); toast('The reading list is copied. Paste it into Claude.'); } catch { download('argus-reading-list.md', text, 'text/markdown'); } }
let show = 'all', find = '', most = 100, asking = null;
const VIEWS = [['all', 'All'], ['fresh', 'New'], ['kept', 'Kept'], ['out', 'Left out']], NONE = { all: 'Nothing fits well enough. Try other words, or go further back under “Narrow it down”.', fresh: 'Nothing new since the search before.', kept: 'You have not kept anything yet.', out: 'You have not left anything out.' };
/** The rows on the screen: the chosen view, through what the filter asks for. `w` is what it was read as. */
function sifting() { const w = wanted(find), rows = view(last.results, marksOf(last.name))[w?.view || show]; return { w, of: rows.length, ...through(rows, w, { where }) }; }
const shown = () => sifting().rows;
/** The rows on the screen, each group in the place of its best result, or every result by itself. */
const joined = () => (data.apart ? shown().map(r => ({ head: r, more: [] })) : groups(shown(), lastOf));
const lined = () => joined().flatMap(g => [g.head, ...g.more.map(x => ({ ...x.r, with: g.head.url }))]);
const unfolded = new Set(), nameOf = s => SOURCES[s]?.name || 'Web page', where = r => `${r.sources.map(nameOf).join(' + ')}${r.date ? ', ' + when(r) : ''}`;
function render() {
  const list = h('div'), caution = h('p', { class: 'caution' }), brings = h('div', { class: 'panel stack' }), answer = h('div', { class: 'asked', role: 'group', tabindex: '-1' }), seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Show' }), side = h('div', { class: 'stack hints' }), tie = h('label', { class: 'check small' }), sift = h('input', { type: 'search', placeholder: 'Filter, such as “free to read”', 'aria-label': 'Filter these results', value: find, enterkeyhint: 'go', oninput: e => { find = e.target.value; draw(); }, onkeydown: e => { const p = e.key === 'Enter' && !e.isComposing && wanted(find)?.panel; if (more.some(x => x[0] === p)) ask(p, true); } }), sifted = h('span', { class: 'small', role: 'status' }), fit = h('p', { class: 'fit' }, h('span', { class: 'label', title: 'How well a result fits your words, out of 100' }, 'Fit'), sifted), takes = h('div'), too = h('span', { class: 'too' }, ', or take the list with you'), ran = last.lanes.length > 0;
  const choose = (r, v, at) => {
    data.marks = { ...data.marks, [last.name]: mark(marksOf(last.name), r, v) }; if (!Object.keys(data.marks[last.name]).length) delete data.marks[last.name]; if (!store.set(data)) toast('This browser is not saving, so this choice is lost when you leave.'); draw(); learned(); pills();
    const rows = [...list.children], row = [...list.querySelectorAll('[data-key]')].find(x => x.dataset.key === r.key) || rows[Math.min(at, rows.length - 1)]; (row?.querySelector(`:scope > .marks [data-v=${v}]`) || seg.querySelector('[aria-pressed=true]') || $('#name')).focus({ preventScroll: true });
  };
  const button = (r, v, name, at) => h('button', { type: 'button', 'data-v': v, 'aria-pressed': marksOf(last.name)[r.key]?.v === v, onclick: () => choose(r, v, at) }, name);
  const marks = (r, at) => h('div', { class: 'marks', role: 'group', 'aria-label': r.title }, button(r, 'keep', 'Keep', at), button(r, 'drop', 'Leave out', at)), link = r => h('a', { href: r.url, target: '_blank', rel: 'noopener noreferrer' }, r.title), notes = r => r.notes?.length > 0 && h('span', { class: 'notes' }, r.notes.map(n => { const c = n.url && checkUrl(n.url), tag = `tag ${TONE[n.k] || ''}`; return c?.ok ? h('a', { class: tag, href: c.url, target: '_blank', rel: 'noopener noreferrer' }, n.text) : h('span', { class: tag }, n.text); }));
  const open = g => [g.head, ...g.more.map(x => x.r)].filter(r => !marksOf(last.name)[r.key]), none = (g, at) => { const l = open(g); for (const r of l.slice(1)) data.marks = { ...data.marks, [last.name]: mark(marksOf(last.name), r, 'drop') }; choose(l[0], 'drop', at); toast(`${results(l.length)} left out. You find them under “Left out”.`); };
  /** The other results about the same thing, folded under the best one. */
  const also = (g, at) => g.more.length > 0 && h('details', { class: 'also', open: unfolded.has(g.head.key), ontoggle: e => unfolded[e.currentTarget.open ? 'add' : 'delete'](g.head.key) }, h('summary', {}, `${g.more.length} more about this, from ${listed([...new Set(g.more.flatMap(x => x.r.sources.map(nameOf)))])}`),
    g.more.map(({ r, why }) => h('div', { class: 'one', 'data-key': r.key }, link(r), h('p', { class: 'meta' }, h('span', {}, where(r)), notes(r)), h('p', { class: 'why' }, `Fits ${r.score} of 100. ${why[0].toUpperCase()}${why.slice(1)}.`), marks(r, at))), show !== 'out' && open(g).length > 1 && h('button', { class: 'btn sm', type: 'button', onclick: () => none(g, at) }, `Leave out ${open(g).length > g.more.length ? 'all' : 'the other'} ${open(g).length}`));
  /** What the filter was read as, next to how many it leaves. A question gets a button to its answer instead. */
  const says = (w, got) => { const x = more.find(x => x[0] === w.panel); if (x) return h('button', { class: 'btn sm', type: 'button', onclick: () => ask(x[0], true) }, w.el ? `Άνοιξε την απάντηση «${x[1]}»` : `Open “${x[1]}”`); const { said, know } = named(w, got); return `${w.el ? `${nf(got.rows.length)} από ${nf(got.of)}` : `${nf(got.rows.length)} of ${results(got.of)}`}${said && `: ${said}`}${know && `. ${know}`}`; };
  const draw = () => {
    const v = view(last.results, marksOf(last.name)), got = sifting(), { w, rows } = got, at = w?.view || show, count = Object.fromEntries(Object.entries(v).map(([k, l]) => [k, l.length])), views = VIEWS.filter(([k]) => (k === 'all' ? ran : count[k] > 0 || k === at));
    seg.hidden = views.length < 2; fill(seg, views.map(([k, n]) => h('button', { type: 'button', 'aria-pressed': k === at, onclick: () => { show = k; if (w?.view) find = sift.value = ''; draw(); seg.querySelector('[aria-pressed=true]').focus(); } }, n, h('b', {}, nf(count[k])))));
    const all = joined(), under = rows.length - all.length; fill(tie, h('input', { type: 'checkbox', checked: !data.apart, onchange: e => { data.apart = !e.target.checked; store.set(data); draw(); } }), `Put the same thing together${under ? ` (${under})` : ''}`); tie.hidden = rows.length < 2; sift.hidden = takes.hidden = too.hidden = !v.all.length && !v.kept.length && !v.out.length; fill(sifted, w && says(w, got)); fit.hidden = !rows.length && !find.trim(); fit.firstChild.hidden = !rows.length;
    const rest = all.length - most, alarm = warning(rows); fill(caution, alarm && [icon('M12 4 2.5 20h19zM12 10v4.5M12 17.2v.1'), alarm]); fill(list, rows.length ? all.slice(0, most).map((g, i) => { const r = g.head; return h('article', { class: 'hit', 'data-key': r.key }, h('span', { class: 'score', title: 'How well it fits your words, out of 100' }, r.score || '–'), h('div', {}, h('h3', {}, link(r)), h('p', { class: 'meta' }, r.fresh && h('span', { class: 'new' }, 'New'), h('span', {}, where(r)), measure(r, w) && h('span', {}, measure(r, w)), !r.fresh && r.first && h('span', {}, `first seen on ${day(r.first)}`), notes(r)), r.about && h('p', { class: 'about' }, shorten(r.about, 260)), h('p', { class: 'why' }, r.why.join(', ')), also(g, i)), marks(r, i)); }).concat(rest > 0 ? h('button', { class: 'btn', type: 'button', style: 'margin-top:18px', onclick: () => { const at = most; most += 100; draw(); list.children[at]?.querySelector('a')?.focus(); } }, `Show ${Math.min(100, rest)} more of ${nf(rest)}`) : []) : h('div', { class: 'empty' }, v[at].length ? (w?.el ? 'Τίποτα δεν ταιριάζει σε αυτό το φίλτρο.' : 'Nothing matches this filter.') : at === 'all' && last.results.length ? 'You left out everything this search found.' : ran && deaf(last) ? (cut(last) ? 'Check your connection, then search again.' : 'Nothing came back. Search again later.') : NONE[at], ran && at === 'all' && !last.results.length && !deaf(last) && apart()));
  };
  /** Nothing says the words side by side. Then a text may still have the things in them. */
  const apart = () => { const p = lastOf.phrases.find(x => parts(x).length < 2 && /\s/.test(x)), l = p && !lastOf.phrases.some(x => parts(x).length > 1) ? pieces(p, flatOf) : [], to = l.length > 1 ? l : (p || '').split(/\s+/).filter(w => naming(flatOf(w)).length).slice(0, 3); return to.length > 1 && lastOf.phrases.length < 6 && h('p', {}, h('button', { class: 'btn', type: 'button', onclick: () => { const from = base?.name === lastOf.name ? base : lastOf, m = { ...from, phrases: [...from.phrases, to.join(' + ')] }; box.value = toToml(m); keep(); search(m); aim('#name'); } }, `Look for ${to.map(x => `“${x}”`).join(' and ')} anywhere in a text`)); };
  /** Writes a change of the subject into the form and the manifest, and scores what is there again. */
  const change = (more, said) => { const from = base?.name === lastOf.name ? base : lastOf; if (from === lastOf && box.value && !known(box.value)) data.mine = box.value; const m = { ...from, ...more(from), ...(lastOf.also && { also: lastOf.also }) }; box.value = toToml(m); if (data.saved[m.name]) data.saved = save(data.saved, m.name, box.value); lastOf = m; last = { ...last, results: again(last.results, m) }; if (seen.has(m.name)) seen.get(m.name).last = last; keep(); render(); $('#name').focus({ preventScroll: true }); toast(said); };
  /** What the choices and the past runs say, with one button for each change. Nothing changes by itself. */
  const learned = () => {
    const marks = marksOf(last.name), ids = [...lastOf.sources, ...(lastOf.pages.length ? ['web'] : [])], rows = worth(data.ledger[last.name], marks, ids), w = hints(marks, lastOf), bad = rows.filter(r => r.advice), runs = Math.max(0, ...rows.map(r => r.runs));
    const add = (k, word, sign) => h('button', { class: 'pill', type: 'button', onclick: () => change(m => ({ [k]: [...m[k], word] }), k === 'prefer' ? `Results that mention “${word}” now fit better.` : `Results that mention “${word}” are now left out.`) }, `${sign} ${word}`);
    const drop = r => r.id !== 'web' && lastOf.sources.length > 1 && h('button', { class: 'btn sm', type: 'button', onclick: () => change(m => ({ sources: m.sources.filter(x => x !== r.id) }), `${r.name} is off for this subject. Turn it on again under “Narrow it down”.`) }, 'Stop asking it');
    fill(side, (w.prefer.length > 0 || w.exclude.length > 0) && h('div', { class: 'panel stack' }, h('h2', {}, 'From what you chose'), w.prefer.length > 0 && h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'You keep results that mention'), w.prefer.map(x => add('prefer', x, '+'))), w.exclude.length > 0 && h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'You leave out results that mention'), w.exclude.map(x => add('exclude', x, '−'))), h('p', { class: 'small muted' }, 'Press a word to prefer it or to leave it out. You find it under “Narrow it down”, where you can take it away again.')),
      bad.length > 0 && h('div', { class: 'note warn stack' }, bad.map(r => h('div', { class: 'row between' }, h('span', {}, h('b', {}, r.name), `. ${ADVICE[r.advice](r)}.`), drop(r)))));
    fill(brings, h('h3', {}, `What each source brings, after ${runs} ${runs === 1 ? 'search' : 'searches'}`), h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, ['Source', 'Found', 'Kept', 'Only here', 'Left out', 'Last found something'].map((x, i) => h('th', { class: i > 0 && i < 5 && 'r' }, x)))), h('tbody', {}, rows.map(r => h('tr', {}, h('td', {}, r.name), [r.found, r.kept, r.only, r.dropped].map(n => h('td', { class: 'r' }, nf(n))), h('td', {}, r.last ? day(r.last) : 'Never')))))), h('p', { class: 'small muted' }, 'Found counts everything a source returned in all searches, before it is sorted by how well it fits. Only here counts the kept results that no other source had.')); if (gist && gist.isConnected) gist.draw();
  };
  /** A work from the panel joins the kept results, as one that the search itself found would. */
  const found = x => { const item = { key: keyOf(x.url), url: x.url, title: x.title, about: `${x.year ? x.year + ', ' : ''}cited ${nf(x.cited)} ${x.cited === 1 ? 'time' : 'times'}`, date: null, weight: x.cited, source: 'openalex', sources: ['openalex'] }; data.marks = { ...data.marks, [last.name]: mark(marksOf(last.name), last.results.find(r => r.key === item.key) || { ...item, ...score(item, lastOf), why: ['shares its references with your subject'] }, 'keep') }; if (!store.set(data)) toast('This browser is not saving, so this choice is lost when you leave.'); draw(); learned(); pills(); };
  const told = () => { const runs = Math.max(0, ...Object.values(data.ledger[last.name] || {}).map(l => l.runs)); say(last.name, lastOf, ran && deaf(last) ? (cut(last) ? 'No source answered.' : silent(last)) : ran ? [brought(last, runs).map(([main, rest]) => [main && h('b', {}, main), rest]), since(last), silent(last)] : `What you kept${last.at ? `. You last searched for this on ${day(last.at.slice(0, 10))}` : ''}. Search again to see what is new.`); };
  /** The panel that reads on: it changes the results in place, so that nothing jumps while someone reads. */
  const name = last.name, own = () => (last?.name === name ? last : seen.get(name)?.last); // it reads on while another subject is open, and must not write into that one
  const deep = ran && !last.part && deepBox(lastOf, { at: last.at, results: () => own()?.results || [], set: (results, also, more, rows) => { const was = own(), r = was && { ...was, results, seen: Math.max(was.seen, more), lanes: reached(was.lanes, rows) }; if (!r) return; if (seen.has(name)) { Object.assign(seen.get(name), { last: r, also }); stay(name); } if (was !== last) return; last = r; lastOf = { ...lastOf, also }; looked(r); redraw(true); },
    known: keys => { data.known = { ...data.known, [name]: noted(keys, data.known[name]) }; store.set(data); },
    adopt: names => { const { also, ...from } = base?.name === lastOf.name ? base : lastOf, m = { ...from, phrases: [...new Set([...from.phrases, ...names])].slice(0, 6) }; box.value = toToml(m); if (data.saved[m.name]) data.saved = save(data.saved, m.name, box.value); keep(true); toast('From now on every search of this subject uses these names too. You find them in the field on top.'); } });
  /** A link that the visitor brought. It is kept like a result, and a change of the subject counts from the next search on. */
  const missed = missedBox(lastOf, { at: last.at, results: () => last.results, marks: () => marksOf(last.name), change: fix => change(m => mend(m, fix), 'Your subject is changed. Press Search to see what it brings now.'), keep: r => { if (marksOf(last.name)[r.key]?.v !== 'keep') data.marks = { ...data.marks, [last.name]: mark(marksOf(last.name), last.results.find(x => x.key === r.key) || r, 'keep') }; if (!store.set(data)) toast('This browser is not saving, so this choice is lost when you leave.'); draw(); learned(); pills(); } });
  const file = () => lined().map(({ full, ...r }) => ({ ...r, kept: marksOf(last.name)[r.key]?.v === 'keep' })), take = (name, onclick, title) => h('button', { class: 'ask-it', type: 'button', title, onclick }, name);
  /** What else can be asked about the subject: one question at a time opens over the list. A question that needs no more words is asked at once. */
  const roots = rootsBox(lastOf, { state: u => (marksOf(last.name)[keyOf(u)]?.v === 'keep' ? 'kept' : last.results.some(x => x.key === keyOf(u)) ? 'found' : ''), keep: found }), gist = last.results.length > 2 && gistBox(lastOf, { results: () => view(last.results, marksOf(last.name)).all, count: x => { const w = wanted(x); return w && !w.told ? through(view(last.results, marksOf(last.name))[show], w, { where }).rows.length : 0; }, find: x => { find = sift.value = x; draw(); fit.scrollIntoView({ block: 'center', behavior: glide() }); list.querySelector('a')?.focus({ preventScroll: true }); } }), more = [['gist', 'What do they say?', gist], ['trend', 'Is it growing?', trendBox(lastOf), true], ['who', 'Who is behind it?', whoBox(lastOf), true], ['roots', 'What is it built on?', roots, true], ['taken', 'Was anything retracted?', takenBox(lastOf), true], ['deep', 'Is this everything?', deep], ['missed', 'Something missing?', missed], ['brings', 'What does each source bring?', data.ledger[last.name] && brings]].filter(x => x[2]);
  const ask = (at, near) => { asking = at; for (const b of asks.querySelectorAll('[data-ask]')) b.setAttribute('aria-expanded', b.dataset.ask === at); const x = more.find(x => x[0] === at); x?.[2].draw?.(); fill(answer, x && [x[2], h('button', { class: 'quiet', type: 'button', onclick: () => { ask(null); (wide.matches ? asks.querySelector(`[data-ask=${at}]`) : asks.firstChild).focus({ preventScroll: true }); } }, 'Close this answer')]); if (x?.[3]) x[2].querySelector(':scope > .row.between > button')?.click(); answer.setAttribute('aria-label', x ? x[1] : ''); if (x && near) { if (!wide.matches) asks.open = false; answer.scrollIntoView({ block: 'nearest', behavior: glide() }); answer.focus({ preventScroll: true }); } };
  const asks = h('details', { class: 'side', open: wide.matches }, h('summary', {}, h('span', {}, 'Ask about it', too)), h('div', {}, more.map(([id, name]) => h('button', { class: 'ask-it', type: 'button', 'data-ask': id, 'aria-expanded': 'false', onclick: () => ask(asking === id ? null : id, true) }, name)),
    takes));
  fill(takes, h('p', {}, 'Take the list with you'), take('Copy for Claude', forClaude, 'A reading list of the results on the screen, with a question for Claude'), take('Spreadsheet (CSV)', () => download('argus-results.csv', toCsv([['score', 'date', 'title', 'url', 'sources', 'why', 'new', 'kept', 'about the same as', 'to know'], ...file().map(r => [r.score, r.date, r.title, r.url, r.sources.join(' '), r.why.join('; '), r.fresh ? 'yes' : 'no', r.kept ? 'yes' : 'no', r.with || '', (r.notes || []).map(n => n.text).join('; ')])]), 'text/csv')), take('Data file (JSON)', () => download('argus-results.json', JSON.stringify({ ...last, results: file() }, null, 2), 'application/json')), tie);
  fill($('#results'), h('div', { class: 'duo' }, h('aside', { class: 'rail', 'aria-label': 'About this subject' }, side, asks), h('div', { class: 'list' }, h('h2', { class: 'vh' }, 'Results'), h('div', { class: 'tools' }, seg, caution, sift), answer, fit, list))); refine = text => { const p = wanted(text)?.panel, own = more.some(x => x[0] === p); find = sift.value = own ? '' : text; draw(); if (own) return ask(p, true); sift.scrollIntoView({ block: 'center', behavior: glide() }); (desk.matches ? sift : list.querySelector('a') || $('#name')).focus({ preventScroll: true }); }; redraw = whole => { told(); if (whole) { draw(); learned(); } }; redraw(true); ask(more.some(x => x[0] === asking) ? asking : null);
}
const wide = matchMedia('(min-width:1001px)'); wide.onchange = () => { const s = $('.side'); if (s) s.open = wide.matches; };

const verdict = u => { const c = checkUrl(u); return c.ok ? [h('span', { class: 'tag good' }, 'Allowed'), ' ', h('span', { class: 'mono small' }, c.url)] : [h('span', { class: 'tag bad' }, 'Refused'), ' ', c.why]; };
const g = () => fill($('#gout'), verdict($('#gurl').value)); $('#gurl').oninput = g; g();
fill($('#gtable'), ['https://example.org/', 'http://2130706433/', 'http://0177.0.0.1/', 'http://[::ffff:10.0.0.1]/', 'http://169.254.169.254/latest/meta-data/', 'http://127.0.0.1.nip.io/', 'file:///etc/passwd', 'http://printer/'].map(u => h('tr', {}, h('td', { class: 'mono small' }, u), h('td', {}, verdict(u)))));
fill($('#etable'), Object.entries(ERRORS).map(([k, v]) => h('tr', {}, h('td', { class: 'mono small' }, k), h('td', {}, v))));
const wakes = $('#fWake'); wakes.checked = !data.asleep; wakes.onchange = () => { data.asleep = !wakes.checked; store.set(data); if (wakes.checked && !first()) wake(parse()); };
pills(); if (first()) form(EMPTY); else if (box.value) { const m = parse(); form(m); if (m) say(m.name, m); }
for (const [n, x] of await recall()) seen.set(n, { ...x, last: { ...x.last, results: rejoined(x.last.results) } });
addEventListener('hashchange', () => route(true)); route();
// A link such as /argus/?q=news about coffee, from tSearch, searches at once.
const wish = new URLSearchParams(location.search).get('q')?.trim().slice(0, 120); if (wish) { history.replaceState(null, '', location.pathname + '#new'); route(); F.phrases.value = wish; for (const type of ['input', 'change']) F.phrases.dispatchEvent(new Event(type)); $('#form').requestSubmit(); }
// Words that were typed and not searched wait on the start screen. Only they are written, because another tab may have stored newer results.
addEventListener('pagehide', () => { if (box.value && !known(box.value)) store.set({ ...store.get(), mine: box.value }); });
