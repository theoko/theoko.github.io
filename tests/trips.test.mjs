import test from 'node:test';
import assert from 'node:assert/strict';
import { STATION, trips, way } from '../tsearch/trips.js';
import { callHours, jetlag, shared } from '../tsearch/callhours.js';
import { health } from '../tsearch/health.js';
import { instant } from '../tsearch/instant.js';

const D26 = '2026-12-24', D27 = '2027-01-02', says = (q, day = D26) => trips(q, day)?.answer ?? null, lines = (q, day = D26) => trips(q, day).lines.join(' '), sum = (a, b) => [2, 3].map(k => Math.round(way(a, b).stations.reduce((v, s) => v + (STATION[s][k] ?? STATION[s][2]), 0) * 100) / 100);

test('tolls: the stations add up to the sums that the newspapers print for each road', () => {
  assert.deepEqual(sum('athens', 'thessaloniki'), [36.7, 38.25]); assert.deepEqual(sum('athens', 'patra'), [13.8, 14.4]); assert.deepEqual(sum('athens', 'pyrgos'), [19.5, 20.5]); assert.deepEqual(sum('corinth', 'kalamata'), [11.75, 12.35]); assert.deepEqual(sum('corinth', 'sparta'), [11.5, 12.05]);
  assert.deepEqual(sum('athens', 'ioannina'), [44.7, 46.05]); assert.deepEqual(sum('thessaloniki', 'ioannina'), [10.2, 10.2]); assert.deepEqual(sum('athens', 'lamia')[0], 15.1); assert.deepEqual(sum('athens', 'volos')[0], 22.85); assert.deepEqual(sum('athens', 'larissa')[0], 26.15); assert.deepEqual(sum('thessaloniki', 'volos')[0], 15.25); assert.deepEqual(sum('thessaloniki', 'larissa')[0], 10.55); assert.deepEqual(sum('patra', 'ioannina')[0], 30.9);
});
test('tolls: the way through Athens pays Attiki Odos once, and the way back is as long', () => {
  assert.equal(sum('thessaloniki', 'kalamata')[0], 55.6); assert.equal(way('thessaloniki', 'kalamata').stations.filter(s => s === 'AO').length, 1); assert.deepEqual(way('thessaloniki', 'patra').towns, ['thessaloniki', 'ioannina', 'patra']); assert.equal(sum('thessaloniki', 'patra')[0], 41.1); assert.ok(!way('athens', 'patra').stations.includes('AO'));
  for (const [a, b] of [['athens', 'thessaloniki'], ['thessaloniki', 'kalamata'], ['kalamata', 'volos'], ['pyrgos', 'athens']]) assert.deepEqual(way(b, a).stations, [...way(a, b).stations].reverse()); assert.equal(way('larissa', 'patra'), null); assert.equal(way('athens', 'athens'), null);
});
test('tolls: the price of today first, the one of the other year next to it', () => {
  assert.equal(says('διόδια Αθήνα Θεσσαλονίκη'), '36,70 €'); assert.match(lines('διόδια Αθήνα Θεσσαλονίκη'), /Από 1 Ιανουαρίου 2027: 38,25 €/); assert.equal(says('διόδια Αθήνα Θεσσαλονίκη', D27), '38,25 €'); assert.match(lines('διόδια Αθήνα Θεσσαλονίκη', D27), /Έως 31 Δεκεμβρίου 2026: 36,70 €/); assert.equal(says('διόδια Αθήνα Θεσσαλονίκη 2027'), '38,25 €'); assert.match(lines('tolls athens thessaloniki', '2028-02-01'), /prices of 2027/);
  assert.equal(says('tolls athens to patras'), '€13.80'); assert.match(lines('διόδια για Καλαμάτα'), /Μετρημένο από την Αθήνα/); assert.equal(says('πόσο κάνουν τα διόδια από Αθήνα για Ιωάννινα', D27), '46,05 €'); assert.match(lines('διόδια Αθήνα Ιωάννινα', D27), /γέφυρα μετράει με την τιμή του 2026/); assert.equal(says('διόδια γέφυρα Ρίου'), '15,90 €'); assert.equal(says('διόδια Αττική Οδός'), '2,55 €'); assert.equal(says('διόδια 2027'), '38,25 €'); assert.match(lines('διόδια 2027'), /Αθήνα – Πάτρα: 14,40 €/);
  for (const q of ['διόδια', 'tolls', 'toll house', 'for whom the bell tolls', 'διόδια Λάρισα Πάτρα', 'διόδια Αθήνα Πάτρα Πύργος', 'διόδια ιστορία', 'Αθήνα Θεσσαλονίκη']) assert.equal(trips(q, D26), null, q);
});
test('fuel: litres, money and gallons, and an assumption is called one', () => {
  assert.equal(says('fuel cost 500 km'), '35 litres'); assert.match(trips('fuel cost 500 km', D26).note, /assumption/); assert.equal(says('500 χλμ 6 λίτρα στα 100 με 1,85'), '55,50 €'); assert.match(trips('500 χλμ 6 λίτρα στα 100 με 1,85', D26).note, /νούμερα|αριθμούς που έγραψες/); assert.equal(says('fuel 500 km 6 l/100km €1.85'), '€55.50'); assert.equal(says('gas 300 miles 25 mpg $3.20'), '$38.40'); assert.equal(says('cost of driving 300 miles'), '10 gallons'); assert.equal(says('βενζίνη για 1.000 χλμ'), '70 λίτρα');
  for (const q of ['gas prices', 'gas giant 100 km', '500 km', 'fuel cell 5 km range', 'driving test', 'diesel engine']) assert.equal(trips(q, D26), null, q); for (const q of ['7 l/100km in mpg', '30 mpg in l/100km', '500 km in miles']) assert.equal(instant(q, D26).kind, 'unit', q);
});
test('the check of a car: when, what it costs, what the fine is', () => {
  assert.match(says('πότε περνάω ΚΤΕΟ'), /4 χρόνια μετά/); assert.equal(says('κτεο αυτοκίνητο 2022'), '2026'); assert.equal(says('κτεο αυτοκίνητο 2021'), '2027'); assert.equal(says('κτεο 15/3/2020'), '15/3/2028'); assert.equal(says('κτεο 28/12/2022'), '28/12/2026'); assert.equal(says('πρόστιμο ΚΤΕΟ'), 'Πρόστιμο 150 €'); assert.equal(says('kteo cost'), 'About €45 to €60'); for (const q of ['κτεο', 'κτεο αθήνα', 'κτεο περιστέρι τηλέφωνο']) assert.equal(trips(q, D26), null, q);
});
test('hours for a call: both days end, quarters of an hour, a clock on the other side of the world', () => {
  const s = (a, b, x = [480, 1320], y = [540, 1260]) => shared(a, b, D26, x, y); assert.deepEqual(s('Europe/Athens', 'America/New_York'), [[960, 1320]]); assert.deepEqual(s('Europe/Athens', 'America/New_York', [540, 1020], [540, 1020]), [[960, 1020]]); assert.deepEqual(s('Europe/Athens', 'Pacific/Honolulu'), [[480, 540], [1260, 1320]]); assert.deepEqual(s('Europe/Athens', 'Asia/Kathmandu', [540, 1020], [540, 1020]), [[540, 795]]); assert.deepEqual(s('Europe/Athens', 'Asia/Tokyo', [540, 1020], [1020, 1080]), [[600, 660]]);
});
test('which words ask for it', () => {
  for (const [q, kind, a, b] of [['Best time to call New York from Athens', 'call', 'New York', 'Athens'], ['best time to call Japan', 'call', 'Japan', ''], ['τι ώρα να πάρω τηλέφωνο στη Νέα Υόρκη', 'call', 'Νέα Υόρκη', ''], ['working hours overlap London Tokyo', 'call', 'London', 'Tokyo'], ['jet lag Athens to New York', 'jetlag', 'Athens', 'New York']]) { const x = callHours(q); assert.deepEqual([x?.kind, x?.a, x?.b], [kind, a, b], q); assert.equal(instant(q, D26).kind, kind); }
  assert.equal(callHours('jet lag αθήνα νέα υόρκη').cut, true); for (const q of ['when to call an ambulance', 'best time to call the doctor', 'best time to call it a day', 'jet lag', 'jet lag symptoms', 'jet lag the game', 'jet lag simple plan', 'best time to visit Japan', 'gmt', 'gmt+20', 'τι ώρα να πάρω το χάπι']) assert.equal(callHours(q), null, q);
});
test('jet lag goes the short way round, and slower towards the east', () => {
  const now = Date.parse('2026-12-24T12:00Z'); assert.deepEqual(jetlag('Europe/Athens', 'America/New_York', now), { gap: -420, days: 5 }); assert.deepEqual(jetlag('America/New_York', 'Europe/Athens', now), { gap: 420, days: 7 }); assert.equal(jetlag('Europe/Athens', 'Europe/Paris', now).days, 0); assert.equal(jetlag('Pacific/Kiritimati', 'Pacific/Honolulu', now).gap, 0);
  const x = callHours('gmt+2', now); assert.equal(x.answer, '2:00 PM'); assert.match(x.lines[0], /Athens/); assert.match(x.lines[1], /Paris/); assert.equal(callHours('utc+5:30', now).answer, '5:30 PM'); assert.match(callHours('ώρα utc+2', now).answer, /μ\.μ\./);
});
test('fever: from 38 on, and a small baby goes to the doctor', () => {
  assert.match(health('what temperature is a fever').answer, /^38 °C or more/); assert.equal(health('37.5 πυρετός').answer, 'Δεν λέγεται ακόμα πυρετός'); assert.equal(health('100.4 fever').answer, 'A fever'); assert.equal(health('100.2 f fever').answer, 'Not yet a fever'); assert.equal(health('πυρετός μωρό 2 μηνών 38').answer, 'Πυρετός: πάρε αμέσως γιατρό'); assert.equal(health('39 fever 5 months old').answer, 'A fever: call a doctor at once'); assert.equal(health('38 fever 5 months old').answer, 'A fever');
  for (const q of ['fever', 'yellow fever', 'dengue fever', 'saturday night fever', 'πυρετός', 'δάγκειος πυρετός']) assert.equal(health(q), null, q); assert.equal(instant('normal body temperature', D26).kind, 'basic');
});
