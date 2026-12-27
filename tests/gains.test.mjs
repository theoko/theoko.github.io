// What the trades came to: which purchase a sale belongs to, the terms, the losses that do not count, and options. All trades are made up; the examples of the tax rules are named where they stand.
import test from 'node:test';
import assert from 'node:assert/strict';
import { after, against, byShare, form8949, habits, longFrom, settle, shift, standing, taxed, valueOn, written, yearly } from '../stock-trends/gains.js';
import { readTrades } from '../stock-trends/trades.js';

const TODAY = '2026-12-27', row = (d, kind, t, q, m, more) => ({ d, kind, t, q, ...(m != null && { p: m / q, m }), cur: 'USD', ...more }), buy = (d, t, q, m, more) => row(d, 'buy', t, q, m, more), sell = (d, t, q, m, more) => row(d, 'sell', t, q, m, more);
const near = (a, b, why) => assert.ok(Math.abs(a - b) < 0.006, `${why || ''} ${a} is not ${b}`), total = (l, f) => l.reduce((s, x) => s + f(x), 0), run = (rows, today = TODAY) => settle(rows, { today });
const PUT = (exp, K) => ({ o: { exp, put: true, K } }), CALL = (exp, K) => ({ o: { exp, put: false, K } });

test('the oldest shares go first, and a sale over two purchases becomes two lines', () => {
  const { sales, open } = run([buy('2024-01-10', 'KO', 10, 600), buy('2026-01-10', 'KO', 10, 700), sell('2026-06-10', 'KO', 15, 1200)]);
  assert.deepEqual(sales.map(s => [s.from, s.q, s.got, s.cost, s.gain, s.long]), [['2024-01-10', 10, 800, 600, 200, true], ['2026-01-10', 5, 400, 350, 50, false]]); assert.deepEqual(open.map(x => [x.d, x.q, x.cost]), [['2026-01-10', 5, 350]]);
});

test('long-term begins a year and a day after the purchase, also at the end of a month and around February 29', () => {
  for (const [a, b] of [['2025-02-05', '2026-02-06'], ['2025-12-31', '2027-01-01'], ['2025-01-01', '2026-01-02'], ['2025-04-30', '2026-05-01'], ['2023-02-28', '2024-03-01'], ['2024-02-28', '2025-03-01'], ['2024-02-29', '2025-03-01']]) assert.equal(longFrom(a), b, a);
  const long = d => run([buy('2025-02-05', 'KO', 1, 60), sell(d, 'KO', 1, 70)]).sales[0].long; assert.equal(long('2026-02-05'), false); assert.equal(long('2026-02-06'), true);
});

test('a loss with a purchase within 30 days: the examples of the regulation', () => {
  // § 1.1091-2(a): sold for 80 what had cost 100, bought again for 90, or for 70. The new share costs 110, or 90, for tax.
  for (const [again, basis] of [[90, 110], [70, 90]]) { const { sales, open, waits } = run([buy('1935-06-03', 'X', 1, 100), sell('1938-01-03', 'X', 1, 80), buy('1938-01-04', 'X', 1, again)], '1938-12-01'); near(sales[0].wash, 20); near(taxed(sales[0]), 0); near(open[0].cost + open[0].add, basis); assert.equal(waits.length, 0); }
  // § 1.1091-1(h), example 1: 75 of the 100 shares were bought again within the 61 days, so 250 of the loss of 1,000 counts.
  const one = run([buy('1954-09-21', 'X', 100, 5000), buy('1954-12-21', 'X', 50, 2750), buy('1954-12-27', 'X', 25, 1125), sell('1955-01-03', 'X', 100, 4000)], '1955-12-01'); near(total(one.sales, s => s.gain), -1000); near(total(one.sales, taxed), -250); near(total(one.open, x => x.add), 750); near(total(one.open, x => x.cost + x.add), 2750 + 1125 + 750);
  // Example 2: more shares were bought than sold. The ones that were bought first take the loss.
  const two = run([buy('1954-09-21', 'X', 100, 5000), sell('1955-02-01', 'X', 100, 4000), ...['15', '16', '17', '18'].map(d => buy(`1955-02-${d}`, 'X', 50, 2000))], '1955-12-01'); near(total(two.sales, taxed), 0); assert.deepEqual(two.open.map(x => [x.d.slice(8), Math.round(x.add)]), [['15', 500], ['16', 500], ['17', 0], ['18', 0]]);
});

