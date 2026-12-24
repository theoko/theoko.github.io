// Questions about the planets: the distances against published ones, and the questions that lead to them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AU, BODIES, PLANETS, apart, nearest, planets } from '../tsearch/planets.js';
import { instant } from '../tsearch/instant.js';

const NOW = Date.parse('2026-12-24T10:00Z'), DAY = 864e5, utc = s => Date.parse(s + 'T12:00Z'), close = (a, b, part, what) => assert.ok(Math.abs(a / b - 1) < part, `${what}: ${a} instead of ${b}`);
test('Mars stands where the oppositions of four years put it', () => {
  // https://nakedeyeplanets.com/mars-oppositions.htm
  for (const [day, au] of [['2020-10-13', 0.4181], ['2022-12-08', 0.5492], ['2025-01-16', 0.6435], ['2027-02-19', 0.678]]) close(apart('earth', 'mars', utc(day)) / AU, au, 0.002, day);
  // The days and distances of https://earthsky.org/tonight/mars-closest-to-earth-october-6
  for (const [from, day, km] of [['2022-09-01', '2022-12-01', 81.45e6], ['2024-10-01', '2025-01-12', 96.08e6], ['2026-12-24', '2027-02-20', 101.41e6]]) { const a = nearest('mars', utc(from)); assert.ok(Math.abs(a.at - utc(day)) <= DAY, day + ' ' + new Date(a.at).toISOString()); close(a.km, km, 0.002, day); }
});
test('the planets stand opposite the Sun, or in line with it, on the days that the observatory of Japan gives for 2027', () => {
  // https://eco.mtk.nao.ac.jp/cgi-bin/koyomi/cande/phenomena_en.cgi?lst=2&year=2027
  const angle = (k, day) => { const s = apart('earth', 'sun', utc(day)), p = apart('earth', k, utc(day)), q = apart('sun', k, utc(day)); return Math.acos((s * s + p * p - q * q) / (2 * s * p)) * 180 / Math.PI; };
  for (const [k, day] of [['jupiter', '2027-02-10'], ['mars', '2027-02-19'], ['saturn', '2027-10-17'], ['neptune', '2027-09-28'], ['uranus', '2027-11-30']]) assert.ok(angle(k, day) > 174, `${k} ${angle(k, day)}`);
  for (const [k, day] of [['venus', '2027-08-11'], ['saturn', '2027-04-07'], ['jupiter', '2027-08-31'], ['uranus', '2027-05-27'], ['neptune', '2027-03-24']]) assert.ok(angle(k, day) < 3, `${k} ${angle(k, day)}`);
  assert.ok(Math.abs(angle('venus', '2027-01-03') - 46.95) < 0.1); assert.ok(Math.abs(angle('mercury', '2027-05-28') - 22.92) < 0.2);
});
test('the Moon is as far as in the worked example of Meeus, and never outside what the card says', () => {
  close(apart('earth', 'moon', Date.parse('1992-04-12T00:00Z')), 368409.7, 0.001, 'chapter 47'); let least = Infinity, most = 0; for (let t = utc('2000-01-01'); t < utc('2050-01-01'); t += DAY / 4) { const x = apart('earth', 'moon', t); least = Math.min(least, x); most = Math.max(most, x); } assert.ok(least > 356000 && least < 357000, least); assert.ok(most > 406000 && most < 407000, most);
});
test('Venus comes closest, and Mercury is the nearest planet more often than the others', () => {
  const won = {}, least = {}; for (let t = utc('1980-01-01'); t < utc('2050-01-01'); t += 5 * DAY) { const l = ['mercury', 'venus', 'mars'].map(k => [apart('earth', k, t), k]).sort((a, b) => a[0] - b[0]); won[l[0][1]] = (won[l[0][1]] || 0) + 1; for (const [x, k] of l) least[k] = Math.min(least[k] || Infinity, x); } assert.ok(won.mercury > won.venus && won.venus > won.mars, JSON.stringify(won)); assert.ok(least.venus < least.mars && least.mars < least.mercury);
});
test('the mean distances and years of the table agree with each other', () => {
  for (const k of PLANETS) { const b = BODIES[k], a = b.sun[0] * 1e6 / AU; close(b.year / 365.25, a ** 1.5, 0.015, k); assert.ok(b.sun[1] <= b.sun[0] && b.sun[0] <= b.sun[2]); const e = (b.sun[2] - b.sun[1]) / (b.sun[2] + b.sun[1]); let sum = 0; for (let i = 0; i < 200; i++) sum += apart(k, 'sun', NOW + i * b.year * DAY / 200); close(sum / 200, b.sun[0] * 1e6 * (1 + e * e / 2), 0.005, k); /* over time a planet is a little farther than half the long axis of its path */ }
  assert.equal(Object.values(BODIES).reduce((n, b) => n + (b.moons || 0), 0) - 1, 460, 'the list of discoveries holds 460 moons without our own');
});
test('questions in English and Greek', () => {
  const is = (q, answer) => assert.equal(planets(q, NOW)?.answer, answer, q);
  for (const q of ['how many moons does Jupiter have', 'How many moons does Jupiter have?', 'number of moons of Jupiter', 'how many moons are orbiting Jupiter']) is(q, '115 moons'); is('πόσα φεγγάρια έχει ο Κρόνος;', '293 φεγγάρια'); is('πόσους δορυφόρους έχει ο Άρης', '2 φεγγάρια'); is('how many moons does Venus have', 'no moons'); is('how many moons does the Earth have', '1 moon');
  for (const q of ['how far is Mars', 'how far away is Mars', 'how far is Mars from Earth', 'distance from Earth to Mars', 'distance to Mars', 'how far away is mars right now', 'Earth to Mars distance', 'how many miles is it to Mars', 'distance between Mars and Earth']) is(q, 'about 146 million km (90.7 million miles)'); for (const q of ['πόσο απέχει ο Άρης', 'πόσο μακριά είναι ο Άρης;', 'απόσταση Γης Άρη', 'πόσο απέχει ο Άρης από τη Γη']) is(q, 'περίπου 146 εκατομμύρια χλμ.');
  for (const q of ['how far is the moon', 'distance to the moon', 'how far is the moon from the earth', 'earth moon distance', 'how far is it to the moon']) is(q, 'about 357,000 km (222,000 miles)'); is('πόσο απέχει η Σελήνη από τη Γη', 'περίπου 357.000 χλμ.'); for (const q of ['how far is the sun', 'how far is the earth from the sun', 'how long does it take light to reach the earth from the sun', 'how long does sunlight take to reach earth']) is(q, 'about 147 million km (91.4 million miles)');
  is('how far is Pluto', '5.906 billion km (3.67 billion miles)'); is('how long is a day on Mars', '24.7 hours'); is('how long is a day on Venus', '116.8 days of 24 hours'); is('πόσο διαρκεί μια μέρα στον Δία', '9,9 ώρες'); is('how long is a year on Mars', '687 days'); is('how long does Jupiter take to orbit the sun', '4,331 days'); is('πόσο διαρκεί ένα έτος στον Ερμή', '88 ημέρες');
  is('how big is Jupiter', '142,984 km (88,846 miles)'); is('diameter of the moon', '3,475 km (2,159 miles)'); is('διάμετρος της Γης', '12.756 χλμ.'); is('how hot is Venus', '464 °C (867 °F)'); is('temperature on Mars', '-65 °C (-85 °F)'); for (const q of ['θερμοκρασία στην Αφροδίτη', 'πόσο ζεστή είναι η Αφροδίτη;', 'πόση ζέστη κάνει στην Αφροδίτη']) is(q, '464 °C'); is('how hot is the sun', 'about 5,500 °C (9,932 °F)');
  is('how much would I weigh on the moon', '11.6 kg'); is('80 kg on Mars', '30.2 kg'); is('150 lbs on the moon', '24.9 lb'); is('80 κιλά στη Σελήνη', '13,3 κιλά'); is('βαρύτητα στον Άρη', '26,4 κιλά'); is('is Pluto a planet', 'No'); is('is Mars a planet?', 'Yes'); is('είναι ο Πλούτωνας πλανήτης;', 'Όχι'); is('is the sun a planet', 'No');
  for (const q of ['how many planets are there', 'how many planets are there in our solar system?', 'planets in order', 'planets of the solar system', 'names of the planets', 'list of planets in order from the sun']) is(q, '8 planets'); for (const q of ['πόσοι είναι οι πλανήτες', 'πόσοι πλανήτες υπάρχουν στο ηλιακό σύστημα', 'οι πλανήτες με τη σειρά', 'πλανήτες του ηλιακού συστήματος']) is(q, '8 πλανήτες');
});
test('what a planet is the most of', () => {
  const is = (q, answer) => assert.equal(planets(q, NOW)?.answer, answer, q);
  is('biggest planet', 'Jupiter'); is('what is the largest planet in the solar system?', 'Jupiter'); is('which planet is the smallest', 'Mercury'); is('hottest planet', 'Venus'); is('coldest planet in our solar system', 'Neptune'); is('which planet has the most moons', 'Saturn'); is('planet with the most moons', 'Saturn'); is('closest planet to the sun', 'Mercury'); is('which planet is closest to the sun', 'Mercury'); is('farthest planet from the sun', 'Neptune'); is('closest planet to Earth', 'Venus'); is('which planet has the shortest day', 'Jupiter'); is('what planet has the longest day', 'Mercury');
  is('μεγαλύτερος πλανήτης', 'Δίας'); is('ποιος είναι ο μεγαλύτερος πλανήτης του ηλιακού συστήματος;', 'Δίας'); is('ο πιο ζεστός πλανήτης', 'Αφροδίτη'); is('ποιος πλανήτης έχει τα περισσότερα φεγγάρια', 'Κρόνος'); is('ποιος πλανήτης είναι πιο κοντά στον ήλιο', 'Ερμής'); is('ο πιο μακρινός πλανήτης από τον ήλιο', 'Ποσειδώνας');
});
test('other questions stay for the rest of the search', () => {
  for (const q of ['Mars', 'Jupiter', 'Mercury poisoning', 'Venus de Milo', 'Mars bar calories', 'planet', 'planets', 'Planet Hollywood', 'planet fitness', 'moon', 'full moon', 'full moon January 2027', 'how far is Athens', 'how far is Athens from Patras', 'how big is Greece', 'how hot is Athens', 'sun', 'how old is the sun', 'who discovered Uranus', 'Κρόνος', 'Άρης', 'Άρης Θεσσαλονίκης', 'Ουρανός', 'καιρός', 'πόσο απέχει η Πάτρα', 'moons of Jupiter', 'how many days in March', 'temperature in Athens', '70 kg in pounds', 'day', 'sunset in Athens', 'biggest city', 'best planet movies', 'how far is Earth']) if (q !== 'planets') assert.equal(planets(q, NOW), null, q);
  assert.equal(instant('how far is Mars', '2026-12-24').kind, 'planet'); assert.equal(instant('full moon January 2027', '2026-12-24').kind, 'moon');
});
