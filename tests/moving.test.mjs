import test from 'node:test';
import assert from 'node:assert/strict';
import { DOING, MARATHON, MILE, clock, metAt, moving } from '../tsearch/moving.js';
import { instant } from '../tsearch/instant.js';

const DAY = '2026-12-24', answer = q => moving(q)?.answer, all = q => { const a = moving(q); return a && [a.answer, ...a.lines].join(' '); };

test('steps and kilometres, with a usual step or with one that goes with a height', () => {
  assert.match(answer('10000 steps in km'), /7\.6 km/); assert.match(answer('10.000 βήματα πόσα χιλιόμετρα'), /7,6 χλμ/); assert.match(answer('how many steps in a km'), /1,320 steps/); assert.match(answer('πόσα βήματα είναι 5 χιλιόμετρα'), /6\.600 βήματα/);
  // A mile over a step of 76 cm, and a person of 1.80 m.
  assert.ok(Math.abs(MILE * 1000 / 0.76 - 2120) < 10); assert.match(answer('how many steps in a mile'), /2,120/); assert.match(all('10000 steps in km 1.80 m'), /7\.5 km .*step of 75 cm/);
});

test('a pace is the time over the distance, both ways', () => {
  const perKm = 4 * 3600 / MARATHON; assert.equal(clock(perKm), '5:41'); assert.match(answer('4 hour marathon pace'), /^5:41 per km/); assert.match(answer('ρυθμός μαραθωνίου για 4 ώρες'), /^5:41 το χιλιόμετρο/); assert.match(all('3:30 marathon'), /^4:59 per km .*half marathon: 1:45:00/);
  assert.match(answer('10k in 50 minutes pace'), /^5:00 per km/); assert.equal(answer('12 km/h in min/km'), '5:00 per km'); assert.equal(answer('5 min/km in km/h'), '12 km/h'); assert.match(answer('8 min mile pace in km'), /^4:58/); assert.equal(answer('5:00 min/km marathon time'), '3:30:59'); assert.equal(clock(3 * 3600 + 30 * 60 + 58.5), '3:30:59');
  assert.match(answer('how long to walk 5 km'), /1 hour/); assert.match(answer('πόση ώρα θέλω για να περπατήσω 3 χλμ'), /36 λεπτά/);
});

test('the beats of the heart by age', () => {
  assert.match(answer('max heart rate age 30'), /190/); assert.match(answer('μέγιστοι παλμοί ηλικία 40'), /180/); assert.match(answer('target heart rate age 40'), /^90 to 153/); assert.match(answer('zone 2 heart rate age 35'), /^111 to 130/); assert.match(all('maximum heart rate'), /220 minus your age.*Age 60: 160/);
});

test('calories burned are the MET times the weight times the hours', () => {
  const run = metAt('running', 10); assert.ok(run > 8 && run < 11); assert.match(answer('calories burned running 5 km'), new RegExp(`${Math.round(run * 70 * .5 / 5) * 5} kcal`)); assert.match(all('calories burned cycling 1 hour 80 kg'), /weight of 80 kg/); assert.match(answer('πόσες θερμίδες καίω με 1 ώρα κολύμπι'), /405 θερμίδες/); assert.match(all('calories burned running 5 km in 25 minutes'), /At 12 km an hour/);
  assert.ok(DOING.length > 10); assert.ok(metAt('walking', 6) > metAt('walking', 4));
});

test('what is not a question about moving goes on to the others', () => {
  for (const q of ['the 39 steps', '4 minute mile', 'marathon', 'marathon world record', 'heart', 'running shoes', '50 km in miles', 'calories in an egg', 'steps', 'heart rate monitor', 'half life', '10 steps to happiness']) assert.equal(moving(q), null, q);
  assert.equal(instant('10000 steps in km', DAY).kind, 'handy'); assert.equal(instant('calories burned running 5 km', DAY).kind, 'basic'); assert.notEqual(instant('5 km in miles', DAY)?.answer, answer('how long to walk 5 km')); assert.equal(instant('5 km in miles', DAY).kind, 'unit');
});
