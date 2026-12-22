import test from 'node:test'; import assert from 'node:assert/strict';
import { tsv, isoDate, cleanTicker, purchases, Prices, unsplit, misprints, outcomes, pick, stats, curve, drawdown, filled, answer, pack, unpack } from '../stock-trends/backtest.js';
const weekdays = n => { const out = []; let t = Date.UTC(2025, 0, 2); while (out.length < n) { const d = new Date(t); if (d.getUTCDay() % 6) out.push(d.toISOString().slice(0, 10).replace(/-/g, '')); t += 864e5; } return out; };
/** Rows as the SEC prints them. at(t, i) is the close of trading day i, printed on the next settlement day. */
const book = (days, syms, at, id = t => t.padEnd(9, '1')) => { const p = new Prices(new Set(syms)); let s = 'SETTLEMENT DATE|CUSIP|SYMBOL|QUANTITY (FAILS)|DESCRIPTION|PRICE\r\n'; for (let i = 0; i < days.length; i++) for (const t of syms) { const v = at(t, Math.max(0, i - 1)); if (v !== null) s += `${days[i]}|${id(t, i - 1)}|${t}|10|MADE UP INC|${v}\r\n`; } p.add(s + 'Trailer record count 1\r\n'); return p.done(); };
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} is not ${b}`);
test('backtest: rows are read by column name, dates and hand-typed tickers are put right', () => {
  assert.deepEqual([...tsv('B\tA\tC\r\n1\t2\t3\r\n4\t5\t6', ['A', 'C'])], [{ A: '2', C: '3' }, { A: '5', C: '6' }]); assert.throws(() => [...tsv('A\n1', ['Z'])]);
  assert.equal(isoDate('05-NOV-2026'), '2026-11-05'); assert.equal(isoDate('soon'), ''); for (const [x, y] of [['NYSE: abc', 'ABC'], ['BRK.B', 'BRKB'], ['ABC, ABCW', 'ABC'], ['N/A', ''], ['none', ''], ['Nasdaq:XYZ', 'XYZ']]) assert.equal(cleanTicker(x), y, x);
});
const sub = (a, d, t = 'AAA') => ({ ACCESSION_NUMBER: a, FILING_DATE: d, DOCUMENT_TYPE: '4', ISSUERNAME: 'Aaa Inc', ISSUERTRADINGSYMBOL: t }), own = (a, id, r = 'Director', title = '') => ({ ACCESSION_NUMBER: a, RPTOWNERCIK: id, RPTOWNER_RELATIONSHIP: r, RPTOWNER_TITLE: title }), buy = (a, n, p, code = 'P') => ({ ACCESSION_NUMBER: a, SECURITY_TITLE: 'Common Stock', TRANS_CODE: code, TRANS_SHARES: String(n), TRANS_PRICEPERSHARE: String(p), TRANS_ACQUIRED_DISP_CD: code === 'S' ? 'D' : 'A' });
test('backtest: only open-market purchases of officers and directors count, and buyers add up over 30 days', () => {
  const l = purchases({ submissions: [sub('1', '02-JAN-2025'), sub('2', '10-JAN-2025'), sub('3', '10-JAN-2025'), sub('4', '10-MAR-2025'), sub('5', '10-MAR-2025')], owners: [own('1', 'x'), own('2', 'y', 'Officer', 'Chief Executive Officer'), own('3', 'z'), own('4', 'x'), own('5', 'w', 'TenPercentOwner')], trades: [buy('1', 20000, 10), buy('2', 9000, 10), buy('3', 2000, 10), buy('4', 20000, 10, 'S'), buy('5', 90000, 10)] });
  assert.deepEqual(l.map(e => [e.d, e.value, e.buyers, e.top]), [['2025-01-02', 200000, 1, false], ['2025-01-10', 110000, 3, true]]);
});
test('backtest: a split is not a loss, and neither a crash nor a rally is a split', () => {
  const F = Float64Array.from.bind(Float64Array), a = F([100, 101, 50.6, 51]); assert.equal(unsplit(a).length, 1); near(a[0], 50); near(a[1], 50.5);
  assert.equal(unsplit(F([100, 101, 58, 57])).length, 0); assert.equal(unsplit(F([8, 8, 4, 4])).length, 0, 'a cheap share that halves has crashed');
  assert.equal(unsplit(F([1, 1, 10, 10]), ['x', 'x', 'x', 'x']).length, 0, 'the same share rose tenfold'); const c = F([1, 1, 0, 8.9, 10]); assert.equal(unsplit(c, ['x', 'x', , 'y', 'y']).length, 1); near(c[0], 8);
});
test('backtest: a one-day misprint is dropped and a renamed share is followed', () => {
  const a = Float64Array.from([10, 1, 10.2, 0, 90, 11]); assert.equal(misprints(a), 2); assert.deepEqual([...a], [10, 0, 10.2, 0, 0, 11]); assert.equal(misprints(Float64Array.from([10, 2, 2.1, 2])), 0);
  const p = new Prices(new Set(['OLD'])); p.add(['20250102|C11111111|OLD|1|X|10', '20250103|C11111111|OLD|1|X|11', '20250106|C11111111|NEW|1|X|12', '20250107|C21111111|ELSE|1|X|99', '20250107|C11111111|NEW|1|X|13', '20250107|000000000|OLD|1|X|13', '20250108|000000000|JUNK|1|X|50'].join('\n')); p.done(); assert.deepEqual([...p.of('OLD')], [11, 12, 13, 0]); assert.equal(p.of('NEW'), undefined);
});
test('backtest: buys at the first close after the filing day, never on it, and measures the index over the same days', () => {
  const days = weekdays(300), iso = d => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`, p = book(days, ['AAA', 'SPY', 'ZZZ'], (t, i) => (t === 'SPY' ? 100 + i : t === 'ZZZ' ? 500 : i <= 10 ? 10 : 20 + (i - 11) * 0.1)), e = { t: 'AAA', c: 'Aaa', d: iso(days[10]), price: 15, value: 2e5, buyers: 1, top: false };
  const { list, lost } = outcomes([e, { ...e, t: 'ZZZ' }, { ...e, t: 'QQQ' }], p); assert.equal(list.length, 1); assert.deepEqual([lost.mismatch, lost.price], [1, 1]); assert.equal(list[0].i, 11); near(list[0].r[0], 22.1 / 20 - 1); const s = stats(list, 0, filled(p.of('SPY')), { cost: 0 }); near(s.market, 132 / 111 - 1); near(s.over, 22.1 / 20 - 132 / 111);
  const late = outcomes([{ ...e, d: iso(days[250]), price: 40 }], p).list[0]; assert.notEqual(late.r[0], null); assert.equal(late.r[1], null); assert.equal(outcomes([{ ...e, d: '2030-01-01' }], p).list.length, 0);
  const back = unpack(pack(list[0])); near(back.r[0], list[0].r[0], 6e-4); assert.deepEqual([back.t, back.i], ['AAA', 11]); assert.equal(unpack(pack(late)).r[1], null);
});
test('backtest: a company that stops trading keeps its last price, a later split does not hide the purchase', () => {
  const days = weekdays(120), p = book(days, ['AAA', 'BBB', 'SPY'], (t, i) => (t === 'SPY' ? 100 : t === 'AAA' ? (i < 30 ? 10 + i * 0.1 : null) : i < 50 ? 100 : 10)), d = `${days[4].slice(0, 4)}-${days[4].slice(4, 6)}-${days[4].slice(6)}`, { list } = outcomes([{ t: 'AAA', c: '', d, price: 10, value: 2e5, buyers: 1 }, { t: 'BBB', c: '', d, price: 100, value: 2e5, buyers: 1 }], p);
  assert.equal(list.length, 2); near(list[0].r[1], 12.9 / 10.5 - 1); near(list[1].r[1], 0);
});
test('backtest: picks, averages after costs, and the account day by day', () => {
  const E = (t, d, v, b, r, i = 0) => ({ t, d, value: v, buyers: b, r: [r], i }), l = [E('A', '2025-01-02', 2e5, 1, 0.1), E('A', '2025-01-20', 9e6, 3, 0.5), E('A', '2025-02-10', 2e5, 1, -0.1), E('B', '2025-02-11', 2e6, 3, 0.3)], up = Array.from({ length: 300 }, (_, i) => (i < 21 ? 100 : 102));
  assert.deepEqual(pick(l).map(e => e.d), ['2025-01-02', '2025-02-10', '2025-02-11']); assert.deepEqual(pick(l, { buyers: 3 }).map(e => e.t), ['A', 'B']); assert.equal(pick(l, { min: 1e6 }).length, 2);
  const s = stats(pick(l), 0, up, { cost: 0.01 }); assert.equal(s.n, 3); near(s.mean, 0.09); near(s.market, 0.02); near(s.over, 0.07); near(s.won, 2 / 3); assert.equal(s.range, null); assert.equal(stats([], 0, up), null);
  const many = Array.from({ length: 240 }, (_, i) => E('T' + i, `2025-${String(1 + i % 12).padStart(2, '0')}-05`, 2e5, 1, 0.05 + (i % 7) / 100)).sort((a, b) => (a.d < b.d ? -1 : 1)), big = stats(many, 0, up); assert.ok(big.range[0] < big.over && big.over < big.range[1]); assert.deepEqual(stats(many, 0, up).range, big.range);
  const days = weekdays(40), p = book(days, ['A', 'B', 'SPY'], (t, i) => (t === 'SPY' ? 100 : t === 'A' ? 10 * 1.01 ** i : 10)), c = curve([{ t: 'A', i: 5 }, { t: 'B', i: 5 }], p, { hold: 10, cost: 0, least: 2 }); assert.equal(c.from, 5); near(c.value[10], (1.01 ** 10 + 1) / 2, 1e-6); near(c.value.at(-1), c.value[10]); assert.equal(c.value.length, p.days.length - 5); assert.equal(curve([{ t: 'A', i: 5 }], p, { least: 2 }), null);
  const paid = curve([{ t: 'B', i: 5 }], p, { hold: 10, cost: 0.02, least: 1 }); near(paid.value.at(-1), 0.99 * 0.99); near(drawdown([1, 2, 1, 3]), -0.5);
});
test('backtest: the page claims a difference only when the whole range agrees', () => {
  assert.equal(answer({ range: [0.001, 0.02] })[0], 'yes'); assert.equal(answer({ range: [-0.02, -0.001] })[0], 'no'); assert.equal(answer({ range: [-0.01, 0.03] })[0], 'same'); assert.equal(answer({ range: null })[0], 'wait'); assert.equal(answer(null)[0], 'none');
});
