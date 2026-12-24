import test from 'node:test';
import assert from 'node:assert/strict';
import { school, schoolYear } from '../tsearch/school.js';
import { instant } from '../tsearch/instant.js';
import { weekend } from '../tsearch/lands.js';

const XMAS = '2026-12-24', is = (l, day = XMAS) => { for (const [q, ask, answer] of l) { const v = school(q, day); assert.equal(v?.ask ?? null, ask, q); if (answer) assert.equal(v.answer, answer, q); } };

test('the Greek school year follows Easter and never starts at a weekend', () => {
  const y = schoolYear(2027); assert.equal(y.start, '2026-09-11'); assert.equal(y.end, '2027-06-15');
  for (let e = 2025; e < 2040; e++) { const x = schoolYear(e); assert.ok(!weekend(x.start), x.start); assert.ok(!weekend(x.end), x.end); assert.equal(x.start.slice(0, 4), String(e - 1)); }
});

test('when they open and when they close', () => {
  is([['πότε ανοίγουν τα σχολεία', 'Τα σχολεία ανοίγουν', 'Παρασκευή 8 Ιανουαρίου 2027'], ['πότε κλείνουν τα σχολεία', 'Τα σχολεία κλείνουν', 'Παρασκευή 23 Απριλίου 2027'], ['πότε κλείνουν τα σχολεία για καλοκαίρι', 'Τα σχολεία κλείνουν', 'Τρίτη 15 Ιουνίου 2027'], ['πότε τελειώνουν τα σχολεία', 'Τα σχολεία κλείνουν', 'Τρίτη 15 Ιουνίου 2027']]);
  is([['πότε ανοίγουν τα σχολεία', 'Τα σχολεία ανοίγουν', 'Δευτέρα 13 Σεπτεμβρίου 2027']], '2027-08-20');
  // The upper classes end on another day every year, so no date is made up.
  is([['πότε τελειώνει το γυμνάσιο', 'Τα σχολεία κλείνουν', 'Δεν έχει οριστεί ακόμα']]);
});

test('is there school on a day', () => {
  is([['έχει σχολείο αύριο', 'Σχολείο την Παρασκευή 25 Δεκεμβρίου 2026', 'Όχι, είναι κλειστά']]);
  assert.match(school('έχει σχολείο αύριο', '2027-01-07').answer, /^Ναι/); assert.match(school('έχει σχολείο αύριο', '2027-03-24').answer, /^Όχι/); assert.match(school('έχει σχολείο αύριο', '2027-01-08').answer, /^Όχι/);
});

test('the Panhellenic exams of 2027, whole and by subject', () => {
  is([['ημερομηνίες πανελλαδικών 2027', 'Πανελλαδικές εξετάσεις 2027', 'Παρασκευή 28 Μαΐου 2027'], ['πότε γράφουν μαθηματικά στις πανελλήνιες', 'Πανελλαδικές 2027: Μαθηματικά', 'Δευτέρα 31 Μαΐου 2027'], ['πανελλήνιες αγγλικά', 'Πανελλαδικές 2027: Αγγλικά', 'Δευτέρα 14 Ιουνίου 2027']]);
  assert.ok(school('πανελλήνιες αγγλικά', XMAS).lines.some(l => /10:00/.test(l))); assert.ok(!school('πανελλήνιες αγγλικά', XMAS).lines.some(l => /08:30/.test(l)));
  assert.ok(school('πανελλήνιες αοθ', XMAS)); assert.ok(school('πανελλήνιες έκθεση', XMAS)); assert.equal(school('πανελλήνιες', '2027-08-20'), null); assert.equal(school('πανελλήνιες 2025', XMAS), null);
});

test('nothing for the snow of the day, for another country or for a film', () => {
  is([['κλειστά σχολεία', null], ['σχολείο', null], ['διακοπές χριστουγέννων', null], ['when do schools open in france', null], ['school of rock', null], ['old school', null]]);
  assert.equal(instant('πότε ανοίγουν τα σχολεία', XMAS).kind, 'basic');
});
