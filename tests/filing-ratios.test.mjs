// Questions whose answer the page works out from two or more lines of a report, and questions in the words of somebody who has never read one. Every company, person and number here is invented.
import test from 'node:test'; import assert from 'node:assert/strict';
import { read } from '../filing-search/search.js';
import { asked, reply } from '../filing-search/ask.js';
import { against, RATIOS } from '../filing-search/ratios.js';

const tr = (l, ...c) => `<tr><td>${l}</td>${c.map(x => `<td>${x}</td>`).join('')}</tr>`, H = (...l) => l.map(x => `<div>${x}</div>`).join(''), P = (...l) => l.map(x => `<p>${x}</p>`).join('');
const quarters = tr('', 'Three Months Ended June 27, 2026', 'Three Months Ended June 28, 2025', 'Nine Months Ended June 27, 2026', 'Nine Months Ended June 28, 2025');
const page = (form, period, name, ...b) => read(`<html><body>${H(`FORM ${form}`, period, name, '(Exact name of registrant as specified in its charter)')}${b.join('')}</body></html>`);
/** Sells tools and earns money. */
const LARK = page('10-Q', 'For the quarterly period ended June 27, 2026', 'Larkspur Tools Inc.', H('Item 1. Financial Statements', 'CONDENSED CONSOLIDATED STATEMENTS OF OPERATIONS', '(In millions, except per share amounts)'),
  `<table>${quarters}${tr('Net sales', '$ 400.0', '$ 360.0', '$ 1,180.0', '$ 1,090.0')}${tr('Cost of sales', '240.0', '210.0', '700.0', '640.0')}${tr('Gross profit', '160.0', '150.0', '480.0', '450.0')}${tr('Selling, general and administrative expenses', '88.0', '80.0', '260.0', '244.0')}${tr('Research and development', '20.0', '18.0', '60.0', '54.0')}${tr('Operating income', '52.0', '52.0', '160.0', '152.0')}${tr('Interest expense', '8.0', '6.5', '22.0', '20.0')}${tr('Net income', '$ 33.0', '$ 34.5', '$ 104.0', '$ 99.0')}${tr('Diluted earnings per share', '$ 0.65', '$ 0.67', '$ 2.04', '$ 1.92')}${tr('Diluted shares', '51.0', '51.5', '51.0', '51.5')}</table>`,
  H('CONDENSED CONSOLIDATED BALANCE SHEETS', '(In millions)'), `<table>${tr('', 'June 27, 2026', 'September 27, 2025')}${tr('Cash and cash equivalents', '$ 120.0', '$ 150.0')}${tr('Accounts receivable, net', '180.0', '160.0')}${tr('Inventories', '260.0', '215.0')}${tr('Total current assets', '590.0', '550.0')}${tr('Total assets', '1,240.0', '1,130.0')}${tr('Current portion of long-term debt', '40.0', '30.0')}${tr('Total current liabilities', '295.0', '270.0')}${tr('Long-term debt', '360.0', '310.0')}${tr('Total liabilities', '740.0', '660.0')}${tr('Total shareholders’ equity', '500.0', '470.0')}</table>`,
  H('CONDENSED CONSOLIDATED STATEMENTS OF CASH FLOWS', '(In millions)'), `<table>${tr('', 'Nine Months Ended June 27, 2026', 'Nine Months Ended June 28, 2025')}${tr('Depreciation and amortization', '$ 45.0', '$ 41.0')}${tr('Stock-based compensation', '15.0', '13.0')}${tr('Net cash provided by operating activities', '95.0', '118.0')}${tr('Purchases of property and equipment', '(50.0)', '(38.0)')}${tr('Dividends paid', '(26.0)', '(24.0)')}</table>`,
  H('Note 3. Acquisition'), P('On February 2, 2026, the Company completed the acquisition of Bramble Saws LLC, a maker of saw blades, for $75.0 million in cash.'), H('Note 6. Derivatives'), P('The Company uses foreign currency forward contracts to reduce the effect of exchange rates on its results.', 'The Company does not enter into derivative contracts for speculation.'), H('Note 8. Pension Plans'), P('Net periodic pension cost was $1.2 million in the quarter.'),
  H('Item 2. Management’s Discussion and Analysis'), P('Net sales increased 11% to $400.0 million, primarily due to higher prices and to the acquisition of Bramble Saws.', 'Net income decreased 4%, driven by higher interest expense.'), H('Critical Accounting Estimates'), P('Our most important estimates are those for the value of inventories and for product warranties.'),
  H('Item 1A. Risk Factors'), P('Tariffs on steel and on tools could raise our costs and lower our sales.', 'We buy most of our steel from suppliers outside of the United States. Tariffs that were announced in 2026 have raised what we pay, and we may not be able to raise our prices by as much. Our customers may also buy fewer tools if prices go up.', 'We depend on a few hardware chains, and the loss of one of them would hurt our sales.', 'Our three largest customers accounted for 46% of net sales. None of them has to buy from us. If one of them buys less, our sales and our results would suffer, and we may not find other buyers for the same goods in time.'),
  H('SIGNATURES'), P('Pursuant to the requirements of the Securities Exchange Act of 1934, the registrant has duly caused this report to be signed on its behalf by the undersigned.', 'Date: July 24, 2026', '/s/ Alma Fernwick', 'Alma Fernwick', 'Chief Financial Officer'));
