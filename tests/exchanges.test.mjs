// The European exchanges: the days that they published for 2027, their hours, and what is not about them.
import test from 'node:test'; import assert from 'node:assert/strict';
import { EXCHANGES, dayAt, exchanges } from '../tsearch/exchanges.js'; import { instant } from '../tsearch/instant.js'; import { pascha } from '../greek-events/feasts.js'; import { western } from '../tsearch/days.js';

const NOW = '2026-12-24', ask = (q, now = NOW, zone = 'Europe/Athens') => exchanges(q, now, x => (x === 'march 25' ? { date: '2027-03-25' } : null), zone), all = v => [v.ask, v.answer, ...v.lines].filter(Boolean).join(' '), plus = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
test('the lists agree with the feasts, and none of their days is a weekend', () => {
  const w = plus(western(2027), 0), o = plus(pascha(2027), 0); assert.equal(w, '2027-03-28'); assert.equal(o, '2027-05-02');
  for (const [who, x] of Object.entries(EXCHANGES)) { for (const d of [...x.off.keys(), ...x.short.keys()]) assert.ok(new Date(d + 'T00:00Z').getUTCDay() % 6 && d >= NOW && d <= '2027-12-31', `${who} ${d}`); assert.equal(x.off.get(plus(w, -2)), 'gf', who); assert.equal(x.off.get(plus(w, 1)), 'em', who); assert.ok(![...x.short.keys()].some(d => x.off.has(d))); }
  const a = EXCHANGES.athens.off; for (const [n, k] of [[-48, 'cm'], [-2, 'of'], [1, 'om'], [50, 'wm']]) assert.equal(a.get(plus(o, n)), k, k); assert.equal([...a.keys()].filter(d => d >= '2027').length, 12);
});
test('hours, one day and the days of a year, in both languages', () => {
  for (const [q, answer] of [['athens stock exchange hours', '10:15 AM to 5:20 PM'], ['ώρες χρηματιστηρίου Αθηνών', '10:15 π.μ. έως 5:20 μ.μ.'], ['is the athens stock exchange open', 'Closed'], ['χρηματιστήριο αθηνών αύριο', 'Κλειστό'], ['is the athens stock exchange open on march 25', 'Closed'], ['is the london stock exchange open today', '8:00 AM to 12:30 PM'], ['lse holidays 2027', '8 days'], ['αργίες χρηματιστηρίου αθηνών 2027', '12 ημέρες'], ['xetra trading hours', '9:00 AM to 5:30 PM'], ['euronext paris hours', '9:00 AM to 5:30 PM'], ['is the milan stock exchange open today', 'Closed'], ['is the paris stock exchange open today', 'Opens at 9:00 AM, closes early']]) assert.equal(ask(q)?.answer, answer, q);
  assert.match(all(ask('is the london stock exchange open tomorrow')), /Christmas Day\. It opens again on Tuesday, December 29/); assert.match(all(ask('is the london stock exchange open today')), /10:00 AM to 2:30 PM on your clock/); assert.doesNotMatch(all(ask('athens stock exchange hours')), /your clock/); assert.match(all(ask('ώρες χρηματιστηρίου Αθηνών')), /Κλειστό σήμερα.*ξανά Δευτέρα 28 Δεκεμβρίου.*5:00 μ\.μ\. Ο υπόλοιπος/); assert.match(all(ask('lse holidays 2027')), /December 24, 2027: closes early, at 12:30 PM/);
  assert.deepEqual(dayAt('athens', '2027-02-10'), { from: 615, to: 1040 }); assert.equal(dayAt('athens', '2027-02-13').shut, 'weekend'); assert.equal(instant('lse holidays 2027', NOW).kind, 'basic');
});
test('a day beyond the lists, the index itself and the market of New York are something else', () => {
  assert.equal(ask('athens stock exchange hours', '2028-01-03'), null); assert.equal(ask('lse holidays 2028'), null); for (const q of ['dax', 'ftse 100', 'london stock exchange', 'german stock market crash', 'athens stock market today', 'why is the london stock exchange closed', 'stock market hours', 'london market hours', 'cac', '']) assert.equal(ask(q), null, q); assert.equal(instant('ώρες χρηματιστηρίου', NOW).kind, 'bell');
});
