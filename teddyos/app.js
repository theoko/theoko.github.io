import { $, h, fill, toast } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { box } from './box.js';
import { Guide, MOST, enter, locate, readable, rest, search, terms } from './engine.js';
import { inEnglish } from './greek.js';
import { classify, draftPrompt, label, pick, replyPrompt, under } from './intent.js';

const body = $('#body'), ask = $('#ask'), nf = n => n.toLocaleString('en-US'), many = (n, one, more = one + 's') => `${nf(n)} ${n === 1 ? one : more}`, away = { target: '_blank', rel: 'noopener' }, KEY = 'teddyos:permissions';
const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })(), grants = { help: saved.help !== false, files: false, web: saved.web === true };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ help: grants.help, web: grants.web })); } catch { /* a private window */ } };
const wait = text => h('div', { class: 'row muted pad' }, h('span', { class: 'spin' }), ' ', text), note = (text, bad) => h('p', { class: bad ? 'note bad' : 'say' }, text), head = text => h('h3', { class: 'part' }, text), breath = () => new Promise(r => setTimeout(r, 20));
let help = [], guide = null, files = [], root = '', frame = null, view = 'search', turn = 0, forced = null;

// ---------- what may be searched ----------
const helped = fetch(new URL('help.json', import.meta.url)).then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(d => { help = d.docs; }).catch(() => { help = null; });
const theFrame = () => (frame ||= fetch(import.meta.resolve('./engine.js')).then(r => { if (!r.ok) throw new Error('a part of this page did not load'); return r.text(); }).then(box).catch(e => { frame = null; throw e; }));
async function theGuide() { return (guide ||= loadData('tsearch/docs.json').then(async d => { await breath(); return new Guide(d.docs.map(([t, b, , own]) => ({ t, b, u: own ? `../tsearch/?note=${encodeURIComponent(own)}` : `https://en.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, '_'))}`, c: own ? 'note' : 'wiki' }))); }).catch(e => { guide = null; throw e; })); }
/** The text files of a folder that somebody chose, without opening them. */
async function walk(dir, at = '', out = []) { for await (const e of dir.values()) { if (out.length >= MOST) break; if (e.kind === 'directory') { if (enter(e.name)) await walk(e, `${at}${e.name}/`, out); } else if (readable(e.name, 0)) { try { const file = await e.getFile(); if (readable(e.name, file.size)) out.push({ name: e.name, path: at + e.name, file }); } catch { /* one that cannot be read is no reason to stop */ } } } return out; }
async function choose() {
  if (!globalThis.showDirectoryPicker) { $('#folder').click(); return; }
  let dir; try { dir = await showDirectoryPicker({ id: 'teddyos', mode: 'read' }); } catch (e) { if (e.name !== 'AbortError') toast('The browser did not open a folder.'); return; } fill(body, wait(`Looking through “${dir.name}”`)); await take(await walk(dir), dir.name);
}
async function take(list, name) {
  try { const f = await theFrame(), show = n => fill(body, wait(`Reading “${name}”: ${nf(n)} of ${nf(list.length)} files`)); show(0); const { bad } = await f.take(list, show); files = list.map(({ name: n, path }) => ({ name: n, path })); root = name; grants.files = true; if (!list.length) toast('There are no text files in this folder.'); else toast(`${many(list.length, 'file')} can be searched now.${bad ? ` ${many(bad, 'file')} could not be read.` : ''}`); }
  catch (e) { grants.files = false; toast(`The folder was not read: ${e.message}.`); } show(view);
}
$('#folder').addEventListener('change', e => { const l = [...e.target.files], name = l[0]?.webkitRelativePath.split('/')[0] || 'Your files'; e.target.value = ''; take(l.map(file => ({ file, name: file.name, path: file.webkitRelativePath.split('/').slice(1).join('/') || file.name })).filter(f => readable(f.name, f.file.size) && f.path.split('/').slice(0, -1).every(enter)).slice(0, MOST), name); });

