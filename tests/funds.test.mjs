import test from 'node:test'; import assert from 'node:assert/strict';
import { quarterOf, reports, Quarter, split, compare, packFunds, unpackFunds, isTicker, spelling, KNOWN } from '../stock-trends/funds.js';
const sub = (acc, cik, day, type = '13F-HR', period = '30-SEP-2026') => ({ ACCESSION_NUMBER: acc, CIK: cik, FILING_DATE: day, SUBMISSIONTYPE: type, PERIODOFREPORT: period }), cover = (acc, name, kind = '') => ({ ACCESSION_NUMBER: acc, FILINGMANAGER_NAME: name, AMENDMENTTYPE: kind });
const row = (acc, id, shares, price, o = {}) => ({ ACCESSION_NUMBER: acc, CUSIP: id, NAMEOFISSUER: 'MADE UP INC', TITLEOFCLASS: 'COM', SSHPRNAMT: String(shares), VALUE: String(Math.round(shares * price)), SSHPRNAMTTYPE: 'SH', PUTCALL: '', ...o });
/** A quarter in which manager i, called m<i>, holds what own(i) says: { number: [shares, price] }. */
function quarter(n, own, { key, names = {}, extra = {} } = {}) { const q = new Quarter({ of: new Map(Array.from({ length: n }, (_, i) => ['a' + i, i])), managers: Array.from({ length: n }, (_, i) => ({ id: String(i), name: names[i] || 'Sample ' + i })) }, key); for (let i = 0; i < n; i++) for (const [id, [s, p]] of Object.entries(own(i))) q.add(row('a' + i, id, s, p, extra[id])); return q.done(); }

