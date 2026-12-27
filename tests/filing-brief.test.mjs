// A report on one page: sentences that the page writes from the numbers, and sentences of the report that it chooses. Every company, person and number here is invented.
import test from 'node:test'; import assert from 'node:assert/strict';
import { read } from '../filing-search/search.js'; import { asked } from '../filing-search/ask.js'; import { brief, tale } from '../filing-search/brief.js'; import { changes } from '../filing-search/changes.js'; import { BEFORE, SAMPLE } from '../filing-search/sample.js';

const tr = (l, ...c) => `<tr><td>${l}</td>${c.map(x => `<td>${x}</td>`).join('')}</tr>`, H = (...l) => l.map(x => `<div>${x}</div>`).join(''), P = (...l) => l.map(x => `<p>${x}</p>`).join(''), page = (...b) => read(`<html><body>${H('FORM 10-Q', 'For the quarterly period ended June 27, 2026', 'Pebble Lamps Inc.', '(Exact name of registrant as specified in its charter)')}${b.join('')}</body></html>`);
const year = lines => page(H('CONDENSED CONSOLIDATED STATEMENTS OF OPERATIONS', '(In millions)'), `<table>${tr('', 'Three Months Ended June 27, 2026', 'Three Months Ended June 28, 2025')}${lines.map(([l, ...c]) => tr(l, ...c)).join('')}</table>`);
const CASH = H('CONDENSED CONSOLIDATED BALANCE SHEETS', '(In millions)') + `<table>${tr('', 'June 27, 2026', 'September 27, 2025')}${tr('Cash and cash equivalents', '$ 120.0', '$ 150.0')}${tr('Total assets', '1,240.0', '1,130.0')}${tr('Long-term debt', '360.0', '310.0')}</table>`;
const TEXT = [H('Note 1. Organization'), P('Pebble Lamps Inc. designs and sells lamps for homes and offices.'), H('Note 5. Debt'), P('The credit agreement has covenants that limit new loans, and the Company was in compliance with them.', 'The credit agreement has covenants on leverage that the Company complies with by reporting each quarter.'),
  H('Note 9. Legal Matters'), P('The plaintiff seeks $12.0 million in damages.', 'In March 2026 a former distributor filed a lawsuit against the Company over unpaid commissions.'), H('Note 10. Restructuring'), P('The Company recorded $4.0 million of severance for 80 people in the quarter.', 'Demand could fall, which could lead to layoffs.'),
  H('Item 2. Management’s Discussion and Analysis'), P('Net sales increased 11% to $400.0 million, primarily due to higher prices.', 'Net income decreased 4%, driven by higher interest expense.', 'We expect capital expenditures of about $70 million for fiscal 2026.'), H('Item 1A. Risk Factors'), P('A cyberattack could stop our plants.')];
const LAMPS = page(H('CONDENSED CONSOLIDATED STATEMENTS OF OPERATIONS', '(In millions)'), `<table>${tr('', 'Three Months Ended June 27, 2026', 'Three Months Ended June 28, 2025')}${tr('Net sales', '$ 400.0', '$ 360.0')}${tr('Net income', '33.0', '34.5')}</table>`, CASH, ...TEXT);

test('three plain sentences say what the numbers did', () => {
  assert.deepEqual(tale(LAMPS), ['In the three months ended Jun 27, 2026 its sales rose 11.1% to $400 million, but its profit fell 4.3% to $33 million, against the same time a year before.', 'Of every $100 of sales, $8.25 was left as profit. A year before it was $9.58.', 'On Jun 27, 2026 it had $120 million in cash and owed $360 million in loans and notes.']);
  assert.deepEqual(tale(LAMPS, true), ['Στο τρίμηνο ως τις 27 Ιουνίου 2026 οι πωλήσεις της αυξήθηκαν κατά 11,1%, σε 400 εκατ. $, αλλά τα κέρδη της μειώθηκαν κατά 4,3%, σε 33 εκατ. $, σε σχέση με έναν χρόνο πριν.', 'Από κάθε 100 $ πωλήσεων έμειναν 8,25 $ κέρδος. Έναν χρόνο πριν ήταν 9,58 $.', 'Στις 27 Ιουνίου 2026 είχε 120 εκατ. $ σε μετρητά και χρωστούσε 360 εκατ. $ σε δάνεια και ομόλογα.']);
});

