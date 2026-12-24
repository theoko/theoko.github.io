// What changed in the numbers of the tables of a quarterly report. Every company and number here is invented.
import test from 'node:test'; import assert from 'node:assert/strict';
import { read } from '../filing-search/search.js';
import { BEFORE, SAMPLE } from '../filing-search/sample.js';
import { across, big, column, figure, figureTable, groups, inside, rowsOf, said } from '../filing-search/figures.js';

const page = (...tables) => read(`<html><body><div>For the quarterly period ended September 30, 2026</div>${tables.join('')}</body></html>`), line = (list, label, months) => list.find(x => x.label === label && (months == null || x.months === months));
/** A table as the programs of the filers write it: "$" and ")" in cells of their own, empty cells between the numbers, and heads over several columns. */
const td = (t, span = 1) => `<td colspan="${span}"><div><span>${t}</span></div></td>`, blank = '<td></td>';
const amount = v => (v === '—' ? td('$') + td('—') + blank : v.startsWith('(') ? td('$') + td(v.slice(0, -1)) + td(')') : v.endsWith('%') ? blank + td(v.slice(0, -1)) + td('%') : td('$') + td(v) + blank), tr = (...c) => `<tr>${c.join('')}</tr>`, row = (label, ...v) => tr(td(label), ...v.map(x => amount(x) + blank));
const quarter = tr(blank, td('Three Months Ended<br>September 30,', 7), blank, td('Nine Months Ended<br>September 30,', 7)) + tr(td('(in millions, except per share data)'), td('2026', 3), blank, td('2025', 3), blank, td('2026', 3), blank, td('2025', 3));

test('a cell is a number, nothing, or no number at all', () => {
  assert.deepEqual(['1,234', '$ 1,234.5', '(56)', '$(56)', '-56', '(2.1)%', '(2.1%)', '38.4%', '—', '$—', '.52'].map(c => figure(c)?.v), [1234, 1234.5, -56, -56, -56, -2.1, -2.1, 38.4, 0, 0, 0.52]);
  assert.equal(figure('38.4%').pct, true); assert.equal(figure('1,234').pct, false); for (const c of ['Net sales', '1,234 stores', 'September 30, 2026', 'n/a', '', '1 to 3 years', '12/31']) assert.equal(figure(c), null, c);
});

test('a column says its length of time and its last day', () => {
  const c = column(['Three Months Ended September 30,', '2026']); assert.equal(c.months, 3); assert.equal(c.end, Date.UTC(2026, 8, 30)); assert.equal(c.name, 'Three Months Ended September 30, 2026');
  assert.deepEqual([['Thirteen Weeks Ended', 'Oct. 31, 2026'], ['Thirty-Nine Weeks Ended', 'October 31, 2026'], ['26 Weeks Ended August 1, 2026'], ['Fiscal Year Ended', '2026'], ['As of', 'December 31, 2025'], ['Third Quarter 2026']].map(w => column(w).months), [3, 9, 6, 12, 0, 3]);
  for (const w of [['Common Stock'], ['Three Months Ended', '2026', '% Change'], ['Level 1'], [], ['Increase (Decrease)', '2026 vs. 2025']]) assert.equal(column(w), null, w.join(' '));
});

