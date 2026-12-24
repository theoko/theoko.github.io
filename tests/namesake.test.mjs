// A word that is in the pages but that no page is about. All answers of Wikipedia here are made up.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { askNamed, meanings, meantBy, named, namedIn, nameLike } from '../tsearch/namesake.js';

const page = (title, more = {}) => ({ query: { pages: [{ title, extract: 'Made up ( ; ) text.\nMore.', fullurl: 'https://en.wikipedia.org/wiki/' + title, ...more }] } });
test('what can be the name of a thing', () => {
  for (const q of ['jaguar', 'husband', 'weather conditions', 'κρυολόγημα', 'lord of the rings']) assert.equal(nameLike(q), true, q); for (const q of ['', 'the', 'of', 'ab', '2 percent', 'covid 19', 'what do people eat in winter']) assert.equal(nameLike(q), false, q);
});
test('the first page is the one that was meant when it is another form of its name, or when the word is only a name', () => {
  const texts = ['They ford the river. Plays of Euphorion were lost.', 'It is a gift. The Cold War was no war in the cold.'], by = (q, t, b = 'It is a thing.') => meantBy(q, { t, b }, texts);
  assert.equal(by('hikes', 'Hike'), true); assert.equal(by('ford', 'Ford Motor Company', 'The Ford Motor Company is a company that makes cars.'), true); assert.equal(by('euphorion', 'Euphorion the poet'), true); assert.equal(by('gift', 'Gift tax'), false); assert.equal(by('cold', 'Cold War'), false); assert.equal(by('jaguar', 'Genus'), false);
});
test('Wikipedia is asked for the page of that name in the language of the letters', () => {
  const u = new URL(askNamed(' jaguar ')); assert.equal(u.hostname, 'en.wikipedia.org'); assert.equal(u.searchParams.get('titles'), 'jaguar'); assert.equal(u.searchParams.get('redirects'), '1'); assert.equal(new URL(askNamed('ιαγουάρος')).hostname, 'el.wikipedia.org');
});
test('an answer is a page with a text, a list of meanings, or nothing', () => {
  assert.deepEqual(namedIn(page('Jaguar')), { t: 'Jaguar', b: 'Made up text. More.', url: 'https://en.wikipedia.org/wiki/Jaguar', many: false }); assert.equal(namedIn(page('Mole', { pageprops: { disambiguation: '' } })).many, true);
  for (const x of [null, {}, page('Nothing', { missing: true }), page('Empty', { extract: '' }), page('Elsewhere', { fullurl: 'https://example.org/x' })]) assert.equal(namedIn(x), null);
});
test('of a word with many meanings the pages of that name are told, each with one sentence', async () => {
  const found = [{ t: 'Mole', b: 'Mole may refer to:', url: 'u0' }, { t: 'Mole (animal)', b: 'Moles are small mammals that dig. They eat worms.', url: 'u1' }, { t: 'Mole (disambiguation)', b: 'Many.', url: 'u2' }, { t: 'Molecule', b: 'A molecule is small.', url: 'u3' }, { t: 'Mole (unit)', b: 'The mole is a unit.', url: 'u4' }];
  assert.deepEqual(meanings(found, 'mole'), [{ t: 'Mole (animal)', b: 'Moles are small mammals that dig.', url: 'u1' }, { t: 'Mole (unit)', b: 'The mole is a unit.', url: 'u4' }]); assert.equal(meanings(found, 'mole', 1).length, 1);
  const real = globalThis.fetch; globalThis.fetch = async u => { if (!/titles=/.test(String(u))) throw new TypeError('no network'); return new Response(JSON.stringify(page('Seal', { pageprops: { disambiguation: '' } })), { headers: { 'content-type': 'application/json' } }); }; try { const p = await named('seal'); assert.equal(p.many, true); assert.deepEqual(p.means, [], 'without the second answer the line with the list is left'); } finally { globalThis.fetch = real; }
});
test('the same word is asked once, and a failure is asked again; Greek without accents is searched for', async () => {
  const real = globalThis.fetch; let n = 0, answer = () => page('Jaguar'); globalThis.fetch = async u => { n++; const x = answer(String(u)); if (!x) throw new TypeError('no network'); return new Response(JSON.stringify(x), { headers: { 'content-type': 'application/json' } }); };
  try {
    assert.equal((await named('jaguar')).t, 'Jaguar'); assert.equal((await named('Jaguar ')).t, 'Jaguar'); assert.equal(n, 1); answer = () => null; await assert.rejects(named('husband')); answer = () => page('Husband'); assert.equal((await named('husband')).t, 'Husband');
    answer = u => (/titles=/.test(u) ? page('ιαγουαρος', { missing: true }) : { query: { pages: [{ title: 'Κάτι άλλο', extract: 'Άλλο.', fullurl: 'https://el.wikipedia.org/wiki/a', index: 1 }, { title: 'Ιαγουάρος', extract: 'Μια γάτα.', fullurl: 'https://el.wikipedia.org/wiki/b', index: 2 }] } }); assert.equal((await named('ιαγουαρος')).t, 'Ιαγουάρος');
  } finally { globalThis.fetch = real; }
});
