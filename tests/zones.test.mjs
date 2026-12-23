import test from 'node:test'; import assert from 'node:assert/strict';
import { ahead, byLetters, citiesOf, cityTime, clock, cuts, dayIn, hours, inFull, minutes, moment, otherwise, timesOf, unbent, zones } from '../tsearch/zones.js';
import { instant } from '../tsearch/instant.js';
const NOW = Date.UTC(2026, 11, 23, 22, 50), GR = 'Europe/Athens', NY = 'America/New_York', two = q => { const x = zones(q); return x && [x.kind, x.a, x.b, ...(x.kind === 'shift' ? [x.min] : [])]; };

test('a question about the hours between two places names both, in English and Greek', () => {
  for (const q of ['time difference between Athens and New York', 'what is the time difference between Athens and New York?', 'Athens New York time difference', 'time difference Athens - New York', 'how many hours ahead is Athens of New York', 'how many hours is Athens ahead of New York']) assert.deepEqual(two(q), ['apart', 'Athens', 'New York'], q);
  assert.deepEqual(two('διαφορά ώρας μεταξύ Αθήνας και Νέας Υόρκης'), ['apart', 'Αθήνας', 'Νέας Υόρκης']); assert.deepEqual(two('διαφορά ώρας με τη Νέα Υόρκη'), ['apart', 'Νέα Υόρκη', '']); assert.deepEqual(two('πόσες ώρες διαφορά έχουμε με την Ιαπωνία;'), ['apart', 'Ιαπωνία', '']);
  assert.deepEqual(two('time difference with Tokyo'), ['apart', 'Tokyo', '']); assert.deepEqual(two('time difference between here and Sydney'), ['apart', 'Sydney', '']); assert.equal(zones('time difference between Athens and athens'), null);
  // With nothing between the two names the page tries every cut.
  assert.deepEqual(two('διαφορά ώρας Αθήνα Νέα Υόρκη'), ['apart', 'Αθήνα Νέα Υόρκη', '']); assert.deepEqual(cuts('Αθήνα Νέα Υόρκη'), [['Αθήνα', 'Νέα Υόρκη'], ['Αθήνα Νέα', 'Υόρκη']]); assert.deepEqual(cuts('a b c d e'), []);
});
test('an hour in one place asks for the hour in another, or here', () => {
  for (const [q, a, b, min] of [['5pm Athens in New York', 'Athens', 'New York', 1020], ['what time is 9am EST in Athens', 'EST', 'Athens', 540], ['17:00 Athens time in Tokyo', 'Athens', 'Tokyo', 1020], ['what time is it in New York when it is 5pm in Athens', 'Athens', 'New York', 1020], ['3:30pm GMT', 'GMT', '', 930], ['noon in London', 'London', '', 720], ['14:00 UTC to local time', 'UTC', '', 840],
    ['5 μ.μ. Αθήνα στη Νέα Υόρκη', 'Αθήνα', 'Νέα Υόρκη', 1020], ['17:00 ώρα Ελλάδας στη Νέα Υόρκη', 'Ελλάδας', 'Νέα Υόρκη', 1020], ['8 το βράδυ στην Αθήνα τι ώρα είναι στο Λονδίνο', 'Αθήνα', 'Λονδίνο', 1200], ['τι ώρα είναι στη Νέα Υόρκη όταν στην Αθήνα είναι 5 μμ', 'Αθήνα', 'Νέα Υόρκη', 1020]]) assert.deepEqual(two(q), ['shift', a, b, min], q);
  for (const [t, m] of [['12am', 0], ['12pm', 720], ['12:30 AM', 30], ['midnight', 0], ['9 π.μ.', 540], ['12 το μεσημέρι', 720], ['1 το μεσημέρι', 780], ['17.45', 1065], ['25:00', null], ['5:75pm', null], ['0am', null], ['7', 420]]) assert.equal(minutes(t), m, t);
});
test('scores, films and plans are not questions about the clock', () => {
  for (const q of ['time', 'noon', '5 pm', 'time difference', 'difference between time and space', 'space time difference', '10:30 liturgy', '16:10 aspect ratio', '9.30 to 5.30', 'high noon in the west', 'prime time', 'easter time', 'machine learning vs deep learning', 'how many hours in a week']) assert.equal(zones(q), null, q);
  assert.equal(instant('how many hours in a week', '2026-12-23').kind, 'unit'); assert.equal(instant('days until christmas', '2026-12-23').kind, 'days'); assert.deepEqual(instant('New York time', '2026-12-23'), { kind: 'time', place: 'New York' }); assert.equal(cityTime('ragtime'), ''); assert.equal(cityTime('easter time'), '');
});
test('the hours follow the clocks of both places through the year', () => {
  assert.equal(ahead(GR, NOW), 120); assert.equal(ahead(NY, NOW), -300); assert.equal(ahead(GR, Date.UTC(2027, 6, 1)), 180); assert.equal(ahead('Asia/Kolkata', NOW), 330); assert.equal(dayIn(GR, NOW), '2026-12-24'); assert.equal(dayIn(NY, NOW), '2026-12-23');
  // Between the second Sunday and the last Sunday of March only America has moved its clocks, and again for a week in autumn.
  assert.deepEqual(otherwise(GR, NY, NOW), [{ from: '2027-03-14', to: '2027-03-27', min: 360 }, { from: '2027-10-31', to: '2027-11-06', min: 360 }]); assert.deepEqual(otherwise(GR, 'Europe/London', NOW), []); assert.deepEqual(otherwise(GR, 'Asia/Tokyo', Date.UTC(2027, 5, 1)).map(x => [x.from, x.to, x.min]), [['2027-10-31', '2028-03-25', -420]]);
  const t = moment('2026-12-24', 1020, GR); assert.equal(new Date(t).toISOString(), '2026-12-24T15:00:00.000Z'); assert.equal(new Date(moment('2027-07-01', 0, NY)).toISOString(), '2027-07-01T04:00:00.000Z'); assert.equal(dayIn('Asia/Tokyo', moment('2026-12-23', 1380, 'Europe/London')), '2026-12-24');
  assert.deepEqual([420, -330, 60, 45, 0].map(hours), ['7 hours', '5 hours and 30 minutes', '1 hour', '45 minutes', 'No difference']); assert.deepEqual([0, 59, 720, 1020].map(clock), ['12:00 AM', '12:59 AM', '12:00 PM', '5:00 PM']);
});
test('letters, short names and large countries lead to a clock', () => {
  assert.deepEqual(byLetters('EST'), { name: 'New York', timezone: NY, said: 'EST' }); assert.equal(byLetters('eastern time').timezone, NY); assert.equal(byLetters('gmt').timezone, 'UTC'); assert.equal(byLetters('Estonia'), null); assert.equal(inFull('USA'), 'United States'); assert.equal(inFull('Usak'), 'Usak');
  assert.deepEqual(citiesOf('XX'), []); assert.deepEqual(citiesOf('US')[0], { name: 'New York', timezone: NY }); assert.deepEqual(timesOf(citiesOf('AU'), NOW).map(x => x.names.join()), ['Perth', 'Darwin', 'Brisbane', 'Adelaide', 'Sydney']); assert.deepEqual(timesOf(citiesOf('AU'), Date.UTC(2027, 6, 1)).map(x => x.names.join()), ['Perth', 'Adelaide,Darwin', 'Sydney,Brisbane']);
  for (const c of 'US CA AU BR RU MX ID ES PT CL EC NZ MN CD FR DE UA CY CN AR KZ UZ MY VN PS PG PF GL'.split(' ')) for (const x of citiesOf(c)) assert.ok(Number.isFinite(ahead(x.timezone, NOW)) && !/_/.test(x.name), x.timezone);
  assert.deepEqual(unbent('Νέας Υόρκης'), ['Νέα Υόρκη']); assert.deepEqual(unbent('Λονδίνου'), ['Λονδίνο', 'Λονδίνος']); assert.deepEqual(unbent('Paris'), []); assert.deepEqual(unbent('Αθήνα'), []);
});