test('an income statement as filers write it: heads over several columns, brackets and signs in cells of their own', () => {
  const doc = page('<div>Consolidated Statements of Income</div>', `<table>${quarter}${row('Net revenue', '1,200', '1,000', '3,500', '3,100')}${tr(td('Operating expenses:'))}${row('Research and development', '210', '180', '600', '560')}${row('Interest expense, net', '(12)', '(9)', '(33)', '(30)')}${row('Net income (loss)', '45', '(20)', '80', '(5)')}${row('Diluted', '0.45', '(0.20)', '0.80', '(0.05)')}</table>`), { list, unclear } = inside(doc);
  assert.equal(unclear, 0); assert.equal(list.length, 10); const net = line(list, 'Net revenue', 3); assert.deepEqual([net.now.v, net.was.v, net.by, net.unit, net.head], [1200, 1000, 200, 'millions', 'Consolidated Statements of Income']); assert.equal(net.was.col.name, 'Three Months Ended September 30, 2025'); assert.equal(said(net), '+200 (+20.0%)');
  assert.equal(line(list, 'Net revenue', 9).by, 400); const interest = line(list, 'Interest expense, net', 3); assert.equal(interest.by, -3); assert.equal(said(interest), '−3 (−33.3%)'); assert.equal(line(list, 'Research and development', 3).part, 'Operating expenses');
  const income = line(list, 'Net income (loss)', 3); assert.equal(income.share, null); assert.equal(said(income), '+65'); assert.equal(said(line(list, 'Diluted', 3)), '+0.65');
});

test('a balance sheet has the year end beside it, and a retailer the same day a year before as well', () => {
  const two = page(`<div>(in thousands)</div><table>${tr(blank, td('September 30, 2026', 3), blank, td('December 31, 2025', 3))}${row('Inventories', '900', '750')}${row('Goodwill', '—', '—')}</table>`), a = inside(two).list; assert.equal(a.length, 1); assert.deepEqual([a[0].by, a[0].was.col.name, a[0].unit], [150, 'December 31, 2025', 'thousands']);
  const three = page(`<table>${tr(blank, td('October 31, 2026', 3), blank, td('January 31, 2026', 3), blank, td('November 1, 2025', 3))}${row('Inventories', '900', '750', '800')}</table>`), b = inside(three).list; assert.equal(b.length, 1); assert.deepEqual([b[0].was.v, b[0].was.col.name], [800, 'November 1, 2025']);
});

test('columns of change are not periods, and a table whose columns are unclear is counted and left out', () => {
  const change = page(`<table>${tr(blank, td('Three Months Ended September 30,', 7), blank, td('Change', 7))}${tr(blank, td('2026', 3), blank, td('2025', 3), blank, td('$', 3), blank, td('%', 3))}${row('Cloud', '300', '240', '60', '25%')}</table>`), a = inside(change).list; assert.equal(a.length, 1); assert.deepEqual([a[0].now.v, a[0].was.v, a[0].by], [300, 240, 60]);
  const odd = page(`<table>${tr(blank, td('Three Months Ended September 30,', 7), blank, td('% Change', 3))}${tr(blank, td('2026', 3), blank, td('2025', 3), blank, blank)}${row('Cloud', '300', '240', '25%')}</table>`); assert.ok(inside(odd).list.every(x => x.now.v === 300 && x.was.v === 240));
  const equity = page(`<table>${tr(blank, td('Common Stock', 3), blank, td('Retained Earnings', 3), blank, td('Total', 3))}${row('Balance at June 30, 2026', '10', '400', '410')}${row('Net income', '—', '45', '45')}</table>`), b = inside(equity); assert.deepEqual([b.list.length, b.unclear], [0, 2]);
  const levels = page(`<table>${tr(blank, td('Level 1', 3), blank, td('Level 2', 3))}${row('Money market funds', '50', '—')}</table>`); assert.deepEqual([inside(levels).list.length, inside(levels).unclear], [0, 1]);
  assert.equal(inside(page('<p>No table here.</p>')).list.length, 0);
});

test('two tables under each other in one, each with its own heads', () => {
  const doc = page(`<table>${tr(blank, td('Three Months Ended September 30, 2026', 3), blank, td('Three Months Ended September 30, 2025', 3))}${row('Americas', '70', '60')}${tr(blank, td('Nine Months Ended September 30, 2026', 3), blank, td('Nine Months Ended September 30, 2025', 3))}${row('Americas', '200', '190')}</table>`), { list } = inside(doc);
  assert.deepEqual(list.map(x => [x.months, x.now.v, x.was.v]), [[3, 70, 60], [9, 200, 190]]);
});

