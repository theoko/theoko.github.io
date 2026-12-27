if (!document.querySelector('.site-bar')) throw new Error('module script: this page is older than its files');
import { $, $$, h, fill, toast, download } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js'; import { dayOf } from '../assets/lib/day.js';
import { address, readRepo, ASIDE, WANT, NAME_ONLY } from './github.js';
import { holesBox } from './holes-box.js';
import { OS, readProject, guideAsks, plan, script, ask, promptFix } from './planner.js'; import { undo, undoScript, warn } from './undo.js';
import { SLUGS, probe, readProbe, support } from './doctor.js';
import { TOOLS, checkOf, intoPath } from './registry.js'; import { same, WHOLE } from './move.js'; import { having } from './goals.js'; import { FEW, asked, catalog, owner, short } from './catalog.js';
import { readGuide, forOs, envFile, SAMPLE } from './guide.js';
import { explain, isError, SAMPLE as BROKEN } from './errors.js'; import { whereIn } from './where.js';
import { projectFiles, zip } from './files.js'; import { editorFiles, putInto } from './tasks.js';
import { FIRST, isLinux, typed } from './linux.js'; import { clashes, typing } from './start.js';
import { MODELS, ollamaModels, ollamaChat, browserChat, forget } from './ai.js';
import { adding, kind, leftOut, meant, undecided, understand, wanted, without } from './sentence.js'; import { job, setUpOn, work } from './jobs.js'; import { near } from './near.js'; import { comes, copied, debian, extras, lasting, parts, reason, wants } from './sheet.js';

const ua = navigator.userAgentData?.platform || navigator.platform || navigator.userAgent, mac = /mac|iphone|ipad/i.test(ua); const KEEP = 'dev-env-ai:system', SAID = 'dev-env-ai:sentence', kept = (() => { try { return localStorage.getItem(KEEP); } catch { return null; } })(); let os = Object.hasOwn(OS, kept ?? '') ? kept : /win/i.test(ua) || /android/i.test(navigator.userAgent) ? 'win' : mac ? 'mac' : /fedora/i.test(navigator.userAgent) ? 'fedora' : 'linux';
const calm = matchMedia('(prefers-reduced-motion:reduce)'), small = matchMedia('(max-width:900px)'), mouse = matchMedia('(hover:hover) and (pointer:fine)'), many = (n, one, more = one + 's') => `${n} ${n === 1 ? one : more}`;
const btn = (label, onclick, look = ' sm', more) => h('button', { class: 'btn' + look, type: 'button', onclick, ...more }, label), away = (href, label) => h('a', { href, target: '_blank', rel: 'noopener' }, label);
const copy = async (s, el) => { try { await navigator.clipboard.writeText(s); toast(el ? 'Αντιγράφηκε.' : 'Copied.'); } catch { toast(el ? 'Η αντιγραφή δεν επιτρέπεται εδώ. Διάλεξε το κείμενο.' : 'Copying is blocked here. Select the text instead.'); } };
/** Commands with a button that copies them. A long one goes on in the next line, a little to the right, so that it is not taken for two. */
const box = (c, cut) => h('div', { class: 'cmd' }, h('pre', {}, c.split('\n').map((l, i) => [i ? '\n' : '', h('span', {}, cut(l))])), btn('Copy', () => copy(c), ' sm', { 'aria-label': `Copy: ${c.split('\n')[0].slice(0, 60)}` })), cmd = c => box(c, l => (/ /.test(l) ? words(l) : l)), code = c => box(c, l => l);
const and = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l.join('')), unrun = n => (n === 1 ? 'This page does not run it.' : 'This page runs none of them.');
/** For a press that takes a while: a second one does nothing, and the button keeps the focus, which a disabled one would lose. */
const once = f => async e => { const b = e.currentTarget; if (b.getAttribute('aria-disabled') === 'true') return; b.setAttribute('aria-disabled', 'true'); try { await f(e); } finally { b.removeAttribute('aria-disabled'); } };
/** How somebody starts a script that is saved. Windows runs no script file without being told to. */
const runs = name => [h('p', {}, 'Run it in the folder where you saved it. The first line goes to Downloads, if your browser saves there:'), cmd(os === 'win' ? `cd $HOME\\Downloads\npowershell -ExecutionPolicy Bypass -File .\\${name}` : `cd ~/Downloads\nbash ${name}`)];
/** Every step is written down, so nothing happens unseen. */
const lines = [], log = line => { lines.push(h('div', {}, h('span', {}, new Date().toLocaleTimeString('en-GB')), line)); if (lines.length > 200) lines.shift(); fill($('#log'), lines); $('#log').scrollTop = 1e6; };

// ---------- the pages ----------
// got: what each page shows on the right, a plan or a function that writes something else there. A page without a result shows its FIRST_LOOK.
const PAGES = ['setup', 'project', 'guide', 'error', 'computer', 'model'], got = {}, TITLE = document.title; let at = '', cur = null, text = '', noted = '', found = null, ends = null, link = ''; // found: what the visitor's own terminal said is installed. link: the address of the project that was read
/** The page that the address names. A project in the query opens its page, unless the address names another one. */
const here = () => { const p = location.hash.slice(1); return PAGES.includes(p) ? p : new URLSearchParams(location.search).get('repo') ? 'project' : 'setup'; };
function draw() { const x = got[at] || FIRST_LOOK[at]; cur = null; fill($('#more')); if (typeof x === 'function') x(); else { cur = x; show(); } }
function go(p) {
  const first = !at; if (p === at) return; at = p; hush(); shown ||= !first; for (const s of $$('[data-page]')) s.hidden = s.dataset.page !== p; for (const a of $$('#pages a, #toModel')) { if (a.hash === '#' + p) { a.setAttribute('aria-current', 'page'); if (small.matches) document.fonts.ready.then(() => a.scrollIntoView({ block: 'nearest', inline: 'center' })); } else a.removeAttribute('aria-current'); }
  document.title = p === 'setup' ? TITLE : `${$(`header a[href="#${p}"]:not(.site-mark)`).textContent} — Dev Env AI`; draw(); if (first) return; scrollTo(0, 0); if (mouse.matches) $(`[data-page=${p}] [data-main]`).focus({ preventScroll: true });
}
const visit = p => { if (p === at) return; history.pushState(null, '', p === 'project' && link ? link : location.pathname + '#' + p); go(p); };
/** Follows the address: a link in the bar, the way back, or a project that somebody sent. */
function route() {
  const p = here(), q = new URLSearchParams(location.search), r = q.get('repo'), b = q.get('branch'); go(p); if (p !== 'project') { if (r) history.replaceState(null, '', location.pathname + location.hash); return; }
  if (r && location.search !== link) repo(r + (b ? `/tree/${b}` : '')); else if (link) history.replaceState(null, '', link);
}
/** On a phone the result stands under the field, so bring it into view. */
const toSheet = () => { if (small.matches) $('#sheet').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); };
for (const [k, n] of Object.entries(OS)) $('#os').append(h('button', { type: 'button', 'data-os': k, 'aria-label': n, onclick: () => { own = null; setOs(k); try { localStorage.setItem(KEEP, k); } catch { /* without storage the page guesses again next time */ } } }, { linux: ['Ubuntu', h('span', {}, ' or Debian')], arch: ['Arch', h('span', {}, ' Linux')] }[k] || n));
/** Another system. What the terminal printed counts only for the one that it names. */
function setOs(k) { os = document.body.dataset.os = k; const r = readProbe($('#printed').value); found = r?.os === k ? r : null; if (!got.computer?.bare) { if (found) got.computer = pc; else delete got.computer; } for (const b of $$('#os button')) b.setAttribute('aria-pressed', b.dataset.os === k); $('#probe').textContent = probe(os); $('#term').textContent = shell(); $('#open').textContent = terminal(); if (!at) return; if (at === 'setup' && field.value) type(); else draw(); }

