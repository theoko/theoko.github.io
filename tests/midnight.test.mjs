// When a new year begins somewhere else, on the clock of the visitor.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { PLACES, atEnds, atPlace, begins, inList, onClock, order, turns } from '../tsearch/midnight.js'; import { instant } from '../tsearch/instant.js';

const NOW = '2026-12-24', AT = Date.parse('2026-12-24T12:00Z'), ZONE = 'Europe/Athens', place = (q, now = AT, today = NOW) => { const v = turns(q, today), p = inList(v.place); return atPlace(v, [{ zone: p.zone, name: v.el ? p.el : p.en }], now, ZONE); };
test('a place, in many words and both languages', () => {
  for (const q of ['what time is new year in Sydney', "when is New Year's Eve in Sydney?", 'when does the new year start in sydney', 'when does it become 2027 in Sydney', 'when does Sydney enter 2027', 'when does 2027 begin in Sydney']) { assert.deepEqual(turns(q, NOW), { ask: 'place', place: q.includes('sydney') ? 'sydney' : 'Sydney', year: 2027, el: false }, q); const a = place(q); assert.equal(a.answer, '3:00 PM on Thursday, December 31', q); assert.match(a.lines[0], /^9 hours before/); }
  for (const [q, p] of [['τι ώρα αλλάζει ο χρόνος στη Νέα Υόρκη', 'Νέα Υόρκη'], ['πότε μπαίνει η Νέα Υόρκη στο 2027;', 'Νέα Υόρκη'], ['πότε αλλάζει χρόνο η Νέα Υόρκη', 'Νέα Υόρκη']]) { assert.equal(turns(q, NOW)?.place, p, q); const a = place(q); assert.match(a.answer, /^7:00 π\.μ\., Παρασκευή 1 Ιανουαρίου$/, q); assert.match(a.lines[0], /^7 ώρες αφού/); }
  assert.match(place('when is new year in India').answer, /^8:30 PM/); assert.equal(place('when does 2027 start in Athens').lines[0], 'The same moment as where you are.'); assert.deepEqual([inList('the Philippines').zone, inList('London').en, inList('την πόλη')], ['Asia/Manila', 'London', null]);
});
test('is it there yet', () => {
  const q = 'is it 2027 in Sydney yet'; assert.equal(turns(q, NOW).ask, 'now'); assert.equal(place(q).answer, 'Not yet'); const at = Date.parse('2026-12-31T14:00Z'); assert.equal(place(q, at, '2026-12-31').answer, 'Yes'); assert.equal(place('μπήκε το 2027 στο Σίδνεϊ', at, '2026-12-31').answer, 'Ναι'); assert.match(place('what time is new year in sydney', at, '2026-12-31').lines.at(-1), /begun there already/);
  assert.equal(turns('is it new year in Tokyo', '2027-01-01').year, 2027, 'on the first day the new year is the one that began'); assert.equal(turns('new year in the future', NOW), null);
});
test('the first, the last and all of them', () => {
  for (const q of ['which country celebrates new year first', 'first country to enter 2027', 'where does the new year start first', 'ποια χώρα μπαίνει πρώτη στο 2027', 'πού αλλάζει πρώτα ο χρόνος']) { const v = turns(q, NOW); assert.equal(v?.ask, 'first', q); assert.match(atEnds(v, AT, ZONE).answer, /Kiribati|Κιριμπάτι/); }
  for (const q of ['last country to celebrate new year', 'last place on earth to see the new year', 'ποια χώρα αλλάζει τελευταία χρόνο']) { const v = turns(q, NOW); assert.equal(v?.ask, 'last', q); const a = atEnds(v, AT, ZONE); assert.match(a.answer, /American Samoa and Niue|Αμερικανική Σαμόα και Νιούε/); assert.match(a.lines[1], /nobody lives|δεν μένει κανείς/); }
  for (const q of ['new year around the world', '2027 around the world', 'new year time zones', 'πρωτοχρονιά σε όλο τον κόσμο', 'τι ώρα αλλάζει ο χρόνος σε κάθε χώρα']) { const v = turns(q, NOW); assert.equal(v?.ask, 'around', q); const a = atEnds(v, AT, ZONE); assert.ok(a.rows.length > 30); assert.equal(a.rows.filter(r => r.here).length, 1); }
});
test('every clock of the list is known, in order, and from first to last it takes 25 hours', () => {
  const l = order(2027); assert.equal(l.reduce((s, x) => s + x.en.length, 0), PLACES.length); assert.ok(l.every((x, i) => !i || x.at > l[i - 1].at)); assert.equal((l.at(-1).at - l[0].at) / 36e5, 25); assert.equal(new Date(begins(2027, 'Asia/Kathmandu')).toISOString(), '2026-12-31T18:15:00.000Z'); assert.ok(PLACES.every(p => p.length === 3 && /[α-ω]/i.test(p[2])));
  assert.equal(onClock(Date.parse('2026-12-31T11:00Z'), true, ZONE), '1:00 μ.μ., Πέμπτη 31 Δεκεμβρίου');
});
test('a country with several clocks', () => {
  const v = turns('what time is new year in Australia', NOW), a = atPlace(v, [{ zone: 'Australia/Perth', name: 'Perth' }, { zone: 'Australia/Sydney', name: 'Sydney' }, { zone: 'Australia/Melbourne', name: 'Melbourne' }], AT, ZONE, 'Australia'); assert.match(a.ask, /^Australia:/); assert.equal(a.answer, '3:00 PM on Thursday, December 31'); assert.match(a.lines[0], /^Sydney and Melbourne: 9 hours before/i); assert.equal(a.lines[1], 'Perth: 6:00 PM on Thursday, December 31.');
});
test('other questions are not taken', () => {
  for (const q of ["when is new year's day", 'when is chinese new year', 'new year resolutions', 'happy new year in greek', '2027 world cup', 'when is easter 2027 in greece', 'when does ramadan start 2027', 'when is 2027 eurovision', "new year's eve midnight mass", 'which country is first in 2027', 'πότε είναι το πάσχα το 2027', 'πότε γιορτάζει ο Γιώργος το 2027', 'πότε ξεκινάει η χρονιά στα σχολεία', 'first day of the new year', 'last year', 'when was new year 1990 in london']) assert.equal(turns(q, NOW), null, q);
  assert.equal(instant('time in Tokyo', NOW).kind, 'time'); assert.equal(instant('τι ώρα αλλάζει ο χρόνος στη Νέα Υόρκη', NOW).kind, 'turn'); assert.match(fs.readFileSync(new URL('../tsearch/cards.js', import.meta.url), 'utf8'), /midnightCard\(\{ find,/);
});
