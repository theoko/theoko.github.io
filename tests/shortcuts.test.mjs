import test from 'node:test';
import assert from 'node:assert/strict';
import { shortcuts } from '../tsearch/shortcuts.js';
import { discount } from '../tsearch/discount.js';
import { instant } from '../tsearch/instant.js';

const DAY = '2026-12-24', is = (q, want) => assert.equal(shortcuts(q)?.answer ?? null, want, q), cost = (q, want) => assert.equal(discount(q)?.answer ?? null, want, q);

test('the keys for a job, on the system that was named', () => {
  for (const [q, want] of [['how to screenshot on mac', '⇧ ⌘ 5'], ['screenshot windows', 'Windows + Shift + S'], ['πώς βγάζω screenshot', 'Windows + Shift + S'], ['πώς βγάζω screenshot στο κινητό', 'Δύο κουμπιά μαζί'], ['how to take a screenshot on samsung', 'Power and volume down at the same time'], ['copy paste shortcut', 'Ctrl + C, Ctrl + V'], ['συντόμευση για αναίρεση', 'Ctrl + Z'], ['undo shortcut mac', '⌘ Z'], ['ctrl alt delete mac', '⌥ ⌘ Esc'], ['ctrl+f mac', '⌘ F'], ['alt tab mac', '⌘ Tab'], ['how to print on mac', '⌘ P'], ['how to open task manager', 'Ctrl + Shift + Esc'], ['shortcut to switch between windows', 'Alt + Tab'], ['close window shortcut', 'Alt + F4'], ['how to find a word on a page mac', '⌘ F'], ['delete file shortcut', 'Shift + Delete']]) is(q, want);
  assert.match(shortcuts('screenshot').lines.join(' '), /Mac: ⇧ ⌘ 5.*iPhone: side button.*Android: power/); assert.match(shortcuts('screenshot windows').lines.join(' '), /Mac/); assert.doesNotMatch(shortcuts('screenshot windows').lines.join(' '), /iPhone/);
  // One word is no question, "delete windows" is another job, and a program for pictures of the screen is a search.
  for (const q of ['copy', 'print', 'undo', 'how to delete windows', 'delete shortcut', 'screenshot api', 'copy machine windows', 'windows 11', 'how to cut hair', 'ctrl z', 'close windows 11']) is(q, null);
  assert.equal(instant('how to screenshot on mac', DAY).kind, 'basic');
});

test('a price after a discount, and before it', () => {
  for (const [q, want] of [['80 ευρώ με έκπτωση 20%', '64 €'], ['έκπτωση 30% σε 50 ευρώ', '35 €'], ['80 ευρώ -20%', '64 €'], ['20% discount on 80', '64'], ['49.99 with 25% off', '37.49'], ['$1,250 with 15% discount', '$1,062.50'], ['1.250,50 ευρώ με έκπτωση 15%', '1.062,93 €'], ['original price 80 after 20% off', '100'], ['αρχική τιμή 80 μετά από έκπτωση 20%', '100 €']]) cost(q, want);
  assert.equal(discount('1.250,50 ευρώ με έκπτωση 15%').lines[0], 'Γλιτώνεις 187,57 €.'); for (const q of ['20% discount', 'discount rate 5%', 'έκπτωση 20% 3 άτομα', '50% off sale 2026', '80 € plus 20%', '100% off 50']) cost(q, null);
  assert.equal(instant('80 ευρώ με έκπτωση 20%', DAY).kind, 'handy');
});

test('the day of the week of a birthday, and the moon of tonight', () => {
  assert.equal(instant('what day was i born 5 may 1990', DAY).date, '1990-05-05'); assert.equal(instant('τι μέρα γεννήθηκα στις 3/4/1985', DAY).date, '1985-04-03'); for (const q of ['is it a full moon tonight', 'έχει πανσέληνο απόψε;']) assert.equal(instant(q, DAY).kind, 'moon', q);
});
