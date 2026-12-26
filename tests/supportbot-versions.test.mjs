// The dates of a document for a calendar, and two versions of a document next to each other. All documents here are made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { calendar, dayOf, days, orderOf, titleOf } from '../supportbot/calendar.js'; import { sections } from '../supportbot/docs.js'; import { facts } from '../supportbot/facts.js'; import { asText, versions } from '../supportbot/versions.js';
import { CONTRACTS } from './fixtures/made-up-contracts.mjs';

const text = name => CONTRACTS.find(x => x.name === name).text, doc = s => sections([['a.md', s]]), dates = s => facts(doc(s)).find(x => x.kind === 'date')?.items || [], TODAY = '2026-12-26';

test('a date is one day, or a day of every month, or nothing for a calendar', () => {
  for (const [s, on] of [['31 August 2027', '2027-08-31'], ['August 31, 2027', '2027-08-31'], ['May 1st, 2027', '2027-05-01'], ['1η Φεβρουαρίου 2027', '2027-02-01'], ['31 Μαΐου 2028', '2028-05-31'], ['2027-03-04', '2027-03-04'], ['12.6.2027', '2027-06-12'], ['31/8/27', '2027-08-31'], ['8/31/2027', '2027-08-31']]) assert.deepEqual(dayOf(s), { on }, s);
  for (const [s, each] of [['the 5th of each month', 5], ['5 κάθε μήνα', 5], ['1st day of each month', 1], ['the last day of every month', -1], ['πέμπτη μέρα κάθε μήνα', 5]]) assert.deepEqual(dayOf(s), { each }, s);
  for (const s of ['3/4/2027', '30 February 2027', '2027-02-30', 'March 2027', '15 March', 'the fifth of the month', 'the first working day of each month', 'πρώτο πενθήμερο κάθε μήνα', 'the third day']) assert.equal(dayOf(s), null, s);
});
test('3/4/2027 is read as the rest of the document writes its dates, and left out when that does not tell', () => {
  const l = (...v) => [{ values: v, text: v.join(' ') }]; assert.equal(orderOf(l('3/4/2027', '25/4/2027')), 'day'); assert.equal(orderOf(l('3/4/2027', '4/25/2027')), 'month'); assert.equal(orderOf(l('3/4/2027')), ''); assert.equal(orderOf(l('3/4/2027'), true), 'day'); assert.equal(orderOf(l('25/4/2027', '4/25/2027')), '');
  assert.equal(days(l('3/4/2027', '25/4/2027'), { today: TODAY }).list[0].on, '2027-04-03'); assert.equal(days(l('3/4/2027', '4/25/2027'), { today: TODAY }).list[0].on, '2027-03-04'); assert.deepEqual(days(l('3/4/2027'), { today: TODAY }), { list: [], past: 0, unclear: 1 });
});
test('the dates of a contract that are still to come, the nearest first', () => {
  const d = days(dates(text('ergo')), { today: TODAY, greek: true }); assert.deepEqual(d.list.map(x => x.on), ['2027-03-15', '2027-06-30']); assert.equal(d.past, 0); const e = days(dates(text('letter')), { today: TODAY }); assert.equal(e.past, 1); assert.deepEqual(e.list.map(x => x.each), [1]); assert.deepEqual(days(dates(text('ergo')), { today: '2027-06-30', greek: true }).list.map(x => x.on), ['2027-06-30'], 'today is not past');
  const long = e.list[0], t = titleOf(long); assert.ok(t.length <= 95 && t.startsWith('The tenant shall pay the landlord') && t.endsWith('1st day of each month'), t); assert.equal(titleOf({ text: 'You start on 4 January 2027.', value: '4 January 2027' }), 'You start on 4 January 2027');
});
test('the file has whole days, lines of 75 bytes at most, and a year of what comes every month', () => {
  const { list } = days([...dates(text('ergo')), ...dates(text('kinito'))], { today: TODAY, greek: true }), s = calendar(list, { name: 'Μισθωτήριο; α, β', today: TODAY, where: () => 'page 2', stamp: '2026-12-26T10:00:00.000Z' }), whole = s.replace(/\r\n /g, ''); assert.ok(s.endsWith('END:VCALENDAR\r\n') && s.split('\r\n').every(l => new TextEncoder().encode(l).length <= 75));
  assert.equal(whole.match(/BEGIN:VEVENT/g).length, list.length); assert.match(whole, /DTSTART;VALUE=DATE:20270315\r\nDTEND;VALUE=DATE:20270316\r\n/); assert.match(whole, /DTSTART;VALUE=DATE:20270105\r\nDTEND;VALUE=DATE:20270106\r\nRRULE:FREQ=MONTHLY;BYMONTHDAY=5;COUNT=12\r\n/); assert.match(whole, /X-WR-CALNAME:Μισθωτήριο\\; α\\, β/); assert.match(whole, /DESCRIPTION:Η σύμβαση λήγει στις 30 Ιουνίου 2027\.\\nΜισθωτήριο\\; α\\, β\\, page 2/);
  const first = (each, today) => /DTSTART;VALUE=DATE:(\d+)/.exec(calendar([{ each, text: 'x', value: 'x' }], { name: 'x', today }))[1]; assert.equal(first(26, TODAY), '20261226'); assert.equal(first(25, TODAY), '20270125'); assert.equal(first(31, '2027-02-01'), '20270331'); assert.equal(first(-1, '2027-02-01'), '20270228');
});

