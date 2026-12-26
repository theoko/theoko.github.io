// The shapes in which companies write the tables and sentences of their reports, each in a made-up report. Every company, person and number here is invented.
import test from 'node:test'; import assert from 'node:assert/strict';
import { read } from '../filing-search/search.js';
import { rowsOf } from '../filing-search/figures.js';
import { asked, reply } from '../filing-search/ask.js';
import { called, partsOf } from '../filing-search/tags.js';
import { leftToBuy, loansOf, notesOf } from '../filing-search/owed.js';

const tr = (...c) => `<tr>${c.map(x => `<td>${x}</td>`).join('')}</tr>`, table = (...rows) => `<table>${rows.map(r => (typeof r === 'string' ? r : tr(...r))).join('')}</table>`;
const page = (...body) => read(`<html><body><div>FORM 10-Q</div><div>For the quarterly period ended September 30, 2026</div><div>The Lantern Works Co.</div><div>(Exact name of registrant as specified in its charter)</div>${body.join('')}</body></html>`);
const ask = (doc, q) => reply(asked(q, doc.company), doc), lead = (doc, q) => ask(doc, q).lead, rows = doc => rowsOf(doc).rows, times = r => r.cells.map(c => [c.col.months, c.col.end == null ? c.col.year : new Date(c.col.end).toISOString().slice(0, 10)].join(' '));

const DAYS = { q: ['2026-07-01', '2026-09-30'], qa: ['2025-07-01', '2025-09-30'], y: ['2026-01-01', '2026-09-30'], ya: ['2025-01-01', '2025-09-30'], now: ['', '2026-09-30'], was: ['', '2025-12-31'] };
/** A report whose numbers carry the marks of the company: write(n) gives its body, and n(name, number, days, part, unit, scale) one number. */
function marked(write) {
  const contexts = new Map(), n = (name, s, when, part = '', unit = 'USD', scale = 6) => {
    const id = `${when}-${part.replace(/\W/g, '-')}`, [a, b] = DAYS[when]; contexts.set(id, `<xbrli:context id="${id}"><xbrli:entity>${part && `<xbrli:segment>${part.split(' + ').map(p => `<xbrldi:explicitMember dimension="x:${p.split('=')[0]}">x:${p.split('=')[1]}</xbrldi:explicitMember>`).join('')}</xbrli:segment>`}</xbrli:entity><xbrli:period>${a ? `<xbrli:startDate>${a}</xbrli:startDate><xbrli:endDate>${b}</xbrli:endDate>` : `<xbrli:instant>${b}</xbrli:instant>`}</xbrli:period></xbrli:context>`);
    return `<ix:nonFraction name="${name.includes(':') ? name : `us-gaap:${name}`}" contextRef="${id}" unitRef="${unit}" scale="${scale}" decimals="${-scale}" format="ixt:num-dot-decimal">${s}</ix:nonFraction>`;
  }, body = write(n), units = ['iso4217:USD', 'xbrli:shares', 'xbrli:pure', 'x:shop'];
  return page(`<div style="display:none"><ix:header><ix:resources>${[...contexts.values()].join('')}<xbrli:context id="cover"><xbrli:entity></xbrli:entity><xbrli:period><xbrli:startDate>2026-01-01</xbrli:startDate><xbrli:endDate>2026-09-30</xbrli:endDate></xbrli:period></xbrli:context>${units.map(u => `<xbrli:unit id="${u.split(':')[1]}"><xbrli:measure>${u}</xbrli:measure></xbrli:unit>`).join('')}</ix:resources></ix:header></div><ix:nonNumeric name="dei:DocumentType" contextRef="cover">10-Q</ix:nonNumeric>`, body);
}
const QUARTERS = ['', 'Three Months Ended September 30,', 'Nine Months Ended September 30,'], YEARS = ['(in millions)', '2026', '2025', '2026', '2025'];

test('the small number of a footnote belongs neither to the name of a line nor to its number', () => {
  const doc = page('<div>Statements of Income</div>', table(QUARTERS, YEARS, ['Net sales<sup>(1)</sup>', '$120', '$100', '$340', '$300'], ['Glow<sup>®</sup> lamps<span style="font-size:6pt;position:relative;top:-3pt">2</span>', '70', '60', '200', '180'], ['Net income', '12<sup>3</sup>', '10', '30', '28']));
  assert.deepEqual(rows(doc).map(r => r.label), ['Net sales', 'Glow® lamps', 'Net income']); assert.equal(rows(doc)[2].cells[0].v, 12); assert.match(lead(doc, 'did sales grow?'), /^Yes\. Net sales: \$120 million .* 20% more than a year before/);
});

