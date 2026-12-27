// "What is coming up": the days in made-up notes, papers, calendar files and address books.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { births, calls, dates, events } from '../teddyos/dates.js';
import { ahead, wantsDates } from '../teddyos/dates-ask.js';
import { again, birthday, coming, dayFile } from '../teddyos/dates-view.js';
import { wantsBills } from '../teddyos/bills-ask.js';
import { frame } from './teddyos-frame.mjs';

const WRITTEN = Date.UTC(2026, 11, 20), NOW = new Date(2026, 11, 27, 13).getTime(), DIRS = new Map([['home', 'Home']]);
const brief = (text, first = false) => dates(text, WRITTEN, first).map(d => `${d.day}${d.until ? `..${d.until}` : ''}${d.time ? ` ${d.time}` : ''} ${d.kinds[0] || '-'}`);

test('a day is found with its hour and with what it is for', () => {
  for (const [text, want] of [
    ['Dentist appointment: Tuesday 12 January 2027 at 10:30', '2027-01-12 10:30 meet'], ['Your passport is valid until 14/03/2031.', '2031-03-14 ends'], ['Submit the application by March 3, 2027', '2027-03-03 due'], ['Meeting on 3 February 2027, 3 pm', '2027-02-03 15:00 meet'],
    ['Flight EX123 departs 05 Feb 2027 07:45', '2027-02-05 07:45 trip'], ['Date of birth: 4 May 1990', '1990-05-04 birthday'], ['The course starts on 11 January 2027', '2027-01-11 starts'], ['RSVP to the wedding by 1 February 2027', '2027-02-01 due'],
    ['Λήξη ισχύος: 30/06/2027', '2027-06-30 ends'], ['Η συνέλευση θα γίνει στις 20 Ιανουαρίου 2027 και ώρα 19:30', '2027-01-20 19:30 meet'], ['Ραντεβού με τον οδοντίατρο 12 Ιανουαρίου 2027 στις 6 μ.μ.', '2027-01-12 18:00 meet'], ['Υποβολή αιτήσεων έως 15 Φεβρουαρίου 2027', '2027-02-15 due'],
  ]) assert.deepEqual(brief(text), [want], text);
});
test('the day on which a paper was written is not a day to wait for', () => { for (const t of ['Invoice date: 12/01/2027', 'Ημερομηνία έκδοσης: 12/01/2027', 'Last updated 12 January 2027', 'the version of 12.01.2027']) assert.deepEqual(brief(t), [], t); });
test('a day without its year is the next one after the file was written, and its weekday decides', () => {
  assert.deepEqual(brief('Exam on 15 January, 9 am'), ['2027-01-15 09:00 meet']); assert.deepEqual(brief('Exam on Monday 15 January, 9 am'), ['2024-01-15 09:00 meet']); assert.deepEqual(brief('Exam on Friday 15 January, 9 am'), ['2027-01-15 09:00 meet']); assert.ok(dates('Exam on 15 January, 9 am', WRITTEN)[0].guess); assert.ok(!dates('Exam on 15 January 2027', WRITTEN)[0].guess);
  assert.deepEqual(brief('Party on 1 December'), ['2026-12-01 meet']); assert.deepEqual(brief('We may 3 times ask, and Mar 3 people'), []);
});
test('some days in a row are one, and a year is a beginning and an end', () => {
  assert.deepEqual(brief('Conference in Rome, 12-14 March 2027'), ['2027-03-12..2027-03-14 meet']); assert.deepEqual(brief('Trip: 12 March 2027 - 19 March 2027'), ['2027-03-12..2027-03-19 trip']); assert.deepEqual(brief('Συνέδριο 5 έως 7 Φεβρουαρίου 2027'), ['2027-02-05..2027-02-07 meet']);
  assert.deepEqual(brief('Contract from 1 January 2025 to 31 December 2027'), ['2025-01-01 starts', '2027-12-31 ends']);
});
test('the line above names a day that stands alone, but another item of a list does not', () => {
  const [d] = dates('Date of issue\n14 MAR 2021\nDate of expiry\n14 MAR 2031', WRITTEN); assert.equal(d.day, '2031-03-14'); assert.equal(d.text, 'Date of expiry: 14 MAR 2031'); assert.equal(d.line, 4);
  assert.deepEqual(dates('- Call the plumber\n- car service on 29 December', WRITTEN).map(x => x.text), ['car service on 29 December']); assert.deepEqual(brief('- [x] Exam on 15 January 2027\n- [ ] Exam on 16 January 2027'), ['2027-01-16 meet']);
});
test('the first line of a table says what its days are for', () => {
  const l = dates('Task\tDue date\tInvoice date\nReport\t2027-02-03\t2026-12-01\nSlides\t2027-02-10\t2026-12-02', WRITTEN); assert.deepEqual(l.map(d => [d.day, d.kinds[0], d.line]), [['2027-02-03', 'due', 2], ['2027-02-10', 'due', 3]]);
  const b = dates('Name,Birthday\n"Sample, Nikos",12/11/1990', WRITTEN)[0]; assert.equal(b.day, '1990-11-12'); assert.equal(b.text, 'Sample, Nikos · 12/11/1990'); assert.ok(b.yearly);
});
test('3/4/2027 is told by the other days of the text, and otherwise both days are given', () => {
  assert.deepEqual(brief('Exam 3/4/2027', true), ['2027-03-04 meet']); assert.equal(dates('Exam 3/4/2027', WRITTEN, true)[0].or, '2027-04-03'); assert.equal(dates('Exam 3/4/2027', WRITTEN, false)[0].or, '2027-03-04');
  const l = dates('Exam 3/4/2027\nExam 15/4/2027', WRITTEN, true); assert.equal(l[0].day, '2027-04-03'); assert.equal(l[0].or, undefined); assert.equal(dates('Meeting 3/4/2027, €20', WRITTEN, true)[0].day, '2027-04-03'); assert.equal(dates('Εξέταση 3/4/2027', WRITTEN, true)[0].or, undefined);
});

