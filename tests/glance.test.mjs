import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { change, congressSays, daily, largest, members, onDial, role } from '../stock-trends/glance.js'; import { buysByCompany } from '../stock-trends/market.js';
// The companies, people and amounts in this file are made up.
const row = (f, c, b, v, o = 'Person One', t = c.slice(0, 3).toUpperCase()) => ({ f, c, t, k: c, b, v, s: v / 10, p: 10, o, r: 'Director' });
test('start page: each day counts companies, not filings, and stands in order of time', () => {
  const rows = [row('2027-01-05', 'Alpha', 1, 100), row('2027-01-05', 'Alpha', 1, 50, 'Person Two'), row('2027-01-05', 'Alpha', 0, 30, 'Person Three'), row('2027-01-05', 'Beta', 0, 20), row('2027-01-04', 'Gamma', 1, 10)];
  assert.deepEqual(daily(rows, ['2027-01-06', '2027-01-05', '2027-01-04']), [{ day: '2027-01-04', bought: 1, sold: 0, paid: 10, got: 0 }, { day: '2027-01-05', bought: 1, sold: 2, paid: 150, got: 50 }], 'a day without filings is no day');
  assert.deepEqual(daily([], ['2027-01-04']), []);
});
test('start page: the largest purchases are those that somebody could buy too', () => {
  const g = buysByCompany([row('2027-01-04', 'Alpha', 1, 100), row('2027-01-04', 'Fund', 1, 9000, 'Person One', ''), row('2027-01-05', 'Beta', 1, 300), row('2027-01-05', 'Beta', 0, 900)]);
  assert.deepEqual(largest(g).map(x => [x.t, x.v]), [['BET', 300], ['ALP', 100]]); assert.equal(largest(g, 1).length, 1);
});
test('start page: House members are counted once for each share and side', () => {
  const t = (ticker, side, name) => ({ ticker, side, name, asset: `${ticker} Inc.` }), l = members([t('AAA', 'Buy', 'One'), t('AAA', 'Buy', 'One'), t('AAA', 'Sale', 'Two'), t('BBB', 'Buy', 'One'), t('BBB', 'Buy', 'Two'), t('CCC', 'Buy', 'One'), t('CCC', 'Sale', 'One'), t('', 'Buy', 'Three')]);
  assert.deepEqual(l.map(x => [x.t, x.up, x.down, x.n]), [['BBB', ['One', 'Two'], [], 2], ['AAA', ['One'], ['Two'], 2], ['CCC', ['One'], ['One'], 1]]);
});
test('start page: the dial goes from left to right over the top, and a role does not shout', () => {
  assert.deepEqual([0, 50, 100, 140].map(v => onDial(v, 10).map(n => n + 0)), [[-10, 0], [0, -10], [10, 0], [10, 0]]);
  assert.equal(role('EXECUTIVE CHAIR & CEO, Director'), 'Executive Chair & CEO'); assert.equal(role('Chief Executive Officer, Director'), 'Chief Executive Officer'); assert.equal(role('10% owner'), '10% owner'); assert.ok(role('Executive Vice President and Chief Accounting Officer').length <= 34); assert.equal(role(null), '');
  assert.equal(change([['2027-01-01', 100], ['2027-01-02', 110]]).toFixed(3), '0.100'); assert.equal(change([['2027-01-01', 100]]), null); assert.equal(change(undefined), null);
});
test('brief: what House members reported counts members behind a share, and says nothing about a share that only one of them reported', () => {
  const t = (ticker, name, side = 'Buy') => ({ ticker, side, name, asset: ticker }), week = [t('AAA', 'One'), t('AAA', 'One', 'Sale'), t('AAA', 'Two'), t('BBB', 'One'), t('CCC', 'Two'), t('', 'Three')];
  assert.equal(congressSays(week), '3 House members reported 6 trades in two weeks. Reported by the most members: AAA (2).');
  assert.equal(congressSays(week.filter(x => x.name === 'One')), 'One House member reported 3 trades in two weeks.'); assert.equal(congressSays([t('AAA', 'One')]), 'One House member reported one trade in two weeks.'); assert.equal(congressSays([]), '');
});
test('pictures of the first page and fields of the calculator: a rule for the cells of a table does not make them narrow', () => {
  // Two pictures stand in .gls.two and four fields in .fields.two, and .two is also a cell with a second line.
  const css = fs.readFileSync(new URL('../stock-trends/super.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, of, body]) => of.split(',').map(s => [s.trim(), body])).filter(([s]) => /^(div)?(\.[\w-]+)+$/.test(s));
  const hits = box => rules.filter(([s]) => s.replace(/^div/, '').slice(1).split('.').every(c => box.includes(c))); assert.ok(hits(['gls', 'two']).length >= 3);
  for (const [s, body] of ['gls', 'fields'].flatMap(c => hits([c, 'two']))) assert.doesNotMatch(body, /max-width|inline-block/, s);
});
