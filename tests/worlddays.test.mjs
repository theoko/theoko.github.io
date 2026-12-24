import test from 'node:test';
import assert from 'node:assert/strict';
import { DAYS, worldDay } from '../tsearch/worlddays.js';
import { instant } from '../tsearch/instant.js';

const DAY = '2026-12-24', is = (l, day = DAY) => { for (const [q, ask, answer] of l) { const v = worldDay(q, day); assert.equal(v?.ask ?? null, ask, q); if (answer) assert.equal(v.answer, answer, q); } };

test('a world day by its name, in both languages', () => {
  is([["when is women's day", 'International Women’s Day', 'Monday, 8 March 2027'], ['world book day 2027', 'World Book Day', 'Friday, 23 April 2027'], ['Earth Day', 'Earth Day', 'Thursday, 22 April 2027'], ['ημέρα της γυναίκας', 'Παγκόσμια Ημέρα της Γυναίκας', 'Δευτέρα 8 Μαρτίου 2027'], ['παγκόσμια ημέρα βιβλίου', 'Παγκόσμια Ημέρα Βιβλίου'], ['πότε είναι η παγκόσμια ημέρα κατά του AIDS;', 'Παγκόσμια Ημέρα κατά του AIDS'], ['international day of peace', 'International Day of Peace'], ['international day for the elimination of violence against women', 'International Day for the Elimination of Violence against Women'], ['παγκόσμια ημέρα ζώων', 'Παγκόσμια Ημέρα των Ζώων']]);
  assert.match(worldDay('παγκόσμια ημέρα τρίτης ηλικίας', DAY).lines[0], /την 1η Οκτωβρίου/);
});

test('the next one: today counts, yesterday does not, and a year is kept', () => {
  is([["international women's day", 'International Women’s Day', 'Monday, 8 March 2027']], '2027-03-08'); assert.ok(worldDay("women's day", '2027-03-08').lines.includes('That is today.'));
  is([["international women's day", 'International Women’s Day', 'Wednesday, 8 March 2028'], ['earth day 2026', 'Earth Day', 'Wednesday, 22 April 2026']], '2027-03-09');
});

test('what a day and a month hold', () => {
  is([['what world day is it today', 'Monday, 8 March 2027', 'International Women’s Day'], ['παγκόσμια ημέρα αύριο', 'Τρίτη 9 Μαρτίου 2027', 'Καμία από τις γνωστές']], '2027-03-08'); is([['world days in april', 'World days in April'], ['παγκόσμιες ημέρες Μαρτίου', 'Παγκόσμιες ημέρες Μαρτίου'], ['world day 22 april', '22 April', 'Earth Day']]);
  assert.match(worldDay('world day today', '2026-12-24').lines[0], /^The next one: World Braille Day, 4 January\.$/);
});

test('a day that is somebody else’s, or no day at all, has no answer here', () => is(['food day', 'art day', "mother's day", 'independence day', 'world cup', 'world war', 'day of the dead 2027', 'the day of the jackal', 'ground hog day 2027', 'boxing day', 'παγκόσμια ημέρα', 'world day', 'ημέρα', 'rainy day'].map(q => [q, null])));

test('every day of the list is a real one and is found by its own name', () => {
  for (const x of DAYS) { const d = new Date(Date.UTC(2027, x.m - 1, x.d)); assert.equal(d.getUTCMonth() + 1, x.m, x.name[0]); assert.match(x.source[1], /^https:\/\//); }
  assert.ok(DAYS.every((x, i) => !i || DAYS[i - 1].m * 100 + DAYS[i - 1].d <= x.m * 100 + x.d), 'in the order of the year');
  const lost = DAYS.flatMap(x => x.name).filter(n => { const v = worldDay(`${/[α-ω]/i.test(n) ? 'πότε είναι η' : 'when is'} ${n.replace(/^Pi Day, the |^Ημέρα του π, /, '')}`, DAY); return !v || !DAYS.some(x => x.name.includes(n) && x.name.includes(v.ask)); }); assert.deepEqual(lost, []);
  assert.equal(instant('world water day', DAY).kind, 'basic'); assert.equal(instant("mother's day 2027", DAY).kind, 'days');
});
