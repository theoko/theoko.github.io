import test from 'node:test'; import assert from 'node:assert/strict'; import { OLD, lag, oldOnes, oldWords, timely } from '../stock-trends/late.js'; import { leaning } from '../stock-trends/market.js'; import { congressSays } from '../stock-trends/glance.js'; import { events } from '../stock-trends/following.js';
const t = (name, date, filed = '2026-12-22', x = {}) => ({ name, date, filed, ticker: 'AXL', asset: 'Applex Inc.', side: 'Buy', ...x }), day = n => new Date(Date.parse('2026-12-22') - n * 864e5).toISOString().slice(0, 10);
test('how old a trade was when it was reported', () => {
  assert.equal(lag(t('A', '2026-11-22')), 30); assert.equal(lag(t('A', '2026-12-22')), 0); for (const d of [undefined, '', '2028-01-02', 'no day']) assert.equal(lag(t('A', d)), null, String(d));
  assert.ok(timely(t('A', day(OLD)))); assert.ok(!timely(t('A', day(OLD + 1)))); assert.ok(timely(t('A', undefined)), 'nothing says that it is old');
});
test('the old trades of a list in words', () => {
  const many = Array.from({ length: 1200 }, (_, i) => t('Sam Sample', day(100 + i))), l = [t('Ann Other', day(20)), t('Ann Other', day(200)), ...many]; assert.deepEqual([oldOnes(l).n, oldOnes(l).top.name, oldOnes(l).top.n, oldOnes(l).first], [1201, 'Sam Sample', 1200, day(1299)]); assert.equal(oldOnes([t('A', day(20))]), null); assert.equal(oldWords([t('A', day(20))]), '');
  assert.equal(oldWords(l), '1,201 of them had been made more than 90 days before, 1,200 of these in one report by Sam Sample, back to June 2023.'); assert.equal(oldWords([t('A', day(20)), t('A', day(200)), t('B', day(201))]), '2 of them had been made more than 90 days before, back to June 2026.', 'two reports, and none has most of them');
  assert.equal(oldWords([t('A', day(20)), t('A', day(200)), t('A', day(201))]), '2 of them had been made more than 90 days before, all of these in one report by A, back to June 2026.'); assert.equal(oldWords([t('A', day(200))]), 'It had been made more than 90 days before, back to June 2026.');
});
test('one report that brings up years counts for nothing that members do now', () => {
  const l = [t('One', day(20)), t('Two', day(30)), t('Three', day(10), undefined, { side: 'Sale' }), t('Late', day(900)), t('Late', day(800), undefined, { side: 'Sale' })], [x] = leaning([], l); assert.deepEqual([x.houseUp, x.houseDown, x.n], [2, 1, 3]); assert.deepEqual(leaning([], [t('Late', day(900)), t('Later', day(900)), t('Latest', day(900))]), []);
  assert.equal(congressSays([...l, t('Late', day(900), undefined, { ticker: 'BET' }), t('One', day(9), undefined, { ticker: 'BET' })]), '4 House members reported 7 trades in two weeks. 3 of them had been made more than 90 days before, all of these in one report by Late, back to July 2024. Reported by the most members: AXL (3).');
});
test('titles that the index of the House puts into a name are not shown', () => { const [e] = events([{ k: 1, t: 'AXL' }], { house: { 7: { name: 'Sam Ms Sample', district: 'XX01', filed: '2026-12-22', year: 2026, trades: [{ ticker: 'AXL', side: 'Buy', date: day(5), lo: 1001, hi: 15000 }] } } }); assert.match(e.text, /^Sam Sample \(XX01\) bought/); });
