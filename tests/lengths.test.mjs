import test from 'node:test'; import assert from 'node:assert/strict';
import { lengths, weeksOf } from '../tsearch/lengths.js'; import { instant } from '../tsearch/instant.js';
// The day on which a season begins depends on the clock, so this file has one.
process.env.TZ = 'Europe/Athens';
const T = '2026-12-24', ask = (q, t = T) => lengths(q, t, +new Date(t + 'T10:00')), says = (q, t) => { const a = ask(q, t); return a && (a.answer || `${a.date} ${a.name}`); };
test('lengths: the days of a month, also in a leap year, in English and Greek', () => {
  for (const [q, a] of [['how many days in february 2028', '29 days'], ['how many days are there in February 2100?', '28 days'], ['days in june', '30 days'], ['how many days does august have', '31 days'], ['how many days in february', '28 days, and 29 in a leap year'], ['πόσες μέρες έχει ο Φεβρουάριος;', '28 ημέρες, και 29 σε δίσεκτο έτος'], ['πόσες μέρες έχει ο Απρίλιος του 2027', '30 ημέρες']]) assert.equal(says(q), a, q);
  assert.match(ask('days in february').lines[0], /2028/); assert.match(ask('days in february', '2028-03-01').lines[0], /2032/); assert.match(ask('days in february', '2028-02-01').lines[0], /2028/);
});
test('lengths: the days and weeks of a year', () => {
  for (const [q, a] of [['how many days in 2028', '366 days'], ['how many days in 2027', '365 days'], ['how many days did 1900 have', '365 days'], ['days in a leap year', '366 days'], ['weeks in 2026', '53 numbered weeks'], ['how many weeks in 2027', '52 numbered weeks'], ['πόσες μέρες έχει ο χρόνος', '365 ημέρες, και 366 σε δίσεκτο'], ['πόσες εβδομάδες έχει το 2026', '53 αριθμημένες εβδομάδες']]) assert.equal(says(q), a, q);
  // The last week of a year by ISO 8601 is the one with December 28 in it. Counted here day by day.
  for (let y = 1990; y < 2060; y++) { const d = new Date(Date.UTC(y, 11, 28)), thursday = new Date(+d + (4 - (d.getUTCDay() || 7)) * 864e5); assert.equal(weeksOf(y), Math.ceil(((thursday - Date.UTC(thursday.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7), String(y)); }
});
test('lengths: how far a month is, and months or hours to a day', () => {
  assert.deepEqual(ask('how many weeks until june'), { kind: 'days', date: '2027-06-01', name: 'June begins', days: 159, unit: 'weeks' }); assert.equal(ask('πόσες μέρες μέχρι τον Ιούνιο').date, '2027-06-01'); assert.equal(ask('days until december').date, '2027-12-01', 'the one that is running has begun'); assert.equal(ask('days until june 2020'), null);
  for (const [q, a, t] of [['how many months until june', '5 months and 8 days'], ['how many months until june', '4 months and 1 day', '2027-01-31'], ['months until christmas', '1 day'], ['how many hours until christmas', '14 hours'], ['πόσες ώρες μέχρι τα Χριστούγεννα', '14 ώρες']]) assert.equal(says(q, t), a, q);
});
test('lengths: a season that runs has begun already, and every one has an end', () => {
  assert.deepEqual([says('when does winter start'), says('πότε αρχίζει ο χειμώνας'), says('when is the first day of winter')], ['2026-12-21 This winter began', '2026-12-21 Άρχισε ο χειμώνας', '2026-12-21 This winter began']); assert.equal(ask('when does winter start').days, -3); assert.equal(ask('when does winter start', '2026-11-01'), null, 'the calendar has the one that comes'); assert.equal(ask('when will winter start'), null); assert.equal(says('when did summer start'), '2026-06-21 The last summer began');
  for (const [q, a, t] of [['when does winter end', '2027-03-19'], ['when does winter end', '2027-03-19', '2027-02-01'], ['when does winter end 2027', '2027-03-19'], ['when is the end of summer', '2027-09-22'], ['when does summer end', '2026-09-22', '2026-07-01'], ['πότε τελειώνει το καλοκαίρι', '2027-09-22'], ['when does autumn end', '2027-12-21']]) assert.equal(ask(q, t).date, a, `${q} ${t || ''}`);
});
test('lengths: other questions with the same words are left alone', () => {
  for (const q of ['days in the sun', 'hours to kill', 'months before my wedding', 'how many days in a week', 'when does the war end', 'when is winter', '7 days in may', 'days of thunder', 'winter', 'how many weeks in pregnancy', 'when did world war 2 end']) assert.equal(ask(q), null, q);
  assert.equal(instant('how many weeks in a year', T).kind, 'unit'); assert.equal(instant('when does summer start', T).name, 'The first day of summer'); assert.equal(instant('how many days in february 2028', T).answer, '29 days');
});
