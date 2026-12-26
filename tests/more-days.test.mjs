import test from 'node:test';
import assert from 'node:assert/strict';
import { DIWALI, MORE, NAMES, saint } from '../tsearch/more-days.js';
import { dates } from '../tsearch/calendar.js';
import { dayName } from '../tsearch/tongue.js';
import { instant } from '../tsearch/instant.js';

const NOW = '2026-12-24', d = (q, today = NOW) => dates(q, today)?.date ?? null;
test('days of other countries on their right date, also those that move', () => {
  for (const [q, date] of [['when is boxing day', '2026-12-26'], ['when is mothering sunday', '2027-03-07'], ["when is mother's day in the uk", '2027-03-07'], ["when is father's day uk", '2027-06-20'], ['when is victoria day 2027', '2027-05-24'], ['when is canada day', '2027-07-01'], ['when is bastille day', '2027-07-14'], ['when is remembrance sunday', '2027-11-14'], ["when is indigenous peoples' day", '2027-10-11'], ['when is bonfire night', '2027-11-05'], ['when is burns night', '2027-01-25'], ['when is orthodox christmas', '2027-01-07'], ['when is twelfth night', '2027-01-05'], ['πότε είναι η πρωταπριλιά', '2027-04-01']]) assert.equal(d(q), date, q);
  // A Sunday moves King's Day to the Saturday, and there is a leap day and an American election only in some years.
  assert.equal(d("when is king's day 2027"), '2027-04-27'); assert.equal(d("when is king's day", '2031-01-10'), '2031-04-26'); assert.equal(d('when is leap day'), '2028-02-29'); assert.equal(d('when is election day'), '2028-11-07'); assert.equal(d('when is election day', '2026-10-01'), '2026-11-03');
  // American Mother's Day stays the second Sunday of May.
  assert.equal(d("when is mother's day"), '2027-05-09');
});
test('the days until them, on a day of the week and across the end of the year', () => { assert.equal(dates('how many days until boxing day', NOW).days, 2); assert.equal(d('which day is boxing day 2026'), '2026-12-26'); assert.equal(dates('nye countdown', NOW).days, 7); assert.equal(dates('days until burns night', NOW).days, 32); });
test('the day off for Boxing Day moves when it falls on a weekend', () => { assert.match(dates('when is boxing day', NOW).note, /moves to Monday, December 28/); assert.doesNotMatch(dates('when is boxing day 2028', NOW).note, /moves/); });
test('Diwali only for the years of the list', () => { assert.equal(d('when is diwali'), '2027-10-29'); assert.equal(d('when is diwali 2030'), '2030-10-26'); assert.equal(d('when is diwali 2036'), null); for (const [y, [m, day]] of Object.entries(DIWALI)) assert.ok((m === 10 && day >= 14) || (m === 11 && day <= 15), y); });
test('the feasts of the Greek saints, fixed and moving', () => {
  for (const [q, date] of [['πότε είναι του Αγίου Νικολάου', '2027-12-06'], ['πότε είναι του Αγίου Δημητρίου', '2027-10-26'], ['πότε γιορτάζει ο Άγιος Βασίλης', '2027-01-01'], ['πότε είναι των Τριών Ιεραρχών', '2027-01-30'], ['πότε είναι του Αγίου Γεωργίου', '2027-05-03'], ['πότε είναι του Αη Γιαννιού', '2027-01-07']]) assert.equal(d(q), date, q);
  // Saint George is on Easter Monday when April 23 falls in Lent: Easter 2027 is on May 2. In 2026 it was on April 12.
  assert.equal(d('πότε είναι του Αγίου Γεωργίου', '2026-01-10'), '2026-04-23'); assert.equal(saint('νικολαου'), null); assert.equal(saint('του αγιου ανυπαρκτου'), null);
});
test('every day has a Greek name, once, and a date in a year that has it', () => {
  assert.equal(new Set(MORE.map(r => r[2])).size, MORE.length); for (const [re, f, name] of MORE) { assert.ok(/[α-ωά-ώ]/i.test(NAMES[name]) || /Boxing|Cinco/.test(name), name); assert.equal(dayName(name), NAMES[name], name); const l = [f(2028)].flat(); assert.match(l[0], /^2028-\d\d-\d\d$/, name); assert.ok(re instanceof RegExp); }
});
test('a film, a shop day or a bare name is not a day', () => { for (const q of ['when is prime day', 'when is record store day', 'boxing', 'nicholas', 'king', 'election', 'groundhog', 'three kings']) assert.equal(d(q), null, q); });
test('hours, minutes and seconds to a day, and the day of the week a day falls on', t => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date(NOW + 'T10:00') }); const n = q => instant(q, NOW); assert.equal(n('hours until boxing day').answer, '38 hours'); const on = instant('hours until boxing day', '2026-12-26'); assert.equal(on.date, '2026-12-26'); assert.equal(on.days, 0, 'on the day itself it is today'); for (const q of ['minutes until july 4', 'seconds until new year', 'hours until boxing day']) assert.match(n(q)?.answer ?? '', /^[\d,.]+ (?:minutes|seconds|hours)$/, q); assert.match(n('πόσα λεπτά μέχρι την πρωτοχρονιά')?.answer ?? '', /^[\d.,]+ λεπτά$/); assert.equal(d('which day of the week is christmas 2027'), '2027-12-25');
});