test('what the numbers are in stands in the table, above all tables of the notes, or only in the marks', () => {
  const plain = ['Wages owed', '$14', '$11'], heads = ['', 'September 30, 2026', 'December 31, 2025'], unit = doc => rows(doc)[0].unit;
  assert.equal(unit(page(table(['(Millions, except per share data)', 'September 30, 2026', 'December 31, 2025'], plain))), 'millions'); assert.equal(unit(page('<div>Notes to Consolidated Financial Statements</div><div>(amounts in millions, except share and shop count data)</div><div>Note 4. What It Owes</div>', table(heads, plain))), 'millions');
  assert.equal(unit(page('<div>Notes to Consolidated Financial Statements</div><p>All amounts are in dollars.</p><div>Note 4. What It Owes</div>', table(heads, plain))), '');
  const w = ['Wages owed', '14', '11'], by = scale => marked(n => table(heads, [w[0], n('AccruedSalariesCurrent', w[1], 'now', '', 'USD', scale), n('AccruedSalariesCurrent', w[2], 'was', '', 'USD', scale)])); assert.equal(unit(by(3)), 'thousands'); assert.equal(unit(by(6)), 'millions'); assert.equal(unit(by(0)), '');
});

test('a sign for percent on the first line of a column counts for the lines under it, and not for dollars', () => {
  const l = rows(page(table(['', 'Three Months Ended September 30, 2026', 'Three Months Ended September 30, 2025'], ['Shop sales', '80.2%', '81.0%'], ['Web sales', '19.8', '19.0'], ['Average basket', '$19.8', '$19.0'], ['Baskets a day', '14.1', '13.2']))); assert.deepEqual(l.map(r => r.cells.map(c => c.pct)), [[true, true], [true, true], [false, false], [false, false]]);
});

test('a head says the time of its columns in many ways', () => {
  const of = (...head) => times(rows(page(table(...head, ['Net sales', ...Array.from({ length: head.at(-1).n || 4 }, (_, i) => `${10 + i}`)])))[0]), n = (k, ...l) => Object.assign(l, { n: k });
  assert.deepEqual(of(n(2, '', '12 Weeks Ended November 22, 2026', '12 Weeks Ended November 23, 2025')), ['3 2026-11-22', '3 2025-11-23']); assert.deepEqual(of(n(2, '', 'Sixteen Weeks Ended May 23, 2026', 'Sixteen Weeks Ended May 24, 2025')), ['3 2026-05-23', '3 2025-05-24']);
  assert.deepEqual(of(n(2, '', '36 Weeks Ended May 9, 2026', '36 Weeks Ended May 10, 2025')), ['9 2026-05-09', '9 2025-05-10']); assert.deepEqual(of(n(2, '', 'Three Quarters Ended November 7, 2026', 'Three Quarters Ended November 8, 2025')), ['9 2026-11-07', '9 2025-11-08']); assert.deepEqual(of(n(2, '', 'Two Quarters Ended August 15, 2026', 'Two Quarters Ended August 16, 2025')), ['6 2026-08-15', '6 2025-08-16']);
  assert.deepEqual(of(n(3, 'Year Ended June 30,', '2026', '2025', '2024')), ['12 2026-06-30', '12 2025-06-30', '12 2024-06-30']); assert.deepEqual(of(n(2, 'Nine months ended September 30, (in millions)', '2026', '2025')), ['9 2026-09-30', '9 2025-09-30']);
  assert.deepEqual(of(['Three months ended September 30,', 'Lamps', 'Candles', 'All of it'], n(6, '(in millions)', '2026', '2025', '2026', '2025', '2026', '2025')), ['3 2026-09-30', '3 2025-09-30', '3 2026-09-30', '3 2025-09-30', '3 2026-09-30', '3 2025-09-30']);
});

