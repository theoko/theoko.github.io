// Filing search holds a text about a company against its report. Both reports here are made up.
import test from 'node:test';
import assert from 'node:assert/strict';
import { check, isClaim, numbers } from '../filing-search/claims.js';
import { read } from '../filing-search/search.js';
import { SAMPLE } from '../filing-search/sample.js';
import { EXAMPLE, plainly, summary } from '../filing-search/claims-box.js';

const row = (...l) => `<tr>${l.map(x => `<td>${x}</td>`).join('')}</tr>`, table = (...l) => `<table>${l.join('')}</table>`;
const lantern = read(SAMPLE), harbor = read(`<html><body><p>FORM 10-Q</p><p>For the quarterly period ended June 27, 2026</p><p>Blue Harbor Devices, Inc.</p><p>(Exact name of registrant as specified in its charter)</p>
<p>Condensed Consolidated Statements of Operations (Unaudited)</p><p>(in thousands, except per share amounts)</p>${table(row('', 'Three Months Ended', 'Nine Months Ended').replaceAll('<td>T', '<td colspan=2>T').replaceAll('<td>N', '<td colspan=2>N'), row('', 'June 27, 2026', 'June 28, 2025', 'June 27, 2026', 'June 28, 2025'), row('Net sales:'),
    row('Products', '$ 612,340', '$ 640,115', '$ 1,911,020', '$ 1,980,400'), row('Services', '241,880', '205,310', '701,250', '598,770'), row('Total net sales', '854,220', '845,425', '2,612,270', '2,579,170'), row('Total cost of sales', '498,150', '500,020', '1,520,310', '1,531,900'),
    row('Research and development', '98,420', '84,110', '281,900', '247,330'), row('Operating income', '136,350', '142,455', '443,850', '447,460'), row('Net income', '$ 111,800', '$ 116,855', '$ 363,950', '$ 366,920'), row('Earnings per share:'), row('Basic', '$ 0.75', '$ 0.77', '$ 2.43', '$ 2.40'), row('Diluted', '$ 0.74', '$ 0.76', '$ 2.41', '$ 2.38'))}
<p>Condensed Consolidated Balance Sheets (Unaudited)</p><p>(in thousands)</p>${table(row('', 'June 27, 2026', 'September 27, 2025'), row('Cash and cash equivalents', '$ 402,610', '$ 388,240'), row('Marketable securities', '910,400', '884,300'), row('Inventories', '188,020', '160,770'), row('Total assets', '3,410,900', '3,298,700'), row('Term debt', '745,000', '745,000'))}
<p>Item 2. Management’s Discussion and Analysis</p><p>Sales of the Harbor Watch decreased 9% to $151.2 million, because fewer people replaced an old one. The Company had 5,120 employees as of June 27, 2026.</p></body></html>`);
/** The verdicts on a text, in its order: "ok ok off". */
const how = (text, doc = lantern) => check(text, doc).list.flatMap(x => x.marks.map(m => m.how)).join(' '), first = (text, doc = lantern) => check(text, doc).list[0].marks[0];
const all = (doc, l) => { for (const [text, want] of l) assert.equal(how(text, doc), want, text); };