test('a loss is told as a loss, and a turn as a turn', () => {
  const of = (now, was, el) => tale(year([['Net sales', '$ 100.0', '$ 80.0'], ['Net income (loss)', now, was]]), el);
  assert.match(of('(12.0)', '(20.0)')[0], /its sales rose 25% to \$100 million and it lost \$12 million, less than the \$20 million of a year before\.$/); assert.match(of('(30.0)', '(20.0)')[0], /, but it lost \$30 million, more than the \$20 million of a year before\.$/); assert.equal(of('(12.0)', '(20.0)')[1], 'For every $100 of sales it lost $12.00.');
  assert.match(of('(12.0)', '20.0')[0], /, but a profit of \$20 million turned into a loss of \$12 million, against the same time a year before\.$/); assert.match(of('12.0', '(20.0)')[0], / and a loss of \$20 million turned into a profit of \$12 million/); assert.equal(of('12.0', '(20.0)')[1], 'Of every $100 of sales, $12.00 was left as profit.');
  assert.match(of('(12.0)', '20.0', true)[0], /, αλλά από κέρδη 20 εκατ\. \$ πέρασε σε ζημιά 12 εκατ\. \$, σε σχέση με έναν χρόνο πριν\.$/); assert.match(of('10.0', '8.0')[1], /, the same as a year before\.$/);
  // A profit before taxes is called that, and nothing is worked out from it.
  const early = tale(year([['Net sales', '$ 100.0', '$ 80.0'], ['Income before income taxes', '12.0', '10.0']])); assert.match(early[0], /its profit before taxes rose 20% to \$12 million/); assert.equal(early.length, 1);
  assert.deepEqual(tale(read('A letter about nothing at all, without a number.')), []);
});

test('everything else is a sentence of the report as it stands there', () => {
  const b = brief(LAMPS), all = LAMPS.blocks.map(x => x.s).join('\n'), of = id => b.groups.find(g => g.id === id || g.list.some(x => x.id === id));
  for (const g of b.groups) for (const x of g.list) assert.ok(all.includes(x.s), x.s); assert.equal(b.what.s, 'Pebble Lamps Inc. designs and sells lamps for homes and offices.'); assert.deepEqual(b.groups.map(g => g.title), ['Why its numbers moved', 'What may be trouble', 'What it expects']);
  assert.deepEqual(of('why').list.map(x => x.s.slice(0, 20)), ['Net sales increased ', 'Net income decreased']);
  // The sentence that says what the lawsuit is stands there, and not the one that leans on it.
  assert.deepEqual(of('law').list.map(x => [x.id, x.s.slice(0, 24), x.more]), [['layoffs', 'The Company recorded $4.', 0], ['law', 'In March 2026 a former d', 1]]);
  // Conditions of a loan that hold are no trouble, and neither is what could happen.
  assert.ok(!b.groups.some(g => g.list.some(x => /covenants|cyberattack|could/i.test(x.s)))); assert.ok(b.silent.includes('Material weakness in its controls')); assert.ok(!b.silent.includes('Cyberattacks and leaks')); assert.equal(new Set(b.groups.flatMap(g => g.list.map(x => x.s))).size, b.groups.flatMap(g => g.list).length);
  const el = brief(LAMPS, { el: true }); assert.equal(el.groups[1].title, 'Τι ίσως είναι πρόβλημα'); assert.equal(el.groups[1].list[0].name, 'Αναδιάρθρωση και απολύσεις'); assert.ok(![...el.silent, ...el.none].some(x => !x || /[a-z]/i.test(x)));
});

test('with the report before, it shows what is new', () => {
  const doc = read(SAMPLE), old = read(BEFORE), fresh = changes(old, doc).fresh, b = brief(doc, { old, fresh }), g = b.groups.find(x => x.id === 'since'); assert.equal(g.of, fresh.length); assert.ok(g.list.length > 0 && g.list.length <= 3); for (const x of g.list) assert.ok(fresh.some(y => y.s === x.s)); assert.equal(brief(doc).groups.find(x => x.id === 'since'), undefined);
  assert.match(b.parts, /^Its largest region: Northeast, \$468\.1 million /); assert.match(brief(doc, { el: true }).parts, /^Η μεγαλύτερη περιοχή της: /); assert.ok(b.none.includes('Conditions of its loans'));
});

test('many ways to ask for it, and questions that ask for something else', () => {
  for (const q of ['summarize this report', 'tl;dr', 'What does it say in short?', 'what is this report about', 'what stands out?', 'key takeaways', 'the most important things', 'was it a good quarter?', 'anything interesting in it?', 'περίληψη', 'τι να ξέρω;', 'τα πιο σημαντικά', 'σε μία σελίδα', 'ήταν καλό τρίμηνο;', 'τι γράφει η έκθεση;']) assert.equal(asked(q)?.id, 'all', q);
  for (const q of ['what does the report say about tariffs?', 'what is net income?', 'what does the company do?', 'what changed?', 'τι λέει για τους δασμούς;', 'any lawsuits?', 'what are the risks?', 'important accounting policies']) assert.notEqual(asked(q)?.id, 'all', q);
});
