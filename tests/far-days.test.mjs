// More ways to ask how far a day is, when the fast begins and ends, and which year it was or will be.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { instant } from '../tsearch/instant.js';

const T = '2026-12-24', of = q => instant(q, T);
test('how far a day is, asked in other words', () => {
  for (const [q, date, unit] of [['σε πόσες μέρες είναι Χριστούγεννα;', '2026-12-25'], ['σε πόσο καιρό έχουμε Πάσχα', '2027-05-02'], ['πόσες μέρες θέλουμε για το Πάσχα', '2027-05-02'], ['σε πόσες εβδομάδες είναι Πάσχα', '2027-05-02', 'weeks'], ['how far away is Christmas', '2026-12-25'], ['how many days away is Christmas?', '2026-12-25'], ['how many weeks is Christmas away', '2026-12-25', 'weeks'], ['in how many days is new year', '2027-01-01']]) { const a = of(q); assert.equal(a?.kind, 'days', q); assert.equal(a.date, date, q); assert.equal(a.unit, unit, q); }
  for (const q of ['how far is Athens', 'how far away is Athens', 'how many days is Ramadan', 'σε πόσες μέρες είναι έτοιμο το γλυκό']) assert.notEqual(of(q)?.kind, 'days', q); assert.equal(of('how far is the moon').kind, 'planet');
});
test('the fast begins on one day and ends on another', () => {
  for (const q of ['when does Ramadan start', 'πότε αρχίζει το Ραμαζάνι', 'when is ramadan']) assert.equal(of(q).date, '2027-02-08', q); for (const q of ['when does Ramadan end', 'when will ramadan be over', 'πότε τελειώνει το ραμαζάνι']) assert.equal(of(q).date, '2027-03-09', q); assert.equal(of('when does ramadan end 2028').date.slice(0, 4), '2028');
});
test('which year it was or will be', () => {
  for (const [q, y] of [['what year was it 25 years ago', '2001'], ['what year was 25 years ago', '2001'], ['what year will it be in 10 years', '2036'], ['which year is 10 years from now', '2036'], ['ποια χρονιά ήταν πριν 25 χρόνια', '2001'], ['τι έτος θα είναι σε 10 χρόνια', '2036']]) { const a = of(q); assert.equal(a?.kind, 'handy', q); assert.equal(a.answer, y, q); }
  for (const q of ['what year was 3000 years ago', 'what year was the battle of marathon', 'what year is 10 years']) assert.notEqual(of(q)?.kind, 'handy', q); assert.equal(of('25 years ago').date, '2001-12-24', 'the day, when the year is not asked');
});
