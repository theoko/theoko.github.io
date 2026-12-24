import test from 'node:test';
import assert from 'node:assert/strict';
import { DEVICES, POWER_URL, answerPower, half, power, pricesIn, rankPower } from '../tsearch/power.js';
import { CLUBS } from '../tsearch/clubs.js';
import { instant } from '../tsearch/instant.js';

const DAY = '2026-12-24';
// Made-up prices in the shape of the answer of Eurostat: Bulgaria has none for the last half year.
const GEO = ['EU27_2020', 'BG', 'DE', 'EL', 'FR'], WHEN = ['2025-S1', '2025-S2', '2026-S1'], PRICE = { EU27_2020: [.28, .29, .30], BG: [.10, .11, null], DE: [.38, .39, .40], EL: [.20, .22, .25], FR: [.26, .26, .26] }, index = l => ({ category: { index: Object.fromEntries(l.map((g, i) => [g, i])) } });
const json = { id: ['freq', 'siec', 'nrg_cons', 'unit', 'tax', 'currency', 'geo', 'time'], size: [1, 1, 1, 1, 1, 1, 5, 3], dimension: { geo: index(GEO), time: index(WHEN) }, value: Object.fromEntries(GEO.flatMap((g, i) => WHEN.map((_, k) => [i * 3 + k, PRICE[g][k]])).filter(([, v]) => v !== null)) }, data = pricesIn(json), say = q => { const p = power(q), a = p && answerPower(p, p.own ? null : data); return a && [a.answer, a.when, ...a.lines].join(' '); };

test('the price of a kilowatt-hour in a country, and what it was a year before', () => {
  assert.equal(power('electricity price greece').code, 'GR'); assert.equal(power('τιμή ρεύματος').code, 'GR'); assert.equal(power('electricity price in germany').code, 'DE');
  assert.match(say('electricity price greece'), /^€0\.250 for a kilowatt-hour First half of 2026.*€0\.200 \(\+25\.0% since\).*Union is €0\.300.*number 3 of 3/); assert.match(say('τιμή ρεύματος'), /^0,250 € η κιλοβατώρα Πρώτο εξάμηνο του 2026/); assert.equal(half('2025-S2'), 'second half of 2025'); assert.equal(half('2025-S2', true), 'δεύτερο εξάμηνο του 2025');
  // The last half year that a country has, and one outside the Union.
  assert.match(say('electricity price bulgaria'), /€0\.110 .*Second half of 2025/); assert.equal(say('electricity price uk'), null);
});

test('what a device costs is its watts times the hours times the price', () => {
  assert.match(say('how much does it cost to run a 2000 w heater for 3 hours'), /^€1\.80 .*6 kWh.*€0\.300/); assert.match(say('2000w for 3 hours in germany'), /^€2\.40/); assert.match(say('100 kwh at 0.20'), /^€20\.00.*as you wrote/); assert.match(say('cost of 100 kwh in greece'), /^€25\.00/);
  assert.match(answerPower(power('electric oven cost per hour'), data).ask, /one hour$/); for (const d of DEVICES) assert.ok(d.length > 2);
});

test('the countries of the Union by price', () => {
  assert.equal(power('ακριβότερο ρεύμα στην ευρώπη').rank, 'high'); // Twenty-two countries have the half year before the last, and only three the last one, so the list shows the one before.
  const many = { when: WHEN, of: Object.fromEntries(CLUBS.eu.all.slice(0, 22).map((c, i) => [c, [null, .1 + i / 100, i < 3 ? .5 : null]])) }, codes = CLUBS.eu.all.slice(0, 22), high = rankPower(power('electricity prices europe'), many), low = rankPower(power('cheapest electricity in europe'), many);
  assert.equal(high.when, '2025-S2'); assert.deepEqual(high.list.map(x => x.code), codes.toReversed()); assert.deepEqual(low.list.map(x => x.code), codes);
});

test('other uses of the words, and an answer in another shape', () => {
  for (const q of ['electric light', 'electric car', 'power bank', 'power', '100 watt', 'how much does a kettle cost', 'james watt', 'price of bread per day', 'oil price per day', 'electric oven']) assert.equal(power(q), null, q);
  assert.equal(instant('electricity price greece', DAY).kind, 'power'); assert.ok(POWER_URL.startsWith('https://ec.europa.eu/eurostat/'));
  for (const bad of [null, {}, { ...json, id: ['freq', 'geo', 'time'] }, { ...json, size: [1, 1, 1, 1, 1, 2, 5, 3] }]) assert.throws(() => pricesIn(bad));
});
