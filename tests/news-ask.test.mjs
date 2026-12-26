// The field of Greece News Sites: names in Greek letters, places, subjects and questions in both languages. The list here is made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { ranked } from '../greece-news-sites/logic.js';
import { close, fits, say, wish } from '../greece-news-sites/ask.js';
import { WHERE } from '../tsearch/press.js';

const M = 24, same = c => c.repeat(M), site = (domain, name, codes, { year = 0, world = 0, from = 's' } = {}) => [domain, name, year, from, codes, world];
const DATA = { updated: '2026-12-24T04:40Z', rules: 3, month: '2026-11', months: Array.from({ length: M }, (_, i) => new Date(Date.UTC(2024, 11 + i, 1)).toISOString().slice(0, 7)), sites: [
  site('protomade.gr', 'Proto Fyllo', same('1'), { world: 1 }), site('imerologio.gr', 'Imerologio', same('1'), { year: 1921, world: 2 }), site('neakritimade.gr', 'Nea Kriti Made', same('2'), { year: 1950 }), site('chanianewsmade.gr', 'chanianewsmade.gr', same('3')), site('sportmade.gr', 'Sport Made', same('2')), site('goalmade.gr', 'Goal Made', '2'.repeat(12) + '3'.repeat(12)),
  site('ierapetramade.gr', 'ierapetramade.gr', '4'.repeat(12) + '3'.repeat(12)), site('syrosmade.gr', 'syrosmade.gr', '0'.repeat(12) + '4'.repeat(12)), site('moneymade.gr', 'Money Made', same('3')), site('prevezamade.gr', 'prevezamade.gr', same('4')),
] };
const ALL = ranked(DATA), look = text => fits(ALL, { text }), names = text => look(text).rows.map(r => r.name), told = text => say(ALL, DATA, look(text))?.lines.join(' ') ?? null;