// ---------- the sheet ----------
/** What is on this computer. A plan for another one starts from nothing. */
const mine = c => (c.bare ? null : found);
/** What a terminal is and how to open it, for somebody who has never seen one. */
const terminal = () => `${os === 'win' ? 'PowerShell' : 'The terminal'} is the window that takes written commands. ${{ mac: 'Press ⌘ and the space bar, type “Terminal” and press Enter.', win: 'Press the Windows key, type “PowerShell” and press Enter.', linux: 'Press Ctrl+Alt+T, or look for “Terminal” among your apps.' }[os] || 'Look for “Terminal” or “Console” among your apps.'}`;
const shell = () => (os === 'win' ? 'PowerShell' : 'the terminal'), file = () => (os === 'win' ? 'setup.ps1' : 'setup.sh'), look = c => plan(c.guide ? { ...c, project: c.guide.sections.flatMap(s => s.commands).filter(x => !x.risk).map(x => forOs(x.cmd, os)) } : c, os, mine(c)?.have), place = u => { const { host, hostname, pathname } = new URL(u); return host.replace('www.', '') + (hostname === 'localhost' && pathname !== '/' ? pathname : ''); }; /** A command that is too long goes on in the next line between two words, never inside “--exact”. */
const words = c => c.split(' ').map((w, i) => [i ? ' ' : '', h('span', {}, w)]); let seen = new Set(), stood = null, ids = [];
const strip = eg => h('p', { class: 'eg-of' }, eg);
/** Writes the parts of a plan. A line that stood there before stays as it is, and only what is new comes in with a movement. eg: this is an example, and what it stands for. */
function sheet(c, eg = '') {
  const p = look(c), all = parts(p, c, mine(c)?.have), now = new Set(), n = all.flatMap(x => x.lines).filter(l => l.run != null).length, lead = all.findIndex(x => x.lines.some(l => l.run != null)), top = c.bare ? 'bare' : eg; let fresh = 0;
  for (const x of all) for (const l of x.lines) { let k = x.title + '|' + (l.run ?? l.text ?? '#' + l.note); while (now.has(k)) k += '+'; now.add(l.key = k); } const left = c.said != null && !eg ? undecided(c) : []; for (const g of left) now.add('?' + g.name); ids = c.tools; text = script(p);
  if (stood !== top || now.size !== seen.size || [...now].some(k => !seen.has(k))) {
    fill($('#said'), eg && eg !== true && strip(eg), c.bare && strip(['For another computer, with the tools of this one. ', btn('Back to this one', () => { delete got.computer; setOs(readProbe($('#printed').value).os); $('#said').focus({ preventScroll: true }); }, ' link')]), left.map(g => h('section', { class: 'part' }, choices(g))), all.map((x, i) => { const take = copied(x, os); return h('section', { class: 'part' }, h('header', {}, h('b', { 'aria-hidden': 'true' }, i + 1), h('h2', {}, x.title), take && btn('Copy', () => copy(take), i === lead && !eg ? ' sm primary' : ' sm', { 'aria-label': `Copy: ${x.title}` })), h('pre', { class: 'lines' }, x.lines.map(l => { const old = seen.has(l.key); return h('span', { class: `${l.run != null ? 'run' : l.text != null ? 'raw' : ''}${old ? '' : ' new'}`, style: !old && `--n:${Math.min(fresh++, 14)}` }, l.run != null ? words(l.run) : l.text ?? l.note, l.href && [' ', away(l.href, place(l.href))]); }))); }));
    if (fresh && at === 'setup' && !calm.matches) $('#dash').animate([{ left: '-48px' }, { left: '100%' }], { duration: 450, easing: 'cubic-bezier(.4,0,.2,1)' }); seen = now; stood = top;
  }
  $('#count').setAttribute('aria-live', eg ? 'off' : 'polite'); foot(n ? `${many(n, 'command')} to paste in ${shell()}. ${unrun(n)}` : 'This page runs no command.', p.steps.length > 0); $('#save span').textContent = `Download ${file()}`; peek(eg ? 0 : n); return p;
}
/** On a phone the commands stand under the names, so a line over them says how many there are. */
const peek = (n, el) => { const p = $('#peek'); p.hidden = !n; if (n) { p.firstChild.textContent = el ? (n === 1 ? '1 εντολή' : `${n} εντολές`) : many(n, 'command'); p.lastChild.textContent = el ? 'Δες' : 'See them'; } };
const foot = (said, saves = false) => { if ($('#count').textContent !== said) $('#count').textContent = said; $('#save').hidden = !saves; };
/** Writes something into the sheet that is not a plan: a message, an explanation, a table or the answer of a model. */
const forgetSheet = () => { seen = new Set(); stood = null; ids = []; text = ''; $('#peek').hidden = true; };
function tell(said, ...kids) { forgetSheet(); $('#count').setAttribute('aria-live', 'polite'); fill($('#said'), h('div', { class: 'words' }, kids)); $('#said').scrollTop = 0; foot(said); }
const save = () => { download(file(), text, 'text/plain'); log(`Downloaded ${file()}`); }; $('#save').onclick = () => { if (wait) land(); save(); }; $('#peek button').onclick = toSheet;

