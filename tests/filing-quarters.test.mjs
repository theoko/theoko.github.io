// A line over time from several reports of one company. The reports are made up, so every number that the page works out can be held against the truth that they were written from.
import test from 'node:test'; import assert from 'node:assert/strict';
import { read } from '../filing-search/search.js';
import { ALL } from '../filing-search/ask.js';
import { change, family, known, lineFor, linesOver, notes, overTime, say, sentences, short, timeTable, wantsTime } from '../filing-search/quarters.js';
import { DAY, TRUTH, made, time } from './quarters-made.mjs';

const NAME = 'Larkspur Kettles Inc.', open = (l, o = {}) => { const files = l.map(x => { const [i, own] = [].concat(x), doc = read(made(i, { ...o, ...own })); return { name: doc.company, period: doc.period, doc }; }); return family(files, { name: NAME }); };
const line = id => ALL.find(l => l.id === id), over = (id, reports) => overTime(line(id), reports), M = 1e6;
const iso = t => new Date(t).toISOString().slice(0, 10), has = l => l.filter(p => p.v != null), sum = (k, a, b) => { let n = 0; for (let i = a; i <= b; i++) n += TRUTH(i)[k]; return n; };
/** Which quarter of the truth ends on this day. */
const which = (end, dates = time) => { for (let i = -8; i < 30; i++) if (Math.abs(dates(i)[1] - end) < 4 * DAY) return i; return null; };
/** Holds every number of a line against the truth, and gives the quarters that it has. */
function right(s, k, { dates = time, by = M } = {}) {
  const of = typeof k === 'function' ? k : (a, b) => sum(k, a, b) * by, near = (v, want, text) => assert.ok(Math.abs(v - want) < Math.max(1, Math.abs(want)) * 1e-9, `${text}: ${v} is not ${want}`), have = [];
  for (const p of has(s.quarters)) { const i = which(p.end, dates); assert.notEqual(i, null, iso(p.end)); have.push(i); near(p.v, of(i, i), `quarter ${i}`); if (p.year) near(p.year.was, of(i - 4, i - 4), `a year before ${i}`); }
  for (const p of [...has(s.twelve), ...has(s.years)]) { const i = which(p.end, dates); near(p.v, of(i - 3, i), `twelve months to ${i}`); } return have;
}
const FLOWS = [['revenue', 'sales'], ['gross', 'gross'], ['opinc', 'op'], ['netinc', 'net'], ['opcash', 'opcash'], ['capex', 'capex']];

