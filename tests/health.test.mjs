import test from 'node:test';
import assert from 'node:assert/strict';
import { cycleOf } from '../tsearch/cycle.js';
import { health, pressures } from '../tsearch/health.js';
import { blood, childOf, givesTo, suits, takesFrom } from '../tsearch/blood.js';
import { asPerson, due, stages } from '../tsearch/stages.js';
import { instant } from '../tsearch/instant.js';

const DAY = '2026-12-24', tell = f => (q, want) => assert.equal(f(q, DAY)?.answer ?? null, want, q);

test('blood pressure by the American and the European limits', () => {
  // [American, European] on both sides of every limit.
  for (const [h, l, want] of [[119, 69, [1, 1]], [119, 70, [1, 2]], [120, 79, [2, 2]], [129, 79, [2, 2]], [130, 79, [3, 2]], [118, 80, [3, 2]], [139, 89, [3, 2]], [140, 80, [4, 3]], [125, 90, [4, 3]], [180, 120, [4, 3]], [181, 100, [5, 3]], [150, 121, [5, 3]], [89, 65, [0, 0]], [100, 59, [0, 0]]]) assert.deepEqual(pressures(h, l), want, `${h}/${l}`);
  const is = tell(health); for (const [q, want] of [['normal blood pressure', 'Normal is below 120/80'], ['φυσιολογική πίεση', 'Κανονική κάτω από 120/70'], ['blood pressure 130/85', 'High, stage 1'], ['πίεση 13 8', 'Αυξημένη, όχι υπέρταση'], ['πίεση 14 με 9 είναι υψηλή;', 'Υπέρταση'], ['πίεση 13,5 8,5', 'Αυξημένη, όχι υπέρταση'], ['normal blood pressure for 60 year old', 'Normal is below 120/80']]) is(q, want);
  assert.match(health('blood pressure 190/125').lines[0], /chest pain.*112/); assert.doesNotMatch(health('blood pressure 150/95').lines[0], /112/); assert.match(health('πίεση 19/12,5').lines[0], /112 ή 166/);
  for (const q of ['blood pressure', 'πίεση', 'ατμοσφαιρική πίεση', 'tire pressure 32', 'blood pressure medication', 'blood pressure 80/120']) is(q, null);
});

test('pulse, sleep, water and weight', () => {
  const is = tell(health); for (const [q, want] of [['resting heart rate', '60 to 100 beats a minute'], ['heart rate 110', 'Above the usual'], ['σφυγμοί 55', 'Κάτω από το συνηθισμένο'], ['πόσοι είναι οι φυσιολογικοί παλμοί', '60 έως 100 το λεπτό'], ['how many hours of sleep do i need', '7 or more hours'], ['πόσες ώρες ύπνου χρειάζεται ένα παιδί 5 ετών', '10–13 ώρες'], ['how much sleep does a 6 month old need', '12–16 hours'], ['how much sleep does a 1 year old need', '11–14 hours'], ['how much sleep does a 13 year old need', '8–10 hours'], ['how much sleep does a 70 year old need', '7–8 hours'], ['how much water should i drink a day', '2 litres for women, 2.5 for men'], ['πόσα ποτήρια νερό πρέπει να πίνουμε', '2 λίτρα οι γυναίκες, 2,5 οι άνδρες'], ['ideal weight 180 cm', '60 to 81 kg'], ['ιδανικό βάρος για 1,75', '57 έως 77 κιλά'], ["healthy weight for 5'10", '58 to 79 kg']]) is(q, want);
  assert.equal(health('sleep hours by age').lines.length, 9); assert.equal(health('how many hours of sleep do children need').lines.length, 4);
  for (const q of ['pulse', 'sleep apnea', 'sleep', 'how long do cats sleep', 'how much water in the ocean', 'ideal gas', 'ideal weight for a labrador', 'ideal weight 90 cm']) is(q, null);
});