// ---------- the sentence ----------
const EXAMPLES = ['A Django site with PostgreSQL', 'React front end with a Go API and Redis', 'Install Node.js and npm', 'I want to install Docker'], field = $('#what'), skip = new Set(), chips = []; let rest = 0, wait = 0, shown = false, about = []; // skip: tools that the visitor took out of the plan. about: the names that stood in the sentence then. shown: the example has run
/** The plan for a sentence. When it needs the daily list of versions, the page asks for that, and draws the plan once more when it is there. */
const planned = q => { const c = wanted(q, os, { ends, today: dayOf(), skip }); if (c.waits) dates(); return c; };
/** The names that stand in a sentence. One with none of those from before is about something else, so what was taken out of the old plan is in the new one. */
const namesIn = d => d.at.map(x => x[2]);
/** Draws the line under the words that the page knows. */
function mark(q, places, caret) { const out = []; let i = 0; for (const [a, b] of places) { out.push(q.slice(i, a), h('mark', {}, q.slice(a, b))); i = b; } fill($('#ghost'), out, q.slice(i), caret && h('i'), '\u200b'); }
/** The line over the names. It says what a “without” has left out, and asks about a word that looks like a slip, once the typing rests. */
const hint = (out, m) => { const p = $('#orPick'), text = m ? `Did you mean ${m.name}?` : out.length ? `Left out: ${and(out)}` : 'Or press what you need'; if (p.textContent !== text) fill(p, m ? ['Did you mean ', btn(m.name, () => { const q = field.value; field.value = q.slice(0, m.from) + m.name + q.slice(m.to); type(); (mouse.matches ? field : $('#said')).focus({ preventScroll: true }); }, ' link'), '?'] : text); };
/** The ways to reach a goal that the sentence leaves open, with what speaks for each. The page takes none by itself. The one that is pressed goes into the sentence. */
const choices = g => [h('h2', {}, `What would you like for ${g.name}?`), h('ul', { class: 'ways' }, g.ways.map(w => h('li', {}, btn(w.way, () => { log(`${w.way}, for ${g.name}`); field.value = (cur?.tools.length ? adding : having)(field.value, w.way); type(); land(); $('#said').scrollTop = 0; $('#said').focus({ preventScroll: true }); }, ''), h('span', {}, w.why)))), g.note && h('p', { class: 'small muted' }, g.note)];
/** Names that the page has no commands for, with the way to their own instructions. */
const unknown = (l, el) => h('p', {}, el ? `Η σελίδα δεν έχει ελεγμένες εντολές για ${l.map(o => o.name).join(', ')}. Οι δικές ${l.length > 1 ? 'τους' : 'του'} οδηγίες: ` : `This page has no checked commands for ${and(l.map(o => o.name))}. ${l.length > 1 ? 'Their own instructions' : 'Its own instructions'}: `, l.map((o, i) => [i ? ', ' : '', away(o.link, o.name)]), '.');
/** What the page makes of a text that is no wish. Enter does the same as the button. */
const OTHER = {
  repo: ['That is a project on GitHub', 'The page can read which tools it needs. Your browser then asks GitHub for its files.', 'Read it', q => { visit('project'); repo(q); }],
  error: ['That is an error message', 'It has a page of its own, with the reason and the commands that fix it.', 'Explain it', q => { $('#failed').value = q; readError(); visit('error'); }],
  guide: ['That is a whole guide', 'It has a page of its own, with the steps in order.', 'Get the steps', q => { $('#pasted').value = q; readIt(); visit('guide'); }],
  unknown: ['Nothing from the list yet', 'Name the languages, frameworks or databases you want, for example “Flask with SQLite”. For anything unusual, ask an AI model on your own computer.', 'Ask the AI model', q => toModel(q)],
};
const GREEK = ['Τίποτα από τη λίστα ακόμη', 'Γράψε τις γλώσσες, τα frameworks ή τις βάσεις που θέλεις, για παράδειγμα «Flask με SQLite». Για κάτι ασυνήθιστο, ρώτα ένα μοντέλο AI στον δικό σου υπολογιστή.', 'Ρώτα το μοντέλο AI', q => toModel(q)];
/** A link can bring a sentence: ?ask=… stays in the address until somebody changes it, so that the link can be sent on. */
const brought = () => (new URLSearchParams(location.search).get('ask') || '').trim().slice(0, 300);
/** The sentence on the left, the commands on the right, at every key. The long version below follows when the typing rests. */
function type() {
  clearTimeout(rest); shown = true; if (brought() && brought() !== field.value.trim()) history.replaceState(null, '', location.pathname + location.hash); try { sessionStorage.setItem(SAID, field.value.trim()); } catch { /* without storage a reload empties the field */ } const q = field.value; if (hears(q)) return; const k = kind(q), d = understand(/wish|unknown/.test(k) ? q : ''); $('#form').classList.toggle('eg', !q); $('#eg').hidden = !!q; $('#clear').hidden = !q; mark(q, d.at); for (const [b, n] of chips) b.setAttribute('aria-pressed', asked(n, d));
  if (k === 'empty') { skip.clear(); hint([]); delete got.setup; later(draw); return; } if (k === 'wish' && skip.size && !namesIn(d).some(n => about.includes(n))) skip.clear(); const c = k === 'wish' && planned(q); hint([...leftOut(q, d), ...(c.out || [])]); const lost = () => (k === 'job' ? reply(job(q)) : other(k)); got.setup = c || lost; if (stood === true) { fill($('#said')); forgetSheet(); foot('This page runs no command.'); } if (!c) fill($('#more'));
  // A half typed word waits for a moment, so that nothing comes and goes: "R" on the way to "React", or "postgres" on the way to "PostgreSQL", which would take its commands away.
  later(() => (c ? sheet(c) : lost()), c ? (/(^|[\s,;&+])[rc]$/i.test(q) || ids.some(id => !c.tools.includes(id)) ? 260 : 0) : k === 'unknown' ? 700 : k === 'job' ? 260 : 0); rest = setTimeout(land, 700);
}
/** Draws now, or after a while with what is right by then. More keys do not put it off. */
let next = null; const later = (f, ms = 0) => { next = f; if (ms) { wait ||= setTimeout(() => { wait = 0; next(); }, ms); return; } clearTimeout(wait); wait = 0; f(); };
function other(k) {
  const lost = k === 'unknown', d = lost && understand(field.value), left = lost ? undecided(d) : [], names = lost ? d.others : [], el = /[α-ωά-ώ]/i.test(field.value), close = lost && !names.length ? near(field.value, left.length ? { least: 0.7 } : {}).map(x => x.row.title[el ? 1 : 0]) : [], greek = lost && el && !left.length, L = (en, gr) => (greek ? gr : en), [title, said, label, act] = greek ? GREEK : OTHER[k], shows = [k, greek ? 'el' : 'en', ...left, ...names, ...close].map(x => x.name || x).join('|'); if ($('#said > .words')?.dataset.shows === shows) return;
  if (left.length) log(`No tool named. The request is about ${and(left.map(g => g.name))}`);
  tell(L('This page runs no command.', 'Η σελίδα δεν εκτελεί καμία εντολή.'), left.map(g => h('article', {}, choices(g))), close.length > 0 && h('article', { lang: el ? 'el' : null }, h('h2', {}, el ? 'Μήπως εννοείς κάτι από αυτά;' : 'Do you mean one of these?'), h('ul', { class: 'ways' }, close.map(t => h('li', {}, btn(t, () => { log(t); say(t); }))))), h('article', { lang: greek ? 'el' : null }, h('h2', {}, left.length || close.length ? L('Something else in mind?', 'Έχεις κάτι άλλο στο μυαλό σου;') : names.length ? L('Not on the list of this page', 'Δεν είναι στη λίστα της σελίδας') : title), names.length > 0 && unknown(names, greek), h('p', { class: 'muted' }, said), h('div', {}, btn(label, () => act(field.value.trim()), lost ? '' : ' primary')), lost && !left.length && !close.length && [h('p', { class: 'muted small' }, L('Or start with one of these:', 'Ή ξεκίνα με ένα από αυτά:')), h('div', {}, EXAMPLES.map(x => h('div', {}, btn(x, () => say(x), ' link'))))])); $('#said > .words').dataset.shows = shows;
}
/** The answer to a sentence that asks for something else than an installation. In Greek when the sentence is. */
function reply(j) {
  const w = work(j, os, found?.have), { el } = j, L = (en, gr) => (el ? gr : en), shows = JSON.stringify([os, w]); if ($('#said > .words')?.dataset.shows === shows) return; const n = w.parts.flatMap(p => p.lines).filter(l => l.run != null).length, lang = el ? 'el' : null, up = (name, look = '') => btn(L(`Set up ${name}`, `Εγκατάσταση: ${name}`), () => say(name), look);
  log(w.title || w.parts.map(p => p.title).join(', ')); forgetSheet(); const lead = w.parts.findIndex(p => p.lines.some(l => l.run != null)), plainly = w.parts.filter(p => p.text);
  fill($('#said'), h('div', { class: 'words', lang, 'data-shows': shows }, w.title && h('h2', {}, w.title), w.say.map(s => h('p', { class: 'muted' }, s)), plainly.map((p, i) => h('article', {}, h('h2', {}, p.title), h('p', {}, p.text), (p.set || p.ask) && h('div', {}, p.set ? up(short(p.set), plainly.length === 1 && !i ? ' primary' : '') : btn(p.ask, () => say(p.ask), plainly.length === 1 ? ' primary' : '')))), (w.go || w.add.length > 0) && h('div', { class: 'row' }, w.add.map(a => up(short(a))), w.go && btn(L('Ask all tools at once', 'Ρώτα όλα τα εργαλεία μαζί'), () => visit(w.go), n ? '' : ' primary')), w.from && h('p', { class: 'small muted' }, L('The manual: ', 'Οι οδηγίες: '), away(w.from[1], w.from[0]))),
    w.parts.filter(p => p.lines.length).map((p, i) => { const c = p.lines.map(l => l.run).filter(l => l != null).join('\n'); return h('section', { class: 'part', lang }, h('header', {}, !w.loose && w.parts.length > 1 && h('b', { 'aria-hidden': 'true' }, i + 1), h('h2', {}, p.title), c && btn(L('Copy', 'Αντιγραφή'), () => copy(c, el), i === lead ? ' sm primary' : ' sm', { 'aria-label': `${L('Copy', 'Αντιγραφή')}: ${p.title}` })), h('pre', { class: 'lines' }, p.lines.map(l => h('span', { class: l.run != null ? 'run' : null }, l.run != null ? words(l.run) : l.note, l.href && [' ', away(l.href, place(l.href))])))); }));
  $('#count').setAttribute('aria-live', 'polite'); foot(!n ? L('This page runs no command.', 'Αυτή η σελίδα δεν εκτελεί εντολές.') : el ? `${n === 1 ? '1 εντολή' : `${n} εντολές`} για ${os === 'win' ? 'το PowerShell' : 'το τερματικό'}. Η σελίδα δεν εκτελεί ${n === 1 ? 'την εντολή' : 'καμία'}.` : `${many(n, 'command')} to paste in ${shell()}. ${unrun(n)}`); peek(n, el);
}
/** The system that a sentence names, “on Windows”, is the one that the commands are for, as long as the sentence names it. A press on another one counts more. */
let told = '', own = null;
function hears(q) { const on = job(q)?.on || setUpOn(q); if (on === told) return false; told = on; const to = on === 'any' ? (isLinux(os) ? os : 'linux') : on || own; own = on ? own ?? os : null; if (!to || to === os) return false; setOs(to); return true; }
const hush = () => { clearTimeout(rest); clearTimeout(wait); wait = 0; };
function land() { hush(); if (at !== 'setup' || !got.setup) return; if (/wish|unknown/.test(kind(field.value))) hint([...leftOut(field.value, understand(field.value)), ...(got.setup.out || [])], meant(field.value)); draw(); }
/** Enter: a wish is complete already, so the next step is to copy, unless a word looks like a slip. Everything else goes to its own page. */
function enter() { const q = field.value.trim(), k = kind(q); if (k === 'empty') return toast('Say first what you want to build.'); if (!/wish|unknown|job/.test(k)) return OTHER[k][3](q); land(); const slip = $('#orPick button'); if (small.matches) { field.blur(); if (!slip) toSheet(); } else (slip || $('#said .primary, #said .btn'))?.focus(); }
const say = q => { visit('setup'); skip.clear(); field.value = q; type(); };
field.oninput = type; field.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); enter(); } }; $('#form').onsubmit = e => { e.preventDefault(); enter(); }; $('#clear').onclick = () => { field.value = ''; type(); field.focus(); };
/** A name that is pressed goes into the sentence, and out of it when it is pressed again. So there is only one place that says what gets installed. */
const chip = n => { const b = h('button', { class: 'chip', type: 'button', title: short(n) === n ? null : n, 'aria-pressed': 'false', onclick: () => { const q = /wish|unknown/.test(kind(field.value)) ? field.value : '', id = owner(n); skip.delete(id); field.value = asked(n, understand(q)) ? without(q, id) : adding(q, short(n)); type(); } }, short(n)); chips.push([b, n]); return b; };
fill($('#chips'), FEW.map(chip), h('details', { class: 'all' }, h('summary', {}, `All ${catalog().flatMap(g => g.items).length}`), catalog().map(g => h('div', { class: 'shelf', role: 'group', 'aria-label': g.name }, h('h2', {}, g.name), h('div', { class: 'chips' }, g.items.map(chip))))));
/** Nobody has typed yet, so the page shows what it does with a real example. It types it once, and stops at the first key, click or press. */
function example() {
  const s = EXAMPLES[0]; let known = []; const put = n => { const q = s.slice(0, n), c = planned(q); if (n === s.length || !ids.some(id => !c.tools.includes(id))) { known = understand(q).at; sheet(c, true); } mark(q, known, n < s.length); }; if (shown || calm.matches || document.hidden) { shown = true; return put(s.length); }
  let n = 0; const key = () => { if (at !== 'setup' || field.value) return; if (shown) n = s.length; put(n); if (n < s.length) { n++; setTimeout(key, n === 1 ? 900 : 52); } else shown = true; }; key();
}
field.placeholder = EXAMPLES[0]; field.onfocus = () => { shown = true; };

const FIRST_LOOK = {
  setup: () => (field.value.trim() ? type() : example()),
  project: () => sheet(needs([['package.json', '{}'], ['requirements.txt', ''], ['Dockerfile', '']].map(([path, text]) => ({ path, text }))), 'An example, for a folder with package.json, requirements.txt and a Dockerfile'),
  guide: () => sheet(fromGuide(readGuide(SAMPLE)), 'An example, from the guide in the field'),
  error: () => fix(BROKEN, true),
  computer: () => { tell('It asks, and changes nothing.', h('h2', {}, 'What the command asks'), h('pre', { class: 'lines' }, TOOLS.map(t => checkOf(t, os)).filter(Boolean).map(run => h('span', { class: 'run' }, words(run))))); },
  model: () => setup(),
};

