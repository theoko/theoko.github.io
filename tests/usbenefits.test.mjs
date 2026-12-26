// The days on which Social Security and SSI are paid, worked out by the rule of the Social Security Administration.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paydays, usbenefits } from '../tsearch/usbenefits.js';
import { instant } from '../tsearch/instant.js';

const NOW = '2026-12-26', of = (q, day = NOW) => usbenefits(q, day);
const flat = v => JSON.stringify(v);

test('the days of 2027: Wednesdays by the birthday, and a day earlier when it is no working day', () => {
  const jan = flat(paydays(2027, 1)); for (const d of ['2026-12-31', '2027-01-13', '2027-01-20', '2027-01-27']) assert.ok(jan.includes(d), d);
  for (let m = 1; m <= 12; m++) for (const d of flat(paydays(2027, m)).match(/\d{4}-\d\d-\d\d/g)) assert.ok(![0, 6].includes(new Date(`${d}T12:00:00Z`).getUTCDay()), `${d} is a weekend`);
});
test('the questions people ask', () => {
  assert.match(of('social security payment january 2027').answer, /^January 13, 20 or 27/); assert.match(of('ssi january 2027').answer, /^Thursday, December 31, 2026/); assert.ok(of('social security payment dates 2027'));
  for (const q of ['social security', 'social security number', 'january 2027', 'ssi', 'social security office hours']) assert.equal(of(q), null, q);
});
test('the search page shows it', () => { assert.match(instant('when is social security paid in january 2027', NOW)?.answer ?? '', /January 13/); });