test('years under two times with a column of changes after each go to the times', () => {
  const r = rows(page(table(['Three Months Ended September 30,', 'Amount change', 'Percent change', 'Nine Months Ended September 30,', 'Amount change', 'Percent change'], ['(in millions)', '2026', '2025', '2026', '2025'], ['Interest on loans', '$87', '$89', '$(2)', '(2)%', '$257', '$262', '$(5)', '(2)%'])))[0];
  assert.deepEqual(r.cells.map((c, i) => [c.v, times(r)[i]]), [[87, '3 2026-09-30'], [89, '3 2025-09-30'], [257, '9 2026-09-30'], [262, '9 2025-09-30']]);
});

test('the marks say what a column is when its head says too little or something else', () => {
  const doc = marked(n => table(['(in millions)', '2026', '2025'], ['Net sales', n('Revenues', '120', 'q'), n('Revenues', '100', 'qa')], ['Wages', n('LaborAndRelatedExpense', '31', 'q'), n('LaborAndRelatedExpense', '29', 'qa')], ['Rent', '4', '3'])); for (const r of rows(doc)) assert.deepEqual(times(r), ['3 2026-09-30', '3 2025-09-30'], r.label);
  const one = marked(n => table(['(in millions)', '2026', '2025'], ['Net sales', n('Revenues', '120', 'q'), n('Revenues', '100', 'qa')], ['Rent', '4', '3'])); assert.deepEqual(times(rows(one)[0]), ['0 2026', '0 2025'], 'one mark is not enough');
  const highlights = marked(n => table(['(in millions)', '3Q26', '3Q25'], ['Net sales', n('Revenues', '120', 'q'), n('Revenues', '100', 'qa')], ['Wages', n('LaborAndRelatedExpense', '31', 'q'), n('LaborAndRelatedExpense', '29', 'qa')])); assert.deepEqual(times(rows(highlights)[0]), ['3 2026-09-30', '3 2025-09-30'], 'a head that the page cannot read');
});

test('columns for parts of a business: the answer takes the one for all of it, and holds a part against the same part', () => {
  const both = page('<div>Statements of Income</div>', table(['', 'Three Months Ended September 30, 2026', 'Three Months Ended September 30, 2025'], ['(in millions)', 'Lamps', 'Candles', 'Total', 'Lamps', 'Candles', 'Total'], ['Net sales', '$70', '$50', '$120', '$60', '$40', '$100'], ['Income tax', '3', '2', '5', '2', '2', '4'], ['Net income', '7', '5', '12', '6', '4', '10'])); assert.match(lead(both, 'did sales grow?'), /\$120 million in the three months ended Sep 30, 2026, 20% more than a year before \(\$100 million\)/);
  const parts = page('<div>Balance Sheet</div>', table(['', 'September 30, 2026'], ['(in millions)', 'Lending arm', 'The rest', 'Consolidated'], ['Total assets', '$90', '$60', '$150'], ['Long-term debt', '40', '11', '51'], ['Total liabilities', '60', '30', '90'], ['Total stockholders’ equity', '30', '30', '60'])); assert.match(lead(parts, 'how much debt do they have?'), /\$51 million on Sep 30, 2026/);
});

test('notes and bonds have their rate and their day in their name', () => {
  const doc = page('<div>Securities registered</div>', table(['1.375% Senior Notes due June 2027', 'NYSE'], ['2.000% Notes due 2031', 'NYSE']), '<p>In May 2026 the Company repaid its 4.10% Senior Notes due 2026. It also has 6.200% Notes due June 1, 2059 and 1.70% to 8.00% Senior Notes due through 2064.</p>'); assert.deepEqual(notesOf(doc).map(x => [x.name, x.rate, x.when]), [['1.375% Senior Notes', 1.375, 'June 2027'], ['2.000% Notes', 2, '2031'], ['6.200% Notes', 6.2, 'June 1, 2059']]);
  assert.equal(lead(doc, 'when is the debt due?'), 'The first of the 3 notes that it names is due in June 2027, the last on June 1, 2059.'); assert.match(ask(doc, 'when is the debt due?').more.join(' '), /A loan without a year in its name is not here/); assert.equal(lead(doc, 'what interest rate do they pay?'), 'It pays between 1.375% and 6.2% a year on the notes that it names.');
  assert.match(lead(doc, 'πότε λήγουν τα δάνεια;'), /3 ομόλογα/); assert.deepEqual(notesOf(page('<p>Sales rose 4.5% and rent is due 2027.</p>')), []);
});