test('which blood suits whom', () => {
  assert.deepEqual(givesTo('A+'), ['A+', 'AB+']); assert.deepEqual(takesFrom('A+'), ['O-', 'O+', 'A-', 'A+']); assert.equal(givesTo('O-').length, 8); assert.equal(takesFrom('AB+').length, 8); assert.equal(suits('B-', 'A+'), false);
  assert.deepEqual(childOf('A', 'B'), ['O', 'A', 'B', 'AB']); assert.deepEqual(childOf('O', 'AB'), ['A', 'B']); assert.deepEqual(childOf('O', 'O'), ['O']); assert.deepEqual(childOf('AB', 'AB'), ['A', 'B', 'AB']);
  const is = tell(blood); for (const [q, want] of [['who can donate to o negative', 'O−'], ['what blood type can A+ donate to', 'A+, AB+'], ['who can receive O- blood', 'Everyone'], ['από ποιον παίρνει ο Α+', 'Ο−, Ο+, Α−, Α+'], ['σε ποιον δίνει ο Ο αρνητικό', 'όλους'], ['ποιος δίνει στον ΑΒ-', 'Ο−, Α−, Β−, ΑΒ−'], ['can A- receive from O-', 'Yes'], ['μπορεί ο Α+ να δώσει σε Β+', 'Όχι'], ['universal donor', 'O−'], ['πανδότης', 'Ο−'], ['πανδέκτης αίματος', 'ΑΒ+'], ['parents a and b child blood type', 'O, A, B or AB'], ['what blood type will a child have if parents are o and ab', 'A or B'], ['γονείς Ο- και Ο- παιδί', 'Ο']]) is(q, want);
  assert.match(blood('γονείς Ο- και Ο- παιδί').lines[1], /αρνητικό/);
  for (const q of ['blood type', 'grade a+', 'b+ tree', 'hepatitis b positive', 'πανδέκτης', 'A-', 'o negative']) is(q, null);
});

test('weeks of a pregnancy and the years of pets', () => {
  assert.equal(due('2026-11-01'), '2027-08-08'); assert.equal(due('2026-02-01'), '2026-11-08');
  const is = tell(stages); for (const [q, want] of [['due date last period 1 november 2026', 'Sunday, August 8, 2027'], ['πότε γεννάω αν τελευταία περίοδος 5/10/2026', 'Δευτέρα 12 Ιουλίου 2027'], ['how long is pregnancy', '40 weeks'], ['20 weeks pregnant in months', 'About 4.6 months'], ['εγκυμοσύνη 20 εβδομάδες', 'Περίπου 4,6 μήνες'], ['how old is a 5 year old dog in human years', 'About 39'], ['ηλικία σκύλου 2', 'Περίπου 24'], ['cat years 7', 'About 44']]) is(q, want);
  assert.match(stages('due date last period 1 november 2026', DAY).lines[0], /7 weeks and 4 days/); assert.match(stages('due date calculator', DAY).answer, /40 weeks/); assert.equal(asPerson(1), 15); assert.equal(asPerson(10, true), 56);
  for (const q of ['due date', 'due date for taxes', 'due date 1 november', 'pregnancy test', 'dog food', 'dog 5', 'period', 'dog years 50']) is(q, null);
  for (const q of ['normal blood pressure', 'universal donor', 'dog years', 'due date calculator', 'how much water should i drink']) assert.equal(instant(q, DAY).kind, 'basic', q);
});
test('the days of a cycle, from the first day of the last period', () => {
  const is = (q, want) => assert.equal(stages(q, DAY)?.answer ?? null, want, q), all = q => { const v = stages(q, DAY); return [v.ask, ...v.lines].filter(Boolean).join(' '); };
  // Thursday, 24 December 2026. A cycle of 28 days from 10 December ends on 7 January, 16 days before that is 22 December and 10 days before it 28 December.
  is('ovulation last period 10 December', 'Ovulation: December 22 to December 28'); is('ovulation calculator last period 10 december cycle 30', 'Ovulation: December 24 to December 30'); is('ωορρηξία τελευταία περίοδος 10 Δεκεμβρίου κύκλος 30', 'Ωορρηξία: 24 Δεκεμβρίου έως 30 Δεκεμβρίου'); is('when is my next period last period 5 december', 'Around Saturday, January 2'); is('επόμενη περίοδος τελευταία περίοδος 4 Δεκεμβρίου', 'Γύρω στην 1 Ιανουαρίου');
  assert.match(all('ovulation last period 10 December'), /cycle of 28 days.*from December 15 on.*around Thursday, January 7.*does not protect/); assert.match(all('fertile days last period 1 November'), /so this is the next cycle/); assert.deepEqual(cycleOf('2026-12-10'), { next: '2027-01-07', from: '2026-12-22', to: '2026-12-28', fertile: '2026-12-15' });
  is('ovulation calculator', '10 to 16 days before the next period'); is('γόνιμες μέρες', '10 έως 16 ημέρες πριν από την επόμενη περίοδο'); assert.match(all('next period calculator'), /28 days|estimate/);
  for (const q of ['ovulation', 'ωορρηξία', 'ovulation test', 'ovulation symptoms', 'ovulation last period 10 December cycle 50', 'ovulation last period 10 June', 'ελληνιστική περίοδος', 'next period of history', 'fertile soil']) is(q, null);
  assert.equal(instant('ovulation calculator', DAY).kind, 'basic');
});
