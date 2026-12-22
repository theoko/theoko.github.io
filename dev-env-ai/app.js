import { $, $$, h, fill, toast, download } from '../assets/lib/dom.js';
import { OS, detect, readProject, plan, script, ask } from './planner.js';
import { TOOLS } from './registry.js';
import { OLLAMA, MODELS, ollamaModels, ollamaChat, browserChat, forget } from './ai.js';

const ua = navigator.userAgentData?.platform || navigator.platform || navigator.userAgent; let os = /win/i.test(ua) ? 'win' : /mac|iphone|ipad/i.test(ua) ? 'mac' : 'linux', cur = null;
const copy = async s => { try { await navigator.clipboard.writeText(s); toast('Copied.'); } catch { toast('Copying is blocked here. Select the text instead.'); } };
const cmd = c => h('div', { class: 'cmd' }, h('pre', {}, c), h('button', { class: 'btn sm', type: 'button', onclick: () => copy(c) }, 'Copy'));
for (const [k, n] of Object.entries(OS)) $('#os').append(h('button', { class: 'btn sm', type: 'button', 'data-os': k, 'aria-pressed': k === os, onclick: () => setOs(k) }, n));
function setOs(k) { os = k; for (const b of $$('#os button')) b.setAttribute('aria-pressed', b.dataset.os === k); $('#sOs').textContent = OS[os]; if (cur) show(); }

