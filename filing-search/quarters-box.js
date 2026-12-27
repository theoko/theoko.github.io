// The part of the page with one line of a company over time: a chart, the numbers under it, and a spreadsheet with all the lines.
import { h, fill, download } from '../assets/lib/dom.js';
import { barChart } from '../assets/lib/chart.js';
import { toCsv } from '../assets/lib/csv.js';
import { change, known, lineFor, linesOver, month, notes, say, sentences, short, timeTable } from './quarters.js';

/** What stays when the page draws itself again, as it does with every letter of the phrase: the line, the way to look at it, and a part of the business that a question asked for. */
const seen = { line: 'revenue', how: 'quarter', own: null }; let last = { reports: [], lines: [] };
/** All lines of these reports. They are worked out once, until another report is opened. */
function linesOf(reports) { if (reports.length !== last.reports.length || reports.some((r, i) => r.doc !== last.reports[i].doc)) { last = { reports, lines: linesOver(reports) }; seen.own = null; } return last.lines; }
const day = end => new Date(end).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }), dayGreek = end => new Date(end).toLocaleDateString('el-GR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const listOf = (s, how) => (how === 'twelve' ? s.twelve : how === 'year' ? s.years : s.quarters), some = l => l.filter(p => p.v != null).length;
/** The change that belongs beside a number: on the year before, and for a balance sheet that has none on three months before. */
const byYear = (s, how) => s.flow || how !== 'quarter' || s.quarters.some(p => p.year);
/** The ways to look at a line, those that have something to show. */
const waysOf = s => [['quarter', s.flow ? 'each quarter' : 'at the end of each quarter', some(s.quarters) > 1], ['growth', 'its change on the year before', s.quarters.filter(p => grown(s, p) != null).length > 1], ['twelve', 'the last twelve months', some(s.twelve) > 1], ['year', 'each year', some(s.years) > 1]].filter(w => w[2]);
/** The change on the year before as a number for the chart: percent, or points for a margin. */
const grown = (s, p) => (!p.year ? null : s.l.pct ? p.year.by : p.year.share == null || p.year.was < 0 ? null : p.year.share * 100);

/** The rows of a table, the newest first: the time, the number, and the change. */
export function rowsOf(s, how, el = false) {
  const year = byYear(s, how), l = listOf(s, how).filter(p => p.v != null).reverse(), t = (en, gr) => (el ? gr : en);
  return { head: [how === 'twelve' ? t('Twelve months to', 'Δώδεκα μήνες ως') : how === 'year' ? t('Year to', 'Έτος ως') : s.flow ? t('Quarter to', 'Τρίμηνο ως') : t('On', 'Στις'), t(s.name[0], s.name[1]), year ? t('On the year before', 'Σε έναν χρόνο') : t('In three months', 'Σε τρεις μήνες')], list: l.map(p => [[(el ? dayGreek : day)(p.end), p.worked && how === 'quarter' && h('small', {}, t(' worked out', ' υπολογισμένο'))], say(s, p.v, el, true), change(s, year ? p.year : p.quarter, el)]) };
}
/** The answer to a question for a line over time, in the shape that answerBox() of ask-box.js takes, or null when the open reports have too little of it. w comes from wantsTime(), and own is false for the made-up reports. */
export function timeAnswer(w, reports, own = true) {
  const s = lineFor(w, reports); if (!s) return null; const how = some(listOf(s, w.how)) ? w.how : some(s.years) > 1 ? 'year' : some(s.quarters) > 1 ? 'quarter' : ''; if (!how) return null;
  const { el, top } = w, [lead, ...more] = sentences(s, { how, top, el }), rows = rowsOf(s, how, el), t = (en, gr) => (el ? gr : en), less = own && known(s) < 5 && how === 'quarter', many = reports.length; rows.list = rows.list.slice(0, 8); rows.counts = true;
  return { s, how, found: true, lead, more, quotes: [], rows: rows.list.length > 1 ? rows : null, subject: '', from: [own ? t(`From ${many === 1 ? 'one open report' : `${many} open reports`} of the company.`, `Από ${many === 1 ? 'μία ανοιχτή έκθεση' : `${many} ανοιχτές εκθέσεις`} της εταιρείας.`) : t('From the two reports of the example, which are made up.', 'Από τις δύο εκθέσεις του παραδείγματος, που είναι φτιαχτές.'), ...notes(s, { how, el }), less && t('Open its other reports as well, and the list gets longer.', 'Άνοιξε και τις άλλες εκθέσεις της, και η λίστα μεγαλώνει.')].filter(Boolean).join(' ') };
}
/** Puts the line of an answer into the section, for the button under the answer. */
export function showLine(w, { s, how }) { const mine = last.lines.find(x => x.l.id === s.l.id && s.l.id !== 'own'); seen.own = mine ? null : s; seen.line = mine ? s.l.id : 'asked'; seen.how = how; }
/** Is there enough for the section? */
export const enough = reports => linesOf(reports).length > 0;

/** The section, or null when the open reports of the company have fewer than three quarters and years of every line. own is false for the made-up reports. */
export function timeBox(reports, own = true) {
  const lines = linesOf(reports); if (!lines.length) return null; const all = () => (seen.own ? [...lines, seen.own] : lines), pick = (name, list, value, on) => h('select', { 'aria-label': name, onchange: e => on(e.target.value) }, list.map(([v, t]) => h('option', { value: v, selected: v === value }, t)));
  const rule = h('p', { class: 'rule' }), told = h('div', { class: 'told', 'aria-live': 'polite' }), chart = h('div', { class: 'bars' }), under = h('div', {}), first = month(Math.min(...lines.flatMap(s => [...s.quarters, ...s.years].filter(p => p.v != null).map(p => p.end)))), title = h('h3', {});
  function put(focus) {
    const s = (seen.line === 'asked' && seen.own) || all().find(x => x.l.id === seen.line) || lines[0], ways = waysOf(s), how = (ways.find(w => w[0] === seen.how) || ways[0])[0], growth = how === 'growth', l = growth ? s.quarters.map(p => ({ ...p, v: grown(s, p) })) : listOf(s, how), kind = growth ? 'quarter' : how, unit = growth && s.l.pct ? ' points' : '%';
    while (l.length && l[0].v == null) l.shift(); const from = l.slice(-24), write = v => (growth ? `${v < 0 ? '−' : ''}${Math.abs(v).toLocaleString('en-US', { maximumFractionDigits: 1 })}${unit}` : short(s, v)), name = `${s.name[0]}, ${ways.find(w => w[0] === how)[1]}`;
    fill(rule, h('span', {}, 'Show ', pick('Which line', all().map(x => [x === seen.own ? 'asked' : x.l.id, x.name[0]]), s === seen.own ? 'asked' : s.l.id, v => { seen.line = v; put(0); })), ' ', h('span', {}, pick('How to look at it', ways.map(w => w.slice(0, 2)), how, v => { seen.how = v; put(1); })));
    fill(title, name); fill(told, sentences(s, { how: kind }).map(t => h('p', {}, t)));
    barChart(chart, { values: from.map(p => p.v), names: () => from.map(p => month(p.end)), label: `${name}, from ${month(from[0].end)} to ${month(from.at(-1).end)}. The table under it has every number.`, fmt: write, height: 240, read: i => `${month(from[i].end)}  ${from[i].v == null ? 'not in the open reports' : write(from[i].v)}` });
    const t = rowsOf(s, kind); fill(under, h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, t.head.map((x, i) => h('th', { class: i ? 'r' : null }, x)))), h('tbody', {}, t.list.map(r => h('tr', {}, r.map((x, i) => h('td', { class: i ? 'r' : null }, x))))))), notes(s, { how: kind }).map(x => h('p', { class: 'from' }, x))); if (focus != null) rule.querySelectorAll('select')[focus].focus({ preventScroll: true });
  }
  const section = h('section', { class: 'part', id: 'time' }, h('div', {}, h('h2', { tabindex: -1 }, 'Over time'), h('p', {}, `${lines.length} lines of ${reports.length === 1 ? 'this report' : `the ${reports.length} open reports of ${reports.at(-1).name}`}, since ${first}. ${own ? 'Every other report of the company that you open makes them longer.' : 'These reports are made up, and so is every number here.'}`), rule, told,
    h('button', { class: 'btn', type: 'button', onclick: () => download('filing-over-time.csv', toCsv(timeTable(all())), 'text/csv') }, 'Save all lines as a spreadsheet')), h('div', {}, title, chart, under)); put(); return section;
}