test('four reports give seven quarters, and the last quarter of the year is worked out', () => {
  for (const marks of [true, false]) {
    const r = open([11, 12, 13, 14], { marks }); for (const [id, k] of FLOWS) assert.deepEqual(right(over(id, r), k), [8, 9, 10, 11, 12, 13, 14], id);
    const s = over('revenue', r); assert.deepEqual(s.quarters.filter(p => p.worked).map(p => iso(p.end)), ['2025-12-31']); assert.deepEqual(over('opcash', r).quarters.filter(p => p.worked).length, 5);
    assert.equal(iso(s.quarters[0].end), '2025-03-31'); assert.equal(known(s), 7); assert.equal(s.quarters.at(-1).year.share.toFixed(4), (545 / 505 - 1).toFixed(4)); assert.equal(s.quarters[2].year, null);
  }
});
test('the order in which the reports are opened does not matter, and neither does another company', () => {
  const a = open([14, 11, 13, 12, [13, { company: 'Alder Lamps Corp.' }]]), b = open([11, 12, 13, 14]); assert.equal(a.length, 4); assert.deepEqual(over('netinc', a).quarters.map(p => p.v), over('netinc', b).quarters.map(p => p.v));
  assert.equal(family([{ name: NAME, doc: { period: '' } }], { name: NAME }).length, 0); assert.equal(family(b, { name: 'larkspur kettles, inc' }).length, 4);
});
test('eight quarters in a row, with a loss in one of them', () => {
  const s = over('netinc', open([0, 1, 2, 3, 4, 5, 6, 7])); assert.deepEqual(right(s, 'net'), [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7]); const loss = s.quarters.find(p => which(p.end) === 3), after = s.quarters.at(-1);
  assert.equal(loss.v, -12 * M); assert.equal(loss.worked, true); assert.equal(loss.year.share, null); assert.equal(change(s, loss.year), 'from a gain'); assert.equal(change(s, after.year), 'from a loss'); assert.equal(say(s, loss.v), 'a loss of $12 million'); assert.equal(say(s, loss.v, false, true), '−$12 million'); assert.equal(short(s, loss.v), '−$12M');
  assert.match(sentences(s)[0], /^Net income: \$89 million in the quarter to December 31, 2024, and a year before it was a loss of \$12 million\.$/);
});
test('one report alone: the second quarter tells the first one, the third tells no other', () => {
  assert.deepEqual(right(over('revenue', open([13])), 'sales'), [8, 9, 12, 13]); assert.deepEqual(right(over('opcash', open([13])), 'opcash'), []); assert.deepEqual(right(over('revenue', open([14])), 'sales'), [10, 14]); assert.deepEqual(linesOver(open([14])), []);
  const year = over('revenue', open([11])); assert.deepEqual(has(year.years).map(p => iso(p.end)), ['2023-12-31', '2024-12-31', '2025-12-31']); assert.equal(known(year), 0); right(year, 'sales'); assert.equal(has(year.twelve).length, 3);
});
test('the last twelve months come from one yearly report and the newest quarterly one', () => {
  for (const marks of [true, false]) { const r = open([11, 13], { marks }); for (const [id, k] of FLOWS) { const s = over(id, r), p = s.twelve.at(-1); assert.equal(iso(p.end), '2026-06-30', id); assert.equal(p.v, sum(k, 10, 13) * M, id); } }
  assert.equal(over('revenue', open([13, 14])).twelve.length, 0); // Without a yearly report the last quarter of 2025 is nowhere.
});
test('a quarter that no report has keeps its place, and the page says which', () => {
  const s = over('revenue', open([9, 13])); assert.deepEqual(s.quarters.map(p => (p.v == null ? `no ${iso(p.end)}` : which(p.end))), [4, 5, 'no 2024-09-30', 'no 2024-12-31', 8, 9, 'no 2025-09-30', 'no 2025-12-31', 12, 13]); right(s, 'sales');
  assert.match(notes(s).at(-1), /^No open report has the quarters that ended about Sep 2024, Dec 2024, Sep 2025, Dec 2025\.$/); assert.match(sentences(s)[1], /in each of the last two quarters/);
});
test('companies that count in weeks: thirteen for each quarter, or twelve and sixteen at the end', () => {
  const start = Date.UTC(2023, 0, 1), thirteen = i => [start + i * 91 * DAY, start + (i * 91 + 90) * DAY], from = i => Math.floor(i / 4) * 364 + (((i % 4) + 4) % 4) * 84, sixteen = i => [start + from(i) * DAY, start + (from(i + 1) - 1) * DAY];
  for (const dates of [thirteen, sixteen]) for (const marks of [true, false]) { const r = open([11, 12, 13, 14], { dates, marks }); for (const [id, k] of FLOWS) assert.deepEqual(right(over(id, r), k, { dates }), [8, 9, 10, 11, 12, 13, 14], `${id} ${marks}`); }
});
test('a balance sheet has days and no quarters to take from each other', () => {
  const s = over('cash', open([11, 12, 13, 14])); assert.equal(s.flow, false); assert.deepEqual(has(s.quarters).map(p => [which(p.end), p.v / M]), [[7, 377], [11, 421], [12, 432], [13, 443], [14, 454]]); assert.deepEqual([s.twelve.length, s.years.length], [0, 0]); assert.equal(s.quarters.some(p => p.worked), false);
  assert.match(sentences(s)[0], /^Cash: \$454 million on September 30, 2026, 2\.5% more than three months before \(\$443 million\)\.$/); assert.equal(has(over('debt', open([11, 12, 13, 14])).quarters).at(-1).v, 430 * M);
});
test('earnings per share are not taken away from each other, and margins are those of the quarter', () => {
  const r = open([11, 12, 13, 14]), e = over('eps', r); assert.deepEqual(e.quarters.map(p => p.v), [8, 9, 10, null, 12, 13, 14].map(i => i && +(TRUTH(i).net / 50).toFixed(2))); assert.equal(e.twelve.length, 0); assert.match(notes(e)[0], /number of shares changes/); assert.equal(short(e, 1.6), '$1.60');
  const m = over('netm', r); assert.equal(m.quarters.length, 7); for (const p of m.quarters) { const i = which(p.end); assert.ok(Math.abs(p.v - (TRUTH(i).net / TRUTH(i).sales) * 100) < 1e-9); } assert.equal(m.quarters[3].worked, true); const t = m.twelve.at(-1); assert.ok(Math.abs(t.v - (sum('net', 11, 14) / sum('sales', 11, 14)) * 100) < 1e-9);
  assert.equal(change(m, m.quarters[4].year), `+${((TRUTH(12).net / TRUTH(12).sales - TRUTH(8).net / TRUTH(8).sales) * 100).toFixed(1)} points`); right(over('fcf', r), (a, b) => (sum('opcash', a, b) - sum('capex', a, b)) * M);
});
test('a later report that changes a number counts, and what its first report said is told', () => {
  const later = i => ({ ...TRUTH(i), sales: TRUTH(i).sales - (i === 10 ? 25 : 0) }), s = over('revenue', open([10, 11, [14, { truth: later }]])), at = i => s.quarters.find(p => which(p.end) === i);
  assert.equal(at(10).v, 480 * M); assert.equal(at(10).was, 505 * M); assert.equal(at(11).v, 600 * M, 'the last quarter comes from the two reports of its own time'); assert.equal(at(14).was, null); assert.match(notes(s).at(-1), /Sep 2025 was \$505 million first/); assert.match(notes(s, { el: true }).at(-1), /πρώτα 505 εκατ\. δολάρια/);
});
test('a part of the business that the company marks', () => {
  const r = open([11, 12, 13, 14]), w = wantsTime('tea kettles sales by quarter', NAME), s = lineFor(w, r); assert.deepEqual(w.words, ['tea', 'kettles']); assert.deepEqual(right(s, 'tea'), [8, 9, 10, 11, 12, 13, 14]); assert.match(sentences(s)[0], /^Tea kettles: \$164 million/); assert.equal(lineFor(wantsTime('teapot sales by quarter', NAME), r), null);
});
test('quarters that stand alone add up to twelve months, and a head count keeps the thousands of its label', () => {
  const cell = (v, end) => ({ v, pct: false, s: '', col: { months: 3, year: 2026, end, name: '' } }), docs = [0, 1, 2, 3, 4].map(i => ({ name: NAME, doc: { period: '', tags: { end: time(i)[1], facts: [] }, tables: [], blocks: [] } })), of = l => doc => { const i = which(doc.tags.end); return { l, label: 'Stores (in thousands)', unit: 'millions', spans: [{ months: 3, now: cell([5, 9, 4, 6, 3][i], time(i)[1]), was: null }] }; };
  const s = overTime({ id: 'own', name: ['', ''] }, docs, of({ id: 'own', name: ['Own', 'Own'] })); assert.deepEqual(s.twelve.map(p => p.v / M), [24, 22]); assert.deepEqual(s.quarters.map(p => p.v / M), [5, 9, 4, 6, 3]);
  const n = overTime({ id: 'own', name: ['', ''] }, docs, of({ id: 'own', name: ['Own', 'Own'], count: true })); assert.equal(n.quarters[0].v, 5000); assert.equal(n.twelve.length, 0);
});
test('questions for a line over time, in both languages', () => {
  for (const [q, id, how, top] of [['sales by quarter', 'revenue', 'quarter', 0], ['quarterly revenue', 'revenue', 'quarter', 0], ['How did sales develop over the last 8 quarters?', 'revenue', 'quarter', 0], ['cash history', 'cash', 'quarter', 0], ['gross margin trend', 'grossm', 'quarter', 0], ['free cash flow last twelve months', 'fcf', 'twelve', 0], ['ttm revenue', 'revenue', 'twelve', 0], ['sales by year', 'revenue', 'year', 0], ['which quarter had the highest sales?', 'revenue', 'quarter', 1],
    ['worst quarter for profit', 'netinc', 'quarter', -1], ['how many quarters in a row did sales grow?', 'revenue', 'quarter', 0], ['is growth slowing?', 'revenue', 'quarter', 0], ['R&D as a share of sales by quarter', 'rd/sales', 'quarter', 0], ['πωλήσεις ανά τρίμηνο', 'revenue', 'quarter', 0], ['πώς εξελίχθηκαν οι πωλήσεις;', 'revenue', 'quarter', 0], ['η πορεία των μετρητών', 'cash', 'quarter', 0], ['ποιο ήταν το χειρότερο τρίμηνο σε κέρδη;', 'netinc', 'quarter', -1],
    ['πωλήσεις τους τελευταίους 12 μήνες', 'revenue', 'twelve', 0], ['κέρδη ανά χρόνο', 'netinc', 'year', 0], ['επιβραδύνεται η ανάπτυξη;', 'revenue', 'quarter', 0]]) { const w = wantsTime(q, NAME); assert.ok(w, q); assert.deepEqual([w.l.id, w.how, w.top], [id, how, top], q); assert.equal(w.el, /[α-ω]/i.test(q)); }
  for (const q of ['quarterly dividend', 'quarterly report', 'over time', 'operating history', 'credit history', 'tariff refund', 'how much cash do they have?', 'what quarter is this?', 'did sales grow?', 'inventories', 'τι έγινε αυτό το τρίμηνο;', 'πόσα μετρητά έχει;', 'απεγκατάσταση', '']) assert.equal(wantsTime(q, NAME), null, q);
});
test('the sentences: how long it lasts, whether it slows, the best quarter, and no English in a Greek answer', () => {
  const r = open([8, 9, 10, 11, 12, 13, 14]), s = over('revenue', r), l = sentences(s); assert.match(l[0], /^Sales: \$545 million in the quarter to September 30, 2026, 7\.9% more than a year before \(\$505 million\)\.$/); assert.match(l[1], /in each of the last seven quarters\.$/); assert.match(l[2], /was 7\.1%, 8\.3%, 7\.9% and 7\.9%\.$/); assert.match(l[3], /^Over the last twelve months: \$2\.21 billion, 7\.8% more than in the twelve before \(\$2\.05 billion\)\.$/);
  const top = sentences(s, { top: 1 }); assert.equal(top.length, 2); assert.match(top[0], /^The highest of the eleven quarters|^The highest of the 11 quarters that the open reports have is \$600 million in the quarter to December 31, 2025\.$/);
  const down = { ...s, quarters: s.quarters.map((p, i, all) => ({ ...p, year: i > 6 ? { was: 100, by: 10 - (i - 6) * 2, share: (10 - (i - 6) * 2) / 100 } : null })) }; assert.match(sentences(down)[2], /was 8%, 6%, 4% and 2%, smaller each time\.$/);
  const mixed = { ...s, quarters: s.quarters.map((p, i) => ({ ...p, year: { was: 100, by: i % 3 ? -5 : 5, share: i % 3 ? -0.05 : 0.05 } })) }, one = l => ({ ...mixed, quarters: mixed.quarters.slice(0, l) }); assert.equal(sentences(one(4))[1], 'It was more than a year before in two of the four quarters that can be compared.'); assert.match(sentences(one(4), { el: true })[1], /σε δύο από τα τέσσερα τρίμηνα/); assert.equal(sentences(one(6))[1], 'It was less than a year before in each of the last two quarters.');
  for (const id of ['revenue', 'netinc', 'netm', 'eps', 'cash', 'fcf']) for (const how of ['quarter', 'twelve', 'year']) for (const top of [0, 1, -1]) { const x = over(id, r); for (const t of [...sentences(x, { how, top, el: true }), ...notes(x, { how, el: true })]) assert.doesNotMatch(t, /[A-Za-z]{2,}|undefined|NaN/, t); for (const t of [...sentences(x, { how, top }), ...notes(x, { how })]) assert.doesNotMatch(t, /[α-ω]|undefined|NaN| {2}/, t); }
});
test('the spreadsheet has every line in full numbers, with what was worked out', () => {
  const r = open([11, 12, 13, 14]), t = timeTable(linesOver(r)), head = t[0], at = (time, end, name) => t.find(x => x[0] === time && x[1] === end)[head.indexOf(name)]; assert.deepEqual(head.slice(0, 3), ['Time', 'Ended', 'Sales']); assert.equal(at('Quarter', '2025-12-31', 'Sales'), 600 * M); assert.match(at('Quarter', '2025-12-31', 'Worked out by the page'), /^Sales; /); assert.equal(at('Quarter', '2025-12-31', 'Earnings per share'), ''); assert.equal(at('Twelve months', '2026-09-30', 'Sales'), sum('sales', 11, 14) * M); assert.equal(at('Year', '2024-12-31', 'Net income'), sum('net', 4, 7) * M); assert.ok(head.includes('Net margin, %')); assert.ok(t.every(x => x.length === head.length));
});