/** Studies medicines, sells nothing and owes nothing to a bank. */
const ALDER = page('10-K', 'For the fiscal year ended December 31, 2025', 'Alder Therapeutics, Inc.', H('Item 1. Business'), P('We are a clinical-stage company that develops medicines for rare diseases of the lung.'), H('Item 8. Financial Statements', 'BALANCE SHEETS', '(in thousands)'),
  `<table>${tr('', 'December 31, 2025', 'December 31, 2024')}${tr('Cash and cash equivalents', '$ 90,000', '$ 61,000')}${tr('Total current assets', '94,000', '64,000')}${tr('Total assets', '101,000', '72,000')}${tr('Total current liabilities', '14,000', '11,000')}${tr('Total liabilities', '20,000', '18,000')}${tr('Total stockholders’ equity', '81,000', '54,000')}</table>`,
  H('STATEMENTS OF OPERATIONS', '(in thousands, except per share amounts)'), `<table>${tr('', 'Year Ended December 31, 2025', 'Year Ended December 31, 2024')}${tr('Research and development', '$ 41,000', '$ 33,000')}${tr('General and administrative', '13,000', '11,000')}${tr('Total operating expenses', '54,000', '44,000')}${tr('Loss from operations', '(54,000)', '(44,000)')}${tr('Net loss', '$ (52,000)', '$ (43,000)')}${tr('Net loss per share, basic and diluted', '$ (1.30)', '$ (1.35)')}${tr('Weighted average shares, basic and diluted', '40,000', '31,850')}</table>`,
  H('STATEMENTS OF CASH FLOWS', '(in thousands)'), `<table>${tr('', 'Year Ended December 31, 2025', 'Year Ended December 31, 2024')}${tr('Net loss', '$ (52,000)', '$ (43,000)')}${tr('Net cash used in operating activities', '(45,000)', '(37,000)')}</table>`, H('SIGNATURES'), P('Date: March 5, 2026', '/s/ Tobias Wren', 'Tobias Wren', 'Chief Executive Officer'));
const ask = (q, doc = LARK) => { const a = asked(q, doc.company); assert.ok(a, `${q} is no question to the page`); return reply(a, doc); }, lead = (q, doc) => ask(q, doc).lead;

