// The part of the page that shows what changed in the numbers of the tables, a line to open for each table.
import { h, fill, download } from '../assets/lib/dom.js';
import { toCsv } from '../assets/lib/csv.js';
import { tagTable } from './tags.js';
import { across, big, figureTable, groups, inside, said } from './figures.js';

const nf = n => n.toLocaleString('en-US'), LEAST = [[0, 'every line'], [0.1, 'changes of 10% or more'], [0.25, 'changes of 25% or more'], [0.5, 'changes of half or more']], FIRST = 6;
/** What stays when the page draws itself again, as it does with every letter of the phrase. */
const seen = { before: false, least: 0.1, word: '', all: false }, worked = new WeakMap();
function worksOut(doc, old) { const k = worked.get(doc) || new Map(); worked.set(doc, k); if (!k.has(old)) k.set(old, old ? across(old, doc) : inside(doc)); return k.get(old); }
const pick = (name, list, value, on) => { const s = h('select', { 'aria-label': name, onchange: () => on(s.value) }, list.map(([v, t]) => h('option', { value: String(v), selected: String(v) === String(value) }, t))); return s; };
const key = g => [g.head, g.length, g.now, g.was].join('|');
/** One table. `open` is the set of those that somebody left open. While a word is looked for all of them are. */
const lined = (g, open) => { const [item, ...sub] = g.head.split(' › '), d = h('details', { open: Boolean(seen.word) || open.has(key(g)), ontoggle: () => seen.word || open[d.open ? 'add' : 'delete'](key(g)) }, h('summary', {}, h('span', {}, `${sub.join(' › ') || item || 'Table'} (${nf(g.lines.length)}) `, h('small', {}, [sub.length > 0 && item, g.length].filter(Boolean).join(' · ')))),
  h('div', {}, h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, g.unit ? `in ${g.unit}` : 'Line'), h('th', { class: 'r' }, g.now), h('th', { class: 'r' }, g.was), h('th', { class: 'r' }, 'Change'))), h('tbody', {}, g.lines.map(x => h('tr', {}, h('td', {}, x.label), h('td', { class: 'r' }, x.now.s), h('td', { class: 'r' }, x.was.s), h('td', { class: 'r' }, said(x))))))))); return d; };

/** The section with the lines of the tables of `doc`. `old` is the report before of the same company, { doc, period }, when that is open too. Null when the report has no tables. */
export function figuresBox(doc, old = null) {
  if (!doc.tables?.length) return null; const marked = doc.tags?.facts.length || 0, body = h('div', { class: 'folds some' }), note = h('p', {}), told = h('p', { role: 'status' });
  const mine = () => worksOut(doc, old && seen.before ? old.doc : null), named = () => mine().list.filter(x => !seen.word || `${x.label} ${x.head}`.toLowerCase().includes(seen.word.toLowerCase())), chosen = () => named().filter(x => big(x, seen.least));
  const show = () => {
    const l = chosen(), g = groups(l), most = seen.all ? g.length : FIRST, none = mine().unclear || 0, all = mine().list.length, open = g.length ? mine().open ||= new Set([key(g[0])]) : null;
    fill(note, old && seen.before ? 'A quarter against the quarter before says little about a business that lives on one season.' : 'For a balance sheet without such a column it is the last day before.', ' No percentage stands where the number before was nothing or had the other sign. Read the table in the report before you use a number.');
    fill(told, all ? `${nf(l.length)} of ${nf(all)} ${all === 1 ? 'line' : 'lines'}. ` : 'No line has two columns that can be held against each other. ', none > 0 && `${nf(none)} ${none === 1 ? 'row is' : 'rows are'} left out, because the page cannot tell what the columns are.`); save.hidden = !l.length;
    fill(body, g.slice(0, most).map(x => lined(x, open)), g.length > most && h('button', { class: 'btn', type: 'button', onclick: () => { seen.all = true; show(); body.children[most].firstChild.focus({ preventScroll: true }); } }, `Show all ${nf(g.length)} tables`),
      !l.length && all > 0 && h('p', {}, named().length ? [`No line${seen.word && ` with “${seen.word}”`} changed that much. `, h('button', { class: 'quiet', type: 'button', onclick: () => { seen.least = 0; least.value = '0'; show(); least.focus({ preventScroll: true }); } }, 'Show every line')] : `No line with “${seen.word}”.`));
  };
  const word = h('input', { value: seen.word, placeholder: 'such as inventories', 'aria-label': 'Only lines with this word', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', oninput: () => { seen.word = word.value.trim(); show(); } }), least = pick('How much', LEAST, seen.least, v => { seen.least = +v; show(); }), save = h('button', { class: 'btn', type: 'button', onclick: () => download('filing-numbers.csv', toCsv(figureTable(chosen())), 'text/csv') }, 'Save as a spreadsheet', h('span', { class: 'vh' }, ', the numbers')); show();
  return h('section', { class: 'part', id: 'figures' }, h('div', {}, h('h2', {}, 'What changed in the numbers'), h('p', {}, 'Each line of its tables against the same time a year before, as the report itself shows it', old && `, or against the report of ${old.period}`, '.'), note,
    h('p', { class: 'rule' }, h('span', {}, 'Show ', least), ' ', old && h('span', {}, 'against ', pick('Compare with', [['', 'a year before'], ['1', `the report of ${old.period}`]], seen.before ? '1' : '', v => { seen.before = Boolean(v); show(); }))), h('label', { class: 'field' }, h('span', {}, 'Only lines with'), word), told, save,
    marked > 0 && [h('p', {}, `The company marked ${nf(marked)} numbers of this report itself: what each one is, for which days, and for which part of the business.`), h('button', { class: 'btn', type: 'button', onclick: () => download('filing-marked.csv', toCsv(tagTable(doc.tags)), 'text/csv') }, 'Save the marked numbers')]), body);
}
