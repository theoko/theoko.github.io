// The part of the page that shows what changed in the numbers of the tables. It is worked out when somebody opens it.
import { h, fill, download } from '../assets/lib/dom.js';
import { toCsv } from '../assets/lib/csv.js';
import { across, big, figureTable, groups, inside, said } from './figures.js';

const nf = n => n.toLocaleString('en-US'), LEAST = [[0, 'every line'], [0.1, 'by 10% or more'], [0.25, 'by 25% or more'], [0.5, 'by half or more']], FIRST = 6;
/** What stays when the page draws itself again, as it does with every letter of the phrase. */
const seen = { open: false, before: false, least: 0.1, word: '', all: false }, worked = new WeakMap();
function worksOut(doc, old) { const k = worked.get(doc) || new Map(); worked.set(doc, k); if (!k.has(old)) k.set(old, old ? across(old, doc) : inside(doc)); return k.get(old); }
const pick = (name, list, value, on) => { const s = h('select', { 'aria-label': name, onchange: () => on(s.value) }, list.map(([v, t]) => h('option', { value: String(v), selected: String(v) === String(value) }, t))); return s; };
const lined = g => h('div', { class: 'stack', style: 'gap:6px' }, h('p', { class: 'muted small' }, [g.head, g.length, g.unit && `in ${g.unit}`].filter(Boolean).join(', ')), h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Line'), h('th', { class: 'r' }, 'Change'), h('th', { class: 'r' }, g.now), h('th', { class: 'r' }, g.was))), h('tbody', {}, g.lines.map(x => h('tr', {}, h('td', {}, x.label), h('td', { class: 'r' }, said(x)), h('td', { class: 'r' }, x.now.s), h('td', { class: 'r' }, x.was.s)))))));

/** A closed part with the lines of the tables of `doc`. `old` is the report before of the same company, { doc, period }, when that is open too. Null when the report has no tables. */
export function figuresBox(doc, old = null) {
  if (!doc.tables?.length) return null; const body = h('div', { class: 'stack', style: 'margin-top:8px' }), list = h('div', { class: 'stack' });
  const mine = () => worksOut(doc, old && seen.before ? old.doc : null), chosen = () => mine().list.filter(x => big(x, seen.least) && (!seen.word || `${x.label} ${x.head}`.toLowerCase().includes(seen.word.toLowerCase())));
  const show = () => {
    const l = chosen(), g = groups(l), most = seen.all ? g.length : FIRST, none = mine().unclear || 0, all = mine().list.length;
    fill(list, h('p', { class: 'muted small' }, all ? `${nf(l.length)} of ${nf(all)} ${all === 1 ? 'line' : 'lines'}. ` : 'No line has two columns that can be held against each other. ', none > 0 && `${nf(none)} ${none === 1 ? 'row is' : 'rows are'} left out, because the page cannot tell what the columns are.`), g.slice(0, most).map(lined), g.length > most && h('button', { class: 'btn sm', type: 'button', onclick: () => { seen.all = true; show(); } }, `Show all ${nf(g.length)} tables`));
  };
  const put = () => {
    const word = h('input', { value: seen.word, placeholder: 'A line, such as inventories', 'aria-label': 'Only lines with this word', autocomplete: 'off', spellcheck: 'false', oninput: () => { seen.word = word.value.trim(); show(); } });
    fill(body, h('p', { class: 'muted small' }, 'Each line against the same time a year before, as the report itself shows it. For a balance sheet without such a column it is the last day before.', old && ` Or against the report of ${old.period}: a quarter against the quarter before, which says little about a business that lives on one season.`, ' No percentage stands where the number before was nothing or had the other sign. Read the table in the report before you use a number.'),
      h('div', { class: 'row' }, old && pick('Compare with', [['', 'with the columns of this report'], ['1', `with the report of ${old.period}`]], seen.before ? '1' : '', v => { seen.before = Boolean(v); show(); }), pick('How much', LEAST, seen.least, v => { seen.least = +v; show(); }), word, h('button', { class: 'btn sm', type: 'button', onclick: () => download('filing-numbers.csv', toCsv(figureTable(chosen())), 'text/csv') }, 'Save as a spreadsheet')), list); show();
  };
  const d = h('details', { open: seen.open, ontoggle: () => { seen.open = d.open; if (d.open && !body.childNodes.length) put(); } }, h('summary', {}, 'What changed in the numbers of its tables'), body); if (seen.open) put(); return d;
}
