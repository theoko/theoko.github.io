// Public holidays: the rules of each country against the lists that it publishes, and the questions that lead to them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LANDS, ahead, dayoff, holidays, mayMoves, weekends } from '../tsearch/dayoff.js';

const T = '2026-12-24', days = (land, y) => holidays(land, y).map(r => r.date.slice(5)).join(' ');
test('the holidays of 2027 and 2028 are the ones that are published', () => {
  // https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/ — Christmas 2027 and New Year 2028 are Saturdays, so the Fridays before them are the days off.
  assert.equal(days('US', 2027), '01-01 01-18 02-15 05-31 06-18 07-05 09-06 10-11 11-11 11-25 12-24 12-31'); assert.equal(days('US', 2028), '01-17 02-21 05-29 06-19 07-04 09-04 10-09 11-10 11-23 12-25');
  // https://www.gov.uk/bank-holidays
  assert.equal(days('GB', 2027), '01-01 03-26 03-29 05-03 05-31 08-30 12-27 12-28'); assert.equal(days('GB', 2028), '01-03 04-14 04-17 05-01 05-29 08-28 12-25 12-26');
  assert.equal(days('SC', 2027), '01-01 01-04 03-26 05-03 05-31 08-02 11-30 12-27 12-28'); assert.equal(days('SC', 2028), '01-03 01-04 04-14 05-01 05-29 08-07 11-30 12-25 12-26');
  assert.equal(days('NI', 2027), '01-01 03-17 03-26 03-29 05-03 05-31 07-12 08-30 12-27 12-28'); assert.equal(days('NI', 2028), '01-03 03-17 04-14 04-17 05-01 05-29 07-12 08-28 12-25 12-26');
  // The list of the European Medicines Agency for 2027, without the days of one city, of offices alone, and Easter Sunday itself.
  assert.equal(days('GR', 2027), '01-01 01-06 03-15 03-25 04-30 05-01 05-03 06-21 08-15 10-28 12-25 12-26'); assert.equal(days('CY', 2027), '01-01 01-06 03-15 03-25 04-01 04-30 05-01 05-03 06-21 08-15 10-01 10-28 12-24 12-25 12-26');
  assert.equal(days('DE', 2027), '01-01 03-26 03-29 05-01 05-06 05-17 10-03 12-25 12-26'); assert.equal(days('FR', 2027), '01-01 03-29 05-01 05-06 05-08 05-17 07-14 08-15 11-01 11-11 12-25');
  assert.equal(days('IT', 2027), '01-01 01-06 03-29 04-25 05-01 06-02 08-15 10-04 11-01 12-08 12-25 12-26'); assert.equal(days('BE', 2027), '01-01 03-29 05-01 05-06 05-17 07-21 08-15 11-01 11-11 12-25');
  assert.equal(days('AT', 2027), '01-01 01-06 03-29 05-01 05-06 05-17 05-27 08-15 10-26 11-01 12-08 12-25 12-26'); assert.equal(days('PT', 2027), '01-01 03-26 04-25 05-01 05-27 06-10 08-15 10-05 11-01 12-01 12-08 12-25');
  // Citizens Information: the first Monday of February, except where the first of February is a Friday, as in 2030.
  assert.equal(days('IE', 2027), '01-01 02-01 03-17 03-29 05-03 06-07 08-02 10-25 12-25 12-26'); assert.ok(days('IE', 2030).includes('02-01')); assert.ok(days('IE', 2028).includes('02-07'));
});
test('a day that stands for a weekend says so, and Christmas on a Sunday leaves Boxing Day its Monday', () => {
  assert.deepEqual(holidays('GB', 2033).slice(-2).map(r => [r.date, r.en, r.of]), [['2033-12-26', 'Boxing Day', undefined], ['2033-12-27', 'Christmas Day', '2033-12-25']]);
  assert.deepEqual(holidays('US', 2027).at(-1), { date: '2027-12-31', en: 'New Year’s Day', el: 'Πρωτοχρονιά', of: '2028-01-01' }); assert.ok(!holidays('GR', 2027).some(r => r.of));
});
test('the long weekends of a year, and those that one day of leave makes', () => {
  const l = weekends('GR', 2027).map(w => [w.from.slice(5), w.to.slice(5), w.days, w.leave?.slice(5) || '']);
  assert.deepEqual(l, [['01-01', '01-03', 3, ''], ['03-13', '03-15', 3, ''], ['03-25', '03-28', 4, '03-26'], ['04-30', '05-03', 4, ''], ['06-19', '06-21', 3, ''], ['10-28', '10-31', 4, '10-29']]);
  // A run over New Year belongs to the year of the holiday in it.
  assert.deepEqual(weekends('GB', 2028)[0], { from: '2028-01-01', to: '2028-01-03', days: 3, rows: [holidays('GB', 2028)[0]] }); assert.equal(weekends('GR', 2029)[0].from, '2028-12-30');
});
test('May Day in Greece can move when it falls in Holy Week or on a Sunday', () => { assert.deepEqual([2021, 2022, 2024, 2026, 2027, 2028].map(mayMoves), [true, true, true, false, true, false]); });
test('the questions, with the country in the words, by language or by the clock', () => {
  const is = (q, want, home = '') => { const r = dayoff(q, T, home), { ask, land, year, date } = r || {}; assert.deepEqual(r && [ask, land, year ?? date ?? ''], want, q); };
  for (const q of ['public holidays in Greece 2027', 'Greek public holidays 2027', 'greece public holidays', 'What are the public holidays in Greece in 2027?', 'national holidays greece next year', 'list of public holidays in Greece', 'how many public holidays does Greece have', 'αργίες 2027', 'επίσημες αργίες 2027', 'ποιες είναι οι αργίες του 2027;', 'αργίες στην Ελλάδα', 'πόσες αργίες έχει η Ελλάδα;', 'πότε είναι οι αργίες του χρόνου']) is(q, ['list', 'GR', 2027]);
  is('bank holidays 2027', ['list', 'GB', 2027]); is('uk bank holidays', ['list', 'GB', 2027]); is('bank holidays in Scotland 2028', ['list', 'SC', 2028]); is('public holidays in Northern Ireland 2027', ['list', 'NI', 2027]); is('public holidays Ireland 2027', ['list', 'IE', 2027]); is('us federal holidays 2027', ['list', 'US', 2027]); is('federal holidays 2027', ['list', 'US', 2027]); is('αργίες Κύπρου 2027', ['list', 'CY', 2027]); is('αργίες 2027', ['list', 'CY', 2027], 'CY'); is('αργίες 2027', ['list', 'GR', 2027], 'DE'); is('public holidays 2027', ['list', 'DE', 2027], 'DE');
  for (const q of ['next public holiday in Greece', 'when is the next public holiday in greece?', 'next holiday in Greece', 'επόμενη αργία', 'πότε είναι η επόμενη αργία;', 'ποια είναι η επόμενη επίσημη αργία', 'πότε έχουμε αργία']) is(q, ['next', 'GR', '']); is('next bank holiday', ['next', 'GB', '']); is('next bank holiday', ['next', 'IE', ''], 'IE');
  is('τριήμερα 2027', ['long', 'GR', 2027]); is('πότε είναι τα τριήμερα του 2027', ['long', 'GR', 2027]); is('long weekends 2027 uk', ['long', 'GB', 2027]); is('επόμενο τριήμερο', ['long', 'GR', 0]); is('next long weekend in the US', ['long', 'US', 0]);
});
test('whether a day is a holiday, by its date, its weekday or its name', () => {
  const is = (q, date, land = 'GR', home = '') => { const r = dayoff(q, T, home); assert.deepEqual(r && [r.ask, r.land, r.date], ['is', land, date], q); }, off = (land, d) => holidays(land, +d.slice(0, 4)).some(r => r.date === d);
  is('is Monday a holiday in Greece', '2026-12-28'); is('is 6 January a public holiday in Greece?', '2027-01-06'); is('is January 6 2027 a holiday in greece', '2027-01-06'); is('is Good Friday a public holiday in Greece', '2027-04-30'); is('is Good Friday a bank holiday in the UK', '2027-03-26', 'GB'); is('is Labour Day a holiday in Greece', '2027-05-01'); is('is labor day a federal holiday', '2027-09-06', 'US'); is('is Christmas Eve a holiday in Greece', '2026-12-24'); is('is it a public holiday today in Greece', T); is('is tomorrow a holiday', '2026-12-25', 'US', 'US'); is('is Independence Day 2028 a holiday in the US', '2028-07-04', 'US');
  is('είναι αργία αύριο', '2026-12-25'); is('είναι αργία η Δευτέρα;', '2026-12-28'); is('η 6η Ιανουαρίου είναι αργία;', '2027-01-06'); is('είναι αργία τα Θεοφάνεια', '2027-01-06'); is('είναι αργία η Καθαρά Δευτέρα', '2027-03-15'); is('του Αγίου Πνεύματος είναι αργία', '2027-06-21'); is('είναι σήμερα αργία', T); is('είναι αργία η Μεγάλη Παρασκευή στην Κύπρο', '2027-04-30', 'CY');
  assert.ok(off('GR', '2026-12-25')); assert.ok(!off('GR', '2026-12-28')); assert.ok(!off('GR', '2026-12-24'));
});
test('other questions stay for the rest of the search', () => {
  for (const q of ['holiday', 'holidays', 'αργία', 'Christmas holidays', 'school holidays 2027', 'stock market holidays 2027', 'holiday homes in Greece', 'holiday inn athens', 'public holidays in Spain 2027', 'public holidays in Greece 1950', 'public holidays in Japan', 'Roman Holiday', 'weekend', 'history of public holidays', 'when is Easter', 'what day is it', 'αύριο', 'καλή αργία', 'days until Christmas', 'bank holiday loan']) assert.equal(dayoff(q, T, 'GR'), null, q);
  assert.equal(dayoff('public holidays 2027', T, ''), null);
});
test('the next holidays run over New Year, and every country has a name in both languages for each day', () => {
  assert.deepEqual(ahead('GR', T, 4).map(r => r.date), ['2026-12-25', '2026-12-26', '2027-01-01', '2027-01-06']);
  for (const land of Object.keys(LANDS)) for (const y of [2026, 2027, 2028, 2035]) for (const r of holidays(land, y)) { assert.ok(r.en && r.el, land + r.date); assert.match(r.date, /^20\d\d-\d\d-\d\d$/); }
});
