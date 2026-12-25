// The days of American income tax, compared with the ones that the IRS gave for the years up to 2027.
import test from 'node:test'; import assert from 'node:assert/strict';
import { due, taxday, ustax } from '../tsearch/ustax.js'; import { instant } from '../tsearch/instant.js';

const NOW = '2026-12-24', ask = (q, now = NOW) => taxday(q, now), all = v => [v.ask, v.answer, ...v.lines].filter(Boolean).join(' ');
test('weekends and the holidays of Washington move the day', () => {
  assert.deepEqual([2022, 2023, 2024, 2025, 2026, 2027, 2028].map(y => due(y, 4)), ['2022-04-18', '2023-04-18', '2024-04-15', '2025-04-15', '2026-04-15', '2027-04-15', '2028-04-18']); assert.equal(due(2025, 6), '2025-06-16'); assert.equal(due(2022, 10), '2022-10-17'); assert.equal(due(2028, 1), '2028-01-18', 'Saturday, Sunday and the Monday of Martin Luther King'); assert.equal(due(2023, 1), '2023-01-17');
});
test('the return, the extension and the four payments', () => {
  for (const [q, answer] of [['tax day 2027', 'Thursday, April 15, 2027'], ['when are taxes due', 'Thursday, April 15, 2027'], ['tax extension deadline 2027', 'Friday, October 15, 2027'], ['when is the next estimated tax payment due', 'Friday, January 15, 2027'], ['q2 estimated tax payment', 'Tuesday, June 15, 2027'], ['estimated tax due dates 2027', '4 payments'], ['πότε είναι η φορολογική δήλωση ΗΠΑ', 'Πέμπτη 15 Απριλίου 2027']]) assert.equal(ask(q)?.answer, answer, q);
  assert.match(all(ask('estimated tax due dates 2027')), /Tuesday, January 18, 2028: September to December/); assert.match(all(ask('tax day 2027')), /returns for 2026.*In 112 days.*October 15, 2027.*not to pay.*abroad have until Tuesday, June 15, 2027/); assert.match(ask('tax day', '2027-04-15').lines[0], /today/); assert.match(all(ask('tax day', '2027-04-16')), /returns for 2027 Tuesday, April 18, 2028/); assert.equal(instant('tax day 2027', NOW).kind, 'basic');
});
test('taxes of other places and of other kinds are something else', () => { for (const q of ['tax', 'income tax', 'tax return greece', 'tax deadline uk', 'road tax due date', 'property tax due date', 'sales tax due', 'due date calculator', 'tax day 2020', 'tax free day', '']) assert.equal(ustax(q) && ask(q), null, q); });
