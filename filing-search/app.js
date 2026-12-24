import { $, h, fill, toast, download, safeUrl } from '../assets/lib/dom.js';
import { toCsv } from '../assets/lib/csv.js';
import { BEFORE, SAMPLE } from './sample.js';
import { before, changeTable, changes, differ } from './changes.js';
import { textOf } from './open.js';
import { subjectsBox } from './subjects-box.js';
import { figuresBox } from './figures-box.js';
import { limits, marked, near, next, phrases, read, search, table } from './search.js';

const out = $('#out'), form = $('#form'), nf = n => n.toLocaleString('en-US'), many = (n, one, more = one + 's') => `${nf(n)} ${n === 1 ? one : more}`;
/** The open filings: { name, period, doc, own }. The made-up one leaves when a real one comes. */
let files = [], at = 0;
const options = () => ({ phrases: phrases($('#phrase').value), max: +$('#max').value, need: $('#need').value });

function put(name, source, own = true) {
  const doc = read(source), label = doc.company || name.replace(/\.(html?|txt|xml|pdf|docx)$/i, ''); if (!doc.blocks.length) return `${name}: no text in it.`; if (own) files = files.filter(f => f.own); const old = files.findIndex(f => f.name === label && f.period === doc.period), f = { name: label, period: doc.period, doc, own }; if (old >= 0) files[old] = f; else files.push(f); at = old >= 0 ? old : files.length - 1;
}
/** Two made-up quarters of one company, so that the page can show both the filter and the comparison. */
const example = () => { put('example', BEFORE, false); put('example', SAMPLE, false); };
async function open(list) {
  const bad = []; for (const f of list) { if (f.size > 40e6) { bad.push(`${f.name}: larger than 40 MB.`); continue; } try { const e = put(f.name, await textOf(f.name, new Uint8Array(await f.arrayBuffer()))); if (e) bad.push(e); } catch (e) { bad.push(`${f.name}: ${e.message}`); } }
  draw(); if (bad.length) toast(bad.join(' '), 7000); else if (list.length) out.scrollIntoView({ block: 'start' });
}

const WHY = { bare: 'no amount', long: 'too long' }, tag = (t, c = '') => h('span', { class: 'tag ' + c }, t);
const passage = (x, l) => h('div', { class: 'panel stack', style: 'gap:10px' }, h('p', {}, marked(x.s, l).map(([t, k]) => (k === 'phrase' ? h('mark', {}, t) : k ? h('b', {}, t) : t))), x.then && h('p', { class: 'muted small' }, 'The sentence after it has an amount: ', marked(x.then, []).map(([t, k]) => (k ? h('b', {}, t) : t))), h('div', { class: 'row small', style: 'gap:6px 8px' }, x.head && h('span', { class: 'muted' }, x.head), x.row && tag(x.unit ? `table row, in ${x.unit}` : 'table row', x.unit ? '' : 'warn'), x.periods.map(p => tag(p)), x.amounts.length > 1 && tag(many(x.amounts.length, 'amount')), WHY[x.why] && tag(WHY[x.why], 'warn'), tag(`${nf(x.length)} characters`), x.times > 1 && tag(`stands there ${x.times} times`)));
/** What changed in the text since the report before. Worked out once for each pair of reports, and drawn when somebody opens it. */
const pairs = new WeakMap(), seen = { open: false, only: false, all: new Set() };
function compared(f, old) { const k = pairs.get(f.doc) || new Map(); pairs.set(f.doc, k); if (!k.has(old.doc)) k.set(old.doc, changes(old.doc, f.doc)); return k.get(old.doc); }
const words = l => l.map(([t, k], i) => [i > 0 && ' ', k === 'new' ? h('ins', {}, h('b', {}, t)) : k === 'gone' ? h('del', { class: 'muted' }, t) : t]);
const KINDS = [['fresh', 'New sentences', 'Nothing like them stands in the report before.'], ['gone', 'Sentences that are gone', 'They stood in the report before, and nothing like them stands in this one.'], ['reworded', 'Reworded', 'Bold words are new, struck ones are gone.'], ['numbers', 'The same words with other numbers or dates', 'Bold ones are of this report, struck ones of the report before.']];
function since(f, old, l) {
  const c = compared(f, old), body = h('div', { class: 'stack', style: 'margin-top:8px' }), find = x => !seen.only || search({ blocks: [{ s: `${x.s} ${x.was || ''}`, row: false }] }, { phrases: l, max: 0, need: '' }).length > 0, box = h('input', { type: 'checkbox', checked: seen.only, onchange: () => { seen.only = box.checked; put(); } });
  const put = () => fill(body, h('p', { class: 'muted small' }, `${many(c.same, 'sentence')} of 40 characters or more ${c.same === 1 ? 'stands' : 'stand'} in both reports without a change. The numbers of the tables stand in a part of their own.`), h('div', { class: 'row between' }, h('label', { class: 'check' }, box, 'Only sentences with the phrase'), h('button', { class: 'btn sm', type: 'button', onclick: () => download('filing-changes.csv', toCsv(changeTable(c)), 'text/csv') }, 'Save as a spreadsheet')),
    KINDS.map(([k, title, text]) => { const got = c[k].filter(find), most = seen.all.has(k) ? got.length : 12; return got.length > 0 && [h('h3', { 'aria-level': '2' }, `${title} (${nf(got.length)})`), h('p', { class: 'muted small' }, text), got.slice(0, most).map(x => h('div', { class: 'panel stack', style: 'gap:10px' }, h('p', {}, k === 'gone' ? h('del', { class: 'muted' }, x.s) : x.was ? words(differ(x.was, x.s)) : x.s), x.head && h('span', { class: 'muted small' }, x.head))), got.length > most && h('button', { class: 'btn sm', type: 'button', onclick: () => { seen.all.add(k); put(); } }, `Show all ${nf(got.length)}`)]; }),
    KINDS.every(([k]) => !c[k].some(find)) && h('p', {}, seen.only ? 'No sentence with the phrase changed.' : 'No sentence changed.'));
  const d = h('details', { open: seen.open, ontoggle: () => { seen.open = d.open; if (d.open && !body.childNodes.length) put(); } }, h('summary', {}, `What changed in the text since ${old.period}: ${nf(c.fresh.length)} new, ${nf(c.gone.length)} gone, ${nf(c.reworded.length)} reworded`), body); if (seen.open) put(); return d;
}
const metric = (k, v) => h('div', {}, h('dt', {}, k), h('dd', {}, nf(v)));

