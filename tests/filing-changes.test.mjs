// Filing search: what changed in the text between two quarters. The filings are made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { before, changeTable, changes, differ, shape } from '../filing-search/changes.js'; import { read } from '../filing-search/search.js'; import { BEFORE, SAMPLE } from '../filing-search/sample.js';

const texts = l => l.map(x => x.s), doc = (...p) => read(`<html><body><div>Item 1A. Risk Factors</div>${p.map(x => `<p>${x}</p>`).join('')}</body></html>`);
test('the two made-up reports: what is new, gone, reworded and what kept its words', () => {
  const c = changes(read(BEFORE), read(SAMPLE)); assert.deepEqual([c.fresh.length, c.gone.length, c.reworded.length, c.numbers.length, c.same], [7, 3, 2, 3, 1]);
  assert.match(c.gone[0].s, /^The Company has not recognized any benefit/); const margin = c.numbers.find(x => /^Gross margin rose to 38\.4%/.test(x.s)); assert.match(margin.was, /^Gross margin rose to 36\.2% in the second quarter/); assert.equal(margin.head, 'Item 2. Management’s Discussion and Analysis of Financial Condition and Results of Operations › Gross Profit');
  assert.match(c.numbers[0].s, /covenants of its credit agreement as of October 31/); assert.match(c.numbers[0].was, /as of July 31/); assert.match(c.numbers[1].s, /repurchased 0\.2 million/); assert.match(c.numbers[1].was, /repurchased 0\.4 million/); assert.ok(c.fresh.some(x => /impairment of \$6\.4 million/.test(x.s) && x.head === 'Note 8. Impairment and Closed Stores')); assert.ok(c.gone.some(x => /not a party to any/.test(x.s)));
  assert.ok(c.reworded.some(x => /filed claims/.test(x.s) && /began to prepare claims/.test(x.was))); const t = changeTable(c); assert.equal(t.length, 16); assert.ok(t.every(r => r.length === 4)); assert.equal(t.find(r => r[0] === 'gone')[2], '');
});
test('a report against itself has no change, and the other way round new and gone change places', () => {
  const a = read(BEFORE), b = read(SAMPLE), c = changes(b, b), x = changes(a, b), y = changes(b, a); assert.deepEqual([c.fresh, c.gone, c.reworded, c.numbers], [[], [], [], []]); assert.equal(c.same, x.same + x.fresh.length + x.reworded.length + x.numbers.length); assert.deepEqual(texts(x.fresh).sort(), texts(y.gone).sort()); assert.deepEqual(texts(x.gone), texts(y.fresh)); assert.equal(x.reworded.length, y.reworded.length);
});
test('numbers, dates and the names of quarters are no rewording', () => {
  assert.equal(shape('Net sales rose $5.1 million, or 3.2%, in the thirteen weeks ended October 31, 2026.'), shape('Net sales rose $12 million, or (4)%, in the three months ended July 31, 2026.')); assert.notEqual(shape('Net sales rose in the first quarter.'), shape('Net sales fell in the second quarter.')); assert.equal(shape('In May 2026 we may close stores.'), shape('In August 2025 we may close stores.')); assert.match(shape('We may close stores in March.'), /we may close stores/);
  const c = changes(doc('We operated 1,912 stores in 44 states as of October 31, 2026.'), doc('We operated 1,930 stores in 45 states as of January 30, 2027.')); assert.deepEqual([c.numbers.length, c.fresh.length, c.gone.length], [1, 0, 0]);
});
test('rows of tables and very short sentences are left out, and a sentence that stands twice counts once', () => {
  const s = 'The Company believes that its cash is enough for the next twelve months.', c = changes(doc('Not much here.'), doc(s, s, 'Too short to compare.', '<table><tr><td>Net sales of the whole company in the quarter</td><td>$</td><td>5.1</td></tr></table>')); assert.deepEqual(texts(c.fresh), [s]); assert.equal(c.fresh[0].head, 'Item 1A. Risk Factors'); assert.deepEqual(c.gone, []);
});
test('each older sentence is used for one newer one, the closest', () => {
  const was = 'Our suppliers may raise the prices of the goods that we buy from them abroad.', near = 'Our suppliers may raise the prices of the goods that we buy from them at home.', far = 'Our suppliers may raise the prices of many goods that we buy from them and ship here.', c = changes(doc(was), doc(far, near)); assert.deepEqual(c.reworded.map(x => x.s), [near]); assert.deepEqual(texts(c.fresh), [far]);
});
test('the difference of two sentences gives both back', () => {
  for (const [a, b] of [['We expect a refund this year.', 'We do not expect a refund next year.'], ['a b c', 'a b c'], ['one', 'two three']]) { const d = differ(a, b), side = k => d.filter(x => x[1] !== k).map(x => x[0]).join(' '); assert.equal(side('new'), a); assert.equal(side('gone'), b); } assert.deepEqual(differ('We expect it.', 'We do not expect it.'), [['We', ''], ['do not', 'new'], ['expect it.', '']]);
});
test('which report comes before: the same company, the last one that ended earlier', () => {
  const f = (name, period) => ({ name, period }), now = f('Paper Lantern Stores, Inc.', 'October 31, 2026'), l = [f('PAPER LANTERN STORES INC', 'May 2, 2026'), f('Paper Lantern Stores, Inc', 'August 1, 2026'), now, f('Paper Lantern Stores, Inc.', 'January 30, 2027'), f('Tea Lamp Corp.', 'August 1, 2026'), f('Paper Lantern Stores, Inc.', '')];
  assert.equal(before(l, now), l[1]); assert.equal(before(l, l[0]), null); assert.equal(before(l, l[4]), null); assert.equal(before(l, l[5]), null);
});
test('two long reports are compared in a moment', () => {
  const w = 'cash store supplier refund duty price lease loan tax wage index buyer season brand coat lamp paper glass truck port'.split(' '); let x = 7; const pick = () => w[(x = x * 16807 % 2147483647) % w.length], make = n => Array.from({ length: n }, (_, i) => `The ${pick()} of the ${pick()} may change the ${pick()} and the ${pick()} of our ${pick()} number${i} in this market and that ${pick()} too.`);
  const l = make(4000), a = doc(...l), b = doc(...l.slice(0, 3600), ...make(400)), t = performance.now(), c = changes(a, b); assert.equal(c.same, 3600); assert.ok(performance.now() - t < 4000, 'less than four seconds');
});
