if (!document.querySelector('.site-bar')) throw new Error('module script: this page is older than its files');
import { $, $$, again, h, fill, toast } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { box, reading as readers } from './box.js';
import { Guide, MOST, enter, locate, paper, readable, rest, search, terms, webFirst } from './engine.js';
import { inEnglish } from './greek.js';
import { classify, draftPrompt, label, pick, replyPrompt, under } from './intent.js';
import { kindOf } from './kind.js';
import { pickFiles, size, wantsFiles } from './shelf.js';

const body = $('#body'), ask = $('#ask'), nf = n => n.toLocaleString('en-US'), many = (n, one, more = one + 's') => `${nf(n)} ${n === 1 ? one : more}`, away = { target: '_blank', rel: 'noopener' }, KEY = 'teddyos:permissions';
const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })(), grants = { help: saved.help !== false, files: false, web: saved.web === true };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ help: grants.help, web: grants.web })); } catch { /* a private window */ } };
const wait = text => h('div', { class: 'row muted pad' }, h('span', { class: 'spin' }), ' ', text), note = (text, bad) => h('p', { class: bad ? 'note bad' : 'say' }, text), head = text => h('h2', { class: 'part' }, text), breath = () => new Promise(r => setTimeout(r, 20));
let help = [], guide = null, files = [], root = '', frame = null, view = 'search', turn = 0, forced = null, left = null, drawn = 0, eg = $('#kinds q').textContent;

// ---------- what may be searched ----------
const helped = fetch(new URL('help.json', import.meta.url)).then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(d => { help = d.docs; }).catch(() => { help = null; });
const part = at => fetch(at).then(r => { if (!r.ok) throw new Error('a part of this page did not load'); return r.text(); });
const theFrame = () => (frame ||= Promise.all([import.meta.resolve('./engine.js'), import.meta.resolve('../tsearch/pdf.js'), import.meta.resolve('../tsearch/files.js')].map(part)).then(([engine, pdf, docs]) => box(`${engine}\n${readers(pdf, docs)}`)).catch(e => { frame = null; throw e; }));
async function theGuide() { return (guide ||= loadData('tsearch/docs.json').then(async d => { await breath(); return new Guide(d.docs.map(([t, b, , own]) => ({ t, b, u: own ? `../tsearch/?note=${encodeURIComponent(own)}` : `https://en.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, '_'))}`, c: own ? 'note' : 'wiki' }))); }).catch(e => { guide = null; throw e; })); }
const reads = (name, bytes) => readable(name, bytes) || paper(name, bytes);
/** The files of a folder that somebody chose and that can be read, without opening them. */
async function walk(dir, at = '', out = []) { for await (const e of dir.values()) { if (out.length >= MOST) break; if (e.kind === 'directory') { if (enter(e.name)) await walk(e, `${at}${e.name}/`, out); } else if (reads(e.name, 0)) { try { const file = await e.getFile(); if (reads(e.name, file.size)) out.push({ name: e.name, path: at + e.name, file }); } catch { /* one that cannot be read is no reason to stop */ } } } return out; }
async function choose() {
  if (!globalThis.showDirectoryPicker) { $('#folder').click(); return; }
  let dir; try { dir = await showDirectoryPicker({ id: 'teddyos', mode: 'read' }); } catch (e) { if (e.name !== 'AbortError') toast('The browser did not open a folder.'); return; } fill(body, wait(`Looking through “${dir.name}”`)); await take(await walk(dir), dir.name);
}
async function take(list, name) {
  try { const f = await theFrame(), show = n => fill(body, wait(`Reading “${name}”: ${nf(n)} of ${nf(list.length)} files`)); show(0); const { bad, papers } = await f.take(list, show); files = list.map(({ name: n, path, file }) => ({ name: n, path, size: file.size, time: file.lastModified })); root = name; grants.files = true; if (papers) documents(f, papers); else left = null; if (!list.length) toast('There are no files in this folder that can be read.'); else toast(`${many(list.length, 'file')} can be searched now.${bad ? ` ${many(bad, 'file')} could not be read.` : ''}`); }
  catch (e) { grants.files = false; toast(`The folder was not read: ${e.message}.`); } show(view);
}
/** PDFs, Word files and the like take longer, so they are read while the page is in use already. When they are done, the results that stand there are looked for once more. */
async function documents(f, of) {
  const mine = (left = { done: 0, of, bad: [], end: false }), tell = () => { const p = $('#papers'); if (p) p.textContent = papers(); };
  try { const r = await f.papers(n => { mine.done = n; if (mine === left) tell(); }); if (mine !== left || !r) return; mine.end = true; mine.bad = r.bad; toast(`${many(r.read, 'document')} can be searched too.${r.bad.length ? ` ${many(r.bad.length, 'document')} could not be read.` : ''}`); if (view === 'files') shelf(); else if (view === 'search' && ask.value.trim() && drawn === turn) run(ask.value); else tell(); }
  catch (e) { if (mine === left) { mine.end = true; toast(`The documents were not read: ${e.message}.`); } }
}
const papers = () => (left && !left.end ? `Still reading the documents, such as PDF and Word: ${nf(left.done)} of ${nf(left.of)}. Their names are found already.` : ''), still = () => left && !left.end && h('p', { class: 'say', id: 'papers', 'aria-live': 'off' }, papers());
$('#folder').addEventListener('change', e => { const l = [...e.target.files], name = l[0]?.webkitRelativePath.split('/')[0] || 'Your files'; e.target.value = ''; take(l.map(file => ({ file, name: file.name, path: file.webkitRelativePath.split('/').slice(1).join('/') || file.name })).filter(f => reads(f.name, f.file.size) && f.path.split('/').slice(0, -1).every(enter)).slice(0, MOST), name); });