function draw() {
  const o = options(), l = o.phrases, all = files.map(f => ({ ...f, hits: search(f.doc, o) })), f = all[at]; if (!f) return fill(out, h('div', { class: 'panel empty' }, 'Open a filing to search it.'));
  const older = before(files, files[at]); if (!l.length) return fill(out, h('div', { class: 'panel empty' }, 'Write a phrase to look for.'), h('h2', {}, f.name), figuresBox(f.doc, older), subjectsBox(f.doc, older));
  const kept = f.hits.filter(x => !x.why), left = f.hits.filter(x => x.why), more = next(f.hits), other = near(f.doc, l), count = w => f.hits.filter(x => x.why === w).length, old = older;
  fill(out,
    !f.own && h('div', { class: 'note warn' }, 'This filing is made up, and so is every number in it. It shows what the page does. Open a real one to search it.'),
    all.length > 1 && h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Company'), h('th', {}, 'Period ended'), h('th', { class: 'r' }, 'Sentences'), h('th', { class: 'r' }, 'Kept'), h('th', { 'aria-label': 'Remove' }))), h('tbody', {}, all.map((x, i) => h('tr', {}, h('td', {}, i === at ? h('b', {}, x.name) : h('button', { class: 'th', style: 'text-decoration:underline', onclick: () => { at = i; draw(); } }, x.name)), h('td', {}, x.period || '—'), h('td', { class: 'r' }, nf(x.hits.length)), h('td', { class: 'r' }, nf(x.hits.filter(y => !y.why).length)), h('td', { class: 'r' }, h('button', { class: 'th', 'aria-label': `Remove ${x.name}`, onclick: () => { files.splice(i, 1); at = Math.max(0, Math.min(at, files.length - 1)); if (!files.length) example(); draw(); } }, '✕'))))))),
    h('div', { class: 'row between' }, h('div', {}, h('h2', {}, f.name), f.period && h('p', { class: 'muted small', style: 'margin-top:6px' }, `Period ended ${f.period}`)), f.hits.length > 0 && h('button', { class: 'btn sm', onclick: () => download('filing-search.csv', toCsv(table(all)), 'text/csv') }, 'Save as a spreadsheet')),
    h('dl', { class: 'metrics', style: 'margin:0' }, metric('Different sentences', f.hits.length), metric('Kept', kept.length), metric('Without an amount', count('bare')), metric('Too long', count('long'))),
    old ? since(f, old, l) : f.own && f.period && h('p', { class: 'muted small' }, 'Open the report of the quarter before as well, and the page shows which sentences are new, gone or reworded, and what changed in the numbers.'),
    figuresBox(f.doc, old),
    subjectsBox(f.doc, old),
    more && h('div', { class: 'note' }, `The limit of ${nf(o.max)} characters drops ${many(count('long'), 'sentence')} with an amount. ${count('long') === 1 ? 'It' : 'The shortest'} has ${nf(more.length)}. `, h('button', { class: 'th', style: 'text-decoration:underline;color:var(--fg)', onclick: () => { const s = $('#max'); s.value = [...s.options].map(x => +x.value).find(v => v > more.length) || 0; draw(); } }, 'Raise the limit')),
    kept.length ? kept.map(x => passage(x, l)) : h('div', { class: 'panel empty' }, f.hits.length ? 'The phrase is there, and no sentence passes the filter. Look at what was left out.' : 'The phrase is nowhere in this filing.'),
    kept.length > 0 && h('p', { class: 'muted small' }, 'Read each sentence before you use its number. A sentence with several amounts often names a total and its parts, and the same event can be told for a quarter in one place and for the year so far in another.'),
    left.length > 0 && h('details', { open: !kept.length }, h('summary', {}, `Left out by the filter (${nf(left.length)})`), h('div', { class: 'stack', style: 'margin-top:8px' }, left.map(x => passage(x, l)))),
    other.length > 0 && h('details', {}, h('summary', {}, `The same words in another order (${nf(other.length)})`), h('div', { class: 'stack', style: 'margin-top:8px' }, h('p', { class: 'muted small' }, 'These have every word of your phrase, but not the phrase. A filter by phrase never sees them.'), other.map(x => passage(x, l)))),
    f.hits.some(x => x.why !== 'bare') && h('details', {}, h('summary', {}, 'What each limit would keep'), h('div', { class: 'tw', style: 'margin-top:8px' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Longest sentence'), h('th', { class: 'r' }, 'Kept'))), h('tbody', {}, limits(f.hits).map(x => h('tr', {}, h('td', {}, x.max ? `under ${nf(x.max)} characters` : 'no limit', x.max === o.max && ' (now)'), h('td', { class: 'r' }, nf(x.kept))))))))
  );
}

form.addEventListener('submit', e => { e.preventDefault(); draw(); }); for (const id of ['need', 'max']) $('#' + id).addEventListener('change', draw); let typing = 0; $('#phrase').addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(draw, 250); });
$('#files').addEventListener('change', e => { open([...e.target.files]); e.target.value = ''; });
$('#pasted').addEventListener('submit', e => { e.preventDefault(); const t = $('#text'); if (!t.value.trim()) return toast('Paste the text of a filing first.'); const bad = put('Pasted text', t.value); if (bad) return toast(bad); t.value = ''; draw(); out.scrollIntoView({ block: 'start' }); });
/** The list of the SEC with [ticker, number, name] of every listed company, the finder that Stock Trends uses and the shares in the order of how many funds hold them. It loads when somebody goes to the box. */
const data = name => import('../assets/lib/data.js').then(m => m.loadData(name)), held = () => Promise.all([data('funds/index.json'), import('../stock-trends/funds.js')]).then(([j, m]) => m.unpackFunds(j).shares).catch(() => []);
let firms = null; const list = () => (firms ||= Promise.all([data('stock-trends/tickers.json'), import('../stock-trends/same.js'), held()]).catch(() => { firms = null; return null; })); $('#ticker').addEventListener('focus', list);
$('#edgar').addEventListener('submit', async e => {
  e.preventDefault(); const typed = $('#ticker').value.trim(); if (!typed) return toast('Write a company, a ticker such as TGT, or a CIK number.'); const known = /^\d{1,10}$/.test(typed) ? null : await list(), hit = known && known[1].companyOf(known[0], typed, known[1].placeOf(known[2])), t = hit ? String(hit[1]) : typed.toUpperCase();
  if (!hit && !/^[A-Z0-9.-]{1,10}$/.test(t)) return toast(known ? `No listed company is called “${typed}”. Write its ticker or its CIK number.` : 'The list of companies did not load. Write a ticker, such as TGT, or a CIK number.'); if (hit) toast(`${hit[2]}, ${hit[0]}`);
  window.open(safeUrl(`https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=${encodeURIComponent(t)}&type=10-Q&dateb=&owner=include&count=40`), '_blank', 'noopener');
});
addEventListener('dragover', e => { if ([...(e.dataTransfer?.types || [])].includes('Files')) e.preventDefault(); }); addEventListener('drop', e => { if (e.dataTransfer?.files.length) { e.preventDefault(); open([...e.dataTransfer.files]); } });
example(); draw();