const ICS = ['BEGIN:VCALENDAR', 'BEGIN:VEVENT', 'DTSTART;TZID=Europe/Athens:20260907T180000', 'RRULE:FREQ=WEEKLY;BYDAY=MO,WE;UNTIL=20270131T000000Z', 'EXDATE;TZID=Europe/Athens:20270104T180000', 'SUMMARY:English cl', ' ass', 'LOCATION:Room 4\\, Main St', 'END:VEVENT', 'BEGIN:VEVENT', 'DTSTART;VALUE=DATE:20270115', 'SUMMARY:Exam', 'STATUS:CANCELLED', 'END:VEVENT', 'BEGIN:VTODO', 'DUE:20270120T120000Z', 'SUMMARY:Send it', 'END:VTODO', 'BEGIN:VEVENT', 'DTSTART;VALUE=DATE:20150312', 'RRULE:FREQ=YEARLY', 'SUMMARY:Birthday of Alex Sample', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
test('a calendar file gives its events with their place and their line, and not those that were cancelled', () => {
  const [a, b, c, ...rest] = events(ICS); assert.deepEqual([a.day, a.time, a.text, a.line, a.zone], ['2026-09-07', '18:00', 'English class, Room 4, Main St', 2, 'Europe/Athens']); assert.equal(b.kinds[0], 'due'); assert.equal(b.line, 15); assert.ok(c.yearly && c.any && !c.repeat); assert.equal(rest.length, 0);
  assert.deepEqual(again(a, '2026-12-27', '2027-02-01'), ['2026-12-28', '2026-12-30', '2027-01-06', '2027-01-11', '2027-01-13', '2027-01-18', '2027-01-20', '2027-01-25', '2027-01-27']);
});
test('an event comes back by its rule', () => {
  const on = (day, rule, to = '2027-04-01', most) => again(events(`BEGIN:VEVENT\nDTSTART;VALUE=DATE:${day}\nRRULE:${rule}\nSUMMARY:Sample\nEND:VEVENT`)[0], '2026-12-27', to, most);
  assert.deepEqual(on('20261201', 'FREQ=MONTHLY;BYDAY=2TU'), ['2027-01-12', '2027-02-09', '2027-03-09']); assert.deepEqual(on('20261201', 'FREQ=MONTHLY;BYDAY=-1FR'), ['2027-01-29', '2027-02-26', '2027-03-26']); assert.deepEqual(on('20260131', 'FREQ=MONTHLY'), ['2026-12-31', '2027-01-31', '2027-03-31']);
  assert.deepEqual(on('20261220', 'FREQ=DAILY;INTERVAL=3', '2027-01-05'), ['2026-12-29', '2027-01-01', '2027-01-04']); assert.deepEqual(on('20261225', 'FREQ=WEEKLY;COUNT=3'), ['2027-01-01', '2027-01-08']); assert.deepEqual(on('20261227', 'FREQ=WEEKLY;INTERVAL=2;BYDAY=SU', '2027-02-01'), ['2026-12-27', '2027-01-10', '2027-01-24']);
  assert.deepEqual(on('20250215', 'FREQ=YEARLY'), ['2027-02-15']); assert.deepEqual(on('20261220', 'FREQ=DAILY', '2028-01-01', 2), ['2026-12-27', '2026-12-28']); assert.deepEqual(on('20270115', 'FREQ=MONTHLY;BYDAY=MO,TU;BYSETPOS=1'), ['2027-01-15'], 'a rule that is not read counts once');
});
test('an address book gives birthdays, and each comes back next year', () => {
  const l = births('BEGIN:VCARD\r\nFN:Alex Sample\r\nBDAY:1987-01-04\r\nEND:VCARD\r\nBEGIN:VCARD\r\nFN:Kim Sample\r\nBDAY:--0229\r\nEND:VCARD\r\nBEGIN:VCARD\r\nFN:Lee Sample\r\nEND:VCARD'); assert.deepEqual(l.map(d => [d.text, d.day, d.line]), [['Alex Sample', '1987-01-04', 1], ['Kim Sample', '0000-02-29', 5]]);
  assert.deepEqual(birthday(l[0], '2026-12-27'), ['2027-01-04', 40]); assert.deepEqual(birthday(l[0], '2027-01-04'), ['2027-01-04', 40]); assert.deepEqual(birthday(l[0], '2027-01-05'), ['2028-01-04', 41]); assert.deepEqual(birthday(l[1], '2026-12-27'), ['2027-02-28', 0]); assert.deepEqual(birthday(l[1], '2028-01-01'), ['2028-02-29', 0]);
});

const ask = (q, now = NOW) => wantsDates(q, now, DIRS), day = ms => (ms === Infinity ? '' : new Date(ms).toLocaleDateString('sv'));
test('a question about days ahead is understood', () => {
  for (const [q, kinds, words, from, to, one = false] of [
    ['what is coming up', '', '', '2026-12-27', ''], ["what's coming up this week", '', '', '2026-12-27', '2026-12-28'], ['what do i have on friday', '', '', '2027-01-01', '2027-01-02'], ['am i free on saturday', '', '', '2027-01-02', '2027-01-03'], ['anything on 15 january', '', '', '2027-01-15', '2027-01-16'], ['what do i have in march', '', '', '2027-03-01', '2027-04-01'],
    ['when is my flight to Rome', 'trip', 'flight,rome', '2026-12-27', '', true], ['when is my car service', '', 'car,service', '2026-12-27', '', true], ['how many days until my exam', 'meet', 'exam', '2026-12-27', '', true], ['whose birthday is next', 'birthday', '', '2026-12-27', '', true], ['birthdays in march', 'birthday', '', '2027-03-01', '2027-04-01'], ['which contracts end in 2027', 'ends', 'contracts', '2027-01-01', '2028-01-01'], ['plans for the weekend', '', '', '2026-12-27', '2026-12-28'],
    ['τι έρχεται', '', '', '2026-12-27', ''], ['τι έχω την Παρασκευή', '', '', '2027-01-01', '2027-01-02'], ['τι έχω στις 15 Ιανουαρίου', '', '', '2027-01-15', '2027-01-16'], ['πότε είναι η πτήση μου', 'trip', 'πτηση', '2026-12-27', '', true], ['επόμενα ραντεβού', 'meet', '', '2026-12-27', ''], ['γενέθλια τον Μάρτιο', 'birthday', '', '2027-03-01', '2027-04-01'], ['πότε έχει γενέθλια η Μαρία', 'birthday', 'μαρια', '2026-12-27', ''],
  ]) { const w = ask(q); assert.ok(w, q); assert.deepEqual([w.kinds.join(), w.words.join(), day(w.from), day(w.to), w.one], [kinds, words, from, to, one], q); }
  assert.equal(ask('what is coming up in home').dir, 'Home'); assert.equal(ask('dates in my files').loose, false); assert.equal(ask('upcoming events').loose, true);
});
test('what is not about days ahead is left to the others', () => { for (const q of ['my flight is delayed', 'i missed my flight', 'when is my birthday', 'when is my name day', 'how do i write a test in python', 'test my code', 'my exam papers', 'how long is all my music', 'when will i get my tax refund 2027', 'photos from last week', 'what did i do yesterday', 'i need a greek cooking class', 'how much ice do i need for a party', 'έχασα την πτήση μου', 'files i changed this week', 'days until easter', 'pizza near me', 'what do i have to pay']) assert.equal(ask(q), null, q); });
test('all deadlines go to the days, and a named paper or a payment to the bills', () => {
  const first = q => ahead(wantsBills(q, NOW, DIRS), ask(q)).map(w => w?.ask || null); assert.deepEqual(first('upcoming deadlines'), ['dates', 'bills']); assert.deepEqual(first('what expires this year'), ['dates', 'bills']); assert.deepEqual(first('when does my passport expire'), ['bills', 'dates']); assert.deepEqual(first('what do i have to pay this month'), ['bills', null]); assert.deepEqual(first('what is coming up'), ['dates', null]); assert.deepEqual(first('days until easter'), [null, null]);
});

const found = (day, text, more = {}) => ({ day, text, kinds: ['meet'], path: 'a.txt', line: 1, time: '', near: 2, ...more }), when = { today: '2026-12-27', from: '2026-12-27', to: '' }, any = { kinds: [], words: [] };
test('days are put in order, once each, with what is not clear and the birthdays apart', () => {
  const r = coming(any, [found('2027-02-01', 'B'), found('2027-01-10', 'Exam', { time: '09:00' }), found('2027-01-10', 'exam!', { path: 'b.txt' }), found('2027-01-05', 'X', { kinds: [] }), found('1990-05-04', 'Kim', { kinds: ['birthday'], yearly: true }), found('2026-12-01', 'past')], when);
  assert.deepEqual(r.list.map(d => [d.on, d.text, d.twins]), [['2027-01-10', 'Exam', ['b.txt']], ['2027-02-01', 'B', []]]); assert.deepEqual(r.others.map(d => d.text), ['X']); assert.deepEqual(r.births.map(d => [d.on, d.age]), [['2027-05-04', 37]]);
});
test('something that has begun and goes on still counts', () => { assert.equal(coming(any, [found('2026-12-25', 'Trip', { until: '2026-12-29' })], when).list.length, 1); assert.equal(coming(any, [found('2026-12-20', 'Trip', { until: '2026-12-26' })], when).list.length, 0); });
test('words count in the sentence first, then near the day, then in the file', () => {
  const l = [found('2027-01-10', 'a', { near: 0 }), found('2027-01-11', 'b', { near: 1 }), found('2027-01-12', 'c', { near: 2 })], w = { kinds: [], words: ['exam'] }; assert.deepEqual(coming(w, l, when).list.map(d => d.text), ['c']); assert.deepEqual(coming(w, l.slice(0, 2), when).list.map(d => d.text), ['b']); const r = coming(w, l.slice(0, 1), when); assert.deepEqual(r.list.map(d => d.text), ['a']); assert.ok(r.weak);
});
test('the way there and the way back of one booking stay together', () => { const l = [found('2027-02-05', 'Departure', { near: 1, kinds: ['trip'] }), found('2027-02-09', 'Return flight', { kinds: ['trip'] }), found('2027-02-07', 'Ferry', { near: 1, kinds: ['trip'], path: 'b.txt' })]; assert.deepEqual(coming({ kinds: ['trip'], words: ['flight'] }, l, when).list.map(d => d.text), ['Departure', 'Return flight']); });
test('an event that comes back is one line, and in one month every day of it', () => {
  const e = found('2026-12-07', 'Class', { repeat: { freq: 'week', every: 1, on: [], nth: 0, until: '', count: 0 }, not: [] }); assert.deepEqual(coming(any, [e], when).list.map(d => d.on), ['2026-12-28']); assert.deepEqual(coming(any, [e], { ...when, from: '2027-01-01', to: '2027-02-01' }).list.map(d => d.on), ['2027-01-04', '2027-01-11', '2027-01-18', '2027-01-25']);
});
test('the calendar has the hour, the last day and the birthday, and nothing that came from a calendar', () => {
  const s = dayFile([found('2027-01-10', 'Exam', { on: '2027-01-10', time: '09:00' }), found('2027-03-12', 'Trip', { on: '2027-03-12', until: '2027-03-14' }), found('1990-05-04', 'Kim', { on: '2027-05-04', yearly: true }), found('2027-01-11', 'Old', { on: '2027-01-11', path: 'x.ics' })], '2026-12-27', 'Dates');
  assert.match(s, /DTSTART:20270110T090000\r\nDURATION:PT1H/); assert.match(s, /DTSTART;VALUE=DATE:20270312\r\nDTEND;VALUE=DATE:20270315/); assert.match(s, /DTSTART;VALUE=DATE:20270504\r\nDTEND;VALUE=DATE:20270505\r\nRRULE:FREQ=YEARLY/); assert.ok(!s.includes('Old')); assert.equal(s.match(/BEGIN:VEVENT/g).length, 3);
});

test('the frame reads the files, knows what was paid and gives the last day before today', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'days-')), f = await frame(), put = (name, text) => new File([text], name, { lastModified: WRITTEN });
  try {
    const l = [put('notes.md', 'Dentist appointment: 12 January 2027 at 10:30\nDentist appointment: 3 March 2026'), put('power.txt', 'Example Energy invoice\nDue date: 18/01/2027\nTotal amount due: €84.20'), put('water.txt', 'Water bill\nDue date: 19/01/2027\nTotal due: €22.00\nPAID'), put('booking.txt', 'Athens to Rome\nFlight EX 1\nDeparture: 5 February 2027, 07:45'), put('a.ics', ICS), put('run.js', '// Exam on 15 January 2027')];
    await f.ask('take', l.map(x => ({ path: x.name, name: x.name, file: x }))); const run = words => f.ask('dates', l.map(x => x.name), words, '2026-12-27', false, 5000);
    const r = await run([]); assert.deepEqual(r.list.filter(d => d.path !== 'a.ics').map(d => [d.path, d.day, d.sum?.value]).sort(), [['booking.txt', '2027-02-05', undefined], ['notes.md', '2027-01-12', undefined], ['power.txt', '2027-01-18', 84.2]]); assert.deepEqual(r.paid, ['2027-01-19']); assert.equal(r.last.day, '2026-03-03'); assert.equal(r.list.filter(d => d.path === 'a.ics').length, 3);
    assert.deepEqual((await run(['Rome'])).list.map(d => [d.path, d.near]), [['booking.txt', 1]]); assert.deepEqual((await run(['οδοντίατρος'])).list.map(d => [d.path, d.near]), [['notes.md', 2]], 'the other language');
  } finally { f.close(); fs.rmSync(dir, { recursive: true, force: true }); }
});
test('a file is read by its ending', () => { assert.equal(calls('x.ics', ICS, WRITTEN).length, 3); assert.equal(calls('X.VCF', 'BEGIN:VCARD\nFN:A\nBDAY:19900312\nEND:VCARD', WRITTEN).length, 1); assert.equal(calls('x.txt', 'Exam on 15 January 2027', WRITTEN).length, 1); });