// ---------- the editor around it ----------
const mac = /mac|iphone|ipad/i.test(ua), lines = [], file = () => (os === 'win' ? 'setup.ps1' : 'setup.sh'); let text = '', tab = 'plan', pane = 'output', shownPlan = null;
$('#keys').textContent = mac ? '⇧⌘P' : 'Ctrl+Shift+P';
/** The original's output channel: every step is written down, so nothing happens unseen. */
function log(line) { lines.push([new Date().toLocaleTimeString('en-GB'), line]); if (lines.length > 200) lines.shift(); if (pane === 'output') panel(); }
function panel() {
  fill($('#ptabs'), [['output', 'Output'], ['terminal', 'Terminal']].map(([k, n]) => h('button', { type: 'button', role: 'tab', 'aria-selected': pane === k, onclick: () => { pane = k; panel(); } }, n)), h('span', {}, pane === 'output' ? 'Dev Env AI' : 'Paste these in your own terminal'));
  const box = $('#log'); if (pane === 'output') { fill(box, lines.map(([at, l]) => h('div', {}, h('span', { class: 't' }, at), l))); box.scrollTop = box.scrollHeight; return; }
  const all = shownPlan ? shownPlan.steps.flatMap(x => x.commands || []) : []; fill(box, all.length ? all.map(c => h('div', {}, h('span', { class: 'pr' }, os === 'win' ? 'PS> ' : '$ '), c)) : 'No commands yet.');
}
const paint = l => (/^\s*#/.test(l) ? h('span', { class: 'c' }, l) : l.split(/("[^"]*"|'[^']*'|\s+)/).filter(Boolean).map((w, i) => (/^["']/.test(w) ? h('span', { class: 's' }, w) : i === 0 && !/^\s/.test(w) ? h('span', { class: 'k' }, w) : /^--?\w/.test(w) ? h('span', { class: 'o' }, w) : w)));
function editor() {
  if (!text) tab = 'plan'; fill($('#etabs'), h('button', { type: 'button', role: 'tab', 'aria-selected': tab === 'plan', onclick: () => { tab = 'plan'; editor(); } }, cur || text ? 'Plan' : 'Welcome'), text && h('button', { type: 'button', role: 'tab', 'aria-selected': tab === 'code', onclick: () => { tab = 'code'; editor(); } }, h('i', {}, os === 'win' ? 'PS' : '$'), file()));
  $('#out').hidden = tab !== 'plan'; $('#code').hidden = tab !== 'code'; $('#edit').classList.toggle('code', tab === 'code'); if (tab === 'code') fill($('#code'), text.replace(/\n$/, '').split('\n').map(l => h('div', {}, paint(l))));
}
/** Shows something in the plan tab that is not a plan: the welcome page, a note or a model's answer. */
function page(...kids) { cur = shownPlan = null; text = ''; tab = 'plan'; fill($('#out'), kids); editor(); panel(); }
const EXAMPLES = ['Set up Python development environment with Django and PostgreSQL', 'Install Node.js and npm', 'I want to install Docker', 'React front end with a Go API and Redis'];
const link = (t, onclick) => h('button', { class: 'lnk', type: 'button', onclick }, t), request = q => { $('#what').value = q; make(); };
const welcome = () => page(h('div', { class: 'welcome' }, h('h1', {}, 'Dev Env AI', h('small', {}, 'Say what you want to build, or open a project you already have.')), h('div', { class: 'cols2' }, h('div', {}, h('h2', {}, 'Start'), link('Ask to Install Software…', () => palette('ask')), link('Open a project folder…', () => $('#folder').click()), link('Select AI Model…', model), link('Show all commands', () => palette())), h('div', {}, h('h2', {}, 'Examples'), EXAMPLES.map(q => link(q, () => request(q))))), h('p', { class: 'muted' }, 'You get the install commands for your system, in the right order, as a script you can read before you run it.')));
function model() { $('#secModel').scrollIntoView({ block: 'nearest' }); $('#engine').focus(); }

const COMMANDS = () => [['Dev Env AI: Ask to Install Software', () => palette('ask')], ['Dev Env AI: Select AI Model', model], ['Dev Env AI: Read a Project Folder', () => $('#folder').click()], ...Object.entries(OS).filter(([k]) => k !== os).map(([k, n]) => [`Dev Env AI: Switch to ${n}`, () => setOs(k)]), ...(text ? [['Dev Env AI: Download the Script', save], ['Dev Env AI: Copy the Script', () => copy(text)]] : []), ['Dev Env AI: Start Over', welcome]];
const save = () => { download(file(), text, 'text/plain'); log(`💾 Downloaded ${file()}`); };
/** The command palette. In "ask" mode it is the original's input box. */
function palette(mode) {
  $('dialog.pal')?.close(); let at = 0, items = []; const ul = h('ul', { role: 'listbox', id: 'pl' }), inp = h('input', { type: 'text', role: 'combobox', 'aria-controls': 'pl', 'aria-expanded': 'true', autocomplete: 'off', spellcheck: 'false', 'aria-label': mode === 'ask' ? 'What development environment would you like to set up?' : 'Command', placeholder: mode === 'ask' ? 'e.g., Set up Python development environment with Django and PostgreSQL' : 'Type a command, or say what to install' }), d = h('dialog', { class: 'pal' }, inp, mode === 'ask' && h('p', {}, 'What development environment would you like to set up? Press Enter to confirm or Escape to cancel.'), ul);
  const go = i => { const f = items[i]?.[1]; d.close(); f?.(); }, mark = () => { [...ul.children].forEach((li, i) => { li.setAttribute('aria-selected', i === at); if (i === at) li.scrollIntoView({ block: 'nearest' }); }); };
  const draw = () => { const q = inp.value.trim(), w = q.toLowerCase().replace(/^>\s*/, ''), cmds = mode === 'ask' ? [] : COMMANDS().filter(c => w.split(/\s+/).every(x => c[0].toLowerCase().includes(x))), ask = w ? [[`Make a plan: ${q.replace(/^>\s*/, '')}`, () => request(q.replace(/^>\s*/, ''))]] : EXAMPLES.map(x => [x, () => request(x), 'example']); items = mode === 'ask' ? ask : [...cmds, ...(w && detect(w).tools.length ? ask : cmds.length ? [] : ask)]; at = 0; fill(ul, items.map(([n, , small], i) => h('li', { role: 'option', onclick: () => go(i), onpointermove: () => { if (at !== i) { at = i; mark(); } } }, n, small && h('small', {}, small)))); mark(); };
  inp.oninput = draw; inp.onkeydown = e => { const m = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (m) { e.preventDefault(); at = (at + m + items.length) % items.length; mark(); } else if (e.key === 'Enter') { e.preventDefault(); go(at); } };
  d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d) d.close(); }); document.body.append(d); d.showModal(); draw(); inp.focus();
}
$('#find').onclick = () => palette(); addEventListener('keydown', e => { if (e.key === 'F1' || ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'p')) { e.preventDefault(); palette(); } });
const ICONS = [['Ask to install software', 'M4 5h16v11H9l-5 4Z', () => $('#what').focus()], ['Read a project', 'M3 6h6l2 2h10v11H3Z', () => $('#secProject').scrollIntoView({ block: 'nearest' })], ['AI model', 'M8 8h8v8H8ZM10 3v3M14 3v3M10 18v3M14 18v3M3 10h3M3 14h3M18 10h3M18 14h3', model]];
fill($('#act'), ICONS.map(([n, d, f], i) => h('button', { type: 'button', title: n, 'aria-label': n, 'aria-pressed': i === 0, onclick: e => { for (const b of $$('#act button')) b.setAttribute('aria-pressed', b === e.currentTarget); f(); } }, h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, h('path', { d })))));
$('#sOs').onclick = () => palette(); $('#sModel').onclick = model;