// ---------- Search ----------
const icon = d => h('svg', { class: 'icon', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d })), HERE = 'M5 12h13.5m-5.5-5.5 5.5 5.5-5.5 5.5', OUT = 'M8 16 16 8M9.5 8H16v6.5';
const row = (title, sub, act, tag) => { const out = typeof act === 'string' && !/^\.\.|^#/.test(act), inside = [h('span', { class: 'grow' }, h('b', {}, title), tag && [' ', h('span', { class: 'tag' }, tag)], sub && h('small', {}, sub)), icon(out ? OUT : HERE)]; return typeof act === 'string' ? h('a', { class: 'line', href: act, ...(out ? away : {}) }, inside) : h('button', { class: 'line', type: 'button', onclick: act }, inside); };
const SOURCE = { portal: 'Guide', 'your files': 'Your files', 'built-in': 'Help' }, web = (q, first, live) => row(`Search the web for “${q.length > 48 ? q.slice(0, 48).trimEnd() + '…' : q}”`, live ? 'tSearch answers this one itself and asks a service for it' : first ? 'Best for recipes, delivery, and places near you' : 'Opens tSearch, for what is not on this computer', `../tsearch/?q=${encodeURIComponent(q)}`);
const found = r => row(r.title, r.snippet.replace(/\s+/g, ' ').slice(0, 160), () => reader(r), SOURCE[r.source]);
async function copy(text, then) { try { await navigator.clipboard.writeText(text); toast(then); } catch { body.append(h('label', { class: 'f pad' }, 'The browser did not allow copying. Take it from here:', h('textarea', { rows: 8, readonly: true, value: text }))); } }

/** The request as it goes to an assistant. Nothing goes anywhere before somebody presses a button. */
function helper(text, { rows = 4, name = 'Your request', make = x => x, write } = {}) {
  const area = h('textarea', { rows, value: text, placeholder: write ? 'Paste the message that you want to answer' : '' }), out = h('div', { 'aria-live': 'polite' }), box = h('div', { class: 'help' }, h('label', { class: 'f' }, name, area), h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => copy(make(area.value.trim()), 'Copied. Paste it into the assistant that you use.') }, 'Copy it for an assistant'), h('a', { class: 'btn', href: 'https://claude.ai/new', ...away }, 'Open Claude')), out);
  if (write && 'LanguageModel' in globalThis) import('../tsearch/writer.js').then(async m => { const kind = await m.model(); if (!kind) return; const b = h('button', { class: 'btn primary', type: 'button', onclick: async () => {
    const said = area.value.trim(); if (!said) return toast('Paste the message first.'); b.disabled = true; const t = h('p', { class: 'draft' }, 'Writing…'); fill(out, t);
    try { t.textContent = await m.write('You draft replies for somebody who reads them before sending. Plain text only.', write(said), p => { if (kind !== 'available') t.textContent = `Chrome is downloading its model: ${Math.round(p * 100)}%`; }, 2400); out.append(h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: () => copy(t.textContent, 'Copied. You send it.') }, 'Copy the drafts'), h('span', { class: 'muted small' }, 'Written on this device. Read it before you send it.'))); } catch (e) { fill(out, note(`Nothing was written: ${e.message}.`, true)); } b.disabled = false;
  } }, 'Draft two replies here'); box.querySelector('.row').prepend(b); if (kind !== 'available') box.append(h('p', { class: 'muted small' }, 'To draft here Chrome downloads its own model once, a few gigabytes.')); }).catch(() => {});
  return box;
}
const PLACE = { whatsapp: ['Open WhatsApp', 'If you see a square code, scan it with WhatsApp on your phone once', 'https://web.whatsapp.com/'], linkedin: ['Open LinkedIn messaging', 'In a new tab', 'https://www.linkedin.com/messaging/'], email: ['Open your email', 'Gmail, in a new tab. Another mail program works as well', 'https://mail.google.com/'] };
/** What a goal brings before the results of the search. Nothing for a plain search. */
function goal(i) {
  if (i.kind === 'choose') return [note(i.summary), head('Choose one'), i.options.map(o => row(label(o), o.kind !== 'message' && under(o), () => { forced = pick(o); run(i.query); }))];
  if (i.kind === 'message') return [note(i.summary), row(...PLACE[i.channel]), helper('', { name: 'The message', rows: 5, make: said => (said ? draftPrompt(i.channel, said) : replyPrompt(i.channel, i.query)), write: said => draftPrompt(i.channel, said) })];
  if (i.kind === 'task') return [note(i.summary), helper(i.query)];
  if (i.kind !== 'project' || !i.about) return null; const at = grants.files ? locate(i.about, files, root) : { dirs: [], name: i.about }, l = at.dirs.slice(0, 5), todo = rest(i.query, at.name), repo = /^[\w.-]+\/[\w.-]+(?=\s|$)/.exec(i.about)?.[0];
  if (l.length) return l.flatMap((dir, k) => { const own = files.filter(f => !dir || f.path.startsWith(dir + '/')), name = dir || root; return [head(`Found “${name.split('/').pop()}”`), row(`See its ${many(own.length, 'file')}`, dir ? `${root}/${dir}` : root, () => { filter = dir; show('files'); }), k === 0 && helper([todo ? `I want to work on my project “${name}”: ${todo}` : `I want to work on my project “${name}”. Ask me what I want to change.`, `Its files:\n${own.slice(0, 80).map(f => f.path).join('\n')}${own.length > 80 ? `\nand ${own.length - 80} more` : ''}`].join('\n\n'), { rows: 7 })]; });
  if (repo) return [note(`${grants.files ? `There isn’t a folder called “${repo}” in “${root}”. ` : ''}It looks like a project on GitHub. If it is public, you can work on it from here.`), row('Look at the code', `github.com/${repo}`, `https://github.com/${repo}`), row('Edit it in the browser', 'An editor by GitHub. It asks you to sign in', `https://github.dev/${repo}`), row('Set it up on this computer', 'Dev Env AI reads what it needs and writes the commands', `../dev-env-ai/?repo=${encodeURIComponent(repo)}`), row('Ask its documentation', 'supportbot reads its Markdown files and answers from them', `../supportbot/?repo=${encodeURIComponent(repo)}`)];
  return [note(grants.files ? `There isn’t a folder called “${i.about}” in “${root}”.` : `teddyOS may not look at your folders yet, so it cannot tell whether there is one called “${i.about}”.`), row(grants.files ? 'Choose another folder' : 'Choose the folder with your projects', 'It is read on this computer and goes nowhere', choose), row(`Look for “${i.about}” on GitHub`, 'Opens the search of GitHub', `https://github.com/search?type=repositories&q=${encodeURIComponent(i.about)}`)];
}
function idle() {
  lit(''); const on = [grants.files && `“${root}”`, grants.web && 'the guide', grants.help && 'built-in help'].filter(Boolean), off = [!grants.files && 'your files', !grants.web && 'search the web', !grants.help && 'built-in help'].filter(Boolean);
  fill(body, h('p', { class: 'say' }, on.length ? 'Write what you want to do, in English or in Greek, or press one of the examples.' : 'Everything is turned off. Open Permissions to turn on what teddyOS may search.', on.length > 0 && ` Looking in: ${on.join(', ')}.`), h('div', { class: 'tries' }, [...(grants.files ? ['biggest files', 'how many files do I have', 'τι άλλαξα χθες'] : ['reply to my WhatsApp messages', 'πίτσα κοντά μου']), 'days until easter', 'privacy'].map(q => h('button', { class: 'btn', type: 'button', lang: /[α-ω]/.test(q) ? 'el' : null, onclick: () => say(q) }, q))), off.length > 0 && h('div', { class: 'off' }, h('span', {}, `Turned off: ${off.join(', ')}`), h('a', { href: '#permissions' }, 'Change permissions')));
}
/** Which of the five lines the words were taken for, and what the desktop does with such a request. Both stand on the page already. */
function lit(kind) { const all = $$('#kinds button'), on = all.find(b => b.dataset.kind === kind); for (const b of all) b.setAttribute('aria-current', String(b === on)); if (on) $('#kinds').style.setProperty('--at', all.indexOf(on)); $('#there').hidden = !on; $('#there b + span').textContent = on?.dataset.there || ''; }
/** An example starts from the beginning, also when the same words led to a choice before. */
const say = q => { forced = null; ask.value = q; run(q); };
/** The first sight: the first of the five sentences gets written into the field, and its real answer follows. Nothing is searched for it, so nothing is fetched. */
async function example() {
  const mine = turn, q = eg, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, i = own(classify(q), q);
  for (let n = calm ? q.length : 0; n <= q.length; n++) { if (mine !== turn) return; ask.value = q.slice(0, n); if (!calm) await new Promise(r => setTimeout(r, n ? 34 : 420)); }
  if (mine !== turn) return; lit(kindOf(i)); fill(body, goal(i)); body.className = 'first';
}
/** Files by when they changed, how large they are or what kind they are. */
const stamp = t => new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', ...(new Date(t).getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : { hour: 'numeric', minute: '2-digit' }) }), about = f => [f.path !== f.name && f.path, f.time > 0 && stamp(f.time), f.size >= 0 && size(f.size)].filter(Boolean).join(' · ');
function stock(want, most = 30) {
  if (!grants.files) return [note('teddyOS sees none of your files until you choose a folder. They stay on this computer.'), row('Choose a folder', 'The files in it can be read and searched, and nothing else', choose)];
  const r = pickFiles(want, files), more = h('div', {}), line = f => row(f.name, about(f), () => reader({ title: f.name, url: f.path, source: 'your files' }));
  if (r.list.length > most) fill(more, h('div', { class: 'pad' }, h('button', { class: 'btn sm', type: 'button', onclick: () => fill(more, r.list.slice(most, 1000).map(line), r.list.length > 1000 && note(`and ${nf(r.list.length - 1000)} more.`)) }, `Show ${nf(Math.min(r.list.length, 1000) - most)} more`)));
  return [head(r.title), r.list.length > 0 && note(`${size(r.bytes)} together${want.count || !want.ends ? `: ${r.kinds.slice(0, 8).map(([e, n]) => `${nf(n)} ${e}`).join(', ')}${r.kinds.length > 8 ? ` and ${r.kinds.length - 8} other kinds` : ''}` : ''}. In “${root}”, only the kinds that can be read here.`), !r.list.length && note(`Nothing in “${root}” fits. Only the kinds that can be read here are counted.`), r.list.slice(0, most).map(line), more];
}
/** A Greek request is understood by its English, and stays as it was typed. */
const own = (i, query) => ({ ...i, query, options: i.options.map(o => ({ ...o, query })) });
/** The answer itself, when the question has one that needs no service. The part of tSearch that knows them comes with the first question. */
let knows = null; const theAnswers = () => (knows ||= import('./answers.js').catch(() => { knows = null; return null; })), day = () => new Date().toLocaleDateString('sv');
/** Words that stand further inside a file than the search above looks. */
async function deeper(q, seen, mine, none) {
  const spot = h('div', { 'aria-live': 'polite' }, wait('Reading the files to the end')); body.append(spot); let o; try { o = await (await theFrame()).deep(q, seen); } catch (e) { if (mine === turn) fill(spot, note(`The files were not read to the end: ${e.message}.`, true)); return; }
  if (mine !== turn) return; fill(spot, !o.results.length && none, o.results.length > 0 && [head('Further inside your files'), o.results.map(r => row(r.title, `${r.page ? `${/\.(?:pptx|odp)$/i.test(r.title) ? 'Slide' : 'Page'} ${nf(r.page)}` : `Line ${nf(r.line)}`}: ${r.snippet}`, () => reader(r), r.times > 1 ? `${nf(r.times)} lines` : ''))], o.read < o.of && note(`That took too long, so ${nf(o.read)} of ${many(o.of, 'long file')} were read to the end.`));
}
async function run(text) {
  const q = text.trim().slice(0, 400), mine = ++turn; view = 'search'; eg = ''; mark(); if (!q) { forced = null; return idle(); } const wants = !forced && wantsFiles(q); if (wants && !wants.bare) { drawn = turn; lit('files'); return fill(body, stock(wants), still()); } if (forced && forced.query !== q) forced = null; const en = inEnglish(q) || q, i = forced || own(classify(en), q), some = wants && grants.files && i.kind === 'lookup', first = some ? stock(wants, 5) : goal(i), slow = setTimeout(() => mine === turn && fill(body, first, wait(grants.web && !guide?.ready ? 'Getting the guide, about 6 MB, once' : 'Searching')), 250); lit(kindOf(i, some, webFirst(en))); if (first) fill(body, first);
  let o, bad = '', fits = []; const parts = { help: help || [], folders: root ? [root] : [], files: async (x, n) => { try { return (fits = await (await theFrame()).search(q, n)); } catch (e) { bad = `Your files were not searched: ${e.message}.`; return []; } }, web: async (x, n) => { try { const g = await theGuide(); guide.ready = true; return g.search(x, n); } catch { bad = 'The guide did not load. Check the connection and try again.'; return []; } } };
  await helped; parts.help = help || []; o = await search(en, grants, parts); clearTimeout(slow); if (mine !== turn) return; drawn = turn; if (o.webFirst && en !== q) o.results.push(...fits.filter(r => r.matched === r.terms && !o.results.includes(r)));
  if (help === null && grants.help) bad ||= 'The built-in help did not load.';
  const said = [bad && note(bad, true), still(), o.notes.map(t => note(t))], hits = o.results.map(found), also = (name, l = o.results) => l.length > 0 && (l.some(r => r.source === 'your files') ? [head(name), l.map(found)] : h('details', { class: 'also' }, h('summary', {}, `${name}: ${many(l.length, 'page')}`), l.map(found))); const whole = grants.files && !bad && terms(q).length > 0, more = none => { if (whole) deeper(q, o.results.filter(r => r.source === 'your files').map(r => r.url), mine, none); }, none = !hits.length && !bad && note(terms(q).length ? ['Nothing found in what is turned on.', o.denied.length > 0 && [` Turned off: ${o.denied.join(', ').toLowerCase()}. `, h('a', { href: '#permissions' }, 'Change permissions')]] : 'Type a word to look for.');
  if (first) { fill(body, first, also('Also found'), said); return i.kind === 'project' ? undefined : more(); }
  const a = forced ? null : await theAnswers(), kind = a?.known(q, day()) || ''; if (mine !== turn) return; const told = kind === 'here' && a.answer(q, x => { ask.value = x; run(x); }, () => mine === turn);
  if (told) { const all = o.results.filter(r => r.matched >= r.terms && (r.terms > 1 || r.source === 'your files')); fill(body, told, said, also('Also found', all)); body.append(web(q)); return more(); }
  if (o.webFirst || kind) { fill(body, web(q, true, kind), said, also('Also on this computer')); return more(); } fill(body, hits, said, !whole && none); more(none); body.append(web(q));
}
/** One result, whole. */
async function reader(r) {
  const mine = ++turn, back = h('button', { class: 'btn sm', type: 'button', onclick: () => run(ask.value) }, 'Back to the results'), top = [h('div', { class: 'pad' }, back), h('h2', { class: 'pad' }, r.title)];
  if (r.source === 'your files') { fill(body, top, wait('Opening')); try { const { text, more, from, page, paper: doc } = await (await theFrame()).open(r.url, r.line); if (mine !== turn) return; fill(body, top, h('p', { class: 'say' }, `${root}/${r.url}${page ? `, from page ${nf(page)}` : from ? `, from line ${nf(from)}` : more ? ', the beginning of it' : ''}${doc || page ? '. The text of it, without pictures and layout' : ''}`), h('pre', { class: 'file' }, text)); } catch (e) { fill(body, top, note(`It did not open: ${e.message}.`, true)); } return; }
  if (r.source === 'built-in') return fill(body, top, h('p', { class: 'read' }, r.text || r.snippet), h('p', { class: 'say' }, 'From the help that comes with teddyOS. It is written for the real system, so it also speaks of things that a page cannot do.'));
  const d = (await theGuide()).docs.find(x => x.t === r.title && x.u === r.url); if (mine === turn) fill(body, top, h('p', { class: 'read' }, d?.b || r.snippet), h('p', { class: 'say' }, r.category === 'note' ? h('a', { href: r.url }, 'Open the note in tSearch') : [h('a', { href: r.url, ...away }, 'The whole article on Wikipedia'), ', from which this is, CC BY-SA 4.0']));
}

