// The minimum wage of the United States: by state, by town and the federal one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FEDERAL, PAID, SAME, TOWNS, stateIn, uswage } from '../tsearch/uswage.js';
import { instant } from '../tsearch/instant.js';

const NOW = '2026-12-26', of = (q, home = 'GR', day = NOW) => uswage(q, day, home), a = (q, home, day) => of(q, home, day)?.answer;

test('every state is there once, and no amount is below the federal one or goes down', () => {
  assert.equal(FEDERAL, 7.25); const all = [...Object.keys(PAID), ...SAME]; assert.equal(new Set(all).size, all.length); assert.ok(all.length >= 51, `${all.length}`);
  for (const [k, [now, next = now]] of Object.entries(PAID)) { assert.ok(now > FEDERAL, k); assert.ok(next >= now, k); }
  assert.ok(Object.keys(TOWNS).length >= 5);
});
test('a state by its name, in both languages, for this year and for the next', () => {
  assert.equal(a('minimum wage california 2027'), '$17.40 an hour'); assert.equal(a('minimum wage florida'), '$15.00 an hour'); assert.match(a('minimum wage new york 2027'), /^\$17\.00 in and around New York City, \$16\.00 elsewhere$/);
  assert.equal(a('minimum wage georgia'), '$7.25 an hour'); assert.match(of('κατώτατος μισθός νέα υόρκη').ask, /Νέα Υόρκη/); assert.ok(!/[A-Za-z]{4}/.test(of('κατώτατος μισθός νέα υόρκη').lines.join(' ').replace(/https?:\S+/g, '')), 'no English in a Greek answer');
  for (const q of ['minimum wage new jersey', 'minimum wage new mexico', 'minimum wage new hampshire', 'minimum wage new york']) assert.match(of(q).ask, /New (?:Jersey|Mexico|Hampshire|York)/, q);
});
test('the federal one, the list and the highest', () => { assert.equal(a('federal minimum wage'), '$7.25 an hour'); assert.match(a('minimum wage by state 2027'), /^\$7\.25 to \$18\.40 an hour$/); assert.ok(of('which state has the highest minimum wage')); });
test('without a place only for a visitor in the United States, and never for another country or another kind of wage', () => {
  assert.equal(a('minimum wage 2027', 'US'), '$7.25 an hour'); assert.equal(of('minimum wage 2027'), null); assert.equal(of('κατώτατος μισθός 2027'), null);
  for (const q of ['minimum wage germany 2027', 'minimum wage greece', 'minimum wage uk', 'tipped minimum wage florida', 'average salary california', 'california', 'minimum']) assert.equal(of(q, 'US'), null, q);
});
test('states are found inside a sentence and not inside a word', () => { assert.ok(stateIn('texas')); assert.ok(!stateIn('texture')); });
test('the search page shows it', () => { assert.equal(instant('minimum wage texas', NOW)?.answer, '$7.25 an hour'); assert.equal(instant('minimum wage in ireland', NOW)?.kind, 'wage'); });
