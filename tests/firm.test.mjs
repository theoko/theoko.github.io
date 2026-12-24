// When a search means a company. The companies here are made up, but for the few that people call by another name.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { MONEY, MOOD, business, called, find, lone, place, titled, written } from '../tsearch/firm.js';

const ALL = [['BEAN', 1, 'COFFEE EXAMPLE CO INC'], ['BNH', 2, 'COFFEE HOLDING CO INC'], ['CAT', 3, 'EXAMPLE TRACTORS INC'], ['TGX', 4, 'TEAPOT CORP'], ['ZQWX', 5, 'Zqwx Robotics, Inc.'], ['AI', 6, 'Example Models, Inc.'], ['XYB', 7, 'XYB International Corp'], ['LGX', 8, 'Lion Group Holding Ltd'], ['PRX', 9, 'Pear Inc.'], ['GOLX', 10, 'Goldmine Example Group'], ['F', 11, 'FORD MOTOR CO']];
const HELD = new Map([['CAT', 0.44], ['TGX', 0.22], ['XYB', 0.3], ['AI', 0.03], ['PRX', 0.7], ['GOLX', 0.35], ['F', 0.2]]);
const TEXT = ['Coffee is a drink. People drink coffee and tea from a teapot.', 'The cat is an animal. A lion is a cat too.', 'Artificial intelligence (AI) is a field.', 'XYB is a maker of machines.', 'The pear is a fruit.', 'Boston is a city.', 'The letter f comes after e.'];
const at = (q, more = {}) => { const form = written(q, more.slip ? [] : TEXT), row = find(ALL, q, form, HELD); return [place(q, row, { form, held: HELD.get(row?.[0]) || 0, ...more }), row?.[0]]; };

test('a common word is the thing, not a small company that carries the name', () => {
  for (const q of ['coffee', 'Coffee', 'COFFEE', 'cat', 'Cat', 'lion', 'love', 'cake']) assert.equal(at(q)[0], null, q);
});
test('a ticker counts in capitals, or when it is no word', () => {
  assert.deepEqual(at('CAT'), ['top', 'CAT']); assert.deepEqual(at('zqwx'), ['top', 'ZQWX']); assert.deepEqual(at('BEAN'), ['top', 'BEAN']); assert.deepEqual(at('F'), ['below', 'F']); assert.equal(at('f')[0], null);
  assert.equal(at('AI')[0], null, 'short for something else, and the company is small'); assert.deepEqual(at('xyb'), ['top', 'XYB']);
});
test('a well-known company with the name of a thing comes below the thing', () => {
  assert.deepEqual(at('teapot'), ['below', 'TGX']); assert.deepEqual(at('pear', { self: true }), ['below', 'PRX']); assert.equal(at('pear', { self: true, held: 0.01 })[0], null); assert.deepEqual(at('pear', { self: true, held: 0.01, page: true }), ['below', 'PRX']);
});
test('a name that is nothing else comes first', () => {
  assert.deepEqual(at('Zqwx Robotics'), ['top', 'ZQWX']); assert.deepEqual(at('goldmine'), ['top', 'GOLX'], 'the start of a known name'); assert.deepEqual(at('coffee', { own: true })[0], 'top', 'when its own page is the first result');
  assert.equal(at('zqwx', { slip: true })[0], null, 'a slip of another word'); assert.equal(at('ZQWX', { slip: true })[0], 'top');
});
test('how the pages write it', () => {
  assert.equal(written('Coffee', TEXT), 'word'); assert.equal(written('ai', TEXT), 'letters'); assert.equal(written('boston', TEXT), 'name'); assert.equal(written('zqwx', TEXT), ''); assert.equal(written('love', []), 'word', 'an everyday word that no page has'); assert.equal(written('offee', TEXT), '');
});
test('names, pages and words that ask for a share', () => {
  assert.ok(called('teapot', ALL[3])); assert.ok(!called('lion', ALL[7])); assert.ok(called('ford motor', ALL[10])); assert.equal(titled(ALL, 'Ford Motor Company')?.[0], 'F'); assert.equal(titled(ALL, 'Pear (company)')?.[0], 'PRX'); assert.equal(titled(ALL, 'Tea'), null);
  assert.ok(business({ b: 'Pear Inc. is an American technology company.' })); assert.ok(!business({ b: 'The pear is a fruit.' })); assert.ok(MONEY.test('coffee stock')); assert.ok(!MONEY.test('stockings'));
  assert.ok(lone('coffee')); assert.ok(lone('Procter & Gamble')); assert.ok(!lone('how is coffee made from green beans')); assert.ok(!lone('καφές')); assert.ok(!lone('2 + 2'));
});
test('the mood of the market is asked for in both languages', () => {
  for (const q of ['fear and greed', 'fear & greed index', 'φόβος και απληστία', 'Δείκτης φόβου και απληστίας', 'φοβος κι απληστια']) assert.ok(MOOD.test(q) && MONEY.test(q), q); for (const q of ['fear of heights', 'φόβος', 'ο φόβος και ο θυμός', 'greedy algorithm']) assert.ok(!MOOD.test(q), q); assert.ok(!MONEY.test('φόβος για τα ύψη'));
});
test('the page asks this rule and does not match tickers by itself', () => {
  const app = fs.readFileSync(new URL('../tsearch/app.js', import.meta.url), 'utf8'); assert.match(app, /shares = MONEY\.test\(query\)/); assert.match(app, /if \(sign && !shares\) firmHere\(/); assert.doesNotMatch(app, /\{1,6\}\$\/\.test\(query\)/);
});
