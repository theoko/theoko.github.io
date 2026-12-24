import test from 'node:test';
import assert from 'node:assert/strict';
import { answerSalary, rankSalary, salariesIn, salary } from '../tsearch/salary.js';
import { instant } from '../tsearch/instant.js';

const DAY = '2026-12-24', of = q => { const v = salary(q); return v && [v.rank ? 'list' : v.code, v.year].join(' ').replace(/ 0$/, ''); };
// Made-up numbers in the shape of the answer of Eurostat: Bulgaria has none for the last year.
const GEO = { EU27_2020: 0, BG: 1, DE: 2, EL: 3, FR: 4 }, YEARS = Array.from({ length: 12 }, (_, i) => 2014 + i), json = { id: ['freq', 'unit', 'geo', 'time'], size: [1, 1, 5, 12], value: Object.fromEntries([30000, 5000, 40000, 14000, 35000].flatMap((base, g) => YEARS.map((_, k) => [g * 12 + k, base + k * 1000])).filter(([k]) => k !== 23)), dimension: { geo: { category: { index: GEO } }, time: { category: { index: Object.fromEntries(YEARS.map((y, i) => [y, i])) } } } };

test('which country a question about the average salary means', () => {
  for (const [q, want] of [['average salary greece', 'GR'], ['average salary in germany 2023', 'DE 2023'], ['what is the average salary in spain?', 'ES'], ['greece average salary', 'GR'], ['average monthly salary in france', 'FR'], ['average wage italy per month', 'IT'], ['μέσος μισθός', 'GR'], ['ποιος είναι ο μέσος μισθός στην Κύπρο;', 'CY'], ['μέσος όρος μισθών στην Ελλάδα', 'GR'], ['μέσος μηνιαίος μισθός στην Πορτογαλία', 'PT'], ['average salary by country', 'list'], ['countries with the highest average salary', 'list'], ['χώρες με τον υψηλότερο μέσο μισθό', 'list'], ['μέσος μισθός ανά χώρα 2020', 'list 2020']]) assert.equal(of(q), want, q);
  // A profession, a country outside the Union, the median, no country at all, the lowest pay by law.
  for (const q of ['average salary', 'average salary software engineer greece', 'μέσος μισθός προγραμματιστή', 'average salary usa', 'median salary greece', 'average temperature greece', 'minimum wage greece', 'κατώτατος μισθός']) assert.equal(of(q), null, q);
  assert.equal(instant('average salary greece', DAY).kind, 'salary'); assert.equal(instant('minimum wage greece', DAY).kind, 'wage');
});

test('what the answer of Eurostat says about one country', () => {
  const data = salariesIn(json), gr = answerSalary({ code: 'GR', el: true, year: 0 }, data), de = answerSalary({ code: 'DE', el: false, year: 0 }, data);
  assert.equal(gr.answer, '25.000 €'); assert.equal(gr.when, 'τον χρόνο, 2025'); assert.match(gr.lines[0], /δεκατέσσερις μισθούς είναι 1\.786 € ο καθένας, μοιρασμένα σε δώδεκα μήνες 2\.083 €/); assert.match(gr.lines[1], /Καθαρά .* περίπου 1\.3\d\d €/); assert.match(gr.lines.join(' '), /24\.000 € το 2024 \(\+4,2% από τότε\), 15\.000 € το 2015 \(\+66,7% από τότε\)/); assert.match(gr.lines.join(' '), /Θέση 3 από τις 3 χώρες/);
  assert.equal(de.answer, '€51,000'); assert.match(de.lines[0], /€4,250 a month/); assert.match(de.lines.join(' '), /Place 1 of the 3 countries .* average of the Union is €41,000/); assert.doesNotMatch(de.lines.join(' '), /After tax/);
  // The last year that a country has, another year that was asked for, and one that is not there.
  assert.equal(answerSalary({ code: 'BG', el: false, year: 0 }, data).when, 'a year, 2024'); assert.equal(answerSalary({ code: 'GR', el: false, year: 2016 }, data).answer, '€16,000'); assert.equal(answerSalary({ code: 'GR', el: false, year: 1999 }, data), null); assert.equal(answerSalary({ code: 'NL', el: false, year: 0 }, data), null);
});

test('the list of the Union, and an answer in another shape', () => {
  const data = salariesIn(json), r = rankSalary({ el: false, year: 2024 }, data); assert.equal(r.year, 2024); assert.deepEqual(r.list.map(x => x.code), ['DE', 'FR', 'GR', 'BG']); assert.equal(rankSalary({ el: false, year: 1990 }, data), null);
  for (const bad of [null, {}, { ...json, id: ['unit', 'freq', 'geo', 'time'] }, { ...json, size: [1, 2, 5, 12] }]) assert.throws(() => salariesIn(bad));
});
