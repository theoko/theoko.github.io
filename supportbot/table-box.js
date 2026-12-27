// The answer from a table as a part of the page: the figure, how it was counted, the rows behind it, and questions to go on with. What the tables hold, for whoever has just opened them.
import { plain } from '../assets/lib/alike.js';
import { barChart } from '../assets/lib/chart.js';
import { toCsv } from '../assets/lib/csv.js';
import { download, h, fill } from '../assets/lib/dom.js';
import { about, askTables, missed, tries } from './table-ask.js';

export { askTables, missed };
const say = (el, en, gr) => (el ? gr : en), count = (n, el) => n.toLocaleString(el ? 'el-GR' : 'en-US'), few = 12;
/** Is this table in Greek? Its columns tell, and where they have no letters its name. */
export const greekTable = t => { const s = plain(`${t.columns.map(c => c.name).join(' ')} ${t.name.replace(/\.\w+$/, '')}`); return (s.match(/[α-ω]/g) || []).length > (s.match(/[a-z]/g) || []).length; };
/** Rows of words. The first ones stand there, the others come on request. */
function grid({ head, right, rows }, el) {
  const body = h('tbody', {}), row = r => h('tr', {}, r.map((x, i) => h('td', { class: right[i] ? 'r' : null }, x))), more = h('button', { class: 'btn sm', type: 'button', onclick: () => { const at = body.children.length; body.append(...rows.slice(at).map(row)); more.parentNode.remove(); const next = body.children[at]; next.tabIndex = -1; next.focus(); } }, say(el, `Show all ${count(rows.length, el)}`, `Δείξε και τις ${count(rows.length, el)}`));
  body.append(...rows.slice(0, few).map(row)); return h('div', { class: 'stack' }, h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, head.map((x, i) => h('th', { class: right[i] ? 'r' : null }, x)))), body)), rows.length > few && h('div', { class: 'row' }, more));
}
const name = s => s.replace(/\.\w+$/, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60) || 'table';
/** Kinds of answers whose table is the answer itself. The others have the rows that counted, in a fold. */
const OPEN = new Set(['by', 'best', 'having', 'cross', 'columns', 'values', 'twice', 'change', 'versus', 'look', 'rows', 'days', 'last', 'first', 'max', 'min']), PARTS = new Set(['by', 'best', 'having', 'cross', 'columns', 'values', 'twice', 'change', 'versus', 'days']);
/** What was asked for, as rows for a spreadsheet: the parts that were added up, or the rows of the file as they stand there. */
export const saved = r => (PARTS.has(r.op) ? [r.table.head, ...r.table.rows] : [r.t.columns.map(c => c.name), ...r.rows.map(i => r.t.columns.map(c => c.cells[i]))]);
const asText = r => [r.value, r.lead, ...r.how, ...r.notes, ...(r.table ? ['', r.table.head.join('\t'), ...r.table.rows.map(x => x.join('\t'))] : [])].filter((x, i) => x || i > 1).join('\n');

