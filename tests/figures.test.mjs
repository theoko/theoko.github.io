import test from 'node:test'; import assert from 'node:assert/strict';
import { amount, fold, number } from '../tsearch/figures.js'; import { sum, calc } from '../tsearch/sums.js'; import { convert } from '../tsearch/units.js'; import { dates } from '../tsearch/calendar.js'; import { fixed, instant, money } from '../tsearch/instant.js';
const T = '2026-12-23', text = q => sum(q)?.text ?? null, to = q => convert(q)?.to ?? null, far = (q, t = T) => dates(q, t)?.days ?? null, on = q => dates(q, T)?.date ?? null;

test('points and commas: the Greek way in Greek words, the English way in English ones, and money has no third decimal', () => {
  const greek = { greek: true }; assert.deepEqual([number('1,234'), number('1.234'), number('1,234', greek), number('1.234', greek), number('1.234', { money: true })], ['1234', '1.234', '1.234', '1234', '1234']);
  assert.deepEqual([number('1.234,5'), number('1,234.5'), number('1.000.000'), number('0,125'), number('1,000', greek), number('1.2.3'), number('1,23,456')], ['1234.5', '1234.5', '1000000', '0.125', '1000', null, null]);
  assert.equal(amount('1 1/2 cups').v, 1.5); assert.equal(amount('½ cup').v, 0.5); assert.equal(amount('12 000 m').v, 12000); assert.equal(amount(fold('δυόμισι κιλά')).v, 2.5); assert.equal(amount('1.5 million usd').v, 1500000); assert.equal(amount('mile'), null);
});
test('whole numbers and fractions are exact to the last digit', () => {
  assert.equal(text('2^40'), '1,099,511,627,776'); assert.equal(text('1234567*7654321'), '9,449,772,114,007'); assert.equal(text('2^64'), '18,446,744,073,709,551,616'); assert.equal(text('20!'), '2,432,902,008,176,640,000'); assert.equal(text('1234567890123.25 + 1'), '1,234,567,890,124.25');
  assert.deepEqual([sum('2^100').text, sum('2^100').more], ['1.267651 × 10^30', '1,267,650,600,228,229,401,496,703,205,376']); assert.deepEqual([sum('1/3 + 1/3').text, sum('1/3 + 1/3').more], ['0.6666666667', '2/3']); assert.equal(text('10^400'), '1 × 10^400'); assert.equal(text('9^9^9'), null); assert.equal(text('5 mod 0'), null);
});
test('sums as people type them', () => {
  for (const [q, v] of [['log2(8)', '3'], ['log 1000', '3'], ['10 mod 3', '1'], ['10 % 3', '1'], ['√16 + 9', '13'], ['5² + 12²', '169'], ['2(3+4)^2', '98'], ['3π / π', '3'], ['round(-2.5)', '-3'], ['cube root of 27', '3'], ['2 to the power of 10', '1,024'], ['1½ * 2', '3'], ['2 1/2 + 3 1/4', '5.75'], ['1.5 million * 3', '4,500,000'], ['2k x 3', '6,000'], ['1200/12', '100'], ['three plus four', '7'], ['3 επί 4', '12'], ['1.000 συν 1', '1,001'], ['12 διά 4;', '3'], ['5 στο τετράγωνο', '25'], ['ρίζα 81', '9'], ['το μισό του 90', '45'], ['$50 + 20%', '$60'], ['$100 / $50', '2'], ['$100/8', '$12.50']]) assert.equal(text(q), v, q);
  for (const q of ['2026/12', '10-11-2026', '2.5-3.5', '50% 80', 'pi pi', '12 x 15 cm', 'nine to five', 'b2b + 1', '2 + 2 = 4', 'tan(90°)', 'sqrt(-1)']) assert.equal(calc(q), null, q);
});
test('per cents are added, taken off and asked for', () => {
  for (const [q, v] of [['10% + 5%', '15%'], ['200 + 10% - 5%', '209'], ['(10% + 5%) * 200', '30'], ['80 - 20% off', '64'], ['20% έκπτωση στα 80', '64'], ['100 + 24% ΦΠΑ', '124'], ['what percent of 80 is 20', '25%'], ['20 is what percent of 80', '25%'], ['percentage of 20 out of 80', '25%'], ['what percent is 20 of 80', '25%'], ['τι ποσοστό είναι το 20 του 80', '25%'], ['τι ποσοστό του 80 είναι το 20', '25%'], ['percent change from 80 to 100', '+25%'], ['ποσοστιαία μεταβολή από 100 σε 80', '-20%'], ['24 τοις εκατό του 100', '24']]) assert.equal(text(q), v, q);
});
test('angles: degrees with their sign, and a remark when they come without one', () => {
  assert.equal(text('sin(30°)'), '0.5'); assert.equal(text('cos(90 degrees)'), '0'); assert.equal(text('sin(pi)'), '0'); assert.equal(sum('sin(30°)').note, ''); assert.match(sum('sin 90').note, /radians/); assert.equal(sum('sin(pi/2)').note, '');
});
test('units: Greek amounts, fractions, two units at once, and the other way round', () => {
  for (const [q, v] of [['1.500 μέτρα σε χιλιόμετρα', '1,5 χιλιόμετρα'], ['1.234,5 μέτρα σε χιλιόμετρα', '1,2345 χιλιόμετρα'], ['1/2 inch in mm', '12.7 millimeters'], ['half a mile in km', '0.804672 kilometers'], ['11 stone 5 in kg', '72.1212 kilograms'], ['2 hours 30 minutes in minutes', '150 minutes'], ["6'2 in cm", '187.96 centimeters'], ['180cm to feet and inches', '5 ft 10.9 in'], ['km to miles', '0.621371 miles'], ['days in a week', '7 days'], ['πόσα λεπτά έχει η ώρα', '60 λεπτά'], ['πόσα χρόνια έχει ο αιώνας', '100 έτη'], ['how many years in a decade', '10 years'], ['150 years in centuries', '1.5 centuries'], ['πόσα δευτερόλεπτα έχει η μέρα;', '86.400 δευτερόλεπτα'], ['1 mg in t', '1 × 10^-9 tonnes'], ['1,234,567 m in km', '1,234.567 kilometers'], ['8 oz in ml', '236.588 milliliters'], ['100 Mbps in MB/s', '12.5 MB/s'], ['100 Mb in MB', '12.5 megabytes'], ['8 l/100km in mpg', '29.4018 miles per US gallon'], ['1 κυβικό μέτρο σε λίτρα', '1.000 λίτρα'], ['37 βαθμοί σε φαρενάιτ', '98,6°F'], ['5 μίλια πόσα χιλιόμετρα είναι;', '8,04672 χιλιόμετρα']]) assert.equal(to(q), v, q);
  for (const q of ['-500 c in f', '5 kg in km', '10 in 5', 'day to day', 'turn to stone', '0 mpg in l/100km']) assert.equal(convert(q), null, q);
  for (const q of ['95821.463 mm in light years', '12 stone in kg', '30 mpg in l/100km', '7 μποφόρ σε κόμβους', '33 days in years']) { const r = convert(q), back = convert(r.back); assert.equal(back.to, r.from.replace(/^(\S+) Beaufort$/, '$1 Beaufort'), q); }
  assert.match(convert('2 tons in kg').note, /US ton/); assert.match(convert('days in a year').note, /365\.2425/); assert.equal(convert('150 years in centuries').note, ''); assert.equal(convert('2 τόνοι σε κιλά').note, ''); assert.equal(convert('100 minutes in hours').note, 'That is 1 hour 40 minutes.');
});
test('wind: a force is a range of speeds', () => { assert.equal(to('6 μποφόρ σε χλμ/ω'), '39 έως 49 χλμ/ώρα'); assert.equal(to('6 beaufort in km/h'), '39 to 49 km/h'); assert.equal(to('12 beaufort in knots'), '64 knots and more'); assert.equal(to('49 km/h in beaufort'), '6 Beaufort'); assert.equal(to('50 km/h in beaufort'), '7 Beaufort'); assert.equal(convert('13 beaufort in km/h'), null); });
test('days since a day look back, and days until one look ahead', () => {
  assert.equal(far('days since christmas'), -363); assert.equal(far('days since christmas', '2026-12-26'), -1); assert.equal(far('days until christmas'), 2); assert.equal(on('when was easter'), null); assert.equal(dates('when was easter', T).orthodox, '2026-04-12'); assert.equal(on('days until 29 february'), '2028-02-29'); assert.equal(dates('days until 29 february 2027', T), null);
  assert.equal(far('days until friday'), 2); assert.equal(far('days since friday'), -5); assert.equal(far('πόσες μέρες από 1 Ιουλίου'), -175); assert.equal(on('πόσες μέρες μέχρι 3/4/2027'), '2027-04-03'); assert.equal(dates('days until 3/4/2027', T), null, 'April or March'); assert.equal(on('days until 25/12/2027'), '2027-12-25');
});
test('which day it is: today, so many days on, and the day of the week', () => {
  for (const [q, d] of [['what day is it', T], ['τι μέρα είναι σήμερα;', T], ['90 days from today', '2027-03-23'], ['πριν από 90 μέρες', '2026-09-24'], ['1 month after 31 january 2027', '2027-02-28'], ['30 days before christmas', '2026-11-25'], ['τι μέρα ήταν 6 Ιουνίου 1944', '1944-06-06']]) { const r = dates(q, T); assert.equal(r?.kind, 'on', q); assert.equal(r.date, d, q); }
  assert.deepEqual(dates('days between 1 december and 1 march 2027', T), { kind: 'span', from: '2026-12-01', to: '2027-03-01', days: 90 }); assert.match(dates('days since 25 march 1821', T).note, /Julian/);
});
test('feasts that move, in both churches, and those of one country', () => {
  for (const [q, d] of [['πότε είναι η Καθαρά Δευτέρα', '2027-03-15'], ['πότε είναι η Τσικνοπέμπτη;', '2027-03-04'], ['when is thanksgiving', '2027-11-25'], ['black friday 2027', '2027-11-26'], ['πότε είναι η γιορτή της μητέρας', '2027-05-09'], ['when is orthodox good friday', '2027-04-30']]) assert.equal(on(q), d, q);
  assert.deepEqual(dates('πότε είναι η Μεγάλη Παρασκευή;', T), { kind: 'easter', year: 2027, orthodox: '2027-04-30', western: '2027-03-26', name: 'Good Friday' }); assert.equal(dates('halloween 2018', T), null);
});
test('name days, in any form of the name, and the change of the clocks', () => {
  const day = q => dates(q, T)?.days.map(d => d.date); for (const [q, d] of [['πότε γιορτάζει ο Γιώργος', '2027-05-03'], ['γιορτή του Γιώργου', '2027-05-03'], ['πότε γιορτάζει ο Νικόλαος;', '2027-12-06'], ['γιορτή της Ελένης', '2027-05-21'], ["when is Nick's name day", '2027-12-06']]) assert.deepEqual(day(q), [d], q);
  assert.equal(dates('πότε γιορτάζει η Νίκη', T), null, 'not the day of Νίκος'); assert.deepEqual(dates('πότε αλλάζει η ώρα', T).eu, [{ date: '2027-03-28', way: 'forward' }]); assert.equal(dates('when do the clocks change 2032', T), null, 'no dates are set after 2031');
});
test('money: thousands with a point, the question from the other side, and what the euro replaced', () => {
  for (const [q, r] of [['1.000 ευρώ σε δολάρια', [1000, 'EUR', 'USD']], ['1.500,50 ευρώ σε δολάρια', [1500.5, 'EUR', 'USD']], ['πόσα ευρώ είναι 100 δολάρια;', [100, 'USD', 'EUR']], ['2k usd in eur', [2000, 'USD', 'EUR']], ['eurusd', [1, 'EUR', 'USD']], ['ισοτιμία ευρώ δολαρίου', [1, 'EUR', 'USD']], ['50 λίρες σε ευρώ', [50, 'GBP', 'EUR']]]) assert.deepEqual(Object.values(money(q) || {}), r, q);
  const g = instant('1.000.000 δραχμές σε ευρώ', T); assert.equal(g.kind, 'unit'); assert.equal(g.to, '2.934,70 ευρώ'); assert.match(g.note, /340,75 δραχμές/); assert.equal(instant(g.back, T).to, '1.000.000 δραχμές'); const e = instant('1,000,000 drachmas in euros', T); assert.equal(e.to, '2,934.70 euros'); assert.match(e.note, /340\.75 drachmas to the euro/); assert.equal(instant('1000 drachmas in dollars', T), null); assert.equal(fixed({ v: 1, from: 'EUR', to: 'USD' }), null);
});
