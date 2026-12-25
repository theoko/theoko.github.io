import test from 'node:test';
import assert from 'node:assert/strict';
import { birthday, choose, odds, sums, tries } from '../tsearch/odds.js';
import { grades, rank, SCALES } from '../tsearch/grades.js';
import { instant } from '../tsearch/instant.js';
import { chores } from '../tsearch/chores.js';

const near = (a, b, d = 1e-9) => assert.ok(Math.abs(a - b) < d, `${a} is not ${b}`);
const says = (q, re) => { const v = odds(q); assert.ok(v, `no answer: ${q}`); assert.match(`${v.ask} | ${v.answer}`, re, q); };
/** Every roll of `n` dice, counted one by one: the slow way, to check the quick one. */
const rolls = n => (n ? rolls(n - 1).flatMap(r => [1, 2, 3, 4, 5, 6].map(x => [...r, x])) : [[]]);

test('the counts agree with counting every case one by one', () => {
  assert.equal(choose(52, 5), 2598960); assert.equal(choose(45, 5) * 20, 24435180); assert.equal(choose(69, 5) * 26, 292201338);
  for (const n of [1, 2, 3]) { const all = rolls(n); for (let s = n; s <= 6 * n; s++) assert.equal(sums(n, s), all.filter(r => r.reduce((a, b) => a + b, 0) === s).length, `${n} dice, sum ${s}`); }
  const four = rolls(4), share = ([good, all]) => good / all, sixes = r => r.filter(x => x === 6).length;
  for (let k = 0; k <= 4; k++) { near(share(tries(4, k, 1, 6, false)), four.filter(r => sixes(r) === k).length / four.length); near(share(tries(4, k, 1, 6, true)), four.filter(r => sixes(r) >= k).length / four.length); }
  assert.ok(birthday(22) < 0.5 && birthday(23) > 0.5); near(birthday(23), 0.5072972, 1e-6);
});

test('dice, coins, cards and lotteries in words', () => {
  says('probability of rolling a 6', /16\.67%, 1 in 6$/); says('probability of getting at least one 6 in 4 rolls', /51\.77%/); says('what are the chances of flipping heads 7 times in a row', /1 in 128$/);
  says('odds of winning powerball', /1 in 292,201,338$/); says('πιθανότητες τζόκερ', /1 στις 24\.435\.180$/); says('πιθανότητα εξάρες', /1 στις 36$/);
});

test('a likely thing is not written as "1 in 1.2"', () => { const v = odds('probability of getting at least one 6 in 10 rolls'); assert.match(v.answer, /^83\.85%$/); });

test('odds of other things are not counted here', () => {
  for (const q of ['probability of rain', 'odds ratio', 'election odds', 'probability of pregnancy', 'πιθανότητα βροχής', 'πιθανότητες εκλογές', 'dice', 'coin', 'powerball']) assert.equal(odds(q), null, q);
});

test('a mark belongs to exactly one row, and the rows run from the top down to nothing', () => {
  for (const [k, s] of Object.entries(SCALES)) { for (let i = 1; i < s.rows.length; i++) assert.ok(s.rows[i][0] < s.rows[i - 1][0], k); assert.equal(s.rows[0][1], s.max, k); }
  assert.equal(rank('us', 85)[2], 'B'); assert.equal(rank('us', 89.5)[2], 'B'); assert.equal(rank('us', 90)[2], 'A'); assert.equal(rank('us', 65.5)[2], 'F'); assert.equal(rank('us', 101), null);
  assert.equal(rank('uni', 8.5)[3], 'Άριστα'); assert.equal(rank('uni', 8.49)[3], 'Λίαν καλώς'); assert.equal(rank('gym', 18.5)[3], 'Άριστα'); assert.equal(rank('lyk', 18)[3], 'Λίαν καλώς');
});

test('marks in words, and nothing for a bare word or a class at school', () => {
  assert.equal(grades('letter grade 85').answer, 'B'); assert.match(grades('what is a 2:1').answer, /60 to 70%/); assert.match(grades('uk degree classification').answer, /70% and above.*2:1.*2:2.*Third/);
  assert.match(grades('άριστα πανεπιστήμιο').answer, /8,5 έως 10/); assert.match(grades('άριστα γυμνάσιο').answer, /18,5 έως 20/); assert.equal(grades('βαθμός 17 στο λύκειο').answer, 'Λίαν καλώς');
  for (const q of ['grade 5', 'grade 10 math', 'άριστα', 'καλά', 'πολύ καλά', 'is 5 a prime', 'letter grade 850', 'βαθμός 8 κελσίου', 'a grade']) assert.equal(grades(q), null, q);
});

test('the search page asks these files, and the short forms work too', () => {
  const day = '2026-12-24'; assert.equal(instant('probability of rolling a 6', day).kind, 'handy'); assert.equal(instant('letter grade 85', day).kind, 'basic'); assert.equal(instant('probability of rain athens', day).kind, 'skies');
  assert.equal(instant('binary of 25', day).answer, '11001'); assert.equal(chores('unclog toilet').ask, chores('how to unclog a toilet').ask); assert.equal(chores('toilet'), null);
});
