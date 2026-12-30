import test from 'node:test'; import assert from 'node:assert/strict'; import { between, closesOn, daysBack, files, insiderWeeks, letterOf, quarterEnd, weekly, weekOf, weeks, yearOf, houseRows } from '../stock-trends/year.js'; import { Moves } from '../stock-trends/puts.js'; import { tellSold } from '../stock-trends/sales.js';
const E = ['2026-01-09', '2026-01-16', '2026-01-23', '2026-01-30'];
test('year: weeks end on the last day, and each takes the last price printed in it', () => {
  assert.deepEqual(weeks(12), [1, 6, 11]); assert.deepEqual(weekly([1, 2, 3, 0, 4, 0, 0, 0, 0, 0, 0, 0]), [2, 4, 0]); assert.deepEqual(weekly([]), []); assert.deepEqual(weekly([0, 123.456, 0, 0, 0, 0, 0]), [123.5, 0]);
});
test('year: weekly closes on other weeks take the first week that ends on the day or later', () => { assert.deepEqual(closesOn(['2026-01-07', '2026-01-16', '2026-02-06'], [{ weeks: E, v: { ABC: [1, 2, 3, 4] } }, { weeks: E, v: { XYZ: [5, 0, 7, 8] } }]), { ABC: [1, 2, 0], XYZ: [5, 0, 0] }); });
test('year: a day belongs to the week that ends on it or after it', () => { assert.equal(weekOf(E, '2026-01-09'), 0); assert.equal(weekOf(E, '2026-01-10'), 1); assert.equal(weekOf(E, '2026-01-03'), 0); assert.equal(weekOf(E, '2026-01-02'), -1); assert.equal(weekOf(E, '2026-01-31'), -1); assert.equal(weekOf([], '2026-01-31'), -1); });
const set = rows => ({ submissions: [...new Set(rows.map(r => r[0]))].map(id => ({ ACCESSION_NUMBER: id, DOCUMENT_TYPE: '4', FILING_DATE: '15-JAN-2026', ISSUERTRADINGSYMBOL: 'NYSE: ABC', ISSUERNAME: 'Sample' })), owners: [...new Set(rows.map(r => r[0]))].map(id => ({ ACCESSION_NUMBER: id, RPTOWNERCIK: 'o' + id[0] })), trades: rows.map(([id, code, d, n, p, left = '1']) => ({ ACCESSION_NUMBER: id, SECURITY_TITLE: 'Common Stock', TRANS_CODE: code, TRANS_SHARES: String(n), TRANS_PRICEPERSHARE: String(p), TRANS_ACQUIRED_DISP_CD: code === 'P' ? 'A' : 'D', TRANS_DATE: d, SHRS_OWND_FOLWNG_TRANS: left })) });
test('year: insider trades add up by week, each person once', () => {
  assert.deepEqual(insiderWeeks(E, [set([['a1', 'P', '12-JAN-2026', 100, 10], ['a2', 'P', '13-JAN-2026', 50, 10], ['b1', 'S', '14-JAN-2026', 10, 11], ['c1', 'S', '29-JAN-2026', 5, 12], ['c2', 'A', '29-JAN-2026', 5, 12], ['d1', 'S', '29-MAR-2026', 5, 12]])]), { ABC: [[1, 1, 1500, 1, 110], [3, 0, 0, 1, 60]] });
});
test('year: a trade told by two filings counts once, two equal ones in one filing twice, and pocket to pocket not at all', () => {
  assert.deepEqual(insiderWeeks(E, [set([['a1', 'S', '12-JAN-2026', 100, 10, '900'], ['b1', 'S', '12-JAN-2026', 100, 10, '900']])]), { ABC: [[1, 0, 0, 1, 1000]] });
  assert.deepEqual(insiderWeeks(E, [set([['a1', 'S', '12-JAN-2026', 100, 10, '900'], ['a1', 'S', '12-JAN-2026', 100, 10, '900']])]), { ABC: [[1, 0, 0, 1, 2000]] }); assert.deepEqual(insiderWeeks(E, [set([['a1', 'S', '12-JAN-2026', 100, 10], ['a1', 'P', '12-JAN-2026', 100, 10]])]), {});
});
test('year: a price that cannot be right leaves the amount out, unless two filings agree on it', () => {
  const v = { ABC: [0, 10, 0, 12] }; assert.deepEqual(insiderWeeks(E, [set([['a1', 'S', '12-JAN-2026', 100, 1000], ['b1', 'S', '13-JAN-2026', 10, 10], ['c1', 'S', '29-JAN-2026', 5, 1]])], v), { ABC: [[1, 0, 0, 2, 100], [3, 0, 0, 1, 0]] });
  assert.deepEqual(insiderWeeks(E, [set([['a1', 'S', '12-JAN-2026', 10, 100], ['b1', 'S', '13-JAN-2026', 10, 102], ['c1', 'S', '20-JAN-2026', 10, 11]])], v), { ABC: [[1, 0, 0, 2, 2020], [2, 0, 0, 1, 110]] });
});
const W = Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(2026, 0, 9 + 7 * i)).toISOString().slice(0, 10)), price = [0, 10, 11, 0, 13, 12, 9, 10, 11, 12, 14, 12.5];
test('year: the page gets one list from the first price on, with the trades of both groups', () => {
  const f = files(W, { ABC: price, BRKB: price }, { ABC: [[2, 1, 500, 0, 0]], ZZZ: [[1, 1, 1, 0, 0]] }); assert.deepEqual(Object.keys(f), ['A', 'B']); assert.deepEqual(Object.keys(f.A.i), ['ABC']); const g = files(W, { ABC: price }, { ZZZ: [[1, 1, 1, 0, 0]], ZZY: [[1, 1, 1, 0, 0]] }, '', {}, {}, { ZZZ: price }); assert.deepEqual([Object.keys(g), g.Z.v, Object.keys(g.Z.i)], [['A', 'Z'], {}, ['ZZZ']], 'trades of a share whose prices stand in another file stay'); assert.equal(letterOf('BRK.B'), 'B');
  const y = yearOf(f.A, 'ABC', [{ t: 'ABC', b: 1, d: W[5], who: 'One' }, { t: 'ABC', b: 1, d: W[5], who: 'One' }, { t: 'ABC', b: 0, d: W[5], who: 'Two' }, { t: 'XYZ', b: 0, d: W[5], who: 'Two' }, { t: 'ABC', b: 0, d: '2020-01-01', who: 'Two' }]);
  assert.equal(y.list.length, 11); assert.equal(y.from.price, 10); assert.equal(y.to.price, 12.5); assert.equal(y.change, 0.25); assert.equal(y.low.price, 9); assert.equal(y.high.price, 14); assert.deepEqual(y.list[1].insiders, { buyers: 1, bought: 500, sellers: 0, sold: 0, set: 0 }); assert.deepEqual(y.list[4].house, { bought: ['One'], sold: ['Two'] });
  assert.equal(between(y.list, 2), 12); assert.ok(yearOf(f.B, 'BRK-B')); assert.equal(yearOf(f.A, 'NONE'), null); assert.equal(yearOf(null, 'ABC'), null); assert.equal(yearOf(files(W, { FEW: price.map((p, i) => (i < 4 ? p : 0)) }, {}).F, 'FEW'), null); assert.equal(yearOf(f.A, 'constructor'), null);
});
test('year: what was collected daily goes on where the last quarterly set ends, and the weeks between are marked', () => {
  assert.deepEqual(['2026q1', '2026q2', '2026q3', '2025q4'].map(quarterEnd), ['2026-03-31', '2026-06-30', '2026-09-30', '2025-12-31']);
  const f = files(W, { ABC: price.map(p => p || 10) }, { ABC: [[2, 1, 500, 0, 0]] }, '2026-02-10').A, day = (f, d, b, o, v) => ({ f, d, b, o, v }), rows = [day('2026-02-05', '2026-02-04', 1, 'One', 5), day('2026-03-10', '2026-03-09', 1, 'One', 100), day('2026-03-11', '2026-03-10', 1, 'One', 50), day('2026-03-11', '2026-03-10', 0, 'Two', 70)];
  const y = yearOf(f, 'ABC', [], { since: '2026-03-04', rows }); assert.deepEqual(y.list.filter(x => x.insiders).map(x => [x.day, x.insiders.buyers, x.insiders.bought, x.insiders.sellers, x.insiders.sold]), [[W[2], 1, 500, 0, 0], [W[9], 1, 150, 1, 70]]);
  assert.deepEqual(y.list.filter(x => x.dark).map(x => x.day), ['2026-02-13', '2026-02-20', '2026-02-27', '2026-03-06']); assert.equal(yearOf(f, 'ABC').list.filter(x => x.dark).length, 7); assert.ok(yearOf({ ...f, till: undefined }, 'ABC').list.every(x => !x.dark));
});
test('year: the collector gets the weeks from the price files', () => {
  const days = Array.from({ length: 251 }, (_, i) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10).replace(/-/g, '')), m = new Moves(); m.add(days.map((d, i) => `${d}|A1|AAA|10|SAMPLE CO|${i % 2 ? 20.2 : 20}`).join('\n')); const { year } = m.done(); assert.equal(year.weeks.length, 50); assert.equal(year.weeks.at(-1), '2026-09-07'); assert.equal(year.v.AAA.length, 50); assert.ok(year.v.AAA.every(p => p === 20 || p === 20.2));
});
test('year: a week says how much of its sales nobody chose on that day', () => {
  const s = set([['a1', 'S', '12-JAN-2026', 100, 10], ['b1', 'S', '13-JAN-2026', 50, 10], ['b1', 'S', '14-JAN-2026', 30, 10], ['c1', 'S', '14-JAN-2026', 10, 10], ['d1', 'P', '14-JAN-2026', 7, 10], ['e1', 'S', '29-JAN-2026', 5, 12]]), note = (i, n) => { s.trades[i].TRANS_SHARES_FN = n; };
  note(0, 'F1'); note(1, 'F1,F2'); note(4, 'F1'); const foot = [['a1', 'F1', 'Shares sold to cover withholding taxes upon vesting.'], ['b1', 'F1', 'Weighted average price of multiple transactions.'], ['b1', 'F2', 'Under a Rule 10b5-1 trading plan adopted in May.'], ['d1', 'F1', 'Paid to cover taxes.'], ['x1', 'F1', 'Nothing of this.']].map(([a, f, t]) => ({ ACCESSION_NUMBER: a, FOOTNOTE_ID: f, FOOTNOTE_TXT: t }));
  tellSold(s.trades, foot, new Set(['c1', 'd1'])); assert.deepEqual(s.trades.map(t => t.way), ['t', 'd', '', 'd', undefined, ''], 'a footnote of another person or of a purchase does not count, and the box does');
  const w = insiderWeeks(E, [s]); assert.deepEqual(w, { ABC: [[1, 1, 70, 3, 1900, 1600], [3, 0, 0, 1, 60]] }); const f = files(W, { ABC: price }, w).A; assert.deepEqual(yearOf(f, 'ABC').list.filter(x => x.insiders).map(x => [x.insiders.sold, x.insiders.set]), [[1900, 1600], [60, 0]]);
  const row = (o, x) => ({ f: '2026-03-11', d: '2026-03-10', b: 0, o, v: 100, ...x }), y = yearOf({ ...f, till: '2026-02-10' }, 'ABC', [], { since: '2026-03-04', rows: [row('A', { w: 't' }), row('B', { w: '' }), row('C', { x: 1 })] }); assert.deepEqual([y.list.at(-3).insiders?.sold ?? y.list.find(x => x.insiders?.sellers === 3).insiders.sold, y.list.find(x => x.day >= '2026-03-10').insiders.set], [300, 200]);
});