test('a ratio is worked out from its lines, and the answer names them', () => {
  const r = ask('debt to equity?'); assert.equal(r.lead, 'Debt to equity: 0.8 on Jun 27, 2026, and on Sep 27, 2025 it was 0.72.');
  assert.match(r.from, /^Worked out by this page from “Current portion of long-term debt” \$?40\.0 \(before \$?30\.0\), “Long-term debt” \$?360\.0 .*, “Total shareholders’ equity” \$?500\.0 \(before \$?470\.0\), in millions\.$/);
  for (const [q, want] of [['what is working capital?', /^Working capital: \$295 million on Jun 27, 2026, 5\.4% more/], ['quick ratio', /^Quick ratio: 1\.12 on/], ['does it have more cash than debt?', /^No\. Net debt: \$280 million/], ['return on equity?', /^Return on equity: 20\.8% in the nine months/], ['return on assets', /^Return on assets: 8\.4% in the nine months/],
    ['interest coverage?', /^Interest coverage: 6\.5 times in the three months .* it was 8 times\.$/], ['can it pay its interest?', /^Yes\. Interest coverage: 6\.5 times/], ['how fast do their customers pay?', /^Days until its customers pay: 41 days/], ['how long does inventory sit?', /: 99 days in the three months/], ['ebitda?', /^EBITDA: \$205 million in the nine months/]]) assert.match(lead(q), want, q);
});

test('a cost beside the sales or the costs, and an amount for each share', () => {
  assert.equal(lead('research as a share of sales'), 'Research and development as a share of sales: 5% in the three months ended Jun 27, 2026, the same as a year before.');
  assert.match(lead('what percentage of revenue goes to r&d?'), /as a share of sales: 5%/); assert.match(lead('how much of its costs goes to research?', ALDER), /^Research and development as a share of its operating expenses: 75\.9% in the year .*, 0\.9 points more/);
  assert.match(lead('τι ποσοστό των πωλήσεών της πάει σε έρευνα;'), /^Έρευνα και ανάπτυξη, ως ποσοστό των πωλήσεων: 5% /); assert.match(lead('τι ποσοστό των εξόδων της πάει σε έρευνα;', ALDER), /ως ποσοστό των λειτουργικών εξόδων: 75,9%/);
  assert.match(lead('book value per share?'), /^Equity of the shareholders for each share: \$9\.80 on Jun 27, 2026/); assert.match(lead('λογιστική αξία ανά μετοχή;'), /^Ίδια κεφάλαια για κάθε μετοχή: 9,80 δολάρια/);
  // The earnings per share have a line of their own, and a share of the sales is no amount for a share.
  assert.match(lead('earnings per share'), /^Diluted earnings per share: \$0\.65/); assert.equal(against('cash dividends per share', RATIOS), null);
});

test('a ratio that lacks a line gives no number and says which line it is', () => {
  const r = ask('interest coverage?', ALDER); assert.equal(r.found, false); assert.match(r.lead, /It did not find “Interest that it pays” in the tables that it can read\.$/);
  assert.match(lead('research as a share of sales', ALDER), /It did not find “Sales”/); assert.match(lead('τι ποσοστό των πωλήσεων πάει σε έρευνα;', ALDER), /Δεν βρήκε «Πωλήσεις»/);
  const cash = ask('does it have more cash than debt?', ALDER); assert.match(cash.lead, /^The page found no line for loans in the tables of the report\. Cash and cash equivalents: \$90 million/);
});