// ---------- the palette ----------
const COMMANDS = () => [['Set up software', () => { visit('setup'); field.focus(); }], ['Open a project folder', () => $('#folder').click()], ['Read a project on GitHub', () => { visit('project'); $('#repo').focus(); }], ['Follow a setup guide', () => { visit('guide'); $('#pasted').focus(); }], ['Fix an error', () => { visit('error'); $('#failed').focus(); }], ['Check my computer', () => { visit('computer'); $('#copyProbe').focus(); }], ['Choose an AI model', () => { visit('model'); $('#engine').focus(); }], ...(cur?.holes ? [['Look for known security holes', () => { cur.holes.scrollIntoView({ block: 'nearest' }); cur.holes.querySelector('button')?.focus(); }]] : []), ...Object.entries(OS).filter(([k]) => k !== os).map(([k, n]) => [`Switch to ${n}`, () => setOs(k)]), ...(text ? [[`Download ${file()}`, save], [`Copy ${file()}`, () => copy(text)]] : []), ['Show what this page did so far', () => { $('.foot details').open = true; $('#log').focus(); }], ...($('#undo') ? [['Take it all away again', () => { const d = $('#undo'); d.open = true; d.scrollIntoView({ block: 'nearest' }); d.querySelector('summary').focus({ preventScroll: true }); }]] : []), ['Start over', () => { turn++; for (const k of PAGES) delete got[k]; for (const t of $$('.ask textarea, #repo')) t.value = ''; found = null; link = ''; go('setup'); history.replaceState(null, '', location.pathname); type(); }]];
function palette() {
  $('dialog')?.close(); let on = 0, items = []; const ul = h('ul', { role: 'listbox', id: 'pl', 'aria-label': 'Actions' }), inp = h('input', { type: 'text', role: 'combobox', 'aria-controls': 'pl', 'aria-expanded': 'true', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Action', placeholder: 'Type an action, or say what to install' }), d = h('dialog', { 'aria-label': 'All actions' }, inp, ul);
  const run = i => { const f = items[i]?.[1]; d.close(); f?.(); }, show = () => { [...ul.children].forEach((li, i) => { li.setAttribute('aria-selected', i === on); if (i === on) { li.scrollIntoView({ block: 'nearest' }); inp.setAttribute('aria-activedescendant', li.id); } }); };
  const list = () => { const q = inp.value.trim().replace(/^>\s*/, ''), w = q.toLowerCase(), cmds = COMMANDS().filter(c => w.split(/\s+/).every(x => c[0].toLowerCase().includes(x))), wish = w ? [[`Set up: ${q}`, () => { say(q); enter(); }]] : EXAMPLES.map(x => [x, () => say(x), 'example']); items = [...cmds, ...(!w || !cmds.length || kind(q) === 'wish' ? wish : [])]; on = 0; fill(ul, items.map(([n, , more], i) => h('li', { role: 'option', id: `pl${i}`, onclick: () => run(i), onpointermove: () => { if (on !== i) { on = i; show(); } } }, n, more && h('small', {}, more)))); show(); };
  inp.oninput = list; inp.onkeydown = e => { const m = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (m) { e.preventDefault(); on = (on + m + items.length) % items.length; show(); } else if (e.key === 'Enter') { e.preventDefault(); run(on); } };
  d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d) d.close(); }); document.body.append(d); d.showModal(); list(); inp.focus();
}
$('#keys').textContent = /firefox/i.test(navigator.userAgent) ? 'F1' : mac ? '⇧⌘P' : 'Ctrl+Shift+P'; /* Firefox keeps the other one for a private window */ $('#find').onclick = palette; addEventListener('keydown', e => { if (e.key === 'F1' || ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'p')) { e.preventDefault(); palette(); } });

// ---------- what the computer already has ----------
const human = d => new Date(d + 'T12:00Z').toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
$('#copyProbe').onclick = () => { copy(probe(os)); if (mouse.matches) $('#printed').focus(); };
$('#printed').oninput = e => {
  const v = e.target.value, r = readProbe(v); delete got.computer; setOs(r?.os || os); if (r) { log(`This computer has ${r.have.size - (r.have.has('brew') || r.have.has('winget') ? 1 : 0)} of ${asks().length} tools`); dates(); return toSheet(); }
  if (v.trim()) { got.computer = () => tell('Nothing was read.', h('h2', {}, 'That is not what the command prints'), h('p', { class: 'muted' }, 'Its first line starts with “devenv:”. Copy everything that the terminal shows after the command.')); draw(); }
};
/** Draws once more what stands there, and the keyboard keeps its place. */
function redraw() { const f = document.activeElement, same = () => $$('#said *, #more *').filter(x => x.tagName === f.tagName && x.textContent === f.textContent), n = same().indexOf(f); draw(); if (n >= 0) same()[n]?.focus({ preventScroll: true }); }
/** The dates come with the site's daily data. Without them the page says so and compares the versions only. */
let asking = null; function dates() { return ends && !ends.failed ? null : (asking ||= (async () => { try { ends = await loadData('versions/index.json'); } catch { ends = { failed: true, tools: {} }; } asking = null; if (got.setup?.tools) got.setup = planned(field.value); if (got[at] === pc || cur) redraw(); })()); }
const life = (id, v) => { const s = SLUGS[id] && ends && support(v, ends.tools[id]); return s && { ...s, text: s.over ? `Version ${s.line} gets no more fixes${s.ends ? `. They ended on ${human(s.ends)}` : ''}.` : s.ends ? `Version ${s.line} gets fixes until ${human(s.ends)}.` : '' }; };
/** The tools that the command asks for a version. A few have no such question. */
const asks = () => TOOLS.filter(t => checkOf(t, os));
const badge = s => (!s.check ? h('span', { class: 'tag' }, 'Not checked') : s.state === 'missing' ? (s.version ? h('span', { class: 'tag warn' }, `${s.version} from macOS`) : h('span', { class: 'tag' }, 'Not here yet')) : s.state === 'old' ? h('span', { class: 'tag warn' }, `${s.version} is too old`) : s.state === 'other' ? h('span', { class: 'tag warn' }, `${s.version}, another version`) : s.state === 'out' ? h('span', { class: 'tag warn' }, `${s.version}, outside the Path`) : h('span', { class: 'tag good' }, `✓ ${s.version}`));
function pc() {
  const all = TOOLS.filter(t => found.have.has(t.id)).map(t => ({ t, v: found.have.get(t.id).version + (found.have.get(t.id).own ? ' from macOS' : ''), l: life(t.id, found.have.get(t.id).version) })).sort((a, b) => Boolean(b.l?.over) - Boolean(a.l?.over)), over = all.filter(x => x.l?.over).length, n = asks().length, silent = TOOLS.filter(t => !checkOf(t, os)).map(t => t.name), weak = all.filter(x => found.have.get(x.t.id).own).map(x => short(x.t.name)), out = all.filter(x => found.have.get(x.t.id).out).map(x => x.t), whole = WHOLE[os], one = out.length === 1, plans = ['setup', 'project', 'guide'].filter(p => got[p]?.tools);
  tell(`${all.length} of ${n} tools on ${OS[os]}.`, h('h2', {}, `This computer has ${all.length} of ${n} tools`),
    !ends ? h('p', { class: 'row muted small' }, h('span', { class: 'spin' }), 'Looking up how long each version gets fixes') : ends.failed ? h('div', { class: 'note' }, 'The dates when versions stop getting fixes did not load. The versions below are still right.') : over > 0 && h('div', { class: 'note warn' }, `${over} of them ${over === 1 ? 'gets' : 'get'} no more security fixes.`),
    all.length > 0 && h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Tool'), h('th', {}, 'Version'), h('th', {}, 'Fixes'))), h('tbody', {}, all.map(x => h('tr', {}, h('td', {}, short(x.t.name)), h('td', { class: 'mono' }, x.v), h('td', { class: 'small' + (x.l?.over ? ' warn' : ' muted') }, x.l ? `${x.l.text || `Version ${x.l.line} still gets fixes.`}${x.l.behind && !x.l.over ? ` ${x.l.latest} is out.` : ''}` : 'No date known')))))),
    out.length > 0 && h('article', {}, h('h2', {}, `Here, but the terminal does not find ${one ? 'it' : 'them'}`), h('p', {}, `The installer of ${out.map(t => short(t.name)).join(' and of ')} left the program outside the Path, the list of folders where Windows looks for programs. ${one ? 'This command puts it' : 'These commands put them'} there, and a new window finds ${one ? 'it' : 'them'}.`), out.map(t => cmd(intoPath(t.folder)))),
    h('p', { class: 'small muted' }, plans.length ? 'Your commands now leave out what is here and fits. ' : 'Now say what you want to build, or open a project. The commands leave out what is here and fits. ', weak.length > 0 && `${and(weak)} ${weak.length > 1 ? 'are' : 'is'} not left out, because macOS keeps ${weak.length > 1 ? 'these old ones' : 'this old one'} for itself. `, `The command cannot ask for ${and(silent)}. `, ends?.updated && ['Dates from ', away('https://endoflife.date', 'endoflife.date'), `, ${human(ends.updated.slice(0, 10))}.`]),
    h('div', { class: 'row' }, plans.length ? plans.map((p, i) => btn({ setup: 'Back to your setup', project: 'Back to your project', guide: 'Back to your guide' }[p], () => visit(p), i ? '' : ' primary')) : btn('Set something up', () => visit('setup'), ' primary')));
  fill($('#more'), all.length > 0 && [fold('move', 'Another computer with the same tools', 'The commands that install there what this one has', two([h('h3', {}, 'Which system does it have?'), h('p', { class: 'small muted' }, 'What came with the system of this computer is left out.')], h('div', { class: 'chips' }, Object.entries(OS).map(([k, n]) => btn(n, () => move(k), '')))),
    row(`Everything that ${whole.by} has installed`, `When the other computer runs ${OS[os]} too, ${whole.by} can copy the rest as well.`, h('p', {}, `This writes the list into ${whole.file}:`), cmd(whole.save), h('p', {}, 'Read the list, take out what you do not need, bring the file to the other computer and run this next to it:'), cmd(whole.load), os === 'win' && h('p', { class: 'small muted' }, 'winget may ask there whether you accept the terms of a package. Programs that it does not know are named and left out.'))), goBack({ tools: all.map(x => x.t.id) })]);
}
/** The plan for a computer that has nothing yet, with the tools that this one has. */
function move(to) {
  const d = same(found); if (!d) return toast(`The tools here came with ${OS[os]}.`); log(`The tools of this computer for another one with ${OS[to]}`); got.computer = { ...d, bare: true, project: [], begin: [], asks: new Map() }; setOs(to); scrollTo(0, 0); toSheet(); $('#said').focus({ preventScroll: true });
}