test('a table of loans has a column for the day of each', () => {
  const doc = page('<div>Note 6. Debt</div>', table(['(in millions)', 'Interest rate', 'Maturity', 'September 30, 2026'], ['Term loan', '5.45-5.75%', 'March 2030', '$40'], ['Kiln notes', '3.1%', 'May 2028 to June 2031', '25'], ['Total debt', '', '', '$65'])); assert.deepEqual(loansOf(doc), [{ name: 'Term loan', rate: '5.45-5.75%', when: 'March 2030' }, { name: 'Kiln notes', rate: '3.1%', when: 'May 2028 to June 2031' }]);
  const a = ask(doc, 'when is the debt due?'); assert.equal(a.lead, 'Its loans, and when each of them has to be paid back.'); assert.deepEqual(a.rows.list, [['Term loan', '5.45-5.75%', 'March 2030'], ['Kiln notes', '3.1%', 'May 2028 to June 2031']]); assert.equal(lead(doc, 'what interest rate do they pay?'), 'It pays between 3.1% and 5.75% a year on the loans in its table.');
  assert.deepEqual(loansOf(page(table(['Convertible notes', 'Notes due 2026', 'Notes due 2028'], ['Issuance date', 'May 2021', 'June 2023'], ['Maturity date', 'May 2026', 'June 2028']))), [], 'a table that lies on its side has no loan in each line'); assert.deepEqual(loansOf(page('<div>Marketable Securities</div>', table(['', 'Maturity', 'Fair value'], ['Bonds', 'May 2027', '$4'], ['Bills', 'June 2027', '$5']))), [], 'what it bought is no loan');
});

test('what is left for buying back shares stands in the table of the bought shares', () => {
  const shares = (last, name) => page('<div>Issuer Purchases of Equity Securities</div>', table(['Period', 'Total Number of Shares Purchased', 'Average Price Paid per Share', name], ['July 1 – July 31', '1,000', '$20.10', last[0]], ['August 1 – August 31', '2,000', '$20.40', last[1]], ['September 1 – September 30', '1,500', '$21.00', last[2]], ['Total', '4,500', '$20.53', last[3] || '']));
  const money = shares(['$900', '$860', '$828', '$828'], 'Approximate Dollar Value of Shares that May Yet Be Purchased Under the Program (in millions)'); assert.deepEqual(leftToBuy(money), { v: 828, s: '$828', money: true, unit: 'millions' }); assert.match(lead(money, 'how much is left for buybacks?'), /^\$828 million was left for buying back its shares/);
  const number = shares(['59,000,000', '57,000,000', '56,952,886'], 'Maximum Number of Shares that May Yet Be Purchased Under the Plans'); assert.deepEqual(leftToBuy(number), { v: 56952886, s: '56,952,886', money: false, unit: '' }); assert.match(lead(number, 'how much is left for buybacks?'), /^56,952,886 more shares could be bought back/);
  const said = page('<p>Holders of the remaining $110 million of the 2030 Notes may require the Company to repurchase them for cash.</p><p>The Board authorized a share repurchase program in March 2026, and the full $20 million remained available for repurchases under it.</p>'); assert.match(ask(said, 'how much is left for buybacks?').quotes[0].s, /^The Board authorized/); assert.equal(leftToBuy(said), null);
});

test('how many: a number of things has no sign for money, and only a line or a sentence with such a number answers', () => {
  const doc = page('<div>Results</div>', table(['', 'Three Months Ended September 30, 2026', 'Three Months Ended September 30, 2025'], ['Ending shop count', '2,026', '1,995']), '<p>The Company opened 27 warehouses since July.</p><p>Employees may join the plan after a year.</p><p>Energy storage grew in 2026 for all storage products.</p>', '<div>Spending</div>', table(['(in millions)', 'Three Months Ended September 30, 2026', 'Three Months Ended September 30, 2025'], ['New restaurants and repairs', '1,406', '450'], ['Total', '$1,900', '$800']));
  assert.match(lead(doc, 'how many shops are there?'), /^Ending shop count: 2,026 in the three months ended Sep 30, 2026, and a year before it was 1,995\.$/); assert.match(ask(doc, 'how many warehouses?').quotes[0].s, /27 warehouses/); assert.equal(lead(doc, 'how many employees?'), 'The report gives no number for “employees”. 1 sentence has the word.'); assert.equal(ask(doc, 'how many stores?').found, false, '“storage” is no store'); assert.doesNotMatch(lead(doc, 'how many restaurants?'), /1,406/, 'that is money'); assert.match(lead(doc, 'πόσους υπαλλήλους έχει;'), /δεν δίνει αριθμό/);
  const shops = marked(n => `<p>At September 30, 2026, the Company operated ${n('NumberOfStores', '948', 'now', '', 'shop', 0)} places of its own.</p>`); assert.equal(lead(shops, 'how many stores?'), 'Number of stores: 948 on Sep 30, 2026.'); assert.equal(lead(shops, 'how many shops?'), 'Number of stores: 948 on Sep 30, 2026.', 'the unit of the mark is a shop');
});

