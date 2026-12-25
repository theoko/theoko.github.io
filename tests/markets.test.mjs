// The days on which American options end, compared with the calendars published for 2026 and 2027, and the hours outside the regular session.
import test from 'node:test'; import assert from 'node:assert/strict';
import { markets, monthly, volatility } from '../tsearch/markets.js'; import { bell } from '../tsearch/bell.js'; import { instant } from '../tsearch/instant.js';

const NOW = '2026-12-24', ask = (q, zone = 'Europe/Athens') => markets(q, NOW, zone), all = v => [v.ask, v.answer, ...v.lines].filter(Boolean).join(' '), twelve = f => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(f);
test('the days are those of the published calendars, with Juneteenth moving two of them', () => {
  assert.deepEqual(twelve(m => monthly(2027, m).slice(5)), ['01-15', '02-19', '03-19', '04-16', '05-21', '06-17', '07-16', '08-20', '09-17', '10-15', '11-19', '12-17']);
  assert.deepEqual(twelve(m => volatility(2026, m).slice(5)), ['01-21', '02-18', '03-18', '04-15', '05-19', '06-17', '07-22', '08-19', '09-16', '10-21', '11-18', '12-16']);
  assert.deepEqual(twelve(m => volatility(2027, m).slice(5)), ['01-20', '02-17', '03-17', '04-21', '05-18', '06-16', '07-21', '08-18', '09-15', '10-20', '11-17', '12-22']);
  assert.equal(monthly(2025, 4), '2025-04-17', 'Good Friday'); assert.equal(volatility(2024, 6), '2024-06-18', 'Juneteenth on the Wednesday itself');
});
test('the next one, a month and a year, in both languages', () => {
  for (const [q, answer] of [['next opex', 'Friday, January 15, 2027'], ['monthly options expiration january 2027', 'Friday, January 15, 2027'], ['when is triple witching', 'Friday, March 19, 2027'], ['vix expiration january 2027', 'Wednesday, January 20, 2027'], ['πότε λήγουν τα options', 'Παρασκευή 15 Ιανουαρίου 2027'], ['λήξη δικαιωμάτων ιανουάριος', 'Παρασκευή 15 Ιανουαρίου 2027'], ['triple witching 2027', '4 days'], ['opex dates 2027', '12 days']]) assert.equal(ask(q)?.answer, answer, q);
  assert.match(all(ask('options expiration june 2027')), /Thursday, June 17.*a day earlier than usual/); assert.match(all(ask('triple witching 2027')), /Friday, March 19 Thursday, June 17, a day earlier because of a holiday/); assert.equal(markets('next opex', '2027-01-15').lines[0], 'That is today.');
});
test('the hours, also on the clock of the visitor', () => {
  assert.equal(ask('premarket hours').answer, '4:00 AM to 9:30 AM'); assert.equal(ask('after hours trading').answer, '4:00 PM to 8:00 PM'); assert.equal(ask('24 hour trading').answer, '9:00 PM to 4:00 AM'); assert.match(all(ask('premarket hours')), /On your clock now: 11:00 AM to 4:30 PM\..*December 6, 2026/); assert.doesNotMatch(all(ask('premarket hours', 'America/New_York')), /your clock/);
  assert.match(all(ask('es futures trading hours')), /Sunday 6:00 PM to Friday 5:00 PM.*from 5:00 to 6:00 PM/); assert.match(all(ask('spx options hours')), /9:30 AM to 4:15 PM.*4:30 PM to 11:15 PM.*8:15 PM to 9:25 AM/); assert.match(all(ask('ώρες futures')), /Κυριακή 6:00 μ\.μ\./);
});
test('what is something else', () => {
  for (const q of ['stock futures', 'futures', 'opex vs capex', 'vix', 'options', 'milk expiration date', 'spx options strategy', 'after hours movie', 'the weeknd after hours', 'overnight oats', 'passport expiration', 'opex dates 2050', '']) assert.equal(ask(q), null, q); assert.equal(instant('next opex', NOW).kind, 'basic');
});
test('the market without the word stock is the exchange, a farmers market is not', () => {
  const day = () => null; for (const q of ['market hours', 'is the market open today', 'market holidays 2027', 'early close stock market 2026']) assert.equal(bell(q, NOW, x => (x === 'today' ? { date: NOW } : null))?.kind, 'bell', q); assert.equal(bell('early close stock market 2026', NOW, day).from, '2026-01-01'); for (const q of ['market', 'farmers market hours', 'christmas market open', 'black market', 'market cap']) assert.equal(bell(q, NOW, day), null, q);
});