/** A page that is no search: what it is on the left, the rest on the right. */
const page = (title, text, ...rest) => fill(body, h('header', { class: 'side' }, h('h1', {}, title), h('p', {}, text)), h('div', {}, rest));

// ---------- Permissions ----------
const flip = (id, title, what, badge, why, on, act, more) => h('div', { class: 'perm' }, h('label', { class: 'row between', for: id }, h('span', {}, h('b', {}, title), ' ', h('span', { class: 'tag' }, badge), h('small', {}, what)), h('input', { type: 'checkbox', role: 'switch', id, checked: on, onchange: e => act(e.target.checked) })), h('p', { class: 'small muted' }, why), more);
function permissions() {
  const lock = h('span', { class: 'small', 'aria-live': 'polite' });
  page(['What it may ', h('i', {}, 'look in')], 'teddyOS searches only where you let it. Everything that is not on is off.',
    flip('p-help', 'Built-in help', 'Search the guide that came with teddyOS', 'a switch', 'Not a lock: the help is a file of this page either way.', grants.help, on => { grants.help = on; save(); again(body, permissions); }),
    flip('p-files', 'Your files', grants.files ? `“${root}”, ${many(files.length, 'file')}` : 'Let teddyOS search a folder you choose', 'a lock, held by the browser', 'It can only look inside the folder you pick, and it cannot change anything there. The files are read in a frame whose requests the browser refuses, so they cannot leave. The browser forgets the folder when you close the page.', grants.files, on => { if (on) { permissions(); choose(); } else { grants.files = false; files = []; root = ''; left = null; if (frame) theFrame().then(f => f.take([])); again(body, permissions); } }, h('div', { class: 'row' }, grants.files && h('button', { class: 'btn sm', type: 'button', onclick: choose }, 'Another folder'), h('button', { class: 'btn sm', type: 'button', onclick: async () => { fill(lock, 'Trying'); try { const s = await (await theFrame()).out(location.origin + location.pathname); fill(lock, s === 'closed' ? 'Closed. The frame asked for this very page and the browser refused.' : 'Open! This browser does not hold the lock, so do not give it private files.'); } catch (e) { fill(lock, `It could not be tried: ${e.message}.`); } } }, 'Try the lock'), lock)),
    flip('p-web', 'Search the web', 'Look things up in the guide, the pages of tSearch', 'a switch', 'Off, this page gets nothing but its own files. On, it downloads the guide once, about 6 MB, and searches it here. What you type stays here either way, unless you open another page with it.', grants.web, on => { grants.web = on; save(); again(body, permissions); if (on) theGuide().then(g => { guide.ready = true; toast(`${nf(g.docs.length)} pages are ready.`); }, () => toast('The guide did not load. It is tried again when you search.')); }),
    h('p', { class: 'say' }, 'The real system has two more, for sharing logs and for automatic updates. A page has no logs and is always the newest one, so there is nothing to allow.'));
}

