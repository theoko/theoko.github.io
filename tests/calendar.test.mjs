// The days with a full session in New York. The table for 2026 to 2028 is the one the exchange published in December 2025. The years before it agree with the Python package
// exchange_calendars 4.13.4, which was compared day by day from 2010 to the end of 2027: only the two days of the hurricane of October 2012 differ, long before the first candles here.
import test from 'node:test'; import assert from 'node:assert/strict';
import { about, half, holiday, isSession, nextSession } from '../0dte/calendar.js';

const SHUT = {
  2021: '01-01 01-18 02-15 04-02 05-31 07-05 09-06 11-25 12-24', 2022: '01-17 02-21 04-15 05-30 06-20 07-04 09-05 11-24 12-26', 2023: '01-02 01-16 02-20 04-07 05-29 06-19 07-04 09-04 11-23 12-25',
  2024: '01-01 01-15 02-19 03-29 05-27 06-19 07-04 09-02 11-28 12-25', 2025: '01-01 01-09 01-20 02-17 04-18 05-26 06-19 07-04 09-01 11-27 12-25', 2026: '01-01 01-19 02-16 04-03 05-25 06-19 07-03 09-07 11-26 12-25',
  2027: '01-01 01-18 02-15 03-26 05-31 06-18 07-05 09-06 11-25 12-24', 2028: '01-17 02-21 04-14 05-29 06-19 07-04 09-04 11-23 12-25',
};
const SHORT = { 2021: '11-26', 2022: '11-25', 2023: '07-03 11-24', 2024: '07-03 11-29 12-24', 2025: '07-03 11-28 12-24', 2026: '11-27 12-24', 2027: '11-26', 2028: '07-03 11-24' };
const all = y => { const out = []; for (let t = Date.UTC(y, 0, 1); new Date(t).getUTCFullYear() === y; t += 864e5) out.push(new Date(t).toISOString().slice(0, 10)); return out; };

test('every holiday and every half day of eight years, and no other', () => {
  for (const y of Object.keys(SHUT).map(Number)) {
    assert.equal(all(y).filter(holiday).map(d => d.slice(5)).join(' '), SHUT[y], `closed in ${y}`); assert.equal(all(y).filter(half).map(d => d.slice(5)).join(' '), SHORT[y], `short in ${y}`);
    assert.equal(all(y).filter(isSession).length, all(y).filter(d => new Date(d + 'T12:00Z').getUTCDay() % 6).length - SHUT[y].split(' ').length - SHORT[y].split(' ').length);
  }
});
test('the days around a holiday', () => {
  assert.equal(nextSession('2026-12-23'), '2026-12-28'); assert.equal(nextSession('2026-12-31'), '2027-01-04'); assert.equal(nextSession('2027-12-31'), '2028-01-03'); assert.equal(isSession('2027-12-31'), true); assert.equal(isSession('2026-12-26'), false); assert.equal(holiday('2026-12-26'), null);
  assert.equal(about('2026-12-25'), 'Today the New York market is closed for Christmas. '); assert.match(about('2026-12-24'), /^Today, Christmas Eve, the New York market closes at 1\sPM\. .+ does not count\. $/); assert.equal(about('2026-12-23'), ''); assert.equal(about('2026-12-27'), '');
});