// ---------- Search ----------
const row = (title, sub, act, tag) => { const inside = [h('span', { class: 'grow' }, h('b', {}, title), sub && h('small', {}, sub)), tag && h('span', { class: 'tag' }, tag), h('span', { class: 'go', 'aria-hidden': 'true' }, '›')]; return typeof act === 'string' ? h('a', { class: 'line', href: act, ...(/^\.\.|^#/.test(act) ? {} : away) }, inside) : h('button', { class: 'line', type: 'button', onclick: act }, inside); };
const SOURCE = { portal: 'Guide', 'your files': 'Your files', 'built-in': 'Help' }, web = (q, first) => row(`Search the web for “${q.length > 48 ? q.slice(0, 48).trimEnd() + '…' : q}”`, first ? 'Best for recipes, delivery, and places near you' : 'Opens tSearch, for what is not on this computer', `../tsearch/?q=${encodeURIComponent(q)}`);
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
  if (i.kind === 'choose') return [note(i.summary), head('Choose one'), i.options.map(o => row(label(o), under(o), () => { forced = pick(o); run(i.query); }))];
  if (i.kind === 'message') return [note(i.summary), row(...PLACE[i.channel]), helper('', { name: 'The message', rows: 5, make: said => (said ? draftPrompt(i.channel, said) : replyPrompt(i.channel, i.query)), write: said => draftPrompt(i.channel, said) })];
  if (i.kind === 'task') return [note(i.summary), helper(i.query)];
  if (i.kind !== 'project' || !i.about) return null; const at = grants.files ? locate(i.about, files, root) : { dirs: [], name: i.about }, l = at.dirs.slice(0, 5), todo = rest(i.query, at.name), repo = /^[\w.-]+\/[\w.-]+(?=\s|$)/.exec(i.about)?.[0];
  if (l.length) return l.flatMap((dir, k) => { const own = files.filter(f => !dir || f.path.startsWith(dir + '/')), name = dir || root; return [head(`Found “${name.split('/').pop()}”`), row(`See its ${many(own.length, 'file')}`, dir ? `${root}/${dir}` : root, () => { filter = dir; show('files'); }), k === 0 && helper([todo ? `I want to work on my project “${name}”: ${todo}` : `I want to work on my project “${name}”. Ask me what I want to change.`, `Its files:\n${own.slice(0, 80).map(f => f.path).join('\n')}${own.length > 80 ? `\nand ${own.length - 80} more` : ''}`].join('\n\n'), { rows: 7 })]; });
  if (repo) return [note(`${grants.files ? `There isn’t a folder called “${repo}” in “${root}”. ` : ''}It looks like a project on GitHub. If it is public, you can work on it from here.`), row('Look at the code', `github.com/${repo}`, `https://github.com/${repo}`), row('Edit it in the browser', 'An editor by GitHub. It asks you to sign in', `https://github.dev/${repo}`), row('Set it up on this computer', 'Dev Env AI reads what it needs and writes the commands', `../dev-env-ai/?repo=${encodeURIComponent(repo)}`), row('Ask its documentation', 'supportbot reads its Markdown files and answers from them', `../supportbot/?repo=${encodeURIComponent(repo)}`)];
  return [note(grants.files ? `There isn’t a folder called “${i.about}” in “${root}”.` : `teddyOS may not look at your folders yet, so it cannot tell whether there is one called “${i.about}”.`), row(grants.files ? 'Choose another folder' : 'Choose the folder with your projects', 'It is read on this computer and goes nowhere', choose), row(`Look for “${i.about}” on GitHub`, 'Opens the search of GitHub', `https://github.com/search?type=repositories&q=${encodeURIComponent(i.about)}`)];
}
function idle() {
  const on = [grants.files && `“${root}”`, grants.web && 'the guide', grants.help && 'built-in help'].filter(Boolean), off = [!grants.files && 'your files', !grants.web && 'search the web', !grants.help && 'built-in help'].filter(Boolean);
  fill(body, h('p', { class: 'idle' }, on.length ? 'Try “work on …” for a project, “reply to my WhatsApp messages”, or type any question, in English or in Greek.' : 'Everything is turned off. Open Permissions to turn on what teddyOS may search.', on.length > 0 && ` Looking in: ${on.join(', ')}.`), h('div', { class: 'tries' }, ['what is teddyOS', 'reply to my messages', 'work on theoko/filing-search', 'pizza near me', 'privacy'].map(q => h('button', { class: 'btn sm', type: 'button', onclick: () => { ask.value = q; run(q); } }, q))), off.length > 0 && h('div', { class: 'off' }, h('span', {}, `Turned off: ${off.join(', ')}`), h('button', { class: 'btn sm', type: 'button', onclick: () => show('permissions') }, 'Change permissions')));
}
/** A Greek request is understood by its English, and stays as it was typed. */
const own = (i, query) => ({ ...i, query, options: i.options.map(o => ({ ...o, query })) });
/** Words that stand further inside a file than the search above looks. */
async function deeper(q, seen, mine, none) {
  const spot = h('div', { 'aria-live': 'polite' }, wait('Reading the files to the end')); body.append(spot); let o; try { o = await (await theFrame()).deep(q, seen); } catch (e) { if (mine === turn) fill(spot, note(`The files were not read to the end: ${e.message}.`, true)); return; }
  if (mine !== turn) return; fill(spot, !o.results.length && none, o.results.length > 0 && [head('Further inside your files'), o.results.map(r => row(r.title, `Line ${nf(r.line)}: ${r.snippet}`, () => reader(r), r.times > 1 ? `${nf(r.times)} lines` : ''))], o.read < o.of && note(`That took too long, so ${nf(o.read)} of ${many(o.of, 'long file')} were read to the end.`));
}
async function run(text) {
  const q = text.trim().slice(0, 400), mine = ++turn; view = 'search'; mark(); if (!q) { forced = null; return idle(); } if (forced && forced.query !== q) forced = null; const en = inEnglish(q) || q, i = forced || own(classify(en), q), first = goal(i), slow = setTimeout(() => mine === turn && fill(body, first, wait(grants.web && !guide?.ready ? 'Getting the guide, about 6 MB, once' : 'Searching')), 250); if (first) fill(body, first);
  let o, bad = '', fits = []; const parts = { help: help || [], folders: root ? [root] : [], files: async (x, n) => { try { return (fits = await (await theFrame()).search(q, n)); } catch (e) { bad = `Your files were not searched: ${e.message}.`; return []; } }, web: async (x, n) => { try { const g = await theGuide(); guide.ready = true; return g.search(x, n); } catch { bad = 'The guide did not load. Check the connection and try again.'; return []; } } };
  await helped; parts.help = help || []; o = await search(en, grants, parts); clearTimeout(slow); if (mine !== turn) return; if (o.webFirst && en !== q) o.results.push(...fits.filter(r => r.matched === r.terms && !o.results.includes(r)));
  if (help === null && grants.help) bad ||= 'The built-in help did not load.';
  const said = [bad && note(bad, true), o.notes.map(t => note(t))], hits = o.results.map(found); const whole = grants.files && !bad && terms(q).length > 0, more = none => { if (whole) deeper(q, o.results.filter(r => r.source === 'your files').map(r => r.url), mine, none); }, none = !hits.length && !bad && note(terms(q).length ? `Nothing found in what is turned on.${o.denied.length ? ` Turned off: ${o.denied.join(', ').toLowerCase()}.` : ''}` : 'Type a word to look for.');
  if (first) { fill(body, first, hits.length > 0 && [head('Also found'), hits], said); return i.kind === 'project' ? undefined : more(); }
  if (o.webFirst) { fill(body, web(q, true), said, hits.length > 0 && [head('Also on this computer'), hits]); return more(); } fill(body, hits, said, !whole && none, web(q)); more(none);
}
/** One result, whole. */
async function reader(r) {
  const mine = ++turn, back = h('button', { class: 'btn sm', type: 'button', onclick: () => run(ask.value) }, 'Back to the results'), top = [h('div', { class: 'pad' }, back), h('h2', { class: 'pad' }, r.title)];
  if (r.source === 'your files') { fill(body, top, wait('Opening')); try { const { text, more, from } = await (await theFrame()).open(r.url, r.line); if (mine !== turn) return; fill(body, top, h('p', { class: 'say' }, `${root}/${r.url}${from ? `, from line ${nf(from)}` : more ? ', the beginning of it' : ''}`), h('pre', { class: 'file' }, text)); } catch (e) { fill(body, top, note(`It did not open: ${e.message}.`, true)); } return; }
  if (r.source === 'built-in') return fill(body, top, h('p', { class: 'read' }, r.text || r.snippet), h('p', { class: 'say' }, 'From the help that comes with teddyOS. It is written for the real system, so it also speaks of things that a page cannot do.'));
  const d = (await theGuide()).docs.find(x => x.t === r.title && x.u === r.url); if (mine === turn) fill(body, top, h('p', { class: 'read' }, d?.b || r.snippet), h('p', { class: 'say' }, r.category === 'note' ? h('a', { href: r.url }, 'Open the note in tSearch') : [h('a', { href: r.url, ...away }, 'The whole article on Wikipedia'), ', from which this is, CC BY-SA 4.0']));
}

// ---------- Permissions ----------
const flip = (id, title, what, badge, why, on, act, more) => h('div', { class: 'perm' }, h('label', { class: 'row between', for: id }, h('span', {}, h('b', {}, title), h('small', {}, what)), h('input', { type: 'checkbox', role: 'switch', id, checked: on, onchange: e => act(e.target.checked) })), h('p', { class: 'small muted' }, h('span', { class: 'tag' }, badge), ' ', why), more);
function permissions() {
  const lock = h('span', { class: 'small', 'aria-live': 'polite' });
  fill(body, h('h2', { class: 'pad' }, 'Permissions'), h('p', { class: 'say' }, 'What teddyOS may search. Everything that is not on is off.'),
    flip('p-help', 'Built-in help', 'Search the guide that came with teddyOS', 'on/off only', 'A switch for a feature, not a lock. The help is a file of this page either way.', grants.help, on => { grants.help = on; save(); permissions(); }),
    flip('p-files', 'Your files', grants.files ? `“${root}”, ${many(files.length, 'text file')}` : 'Let teddyOS search a folder you choose', 'the browser enforces this', 'It can only look inside the folder you pick, and it cannot change anything there. The files are read in a frame whose requests the browser refuses, so they cannot leave. The browser forgets the folder when you close the page.', grants.files, on => { if (on) { permissions(); choose(); } else { grants.files = false; files = []; root = ''; if (frame) theFrame().then(f => f.take([])); permissions(); } }, h('div', { class: 'row' }, grants.files && h('button', { class: 'btn sm', type: 'button', onclick: choose }, 'Another folder'), h('button', { class: 'btn sm', type: 'button', onclick: async () => { fill(lock, 'Trying'); try { const s = await (await theFrame()).out(location.origin + location.pathname); fill(lock, s === 'closed' ? 'Closed. The frame asked for this very page and the browser refused.' : 'Open! This browser does not hold the lock, so do not give it private files.'); } catch (e) { fill(lock, `It could not be tried: ${e.message}.`); } } }, 'Try the lock'), lock)),
    flip('p-web', 'Search the web', 'Look things up in the guide, the pages of tSearch', 'on/off only', 'Off, this page gets nothing but its own files. On, it downloads the guide once, about 6 MB, and searches it here. What you type stays here either way, unless you open another page with it.', grants.web, on => { grants.web = on; save(); permissions(); if (on) theGuide().then(g => { guide.ready = true; toast(`${nf(g.docs.length)} pages are ready.`); }, () => toast('The guide did not load. It is tried again when you search.')); }),
    h('p', { class: 'say' }, 'The real system has two more, for sharing logs and for automatic updates. A page has no logs and is always the newest one, so there is nothing to allow.'));
}

// ---------- Files and the real system ----------
let filter = '';
function shelf() {
  const l = files.filter(f => !filter || f.path.startsWith(filter + '/')); fill(body, h('h2', { class: 'pad' }, 'Files'), !grants.files ? [note('teddyOS sees none of your files until you choose a folder. They stay on this computer.'), row('Choose a folder', 'Text files in it can be read and searched, and nothing else', choose)] : [h('p', { class: 'say' }, `“${root}${filter ? '/' + filter : ''}”, ${many(l.length, 'text file')}.`, ' ', filter && h('button', { class: 'btn sm', type: 'button', onclick: () => { filter = ''; shelf(); } }, 'All of them')), l.slice(0, 300).map(f => row(f.name, f.path, () => reader({ title: f.name, url: f.path, source: 'your files' }))), l.length > 300 && note(`and ${nf(l.length - 300)} more. Search finds them.`)]);
}
const command = (c, what) => h('div', { class: 'cmd' }, h('code', {}, c), h('small', {}, what));
const real = () => fill(body, h('h2', { class: 'pad' }, 'The real teddyOS'), h('p', { class: 'say' }, 'This page is its Search, with the same rules and the same help. The system itself is Debian with this Search, a dock and a few apps, and runs in a virtual machine. On a Mac with an Apple chip:'), h('div', { class: 'cmds' }, command('git clone https://github.com/theoko/os && cd os', 'gets the code'), command('make linux-init', 'once: a disk with Debian'), command('make linux-provision', 'once: the desktop and a browser'), command('make linux-product', 'puts Search, the dock and the look into it'), command('make desktop', 'every day: opens it in UTM'), command('make linux-iso', 'makes an image that starts from a USB stick')), h('div', { class: 'pad row' }, h('button', { class: 'btn sm', type: 'button', onclick: () => copy('git clone https://github.com/theoko/os && cd os\nmake linux-init\nmake linux-provision\nmake linux-product\nmake desktop\n', 'The commands are copied.') }, 'Copy the commands'), h('a', { href: 'https://github.com/theoko/os', ...away }, 'The code on GitHub')), h('p', { class: 'say' }, 'It needs UTM and QEMU. What the page cannot do: open your apps, sign in to an assistant for you, or keep a folder open after you leave.'));

// ---------- the desktop ----------
const VIEWS = { search: () => run(ask.value), files: shelf, permissions, real }, mark = () => { for (const b of document.querySelectorAll('.dock [data-view]')) b.setAttribute('aria-pressed', String(b.dataset.view === view)); $('#top').hidden = view !== 'search'; };
function show(v) { view = v; turn++; mark(); VIEWS[v](); if (v === 'search') ask.focus({ preventScroll: true }); }
for (const b of document.querySelectorAll('.dock [data-view]')) b.addEventListener('click', () => { filter = ''; show(b.dataset.view); });
let typing = 0; ask.addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(() => run(ask.value), 160); }); $('#top').addEventListener('submit', e => { e.preventDefault(); clearTimeout(typing); run(ask.value); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && view === 'search' && ask.value) { ask.value = ''; run(''); ask.focus(); } });
const clock = () => { $('#clock').textContent = new Date().toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); }; clock(); setInterval(clock, 20000); mark(); idle();
