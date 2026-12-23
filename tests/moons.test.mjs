import test from 'node:test'; import assert from 'node:assert/strict';
import { MOONS, rosh, turn } from '../tsearch/moons.js'; import { dates } from '../tsearch/calendar.js';
process.env.TZ = 'Europe/Athens'; // the date of a solstice depends on where you are
const T = '2026-12-23', on = (q, t = T) => dates(q, t)?.date, near = (y, k, s) => Math.abs(turn(y, k) - Date.parse(s)) < 90e3;

test('the sun turns at the published minute', () => { for (const [y, k, s] of [[2024, 0, '2024-03-20T03:06Z'], [2024, 1, '2024-06-20T20:51Z'], [2024, 2, '2024-09-22T12:44Z'], [2024, 3, '2024-12-21T09:20Z']]) assert.ok(near(y, k, s), `${y} ${k} ${new Date(turn(y, k)).toISOString()}`); });
test('the Jewish calendar agrees with the one inside the runtime', () => {
  const f = new Intl.DateTimeFormat('en-u-ca-hebrew', { timeZone: 'UTC', month: 'long', day: 'numeric' }), by = Object.fromEntries(['Rosh Hashanah', 'Yom Kippur', 'Sukkot', 'Hanukkah', 'Purim', 'Passover', 'Shavuot'].map(n => [n, MOONS.find(x => x[2] === n)[1]])), want = { 'Rosh Hashanah': ['Tishri 1'], 'Yom Kippur': ['Tishri 10'], Sukkot: ['Tishri 15'], Hanukkah: ['Kislev 25'], Purim: ['Adar 14', 'Adar II 14'], Passover: ['Nisan 15'], Shavuot: ['Sivan 6'] };
  for (let y = 1990; y <= 2060; y++) for (const [n, g] of Object.entries(by)) { const p = {}; for (const x of f.formatToParts(Date.parse(g(y)))) p[x.type] = x.value; assert.ok(want[n].includes(`${p.month} ${p.day}`), `${n} ${g(y)} is ${p.month} ${p.day}`); }
  assert.equal(rosh(2027), '2027-10-02');
});
test('Ramadan by the calendar of Saudi Arabia, twice in one of our years now and then', () => {
  assert.equal(on('ramadan 2025'), undefined); assert.equal(on('when was ramadan 2025'), '2025-03-01'); assert.equal(on('when is ramadan'), '2027-02-08'); assert.equal(on('when is eid al-fitr'), '2027-03-09'); assert.equal(on('when is ramadan', '2030-01-04'), '2030-01-05'); assert.equal(on('when is ramadan', '2030-01-06'), '2030-12-26'); assert.equal(on('πότε είναι το ραμαζάνι'), '2027-02-08');
  assert.match(dates('when is ramadan', T).note, /a day later/);
});
test('the Lunar New Year is the published one where the formulas of browsers miss it', () => { assert.equal(on('when is chinese new year'), '2027-02-06'); assert.equal(on('chinese new year 2030'), '2030-02-03'); assert.equal(on('when is chinese new year 2040'), undefined); assert.equal(on('πότε είναι η κινεζική πρωτοχρονιά'), '2027-02-06'); });
test('seasons answer questions and leave plain searches alone', () => {
  for (const q of ['days until summer', 'when does summer start', 'πότε μπαίνει το καλοκαίρι', 'πόσες μέρες μέχρι το καλοκαίρι', 'when is the longest day of the year']) assert.equal(on(q), '2027-06-21', q); assert.equal(on('winter solstice 2027'), '2027-12-22'); assert.equal(dates('when was hanukkah', T).days, -18);
  for (const q of ['summer', 'summer 2027', 'fall', 'spring framework', 'ramadan', 'winter 2027', 'καλοκαίρι 2027', 'when does the war start']) assert.equal(dates(q, T), null, q); assert.equal(dates('when does the clock change', T).kind, 'clocks'); assert.equal(dates('when is easter', T).kind, 'easter');
});
