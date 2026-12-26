// The last games of American football: the college playoff and the rounds of the NFL up to the Super Bowl.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BOWLS, playoffs } from '../tsearch/playoffs.js';
import { instant } from '../tsearch/instant.js';

const NOW = '2026-12-26', of = (q, day = NOW, zone = 'America/New_York') => playoffs(q, day, zone), a = (q, day, zone) => of(q, day, zone)?.answer;

test('a bowl by its name', () => {
  assert.equal(a('fiesta bowl'), 'Wednesday, December 30, 7:30 PM in New York'); assert.equal(a('rose bowl 2027'), 'Friday, January 1, 8 PM in New York'); assert.match(a('national championship 2027'), /^Monday, January 25/); assert.ok(BOWLS.length >= 7);
});
test('the whole playoff names the next game, and a game that was played says so and gives no result', () => {
  assert.match(a('college football playoff'), /^Next: Fiesta Bowl/); assert.match(a('college football playoff', '2027-01-05'), /^Next: Orange Bowl/); const past = JSON.stringify(of('fiesta bowl', '2027-01-02')); assert.match(past, /played/i); assert.ok(!/\b\d{1,2}[-–]\d{1,2}\b/.test(of('fiesta bowl', '2027-01-02').lines.join(' ')), 'no score is made up');
});
test('the NFL and the halftime show', () => { assert.match(a('when are the nfl playoffs'), /January 16/); assert.equal(a('super bowl halftime show 2027'), 'Jay-Z'); });
test('on the clock of the visitor', () => { assert.match(JSON.stringify(of('fiesta bowl', NOW, 'Europe/Athens')), /2:30 AM|2:30/); });
test('nothing for other things or when the season is over', () => { for (const q of ['sugar', 'what is a sugar bowl', 'rose', 'peach bowl score', 'nfl schedule', 'salad bowl', 'super bowl 2027']) assert.equal(of(q), null, q); assert.equal(of('fiesta bowl', '2027-03-05'), null); });
test('the search page shows it, and the Super Bowl keeps its own card', () => { assert.equal(instant('college football playoff', NOW)?.kind, 'basic'); assert.equal(instant('super bowl 2027', NOW)?.kind, 'champions'); });
