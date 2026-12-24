import { $, h, fill, toast, download, safeUrl } from '../assets/lib/dom.js';
import { toCsv } from '../assets/lib/csv.js';
import { SAMPLE } from './sample.js';
import { limits, marked, near, next, phrases, read, search, table } from './search.js';

const out = $('#out'), form = $('#form'), nf = n => n.toLocaleString('en-US'), many = (n, one, more = one + 's') => `${nf(n)} ${n === 1 ? one : more}`;
/** The open filings: { name, period, doc, own }. The made-up one leaves when a real one comes. */
let files = [], at = 0;
const options = () => ({ phrases: phrases($('#phrase').value), max: +$('#max').value, need: $('#need').value });

function put(name, source, own = true) {
  const doc = read(source), label = doc.company || name.replace(/\.(html?|txt|xml)$/i, ''); if (!doc.blocks.length) return `${name}: no text in it.`; if (own) files = files.filter(f => f.own); const old = files.findIndex(f => f.name === label && f.period === doc.period), f = { name: label, period: doc.period, doc, own }; if (old >= 0) files[old] = f; else files.push(f); at = old >= 0 ? old : files.length - 1;
}
async function open(list) {
  const bad = []; for (const f of list) { if (/\.pdf$/i.test(f.name) || f.type === 'application/pdf') bad.push(`${f.name}: a PDF cannot be read here. Save the page of the filing as HTML or as text.`); else if (f.size > 40e6) bad.push(`${f.name}: larger than 40 MB.`); else { const e = put(f.name, await f.text()); if (e) bad.push(e); } }
  draw(); if (bad.length) toast(bad.join(' '), 7000); else if (list.length) out.scrollIntoView({ block: 'start' });
}

const WHY = { bare: 'no amount', long: 'too long' }, tag = (t, c = '') => h('span', { class: 'tag ' + c }, t);
const passage = (x, l) => h('div', { class: 'panel stack', style: 'gap:10px' }, h('p', {}, marked(x.s, l).map(([t, k]) => (k === 'phrase' ? h('mark', {}, t) : k ? h('b', {}, t) : t))), x.then && h('p', { class: 'muted small' }, 'The sentence after it has an amount: ', marked(x.then, []).map(([t, k]) => (k ? h('b', {}, t) : t))), h('div', { class: 'row small', style: 'gap:6px 8px' }, x.head && h('span', { class: 'muted' }, x.head), x.row && tag(x.unit ? `table row, in ${x.unit}` : 'table row', x.unit ? '' : 'warn'), x.periods.map(p => tag(p)), x.amounts.length > 1 && tag(many(x.amounts.length, 'amount')), WHY[x.why] && tag(WHY[x.why], 'warn'), tag(`${nf(x.length)} characters`), x.times > 1 && tag(`stands there ${x.times} times`)));
const metric = (k, v) => h('div', {}, h('dt', {}, k), h('dd', {}, nf(v)));

function draw() {
  const o = options(), l = o.phrases, all = files.map(f => ({ ...f, hits: search(f.doc, o) })), f = all[at]; if (!f) return fill(out, h('div', { class: 'panel empty' }, 'Open a filing to search it.'));
  if (!l.length) return fill(out, h('div', { class: 'panel empty' }, 'Write a phrase to look for.'));
  const kept = f.hits.filter(x => !x.why), left = f.hits.filter(x => x.why), more = next(f.hits), other = near(f.doc, l), count = w => f.hits.filter(x => x.why === w).length;
  fill(out,
    !f.own && h('div', { class: 'note warn' }, 'This filing is made up, and so is every number in it. It shows what the page does. Open a real one to search it.'),
    all.length > 1 && h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Company'), h('th', {}, 'Period ended'), h('th', { class: 'r' }, 'Sentences'), h('th', { class: 'r' }, 'Kept'), h('th', { 'aria-label': 'Remove' }))), h('tbody', {}, all.map((x, i) => h('tr', {}, h('td', {}, i === at ? h('b', {}, x.name) : h('button', { class: 'th', style: 'text-decoration:underline', onclick: () => { at = i; draw(); } }, x.name)), h('td', {}, x.period || '—'), h('td', { class: 'r' }, nf(x.hits.length)), h('td', { class: 'r' }, nf(x.hits.filter(y => !y.why).length)), h('td', { class: 'r' }, h('button', { class: 'th', 'aria-label': `Remove ${x.name}`, onclick: () => { files.splice(i, 1); at = Math.max(0, Math.min(at, files.length - 1)); if (!files.length) put('example', SAMPLE, false); draw(); } }, '✕'))))))),
    h('div', { class: 'row between' }, h('div', {}, h('h2', {}, f.name), f.period && h('p', { class: 'muted small', style: 'margin-top:6px' }, `Period ended ${f.period}`)), f.hits.length > 0 && h('button', { class: 'btn sm', onclick: () => download('filing-search.csv', toCsv(table(all)), 'text/csv') }, 'Save as a spreadsheet')),
    h('dl', { class: 'metrics', style: 'margin:0' }, metric('Different sentences', f.hits.length), metric('Kept', kept.length), metric('Without an amount', count('bare')), metric('Too long', count('long'))),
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
put('example', SAMPLE, false); draw();