const OLD = text('letter'), NEW = OLD.replace('£1,150', '£1,240').replace("two months' notice", "three months' notice").replace('may be kept if', 'may only be kept if').replace('7. Sub-letting', '7. The tenant keeps the garden tidy.\n\n8. Sub-letting').replace(/6\. The landlord may raise[^\n]*\n\n/, '');
test('two versions: other figures, other words, what is new and what is gone', () => {
  assert.notEqual(OLD, NEW); const d = versions(doc(OLD), doc(NEW)); assert.deepEqual(d.figures.map(x => x.parts.filter(p => p[1]).map(p => p.join(' '))), [['£1,150 gone', '£1,240 new'], ['two gone', 'three new']]); assert.deepEqual(d.words.map(x => x.parts.filter(p => p[1])), [[['only', 'new']]]);
  assert.deepEqual(d.fresh.map(x => x.s), ['The tenant keeps the garden tidy.']); assert.deepEqual(d.gone.map(x => x.s), ['The landlord may raise the rent once in twelve months, by no more than 4%, and must say so six weeks before.']); assert.ok(d.share > 0.8); assert.equal(d.same + d.figures.length + d.words.length + d.fresh.length, versions(doc(NEW), doc(NEW)).same);
  const back = versions(doc(NEW), doc(OLD)); assert.equal(back.fresh.length, 1); assert.equal(back.gone[0].s, 'The tenant keeps the garden tidy.');
  const t = asText(d, { from: 'a', to: 'b' }); assert.match(t, /^# What changed from a to b\n\n## Other figures\n\n- Before: The tenant shall pay the landlord £1,150 /); assert.match(t, /## Gone\n\n- The landlord may raise/);
});
test('"not" and "never" are a change of words, and case, signs, spaces and the number of a point are none', () => {
  const one = 'The tenant may paint the walls.\n\nThe landlord pays for repairs.', d = versions(doc(one), doc(one.replace('may paint', 'may not paint'))); assert.deepEqual(d.words.map(x => x.parts.filter(p => p[1])), [[['not', 'new']]]); assert.equal(d.same, 1);
  const e = versions(doc('3. The tenant  may paint the walls'), doc('4. The Tenant may paint the walls.')); assert.equal(e.same, 1); assert.equal(e.figures.length + e.words.length + e.fresh.length + e.gone.length, 0);
});
test('Greek contracts, and two papers that are no versions of each other', () => {
  const flat = text('flat'), d = versions(doc(flat), doc(flat.replace('580 ευρώ', '620 ευρώ').replace('Απαγορεύεται η υπεκμίσθωση', 'Επιτρέπεται η υπεκμίσθωση'))); assert.deepEqual(d.figures.map(x => x.parts.filter(p => p[1]).map(p => p[0])), [['580', '620']]); assert.equal(d.words.length + d.fresh.length, 1); assert.ok(versions(doc(OLD), doc(text('room'))).share < 0.2);
});
test('a long document is compared in a moment', () => {
  const many = n => Array.from({ length: 2500 }, (_, i) => `Part ${i} of the plan speaks of item${i} and of room${i % 97}, which ${i % n ? 'stays' : 'moves'} where it is.`).join('\n\n'), t = performance.now(), d = versions(doc(many(1e9)), doc(many(5))); assert.ok(d.words.length + d.figures.length >= 480, `${d.words.length} ${d.figures.length}`); assert.ok(performance.now() - t < 8000);
});