test('the window is 30 days on both sides, and the new shares keep the days of the old ones', () => {
  const wash = d => total(run([buy('2026-01-05', 'KO', 10, 700), ...(d < '2026-06-15' ? [buy(d, 'KO', 10, 640)] : []), sell('2026-06-15', 'KO', 10, 600), ...(d >= '2026-06-15' ? [buy(d, 'KO', 10, 640)] : [])]).sales, s => s.wash);
  near(wash('2026-07-15'), 100); near(wash('2026-07-16'), 0); near(wash('2026-05-16'), 100); near(wash('2026-05-15'), 0); near(wash('2026-06-15'), 100);
  // Held 161 days before, so the new shares count as long-term 161 days earlier than their own day says.
  const { open } = run([buy('2026-01-05', 'KO', 10, 700), sell('2026-06-15', 'KO', 10, 600), buy('2026-06-20', 'KO', 10, 610)]); assert.equal(open[0].d, '2026-06-20'); assert.equal(open[0].held, shift('2026-06-20', -161));
  // A gain and another share have nothing to do with it.
  near(total(run([buy('2026-01-05', 'KO', 10, 700), sell('2026-06-15', 'KO', 10, 800), buy('2026-06-20', 'KO', 10, 610)]).sales, s => s.wash), 0); near(total(run([buy('2026-01-05', 'KO', 10, 700), sell('2026-06-15', 'KO', 10, 600), buy('2026-06-20', 'PEP', 10, 610)]).sales, s => s.wash), 0);
});

test('a loss of the last 30 days waits, with the last day on which a purchase would touch it', () => {
  const rows = [buy('2026-01-05', 'KO', 10, 700), sell('2026-12-10', 'KO', 10, 600), buy('2026-12-15', 'KO', 4, 250)], { waits } = run(rows); assert.equal(waits.length, 1); assert.equal(waits[0].until, '2027-01-09'); near(waits[0].q, 6); near(waits[0].loss, 60); assert.equal(run(rows, '2027-01-09').waits.length, 1); assert.equal(run(rows, '2027-01-10').waits.length, 0);
});

/** The same rules once more, written the slow way: every share is a thing of its own. */
function slow(rows) {
  const own = [], sold = []; for (const r of rows) {
    if (r.kind === 'buy') { const fresh = Array.from({ length: r.q }, () => ({ d: r.d, cost: r.m / r.q, add: 0, used: false })); own.push(...fresh); for (const s of sold) for (const x of fresh) if (!s.washed && !x.used && s.loss > 1e-9 && r.d <= shift(s.to, 30)) { x.add += s.loss; x.used = true; s.washed = true; } continue; }
    const out = own.splice(0, r.q), made = out.map(x => ({ to: r.d, gain: r.m / r.q - x.cost, loss: x.cost + x.add - r.m / r.q, taxed: r.m / r.q - x.cost - x.add, washed: false })); for (const s of made) { sold.push(s); if (s.loss <= 1e-9) continue; const x = own.find(x => !x.used && x.d >= shift(r.d, -30)); if (x) { x.add += s.loss; x.used = true; s.washed = true; } }
  }
  return { gain: total(sold, s => s.gain), taxed: total(sold, s => (s.washed ? 0 : s.taxed)), open: total(own, x => x.cost + x.add), left: own.length };
}

test('300 random accounts: the same as when every share is counted by itself, and no money gets lost', () => {
  let seed = 7; const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
  let washes = 0; for (let k = 0; k < 300; k++) {
    const rows = []; let d = '2025-01-02', have = 0, p = 50 + rnd(100); for (let i = 0; i < 14; i++) { d = shift(d, rnd(24)); p = Math.max(5, p + rnd(21) - 11); if (have && rnd(2)) { const q = 1 + rnd(have); have -= q; rows.push(sell(d, 'KO', q, q * p)); } else { const q = 1 + rnd(9); have += q; rows.push(buy(d, 'KO', q, q * p)); } }
    const { sales, open } = run(rows), s = slow(rows); near(total(sales, x => x.gain), s.gain, `gain ${k}`); near(total(sales, taxed), s.taxed, `tax ${k}`); near(total(open, x => x.q), s.left, `left ${k}`); near(total(open, x => x.cost + x.add), s.open, `cost ${k}`); washes += total(sales, x => x.wash) > 0;
    near(total(sales, x => x.gain), total(rows.filter(r => r.kind === 'sell'), r => r.m) - total(rows.filter(r => r.kind === 'buy'), r => r.m) + total(open, x => x.cost), `money ${k}`); near(total(sales, taxed), total(sales, x => x.gain) + total(open, x => x.add), `later ${k}`);
  }
  assert.ok(washes > 100, `only ${washes} with a loss that does not count`);
});