test('segments that are places answer for the regions', () => {
  const S = 'StatementBusinessSegmentsAxis', doc = marked(n => `<div>Segments</div>${table(QUARTERS, YEARS, ...[['Net sales', ''], ['Americas', 'AmericasSegmentMember', 60, 50], ['Europe', 'EuropeSegmentMember', 40, 30], ['Greater China', 'GreaterChinaSegmentMember', 20, 20]].map(([label, m, a = 120, b = 100]) => [label, ...[[a, 'q'], [b, 'qa'], [a * 3, 'y'], [b * 3, 'ya']].map(([v, w]) => n('Revenues', `${v}`, w, m && `${S}=${m}`))]))}`); const a = ask(doc, 'sales by region');
  assert.match(a.lead, /^The largest is Americas: \$60 million .* 50% of the whole\.$/); assert.equal(a.more.length, 0, 'no word that it marks no places');
});

test('two ways to cut the same whole: the one with more parts answers', () => {
  const G = 'ProductOrServiceAxis', l = [['Product', 'ProductMember', 40], ['Service and other', 'ServiceOtherMember', 60], ['Lamps', 'LampsMember', 41], ['Candles', 'CandlesMember', 27], ['Wicks', 'WicksMember', 17], ['Repairs', 'RepairsMember', 9], ['Lessons', 'LessonsMember', 6]], doc = marked(n => table(['(in millions)', 'Three Months Ended September 30, 2026', 'Three Months Ended September 30, 2025'], ['Net sales', n('Revenues', '100', 'q'), n('Revenues', '90', 'qa')], ...l.map(([label, m, v]) => [label, n('Revenues', `${v}`, 'q', `${G}=${m}`), n('Revenues', `${v - 1}`, 'qa', `${G}=${m}`)])));
  const parts = partsOf(doc.tags, ['Revenues'], 'product'); assert.deepEqual(parts.map(x => called(doc.tags, x.member)), ['Lamps', 'Candles', 'Wicks', 'Repairs', 'Lessons']); assert.equal(parts.overlap, false); assert.match(lead(doc, 'which product sells the most?'), /^The largest is Lamps: \$41 million/);
});

test('a bank: what it takes in, and the loans that it gave', () => {
  const doc = marked(n => `<div>Balance Sheets</div>${table(['(in millions)', 'September 30, 2026', 'December 31, 2025'], ['Loans (included $71 and $70 at fair value)', '$900', '$800'], ['Total assets', '1,500', '1,400'], ['Deposits', '1,100', '1,000'], ['Long-term debt', '120', '110'], ['Total liabilities', '1,350', '1,260'], ['Total stockholders’ equity', '150', '140'])}<div>Statements of Income</div>${table(['(in millions)', 'Three Months Ended September 30, 2026', 'Three Months Ended September 30, 2025'], ['Net interest income', n('InterestIncomeExpenseNet', '70', 'q'), n('InterestIncomeExpenseNet', '65', 'qa')], ['Fees of customers', n('RevenueFromContractWithCustomerExcludingAssessedTax', '12', 'q'), n('RevenueFromContractWithCustomerExcludingAssessedTax', '11', 'qa')], ['Total noninterest income', n('NoninterestIncome', '20', 'q'), n('NoninterestIncome', '15', 'qa')], ['Income taxes', '7', '6'], ['Net income', '22', '20'])}`);
  assert.match(lead(doc, 'did sales grow?'), /^Yes\. Net interest income and noninterest income: \$90 million .* 12\.5% more than a year before \(\$80 million\)\.$/); assert.match(lead(doc, 'loans?'), /^Loans: \$900 million on Sep 30, 2026, 12\.5% more/); assert.match(lead(doc, 'how much debt do they have?'), /\$120 million/); assert.match(lead(doc, 'how much do they owe in loans?'), /\$120 million/);
});

