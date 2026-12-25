import test from 'node:test';
import assert from 'node:assert/strict';
import { apart, names, pick, santa, shuffled, teams } from '../tsearch/pick.js';
import { instant } from '../tsearch/instant.js';

const of = q => { const p = pick(q); return p && `${p.ask} ${p.n} ${p.names.join('|')}`; };
test('one of a list, or some of it, keeps the names as they were typed', () => {
  for (const [q, x] of [['pick a random name from Anna, Nikos, Maria', 'one 1 Anna|Nikos|Maria'], ['Pick one: pizza, sushi and burger', 'one 1 pizza|sushi|burger'], ['choose for me: tea or coffee', 'one 1 tea|coffee'], ['randomly choose between pizza and sushi', 'one 1 pizza|sushi'], ['pick 2 winners from a, b, c, d', 'one 2 a|b|c|d'], ['pick a random name from anna nikos maria', 'one 1 anna|nikos|maria'], ['who pays: Anna, Nikos', 'one 1 Anna|Nikos'], ['διάλεξε ένα όνομα από Άννα, Νίκος, Μαρία', 'one 1 Άννα|Νίκος|Μαρία'], ['κλήρωσε 2 νικητές από Άννα, Νίκος, Μαρία', 'one 2 Άννα|Νίκος|Μαρία'], ['Κλήρωση: Άννα, Νίκος, Μαρία', 'one 1 Άννα|Νίκος|Μαρία'], ['ποιος πληρώνει: Άννα, Νίκος', 'one 1 Άννα|Νίκος']]) assert.equal(of(q), x, q);
});
test('teams by number and by size, of names or of so many people', () => {
  for (const [q, x] of [['split Anna, Nikos, Maria, Eleni into 2 teams', 'teams 2 Anna|Nikos|Maria|Eleni'], ['make three teams from a, b, c, d', 'teams 3 a|b|c|d'], ['teams of 3 from a, b, c, d, e, f, g', 'teams 2 a|b|c|d|e|f|g'], ['split 4 people into 2 teams', 'teams 2 1|2|3|4'], ['χώρισε τους Άννα, Νίκο, Μαρία σε δύο ομάδες', 'teams 2 Άννα|Νίκο|Μαρία'], ['χώρισε 4 άτομα σε 2 ομάδες', 'teams 2 1|2|3|4']]) assert.equal(of(q), x, q);
});
test('an order and secret santa, and a field for the names when none are given', () => {
  for (const [q, x] of [['shuffle a, b, c', 'order 1 a|b|c'], ['τυχαία σειρά Άννα, Νίκος', 'order 1 Άννα|Νίκος'], ['Secret Santa Anna, Nikos, Maria', 'santa 1 Anna|Nikos|Maria'], ['μυστικός Άη Βασίλης Άννα, Νίκος, Μαρία', 'santa 1 Άννα|Νίκος|Μαρία'], ['secret santa generator', 'santa 1 '], ['μυστικός άγιος βασίλης', 'santa 1 '], ['random name picker', 'one 1 '], ['κλήρωση ονομάτων', 'one 1 '], ['random team generator', 'teams 2 '], ['τυχαίες ομάδες', 'teams 2 ']]) assert.equal(of(q), x, q);
});
test('other questions with the same words are left alone', () => {
  for (const q of ['who pays for food and drinks', 'who goes first in chess', 'secret santa gift ideas', 'κλήρωση τζόκερ', 'κλήρωση champions league', 'choose a password', 'pick a card', 'pick a name from the bible', 'pick a name from the greek mythology', 'divide 12 into 3 groups', 'random forest', 'random name generator', 'draw a cat', 'shuffle dance', 'how to choose a wine', 'pick 5 winners from a, b', 'split a, b into 9 teams', 'secret santa a, b', '']) assert.equal(pick(q), null, q);
});
test('a list by commas, by lines and by "and"; the same name twice gets a number', () => {
  assert.deepEqual(names('Anna, Nikos;Maria and Eleni'), ['Anna', 'Nikos', 'Maria', 'Eleni']); assert.deepEqual(names('Άννα\n- Νίκος και Μαρία\n\nΕλένη,'), ['Άννα', 'Νίκος και Μαρία', 'Ελένη']); assert.deepEqual(names('Mary Ann, , Bob.'), ['Mary Ann', 'Bob']); assert.deepEqual(apart(['Anna', 'anna', 'Bob', 'ANNA']), ['Anna', 'anna 2', 'Bob', 'ANNA 3']); assert.equal(names(Array(500).fill('x').join(',')).length, 200);
});
test('the draw keeps everybody once and is fair', () => {
  const l = ['a', 'b', 'c', 'd', 'e', 'f', 'g']; assert.deepEqual([...shuffled(l)].sort(), l); const t = teams(l, 3); assert.deepEqual(t.map(x => x.length), [3, 2, 2]); assert.deepEqual(t.flat().sort(), l);
  // Every order of three and every one of the nine secret draws of four comes up about as often as the others.
  const count = (n, f) => { const m = new Map(); for (let i = 0; i < n; i++) { const k = f(); m.set(k, (m.get(k) || 0) + 1); } return [...m.values()]; };
  const six = count(12000, () => shuffled(['a', 'b', 'c']).join('')), nine = count(18000, () => santa(['a', 'b', 'c', 'd']).map(x => x[1]).join('')); assert.equal(six.length, 6); assert.equal(nine.length, 9); for (const n of [...six, ...nine]) assert.ok(Math.abs(n - 2000) < 300, String(n));
  for (let i = 0; i < 300; i++) { const s = santa(l); assert.ok(s.every(([a, b]) => a !== b)); assert.deepEqual(s.map(x => x[1]).sort(), l); } assert.equal(santa(['a', 'b']), null);
});
test('the search page has the card for it', () => { assert.equal(instant('secret santa', '2026-12-24').kind, 'pick'); assert.equal(instant('pick a random number between 1 and 10', '2026-12-24').kind, 'chance'); });