test('a name in Greek letters, with an article, in the genitive, or as an address', () => {
  for (const s of ['Ημερολόγιο', 'το ημερολόγιο', 'imerologio', 'IMEROLOGIO', 'imerologio.gr', 'https://www.imerologio.gr/x', 'Πρώτο Φύλλο']) assert.deepEqual(names(s), [/ύλλο/.test(s) ? 'Proto Fyllo' : 'Imerologio'], s);
  for (const r of ALL) for (const s of [r.name, r.domain]) assert.ok(look(s).rows.includes(r), s); assert.equal(told('Ημερολόγιο'), null); assert.equal(wish('  ', ALL), null); assert.equal(names('').length, ALL.length);
});
test('a place in both languages, in Greek words with Latin letters, and the region of a place without a site', () => {
  for (const s of ['Χανιά', 'chania', 'hania', 'xania', 'νέα στα Χανιά', 'news in Chania', 'τοπικά νέα Χανίων']) assert.deepEqual(names(s), ['chanianewsmade.gr'], s);
  for (const s of ['Κρήτη', 'Crete', 'kriti news', 'ποια είναι τα πιο δημοφιλή στην Κρήτη;']) assert.deepEqual(names(s), ['Nea Kriti Made', 'chanianewsmade.gr', 'ierapetramade.gr'], s);
  assert.match(told('Χανιά'), /^1 site στα Χανιά\.$/); assert.match(told('Crete'), /^3 sites in Crete\. Nea Kriti Made is opened most\.$/); assert.deepEqual(say(ALL, DATA, look('Χανιά')).wider, [['Κρήτη', 3]]);
  assert.deepEqual(names('Ιωάννινα'), ['prevezamade.gr']); assert.match(told('Ιωάννινα'), /στην Ήπειρο\. Αυτή είναι όλη η περιφέρεια\./); assert.deepEqual(names('νησιά'), ['syrosmade.gr']); assert.deepEqual(names('τοπικά').length, 5); assert.ok(!names('not local').includes('chanianewsmade.gr'));
  for (const [name, , , gr] of WHERE) for (const s of [name, gr]) assert.equal(wish(s, ALL).place, name, s);
});
test('a subject, alone and with a place that has none', () => {
  for (const s of ['sport', 'αθλητικά', 'ποδόσφαιρο', 'top sports sites']) assert.deepEqual(names(s), ['Sport Made', 'Goal Made'], s); assert.deepEqual(names('οικονομικά site'), ['Money Made']);
  const none = say(ALL, DATA, look('αθλητικά Κρήτη')); assert.deepEqual(names('αθλητικά Κρήτη'), []); assert.deepEqual(none.lines, ['Αθλητικά: η λίστα δεν έχει κανένα site στην Κρήτη.']); assert.deepEqual(none.wider, [['Κρήτη', 3], ['Αθλητικά', 2]]);
});
test('two sites or more, with a word between them or none', () => {
  for (const s of ['imerologio or proto fyllo', 'Ημερολόγιο ή Πρώτο Φύλλο;', 'ποιο ανοίγει περισσότερο, το Ημερολόγιο ή το Πρώτο Φύλλο;', 'is Imerologio more popular than Proto Fyllo?', 'imerologio.gr protomade.gr', 'compare imerologio, proto fyllo']) assert.deepEqual(names(s), ['Proto Fyllo', 'Imerologio'], s);
  assert.match(told('imerologio or proto fyllo'), /^Proto Fyllo is opened more in Greece\. In all 24 months/); assert.match(told('Ημερολόγιο ή Πρώτο Φύλλο;'), /^Στην Ελλάδα ανοίγει περισσότερο: Proto Fyllo\./); assert.equal(say(ALL, DATA, look('goal made, sport made and money made')).picks.length, 3);
});
test('what went up or down in a year, and what is new in the report', () => {
  for (const s of ['which sites went up?', 'ποια ανέβηκαν;']) assert.deepEqual(names(s), ['ierapetramade.gr'], s); for (const s of ['what fell', 'ποια έπεσαν;', 'αθλητικά που έπεσαν']) assert.deepEqual(names(s), ['Goal Made'], s); for (const s of ['new sites', 'what is new?', 'ποια είναι καινούρια;']) assert.deepEqual(names(s), ['syrosmade.gr'], s);
  assert.equal(told('ποια ανέβηκαν;'), '1 site είναι σε υψηλότερη ομάδα από ό,τι πέρσι.'); assert.match(told('ποια έπεσαν στην Κρήτη;'), /^Κανένα από τα sites στην Κρήτη/); assert.equal(say(ALL, DATA, look('which sites went up?')).changed, true);
});
test('years, and only those that are known', () => {
  assert.deepEqual(names('oldest newspapers'), ['Imerologio', 'Nea Kriti Made']); assert.deepEqual(names('ιδρύθηκαν πριν το 1930'), ['Imerologio']); assert.deepEqual(names('founded after 1940'), ['Nea Kriti Made']); assert.match(told('παλαιότερες εφημερίδες'), /Imerologio \(1921\), Nea Kriti Made \(1950\).*Wikidata/);
  assert.match(told('when was Imerologio founded?'), /^Imerologio: founded in 1921\./); assert.match(told('πόσο παλιό είναι το Πρώτο Φύλλο;'), /^Proto Fyllo: η χρονιά δεν είναι γνωστή\./);
});
test('how many come first, with those that share the last place', () => {
  assert.deepEqual(names('top 1'), ['Proto Fyllo']); assert.equal(names('τα 2 πρώτα').length, 2); assert.equal(names('top 1000').length, 2); assert.match(told('top 1000'), /^2 sites in the top 1,000 of Greece\./);
  const tied = { ...DATA, sites: [...DATA.sites, site('twinmade.gr', 'Twin Made', same('1'), { world: 1 })] }, all = ranked(tied), f = fits(all, { text: 'top 1' }); assert.equal(f.rows.length, 2); assert.match(say(all, tied, f).lines.join(' '), /the first 1 and 1 more with the same numbers.*Proto Fyllo and Twin Made share the first place/);
});
test('what the list does not have, it says', () => {
  assert.match(told('πόσους επισκέπτες έχει το Ημερολόγιο;'), /στα πρώτα 1\.000 της Ελλάδας.*δεν δίνει αριθμό επισκεπτών/); assert.match(told('who owns Imerologio?'), /^Who owns Imerologio is not known here: Wikidata does not name an owner\./); assert.match(told('most reliable news site'), /does not judge/); assert.match(told('αριστερές εφημερίδες'), /Δεν κρίνει τι γράφει/);
  assert.match(told('τι έγινε σήμερα;'), /δεν μαζεύει τις ειδήσεις/); assert.match(told('how is it counted?'), /^Google publishes once a month/); assert.deepEqual(names('ζωγραφική'), []); assert.equal(told('ζωγραφική'), null);
});
test('a slip of the finger finds the name', () => {
  assert.deepEqual(close(ALL, 'imerolgio').map(r => r.name), ['Imerologio']); assert.deepEqual(close(ALL, 'Ημερολογο').map(r => r.name), ['Imerologio']); assert.deepEqual(close(ALL, 'example.com'), []); assert.deepEqual(close(ALL, 'ab'), []);
});
test('an answer in Greek has no English sentence', () => { for (const s of ['Χανιά', 'αθλητικά', 'ποια ανέβηκαν;', 'Ημερολόγιο ή Πρώτο Φύλλο;', 'παλαιότερες εφημερίδες', 'πόσο δημοφιλές είναι το Ημερολόγιο;', 'νησιά', 'top 3 στην Κρήτη', 'πώς μετράτε;']) assert.doesNotMatch(told(s), /\b(?:the|is|are|of|in)\b/, s); });