test('percentages change by points, and lines that did not move are only in the whole list', () => {
  const { list } = inside(page(`<table>${quarter}${row('Gross margin', '38.4%', '35.9%', '37.0%', '36.9%')}${row('Rent', '50', '50', '150', '149')}</table>`)); const m = line(list, 'Gross margin', 3); assert.equal(said(m), '+2.5 points'); assert.equal(said(line(list, 'Rent', 3)), 'the same');
  assert.ok(big(m, 0.1)); assert.ok(!big(line(list, 'Gross margin', 9), 0.1)); assert.ok(!big(line(list, 'Rent', 3), 0.1)); assert.ok(big(line(list, 'Rent', 3), 0));
});

test('against the report before: the quarter with the quarter, the day with the day, and never nine months with six', () => {
  const old = read(BEFORE), now = read(SAMPLE), { list } = across(old, now); assert.ok(list.length > 8); assert.ok(list.every(x => x.months === 0 || x.months === 3)); assert.deepEqual([line(list, 'Net sales').now.v, line(list, 'Net sales').was.v], [1204.6, 1152.3]);
  assert.equal(line(list, 'Merchandise inventories').was.col.name, 'July 31, 2026'); assert.equal(said(line(list, 'Tariff refund receivable')), '+41.2'); assert.deepEqual(across(now, old).list, []);
  // Another unit is not the same number.
  const a = page(`<div>(in thousands)</div><table>${tr(blank, td('June 30, 2026', 3), blank, td('December 31, 2025', 3))}${row('Cash', '900', '750')}</table>`), b = page(`<div>(in millions)</div><table>${tr(blank, td('September 30, 2026', 3), blank, td('December 31, 2025', 3))}${row('Cash', '1', '1')}</table>`); assert.deepEqual(across(a, b).list, []);
});

test('the made-up reports of the page hold together', () => {
  for (const doc of [read(BEFORE), read(SAMPLE)]) { const { rows, unclear } = rowsOf(doc), of = l => rows.find(r => r.label === l).cells.map(c => c.v); assert.equal(unclear, 0); of('Net sales').forEach((v, i) => { const near = (a, b) => assert.ok(Math.abs(a - b) < 0.05, `${a} ${b}`); near(v - of('Cost of sales')[i], of('Gross profit')[i]); near(of('Gross profit')[i] - of('Selling, general and administrative expenses')[i] - of('Impairment of stores')[i], of('Operating income')[i]); near(of('Operating income')[i] + of('Interest expense, net')[i], of('Income before income taxes')[i]); }); }
  const q = rowsOf(read(SAMPLE)).rows; assert.equal((100 * q.find(r => r.label === 'Gross profit').cells[0].v / q.find(r => r.label === 'Net sales').cells[0].v).toFixed(1), '38.4');
});

test('plain text with columns, and the rows of a spreadsheet', () => {
  const doc = read(['Example Corp', '(Exact name of registrant as specified in its charter)', '', 'Consolidated Statements of Income', '(in millions)', '', '                         Three Months Ended', '                         September 30, 2026     September 30, 2025', 'Revenue                  $ 1,200                $ 1,000', 'Costs                    (700)                  (650)', '', 'The Company sells things. It sold more of them than a year before, and this sentence is long enough to end the table that stands above it.'].join('\n')), { list } = inside(doc);
  assert.deepEqual(list.map(x => [x.label, x.now.v, x.was.v]), [['Revenue', 1200, 1000], ['Costs', -700, -650]]);
  const t = figureTable(list); assert.equal(t.length, 3); assert.ok(t.every(r => r.length === t[0].length)); assert.equal(t[1][7], 20); assert.deepEqual(groups(list).map(g => [g.length, g.now, g.was, g.unit]), [['Three Months Ended', 'Sep 30, 2026', 'Sep 30, 2025', 'millions']]);
});
