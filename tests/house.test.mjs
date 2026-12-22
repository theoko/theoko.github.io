import test from 'node:test'; import assert from 'node:assert/strict';
import { company, personOf, shown, symbolOf, reported, consensus, lucky, delay, pack, unpack } from '../stock-trends/house.js';
import { HOLDS, alike } from '../stock-trends/backtest.js';
// Every name, company and amount in this file is made up.
const buy = (ticker, date, lo = 1001) => ({ ticker, side: 1, date, lo }), sell = (ticker, date, lo = 1001) => ({ ...buy(ticker, date, lo), side: 0 }), by = (name, filed, trades, district = 'ZZ01') => ({ name, district, filed, trades });
test('house: one person under every spelling of the name, and tickers without dots', () => {
  assert.equal(personOf('Alexandra B. Example', 'ZZ07'), 'example ZZ'); assert.equal(personOf('Alex Éxample, Jr.', 'ZZ12'), 'example ZZ'); assert.notEqual(personOf('Alex Example', 'YY01'), personOf('Alex Example', 'ZZ01')); assert.equal(symbolOf('brk.b'), 'BRKB'); assert.equal(symbolOf(null), '');
});
test('house: trades add up per company and filing day, and members who bought within 30 days are counted together', () => {
  const { buys, sells } = reported([by('Ann One', '2025-02-20', [buy('AAA', '2025-01-10', 15001), buy('AAA', '2025-01-20'), sell('CCC', '2025-01-15', 50001)]), by('Bob Two', '2025-03-10', [buy('AAA', '2025-02-25')]), by('Cid Three', '2025-06-10', [buy('AAA', '2025-06-01')])]);
  assert.deepEqual(buys.map(e => [e.t, e.d, e.value, e.buyers, e.lag]), [['AAA', '2025-02-20', 16002, 1, 41], ['AAA', '2025-03-10', 1001, 2, 13], ['AAA', '2025-06-10', 1001, 1, 9]], 'the delay counts from the largest trade of the report');
  assert.deepEqual(sells.map(e => [e.t, e.value, e.who]), [['CCC', 50001, ['one ZZ']]]);
});
test('house: a corrected report does not count twice, both sides in one report count as neither, and a trade after its own report is a typing error', () => {
  const first = by('Ann One', '2025-02-20', [buy('AAA', '2025-01-10')]), { buys, sells } = reported([by('Ann One', '2025-04-01', [buy('AAA', '2025-01-10'), buy('BBB', '2025-03-20')]), first, by('Bob Two', '2025-02-21', [buy('DDD', '2025-02-01'), sell('DDD', '2025-02-03'), buy('EEE', '2026-02-01')])]);
  assert.deepEqual(buys.map(e => [e.t, e.d]), [['AAA', '2025-02-20'], ['BBB', '2025-04-01']]); assert.deepEqual(sells, []);
});
test('house: two purchases of the same size on the same day in one report are two purchases', () => {
  assert.equal(reported([by('Ann One', '2025-02-20', [buy('AAA', '2025-01-10'), buy('AAA', '2025-01-10')])]).buys[0].value, 2002);
});
test('house: both at once is counted on the day the second side became public, and only within the window', () => {
  const l = (...x) => x.map(([t, d, value = 1]) => ({ t, d, value })), out = consensus(l(['AAA', '2025-01-10'], ['BBB', '2025-01-10'], ['CCC', '2025-08-01']), l(['AAA', '2025-03-01', 5], ['BBB', '2025-07-01'], ['CCC', '2025-07-20'], ['DDD', '2025-07-20']));
  assert.deepEqual(out.map(e => [e.t, e.d]), [['AAA', '2025-03-01'], ['CCC', '2025-08-01']]);
});
test('house: how many members would beat the index by luck', () => {
  const m = r => ({ s: { range: r } }); assert.deepEqual(lucky([m([0.01, 0.2]), m([-0.1, 0.2]), m([-0.3, -0.1]), m(null)]), { tested: 3, better: 1, worse: 1, luck: 3 / 40 });
});
test('house: the delay is measured in days, and what is over 45 days is late', () => {
  assert.deepEqual(delay([{ lag: 10, before: 0.02 }, { lag: 30, before: null }, { lag: 60, before: 0.04 }, { lag: -1 }]), { n: 3, days: 30, late: 1 / 3, before: 0.03 }); assert.equal(delay([]), null);
});
test('house: small rows keep what the page needs', () => {
  const e = { t: 'AAA', d: '2025-02-20', value: 16000, buyers: 2, lag: 41, before: -0.0123, i: 7, r: HOLDS.map((h, i) => (i ? null : 0.0456)), who: ['one ZZ', 'two ZZ'] }, names = ['two ZZ', 'one ZZ'];
  const back = unpack(JSON.parse(JSON.stringify(pack(e, w => names.indexOf(w)))), names); assert.deepEqual(back, { ...e, before: -0.012, r: e.r.map(v => v && 0.046) });
});
test('house: a ticker that went to another company is noticed by the name', () => {
  for (const [a, b] of [['Acme Widgets Inc', 'ACME WIDGETS INC COM'], ['Example Holdings Corp.', 'EXAMPLE HLDGS CORP CL A']]) assert.ok(alike(a, b), a); assert.ok(!alike('Acme Widgets Inc', 'ZEBRA MINING LTD'));
});
test('house trades: a title inside a name makes no second person, and a company is called without its kind of share', () => {
  for (const n of ['Example Pat MD, Facs Sample', 'Pat Sample, MD, FACS', 'Pat Dr Sample', 'Pat Hon Sample', 'Pat Sample Jr']) assert.equal(personOf(n, 'ZZ01'), 'sample ZZ', n);
  assert.equal(shown('Pat Sample, MD, FACS'), 'Pat Sample'); assert.equal(shown('Pat  Dr Sample Jr'), 'Pat Sample Jr'); assert.equal(shown('Drew Msample'), 'Drew Msample');
  for (const [a, b] of [['Example Works, Inc. Common Stock', 'Example Works, Inc.'], ['Example Works, Inc. - Class A Common Stoc', 'Example Works, Inc.'], ['Example Pharmaceuticals Incorporated - Co', 'Example Pharmaceuticals Incorporated'], ['Example Controls International plc Ordin', 'Example Controls International plc'], ['Example Trust, Inc. d e f g', 'Example Trust, Inc.'], ['Commons Example Bank', 'Commons Example Bank'], ['Example N.V. American Depositary Shar', 'Example N.V.'], ['Example Co', 'Example Co'], ['', '']]) assert.equal(company(a), b, a);
});
