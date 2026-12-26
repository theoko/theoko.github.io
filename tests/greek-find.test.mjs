// The search box of Greek Events: one search for all the ways in which calendars write a church, a feast or a kind of event. The events are made up.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { finder, plain } from '../greek-events/find.js';
const EVENTS = ['Greek Dance Practice Saint Demetrios Church of Sampletown', 'Χοροεσπερίδα Κοινότητα Παραδείγματος', 'Θεία Λειτουργία Ἅγιος Δημήτριος', 'Divine Liturgy St. Nicholas', 'Vasilopita Sunday Holy Trinity', 'Pita Fest Annunciation Church', 'GOYA Participation in the Metropolis Games', 'Movie Night Dormition Church', 'Stone Lecture Hellenic Museum', 'New Year Party Sample Hall, Astoria'];
const found = q => EVENTS.map((e, i) => [e, i]).filter(([e]) => finder(q)(e)).map(x => x[1]);

test('a saint is found in both alphabets, in any case and however the church writes the name', () => {
  for (const q of ['Saint Demetrios', 'St Dimitrios', 'agios dimitrios', 'Άγιος Δημήτριος', 'Αγίου Δημητρίου', 'ΑΓΙΟΣ ΔΗΜΗΤΡΙΟΣ', 'demet']) assert.deepEqual(found(q), [0, 2], q);
  assert.deepEqual(found('Άγιος Νικόλαος'), [3]); assert.deepEqual(found('Αγία Τριάδα'), [4]); assert.deepEqual(found('Ευαγγελισμός'), [5]); assert.deepEqual(found('κοίμηση'), [7]);
});
test('kinds of events are found in the other language too', () => {
  assert.deepEqual(found('χορός'), [0, 1]); assert.deepEqual(found('dance'), [0, 1]); assert.deepEqual(found('λειτουργία'), [2, 3]); assert.deepEqual(found('βασιλόπιτα'), [4]); assert.deepEqual(found('festival'), [5]); assert.deepEqual(found('ταινία'), [7]); assert.deepEqual(found('διάλεξη μουσείο'), [8]);
});
test('a word finds its own letters as before, all words have to fit, and a word that means something else stays out', () => {
  assert.deepEqual(found('party'), [9]); assert.deepEqual(found('Αστόρια'), [9]); assert.deepEqual(found('metropol'), [6]); assert.deepEqual(found('demetrios movie'), []); assert.deepEqual(found('stone'), [8]); assert.equal(found('').length, EVENTS.length); assert.equal(found(' . ').length, EVENTS.length); assert.deepEqual(found('st'), [0, 2, 3, 5, 8, 9]); assert.equal(plain('Ἅγιος'), 'αγιοσ');
});
test('a short word stands at the beginning of a word, and a plural finds the singular', () => {
  const has = (q, t) => finder(q)(t); assert.ok(!has('lent', 'Valentine Dance')); assert.ok(has('lent', 'Lenten Retreat')); assert.ok(has('dances', 'Winter Dance')); assert.ok(has('luncheons', 'Senior Luncheon')); assert.ok(has('βαλεντίνου', 'Valentines Dance')); assert.ok(has('κατηχητικό', 'Sunday School'));
});