// ---------- errors ----------
/** What went wrong and what to run. A model gets the errors that this page does not know. */
function fix(source, eg) {
  const l = explain(source, os), model = btn('Ask the AI model', () => toModel(source), ''), place = whereIn(source), there = place && [h('p', {}, 'It happened in ', h('span', { class: 'mono' }, `${place.file}, line ${place.line}`), place.name && [', in ', h('span', { class: 'mono' }, place.name)], place.more ? '. That is the place in your own code that is closest to the error.' : '.'), /^[\w@./+-]+$/.test(place.path) && folded('place', '', 'Open that line in VS Code', cmd(`code -g ${place.path}:${place.line}`))];
  if (!l.length) return tell('No command for this one.', h('h2', {}, 'This error is not on the list'), there, h('p', { class: 'muted' }, 'Paste more of the lines before it, because the first error usually says the most. An AI model on your own computer can also read it.'), h('div', {}, model));
  tell(`${eg ? '' : l.length === 1 ? 'One cause found. ' : `${l.length} causes found. `}This page runs no command.`, l.length > 1 && h('p', { class: 'muted' }, 'Start with the first one. The others are often gone after that.'), there,
    l.map(x => h('article', {}, h('h2', {}, x.title), x.line && h('pre', { class: 'errline' }, x.line), x.example && [h('p', { class: 'muted' }, 'Explained with an example. Paste your own message for its names and numbers.'), h('pre', { class: 'errline' }, x.example)], h('p', {}, x.why), h('ol', { class: 'steps' }, x.steps.map(s => h('li', {}, h('p', {}, s.say), s.cmd ? cmd(s.cmd) : s.code ? code(s.code) : s.elsewhere && h('p', { class: 'small muted' }, `There is no command for ${OS[os]}. Pick the system where it happened.`)))), x.tool && h('div', {}, btn(`Make a plan for ${short(x.tool.name)}`, () => { say(short(x.tool.name)); land(); }, ' primary')))), !eg && h('div', {}, model)); if (eg) $('#said').prepend(strip('An example, for the error in the field'));
}
/** A field that is read when somebody pastes into it, when the typing rests, or at the press of its button. */
const reads = (id, button, eg, sample, go) => { const t = $(id); let soon = 0; t.placeholder = sample.split('\n').slice(0, 12).join('\n'); t.oninput = e => { clearTimeout(soon); soon = setTimeout(go, e.inputType === 'insertFromPaste' ? 0 : 500); }; $(button).onclick = () => { clearTimeout(soon); if (!t.value.trim()) return t.focus(); go(); toSheet(); }; $(eg).onclick = () => { t.value = sample; t.scrollTop = 0; go(); toSheet(); }; };
let trouble = ''; function readError() { const v = $('#failed').value.trim(); if (!v) delete got.error; else { if (v !== trouble) { const l = explain(v, os); log(l.length ? `${l.length === 1 ? 'One cause' : `${l.length} causes`}: ${l.map(x => x.title).join(', ')}` : 'This page does not know that error'); } trouble = v; got.error = () => fix(v); } if (at === 'error') draw(); }
reads('#failed', '#readError', '#egError', BROKEN, readError);

// ---------- guides ----------
/** The plan of a guide, from what readGuide() found. */
function fromGuide(g) {
  const notes = g.versions.filter(v => v.min).map(v => `The guide asks for ${short(v.name)} ${v.version} or newer, so look at the number after installing.`); if (g.inDocker.length) notes.push(`Docker starts ${g.inDocker.join(' and ')}, so the plan does not install ${g.inDocker.length > 1 ? 'them' : 'it'}.`);
  return { tools: g.tools, asks: guideAsks(g.versions), project: [], why: new Map([...g.why].map(([k, v]) => [k, `In the guide: “${v}”`])), notes, guide: g };
}
function guide(source, from = 'the pasted text') {
  const g = readGuide(source), n = g.sections.reduce((k, s) => k + s.commands.length, 0); log(`Read ${from}: ${source.split('\n').length} lines, ${n} commands, ${g.env.length} settings, ${g.tools.length} tools`); for (const c of g.sections.flatMap(s => s.commands)) if (c.risk) log(`Held back: ${c.cmd}`);
  if (g.tools.length || n) got.guide = fromGuide(g); else { log('No tool and no command in that text'); got.guide = () => tell('Nothing was found.', h('h2', {}, 'No tool and no command in that text'), h('p', { class: 'muted' }, 'Paste the part of the guide with the commands, or write what you need in your own words.'), h('div', {}, btn('Write it instead', () => visit('setup'), ''))); } if (at === 'guide') draw();
}
let last = ''; function readIt(from) { const v = $('#pasted').value; if (!v.trim()) { last = ''; delete got.guide; if (at === 'guide') draw(); } else if (v !== last || !got.guide) { last = v; guide(v, from); } }
/** A guide that comes from a file or from GitHub. It goes into the field like a pasted one. */
const guideFrom = (v, name) => { $('#pasted').value = v; last = ''; readIt(name); visit('guide'); };
reads('#pasted', '#readGuide', '#egGuide', SAMPLE, () => readIt());
/** What the guide says beyond the tools: what to type, what to fill in and where it opens. */
function guideParts(g) {
  const hidden = g.env.filter(e => e.hidden);
  return [g.extra.length > 0 && row('Also installed by the guide', 'These packages are not on this page’s checked list.', extras(g, os).map(cmd)),
    g.sections.map(s => row(s.title || 'Commands', '', s.commands.map(c => (c.risk ? h('div', {}, h('pre', {}, c.cmd), h('p', { class: 'small warn' }, `Held back. ${c.risk}`)) : cmd(forOs(c.cmd, os)))))),
    g.env.length > 0 && row('Settings to fill in', 'Keep this in a file named .env and out of git.', cmd(envFile(g.env).trimEnd()), hidden.length > 0 && h('p', { class: 'small warn' }, `The guide holds what looks like a real secret in ${hidden.map(e => e.name).join(', ')}. It is left empty here. Whoever owns the guide should replace that secret, because everyone who reads the page has it.`), h('div', {}, btn('Download as .env.example', () => download('.env.example', envFile(g.env), 'text/plain')))),
    g.ports.length > 0 && row('When it runs', '', g.ports.map(p => h('p', {}, away(`http://localhost:${p.port}${p.path}`, `localhost:${p.port}${p.path}`), ' ', h('span', { class: 'small muted' }, p.line)))),
    g.maybe.size > 0 && row('Only mentioned', 'The text names these without saying that you need them.', h('div', { class: 'chips' }, [...g.maybe].map(([id, line]) => btn(`Add ${TOOLS.find(t => t.id === id).name}`, () => { cur.tools.push(id); cur.why.set(id, `In the guide: “${line}”`); g.maybe.delete(id); again('steps'); }, ' sm', { title: line }))))];
}