test('questions of somebody who has never read a report', () => {
  assert.match(lead('is it growing?'), /^Yes\. Net sales: \$400 million/); assert.match(lead('is it growing?', ALDER), /^The page found no line for its sales\. Net loss: \$52 million .* 20\.9% larger/);
  const h = ask('is the company healthy?'); assert.match(h.lead, /^Whether it is healthy the page cannot judge\./); assert.ok(h.rows.list.length > 5); assert.match(lead('είναι υγιής;'), /^Αν είναι υγιής δεν μπορεί να το κρίνει η σελίδα\./);
  const k = ask('what are the risks?'); assert.match(k.lead, /^It names 2 risks under “Risk Factors”/); assert.deepEqual(k.quotes.map(x => x.s.slice(0, 16)), ['Tariffs on steel', 'We depend on a f']);
  assert.match(ask('what did they buy?').quotes[0].s, /Bramble Saws LLC/); assert.match(ask('τι αγόρασε;').quotes[0].s, /Bramble Saws LLC/); assert.match(lead('what does management say?'), /^2 sentences say why its numbers moved/);
  assert.match(lead('is the stock a buy?'), /does not tell you whether to buy or to sell/); assert.match(lead('είναι φτηνή;'), /Δεν λέει αν πρέπει να αγοράσεις ή να πουλήσεις/);
  assert.match(lead('how much did the ceo earn?'), /proxy statement of the company, form DEF 14A/); assert.match(lead('who is the auditor?'), /A quarterly report does not have to be audited/);
  assert.match(lead('when was it filed?'), /^It was signed on July 24, 2026, 27 days after the end of its period\.$/); assert.match(lead('ποιος την υπογράφει;'), /^Alma Fernwick/); assert.match(lead('who signed the report?', ALDER), /^Tobias Wren/);
  assert.match(lead('how much do they spend on marketing?'), /That is inside “Selling, general and administrative expenses”: \$88 million/);
  for (const q of ['summary', 'key numbers', 'summarize the report']) assert.ok(ask(q).rows.list.length > 4, q);
});

test('words of the question that the report writes in another way, or only as the name of a part', () => {
  const d = ask('do they use derivatives?'); assert.match(d.lead, /1 sentence has “derivatives”\. 1 more says “forward contract”\.$/); assert.equal(d.quotes.length, 2);
  assert.match(lead('how much is hedged?'), /^The report does not use the word “hedged”\. 2 sentences say/); assert.match(lead('έχει παράγωγα;'), /Μία πρόταση έχει «derivatives»\. Άλλη μία λέει «forward contract»\.$/);
  assert.match(lead('what are the critical estimates?'), /^A part of the report is called “Critical Accounting Estimates”/); assert.match(lead('do they have pension obligations?'), /^No sentence has “pension” and “obligations” together\. 1 has “pension”\.$/);
  // The name of the company on the first page is no part of the report.
  assert.doesNotMatch(lead('how are the Larkspur tools?'), /A part of the report is called/);
});

test('the name of a line as reports print it is answered too, and a longer phrase stays a phrase', () => {
  for (const [q, want] of [['earnings per share', /^Diluted earnings per share: \$0\.65/], ['long-term debt', /^Debt: \$400 million/], ['cost of goods sold', /^Cost of sales: \$240 million/], ['operating cash flow', /\$95 million/], ['stockholders’ equity', /\$500 million/], ['selling, general and administrative expenses', /\$88 million/]]) { assert.equal(asked(q)?.bare, true, q); assert.match(lead(q), want, q); }
  for (const q of ['long-term debt matures', 'net loss per share of', 'dividend per share of', 'intangible assets', 'research and development of drugs']) assert.equal(asked(q), null, q);
});

test('Greek words that are inside of other words do not lead astray', () => {
  assert.match(lead('έχει ζημιές;'), /^Όχι\. Καθαρά κέρδη/); assert.match(lead('αποζημιώσεις απολύσεων;'), /^Αναδιάρθρωση και απολύσεις/); assert.match(lead('έχει αγωγές;'), /^Αγωγές/);
  assert.match(lead('πόσα πήραν σε μετοχές οι εργαζόμενοι;'), /^Αμοιβές σε μετοχές .* 15 εκατ\. δολάρια/); assert.match(lead('πόσο στοκ έχει;'), /^Αποθέματα .* 260 εκατ\./); assert.match(lead('μεικτό κέρδος;'), /^Μικτά κέρδη/); assert.match(lead('κεφάλαιο κίνησης;'), /^Κεφάλαιο κίνησης: 295 εκατ\. δολάρια/);
  for (const q of ['εκδίδει νέες μετοχές;', 'ebitda;', 'χρέος προς ίδια κεφάλαια;']) { const r = ask(q); assert.doesNotMatch(r.lead, /\.\.$|the page|three months/, q); }
});