test('a split keeps the cost and the day, also for shares that take on a loss', () => {
  const { sales, open } = run(readTrades('Date,Action,Symbol,Quantity,Price\n05/01/2024,Buy,NVDA,2,900\n06/10/2024,Stock Split,NVDA,18,\n02/11/2026,Sell,NVDA,5,190').rows); assert.equal(sales.length, 1); near(sales[0].cost, 450); near(sales[0].gain, 500); assert.equal(sales[0].long, true); near(open[0].q, 15); near(open[0].cost, 1350);
  const w = run([buy('2026-01-05', 'KO', 10, 700), sell('2026-06-15', 'KO', 10, 600), row('2026-06-18', 'split', 'KO', 0), buy('2026-06-20', 'KO', 10, 610)]); near(total(w.sales, x => x.wash), 100);
  // Without the shares before it a split only says how many came on top.
  assert.equal(run([row('2024-06-10', 'split', 'NVDA', 18)]).open[0].cost, null);
});

test('a sale without its purchase has no gain, unless the file names the cost', () => {
  const { sales } = run([sell('2026-02-12', 'MSFT', 5, 2050), sell('2026-03-12', 'KO', 5, 350, { basis: 300, side: 'close' })]); assert.equal(sales[0].gain, null); near(sales[1].gain, 50); assert.equal(sales[1].long, false);
  const [y] = yearly(sales, [], 'USD'); assert.equal(y.missing, 1); near(y.gain, 50); near(y.dark, 50); near(y.short, 0); near(y.long, 0); assert.equal(habits(sales, 'USD').n, 1);
});

test('within one day the purchase counts before the sale, whichever line came first', () => {
  const { sales } = run([sell('2026-03-05', 'NVDA', 5, 900), buy('2026-03-05', 'NVDA', 5, 850)]); assert.equal(sales.length, 1); near(sales[0].gain, 50); assert.equal(sales[0].from, '2026-03-05'); assert.equal(habits(sales, 'USD').sameDay, 1);
});

test('options that were sold: expired, bought back, and one whose end is not in the file', () => {
  const o = PUT('2026-05-15', 230), late = PUT('2026-06-19', 200), { sales, open, assumed } = run([sell('2026-04-14', 'AAPL', 1, 309, { ...o, side: 'open' }), row('2026-05-15', 'expire', 'AAPL', 1, null, o), sell('2026-04-20', 'KO', 2, 180, { ...PUT('2026-06-19', 60), side: 'open' }), buy('2026-05-04', 'KO', 2, 60, { ...PUT('2026-06-19', 60), side: 'close' }), sell('2026-05-20', 'AAPL', 1, 150, { ...late, side: 'open' })]);
  assert.deepEqual(sales.map(s => [s.t, s.how, s.gain, s.short, s.long]), [['KO', 'bought back', 120, true, false], ['AAPL', 'expired', 309, true, false], ['AAPL', 'expired', 150, true, false]]); assert.equal(open.length, 0); assert.equal(assumed, 1); const w = written(sales, 'USD'); assert.deepEqual([w.n, w.expired, w.back], [4, 2, 2]); near(w.gain, 579);
  const lost = run([buy('2026-04-14', 'AAPL', 1, 205, { ...o, side: 'open' }), row('2026-05-15', 'expire', 'AAPL', 1, null, o)]).sales[0]; near(lost.gain, -205); assert.equal(lost.short, false);
});

test('an option that ends in shares moves its premium into their price', () => {
  const p = PUT('2026-12-18', 11), a = run([sell('2026-11-02', 'F', 1, 39.32, { ...p, side: 'open' }), row('2026-12-18', 'assign', 'F', 1, null, p), buy('2026-12-18', 'F', 100, 1100, { via: true })]); assert.equal(a.sales.length, 0); near(a.open[0].cost, 1060.68);
  const c = CALL('2026-12-18', 70), b = run([buy('2026-01-05', 'KO', 100, 6000), sell('2026-11-02', 'KO', 1, 100, { ...c, side: 'open' }), row('2026-12-18', 'assign', 'KO', 1, null, c), sell('2026-12-18', 'KO', 100, 7000, { via: true })]); assert.equal(b.sales.length, 1); near(b.sales[0].got, 7100); near(b.sales[0].gain, 1100);
  const l = run([buy('2026-11-02', 'KO', 1, 150, { ...c, side: 'open' }), row('2026-12-18', 'exercise', 'KO', 1, null, c), buy('2026-12-18', 'KO', 100, 7000, { via: true })]); near(l.open[0].cost, 7150); assert.equal(l.sales.length, 0);
});

test('of options on an index 60% counts as long-term, and their losses always count', () => {
  const o = CALL('2026-03-20', 6500), rows = [buy('2026-03-02', 'SPX', 1, 1000, { ...o, side: 'open' }), sell('2026-03-04', 'SPX', 1, 400, { ...o, side: 'close' }), buy('2026-03-05', 'SPX', 1, 500, { ...o, side: 'open' }), sell('2026-03-09', 'SPX', 1, 700, { ...o, side: 'close' })], { sales } = run(rows), [y] = yearly(sales, rows, 'USD'); near(y.gain, -400); near(y.long, -240); near(y.short, -160); near(y.wash, 0); assert.equal(form8949(sales, 'USD', '2026').length, 1);
});

