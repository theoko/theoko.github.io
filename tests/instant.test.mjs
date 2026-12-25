import test from 'node:test'; import assert from 'node:assert/strict';
import { calc, show, convert, money, dates, western, instant, sky, fahrenheit } from '../tsearch/instant.js';
const T = '2026-12-22', kind = q => instant(q, T)?.kind;

test('sums, with the percent sign as people use it', () => {
  for (const [q, v] of [['2+2', 4], ['2 + 3 * 4', 14], ['(2+3)(4)', 20], ['-3^2', -9], ['2^3^2', 512], ['15% of 240', 36], ['15% του 240', 36], ['200 + 10%', 220], ['20% off 80', 64], ['1,200 / 4', 300], ['3,5 * 2', 7], ['sqrt(144) + 1', 13], ['5!', 120], ['what is 7 times 8?', 56], ['9/3=', 3]]) assert.ok(Math.abs(calc(q) - v) < 1e-9, `${q} gave ${calc(q)}`);
  assert.equal(show(calc('0.1+0.2')), '0.3'); assert.equal(show(1234567.5), '1,234,567.5'); assert.equal(show(calc('2^100')), '1.267651 × 10^30');
});
test('dates, scores, names and code are not sums', () => {
  for (const q of ['9/11', '24/7', '2024-2025', '555-0100', 'covid 19', 'python 3', '1984', '1/0', 'pi', 'alert(1)', '2 + constructor', 'e', '((((', '']) assert.equal(calc(q), null, q);
});
test('units, in English and Greek', () => {
  for (const [q, v] of [['5 miles in km', 8.04672], ['100 f to c', 37.7778], ['-40 c in f', -40], ['0 c to k', 273.15], ['how many feet in a mile', 5280], ['5 ft 10 in to cm', 177.8], ['10 στρέμματα σε εκτάρια', 1], ['70 κιλά σε λίβρες', 154.324], ['3 weeks in days', 21], ['100 km/h in mph', 62.1371]]) assert.ok(Math.abs(convert(q).value - v) < 1e-3, `${q} gave ${convert(q)?.value}`);
  assert.equal(convert('1 foot in inches').to, '12 inches'); assert.equal(convert('5 kg in km'), null); assert.equal(convert(convert('5 miles in km').back).to, '5 miles');
});
test('pounds are weight or money, whichever the question fits', () => {
  assert.equal(kind('50 pounds in kg'), 'unit'); assert.deepEqual(money('50 pounds in dollars'), { v: 50, from: 'GBP', to: 'USD' }); assert.deepEqual(money('$1,200 in euros'), { v: 1200, from: 'USD', to: 'EUR' }); assert.deepEqual(money('100 δολάρια σε ευρώ'), { v: 100, from: 'USD', to: 'EUR' }); assert.deepEqual(money('eur/usd'), { v: 1, from: 'EUR', to: 'USD' }); assert.equal(money('dollars in dollars'), null);
});
test('dates count from today and roll over to next year', () => {
  assert.equal(dates('days until christmas', T).days, 3); assert.equal(dates('days until christmas', '2026-12-26').days, 364); assert.equal(dates('how many days until may 2', T).date, '2027-05-02'); assert.equal(dates('days since 2026-12-01', T).days, -21); assert.equal(dates('days until 31 february', T), null); assert.equal(dates('πόσες μέρες μέχρι το Πάσχα', T).date, '2027-05-02');
  assert.deepEqual(dates('when is easter 2027', T), { kind: 'easter', year: 2027, orthodox: '2027-05-02', western: '2027-03-28' }); assert.deepEqual([2024, 2025, 2026, 2030].map(western), ['2024-03-31', '2025-04-20', '2026-04-05', '2030-04-21']);
});
test('time, weather and words keep the place as typed', () => {
  assert.deepEqual(instant('what time is it in New York', T), { kind: 'time', place: 'New York' }); assert.deepEqual(instant('τι καιρό κάνει στη Θεσσαλονίκη;'.replace(';', ''), T), { kind: 'weather', place: 'Θεσσαλονίκη' }); assert.deepEqual(instant('weather in São Paulo today', T), { kind: 'weather', place: 'São Paulo' }); assert.equal(instant('London weather', T).loose, true); assert.equal(instant('weather', T).place, '');
  for (const q of ['τι ώρα παίζει ο Ολυμπιακός', 'τι ώρα κλείνουν τα μαγαζιά', 'τι ώρα έρχεται το τρένο']) assert.notEqual(instant(q, T)?.kind, 'time', q); assert.equal(instant('τι ώρα Σίδνεϊ', T).place, 'Σίδνεϊ');
  assert.deepEqual(instant('τι σημαίνει μεράκι', T), { kind: 'word', word: 'μεράκι' }); assert.deepEqual(instant('what does serendipity mean?', T), { kind: 'word', word: 'serendipity' });
});
test('ordinary searches stay searches', () => {
  for (const q of ['machine learning', 'NVDA', 'how are Plato and Aristotle connected', 'world war 2', 'the meaning of life', 'time', 'prime time', 'weather balloon', 'iphone 15', 'catch 22', 'gone in 60 seconds', 'when is the best time to buy a car', 'cities in france', 'days of heaven', 'ρεμπέτικο']) assert.equal(instant(q, T), null, q); assert.equal(instant('when is the best time to visit greece', T).kind, 'voyage');
});
test('weather codes have words, and night has its own sky', () => { assert.equal(sky(0, 0).icon, 'moon'); assert.equal(sky(63).text, 'Rain'); assert.deepEqual(sky(1234), { text: '', icon: '' }); assert.equal(fahrenheit(-40), -40); });
test('instant: a year in words or in the middle of a question about a day', () => {
  const on = q => { const r = instant(q, '2026-12-24'); return r && (r.date || r.orthodox); };
  for (const [q, day] of [['τι μέρα πέφτει φέτος η 25η Μαρτίου', '2026-03-25'], ['τι μέρα πέφτει η 28η Οκτωβρίου του χρόνου;', '2027-10-28'], ['τι μέρα πέφτει το 2027 η 25η Μαρτίου', '2027-03-25'], ['what day does christmas fall on this year?', '2026-12-25'], ['what day does christmas fall on in 2028', '2028-12-25'], ['when is thanksgiving next year', '2027-11-25'], ['πότε πέφτει φέτος το Πάσχα', '2026-04-12'], ['πότε ήταν πέρσι το Πάσχα', '2025-04-20'], ['when is easter next year', '2027-05-02'], ['when is easter', '2027-05-02'], ['πότε είναι φέτος τα Χριστούγεννα', '2026-12-25']]) assert.equal(on(q), day, q);
  for (const q of ['best movies this year', 'who won the chess olympiad in 2022', 'σεισμός το 1999', 'next year', 'φέτος']) assert.equal(instant(q, '2026-12-24'), null, q); assert.equal(instant('2026 στα λατινικά', '2026-12-24').answer, 'MMXXVI');
});