function show() {
  const p = plan(cur, os), picked = new Set(cur.tools), auto = p.steps.filter(s => !picked.has(s.id)), manual = p.steps.filter(s => !s.commands); const was = text; shownPlan = p; text = script(p);
  if (text !== was) { log(`📋 ${p.steps.length} ${p.steps.length === 1 ? 'tool' : 'tools'} for ${OS[os]}: ${p.steps.map(s => s.name).join(', ')}`); if (auto.length) log(`➕ Added because others need ${auto.length === 1 ? 'it' : 'them'}: ${auto.map(s => s.name).join(', ')}`); for (const m of manual) log(`⚠️ ${m.name} has no package for ${OS[os]}`); log(`✅ ${file()} is ready. ${p.steps.flatMap(s => s.commands || []).length} commands, none was run.`); }
  fill($('#out'), h('div', { class: 'row between' }, h('p', { class: 'muted' }, `${p.steps.length} ${p.steps.length === 1 ? 'tool' : 'tools'} for ${OS[os]}${auto.length ? `, ${auto.length} added because others need ${auto.length === 1 ? 'it' : 'them'}` : ''}.`), h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: () => { tab = 'code'; editor(); } }, `Open ${file()}`), h('button', { class: 'btn sm primary', type: 'button', onclick: save }, 'Download script'))),
    cur.notes?.length > 0 && h('div', { class: 'note' }, cur.notes.map(n => h('div', {}, n))),
    h('div', { class: 'panel' }, p.steps.map(s => h('div', { class: 'step' }, h('div', { class: 'row between' }, h('h3', {}, s.name), h('button', { class: 'btn sm', type: 'button', 'aria-label': `Remove ${s.name}`, onclick: () => { const gone = new Set([s.id]); let n; do { n = gone.size; for (const t of TOOLS) if (t.needs.some(x => gone.has(x))) gone.add(t.id); } while (gone.size > n); cur.tools = cur.tools.filter(x => !gone.has(x)); cur.tools.length ? show() : welcome(); } }, 'Remove')), h('p', { class: 'small muted' }, s.why), s.commands ? s.commands.map(cmd) : h('p', {}, `No package for ${OS[os]}. `, s.link && h('a', { href: s.link, target: '_blank', rel: 'noopener' }, 'Install it from its own site')), s.check && h('p', { class: 'small muted' }, 'Check it with ', h('span', { class: 'mono' }, s.check))))),
    p.project.length > 0 && h('div', { class: 'panel stack' }, h('h3', {}, 'Then, in your project folder'), cmd(p.project.join('\n'))),
    h('p', { class: 'small muted' }, os === 'mac' ? ['These commands use Homebrew. ', h('a', { href: 'https://brew.sh', target: '_blank', rel: 'noopener' }, 'Install Homebrew'), ' first if you do not have it.'] : os === 'win' ? 'These commands use winget, which comes with Windows 10 and 11. It may ask you to accept a package’s terms.' : 'Run “sudo apt-get update” first. The script does it for you.', manual.length > 0 && ` ${manual.length} of the tools must be installed by hand.`),
    h('details', { class: 'panel' }, h('summary', {}, 'Add a tool'), h('div', { class: 'chips', style: 'margin-top:14px' }, TOOLS.filter(t => !p.steps.some(s => s.id === t.id)).map(t => h('button', { class: 'btn sm', type: 'button', onclick: () => { cur.tools.push(t.id); cur.why.set(t.id, 'You added it'); show(); } }, t.name)))));
  editor(); panel();
}
function make() {
  const q = $('#what').value.trim(); if (!q) return toast('Describe your project first.'); log(`🔍 Request: ${q}`); const d = detect(q);
  if (!d.tools.length) { log('⚠️ No known tool in that text'); return page(h('div', { class: 'panel stack' }, h('h3', {}, 'No known tool in that text'), h('p', { class: 'muted' }, 'Name the languages, frameworks or databases you want, for example “Flask with SQLite”. For anything unusual, ask the AI model.'))); }
  cur = { tools: d.tools, project: d.stacks.flatMap(s => s.project), why: d.why, notes: [] }; tab = 'plan'; show(); toPlan();
}
/** On a phone the plan sits under the form, so bring it into view. */
function toPlan() { if (matchMedia('(max-width:900px)').matches) $('#etabs').scrollIntoView({ behavior: 'smooth' }); }
$('#form').onsubmit = e => { e.preventDefault(); make(); };