test('who runs it, when the report is signed by others', () => {
  const end = '<div>SIGNATURES</div><div>Date: October 30, 2026</div><div>/s/ Mara Lind</div><div>Mara Lind</div><div>Executive Vice President and</div><div>Chief Financial Officer</div>', doc = page('<p>Two members of the board of a company that it partly owns resigned in May 2026.</p>', end); assert.deepEqual(doc.signed, [{ name: 'Mara Lind', title: 'Executive Vice President and Chief Financial Officer' }]);
  const a = ask(doc, 'who is the CEO?'); assert.equal(a.lead, 'The report does not name that person. It is signed by Mara Lind, Executive Vice President and Chief Financial Officer.'); assert.equal(a.quotes.length, 0); assert.match(lead(doc, 'who is the CFO?'), /^Mara Lind/); assert.match(ask(page('<p>On August 3, 2026, the Board appointed Ivo Stern as Chief Executive Officer.</p>', end), 'who is the CEO?').quotes[0].s, /Ivo Stern/);
  assert.equal(page('<div>SIGNATURES</div><div>/s/ ILSE K. ROOK</div><div>ILSE K. ROOK</div><div>Ilse K. Rook, Senior Vice President and Controller</div>').signed[0].title, 'Senior Vice President and Controller');
});

test('a report that leaves out “million” in its text says so beside its sentences', () => {
  const text = [305, 289, 330, 980, 420, 75].map((n, i) => `<p>The Company received $${n} in tariff refunds from office number ${i + 1} during the quarter.</p>`).join(''), top = '<div>Notes to Consolidated Financial Statements</div><div>(amounts in millions, except share data)</div>', t = table(['', 'September 30, 2026', 'December 31, 2025'], ['Refunds to come', '$14', '$11']);
  assert.match(ask(page(top, t, text), 'tariff refunds?').more.join(' '), /This report leaves out “million” in its text too: \$\d+ there is \$\d+ million\./); assert.doesNotMatch(ask(page(top, t, text, '<p>It expects $1.2 million more in tariff refunds next year.</p>'), 'tariff refunds?').more.join(' '), /leaves out/);
});

test('names of lines without what stands behind them in brackets, and without capitals all through', () => {
  const doc = page('<div>Statements of Income</div>', table(['(in millions)', 'Three Months Ended September 30, 2026', 'Three Months Ended September 30, 2025'], ['TOTAL NET SALES (Note 3)', '$120', '$100'], ['INCOME TAXES', '4', '3'], ['NET INCOME', '12', '10'])); assert.match(lead(doc, 'did sales grow?'), /^Yes\. Total net sales: /); assert.match(lead(doc, 'is it profitable?'), /^Yes\. Net income: /);
});

test('hardly a change, and trillions', () => {
  const doc = page('<div>Balance Sheets</div>', table(['(in millions)', 'September 30, 2026', 'December 31, 2025'], ['Cash and cash equivalents', '$24,001', '$24,000'], ['Total assets', '2,780,800', '2,500,000'], ['Total liabilities', '2,000,000', '1,900,000'], ['Total stockholders’ equity', '780,800', '600,000'])); assert.match(lead(doc, 'how much cash do they have?'), /almost the same as on Dec 31, 2025/); assert.match(lead(doc, 'total assets?'), /\$2\.78 trillion/); assert.match(lead(doc, 'πόσα μετρητά έχει;'), /σχεδόν όσο και/);
});

test('sales of the same shops: a report without them gets no other sales for it', () => {
  const t = (...more) => page('<div>Statements of Income</div>', table(['(in millions)', 'Three Months Ended September 30, 2026', 'Three Months Ended September 30, 2025'], ['Net sales', '$120', '$100'], ['Sales of used lamps', '8', '6'], ['Income taxes', '4', '3'], ['Net income', '12', '10'], ...more)); assert.equal(ask(t(), 'same store sales?').found, false); assert.match(lead(t(['Identical sales, excluding fuel', '2.4%', '2.1%']), 'same store sales?'), /^Identical sales, excluding fuel: 2\.4%/); assert.match(lead(t(), 'how many shares are there?'), /^Its shares/);
});