// ---------- the long version of a plan ----------
const open = new Set(), folded = (id, look, sum, ...kids) => h('details', { id, class: look, open: open.has(id), ontoggle: e => { open[e.target.open ? 'add' : 'delete'](id); } }, h('summary', {}, sum), kids);
const fold = (id, title, said, ...kids) => folded(id, 'fold', [h('h2', {}, title), h('span', { class: 'small muted' }, said)], h('div', {}, kids));
/** What it is on the left, what to do on the right. */
const two = (left, ...right) => h('div', { class: 'step' }, h('div', {}, left), h('div', { class: 'stack' }, right)), headed = tag => (title, said, ...kids) => two([h(tag, {}, title), said && h('p', { class: 'small muted' }, said)], kids), row = headed('h3'), part = headed('h2'); // part: a row that stands by itself, between the ones that open
/** Draws the long version again after a press in one of its rows, and gives the keyboard its place back. */
const again = id => { show(); $(`#${id} summary`)?.focus({ preventScroll: true }); };
/** Takes a tool out, and with it everything that needs it. On the first page it also leaves the sentence. */
function drop(id) {
  const gone = new Set([id]); let n; do { n = gone.size; for (const t of TOOLS) if (t.needs.some(x => gone.has(x))) gone.add(t.id); } while (gone.size > n);
  if (at === 'setup') { for (const x of gone) { skip.add(x); field.value = without(field.value, x); } about = namesIn(understand(field.value)); type(); land(); } else cur.tools = cur.tools.filter(x => !gone.has(x)); if (cur) again('steps'); else field.focus();
}
/** One tool of the plan that still needs something. */
function step(s) {
  const l = (s.version && s.state !== 'missing') || s.line ? life(s.id, s.line || s.version) : null, [asks, brings] = wants(s), why = reason(s);
  return two([h('h3', {}, s.name), s.state && badge(s), h('p', { class: 'small muted' }, why + (why.includes('. ') ? '.' : '')), btn('Leave out', () => drop(s.id), ' sm', { 'aria-label': `Leave out ${s.name}` })], asks && (s.state || brings || (s.line && s.from !== 'your request')) && h('p', { class: 'small' }, `${asks} ${brings}`), l?.over && h('p', { class: 'small warn' }, l.text), s.path && h('p', { class: 'small' }, `${s.path}.`),
    s.state === 'other' ? s.beside && typed(s.beside, os).map(cmd) : s.commands ? typed(s.commands, os).map(cmd) : h('p', {}, `No package for ${OS[os]}. `, s.link && away(s.link, 'Install it from its own site')), s.deb && s.state !== 'other' && h('p', { class: 'small muted' }, debian(s)[0], debian(s)[1] && [' ', away(debian(s)[1], place(debian(s)[1])), '.']),
    s.id === 'java' && s.line && os === 'mac' && [h('p', { class: 'small muted' }, 'When a Mac has more than one Java, the newest one answers. For this one in a window of the terminal:'), cmd(`export JAVA_HOME=$(/usr/libexec/java_home -v ${s.line === '8' ? '1.8' : s.line})`)], s.check && s.state !== 'other' && !s.commands?.some(c => c.startsWith('uv ')) && h('p', { class: 'small muted' }, 'Check it with ', h('span', { class: 'mono' }, s.check)));
}
/** Puts files into a folder that the visitor picks. A file that is there already stays as it is. */
async function saveInto(files) {
  let dir; try { dir = await showDirectoryPicker({ id: 'project', mode: 'readwrite' }); } catch (e) { if (e.name !== 'AbortError') toast('The browser did not open that folder. Download the files instead.', 6000); return; }
  let r; try { r = await putInto(dir, files); } catch (e) { log(`The folder could not be written: ${e.message}`); return toast('That folder could not be written. Download the files instead.', 6000); }
  if (r.put.length) log(`Saved in “${dir.name}”: ${r.put.join(', ')}`); if (r.kept.length) log(`Left alone, because it is there already: ${r.kept.join(', ')}`);
  toast(r.kept.length ? `${r.put.length ? `Saved ${many(r.put.length, 'file')}. ` : ''}${and(r.kept)} ${r.kept.length > 1 ? 'were' : 'was'} there already and stayed as ${r.kept.length > 1 ? 'they are' : 'it is'}.` : `Saved in “${dir.name}”.`, 7000);
}
const fileRows = l => l.map(f => h('div', { class: 'made' }, folded('file:' + f.path, '', h('span', { class: 'mono' }, f.path), code(f.text.trimEnd())), h('p', { class: 'small muted' }, f.about)));
const already = l => { const mine = l.filter(f => cur.there?.has(f.path)); return mine.length > 0 && h('div', { class: 'note warn' }, `Your folder already has ${and(mine.map(f => f.path))}. Compare before you replace ${mine.length > 1 ? 'them' : 'it'}.`); };
const saveButtons = (l, name, into = 'Save into the project folder') => h('div', { class: 'row' }, window.showDirectoryPicker && btn(into, () => saveInto(l), ' primary'), btn(l.length > 1 ? `Download ${l.length} files` : 'Download the file', () => { download(name, zip(l), 'application/zip'); log(`Downloaded ${name} with ${many(l.length, 'file')}`); }, window.showDirectoryPicker ? '' : ' primary'));
/** A page cannot run commands in a terminal, so the plan becomes tasks that VS Code runs there. */
function inEditor() {
  const l = editorFiles(cur), t = l[0], fresh = t?.root; if (!l.length) return null;
  return fold('vscode', 'Run it in VS Code', 'The editor goes through the steps in its own terminal', two([h('p', { class: 'small muted' }, 'VS Code is a free code editor. It runs this plan in its own terminal, one step after the other. It skips what is already on the computer and stops at the first step that fails. The same file works on macOS, Windows and Linux.'), saveButtons(l, 'vscode-tasks.zip', fresh ? 'Save into a folder' : undefined)], already(l),
    cur.guide && h('p', {}, `The steps of the guide are in it too, each in the folder where it belongs. An .env file that is there stays as it is.${t.waits ? ' Where a person has to decide or fill something in, the terminal says so and waits.' : ''}`),
    t.parts?.length > 1 && h('details', { open: t.parts.length < 9 || !!cur.chosen }, h('summary', {}, (n => `${n} of the ${t.parts.length} parts of the guide ${n === 1 ? 'runs' : 'run'} in order`)(t.parts.filter(x => x.on).length)), t.parts.map((x, i) => h('label', { class: 'tick' }, h('input', { type: 'checkbox', id: `part${i}`, checked: x.on, onchange: e => { (cur.chosen ||= new Map()).set(i, e.target.checked); show(); $(`#part${i}`)?.focus({ preventScroll: true }); } }), h('span', {}, x.title, h('span', { class: 'small muted' }, x.detail)))), h('p', { class: 'small muted', style: 'margin-top:12px' }, 'Tick what “Follow the guide” should do. Each part is also a task of its own. Tests, clean-up and other parts that not everyone needs are not ticked at first.')),
    h('ol', { class: 'steps' }, h('li', {}, h('p', {}, fresh ? ['Save the files in an empty folder, and open that folder in VS Code. The guide fetches ', h('span', { class: 'mono' }, fresh), ' into it. If you have the project already, save them there.'] : 'Save the files in the project folder, and open that folder in VS Code.')), h('li', {}, h('p', {}, 'Press ', h('kbd', {}, os === 'mac' ? '⇧⌘P' : 'Ctrl+Shift+P'), ', choose “Tasks: Run Task”, and then one of these:'), h('div', { class: 'chips' }, t.main.map(n => h('span', { class: 'tag' }, n)))), t.main[0] === 'Set up this computer' && h('li', {}, h('p', {}, { mac: 'Watch the terminal. Homebrew may ask for your password there.', win: 'Watch the terminal. winget may ask there whether you accept a package’s terms, and Windows whether the installer may run.', linux: 'Watch the terminal. It asks for your password before it installs something.' }[isLinux(os) ? 'linux' : os]))),
    t.left?.length > 0 && h('p', { class: 'small muted' }, 'No task runs ', t.left.map((x, i) => [i ? ', ' : '', h('span', { class: 'mono' }, x.cmd)]), `, because ${t.left.length > 1 ? 'they delete' : 'it deletes'} something for good.`), fileRows(l), os === 'win' && h('p', { class: 'small muted' }, 'For these tasks PowerShell also runs script files that are on this computer, because npm and Python come with some. The setting of Windows stays as it is.')));
}
/** Files that give everyone on the project the same tools. They are drawn from the same plan and nothing is written before the visitor saves them. */
function shared() {
  const r = projectFiles(cur, { lines: ends?.tools, images: ends?.images }), names = r.versions.filter(v => v.version), l = r.files; if (r.left.length === cur.tools.length) return null;
  return fold('team', 'The same tools for everyone', 'Files that set up every computer of a project the same way', two([h('p', { class: 'small muted' }, `${l.length > 1 ? 'They belong' : 'It belongs'} in the project folder. ${cur.real ? '' : 'Open the project folder here instead, and the files also install its packages and run its tests. '}`), saveButtons(l, 'project-files.zip')], already(l), fileRows(l),
    names.length > 0 && h('p', { class: 'small' }, 'Versions: ', names.map((v, i) => [i ? ', ' : '', `${short(v.name)} ${v.version}`, v.want && v.want !== v.version && ` (${v.from} asks for ${v.want})`, v.over && h('span', { class: 'warn' }, ', which gets no more fixes')]), '.'),
    h('p', { class: 'small muted' }, !ends ? 'Looking up which versions still get fixes.' : ends.failed ? 'The list of versions did not load, so the files name only what the project asks for.' : ['Where nothing asks for a certain version, the files take the one that gets security fixes the longest. From ', away('https://endoflife.date', 'endoflife.date'), ' and the image registries of Microsoft and Docker.']),
    r.left.length > 0 && h('p', { class: 'small muted' }, `${and(r.left)} ${r.left.length > 1 ? 'stay' : 'stays'} on your own computer.`), r.skipped.length > 0 && h('p', { class: 'small warn' }, `Left out because of unusual signs in a folder name: ${r.skipped.join(', ')}`)));
}
/** The way back: a script that takes away what the setup script installed. It speaks of every tool, also of those that the computer has by now. It stands under a plan, and under the list of what is on this computer, for somebody who comes back later and does not remember the words. */
function goBack(c = cur) {
  const all = plan(c, os), l = undo(all), off = l.filter(s => !s.stays), stay = l.filter(s => s.stays && !s.byHand), hand = l.filter(s => s.byHand), goes = off.filter(s => s.goes), names = x => and(x.map(s => s.name)), them = x => (x.length > 1 ? 'them' : 'it'), name = os === 'win' ? 'undo.ps1' : 'undo.sh', way = undoScript(all); if (!off.length) return null;
  return fold('undo', 'Take it all away again', `${name} removes what ${file()} installed, and asks before each tool`, two([h('p', { class: 'small muted' }, `${off.length > 1 ? 'The last tool goes first. ' : ''}${file()} keeps a list of what it installs. When a tool is not on it, ${name} says so before it asks: the tool may have been here before, or you pasted its commands yourself.`), btn(`Download ${name}`, () => { download(name, way, 'text/plain'); log(`Downloaded ${name}`); }, ''), btn('Copy it', () => copy(way), '')],
    h('p', {}, `It does not touch your projects, your settings or what is in your databases${goes.length > 1 ? ', with these exceptions' : goes.length ? ', with one exception' : ''}.`, stay.length > 0 && ` ${names(stay)} ${stay.length > 1 ? 'stay' : 'stays'} too, because ${os === 'mac' ? 'Homebrew' : 'the system'} needs ${them(stay)}.`, hand.length > 0 && ` ${names(hand)} did not come from the script, so remove ${them(hand)} the way you installed ${them(hand)}.`), goes.length > 0 && h('div', { class: 'note warn stack' }, goes.map(s => h('p', {}, warn(short(s.name), s)))),
    runs(name), folded('undo-text', '', 'Read it first', h('pre', {}, way.trimEnd()))));
}
/** The last step of a new project: what to save first, what starts it, and where it answers. */
const starting = (s, more) => row(more ? `Start ${s.name}${s.part ? `, ${s.part}` : ''}` : 'Then start it', 'The terminal is busy while it runs. Ctrl+C stops it.', s.files.map(f => [h('p', {}, 'Save this in the project folder as ', h('span', { class: 'mono' }, f.path), ':'), code(f.text.trimEnd())]), cmd(typing(s, os).join('\n')), h('p', {}, s.at ? ['When it runs, open ', away(s.at, s.at.replace('http://', '')), '. '] : '', s.says));
/** What has to be there before the first command. */
function before(p, run, auto, todo) {
  const hand = p.steps.filter(s => !s.commands && s.state !== 'ok' && s.state !== 'other').length;
  return p.steps.length > 0 && row(`${many(p.steps.length, 'tool')} for ${OS[os]}`, auto.length > 0 && `${auto.length} added because others need ${auto.length === 1 ? 'it' : 'them'}.`, h('p', {}, terminal()), run.length > 0 && (os === 'mac' ? h('p', {}, 'These commands use Homebrew, a free program that installs others. It asks before it brings more than the tool itself, and the script answers yes. ', !mine(cur)?.have.has('brew') && [away('https://brew.sh', 'Install Homebrew'), mine(cur) ? ' first, because this computer does not have it.' : ' first if you do not have it.']) : os === 'win' ? h('p', {}, 'These commands use winget, which comes with Windows 10 and 11. It may ask you to accept a package’s terms. A window does not find what was installed in it, so open a new one before you use a new program.') : os === 'fedora' ? h('p', {}, 'These commands use dnf, and ask for your password.') : [cmd(FIRST[os]), h('p', { class: 'small muted' }, `Run this first. The script does it for you.${os === 'arch' ? ' Arch wants the whole system up to date before something new comes in.' : ''}`)]), lasting(todo, os) && h('p', {}, `${lasting(todo, os)}.`), hand > 0 && h('p', {}, `${hand} of the tools must be installed by hand.`));
}
function show() {
  if (!ends) dates();
  const g = cur.guide, p = sheet(cur), named = new Set(cur.tools), auto = p.steps.filter(s => !named.has(s.id)), manual = p.steps.filter(s => !s.commands && s.state !== 'ok' && s.state !== 'other'), have = p.steps.filter(s => s.state === 'ok'), todo = p.steps.filter(s => s.state !== 'ok'), run = todo.filter(s => s.state !== 'other').flatMap(s => s.commands || []), notes = (cur.said != null ? [] : cur.notes || []).filter(n => !p.steps.some(s => s.state && s.want && n.startsWith(`${s.from} asks for `))); // The notes of a sentence stand in the sheet.
  if (text !== noted) { noted = text; if (at === 'setup') log(`Request: ${field.value.trim()}`); log(`${many(p.steps.length, 'tool')} for ${OS[os]}: ${p.steps.map(s => s.name).join(', ')}`); if (auto.length) log(`Added because others need ${auto.length === 1 ? 'it' : 'them'}: ${auto.map(s => s.name).join(', ')}`); for (const m of manual) log(`${m.name} has no package for ${OS[os]}`); log(`${file()} is ready. ${many(run.length, 'command')}, none was run.`); }
  const know = [...(g?.asks || []).map(a => `Before you start: ${a}`), ...(g?.versions || []).filter(v => !v.min).map(v => comes(`The guide names ${short(v.name)} ${v.version}`, v.version, p.steps.find(s => s.id === v.id))).filter(Boolean), ...notes, ...clashes(p.begin).map(([a, b, port]) => `${a} and ${b} both answer on port ${port}, so start only one at a time, or give one of them another port.`)];
  const back = p.steps.length > 0 && goBack(); fill($('#more'), know.length > 0 && h('ul', { class: 'note' }, know.map(n => h('li', {}, n.replace(/ \|\| /g, ' or ')))), cur.repo?.guides.length > 0 && guidesOf(cur.repo),
    fold('steps', 'Step by step', 'How to open the terminal, why each tool is there and what you can leave out', before(p, run, auto, todo.filter(s => s.state !== 'other')),
      p.steps.length > 0 && !found && !cur.bare && row('What you have already', 'Some of these may already be on this computer.', h('div', {}, btn('Check my computer', () => visit('computer'), ''))),
      have.length > 0 && row(todo.length ? 'Already here' : 'Everything is already here', '', h('div', { class: 'tw' }, h('table', {}, h('tbody', {}, have.map(x => { const l = life(x.id, x.version); return h('tr', {}, h('td', {}, x.name), h('td', { class: 'mono' }, x.version), h('td', { class: 'small' + (l?.over ? ' warn' : ' muted') }, l?.over ? l.text : x.want ? `Fits ${x.want} from ${x.from}` : l?.text || '')); }))))), todo.map(step),
      cur.repo && row('Then get the project', '', cmd(cur.repo.clone.join('\n'))),
      g ? guideParts(g) : p.project.length > 0 && row(cur.repo ? 'And in its folder' : cur.real ? 'Then, in the project folder' : 'Then make the project', !cur.repo && !cur.real && 'In an empty folder. To make one: mkdir my-project, then cd my-project.', cmd(p.project.join('\n')), p.begin.length > 0 && p.project.some(c => /^np[mx] /.test(c)) && h('p', { class: 'small muted' }, ['The commands take the usual choices for you. When npm wants to fetch a tool for them, answer yes.', ...p.begin.map(s => s.asks && ` ${s.asks}`)])),
      p.begin.map(s => starting(s, p.begin.length > 1))),
    cur.holes, p.steps.length > 0 && fold('script', 'The whole script', `${file()}, to read before you run it`, two([h('p', { class: 'small muted' }, `It installs the tools, skips what is there already and stops at the first error, so you can run it twice.${p.project.length || p.begin.length ? ' What belongs in the project folder stands in it as notes.' : ''}${back ? ' “Take it all away again” further down undoes it.' : ''}`), btn(`Download ${file()}`, save, ' primary'), btn('Copy it', () => copy(text), '')], runs(file()), h('pre', {}, text.trimEnd().split(/\r?\n/).map(l => (/^\s*#/.test(l) ? h('span', { class: 'muted' }, l + '\n') : l + '\n'))))),
    (p.steps.length > 0 || g) && inEditor(), p.steps.length > 0 && shared(), back,
    at === 'setup' ? part('Is something missing?', 'Only the words with a line under them are on the list of this page.', h('div', {}, btn('Ask the AI model', () => toModel(field.value.trim()), ''))) : fold('add', 'Add a tool', 'When something is missing', h('div', { class: 'chips' }, TOOLS.filter(t => !p.steps.some(s => s.id === t.id)).map(t => btn(t.name, () => { cur.tools.push(t.id); cur.why.set(t.id, 'You added it'); again('add'); })))));
}

// ---------- projects ----------
/** What the files of a project ask for, as the plan of a real folder. */
const needs = files => { const r = readProject(files); return { ...r, real: true, why: new Map([...r.why].map(([k, v]) => [k, 'From ' + v])) }; };
/** The panel about security holes. It stays the same element while the plan around it is drawn again, so an answer is not lost. */
const holesOf = (paths, text, name) => holesBox({ paths, read: text, name, aside: p => ASIDE.test(p), cmd, copy, log });
/** Shows a message on the page for projects, with panels under it if there are some. */
const project = (said, kids, ...panels) => { got.project = () => { tell(said, kids); fill($('#more'), panels); }; if (at === 'project') draw(); };
let turn = 0; // which reading is the latest, so that a slow one does not take its place
async function read(list) {
  const mine = ++turn; link = ''; if (location.search && at === 'project') history.replaceState(null, '', location.pathname + '#project'); const files = [...list].map(f => ({ f, path: (f.webkitRelativePath || f.name).split('/').slice(f.webkitRelativePath ? 1 : 0).join('/') })).filter(x => WANT.test(x.path) && !/(^|\/)(node_modules|vendor|\.git)\//.test(x.path)).slice(0, 300); const doc = !files.length && [...list].find(f => /\.(md|markdown|txt|rst|adoc)$/i.test(f.name) && f.size < 2e6); if (doc) return guideFrom(await doc.text(), doc.name); visit('project'); const all = new Map([...list].map(f => [(f.webkitRelativePath || f.name).split('/').slice(f.webkitRelativePath ? 1 : 0).join('/'), f])), holes = holesOf([...all.keys()], p => all.get(p).text(), [...list][0]?.webkitRelativePath?.split('/')[0] || 'this project'); if (!files.length) return project('Nothing was read.', [h('h2', {}, 'Nothing here names a tool'), h('p', { class: 'muted' }, 'There is no file here that says what the project needs, such as package.json or requirements.txt.')], holes);
  const r = needs(await Promise.all(files.map(async x => ({ path: x.path, text: NAME_ONLY.test(x.path) || x.f.size > 2e6 ? '' : await x.f.text() })))); if (mine !== turn) return; if (!r.tools.length) return project('Nothing was found.', [h('h2', {}, 'No tool that this page knows'), h('p', { class: 'muted' }, 'The files were read, but none names a tool this page knows.')], holes); log(`Read ${many(files.length, 'file')}: ${files.slice(0, 6).map(x => x.path).join(', ')}${files.length > 6 ? ', …' : ''}`); got.project = { ...r, holes, there: new Set(all.keys()) }; if (at === 'project') { draw(); toSheet(); }
}
/** Reads a public project from its address on GitHub. */
async function repo(q) {
  const a = address(q), mine = ++turn; if (!a) $('#repo').value = q; if (!a) return project('Nothing was read.', [h('h2', {}, 'That is not the address of a project on GitHub'), h('p', { class: 'muted' }, 'It looks like github.com/owner/project.')]); const name = `${a.owner}/${a.repo}`; $('#repo').value = name + (a.ref ? `/tree/${a.ref}` : '');
  link = '?repo=' + name + (a.ref ? '&branch=' + encodeURIComponent(a.ref) : ''); if (at === 'project') history.replaceState(null, '', link); project('Asking GitHub.', h('p', { class: 'row muted' }, h('span', { class: 'spin' }), `Reading ${name}`)); log(`Asking GitHub for the files of ${name}`); toSheet();
  let r; try { r = await readRepo(a); } catch (e) { if (mine !== turn) return; log(e.message); return project('Nothing was read.', [h('h2', {}, `${name} could not be read`), h('div', { class: 'note bad' }, e.message)]); } if (mine !== turn) return; const x = needs(r.files), holes = holesOf([...r.there], r.text, name);
  if (!x.tools.length) { log('No file there names a tool this page knows'); return project('Nothing was found.', [h('h2', {}, 'No tool that this page knows'), h('p', { class: 'muted' }, `${name} has no file that names a tool this page knows, such as package.json or requirements.txt.`)], holes, r.guides.length > 0 && guidesOf(r, false)); }
  log(`Read ${r.files.length} of its ${r.there.size.toLocaleString('en-US')} files: ${r.files.slice(0, 6).map(f => f.path).join(', ')}${r.files.length > 6 ? ', …' : ''}`); if (!x.why.has('git')) x.why.set('git', 'Fetches the project from GitHub');
  got.project = { ...x, tools: [...new Set(['git', ...x.tools])], holes, there: r.there, repo: r, notes: [...x.notes, r.left > 0 && `Only the ${r.files.length} files nearest to the top were read. ${r.left} more name tools too.`, r.aside > 0 && `${r.aside} ${r.aside === 1 ? 'file' : 'files'} in folders for examples, tests and documentation ${r.aside === 1 ? 'was' : 'were'} not counted.`, r.cut && 'GitHub shortened the list of files because the project is very large.'].filter(Boolean) }; if (at === 'project') draw();
}
/** The pages of the project that explain how to set it up. */
const guidesOf = (r, plan = true) => { const mine = turn; return part('What its own guide says', plan ? 'The commands above come from the project’s files. Its guide may ask for more, such as settings to fill in.' : 'It may name what the files do not.', h('div', { class: 'chips' }, r.guides.slice(0, 5).map(p => btn(`Read ${p}`, once(async () => { try { const v = await r.text(p); if (at === 'project' && turn === mine) guideFrom(v, p); } catch (x) { toast(x.message, 6000); } }), '')))); };
for (const n of ['expressjs/express', 'pallets/flask']) $('#tries').append(btn(n, () => repo(n), ' link'));
$('#repoForm').onsubmit = e => { e.preventDefault(); repo($('#repo').value); }; $('#openFolder').onclick = () => $('#folder').click(); $('#openFiles').onclick = () => $('#files').click();
$('#folder').onchange = $('#files').onchange = e => { const l = e.target.files; if (l.length) read(l).then(() => { e.target.value = ''; }); };

// ---------- the AI model ----------
let ready = false, answered = false; const engine = $('#engine'), models = $('#which'), aiNote = $('#aiNote'), answer = (said, ...kids) => { answered = true; got.model = () => tell(said, kids); if (at === 'model') draw(); }, connecting = () => fill(aiNote, btn('Connect to Ollama', connect, ''));
/** How to get a model. why: what was wrong when the page looked for one. */
function setup(why) {
  if (engine.value === 'browser') return tell('The model runs in this browser.', h('h2', {}, 'The model runs in this browser'), h('p', { class: 'muted' }, navigator.gpu ? 'It downloads the first time you ask, from Hugging Face. It is a few hundred megabytes and stays in this browser. The number beside its name is the graphics memory that it needs.' : 'This browser cannot run a model. Try a recent Chrome or Edge on a computer.'));
  if (ready) return tell('The model runs on your own computer.', h('h2', {}, 'Ollama is connected'), h('p', { class: 'muted' }, 'Write what you need and press “Ask the model”.'));
  const s = plan({ tools: ['ollama'] }, os).steps.at(-1), li = (say, what) => h('li', {}, h('p', {}, say), what), start = os === 'win' ? `$env:OLLAMA_ORIGINS="${location.origin}"; ollama serve` : `${isLinux(os) ? 'sudo systemctl stop ollama\n' : ''}OLLAMA_ORIGINS=${location.origin} ollama serve`; tell('The model runs on your own computer.', h('h2', {}, { origin: 'Ollama is running but does not accept this page yet', down: 'Ollama did not answer on this computer', empty: 'Ollama is running but has no model' }[why] || 'How to get a model'), h('p', { class: 'muted' }, 'Ollama is a free program that runs AI models on your own computer.'),
    h('ol', { class: 'steps' }, !/origin|empty/.test(why) && li('Install it.', s.commands ? s.commands.map(cmd) : away(s.link, 'From its own site')), why !== 'empty' && li(`${isLinux(os) ? 'Stop Ollama if it runs already' : 'Quit the Ollama app if it is open'}, and start it so that it accepts this page. This window stays busy.`, cmd(start)), why !== 'origin' && li(why === 'empty' ? 'Get a model.' : 'Get a model, in a second window of the terminal.', cmd('ollama pull qwen2.5-coder:3b'))),
    h('p', { class: 'small muted' }, 'Your browser may ask to reach devices on your network; allow it. Safari does not allow this connection.'), why && h('div', {}, btn('Check again', connect, ' primary')));
}
const status = () => { $('#toModel').title = ready ? `AI model: ${models.value}` : 'No AI model connected'; $('#toModel').classList.toggle('on', ready); };
function engineUi() {
  const own = engine.value === 'browser'; ready = own && !!navigator.gpu; models.disabled = !own; fill(models, own ? MODELS.map(([id, d]) => h('option', { value: id }, d)) : h('option', { value: '' }, 'Not connected yet')); if (!answered) delete got.model;
  $('#aiSends').textContent = own ? 'The model runs in this browser and your words stay in it. The first time, the program for it comes from jsdelivr.net and the model from Hugging Face.' : 'Your words go to Ollama on this computer and nowhere else.';
  if (!own) connecting(); else fill(aiNote, navigator.gpu && btn('Remove downloaded models', () => forget().then(() => toast('Downloaded models removed.'), () => toast('The models could not be removed.')), '')); status(); if (at === 'model') draw();
}
async function connect() { await reach(); if (at === 'model' && document.activeElement === document.body) (ready ? $('#askAi') : $('#said .primary'))?.focus({ preventScroll: true }); }
async function reach() {
  fill(aiNote, h('p', { class: 'row' }, h('span', { class: 'spin' }), 'Looking for Ollama')); const r = await ollamaModels(); if (!r.ok || !r.models.length) { connecting(); answered = false; got.model = () => setup(r.ok ? 'empty' : r.why); if (at === 'model') draw(); return; }
  fill(models, r.models.sort((a, b) => /coder/.test(b) - /coder/.test(a)).map(m => h('option', {}, m))); models.disabled = false; ready = true; fill(aiNote, h('p', { class: 'good' }, `Connected. ${many(r.models.length, 'model')} found.`)); status(); if (!answered) delete got.model; if (at === 'model') draw();
}
engine.onchange = engineUi; models.onchange = status; engineUi();
/** From another page the words come along. */
function toModel(q) { $('#q').value = q; visit('model'); $('#askAi').click(); }
$('#askAi').onclick = once(async () => {
  const q = $('#q').value.trim(), sys = os, look = () => { if (at === 'model') toSheet(); }, fail = text => { answer('No answer.', h('div', { class: 'note bad' }, text)); answered = false; }; if (!q) { toast('Write first what you need.'); return $('#q').focus(); }
  try {
    if (!ready && engine.value === 'ollama') await connect(); if (!ready) return look(); const line = h('span', {}, 'Starting the model'), bar = h('i', { style: 'width:0' }), box = h('div', { class: 'bar-p', hidden: true }, bar); answer('The model is at work.', h('div', { class: 'row' }, h('span', { class: 'spin' }), line), box); look();
    const chat = engine.value === 'ollama' ? ollamaChat(models.value) : await browserChat(models.value, p => { box.hidden = false; bar.style.width = p * 100 + '%'; line.textContent = `Getting the model ready, ${Math.round(p * 100)}%`; }); box.hidden = true;
    log(`Asked ${models.value}: ${q.split('\n')[0].slice(0, 120)}`); const r = await ask(q, sys, chat, n => { line.textContent = n === 1 ? 'The model is writing the commands' : `The answer was not usable. Try ${n} of 3`; }, isError(q) ? promptFix : undefined);
    if (!r.ok) return fail(`The model did not give a usable answer in three tries. ${r.why} Try a larger model or a shorter description.`);
    const good = r.commands.filter(c => c.ok), odd = r.commands.filter(c => !c.ok); log(`The model wrote ${good.length + odd.length} commands, ${odd.length} held back, none was run.`);
    answer(`${many(good.length, 'command')} for ${OS[sys]}. ${unrun(good.length)}`, h('div', { class: 'note warn' }, 'A model wrote these commands. It can name packages that do not exist, so read each one first.'), r.description && h('p', {}, r.description), good.length > 0 && h('article', {}, h('h2', {}, `For ${OS[sys]}`), good.map(c => cmd(c.cmd)), h('div', {}, btn('Copy all', () => copy(good.map(c => c.cmd).join(sys === 'mac' ? ' &&\n' : '\n')), ' primary'))), odd.length > 0 && h('article', {}, h('h2', {}, 'Held back'), h('p', { class: 'muted small' }, 'These did not pass the safety check, so there is no copy button.'), odd.map(c => h('div', {}, h('pre', {}, c.cmd), h('p', { class: 'small warn' }, c.why)))));
  } catch (err) { fail(`The model stopped: ${err.message || 'unknown reason'}. Check that it is running and try again.`); }
});

log('Dev Env AI is ready.'); try { field.value = brought() || field.value || sessionStorage.getItem(SAID) || ''; } catch { /* the field stays empty */ } setOs(os); addEventListener('popstate', route); addEventListener('hashchange', route); route();
if (brought() && at === 'setup') { const k = kind(field.value); if (/wish|unknown|job/.test(k)) { land(); toSheet(); } else OTHER[k][3](field.value.trim()); }
$('.site-bar').onclick = e => { if (e.target.closest('a')?.hash === '#' + at) { e.preventDefault(); scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); } };
