import test from 'node:test'; import assert from 'node:assert/strict';
import { VOICES, agreeing, apart, atLeast, byLuck, chosen, isNew, sameParty, together, votes, voices } from '../stock-trends/agree.js';

const none = { own: 0, was: 0, opened: 0, closed: 0, added: 0, cut: 0 }, owners = (own, o = {}) => ({ ...none, own, was: own, ...o });
const share = (k, o = {}) => ({ k, name: `${k} MADE UP INC`, value: 1e9, all: owners(100), few: owners(20), ...o });
const buy = (t, v, o = {}) => ({ t, b: 1, v, o: 'Doe Jane', r: 'Director', f: '2026-12-01', ...o }), sell = (t, v, o = {}) => buy(t, v, { b: 0, ...o });
const five = (cik, holder, o = {}) => ({ cik, holder, pct: 6, form: '13G', ...o });
const say = (d, k) => Object.fromEntries(Object.entries(voices({ funds: { shares: [share('AAA')], known: [] }, tickerOf: c => (c === 1 ? 'AAA' : null), ...d }).find(r => r.t === k).voices).map(([n, v]) => [n, v.say]));

test('agreement: insiders need $100,000 and more bought than sold, a sale needs $1 million and no fixed plan', () => {
  assert.deepEqual(say({ insiders: [buy('AAA', 60e3), buy('AAA', 40e3)] }, 'AAA'), { insiders: 1 }); assert.deepEqual(say({ insiders: [buy('AAA', 99e3)] }, 'AAA'), {});
  assert.deepEqual(say({ insiders: [buy('AAA', 2e5), sell('AAA', 3e5)] }, 'AAA'), {}); assert.deepEqual(say({ insiders: [buy('AAA', 2e5), sell('AAA', 3e6, { x: 1 })] }, 'AAA'), { insiders: 1 });
  assert.deepEqual(say({ insiders: [sell('AAA', 1e6)] }, 'AAA'), { insiders: -1 }); assert.deepEqual(say({ insiders: [sell('AAA', 9e6, { x: 1 })] }, 'AAA'), {});
  assert.deepEqual(say({ insiders: [buy('AAA', 5e6, { r: '10% owner' })] }, 'AAA'), {}); assert.deepEqual(say({ insiders: [buy('AAA', 5e6, { r: 'Director, 10% owner' })] }, 'AAA'), { insiders: 1 });
});
test('agreement: House members count once each, whatever the number of their trades', () => {
  const t = (name, side) => ({ ticker: 'AAA', name, side });
  assert.deepEqual(say({ house: [t('A', 'Buy'), t('A', 'Buy'), t('B', 'Sale'), t('C', 'Partial sale')] }, 'AAA'), { house: -1 }); assert.deepEqual(say({ house: [t('A', 'Buy'), t('B', 'Sale')] }, 'AAA'), {}); assert.deepEqual(say({ house: [t('A', 'Buy'), t('B', 'Exchange')] }, 'AAA'), { house: 1 });
});
test('agreement: stock pickers need ten owners and a clear lead', () => {
  const few = f => voices({ funds: { shares: [share('AAA', { few: f })], known: [] } })[0].voices.pickers?.say;
  assert.equal(few(owners(20, { opened: 3 })), 1); assert.equal(few(owners(20, { opened: 2 })), undefined); assert.equal(few(owners(60, { opened: 5 })), undefined); assert.equal(few(owners(60, { cut: 6 })), -1); assert.equal(few(owners(9, { opened: 9, was: 0 })), undefined);
});
test('agreement: well-known funds that kept their shares say nothing', () => {
  const fund = (label, change) => ({ label, hold: change === 'out' ? [] : [{ k: 'AAA', change }], out: change === 'out' ? [{ k: 'AAA' }] : [] }), known = (...l) => say({ funds: { shares: [share('AAA')], known: l } }, 'AAA');
  assert.deepEqual(known(fund('A', 0.01)), {}); assert.deepEqual(known(fund('A', 'new'), fund('B', 0.5), fund('C', 'out')), { known: 1 }); assert.deepEqual(known(fund('A', 'new'), fund('C', -0.4)), {}); assert.deepEqual(known(fund('C', 'out')), { known: -1 });
});
test('agreement: over 5% counts new reports of holders that chose the company', () => {
  assert.deepEqual(chosen([five(1, 'Small Fund LP'), five(2, 'SMALL FUND, L.P.'), five(3, 'Wide Bank'), five(4, 'Wide Bank'), five(5, 'WIDE BANK'), five(6, 'Vanguard Group Inc'), five(7, 'Other LP', { form: '13D/A' }), five(8, 'Other LP', { pct: 4.9 }), five(9, 'Other LP', { pct: null })]).map(r => r.cik), [1, 2]);
  assert.deepEqual(say({ five: [five(1, 'Small Fund LP')] }, 'AAA'), { five: 1 }); assert.deepEqual(say({ five: [five(2, 'Small Fund LP')] }, 'AAA'), {});
});
test('agreement: nobody is heard twice', () => {
  assert.ok(sameParty('DOE JANE Q', 'Jane Doe')); assert.ok(sameParty('Pershing Square', 'Pershing Square Capital Management, L.P.')); assert.ok(sameParty('Baupost', 'BAUPOST GROUP LLC')); assert.ok(!sameParty('Third Point', 'Point Harbor Partners')); assert.ok(!sameParty('Fund Management LLC', 'Capital Management LLC'));
  assert.deepEqual(say({ insiders: [buy('AAA', 2e5)], five: [five(1, 'Jane Doe')] }, 'AAA'), { insiders: 1 }); assert.deepEqual(say({ insiders: [buy('AAA', 2e5)], five: [five(1, 'Jane Doe'), five(1, 'Small Fund LP')] }, 'AAA'), { insiders: 1, five: 1 });
});
test('agreement: ETFs and shares that have just been listed are left out', () => {
  assert.ok(isNew({ all: owners(717, { was: 1 }) })); assert.ok(!isNew({ all: owners(241, { was: 120 }) })); assert.ok(!isNew({ all: owners(0, { was: 90 }) }));
  assert.deepEqual(voices({ funds: { shares: [share('AAA'), share('ETF', { fund: true }), share('NEW', { all: owners(300, { was: 2 }) })], known: [] } }).map(r => r.t), ['AAA']);
});
test('agreement: luck is counted among companies of the same size, and adds up', () => {
  const keys = Object.keys(VOICES), row = (value, yes) => ({ value, yes, no: 0, voices: Object.fromEntries(keys.slice(0, yes).map(k => [k, { say: 1 }])) });
  const flat = byLuck([row(4, 1), row(3, 0), row(2, 1), row(1, 0)], 1); assert.deepEqual(flat.map(x => x.found), [2, 2, 0, 0, 0, 0]); assert.deepEqual(flat.map(x => x.luck), [2, 2, 0, 0, 0, 0]);
  // Every large company has two voices and no small one has any: size explains all of it.
  const sized = [...Array.from({ length: 10 }, (_, i) => row(100 + i, 2)), ...Array.from({ length: 10 }, (_, i) => row(1 + i, 0))]; assert.equal(byLuck(sized, 1)[2].luck, 5); assert.equal(byLuck(sized, 2)[2].luck, 10);
  assert.ok(Math.abs(byLuck(sized, 3).reduce((a, x) => a + x.luck, 0) - 20) < 1e-9); assert.equal(byLuck([], 10).length, 6);
});
test('agreement: how often luck gives so many', () => { assert.equal(atLeast(0, 3), 1); assert.ok(Math.abs(atLeast(1, 1) - (1 - Math.exp(-1))) < 1e-12); assert.ok(Math.abs(atLeast(8, 3.5) - 0.0267) < 5e-4); assert.ok(atLeast(5, 4) > 0.05); });
test('agreement: the clearest come first, and voices against are left out unless asked for', () => {
  const r = (t, yes, no, value = 1) => ({ t, yes, no, value }), l = [r('A', 2, 0), r('B', 3, 1), r('C', 3, 0), r('D', 1, 0), r('E', 2, 0, 9)];
  assert.deepEqual(agreeing(l).map(x => x.t), ['C', 'E', 'A']); assert.deepEqual(agreeing(l, { no: true }).map(x => x.t), ['C', 'B', 'E', 'A']); assert.deepEqual(agreeing(l, { least: 3 }).map(x => x.t), ['C']);
});
test('agreement in the past: what stock pickers said about each share, by its symbol at that time', () => {
  const r = (k, few, o) => ({ k, all: owners(100), few, ...o }), rows = [r('1', owners(20, { opened: 5 })), r('2', owners(20, { closed: 5 })), r('3', owners(20)), r('4', owners(5, { opened: 5 })), r('5', owners(20, { opened: 9 }), { fund: true }), r('6', owners(20, { opened: 20 }), { all: owners(90, { was: 1 }) }), r('7', owners(20, { opened: 9 }))];
  assert.deepEqual(votes(rows, k => ({ 1: 'BBB', 2: 'CCC', 3: 'DDD', 4: 'EEE', 5: 'FFF', 6: 'GGG', 7: '' })[k]), { yes: ['BBB'], no: ['CCC'], even: ['DDD'] });
});
const trade = (t, d, over, o = {}) => ({ t, d, value: 2e5, buyers: 1, i: 0, r: [over, over, over, over], ...o });
test('agreement in the past: a purchase meets only reports that were public on its day', () => {
  const Q = [{ by: '2024-02-14', yes: ['AAA'], no: ['BBB'], even: [] }, { by: '2024-05-15', yes: ['BBB'], no: [], even: ['AAA'] }], got = l => Object.fromEntries(Object.entries(together(l, Q)).map(([k, x]) => [k, x.map(e => e.t + e.d.slice(5))]));
  assert.deepEqual(got([trade('AAA', '2024-02-14', 0)]), { yes: [], even: [], no: [] }, 'not on the day they were due'); assert.deepEqual(got([trade('AAA', '2024-02-15', 0), trade('BBB', '2024-02-16', 0), trade('AAA', '2024-05-20', 0), trade('BBB', '2024-05-21', 0), trade('ZZZ', '2024-05-22', 0)]), { yes: ['AAA02-15', 'BBB05-21'], even: ['AAA05-20'], no: ['BBB02-16'] });
  assert.deepEqual(got([trade('BBB', '2024-09-30', 0)]), { yes: [], even: [], no: [] }, 'old reports say nothing'); assert.deepEqual(got([trade('AAA', '2024-02-15', 0, { value: 5e4 })]), { yes: [], even: [], no: [] }, 'small purchases do not count');
});
test('agreement in the past: a real gap stands out from luck, no gap does not', () => {
  const flat = Array(300).fill(100), month = m => `${2020 + Math.floor(m / 12)}-${String(m % 12 + 1).padStart(2, '0')}-10`, noise = i => ((i * 7919) % 13 - 6) / 200, make = lift => Array.from({ length: 200 }, (_, i) => trade('T' + i, month(i % 48), lift + noise(i)));
  const far = apart(make(0.1), make(0), 1, flat); assert.ok(Math.abs(far.gap - 0.1) < 1e-9); assert.ok(far.range[0] > 0.05 && far.range[1] < 0.15, far.range.join()); const none = apart(make(0), make(0).map((e, i) => trade(e.t, e.d, noise(i + 5))), 1, flat); assert.ok(none.range[0] < 0 && none.range[1] > 0, none.range.join());
  assert.equal(apart([], make(0), 1, flat), null); assert.equal(apart(make(0).slice(0, 10), make(0).slice(0, 10), 1, flat).range, null, 'ten months are too few');
});