// ---------- Files and the real system ----------
let filter = '';
function shelf() {
  const l = files.filter(f => !filter || f.path.startsWith(filter + '/')); page(grants.files ? `“${filter ? filter.split('/').pop() : root}”` : ['Your files, ', h('i', {}, 'read only here')], grants.files ? [`${many(l.length, 'file')}${filter ? ` in “${root}/${filter}”` : ''}. The browser forgets the folder when you close the page.`, h('span', { class: 'row' }, filter && h('button', { class: 'btn', type: 'button', onclick: () => { filter = ''; shelf(); } }, 'All of them'), h('button', { class: 'btn', type: 'button', onclick: choose }, 'Another folder'))] : ['teddyOS sees none of your files until you choose a folder. They stay on this computer.', h('span', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: choose }, 'Choose a folder'))], !grants.files ? [head('What you can ask then'), [['files I changed this week', 'finds files by day, kind and size'], ['rent contract', 'finds words, to the end of every file, and in a PDF names the page'], ['work on lantern', 'finds the folder with this name and writes the request for an AI']].map(([q, what]) => h('div', { class: 'cmd' }, h('q', {}, q), h('small', {}, what))), note('Text, code, PDF, Word, PowerPoint, Excel and books in the folder can be read and searched, and nothing else.')] : [still(), left?.end && left.bad.length > 0 && !filter && h('details', { class: 'pad small' }, h('summary', {}, `${many(left.bad.length, 'document')} could not be read`), left.bad.slice(0, 100).map(x => h('p', { class: 'muted' }, `${x.path}: ${x.why}`))), l.slice(0, 300).map(f => row(f.name, about(f), () => reader({ title: f.name, url: f.path, source: 'your files' }))), l.length > 300 && note(`and ${nf(l.length - 300)} more. Search finds them.`)]);
}
const command = (c, what) => h('div', { class: 'cmd' }, h('code', {}, c), h('small', {}, what));
const real = () => page(['Install ', h('i', {}, 'the desktop')], 'This page is its search, with the same rules and the same help. The system itself is Debian, a Linux, with this search, a dock and a few apps. It runs in a virtual machine: a computer in a window of yours.', head('On a Mac with an Apple chip, with UTM and QEMU, two programs that run such a computer'), h('div', { class: 'cmds' }, command('git clone https://github.com/theoko/os && cd os', 'gets the code'), command('make linux-init', 'once: a disk with Debian'), command('make linux-provision', 'once: the desktop and a browser'), command('make linux-product', 'puts Search, the dock and the look into it'), command('make desktop', 'every day: opens it in UTM'), command('make linux-iso', 'only for a USB stick: makes an image that starts from it')), h('div', { class: 'pad row' }, h('button', { class: 'btn', type: 'button', onclick: () => copy('git clone https://github.com/theoko/os && cd os\nmake linux-init\nmake linux-provision\nmake linux-product\nmake desktop\n', 'The commands are copied.') }, 'Copy the commands'), h('a', { class: 'btn', href: 'https://github.com/theoko/os', ...away }, 'The code on GitHub', icon(OUT))), h('p', { class: 'say' }, 'Only the desktop can open your apps, sign in to an assistant for you and keep your folders open. Only this page reads PDF and Word files, understands Greek and answers questions such as “files I changed today”.'));

