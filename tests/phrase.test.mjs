// When the words of a search are one thing that pages write about, no card may take them for a question. The pages here are made up.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { phrase, SIDE, spare } from '../tsearch/phrase.js';
import { instant } from '../tsearch/instant.js'; import { siteAsk } from '../tsearch/site.js';

const T = '2026-12-24', pages = ['Sailors watch the weather conditions at sea.', 'In bad Weather, conditions change. A precise definition is hard to give.', 'Athens is warm. The weather is mild.', 'Definitions differ. A precise-definition fan wrote this.', 'Ο καιρός και οι καιρικές συνθήκες.'];
test('words side by side in the pages are one thing', () => {
  for (const q of ['weather conditions', 'Weather  conditions', 'precise definition', 'καιρικές συνθήκες']) assert.equal(phrase(q, pages), true, q);
  for (const q of ['weather athens', 'athens weather', 'sea definition', 'weather', '', 'c++ [a', 'conditions weather']) assert.equal(phrase(q, pages), false, q);
});
test('it is a part of the pages and not a number, so it holds for an index of any size', () => {
  const far = 'A tide has no fixed meaning.', near = 'The tide meaning.'; const of = n => [near, ...Array(n).fill(far)]; assert.equal(phrase('tide meaning', of(Math.round(1 / SIDE) - 1)), true); assert.equal(phrase('tide meaning', of(Math.round(1 / SIDE))), false); assert.equal(phrase('tide meaning', of(500)), false);
});
test('cards say when they only guess', () => {
  for (const q of ['weather conditions', 'temperature changes', 'extreme weather', 'precise definition', 'word meaning', 'commonly known in english']) assert.equal(instant(q, T)?.guess, true, q);
  for (const q of ['weather in Athens', 'what is the weather like in New York', 'καιρός στην Αθήνα', 'define entropy', 'what does serendipity mean', 'meaning of irony', 'weather']) { const a = instant(q, T); assert.ok(a, q); assert.equal(a.guess, undefined, q); }
  assert.equal(instant('weather athens', T).place, 'athens'); assert.equal(instant('weather for New York', T).place, 'New York');
});
test('a question about what is on is about nothing else', () => {
  for (const q of ['greek events', 'greek events near me', 'greek events this weekend', 'greek events in jacksonville', 'greek festivals 2027', 'ελληνικές εκδηλώσεις κοντά μου', 'θεία λειτουργία', 'πού έχει λειτουργία την Κυριακή', 'λειτουργία Νέα Υόρκη', 'greek political events boston']) assert.equal(siteAsk(q)?.kind, 'events', q);
  for (const q of ['λειτουργικό σύστημα', 'λειτουργικό κόστος', 'λειτουργική απεικόνιση', 'ώρες λειτουργίας', 'ώρες λειτουργίας μουσείων Νέα Υόρκη', 'λειτουργία της καρδιάς', 'ancient greek festivals', 'greek political parties', 'greek communist party']) assert.notEqual(siteAsk(q)?.kind, 'events', q);
  assert.deepEqual(spare(' political near me ', w => w === 'me'), ['political']); assert.deepEqual(spare(' this weekend in some town ', w => w === 'this'), []);
});
