// When the next eclipse is. The dates are those of the tables of NASA for 2021 to 2030.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { ECLIPSES, answerEclipse, eclipse, eclipses } from '../tsearch/eclipses.js';
import { instant } from '../tsearch/instant.js'; import { moonsAfter } from '../tsearch/almanac.js';

process.env.TZ = 'Europe/Athens';
const T = '2026-12-24', now = Date.parse('2026-12-24T12:00Z'), of = q => eclipse(q, T, now);
test('the table is in order, and every eclipse is at a new or a full moon', () => {
  assert.equal(ECLIPSES.length, 20); ECLIPSES.forEach((x, i) => { assert.ok(!i || x.at > ECLIPSES[i - 1].at); const near = moonsAfter(x.at - 864e5, 2).find(m => m.phase === (x.body === 's' ? 'new' : 'full')); assert.ok(near && Math.abs(near.at - x.at) < 12 * 36e5, new Date(x.at).toISOString()); assert.ok(x.seen.length); assert.equal(x.path.length > 0, x.body === 's' && x.type !== 'partial'); });
});
test('which eclipse a search asks for', () => {
  for (const [q, answer] of [['when is the next eclipse', 'February 6, 2027'], ['next solar eclipse in Greece', 'August 2, 2027'], ['total solar eclipse Spain', 'August 2, 2027'], ['eclipse August 2027', 'August 2, 2027'], ['blood moon', 'December 31, 2028'], ['next total lunar eclipse', 'December 31, 2028'], ['next annular eclipse in Greece', 'June 1, 2030'], ['πότε είναι η επόμενη έκλειψη Ηλίου που φαίνεται από την Ελλάδα;', '2 Αυγούστου 2027'], ['έκλειψη σελήνης 2028', '12 Ιανουαρίου 2028'], ['ματωμένο φεγγάρι', '31 Δεκεμβρίου 2028']]) assert.equal(of(q)?.answer, answer, q);
  assert.equal(of('lunar eclipse march 2027').answer, 'None'); assert.match(of('next lunar eclipse in greece').lines.join(' '), /hard to see\. The next one that is plain to see is on January 12, 2028/);
});
test('an eclipse of the Moon has the day of the clock of whoever asks, one of the Sun the day of the tables', () => { process.env.TZ = 'America/Los_Angeles'; try { assert.equal(of('lunar eclipse january 2028').answer, 'January 11, 2028'); assert.equal(of('solar eclipse august 2027').answer, 'August 2, 2027'); } finally { process.env.TZ = 'Europe/Athens'; } });
test('a search for a page or for something else is no question', () => {
  for (const q of ['eclipse', 'solar eclipse', 'total solar eclipse', 'έκλειψη', 'έκλειψη ηλίου', 'eclipse ide', 'twilight eclipse', 'what is an eclipse', 'how does an eclipse work', 'why is the moon red in an eclipse', 'next eclipse in canada', 'solar eclipse 2035', 'eclipse 2024']) assert.equal(of(q), null, q);
});
test('it says who sees it, how to look, and what comes after', () => {
  const lines = q => answerEclipse(eclipses(q, T), now, 'Europe/Athens').lines.join(' '), far = answerEclipse(eclipses('next solar eclipse', T), now, 'America/New_York').lines.join(' ');
  assert.match(lines('next solar eclipse'), /ring is seen only on a narrow path through Chile, Argentina.*not seen from Greece.*eclipse glasses.*After it: August 2, 2027 \(total solar eclipse\)/); assert.doesNotMatch(far, /Greece/); assert.match(lines('eclipse june 2029'), /partial solar/i); assert.match(lines('lunar eclipse june 2029'), /Moon sets before the middle/); assert.match(lines('solar eclipse june 2030'), /can be seen from Greece too/); assert.match(lines('επόμενη έκλειψη ηλίου'), /Από την Ελλάδα δεν φαίνεται/);
});
test('after the last one of the tables there is no answer, and no wrong one', () => { assert.equal(eclipse('next eclipse', '2031-01-01', Date.parse('2031-01-01T12:00Z')), null); assert.equal(eclipse('next eclipse', '2027-08-03', Date.parse('2027-08-03T12:00Z')).answer, 'August 17, 2027'); });
test('the search page has the card, with the words that NASA asks for', () => { const a = instant('next solar eclipse', T); assert.equal(a.kind, 'basic'); assert.match(a.source[0], /Eclipse Predictions by Fred Espenak, NASA’s GSFC/); assert.match(a.source[1], /^https:\/\/eclipse\.gsfc\.nasa\.gov\//); assert.equal(instant('what is 2027 in chinese zodiac', T).kind, 'sign'); });
