// The price of fuel in the countries of the European Union: reading the Excel file, the table, the search and the answer. Every price here is made up.
import test from 'node:test'; import assert from 'node:assert/strict'; import zlib from 'node:zlib';
import { column, dayOfSerial, workbook } from '../scripts/lib/sheet.mjs'; import { fuelTable, wrongFuel } from '../scripts/lib/fuel.mjs';
import { answerFuel, compareFuel, fuel, litresIn, rankFuel } from '../tsearch/fuel.js'; import { instant } from '../tsearch/instant.js'; import { CLUBS } from '../tsearch/clubs.js';

/** A zip with these files: what Excel makes, in small. */
function zip(files) {
  const parts = [], list = []; let at = 0;
  for (const [name, text] of Object.entries(files)) { const n = Buffer.from(name), raw = Buffer.from(text), b = zlib.deflateRawSync(raw), h = Buffer.alloc(30), c = Buffer.alloc(46); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(8, 8); h.writeUInt32LE(b.length, 18); h.writeUInt32LE(raw.length, 22); h.writeUInt16LE(n.length, 26); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(8, 10); c.writeUInt32LE(b.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(at, 42); parts.push(h, n, b); list.push(c, n); at += 30 + n.length + b.length; }
  const dir = Buffer.concat(list), end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(Object.keys(files).length, 8); end.writeUInt16LE(Object.keys(files).length, 10); end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(at, 16); return Buffer.concat([...parts, dir, end]);
}
const book = rows => zip({ 'xl/workbook.xml': '<workbook><sheets><sheet name="About" sheetId="1" r:id="rId1"/><sheet name="Prices with taxes" sheetId="2" r:id="rId2"/></sheets></workbook>', 'xl/_rels/workbook.xml.rels': '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Target="worksheets/sheet2.xml"/></Relationships>', 'xl/sharedStrings.xml': '<sst><si><t>Date</t></si><si><r><t>GR_price_</t></r><r><t>with_tax_euro95</t></r></si></sst>', 'xl/worksheets/sheet1.xml': '<worksheet><sheetData/></worksheet>', 'xl/worksheets/sheet2.xml': `<worksheet><sheetData>${rows}</sheetData></worksheet>` });

test('a table of an Excel file', () => {
  assert.deepEqual([column('A1'), column('Z9'), column('AA12'), column('HR1')], [0, 25, 26, 225]); assert.equal(dayOfSerial(45292), '2024-01-01'); assert.equal(dayOfSerial(12), ''); assert.equal(dayOfSerial(NaN), '');
  const w = workbook(book('<row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="s"><v>1</v></c><c r="D1" t="inlineStr"><is><t>a &amp; b</t></is></c></row><row r="2"/><row r="3"><c r="A3" s="2"><v>45292</v></c><c r="B3"/><c r="C3"><v>1801.5</v></c><c r="D3" t="str"><f>A1</f><v>x</v></c></row>')); assert.deepEqual(w.names, ['About', 'Prices with taxes']);
  const [a, b, c] = w.rows('Prices with taxes'); assert.equal(a[0], 'Date'); assert.equal(a[1], undefined); assert.equal(a[2], 'GR_price_with_tax_euro95'); assert.equal(a[3], 'a & b'); assert.deepEqual(b, []); assert.deepEqual([c[0], c[2], c[3]], [45292, 1801.5, 'x']); assert.deepEqual(w.rows('About'), []); assert.throws(() => w.rows('Other')); assert.throws(() => workbook(Buffer.from('<html>an error page</html>'.repeat(3))));
});

const CODES = CLUBS.eu.all, monday = i => new Date(Date.UTC(2023, 0, 2) + i * 7 * 864e5).toISOString().slice(0, 10), WEEKS = 207;
/** Rows as the sheet has them, newest first: Greece 1.70 rising by 0.001 a week, the others cheaper by a cent each. */
function sheet() {
  const places = ['EL', ...CODES.filter(c => c !== 'GR'), 'EU27_2020', 'EUR'], head = ['Date', ...places.flatMap(p => [`${p}_price_with_tax_euro95`, `${p}_price_with_tax_diesel`, `${p}_price_with_tax_heating_oil`, `${p}_price_with_tax_fuel_oil_1`, `${p}_price_with_tax_LPG`, `${p}_exchange_rate`])];
  const rows = Array.from({ length: WEEKS }, (_, i) => [i % 2 ? monday(i) : 45292 + 7 * (i - 52), ...places.flatMap((p, k) => { const v = 1700 + i - 10 * (k % 28); return [v, v - 200, p === 'DE' ? 0 : v - 500, 400, p === 'EL' ? (v - 700).toFixed(1).replace(/^(\d)(\d{3})/, '$1,$2') : null, 1]; })]); return [['Weekly prices'], head, [], ...rows.reverse(), ['A note about the prices']];
}
const table = fuelTable(sheet());
test('the table of the weeks, by country and fuel', () => {
  assert.equal(table.weeks.length, 157); assert.equal(table.weeks.at(-1), monday(WEEKS - 1)); assert.equal(table.since, '2023-01-02'); assert.equal(table.of.GR.e95.at(-1), 1.906); assert.equal(table.of.GR.diesel.at(-1), 1.706); assert.equal(table.of.GR.lpg.at(-1), 1.206); assert.equal(table.of.GR.heating[0], 1.25);
  assert.equal(table.of.DE.heating, undefined, 'a column of zeros is no price'); assert.ok(table.of.EU.e95); assert.equal(table.of.EUR, undefined); assert.equal(table.of.EL, undefined); assert.deepEqual(Object.keys(table.of.FR), ['e95', 'diesel', 'heating']); assert.deepEqual(table.high.GR.e95, [1.906, monday(WEEKS - 1)]); assert.equal(Object.keys(table.of).length, 28);
  assert.throws(() => fuelTable([['Date', 'something else']]));
});
test('a table that cannot be right is not written', () => {
  const day = '2026-12-24', same = JSON.parse(JSON.stringify(table)); assert.equal(wrongFuel(table, day), ''); assert.equal(wrongFuel(table, day, same), ''); assert.match(wrongFuel(table, '2026-10-01'), /last week/); assert.match(wrongFuel(table, '2027-06-01'), /ends on/); assert.match(wrongFuel({ ...table, weeks: table.weeks.slice(0, -1) }, day, same), /before the one/);
  const { GR, ...rest } = table.of; assert.match(wrongFuel({ ...table, of: rest }, day), /Greece/); assert.match(wrongFuel({ ...table, of: { GR, EU: table.of.EU, DE: table.of.DE } }, day), /only 3 places/); assert.match(wrongFuel(fuelTable(sheet(), 60), day), /only 60 weeks/);
});

test('which fuel and which country a search asks for', () => {
  const is = (q, want) => { const v = fuel(q); assert.deepEqual(v && [v.fuel, v.rank || v.codes.join(' '), v.el ? 'el' : 'en'].join(' '), want, q); };
  for (const q of ['τιμή βενζίνης', 'Τιμές βενζίνης σήμερα', 'πόσο έχει η βενζίνη;', 'πόσο κάνει η αμόλυβδη 95', 'τιμή βενζίνης στην Ελλάδα', 'βενζίνη ελλάδα']) is(q, 'e95 GR el');
  is('petrol price greece', 'e95 GR en'); is('gasoline price in Italy', 'e95 IT en'); is('gas price italy', 'e95 IT en'); is('how much is petrol in Spain?', 'e95 ES en'); is('what is the price of diesel in France today?', 'diesel FR en'); is('πόσο κάνει η βενζίνη στην Ιταλία', 'e95 IT el'); is('βενζίνη Κύπρος', 'e95 CY el'); is('τιμή πετρελαίου θέρμανσης', 'heating GR el'); is('πετρέλαιο κίνησης τιμή', 'diesel GR el'); is('heating oil price Germany', 'heating DE en'); is('τιμή υγραερίου κίνησης', 'lpg GR el'); is('lpg price Greece', 'lpg GR en'); is('τιμές καυσίμων', 'all GR el'); is('petrol and diesel price Spain', 'all ES en');
  is('petrol price Italy vs Greece', 'e95 IT GR en'); is('βενζίνη Ελλάδα ή Βουλγαρία', 'e95 GR BG el'); is('cheapest petrol in Europe', 'e95 cheap en'); is('φθηνότερη βενζίνη στην Ευρώπη', 'e95 cheap el'); is('ποια χώρα έχει την πιο ακριβή βενζίνη', 'e95 dear el'); is('which country has the cheapest diesel', 'diesel cheap en'); is('petrol prices Europe', 'e95 dear en'); is('petrol prices today', 'e95 dear en');
  for (const q of ['gas prices', 'natural gas price', 'natural gas price Italy', 'oil price', 'τιμή πετρελαίου', 'βενζίνη', 'diesel', 'petrol', 'vin diesel', 'diesel jeans', 'diesel engine', 'fuel cell', 'petrol station', 'gas station near me', 'petrol price UK', 'fuel cost 500 km', 'φθηνή βενζίνη', 'φυσικό αέριο τιμή', 'βενζινάδικο', 'petrol and diesel']) is(q, null);
  assert.equal(instant('τιμή βενζίνης', '2026-12-24').kind, 'fuel'); assert.equal(instant('φθηνή βενζίνη', '2026-12-24').kind, 'service'); assert.equal(instant('fuel cost 500 km', '2026-12-24').kind, 'handy');
});
test('the answer for one country', () => {
  const en = answerFuel(fuel('petrol price greece'), table), el = answerFuel(fuel('τιμή βενζίνης'), table); assert.equal(en.ask, 'Petrol, unleaded 95, Greece'); assert.equal(en.answer, '€1.906 a litre'); assert.equal(en.when, 'December 14, 2026'); assert.equal(el.answer, '1,906\u00a0€ το λίτρο'); assert.equal(el.ask, 'Απλή αμόλυβδη 95, Ελλάδα'); assert.equal(en.old, false);
  assert.match(en.lines[0], /A week before: €1\.905\. A year before: €1\.854\./); assert.match(en.lines[1], /number 1 of 27\./); assert.match(en.lines[2], /diesel €1\.706, heating oil €1\.406, LPG €1\.206/); assert.match(en.lines[3], /€95\.30/); assert.match(en.lines[4], /not been this dear since the list began in 2023/); assert.match(el.lines[3], /95,30\s€/); assert.equal(en.past.days.length, 157);
  const gone = JSON.parse(JSON.stringify(table)); gone.of.GR.e95.fill(null, -2); const late = answerFuel(fuel('petrol price greece'), gone); assert.equal(late.old, true); assert.equal(late.when, 'November 30, 2026'); assert.match(answerFuel({ fuel: 'e95', codes: ['GR'], el: false }, { ...table, high: { GR: { e95: [2.4, '2022-06-20'] } } }).lines.at(-1), /was €2\.400, on June 20, 2022/); assert.equal(answerFuel({ fuel: 'lpg', codes: ['FR'], el: false }, table), null); assert.doesNotMatch(answerFuel(fuel('τιμή πετρελαίου θέρμανσης'), table).lines.join(' '), /ρεζερβουάρ/);
});
test('the litres of a drive at the price of Greece', () => {
  const q = instant('fuel cost 500 km', '2026-12-24'), el = instant('βενζίνη για 500 χλμ', '2026-12-24'); assert.equal(q.litres, 35); assert.match(q.lines.at(-2), /^At €1\.80 a litre that is €63\.00\.$/); assert.match(el.lines.at(-2), /^Με 1,80\s€ το λίτρο βγαίνει/); assert.match(q.lines.at(-1), /^Write your own numbers/); assert.equal(instant('fuel 500 km 6 l/100km €1.85', '2026-12-24').litres, undefined); assert.equal(instant('fuel cost 500 miles', '2026-12-24').litres, undefined);
  assert.equal(litresIn(35, table, false), 'At the average price of Greece on December 14, 2026 that is €66.71 with petrol at €1.906, or €59.71 with diesel at €1.706.'); assert.match(litresIn(35, table, true), /βγαίνει 66,71\s€ με βενζίνη προς 1,906\s€, ή 59,71\s€ με πετρέλαιο/); assert.equal(litresIn(35, { weeks: [], of: {} }, true), null);
});
test('all countries in order, and two side by side', () => {
  const dear = rankFuel(fuel('petrol prices europe'), table), cheap = rankFuel(fuel('φθηνότερη βενζίνη στην Ευρώπη'), table); assert.equal(dear.list.length, 27); assert.equal(dear.list[0].name, 'Greece'); assert.equal(cheap.list.at(-1).name, 'Ελλάδα'); assert.deepEqual(cheap.list.map(x => x.code), dear.list.map(x => x.code).reverse()); assert.match(cheap.mean, /^\d,\d{3}\s€$/);
  const two = compareFuel(fuel('petrol price greece vs italy'), table), dif = table.of.GR.e95.at(-1) - table.of.IT.e95.at(-1); assert.equal(two.first.name, 'Italy'); assert.equal(two.rows[0].name, 'Greece'); assert.ok(two.line.includes(`€${(dif * 50).toFixed(2)}`)); assert.equal(compareFuel({ fuel: 'heating', codes: ['DE', 'GR'], el: false }, table), null);
});
