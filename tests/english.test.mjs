import test from 'node:test';
import assert from 'node:assert/strict';
import { compared, english, plural, verb } from '../tsearch/english.js';
import { instant } from '../tsearch/instant.js';

const is = (q, want) => assert.equal(english(q)?.answer ?? null, want, q);

test('the past and the participle, irregular and by the rule', () => {
  for (const [q, want] of [['past tense of go', 'went'], ['what is the past tense of read?', 'read'], ['past participle of swim', 'swum'], ['simple past of write', 'wrote'], ['run past participle', 'run'], ['past tense of be', 'was or were'], ['past participle of get', 'got or gotten'], ['αόριστος του go', 'went'], ['ποιος είναι ο αόριστος του ρήματος write;', 'wrote'], ['μετοχή του eat', 'eaten'], ['past tense of stop', 'stopped'], ['past tense of visit', 'visited'], ['past tense of prefer', 'preferred'], ['past tense of study', 'studied'], ['past tense of play', 'played'], ['went past tense', 'went'], ['conjugate to be', 'be, was or were, been'], ['κλίση του ρήματος have', 'have, had, had']]) is(q, want);
  assert.match(english('past tense of went').lines[0], /form of “go”/); assert.match(english('conjugate to be').lines.join(' '), /he is.*he was/); assert.equal(verb('die').ing, 'dying'); assert.equal(verb('begin').ing, 'beginning'); assert.equal(verb('open').ing, 'opening'); assert.equal(verb('see').ing, 'seeing'); assert.equal(verb('quit').ing, 'quitting'); assert.equal(verb('teach').third, 'teaches'); assert.equal(verb('fly').third, 'flies');
  // A word that is on no list may be no verb, and the past of a place is history.
  for (const q of ['past tense of table', 'past of the city', 'past of egypt', 'estar conjugation', 'forms of energy', 'past tense', 'history past', 'αόριστος του τρέχω']) is(q, null);
});

test('plurals, singulars and comparatives', () => {
  for (const [q, want] of [['plural of mouse', 'mice'], ["what's the plural of octopus", 'octopuses or octopi'], ['πληθυντικός του child', 'children'], ['plural of box', 'boxes'], ['plural of city', 'cities'], ['plural of day', 'days'], ['plural of fireman', 'firemen'], ['plural of human', 'humans'], ['plural of bookshelf', 'bookshelves'], ['plural of roof', 'roofs'], ['plural of sheep', 'sheep'], ['plural of information', 'It has none'], ['πληθυντικός του information', 'Δεν έχει'], ['plural of scissors', 'scissors'], ['plural of this', 'these'], ['plural of mice', 'mice'], ['singular of criteria', 'criterion'], ['singular of bases', 'base / basis'], ['ενικός του mice', 'mouse'], ['comparative of good', 'better, best'], ['superlative of happy', 'happier, happiest'], ['συγκριτικός του interesting', 'more interesting, most interesting']]) is(q, want);
  for (const q of ['plural of asdf', 'plural of chaos', 'plural marriage', 'plural', 'singular of cats', 'comparative of table', 'comparative literature']) is(q, null);
  assert.equal(plural('status quo'), null); assert.deepEqual(compared('big'), ['bigger', 'biggest']); assert.deepEqual(compared('new'), ['newer', 'newest']); assert.equal(instant('plural of mouse', '2026-12-24').kind, 'basic');
});
