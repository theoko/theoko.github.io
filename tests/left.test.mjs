// What is left of a year, a month or a day, and how many Fridays or working days are in it.
import test from 'node:test'; import assert from 'node:assert/strict';
import { asked, left } from '../tsearch/left.js'; import { instant } from '../tsearch/instant.js';

const NOW = '2026-12-24', clock = (day, h, m) => { const [y, mo, d] = day.split('-').map(Number); return new Date(y, mo - 1, d, h, m).getTime(); };
const ask = (q, day = NOW, h = 14, m = 30, home) => left(q, day, clock(day, h, m), home), all = a => a && [a.ask, a.answer, ...(a.lines || []), a.note || ''].flat().join(' ');
test('what is left of the year, with and without today', () => {
  for (const q of ['how many days are left in the year', 'days left in 2026', 'how many days until the end of the year', 'how many days left this year']) assert.match(all(ask(q)) || '', /\b7 days\b/, q);
  for (const q of ['πόσες μέρες έμειναν μέχρι το τέλος του χρόνου', 'πόσες μέρες μένουν για να τελειώσει ο χρόνος']) assert.match(all(ask(q)) || '', /7 (?:μέρες|ημέρες)/, q);
  assert.match(all(ask('days left in 2026', '2026-12-31', 23, 59)), /last day|0 days|today|minute/i);
});
test('how much has passed, and which day it is', () => {
  const a = ask('what percentage of the year has passed'), n = +/([\d.]+)%/.exec(a.answer)[1]; assert.ok(n >= 97.9 && n <= 98, a.answer); assert.match(all(ask('what day of the year is it')), /358/); assert.match(all(ask('ποια μέρα του χρόνου είναι σήμερα')), /358/);
});
test('how many of them are in a month or a year', () => {
  for (const [q, n] of [['how many fridays are in 2027', 53], ['how many sundays are in 2028', 53], ['how many weekends in january 2027', null], ['working days in january 2027 in the us', 19], ['business days in march 2027 in the us', 23]]) { const a = ask(q); if (n == null) { assert.ok(a, q); continue; } assert.match(a?.answer || '', new RegExp(`\\b${n}\\b`), `${q}: ${a?.answer}`); }
  const g = ask('working days in 2027 in greece'); assert.match(g.answer, /256/); assert.match(all(g), /not taken off|not everyone|15|March/i);
});
test('until a year begins or the day ends', () => { assert.match(all(ask('how long until 2027')), /7 days/); assert.match(all(ask('how long until midnight', NOW, 21, 0)), /3 hours/); assert.match(all(ask('how long until 2027', '2026-12-31', 23, 30)), /30 minutes/); });
test('other questions are not taken', () => {
  for (const q of ['time in december', 'friday in january', 'days left in prison', 'the last days of pompeii', 'friday night lights', 'years of war', 'working hours of the bank', 'day of the dead', 'how many days are left']) assert.equal(asked(q, NOW), null, q);
  assert.equal(instant('days until christmas', NOW).kind, 'days'); assert.equal(instant('how many days are left in the year', NOW).kind, 'handy'); assert.equal(instant('how many days in february 2028', NOW)?.kind, 'handy');
});
