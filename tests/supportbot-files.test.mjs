// Files such as people have them: titles in front of a paragraph, steps, who was there, everyday words that the file says in another way. All of them are made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { sections } from '../supportbot/docs.js'; import { EVERYDAY } from '../supportbot/everyday.js'; import { Finder } from '../supportbot/find.js'; import { reply } from '../supportbot/reply.js';
import { FILES } from './fixtures/made-up-files.mjs';

const finder = text => new Finder(sections([['a.md', text]]), EVERYDAY), ask = (f, q) => reply(q, f, f.search(q, 4));
/** What is not answered yet, or with the wrong sentence. The list may only get shorter. */
const NOT_YET = [
  'dehumidifier: πού να το βάλω', 'wedding: until when do i have to answer', 'garden: do i have to help', 'cat: μπορώ να της δώσω ντεπόν', 'cat: είναι κόκκινη η πληγή', 'cat: πότε μπορεί να βγει έξω', 'letter: do i have to be there', 'letter: how do i know the fitter is real', 'letter: why are they coming',
];
/** Questions about the whole of a file, which whole.js answers (tests/supportbot-whole.test.mjs). */
const OF_ALL = ['meeting: what is still open', 'letter: what do i have to prepare'];
/** Answered with a sentence, and with the word that the file does not have. */
const NEARLY = ['mirna: can it print on both sides'];

test('373 questions about 24 files get the right words, and those that a file does not answer get none', () => {
  let n = 0, none = 0; const bad = [], talks = []; for (const { name, text, questions } of FILES) { const f = finder(text); for (const [q, want] of questions) { n++; const l = ask(f, q), said = `${l[0]?.value || ''} | ${l[0]?.text || ''}`; if (!want) { none++; if (l.length) { talks.push(`${name}: ${q}`); assert.ok(l[0].missing.length, `${name}: ${q}`); } } else if (!said.toLowerCase().includes(want.toLowerCase())) bad.push(`${name}: ${q}`); } }
  assert.equal(FILES.length, 24); assert.equal(n, 373); assert.equal(none, 25); assert.deepEqual(talks, NEARLY); assert.deepEqual(bad.filter(x => !NOT_YET.includes(x) && !OF_ALL.includes(x)), []); assert.deepEqual(NOT_YET.filter(x => !bad.includes(x)), [], 'answered by now: take it off the list');
});
