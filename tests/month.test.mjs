import test from 'node:test';
import assert from 'node:assert/strict';
import { free, month, weeks } from '../tsearch/month.js';
import { maths } from '../tsearch/maths.js';
import { instant } from '../tsearch/instant.js';

const T = '2026-12-24', of = (q, home = 'GB', today = T) => { const m = month(q, today, home); return m && [m.land, m.year, m.month, m.el ? 'el' : 'en'].join(' '); };

test('the month or the year that a calendar is asked for', () => {
  const sure = { 'calendar 2027': 'GB 2027 0 en', '2027 calendar': 'GB 2027 0 en', 'Calendar January 2027': 'GB 2027 1 en', 'january 2027 calendar': 'GB 2027 1 en', 'calendar for next year': 'GB 2027 0 en', calendar: 'GB 2026 12 en', 'calendar this month': 'GB 2026 12 en', 'next month calendar': 'GB 2027 1 en', 'printable calendar 2027 with holidays': 'GB 2027 0 en',
    'ημερολόγιο 2027': 'GR 2027 0 el', 'Ημερολόγιο Ιανουάριος 2027': 'GR 2027 1 el', 'ημερολόγιο ιανουαρίου': 'GR 2027 1 el', 'ημερολόγιο δεκεμβρίου': 'GR 2026 12 el', 'ημερολόγιο του επόμενου μήνα': 'GR 2027 1 el', 'το ημερολόγιο του 2027 με αργίες': 'GR 2027 0 el' };
  for (const [q, a] of Object.entries(sure)) assert.equal(of(q), a, q);
  assert.equal(of('ημερολόγιο 2027', 'CY'), 'CY 2027 0 el'); assert.equal(of('calendar 2027', ''), ' 2027 0 en'); assert.equal(of('next month calendar', 'US', '2027-05-10'), 'US 2027 6 en');
  assert.equal(of('march calendar', 'US', '2027-03-31'), 'US 2027 3 en'); assert.equal(of('march calendar', 'US', '2027-04-01'), 'US 2028 3 en');
});

test('other calendars are not taken for it', () => {
  for (const q of ['google calendar', 'advent calendar', 'economic calendar', 'lunar calendar 2027', 'gregorian calendar', 'κινέζικο ημερολόγιο', 'calendar 1999', 'calendar of events january 2027', 'may', '2027']) assert.equal(of(q), null, q);
  assert.equal(instant('αργίες 2027', T).kind, 'dayoff'); assert.equal(instant('calendar 2027', T).kind, 'month');
});

test('every month from 2000 to 2099 has its days under the right weekday, once each', () => {
  for (let y = 2000; y < 2100; y++) for (let m = 1; m <= 12; m++) for (const first of [0, 1]) {
    const l = weeks(y, m, first), days = l.flat().filter(Boolean), last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    assert.ok(l.length >= 4 && l.length <= 6 && l.every(w => w.length === 7 && w.some(Boolean))); assert.deepEqual(days, Array.from({ length: last }, (_, i) => `${y}-${String(m).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`));
    for (const w of l) w.forEach((d, i) => d && assert.equal(new Date(d + 'T12:00Z').getUTCDay(), (first + i) % 7));
  }
});

test('the holidays in it are those of the country', () => {
  const days = (land, year, m) => free({ land, year, month: m }).map(r => r.date.slice(5)).join(' ');
  assert.equal(days('GR', 2027, 1), '01-01 01-06'); assert.equal(days('US', 2027, 7), '07-05'); assert.equal(days('GR', 2027, 4), '04-30'); assert.equal(days('', 2027, 1), ''); assert.ok(days('GR', 2027, 0).split(' ').length >= 10);
});

test('the whole multiplication table', () => {
  for (const [q, to] of [['multiplication table', 10], ['times tables', 10], ['times table 1 to 12', 12], ['προπαίδεια', 10], ['η προπαίδεια μέχρι το 12', 12], ['πίνακας πολλαπλασιασμού', 10]]) assert.deepEqual([maths(q)?.kind, maths(q)?.to], ['times', to], q);
  assert.equal(maths('7 times table').kind, 'handy'); assert.equal(maths('times table up to 50'), null); assert.equal(maths('periodic table'), null);
});

test('a day and a table for guests, asked in the ways that people write', () => {
  assert.equal(instant('αντίστροφη μέτρηση πρωτοχρονιά', T).kind, 'days'); assert.equal(instant('αντίστροφη μέτρηση 10 λεπτά', T).kind, 'timer');
  assert.equal(instant('πόσα κιλά γαλοπούλα για 8', T).answer, 'περίπου 3,6 κιλά'); assert.equal(instant('how much turkey for 10', T).answer, 'about 4.5 kg (10 lb)');
});
