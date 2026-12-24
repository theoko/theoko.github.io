import test from 'node:test'; import assert from 'node:assert/strict';
import { EVENTS, athletics } from '../tsearch/athletics.js'; import { records } from '../tsearch/records.js'; import { nation } from '../tsearch/nation.js';
const a = q => athletics(q)?.answer, r = q => records(q)?.answer;

test('every event has a record for men and for women, with a mark, a name and a day', () => {
  for (const [k, x] of Object.entries(EVENTS)) for (const v of [x[4], x[5]]) { assert.match(v[0], /^(\d+:)*\d+([.]\d\d)?$/, k); assert.ok(v[1].length, k); assert.ok(/^\d{4}-\d\d-\d\d$/.test(v[3]) && v[3] < '2026-12-25' && !Number.isNaN(Date.parse(v[3])), k + v[3]); }
});
test('world records are asked for in many ways', () => {
  for (const q of ['world record 100m', '100m world record', 'fastest man in the world', 'who is the fastest man alive', 'WR 100 m men']) assert.equal(a(q), '9.58 s, Usain Bolt', q);
  for (const q of ['παγκόσμιο ρεκόρ 100 μέτρων', 'ρεκόρ κόσμου στα 100 μέτρα', 'γρηγορότερος άνθρωπος στον κόσμο']) assert.equal(a(q), '9,58 δευτ., Usain Bolt', q);
  assert.equal(a('women’s 100m world record'), '10.49 s, Florence Griffith Joyner'); assert.equal(a('παγκόσμιο ρεκόρ μαραθωνίου γυναικών'), '2:09:56, Ruth Chepng’etich'); assert.equal(a('marathon world record'), '1:59:30, Sabastian Sawe'); assert.equal(a('half marathon world record'), '56:51, Yomif Kejelcha');
  assert.equal(a('400m hurdles world record'), '45.80 s, Alison dos Santos'); assert.equal(a('110m hurdles world record'), '12.75 s, Ja’Kobe Tharp'); assert.equal(a('παγκόσμιο ρεκόρ επί κοντώ'), '6,31 μ., Armand Duplantis'); assert.equal(a('4x100 world record'), '36.84 s, Jamaica'); assert.equal(a('παγκόσμιο ρεκόρ δέκαθλο'), '9.126 βαθμοί, Kevin Mayer');
  assert.match(athletics('παγκόσμιο ρεκόρ στο μήκος').lines.join(' '), /Mike Powell, Ηνωμένες Πολιτείες, 30 Αυγούστου 1991.*Galina Chistyakova, Σοβιετική Ένωση/);
  for (const q of ['world record', 'marathon', 'high jump', 'olympic record 100m', 'Greek record 100m', 'πανελλήνιο ρεκόρ 100 μέτρα', 'guinness world records', 'longest marathon', 'fastest car', 'world record 50m freestyle', '100 metres']) assert.equal(a(q), undefined, q);
});
test('records of people, films, books and the weather of Greece', () => {
  assert.equal(r('tallest man in the world'), 'Sultan Kösen, 2.51 m'); assert.match(r('ψηλότερη γυναίκα στον κόσμο'), /2,15 μ\./); assert.match(r('oldest person in the world'), /^Naomi Whitehead/); assert.match(r('oldest man in the world'), /^João Marinho Neto/); assert.equal(r('ποιος είναι ο πιο πλούσιος άνθρωπος'), 'Ίλον Μασκ'); assert.equal(r('largest economy in the world'), 'United States');
  assert.equal(r('highest grossing movie'), 'Avatar (2009)'); assert.equal(r('ακριβότερος πίνακας'), 'Salvator Mundi'); assert.equal(r('best selling novel'), 'A Tale of Two Cities'); assert.equal(r('best selling book'), 'The Bible'); assert.match(r('most followed person on instagram'), /^Cristiano Ronaldo/); assert.equal(r('ρεκόρ θερμοκρασίας Ελλάδα'), '48,0 °C');
  // What was known before stays as it was, and a narrower question is left to the pages.
  assert.equal(r('tallest building in the world'), 'Burj Khalifa'); assert.equal(r('oldest animal'), 'The Greenland shark'); assert.equal(r('fastest animal'), 'The peregrine falcon'); for (const q of ['tallest player in the nba', 'best selling book 2025', 'richest person in Greece', 'oldest person in Japan', 'most expensive car']) assert.equal(r(q), undefined, q);
});
test('the richest country goes by GDP per person', () => {
  assert.deepEqual(nation('richest country in the world'), nation('country with the highest gdp per capita in the world')); assert.equal(nation('poorest country in Europe').rank, 'low'); assert.equal(nation('πλουσιότερη χώρα του κόσμου').rank, 'top'); assert.equal(nation('φτωχότερη χώρα στην Ευρώπη').rank, 'low'); assert.equal(nation('πλουσιότερη στον κόσμο'), null); assert.equal(nation('richest country club'), null);
});
