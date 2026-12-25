// The page Ask from Claude. The tools run here exactly as they run in mcp.mjs, so what the page shows is what Claude gets.
if (!document.querySelector('.site-bar')) throw new Error('module script: this page is older than its files');
import { $, h, fill, getJson, safeUrl } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { date, many, theme } from './chrome.js';
import { AskError, TOOLS, asker, freshness } from './ask.js';

const kept = new Map(), get = p => { if (!kept.has(p)) { const x = loadData(p); kept.set(p, x); x.catch(() => kept.delete(p)); } return kept.get(p); }, ask = asker(get);
const TRY = { search: { query: 'what moves the price of gold' }, get_node: { name: 'WW2' }, neighbors: { name: 'Parthenon' }, path: { from: 'Homer', to: 'Internet' }, community_summary: { name: 'Music' }, greek_name_days: { name: 'Maria' }, market_hours: {}, public_holidays: { country: 'Greece', year: 2027 }, planet_now: { name: 'Mars' }, countries_in: { group: 'European Union' }, release_dates: { what: 'fed' }, prize_winners: { prize: 'Nobel Prize in Literature', year: 1963 }, greek_news_sites: { place: 'Crete' }, company_filings: { company: 'Nvidia' }, filings_day: {}, fear_and_greed: { company: 'Nvidia' }, greek_events: { city: 'Boston' }, status: {} };

const cmd = s => { const b = h('button', { class: 'btn', type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(s); b.textContent = 'Copied'; } catch { const r = document.createRange(); r.selectNodeContents(c); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = 'Selected'; } setTimeout(() => { b.textContent = 'Copy'; }, 1600); } }, 'Copy'), c = h('code', { tabindex: 0 }, s); return h('div', { class: 'cmd' }, c, b); };
const desktop = JSON.stringify({ mcpServers: { tsearch: { command: 'node', args: ['/the/folder/theoko.github.io/tsearch/mcp.mjs'] } } }, null, 2);
fill($('#steps'), h('li', {}, h('div', {}, 'Download the code. It is public and about 20 MB.', cmd('git clone --depth 1 https://github.com/theoko/theoko.github.io'))),
  h('li', {}, h('div', {}, 'Tell Claude Code about it, from the same folder.', cmd('claude mcp add --scope user tsearch -- node "$PWD/theoko.github.io/tsearch/mcp.mjs"'), h('details', {}, h('summary', {}, 'In Claude Desktop instead'), h('p', { class: 'fine' }, 'Open Settings, Developer, Edit Config, and add this with the full path of the folder. Then start Claude again.'), cmd(desktop)))),
  h('li', {}, h('div', {}, 'Ask as usual. For example:', h('ul', {}, ['Ask tSearch how Plato is connected to neural networks.', 'Which insiders bought shares on the last trading day? Use tSearch.', 'What Greek community events are in Boston this weekend? Use tSearch.'].map(x => h('li', {}, x))), h('p', { class: 'fine' }, 'The program runs on your computer, opens no port and writes nothing. It downloads the data of this site and answers from that, so your questions reach nobody but Claude.'))));

let now = TOOLS[0], job = 0;
function form() {
  fill($('#tools'), TOOLS.map(t => h('button', { type: 'button', 'aria-pressed': t === now, onclick: () => { now = t; form(); $('#answer').hidden = true; job++; $('#tools [aria-pressed=true]').focus(); } }, t.title)));
  const P = Object.entries(now.inputSchema.properties); fill($('#ask'), h('p', {}, now.description, ' Claude calls it ', h('code', { class: 'mono' }, now.name), '.'), h('div', { class: 'args' }, P.map(([k, p]) => (p.type === 'boolean' ? h('label', { class: 'check' }, h('input', { type: 'checkbox', name: k }), p.description) : h('label', { class: p.type === 'integer' || p.pattern ? 'f few' : 'f' }, `${k}${now.inputSchema.required.includes(k) ? '' : ', optional'}`, h('input', { name: k, type: p.type === 'integer' ? 'number' : p.pattern ? 'date' : 'text', min: p.minimum, max: p.maximum, placeholder: p.default ?? '', value: TRY[now.name][k] ?? '', title: p.description, autocomplete: 'off' })))), h('button', { class: 'btn primary', type: 'submit' }, 'Ask')));
}
/** The text as it is, with its addresses made into links. */
const linked = s => s.split(/(https:\/\/[^\s)\]]+)/).map((x, i) => (i % 2 ? h('a', { href: safeUrl(x), target: '_blank', rel: 'noopener' }, x) : x));
$('#ask').onsubmit = async e => {
  e.preventDefault(); const no = ++job, box = $('#answer'), args = {}; for (const [k, p] of Object.entries(now.inputSchema.properties)) { const i = $('#ask').elements[k]; if (p.type === 'boolean') { if (i.checked) args[k] = true; } else if (i.value.trim()) args[k] = p.type === 'integer' ? Number(i.value) : i.value; }
  box.hidden = false; box.className = 'answer'; fill(box, h('p', { class: 'fine' }, 'Asking…')); const t = performance.now(); let text, wrong = false; try { text = await ask.run(now.name, args); } catch (x) { wrong = true; text = x instanceof AskError ? x.message : 'The data did not load. Check your connection and try again.'; if (!(x instanceof AskError)) console.error(x); }
  if (no !== job) return; box.classList.toggle('wrong', wrong); fill(box, h('p', { class: 'fine' }, `${now.name} ${JSON.stringify(args)}, ${wrong ? 'an error that Claude can correct' : `${text.length.toLocaleString('en-US')} characters in ${Math.max(1, Math.round(performance.now() - t))} ms`}`), h('pre', { tabindex: 0 }, linked(text)));
};

const ago = iso => { const m = Math.max(0, (Date.now() - Date.parse(iso.length > 10 ? iso : iso + 'T00:00Z')) / 6e4); return iso.length <= 10 ? (m < 1440 ? 'today' : m < 2880 ? 'yesterday' : `${Math.floor(m / 1440)} days ago`) : m < 60 ? `${Math.round(m)} min ago` : m < 2880 ? `${many(Math.round(m / 60), 'hour')} ago` : `${Math.floor(m / 1440)} days ago`; };
async function fresh() {
  const l = await freshness(get); fill($('#fresh'), h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, ['Collection', 'Holds', 'Read'].map(x => h('th', {}, x)))), h('tbody', {}, l.map(x => h('tr', {}, h('td', {}, h('a', { class: 'tk', href: x.href }, x.name)), h('td', {}, x.error ? 'It did not load.' : x.what.replace(/\d{4}-\d\d-\d\d/g, date)), h('td', { class: x.error || Date.now() - Date.parse(x.updated) > 3 * 864e5 ? 'old' : '', title: x.updated || '' }, x.error ? '—' : ago(x.updated))))))));
  try { const r = (await getJson('https://api.github.com/repos/theoko/theoko.github.io/actions/workflows/refresh-data.yml/runs?per_page=1&branch=master')).workflow_runs[0]; if (r) fill($('#runs'), 'The last collection ', r.status === 'completed' ? (r.conclusion === 'success' ? 'finished without errors' : 'finished, and a part of it failed') : 'is still going', `, ${ago(r.run_started_at)}. `, h('a', { href: safeUrl(r.html_url), target: '_blank', rel: 'noopener' }, 'See it on GitHub')); } catch { /* the table above says enough */ }
}
theme(); form(); fresh();