test('funds: the last full report counts, later additions join it, other quarters and notices do not', () => {
  const submissions = [sub('1', '0000000007', '10-NOV-2026'), sub('2', '7', '12-NOV-2026', '13F-HR/A'), sub('3', '7', '13-NOV-2026', '13F-HR/A'), sub('4', '8', '11-NOV-2026'), sub('5', '9', '11-NOV-2026', '13F-NT'), sub('6', '8', '12-NOV-2026', '13F-HR', '30-JUN-2026')], covers = [cover('1', 'Sample A'), cover('2', 'Sample A', 'RESTATEMENT'), cover('3', 'Sample A', 'NEW HOLDINGS'), cover('4', 'Sample B'), cover('5', 'Sample C'), cover('6', 'Sample B')];
  assert.equal(quarterOf(submissions), '2026-09-30'); const r = reports({ submissions, covers }, '2026-09-30'); assert.deepEqual([...r.of], [['2', 0], ['3', 0], ['4', 1]]); assert.deepEqual(r.managers, [{ id: '7', name: 'Sample A' }, { id: '8', name: 'Sample B' }]);
});
test('funds: options and bonds are left out, reports in thousands are read as such, a misprint is dropped', () => {
  const q = new Quarter({ of: new Map([['a', 0], ['b', 1], ['c', 2], ['d', 3], ['e', 4]]), managers: [0, 1, 2, 3, 4].map(i => ({ id: String(i), name: 'x' })) });
  q.add(row('a', '111111111', 10, 50)); q.add(row('a', '111111111', 5, 50)); q.add(row('b', '111111111', 100, 51)); q.add(row('c', '111111111', 1000, 0.05)); q.add(row('d', '111111111', 7, 5000)); q.add(row('e', '111111111', 100, 50)); q.add(row('b', '111111111', 9, 50, { PUTCALL: 'Put' })); q.add(row('b', '222222222', 9, 50, { SSHPRNAMTTYPE: 'PRN' })); q.add(row('z', '111111111', 9, 50)); q.done();
  const s = q.shares.get('111111111'); assert.deepEqual([...s.own], [[0, 15], [1, 100], [2, 1000], [4, 100]]); assert.equal(q.odd, 1); assert.equal(q.shares.size, 1); assert.equal(q.worth[2], 1000 * s.price); assert.ok(s.price >= 50 && s.price <= 51);
});
test('funds: a split is no purchase and a sale is no split', () => {
  assert.equal(split([[10, 40], [20, 80], [5, 20], [7, 28], [9, 12]]), 4); assert.equal(split([[100, 10], [200, 20], [50, 5], [70, 7], [90, 9]]), 0.1); assert.equal(split([[10, 11], [20, 20], [5, 5], [7, 9], [9, 30]]), 1); assert.equal(split([[10, 20], [10, 20]]), 1, 'too few to tell'); assert.equal(split([[10, 21], [10, 28], [10, 24], [10, 18], [10, 35]]), 1, 'everyone bought, each a different amount');
  const a = quarter(30, () => ({ 111111111: [100, 400] })), b = quarter(30, i => ({ 111111111: [i === 3 ? 300 : 400, 100] })), r = compare(a, b).rows[0]; assert.deepEqual(r.all, { own: 30, was: 30, opened: 0, closed: 0, added: 0, cut: 1 }); assert.ok(Math.abs(r.change + 100 / 12000) < 1e-9);
});
test('funds: only managers that reported twice count, and a company keeps its row under a new number', () => {
  const key = c => ({ 111111111: 'AAA', 111111222: 'AAA' })[c] || c, a = quarter(30, i => (i < 20 ? { 111111111: [100, 10] } : { 333333333: [1, 10] }), { key }), b = quarter(40, i => (i < 15 ? { 111111222: [i ? 100 : 200, 10] } : i < 19 ? { 333333333: [1, 10] } : { 111111222: [50, 10] }), { key }), r = compare(a, b), x = r.rows.find(x => x.k === 'AAA');
  assert.equal(r.managers, 30); assert.deepEqual(x.all, { own: 26, was: 20, opened: 10, closed: 4, added: 1, cut: 1 });
});
test('funds: stock pickers are counted on their own, funds are told from companies, known funds show what is new and gone', () => {
  const ids = l => Object.fromEntries(l.map(i => [String(100000000 + i), [1e6, 30]])), some = [1, 2, 3, 4, 5, 6], wide = Array.from({ length: 80 }, (_, i) => i + 1), names = { 0: 'BERKSHIRE HATHAWAY INC' }, extra = { 100000002: { NAMEOFISSUER: 'ISHARES TR', TITLEOFCLASS: 'CORE S&P500 ETF' } };
  const a = quarter(40, i => ids(i < 4 ? some : wide), { names, extra }), b = quarter(40, i => ({ ...ids(i < 4 ? [2, 3, 4, 5, 6, 7] : wide), ...(i ? {} : { 100000003: [2e6, 30] }) }), { names, extra }), c = compare(a, b); assert.equal(c.pickers, 4);
  const at = n => c.rows.find(r => r.k === String(100000000 + n)); assert.deepEqual(at(1).few, { own: 0, was: 4, opened: 0, closed: 4, added: 0, cut: 0 }); assert.deepEqual(at(7).few, { own: 4, was: 0, opened: 4, closed: 0, added: 0, cut: 0 }); assert.equal(at(7).all.own, 40); assert.equal(at(2).fund, true); assert.equal(at(3).fund, false);
  const u = unpackFunds(JSON.parse(JSON.stringify(packFunds(c)))), k = u.known[0]; assert.equal(k.label, 'Berkshire Hathaway'); assert.equal(k.count, 6); assert.equal(k.fresh, 1); assert.deepEqual([k.hold[0].k, k.hold[0].change], ['100000003', 1]); assert.equal(k.hold.find(x => x.change === 'new').k, '100000007'); assert.deepEqual(k.out.map(x => x.k), ['100000001']); assert.deepEqual(u.by.get('100000001').few, at(1).few); assert.equal(u.shares.length, c.rows.length);
});
test('funds: a known fund is found by the name it files under, and a ticker is not a number', () => {
  const find = n => KNOWN.filter(x => x[1].test(n)).map(x => x[0]); for (const [n, l] of [['BERKSHIRE HATHAWAY INC', 'Berkshire Hathaway'], ['DME Capital Management, LP', 'Greenlight'], ['BILL & MELINDA GATES FOUNDATION TRUST', 'Gates Foundation Trust'], ['Dodge & Cox', 'Dodge & Cox']]) assert.deepEqual(find(n), [l]); assert.deepEqual(find('Sample Berkshire Advisors'), []);
  assert.ok(isTicker('AAPL')); assert.ok(!isTicker('037833100'));
});

test('tickers are spelled as in the list of companies', () => {
  const s = spelling(['BRK-B', 'AAPL', 'AB', 'A-B']); assert.deepEqual(['BRKB', 'AAPL', 'AB', 'ZZZ'].map(s), ['BRK-B', 'AAPL', 'AB', 'ZZZ']);
  assert.deepEqual(['BRK-B', 'V', '084670108'].map(isTicker), [true, true, false]);
});