/** Buttons with questions that a table surely answers. */
const buttons = (list, el, ask) => list.length > 0 && h('div', { class: 'tries', role: 'group', 'aria-label': say(el, 'Questions to try', 'Ερωτήσεις για δοκιμή'), lang: el ? 'el' : null }, list.map(q => h('button', { class: 'btn sm', type: 'button', onclick: () => ask(q) }, q)));
/** An answer of askTables() as nodes. `ask` asks another question, `copy` copies, `text` looks into the words of the files instead. */
export function tableAnswer(r, { ask, copy, text, today }) {
  const { el, t } = r, S = (en, gr) => say(el, en, gr), lang = el ? 'el' : null; if (r.op === 'about') return [tableAbout([t], { ask, today, el })]; const open = r.table && OPEN.has(r.op), next = tries(t, el, today).slice(0, 3), chart = r.bars && h('div', { class: 'bars' }), hidden = r.rows.length > 200 && r.table && !PARTS.has(r.op);
  if (chart) requestAnimationFrame(() => barChart(chart, { values: r.bars.values, labels: r.bars.short, label: r.lead, height: 190, fmt: v => count(v, el), read: i => `${r.bars.labels[i]}  ${r.bars.shown[i]}` }));
  const lost = r.op !== 'unknown' && r.lost.length > 0 && h('p', { class: 'unsure' }, S(`“${r.lost.join('”, “')}” was not understood, so it does not count here.`, `Δεν καταλάβα ${r.lost.length === 1 ? 'τη λέξη' : 'τις λέξεις'} «${r.lost.join('», «')}», άρα δεν μετράει εδώ.`));
  return [h('article', { class: 'answer', lang }, lost, r.value ? h('div', { class: 'fact' }, h('div', {}, h('p', { class: 'value' }, r.value), h('p', {}, r.lead))) : h('h2', {}, r.lead), chart, open && grid(r.table, el), hidden && h('p', { class: 'muted small' }, S('The first 200 rows are here. The saved file has all of them.', 'Εδώ είναι οι πρώτες 200 γραμμές. Το αρχείο που αποθηκεύεται τις έχει όλες.')),
      [...r.how, ...r.notes].map(x => h('p', { class: 'muted small' }, x)), r.table && !open && h('details', {}, h('summary', {}, r.rows.length === 1 ? S('The row behind it', 'Η γραμμή που μέτρησε') : S(`The ${count(r.rows.length, el)} rows behind it`, `Οι ${count(r.rows.length, el)} γραμμές που μέτρησαν`)), grid(r.table, el))),
    h('div', { class: 'row' }, r.table && r.rows.length > 0 && h('button', { class: 'btn sm', type: 'button', onclick: () => download(`${name(t.name)}.csv`, `\uFEFF${toCsv(saved(r))}`, 'text/csv') }, S('Save it as a spreadsheet', 'Αποθήκευση ως υπολογιστικό φύλλο')), r.op !== 'unknown' && h('button', { class: 'btn sm', type: 'button', onclick: () => copy(asText(r), S('Copied.', 'Αντιγράφηκε.')) }, S('Copy it', 'Αντιγραφή')), text && h('button', { class: 'btn sm', type: 'button', onclick: text }, S('Look in the text of your files', 'Ψάξε στο κείμενο των αρχείων'))),
    next.length > 0 && h('section', { class: 'others' }, h('h3', { lang }, S('You can also ask', 'Μπορείς να ρωτήσεις και')), buttons(next, el, ask)),
    h('p', { class: 'muted small', lang }, r.op === 'unknown' ? S(`Looked for in ${t.name}, in this browser. Nothing is sent anywhere.`, `Ψάχτηκε στο ${t.name}, σε αυτόν τον browser. Τίποτα δεν στέλνεται πουθενά.`) : S(`Counted from ${t.name} by fixed rules, in this browser. No language model took part, and nothing is sent anywhere.`, `Υπολογίστηκε από το ${t.name} με σταθερούς κανόνες, σε αυτόν τον browser. Δεν συμμετείχε γλωσσικό μοντέλο και τίποτα δεν στέλνεται πουθενά.`))];
}
/** What the tables hold: a line for each column, and questions to begin with. */
export function tableAbout(tables, { ask, today, el: asked }) {
  const most = 6; return h('section', { class: 'others' }, tables.slice(0, most).map(t => { const el = asked ?? greekTable(t), S = (en, gr) => say(el, en, gr), l = about(t, el), gaps = l.some(c => c.empty); return h('div', { class: 'stack', lang: el ? 'el' : null }, h('h3', {}, `${t.name}, ${count(t.n, el)} ${t.n === 1 ? S('row', 'γραμμή') : S('rows', 'γραμμές')}`), buttons(tries(t, el, today), el, ask), grid({ head: [S('Column', 'Στήλη'), S('What it holds', 'Τι έχει'), ...(gaps ? [S('Empty', 'Κενά')] : [])], right: [false, false, true], rows: l.map(c => [c.name, c.says, ...(gaps ? [c.empty ? count(c.empty, el) : ''] : [])]) }, el)); }), tables.length > most && h('p', { class: 'muted small' }, `${count(tables.length - most, false)} more tables can be asked as well.`));
}
