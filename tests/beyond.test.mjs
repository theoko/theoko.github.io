import test from 'node:test'; import assert from 'node:assert/strict';
import { askFor, langOf, pagesIn, tongueOf } from '../tsearch/beyond.js';
// The pages in this file are made up.
const p = (title, index, extract, more = {}) => ({ title, index, extract, fullurl: `https://en.wikipedia.org/wiki/${title}`, ...more });
test('beyond the index: Wikipedia is asked in the language of the letters', () => {
  assert.equal(langOf('plumber'), 'en'); assert.equal(langOf('Υδραυλικός'), 'el'); const u = new URL(askFor('leaky tap & pipe')); assert.equal(u.host, 'en.wikipedia.org'); assert.equal(u.searchParams.get('gsrsearch'), 'leaky tap & pipe'); assert.equal(u.searchParams.get('origin'), '*');
});
test('beyond the index: pages come in the order of the answer, a list of meanings last, and nothing without an address', () => {
  const l = pagesIn({ query: { pages: [p('Toffee_shop', 3, 'A shop.\nIt sells.'), p('Toffee', 2, 'Toffee ( ; ) is a sweet.'), p('Toffee_(disambiguation)', 1, 'Toffee may refer to:'), p('Elsewhere', 4, 'x', { fullurl: 'https://example.org/x' }), { title: 'Without', index: 5 }] } });
  assert.deepEqual(l.map(x => [x.t, x.b]), [['Toffee', 'Toffee is a sweet.'], ['Toffee_shop', 'A shop. It sells.'], ['Toffee_(disambiguation)', 'Toffee may refer to:']]); assert.deepEqual(pagesIn({ batchcomplete: true }), []); assert.deepEqual(pagesIn(null), []);
});
test('a question is in the language of the words around its names', () => {
  for (const q of ['how is Εικασία του Καραθεοδωρή connected with claude', 'who is Κυριάκος Μητσοτάκης?', 'Καραθεοδωρή and Einstein connection', 'plumber']) assert.equal(tongueOf(q), 'en', q);
  for (const q of ['πώς συνδέεται η Εικασία του Καραθεοδωρή με το Claude', 'τι είναι το machine learning', 'what is love στα ελληνικά', 'στίχοι how deep is your love', 'ταινία who framed roger rabbit', 'Beatles τραγούδια', 'Υδραυλικός']) assert.equal(tongueOf(q), 'el', q);
});