const WANT = /(^|\/)(package\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|\.nvmrc|\.node-version|\.python-version|requirements\.txt|pyproject\.toml|uv\.lock|go\.mod|Cargo\.toml|pom\.xml|build\.gradle(\.kts)?|gradlew|composer\.json|Gemfile|pubspec\.yaml|CMakeLists\.txt|Chart\.yaml|Dockerfile[^/]*|(docker-)?compose[^/]*\.ya?ml|[^/]+\.(csproj|fsproj|sln|tf|ipynb))$/, NAME_ONLY = /(lock|lockb|gradlew|\.ipynb|\.sln|pnpm-lock\.yaml)$/;
async function read(list) {
  const files = [...list].map(f => ({ f, path: (f.webkitRelativePath || f.name).split('/').slice(f.webkitRelativePath ? 1 : 0).join('/') })).filter(x => WANT.test(x.path) && !/(^|\/)(node_modules|vendor|\.git)\//.test(x.path)).slice(0, 300); if (!files.length) return page(h('div', { class: 'note' }, 'There is no file here that says what the project needs, such as package.json or requirements.txt.'));
  const r = readProject(await Promise.all(files.map(async x => ({ path: x.path, text: NAME_ONLY.test(x.path) || x.f.size > 2e6 ? '' : await x.f.text() })))); if (!r.tools.length) return page(h('div', { class: 'note' }, 'The files were read, but none names a tool this page knows.')); log(`📂 Read ${files.length} ${files.length === 1 ? 'file' : 'files'}: ${files.slice(0, 6).map(x => x.path).join(', ')}${files.length > 6 ? ', …' : ''}`); tab = 'plan'; cur = { ...r, why: new Map(r.why) }; for (const [k, v] of cur.why) cur.why.set(k, 'From ' + v); show();
}
$('#folder').onchange = $('#files').onchange = e => { const l = e.target.files; if (l.length) read(l).then(() => { e.target.value = ''; }); };

// ---------- AI ----------
let ready = false;
const setup = why => [h('p', {}, why === 'origin' ? 'Ollama is running but does not accept this page yet.' : 'Ollama did not answer on this computer.'), h('p', { class: 'muted', style: 'margin:8px 0' }, 'Install it, get a model, then start it so that it accepts this page:'), cmd('ollama pull qwen2.5-coder:3b'), h('div', { style: 'height:8px' }), cmd(os === 'win' ? `$env:OLLAMA_ORIGINS="${location.origin}"; ollama serve` : `OLLAMA_ORIGINS=${location.origin} ollama serve`), h('p', { class: 'muted', style: 'margin:8px 0' }, 'Quit the Ollama app first if it is open. Your browser may ask to reach devices on your network; allow it. Safari does not allow this connection.'), h('button', { class: 'btn sm', type: 'button', onclick: engineUi }, 'Check again')];
async function engineUi() {
  const v = $('#engine').value, note = $('#aiNote'), sel = $('#model'); ready = false; sel.disabled = true; fill(sel);
  if (v === 'browser') { fill(sel, MODELS.map(([id, d]) => h('option', { value: id }, d))); sel.disabled = false; ready = !!navigator.gpu; return fill(note, h('p', { class: 'muted' }, navigator.gpu ? 'The model downloads the first time you ask, from Hugging Face. It is a few hundred megabytes and stays in this browser.' : 'This browser cannot run a model. Try a recent Chrome or Edge on a computer.'), navigator.gpu && h('button', { class: 'btn sm', type: 'button', style: 'margin-top:8px', onclick: () => forget().then(() => toast('Downloaded models removed.'), () => toast('The models could not be removed.')) }, 'Remove downloaded models')); }
  fill(note, h('button', { class: 'btn sm', type: 'button', onclick: async () => { fill(note, h('p', { class: 'row' }, h('span', { class: 'spin' }), 'Looking for Ollama')); const r = await ollamaModels(); if (!r.ok) return fill(note, setup(r.why)); if (!r.models.length) return fill(note, h('p', {}, 'Ollama is running but has no model.'), cmd('ollama pull qwen2.5-coder:3b')); fill(sel, r.models.sort((a, b) => /coder/.test(b) - /coder/.test(a)).map(m => h('option', {}, m))); sel.disabled = false; ready = true; fill(note, h('p', { class: 'good' }, `Connected. ${r.models.length} ${r.models.length === 1 ? 'model' : 'models'} found.`)); } }, 'Connect to Ollama'));
}
const label = () => { $('#sModel').textContent = ready ? `Model: ${$('#model').value}` : 'No AI model connected'; }; new MutationObserver(label).observe($('#aiNote'), { childList: true }); $('#model').onchange = label; $('#engine').onchange = engineUi; engineUi(); label();
$('#askAi').onclick = async e => {
  const q = $('#what').value.trim(), out = $('#out'), b = e.currentTarget; if (!q) return toast('Describe your project first.'); if (!ready) { $('#aiNote').scrollIntoView({ block: 'center', behavior: 'smooth' }); return toast($('#engine').value === 'ollama' ? 'Connect to Ollama first, or run the model in this browser.' : 'This browser cannot run a model.'); }
  const line = h('span', {}, 'Starting the model'), fillBar = h('i', { style: 'width:0' }), barBox = h('div', { class: 'bar-p', hidden: true }, fillBar); page(h('div', { class: 'panel stack' }, h('div', { class: 'row' }, h('span', { class: 'spin' }), line), barBox)); b.disabled = true; const sys = os;
  try {
    const chat = $('#engine').value === 'ollama' ? ollamaChat($('#model').value) : await browserChat($('#model').value, p => { barBox.hidden = false; fillBar.style.width = p * 100 + '%'; line.textContent = `Getting the model ready, ${Math.round(p * 100)}%`; }); barBox.hidden = true;
    log(`🤖 Asked ${$('#model').value}: ${q}`); const r = await ask(q, sys, chat, n => { line.textContent = n === 1 ? 'The model is writing the commands' : `The answer was not usable. Try ${n} of 3`; });
    if (!r.ok) return fill(out, h('div', { class: 'note bad' }, `The model did not give a usable answer in three tries. ${r.why} Try a larger model or a shorter description.`));
    const good = r.commands.filter(c => c.ok), odd = r.commands.filter(c => !c.ok); log(`✅ The model wrote ${good.length + odd.length} commands, ${odd.length} held back, none was run.`);
    fill(out, h('div', { class: 'note warn' }, 'A model wrote these commands. It can name packages that do not exist, so read each one first.'), r.description && h('p', {}, r.description), good.length > 0 && h('div', { class: 'panel stack' }, h('h3', {}, `For ${OS[sys]}`), good.map(c => cmd(c.cmd)), h('div', {}, h('button', { class: 'btn sm', onclick: () => copy(good.map(c => c.cmd).join('\n')) }, 'Copy all'))), odd.length > 0 && h('div', { class: 'panel stack' }, h('h3', {}, 'Held back'), h('p', { class: 'muted small' }, 'These did not pass the safety check, so there is no copy button.'), odd.map(c => h('div', {}, h('pre', {}, c.cmd), h('p', { class: 'small warn' }, c.why)))));
  } catch (err) { fill(out, h('div', { class: 'note bad' }, `The model stopped: ${err.message || 'unknown reason'}. Check that it is running and try again.`)); } finally { b.disabled = false; }
};
log('Dev Env AI is ready.'); setOs(os); welcome();