test('the day of each price: how many trading days before the end of its week it was printed', () => {
  const a = [1, 2, 3, 0, 4, 0, 0, 0, 0, 0, 0, 0]; assert.equal(daysBack(a), '02-'); assert.equal(daysBack([]), ''); assert.equal(daysBack([0, 7, 0, 0, 0, 0, 0]), '0-'); assert.deepEqual([...daysBack(a)].map(x => x !== '-'), weekly(a).map(x => x > 0), 'a day for every price and for nothing else');
  const f = files(W, { ABC: price, ABD: price }, {}, '2026-02-10', { ABC: '0123' }).A; assert.deepEqual(f.b, { ABC: '0123' }); assert.ok(yearOf(f, 'ABD'), 'a share without its days is drawn as before');
  // From the files of the SEC, where a price belongs to the trading day before the one of its line. The second share is printed on two days of every five.
  const m = new Moves(), days = Array.from({ length: 251 }, (_, i) => new Date(Date.UTC(2026, 0, 2 + i)).toISOString().slice(0, 10).replaceAll('-', '')), line = (d, id, t, i) => `${d}|${id}|${t}|1|MADE UP|${i % 2 ? '20.20' : '20.00'}`; m.add([...days.map((d, i) => line(d, '000000001', 'EVERY', i)), ...days.map((d, i) => line(d, '000000002', 'SOME', i >> 1)).filter((_, i) => i % 5 === 1 || i % 5 === 3)].join('\n'));
  const y = m.done().year; assert.equal(y.weeks.length, 50); assert.equal(y.b.EVERY, '0'.repeat(50)); assert.equal(y.b.SOME, '2'.repeat(50)); assert.equal(y.v.SOME.length, 50);
});