test('the years: gains by the day of the sale, dividends, tax held back and fees', () => {
  const rows = [buy('2025-01-10', 'KO', 10, 601, { fee: 1 }), sell('2025-12-31', 'KO', 5, 349, { fee: 1 }), sell('2026-02-10', 'KO', 5, 360), row('2026-03-31', 'div', 'KO', undefined, null, { m: 10 }), row('2026-03-31', 'tax', 'KO', undefined, null, { m: -1.5 }), row('2026-04-30', 'fee', '', undefined, null, { m: -5 })], { sales, open } = run(rows), [a, b] = yearly(sales, rows, 'USD');
  assert.deepEqual([a.y, b.y], ['2026', '2025']); near(a.gain, 59.5); near(a.long, 59.5); near(b.gain, 48.5); near(b.short, 48.5); near(a.div, 10); near(a.tax, -1.5); near(a.fee, 5); near(b.fee, 2); const [k] = byShare(sales, open, rows, 'USD', () => 80); near(k.gain, 108); near(k.div, 8.5); near(k.all, 116.5); assert.equal(yearly(sales, rows, 'EUR').length, 0);
});

test('Form 8949: a loss that does not count carries the code W and the amount', () => {
  const { sales } = run([buy('2026-01-05', 'KO', 10, 700), sell('2026-06-15', 'KO', 10, 600), buy('2026-06-20', 'KO', 4, 250), buy('2024-01-05', 'PEP', 1, 100)].sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0)).concat(sell('2026-07-20', 'PEP', 1, 170))), f = form8949(sales, 'USD', '2026');
  assert.deepEqual(f[1], ['I, short-term', '10 KO', '01/05/2026', '06/15/2026', '600.00', '700.00', 'W', '40.00', '-60.00']); assert.deepEqual(f[2], ['II, long-term', '1 PEP', '01/05/2024', '07/20/2026', '170.00', '100.00', '', '', '70.00']); assert.equal(f.length, 3); assert.equal(form8949(sales, 'USD', '2025').length, 1);
});

test('the same money in the index, for the same days', () => {
  const series = [['2026-01-02', 100], ['2026-06-01', 110], ['2026-12-24', 121]]; assert.equal(valueOn(series, '2026-05-31'), 100); assert.equal(valueOn(series, '2026-06-01'), 110); assert.equal(valueOn(series, '2025-12-31'), null);
  const { sales, open } = run([buy('2026-01-05', 'KO', 10, 1000), sell('2026-06-02', 'KO', 10, 1050), buy('2026-06-03', 'PEP', 10, 1100), buy('2020-01-03', 'F', 10, 100)].sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0))), v = against(sales, open, series, 'USD', t => ({ PEP: 100, F: 14 })[t], TODAY); near(v.mine, 50 - 100); near(v.index, 100 + 110); assert.deepEqual([v.n, v.of], [2, 3]); near(v.paid, 2100);
});

test('what is open: gains that turn long-term soon, and shares of the last 30 days', () => {
  const { open } = run([buy('2026-01-20', 'KO', 10, 600), buy('2025-06-01', 'PEP', 5, 500), buy('2026-12-10', 'PEP', 5, 400)]), s = standing(open, 'USD', t => ({ KO: 70, PEP: 85 })[t], TODAY), ko = s.find(x => x.t === 'KO'), pep = s.find(x => x.t === 'PEP');
  assert.deepEqual(ko.soon, [{ q: 10, day: '2027-01-21', gain: 100 }]); near(pep.long, -75); near(pep.short, 25); near(pep.loss, -75); near(pep.fresh, 5); assert.equal(standing(open, 'USD', () => null, TODAY).length, 0);
});

test('how somebody trades, and what a share did after it was sold', () => {
  const { sales } = run([buy('2026-01-05', 'KO', 10, 600), buy('2026-02-05', 'KO', 10, 640), buy('2026-02-05', 'F', 10, 120), sell('2026-06-15', 'KO', 20, 1500), sell('2026-06-16', 'F', 10, 100)]), h = habits(sales, 'USD'); assert.deepEqual([h.n, h.won, h.lost, h.best.t, h.worst.t], [2, 1, 1, 'KO', 'F']); near(h.win, 260); near(h.loss, -20); assert.equal(habits([], 'USD').best, null);
  const l = after(sales, () => 75, t => ({ KO: 90, F: 12 })[t]); assert.ok(l.some(x => x.t === 'KO' && x.more > 0));
});