test('the numbers of a sentence are found with their size and their kind', () => {
  const of = s => numbers(s).map(n => [n.kind, n.v]); assert.deepEqual(of('Sales rose 3.6% to $1.2 billion in 2026, or 97 cents a share.'), [['pct', 3.6], ['money', 1.2e9], ['money', 0.97]]);
  assert.deepEqual(of('Οι πωλήσεις αυξήθηκαν 3,6% στα 1.204,6 εκατ. ευρώ.'), [['pct', 3.6], ['money', 1204.6e6]]); assert.deepEqual(of('It widened 250 basis points on October 31, 2026, says the 10-Q for Q3.'), [['bps', 250]]); assert.deepEqual(of('The 4.5% notes are due in 2031.'), []);
});
test('a number that the report has is the same, one that it has not is different', () => {
  all(lantern, [['Net sales rose 3.6% to $1.2 billion in the quarter, from $1.16 billion a year earlier.', 'ok ok ok'], ['Paper Lantern’s revenue grew 5% to $1.25 billion.', 'off off'], ['**Net sales:** $1.2B (+3.6% YoY)', 'ok ok'], ['Gross margin improved 250 basis points.', 'ok'], ['Net sales were $3,455.6 million for the first nine months.', 'ok'],
    ['SG&A rose to $355.1 million, or 29.5% of sales.', 'ok ok'], ['Sales climbed by $41.4 million.', 'ok'], ['Οι πωλήσεις αυξήθηκαν 3,6% στα 1,2 δισ. δολάρια και τα μετρητά ήταν 300 εκατ.', 'ok ok off']]);
  all(harbor, [['Net income fell 4.3% to $111.8 million, or $0.74 per diluted share.', 'ok ok ok'], ['R&D as a percentage of revenue rose to 11.5% from 9.9%.', 'ok ok'], ['Products made up 72% of revenue and Services 28%.', 'ok ok'], ['It ended the quarter with $1.3 billion in cash and marketable securities and $745 million in term debt.', 'ok ok'], ['Τα έσοδα από υπηρεσίες αυξήθηκαν 17,8%.', 'ok']]);
});
test('a wrong time, a wrong direction and a loss that was none are told as such', () => {
  assert.match(first('Operating income was $74.8 million.').say, /number of the time before.*\$101\.1 million.*\$74\.8 million/); assert.match(first('Net sales in the quarter were $3.46 billion.').say, /another length of time/); assert.match(first('Net sales fell to $1,204.6 million.').say, /direction is not/); assert.match(first('Net income was a loss of $111.8 million.', harbor).say, /no loss/);
  all(lantern, [['Sales fell in the quarter.', 'off'], ['Sales rose in the quarter.', 'ok'], ['Net sales more than doubled.', 'off'], ['Sales were flat.', 'off']]); assert.match(first('Net sales were $1,205.6 million.').say, /\$1,204\.6 million/);
});
test('a part of the business is told apart from the whole', () => {
  all(lantern, [['Lamps sales increased 8% to $421.6 million, while Kitchen sales fell 1%.', 'ok ok ok'], ['Kitchen was the fastest growing part, with sales up 4% to $398.2 million.', 'off ok'], ['Led by Lamps, net sales rose 3.6%.', 'ok'], ['Lamps and Kitchen sales were $421.6 million and $398.2 million, respectively.', 'ok ok'], ['Net sales by product:\n- Lamps: $421.6M (+8.3%)\n- Garden: $90.2M', 'ok ok off'], ['Azure revenue grew 30% to $20 billion.', 'none none']]);
  all(harbor, [['Net sales edged up 1% as services rose 17.8% and products fell 4.3%.', 'ok ok ok'], ['Net sales grew 1%, helped by a 17.8% jump in services.', 'ok ok']]); assert.match(first('Kitchen was the fastest growing part, with sales up 4%.').say, /^Kitchen/);
});
test('an amount that is something else than the line beside it is not called different', () => {
  all(harbor, [['Sales rose despite a $25 million charge.', 'ok none'], ['Net income included a charge of $25 million.', 'none'], ['The company took a $25 million charge, which cut its profit.', 'none'], ['Net sales grew 1%, helped by a 12% jump in online orders.', 'ok none'], ['The board approved a new $500 million share repurchase program.', 'none'], ['It borrowed $300 million in July.', 'none']]);
});
test('what no report can settle is said, and why', () => {
  for (const [text, want] of [['The company expects sales of $5 billion next year.', /expected/], ['Shares fell 4% after the report.', /price of the share/], ['Sales were €1.2 billion.', /euros.*dollars/], ['Sales rose 3.6% sequentially.', /a year before/], ['In 2019 net sales were $900 million.', /2019/]]) { const m = check(text, lantern).list[0].marks.find(x => x.how === 'none'); assert.match(m?.say || '', want, text); }
  const own = check('Adjusted earnings were $0.85 per share, and net sales were $860 million.', harbor).list[0].marks; assert.deepEqual(own.map(m => m.how), ['none', 'off']); assert.match(own[0].say, /own rules.*\$0\.74/);
  assert.equal(how('Operating income of $136.4 million missed the $140 million that analysts had expected.', harbor), 'ok none');
});
test('a sentence of the report can settle it as well, and the number at another line is shown', () => {
  const m = first('Harbor Watch sales dropped 9%.', harbor); assert.equal(m.how, 'ok'); assert.match(m.quote.s, /^Sales of the Harbor Watch/); assert.equal(how('Sales of Harbor Watch rose 9%.', harbor), 'off'); assert.equal(how('The company has 5,120 employees.', harbor), 'ok');
  const other = first('Costs were $498.15 million.', harbor); assert.equal(other.how, 'else'); assert.match(other.say, /Total cost of sales/);
});
test('the example has two wrong numbers, and the result says so in both languages', () => {
  const r = check(EXAMPLE, lantern); assert.deepEqual(r.count, { ok: 7, off: 2, else: 0, none: 1 }); assert.equal(summary(r), 'Of 10 claims in the text, 7 agree with the report, 2 differ and 1 could not be checked.'); assert.match(plainly(r), /Different in the report\n- 4%: Kitchen .*\n- \$176\.4 million: /);
  assert.equal(summary(check('Οι πωλήσεις ήταν 1,2 δισ. δολάρια.', lantern)), 'Από το 1 στοιχείο του κειμένου, 1 συμφωνεί με την έκθεση.'); assert.equal(summary(check('Nothing to see here.', lantern)), 'The text has no number that a report could settle.');
});
test('a sentence with a number is a text to check, a question and a phrase are none', () => {
  for (const s of ['Net sales rose 3.6% to $1.2 billion', 'Τα έσοδα έφτασαν τα 1,3 δισ. δολάρια', 'Lamps 421.6 million, Kitchen 398.2 million, Garden 384.8 million']) assert.ok(isClaim(s), s); for (const s of ['tariff refund', 'How much cash do they have?', 'did sales grow 5%', 'net sales', '$1.2 billion', 'Πόσα μετρητά έχει;', 'loans over $5 million']) assert.ok(!isClaim(s), s);
});
