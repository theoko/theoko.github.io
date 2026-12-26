// Filing search: reading a saved report, the filter, and what the filter loses. The filings are made up.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { LIMITS, amounts, limits, marked, near, next, periods, phrases, read, search, sentences, table } from '../filing-search/search.js'; import { SAMPLE } from '../filing-search/sample.js'; import { counted, facts, reason, sheet } from '../filing-search/view.js';

const opts = (o = {}) => ({ phrases: ['tariff refund'], max: 400, need: 'dollars', ...o }), texts = l => l.map(x => x.s);
test('the made-up example: the sentence that matters most is the one that the limit loses', () => {
  const d = read(SAMPLE), l = search(d, opts()); assert.equal(d.company, 'Paper Lantern Stores, Inc. (made-up)'); assert.equal(d.period, 'October 31, 2026'); assert.equal(l.length, 8);
  assert.deepEqual(l.filter(x => !x.why).map(x => x.amounts), [['$41.2'], ['$11.6 million']]); const long = l.filter(x => x.why === 'long'); assert.equal(long.length, 1); assert.deepEqual(long[0].amounts, ['$52.8 million', '$47.1 million', '$3.9 million', '$1.8 million']); assert.deepEqual(long[0].periods, ['thirty-nine weeks ended October 31, 2026']); assert.equal(next(l), long[0]);
  assert.deepEqual(limits(l).map(x => [x.max, x.kept]), LIMITS.map(m => [m, !m || m > long[0].length ? 3 : 2])); assert.equal(search(d, opts({ max: 0 })).filter(x => !x.why).length, 3); assert.equal(search(d, opts({ max: long[0].length })).filter(x => !x.why).length, 2, 'the limit itself is too long'); assert.equal(search(d, opts({ max: long[0].length + 1 })).filter(x => !x.why).length, 3);
  assert.deepEqual(texts(near(d, ['tariff refund'])).map(s => s.slice(0, 18)), ['Refunds of tariffs']); assert.match(fs.readFileSync(new URL('../filing-search/sample.js', import.meta.url), 'utf8'), /made-up/); assert.match(fs.readFileSync(new URL('../filing-search/app.js', import.meta.url), 'utf8'), /This filing is made up/);
});
test('a web page: rows stay rows, a table for layout is text, and what the browser hides is left out', () => {
  const d = read('<html><head><title>tariff refund $1</title><style>p{color:red}</style></head><body><ix:header><ix:hidden>tariff refund $9</ix:hidden></ix:header><!-- tariff refund $8 --><script>"tariff refund $7"</script><p>(in thousands)</p><table><tr><td>Tariff refund</td><td>$</td><td><span>1,250</span></td><td>&#160;</td><td>(</td><td>30</td><td>)</td><td>12</td><td>%</td></tr></table><table><tr><td>&#8226;</td><td>A tariff&nbsp;refund of $5&#46;5 million was booked.</td></tr></table><div>One <b>tariff</b>\nrefund&mdash;$2 million&lt;b&gt;</div></body></html>');
  assert.deepEqual(d.blocks.map(b => [b.s, b.row, b.unit]), [['(in thousands)', false, ''], ['Tariff refund | $1,250 | (30) | 12%', true, 'thousands'], ['• A tariff refund of $5.5 million was booked.', false, ''], ['One tariff refund—$2 million<b>', false, '']]);
  const l = search(d, opts()); assert.equal(l.length, 3); assert.equal(l[0].unit, 'thousands'); assert.ok(l.every(x => !x.why));
  const deep = read('<table><tr><td><table><tr><td>Cash</td><td>$</td><td>7</td></tr></table></td><td>and more</td></tr><tr><td>Open cell<td>5</table><p>After it.</p>'); assert.ok(deep.blocks.some(b => b.s === 'Cash | $7' && b.row)); assert.equal(deep.blocks.at(-1).s, 'After it.');
});
test('plain text: wrapped lines are one paragraph, and columns are a row', () => {
  const d = read('Item 2. Results\n\nThe tariff refund came to\n$4.5 million in the\nsecond quarter.\n\nTariff refund       $  12.5      $  3.1\n\nNothing else\nhappened.\n'); assert.deepEqual(d.blocks.map(b => [b.s, b.row, b.head]), [['The tariff refund came to $4.5 million in the second quarter.', false, 'Item 2. Results'], ['Tariff refund | $12.5 | $3.1', true, 'Item 2. Results'], ['Nothing else happened.', false, 'Item 2. Results']]);
  assert.equal(read('One tariff refund of $5 on a line.\nAnother line about a tariff refund of $6.').blocks.length, 2); assert.deepEqual(read('').blocks, []); assert.deepEqual(read('   \n \n').blocks, []);
});
test('a period in a name or in a number ends no sentence', () => {
  assert.deepEqual(sentences('Sample Corp. Holdings paid $1.5 million to U.S. Customs. It got it back (see Note 3. Duties) in No. 4 of its claims. Done.'), ['Sample Corp. Holdings paid $1.5 million to U.S. Customs.', 'It got it back (see Note 3. Duties) in No. 4 of its claims.', 'Done.']);
});
test('the filter of the first version finds nothing more than this one', () => {
  const old = (text, phrase, max) => { const t = text.replace(/[\u200b\n ]+/g, ' '), hits = t.split('. ').filter(s => s.includes(phrase)); return hits.filter(s => s.includes('$') && s.length < max); };
  const text = 'Intro. We booked a tariff refund of $5 million. The tariff refund talk had no number. ' + `We booked a second tariff refund of $9 million ${'and so on '.repeat(32)}.`; for (const max of [300, 400]) { const now = search(read(text), opts({ max })).filter(x => !x.why).map(x => x.s.replace(/\.$/, '').trim()); for (const s of old(text, 'tariff refund', max)) assert.ok(now.includes(s.replace(/\.$/, '').trim()), `${max}: ${s.slice(0, 40)}`); assert.equal(now.length, max === 300 ? 1 : 2); }
});
test('amounts, periods and phrases', () => {
  assert.deepEqual(amounts('It rose 210 basis points to 38.4%, or $1,250.5 million (2025: $(30) million) and 5 percent.'), ['210 basis points', '38.4%', '$1,250.5 million', '$(30) million', '5 percent']); assert.deepEqual(amounts('It rose 210 bps or $3.', 'dollars'), ['$3']); assert.deepEqual(amounts('In 2026 there were 14 stores.'), []);
  assert.deepEqual(periods('In the Thirteen weeks ended October 31, 2026 and the first quarter of fiscal 2025, and year-to-date.'), ['thirteen weeks ended October 31, 2026', 'first quarter of fiscal 2025', 'year-to-date']); assert.deepEqual(periods('For three months and nine months ended May 2, 2026.'), ['three months', 'nine months ended May 2, 2026']);
  assert.deepEqual(phrases(' Tariff refund, duty  refund;tariff refund , x'), ['tariff refund', 'duty refund']); assert.deepEqual(phrases(''), []); assert.deepEqual(search(read(SAMPLE), opts({ phrases: [] })), []); assert.deepEqual(near(read(SAMPLE), ['tariff']), []);
  const d = read('A Tariff-Refund of $5 came. The cost (net) was $3. The cost (net) was $3.'); assert.equal(search(d, opts()).length, 1, 'a hyphen and capitals do not matter'); const c = search(d, opts({ phrases: ['cost (net)'] })); assert.equal(c.length, 1); assert.equal(c[0].times, 2); assert.equal(search(d, opts({ phrases: ['.*'] })).length, 0);
});
test('what is needed: money, any amount or nothing', () => {
  const d = read('The tariff refund added 40 basis points. The tariff refund was $4 million. The tariff refund is late.'), kept = need => search(d, opts({ need })).filter(x => !x.why).length; assert.deepEqual(['dollars', 'any', ''].map(kept), [1, 2, 3]);
});
test('a page number in a table of contents is no amount, a number in a table with a unit is one', () => {
  const row = '<table><tr><td>Note 3</td><td>Tariff Refunds</td><td>9</td></tr></table>', sum = '<p>(in millions)</p><table><tr><td>Tariff refunds</td><td>41</td><td>—</td></tr></table>'; assert.deepEqual(search(read('<p>Contents</p>' + row + sum), opts()).map(x => [x.s, x.why, x.unit]), [['Note 3 | Tariff Refunds | 9', 'bare', ''], ['Tariff refunds | 41 | —', '', 'millions']]);
});
test('an amount in the sentence after the mention is pointed out', () => {
  const l = search(read('We expect a tariff refund. It may reach $3 million. A second tariff refund is unlikely. We opened 14 stores.'), opts()); assert.deepEqual(l.map(x => [x.why, x.then]), [['bare', 'It may reach $3 million.'], ['bare', '']]); assert.equal(search(read('A tariff refund came. Margins rose 40 basis points.'), opts({ need: 'any' }))[0].then, 'Margins rose 40 basis points.');
});
test('marking keeps every letter, and a spreadsheet gets every sentence', () => {
  for (const s of ['The tariff refund was $4 million, or 3%.', 'No match here.', '$5', '']) assert.equal(marked(s, ['tariff refund']).map(x => x[0]).join(''), s); assert.deepEqual(marked('A tariff refund of $4 million', ['tariff refund']), [['A ', ''], ['tariff refund', 'phrase'], [' of ', ''], ['$4 million', 'amount']]);
  const d = read(SAMPLE), t = table([{ name: d.company, period: d.period, hits: search(d, opts()) }]); assert.equal(t.length, 9); assert.ok(t.every(r => r.length === t[0].length)); assert.deepEqual(t.slice(1).map(r => r[2]), ['yes', 'yes', 'no', 'no', 'no', 'no', 'no', 'no']);
});
test('a report of five megabytes is read in a moment', () => {
  const p = '<div><span>The Company sells goods in 1,900 stores. It opened 40 of them in the quarter.</span></div><table><tr><td>Sales</td><td>$</td><td>5.1</td></tr></table>', t = performance.now(), d = read(`<html><body>${p.repeat(33000)}<p>The tariff refund was $4 million.</p></body></html>`); assert.equal(search(d, opts()).length, 1); assert.ok(performance.now() - t < 6000, `${Math.round(performance.now() - t)} ms`);
});
test('the count is one sentence, whatever the filter kept', () => {
  const d = read(SAMPLE), say = (o, l = ['tariff refund']) => counted(search(d, opts({ phrases: l, ...o })), l); assert.equal(say(), '8 sentences name “tariff refund”: 2 kept, 5 without an amount of money, 1 too long.'); assert.equal(say({ need: 'any', max: 0 }), '8 sentences name “tariff refund”: 4 kept, 4 without an amount.'); assert.equal(say({ need: '', max: 0 }), '8 sentences name “tariff refund”: 8 kept.');
  assert.equal(say({}, ['inventories']), '2 sentences name “inventories”: 1 kept, 1 too long.'); assert.equal(say({}, ['transit']), '1 sentence names “transit”: 1 kept.'); assert.equal(say({}, ['import duties']), '1 sentence names “import duties”: 0 kept, 1 without an amount.'); assert.equal(say({}, ['zebra']), '“zebra” is nowhere in this filing.');
  assert.match(say({}, ['tariff refund', 'transit']), /^9 sentences name “tariff refund” or “transit”: 3 kept/); assert.match(say({}, ['transit', 'gross margin', 'claims']), /^4 sentences name one of your phrases: /); assert.equal(say({}, ['zebra', 'okapi']), 'None of your phrases is in this filing.');
});
test('the report from top to bottom: every sentence stands once, the kept ones apart from the print, and of the tables only the rows with the phrase', () => {
  const d = read(SAMPLE), hits = search(d, opts()), l = sheet(d, hits, near(d, ['tariff refund'])), said = l.flatMap(p => (p.kept ? [p.kept.s] : (p.print || []).map(x => x.s || x))); const names = new Set([...hits, ...near(d, ['tariff refund'])].map(x => x.s)), tables = new Set(d.tables.map(t => t.head)), rows = d.blocks.filter(b => b.row); assert.deepEqual(said.filter(x => !x.startsWith('(Unaudited')), d.blocks.flatMap(b => (b.row ? [b.s].filter(x => names.has(x)) : tables.has(b.head) ? [] : sentences(b.s))));
  assert.equal(l.reduce((n, p) => n + (p.more || 0), 0), rows.filter(b => !names.has(b.s)).length, 'the other rows are counted');
  assert.deepEqual(l.filter(p => p.kept).map(p => p.kept.amounts), [['$41.2'], ['$11.6 million']]); assert.deepEqual(l.flatMap(p => p.print || []).filter(x => x.s).map(reason), ['no amount', 'too long, 430 characters', 'same words, another order', 'no amount of money', 'no amount', 'no amount', 'no amount']);
  assert.deepEqual(l.filter(p => p.head).map(p => p.head).slice(0, 6), ['FORM 10-Q', d.company, 'Item 1. Financial Statements › Condensed Consolidated Balance Sheets', 'Note 2. Net Sales by Goods and by Region', 'Note 7. Import Duties', 'Note 8. Impairment and Closed Stores']); assert.equal(sheet(d, search(d, opts({ max: 0 }))).filter(p => p.kept).length, 3); const m = read('We sell lamps. The tariff refund was $5. We open on Sundays.'); assert.deepEqual(sheet(m, search(m, opts())).map(p => p.kept?.s || p.print), [['We sell lamps.'], 'The tariff refund was $5.', ['We open on Sundays.']], 'what follows a kept sentence stands under it');
});
test('what stands beside a sentence', () => {
  const [row, , long] = search(read(SAMPLE), opts()); assert.deepEqual(facts(row), ['table row, in millions', '36 characters']); assert.deepEqual(facts(long), ['thirty-nine weeks ended October 31, 2026', '4 amounts', '430 characters']); const [odd] = search(read('<table><tr><td>Tariff refund</td><td>$</td><td>9</td></tr></table>'), opts()); assert.deepEqual(facts(odd), ['table row, its unit was not found', '18 characters']);
  const [twice] = search(read('The tariff refund was $5. The tariff refund was $5.'), opts()); assert.equal(facts(twice).at(-1), 'stands there 2 times'); assert.equal(reason(twice), ''); assert.equal(reason(search(read('We expect a tariff refund. It may reach $3 million.'), opts())[0]), 'no amount, but the next sentence has one');
});