// ---------- the pages and the folder under the answer ----------
const VIEWS = { search: () => run(ask.value), files: shelf, permissions, install: real }, TITLE = document.title, here = () => { const v = location.hash.slice(1); return Object.hasOwn(VIEWS, v) ? v : 'search'; };
function mark() {
  for (const a of $$('#pages a')) { const on = a.hash.slice(1) === view; on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (on) document.title = view === 'search' ? TITLE : `${a.textContent} · teddyOS`; } $('main').dataset.view = view; $('#eg').hidden = !eg; body.className = ''; body.setAttribute('aria-live', view === 'search' && !eg ? 'polite' : 'off');
  const of = grants.files ? `“${root}” is open, ${many(files.length, 'file')}.` : 'Try it on your own files.'; if ($('#foot b')?.textContent !== of) fill($('#foot'), icon('M3.5 5.5h6l2 2.5h9v10.5h-17Z'), h('p', {}, h('b', {}, of), ' ', grants.files ? 'The browser forgets it when you close the page.' : 'They are read in this browser and sent nowhere.'), h('button', { class: 'btn', type: 'button', onclick: choose }, grants.files ? 'Another folder' : 'Choose a folder'));
}
function draw(v) { view = v; turn++; if (eg) { eg = ''; ask.value = ''; } mark(); VIEWS[v](); if (v === 'search') ask.focus({ preventScroll: true }); }
function show(v) { if (v === here()) draw(v); else location.hash = v; }
addEventListener('hashchange', () => { draw(here()); scrollTo(0, 0); });
for (const a of $$('.site-mark, #pages a')) a.addEventListener('click', () => { filter = ''; if (a.hash.slice(1) === here()) draw(here()); });
for (const b of $$('.kinds button')) b.addEventListener('click', () => say($('q', b).textContent));
let typing = 0; ask.addEventListener('input', () => { theAnswers(); clearTimeout(typing); typing = setTimeout(() => run(ask.value), 160); }); $('#top').addEventListener('submit', e => { e.preventDefault(); clearTimeout(typing); run(ask.value); });
// The example makes room for whoever wants to write.
ask.addEventListener('focus', () => { if (eg) run(ask.value = ''); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && view === 'search' && ask.value) { ask.value = ''; run(''); ask.focus(); } });
const KEEP = 'teddyos:theme', html = document.documentElement, system = matchMedia('(prefers-color-scheme:light)'), look = t => { html.dataset.theme = t; $('#theme').setAttribute('aria-label', `Switch to the ${t === 'light' ? 'dark' : 'light'} theme`); $('meta[name=theme-color]').content = getComputedStyle(html).getPropertyValue('--bg').trim(); };
look(html.dataset.theme); $('#theme').addEventListener('click', () => { const t = html.dataset.theme === 'light' ? 'dark' : 'light'; look(t); try { localStorage.setItem(KEEP, t); } catch { /* a private window */ } }); system.addEventListener('change', () => { try { if (localStorage.getItem(KEEP)) return; } catch { /* no storage, no choice */ } look(system.matches ? 'light' : 'dark'); });
// Whoever was quicker than this page keeps the words.
if (here() !== 'search') draw(here()); else if (ask.value || document.activeElement === ask) run(ask.value); else { mark(); example(); }
