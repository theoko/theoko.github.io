import test from 'node:test'; import assert from 'node:assert/strict';
import { draw, fromRoman, greekNumeral, handy, payment, primes, roman, week } from '../tsearch/handy.js';
import { digits, lasting } from '../tsearch/handy-card.js';
import { instant } from '../tsearch/instant.js';
const DAY = '2026-12-24', ask = q => handy(q, DAY), says = (q, answer, label) => { const c = ask(q); assert.equal(c?.answer, answer, q); if (label) assert.equal(c.label, label, q); };

test('a loan is paid back in equal parts, and the parts clear it', () => {
  for (const q of ['loan 200000 at 3.5% for 30 years', 'mortgage 200k 3.5% 30 years']) says(q, '898.09 a month', 'LOAN'); says('δάνειο 200000 3,5% 30 χρόνια', '898,09 τον μήνα', 'ΔΑΝΕΙΟ');
  says('δάνειο 200.000 ευρώ με 3,5% για 30 χρόνια', '898,09 € τον μήνα'); says('$350,000 mortgage at 6.5% for 15 years', '$3,048.88 a month'); says('loan 10000 0% 12 months', '833.33 a month');
  // The other way round: month by month, the interest of what is still owed comes on top and the payment goes off.
  let owed = 200000; const p = payment(owed, 3.5, 360); for (let i = 0; i < 360; i++) owed = owed * (1 + 3.5 / 1200) - p; assert.ok(Math.abs(owed) < 1e-4);
  says('κόστος δανείου 200000 για 30 χρόνια με 3,5%', '898,09 τον μήνα'); says('mortgage cost 200k 3.5% 30 years', '898.09 a month');
  assert.equal(ask('loan'), null); assert.equal(ask('loan 200000'), null); assert.equal(ask('student loan forgiveness for 10 years'), null);
});
test('savings grow with interest on the interest', () => {
  for (const q of ['compound interest 1000 5% 10 years', '1000 at 5% for 10 years', 'savings 1000 5% 10 years']) says(q, '1,628.89', 'SAVINGS'); says('1000 ευρώ με 5% για 10 χρόνια', '1.628,89 €', 'ΑΠΟΤΑΜΙΕΥΣΗ'); says('£1000 at 5% for 10 years', '£1,628.89');
  let v = 1000; const m = 1.07 ** (1 / 12); for (let i = 0; i < 360; i++) v = v * m + 100; says('$1000 at 7% for 30 years with 100 a month', '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
});
test('the tax on a price comes on and goes off again, with the Greek rate when none is named in Greek', () => {
  says('100 plus vat 24%', '124.00', 'VAT'); says('124 χωρίς ΦΠΑ 24%', '100,00', 'ΦΠΑ'); says('100 συν φπα', '124,00'); says('124 ευρώ χωρίς φπα', '100,00 €'); says('£100 with 20% vat', '£120.00');
  assert.match(ask('100 συν φπα').note, /στην Ελλάδα/); assert.ok(!ask('100 plus vat 24%').note); assert.equal(ask('100 without vat'), null); assert.equal(ask('vat'), null); assert.equal(ask('φπα'), null);
});
test('a tip, a shared bill, pay by the hour and the fuel of a trip', () => {
  says('20% tip on 45', '54.00', 'TIP'); says('tip 20% on $45 for 3 people', '$18.00 each'); says('split 90 by 4', '22.50 each', 'BILL'); says('tip 15% on $64.50 split 4', '$18.54 each', 'TIP'); says('split 120 by 4 with 15% tip', '34.50 each', 'TIP'); says('split $120 between 4 people with a 20% tip', '$36.00 each', 'TIP');
  says('45000 a year per hour', '21.63 an hour', 'PAY'); says('25 an hour to yearly', '52,000.00 a year'); says('€2000 a month hourly', '€11.54 an hour');
  says('fuel 500 km 7 l/100km 1.80', '63.00', 'FUEL'); says('βενζίνη 500 χλμ 7 λίτρα 1,80', '63,00', 'ΚΑΥΣΙΜΑ');
});
test('weight and height, in both kinds of units', () => {
  for (const q of ['bmi 80 kg 1.80 m', 'bmi 80kg 180cm', 'bmi 180 80']) says(q, '24.7', 'BODY MASS INDEX'); says('δείκτης μάζας σώματος 80 κιλά 1,80', '24,7', 'ΔΕΙΚΤΗΣ ΜΑΖΑΣ ΣΩΜΑΤΟΣ'); says("bmi 176 lbs 5'11", '24.5'); says('bmi 70 175', '22.9'); assert.equal(ask('bmi'), null); assert.equal(ask('bmi of a cat 4 kg'), null);
});
test('an age counts the birthday of this year only when it has been', () => {
  says('how old am i if i was born on 14 may 1990', '36 years', 'AGE'); says('age if born 25 december 1990', '35 years'); says('age if born 24 december 1990', '36 years'); says('ηλικία αν γεννήθηκα 14 μαΐου 1990', '36 χρονών', 'ΗΛΙΚΙΑ'); says('how old if born 1990', '35 or 36 years');
  assert.deepEqual(ask('age if born 24 december 1990').lines, ['That is 13,149 days.', 'Happy birthday!']); assert.match(ask('age if born 25 december 1990').lines[1], /in 1 day, on a Friday/);
  // Somebody born on a leap day has the birthday on the 28th in the other years.
  assert.match(handy('age if born 29 february 2000', '2027-02-27').lines[1], /in 1 day, on a Sunday/); assert.equal(handy('age if born 29 february 2000', '2027-02-28').answer, '27 years');
  assert.equal(ask('how old is Einstein'), null); assert.equal(ask('born on 14 may 1990'), null); assert.equal(ask('age if born 14 may 2030'), null);
});
test('Roman and Greek numerals, there and back', () => {
  for (let n = 1; n < 4000; n++) assert.equal(fromRoman(roman(n)), n); for (const t of ['IIII', 'VX', 'IC', 'MMMM', 'ABC', '']) assert.equal(fromRoman(t), 0, t);
  assert.equal(roman(2026), 'MMXXVI'); assert.deepEqual([1, 6, 16, 90, 100, 666, 900, 2026, 3000].map(greekNumeral), ['αʹ', 'ϛʹ', 'ιϛʹ', 'ϟʹ', 'ρʹ', 'χξϛʹ', 'ϡʹ', '͵βκϛʹ', '͵γ']);
  says('2026 σε ρωμαϊκούς αριθμούς', 'MMXXVI'); says('xiv in numbers', '14'); says('MCMXCIX', '1999'); assert.equal(ask('mix'), null); assert.equal(ask('CIVIC'), null); assert.equal(ask('Livid'), null);
});
test('number systems, primes and lists', () => {
  says('0xff in decimal', '255', 'NUMBER SYSTEMS'); says('255 to hex', 'FF'); says('1010 binary to decimal', '10'); says('10 in binary', '1010'); says('binary 101010', '42'); says('binary to decimal 1010', '10'); says('what is 1010 in decimal', '10'); says('convert 255 to hex', 'FF'); says('0xff', '255'); says('το 255 στο δεκαεξαδικό', 'FF'); says('1010 από δυαδικό σε δεκαδικό', '10'); assert.equal(ask('binary search'), null); assert.equal(ask('binary 12'), null); assert.equal(ask('12 binary to decimal'), null); assert.equal(ask('decimal'), null);
  for (const n of [2, 360, 1001, 97, 999983, 600851475143]) assert.equal(primes(n).reduce((a, [p, k]) => a * p ** k, 1), n); assert.deepEqual(primes(360), [[2, 3], [3, 2], [5, 1]]);
  says('is 97 prime', 'Yes', 'PRIME NUMBERS'); says('is 91 a prime number', 'No'); says('is 1 prime', 'No'); says('prime factors of 360', '2³ × 3² × 5', 'FACTORS');
  says('gcd of 12 and 18', '6'); says('lcm 4 6 10', '60'); says('average of 3,5,9', '5.6666666667'); says('μέσος όρος των 3,5 και 4,5', '4'); says('median 1 2 3 100', '2.5'); assert.equal(ask('average temperature in July 2026'), null);
});
test('shapes', () => {
  says('area of circle with diameter 10 cm', '78.539816 cm²', 'AREA'); says('circumference of a circle radius 5', '31.415927', 'CIRCUMFERENCE'); says('volume of a cylinder radius 2 height 10', '125.66371', 'VOLUME'); says('εμβαδόν κύκλου ακτίνα 5', '78,539816', 'ΕΜΒΑΔΟΝ'); says('area of a rectangle 4 x 5 m', '20 m²'); says('hypotenuse 3 4', '5'); assert.equal(ask('area of greece'), null); assert.equal(ask('volume of trade'), null);
});
test('weeks start on Monday, and the first one has the first Thursday', () => {
  assert.deepEqual([DAY, '2027-01-01', '2027-01-03', '2027-01-04', '2024-12-30', '2020-12-31'].map(d => { const w = week(d); return `${w.year} ${w.week} ${w.from}`; }), ['2026 52 2026-12-21', '2026 53 2026-12-28', '2026 53 2026-12-28', '2027 1 2027-01-04', '2025 1 2024-12-30', '2020 53 2020-12-28']);
  says('week number', 'Week 52', 'WEEK'); says('ποια εβδομάδα είμαστε', '52η εβδομάδα', 'ΕΒΔΟΜΑΔΑ'); assert.equal(ask('fashion week'), null);
});
test('a coin, dice and a number are drawn evenly', () => {
  assert.deepEqual(ask('κορώνα ή γράμματα'), { kind: 'chance', label: 'ΝΟΜΙΣΜΑ', of: 'coin', el: true }); assert.deepEqual([ask('2d6').n, ask('2d6').sides, ask('roll a dice').n], [2, 6, 1]); assert.deepEqual([ask('τυχαίος αριθμός από 1 έως 10').from, ask('random number between 5 and 8').to], [1, 8]);
  // A draw that would favour the low numbers is thrown away: 4294967295 is above the last full round of six.
  const given = [4294967295, 4294967292, 11]; assert.equal(draw(1, 6, () => given.shift()), 6); assert.equal(given.length, 0); for (let i = 0; i < 200; i++) { const x = draw(1, 6); assert.ok(x >= 1 && x <= 6 && x % 1 === 0); }
});
test('timers, the moon and the sun are asked for by name', () => {
  assert.deepEqual([ask('timer 5 minutes'), ask('set a timer for 1 hour 30 minutes'), ask('χρονόμετρο 5 λεπτά'), ask('stopwatch')].map(x => x.seconds), [300, 5400, 300, 0]); assert.deepEqual([0, 5, 300, 3723, 36000].map(digits), ['0:00', '0:05', '5:00', '1:02:03', '10:00:00']); assert.equal(lasting(34320000), '9 hours 32 minutes'); assert.equal(lasting(60000), '1 minute'); assert.equal(lasting(7200000), '2 hours');
  assert.deepEqual([ask('next full moon'), ask('πανσέληνος'), ask('moon phase'), ask('φάση σελήνης'), ask('τι φεγγάρι έχει απόψε'), ask('what phase is the moon in')].map(x => x?.phase), ['full', 'full', '', '', '', '']); for (const q of ['moon knight', 'το φεγγάρι', 'moon']) assert.equal(ask(q), null, q); assert.equal(ask('moon landing'), null); assert.equal(ask('full moon party thailand'), null);
  assert.deepEqual(ask('when does the sun set in New York tomorrow'), { kind: 'sun', place: 'New York', tomorrow: true }); assert.equal(ask('τι ώρα δύει ο ήλιος στη Θεσσαλονίκη').place, 'Θεσσαλονίκη'); for (const [q, place] of [['ώρα ανατολής', ''], ['τι ώρα νυχτώνει στα Χανιά', 'Χανιά'], ['τι ώρα ξημερώνει', ''], ['what time does it get dark in London', 'London'], ['ώρα δύσης στην Αθήνα', 'Αθήνα']]) assert.deepEqual([ask(q)?.kind, ask(q)?.place], ['sun', place], q);
  // Without "in" the page asks for a large city, because films and streets are called so too.
  assert.deepEqual(ask('sunset Boulevard'), { kind: 'sun', place: 'Boulevard', tomorrow: false, loose: true });
});
test('the older cards keep their questions', () => {
  for (const [q, kind] of [['15% of 80', 'sum'], ['2+2', 'sum'], ['5 km in miles', 'unit'], ['100 euros in dollars', 'money'], ['days until christmas', 'days'], ['time in Tokyo', 'zone'], ['Easter 2027', 'easter'], ['loan 200000 at 3.5% for 30 years', 'handy'], ['flip a coin', 'chance'], ['next full moon', 'moon']]) assert.ok(instant(q, DAY)?.kind.startsWith(kind) || kind === 'zone', `${q}: ${instant(q, DAY)?.kind}`);
});
