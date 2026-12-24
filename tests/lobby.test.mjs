import test from 'node:test'; import assert from 'node:assert/strict';
import { current, filingName, inHouse, short } from '../stock-trends/lobby.js'; import { parseLobby } from '../stock-trends/parse.js';
const f = (posted, type, amount, o = {}) => ({ id: posted + type + amount, posted, type, amount, period: '2nd Quarter (Apr 1 - June 30)', year: 2026, client: 'SAMPLE OWNERS INC', firm: 'SAMPLE OWNERS, INC.', ...o });

test('a report that was amended later leaves the list, and the amendment says what the first one said', () => {
  const typo = f('2026-12-03', '2nd Quarter - Report', 5338780), right = f('2026-12-10', '2nd Quarter - Amendment', 538780), { list, replaced } = current([right, typo]);
  assert.deepEqual(list.map(x => [x.amount, x.was]), [[538780, 5338780]]); assert.deepEqual(replaced, [typo]);
});
test('the same amount again is no news, and a missing one is not made up', () => {
  assert.equal(current([f('2026-12-10', '2nd Quarter - Amendment', 20000), f('2026-12-03', '2nd Quarter - Report', 20000)]).list[0].was, undefined);
  assert.equal(current([f('2026-12-10', '2nd Quarter - Amendment', null), f('2026-12-03', '2nd Quarter - Report', 20000)]).list[0].was, undefined);
  assert.equal(current([f('2026-12-10', '2nd Quarter - Amendment', 20000), f('2026-12-03', '2nd Quarter - Report', null)]).list[0].was, undefined);
});
test('on one day the amendment comes after the report, in whatever order the list has them', () => {
  const a = f('2026-12-19', '2nd Quarter - Amendment', 30000), r = f('2026-12-19', '2nd Quarter - Report', 20000);
  for (const l of [[a, r], [r, a]]) assert.deepEqual(current(l).list.map(x => [x.type, x.was]), [['2nd Quarter - Amendment', 20000]]);
});
test('of several amendments the newest stands, with the first amount', () => {
  const { list, replaced } = current([f('2026-12-20', '2nd Quarter - Termination Amendment', 3), f('2026-12-19', '2nd Quarter - Amendment', 2), f('2026-12-18', '2nd Quarter - Report', 1)]);
  assert.deepEqual([list.length, list[0].amount, list[0].was, replaced.length], [1, 3, 1, 2]);
});
test('another quarter, year, client or firm, a registration and two reports without an amendment stay', () => {
  const a = f('2026-12-20', '2nd Quarter - Amendment', 1);
  for (const o of [{ period: '1st Quarter (Jan 1 - Mar 31)' }, { year: 2025 }, { client: 'OTHER' }, { firm: 'OTHER' }]) assert.equal(current([a, f('2026-12-01', '2nd Quarter - Report', 5, o)]).replaced.length, 0);
  assert.equal(current([f('2026-12-20', 'Registration - Amendment', null), f('2026-12-01', 'Registration', null)]).replaced.length, 0);
  assert.equal(current([f('2026-12-20', '2nd Quarter - Report', 1), f('2026-12-01', '2nd Quarter - Report', 5)]).replaced.length, 0);
  assert.equal(current([f('2026-12-20', '2nd Quarter - Report', 1), a, f('2026-12-01', '2nd Quarter - Report', 5)]).list.length, 1, 'the amendment of the same day follows');
});
test('names that differ in a comma or a "The" are one filer', () => {
  assert.ok(inHouse({ client: 'SAMPLE COUNCIL', firm: 'The Sample Council' })); assert.ok(inHouse({ client: 'A &AMP; B LLC', firm: 'A & B, LLC' })); assert.ok(!inHouse({ client: 'SAMPLE COUNCIL', firm: 'SAMPLE PARTNERS' })); assert.ok(!inHouse({ client: null, firm: null }));
});
test('the year stands next to the quarter, and a long text ends at a word', () => {
  assert.equal(filingName({ type: '4th Quarter - Report', year: 2025 }), '4th Quarter 2025 - Report'); assert.equal(filingName({ type: 'Registration', year: 2026 }), 'Registration');
  assert.equal(short('public safety, water and more', 16), 'public safety…'); assert.equal(short('public safety', 13), 'public safety');
});
test('a text that stands under every issue is told once, and names are written without HTML signs', () => {
  const [r] = parseLobby({ results: [{ filing_uuid: 'a', client: { name: 'A &AMP; B' }, registrant: { name: 'C &amp; D' }, lobbying_activities: [{ description: 'Medicare policy.' }, { description: 'Medicare  policy.' }, { description: 'Taxes' }, { description: 'Taxes on imports' }, { description: null }] }] });
  assert.deepEqual([r.client, r.firm, r.about], ['A & B', 'C & D', 'Medicare policy. · Taxes on imports']);
});