test('reports of House members read today join those of the year, and each counts once', () => {
  const year = [{ filings: { a: { name: 'Sample One', rows: [['AAA', 1, '2026-11-02', 1001]] }, b: { name: 'Sample Two', rows: [['BBB', 0, '2026-11-03', 1001]] }, c: { gone: 1 } } }, null];
  const t = (ticker, side, kind) => ({ ticker, side, kind, date: '2026-12-10', lo: 1001 }), daily = { filings: { b: { name: 'Sample Two', trades: [t('BBB', 'Sell', 'ST')] }, d: { name: 'Sample Three', trades: [t('CCC', 'Buy', 'ST'), t('CCC', 'Buy', 'OP'), t('CCC', 'Exchange', 'ST'), t(null, 'Buy', 'ST'), t('DDD', 'Buy', null)] } } };
  assert.deepEqual(houseRows(year, daily).map(r => [r.t, r.b, r.d, r.who]), [['AAA', 1, '2026-11-02', 'Sample One'], ['BBB', 0, '2026-12-10', 'Sample Two'], ['CCC', 1, '2026-12-10', 'Sample Three'], ['DDD', 1, '2026-12-10', 'Sample Three']]);
  assert.deepEqual(houseRows(year, null).map(r => r.t), ['AAA', 'BBB']);
});
