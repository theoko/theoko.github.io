import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { onPaper } from '../getmycoat/slip.js';
import { G, LANGS } from '../getmycoat/guest.js';
import { T } from '../getmycoat/i18n.js';

const at = Date.UTC(2026, 0, 10, 20, 5), coats = [{ id: 'a', hanger: 12, in: at + 6e4, pieces: 1, note: 'black, long', phone: '+306900000000', name: 'Guest One', price: 3 }, { id: 'b', hanger: 13, in: at, pieces: 2, kind: 'Bag' }];

test('the paper has every number of the ticket, and one part for each coat', () => {
  const p = onPaper(coats, 'Club', G.en); assert.deepEqual(p.numbers, [12, 13]); assert.equal(p.venue, 'Club'); assert.match(p.pieces, /3$/); assert.match(p.taken, /10/); assert.deepEqual(p.stubs.map(s => [s.hanger, s.pieces, s.what]), [[12, 1, 'black, long'], [13, 2, 'Bag']]);
  assert.equal(onPaper([coats[0]], '', G.en).pieces, '');
});
test('no phone number, no name and no price is on the paper', () => {
  for (const l of LANGS) { const s = JSON.stringify(onPaper(coats, 'Club', G[l])); assert.doesNotMatch(s, /6900000000|Guest One|undefined/, l); assert.ok(!('price' in onPaper(coats, '', G[l]).stubs[0])); }
});
test('the words are there in both languages, and the copy without internet has the file', () => {
  for (const l of ['en', 'el']) for (const k of ['slip', 'slipStays', 'slipAuto', 'slipAutoS']) assert.ok(T[l][k], `${l} ${k}`); assert.match(readFileSync(new URL('../getmycoat/sw.js', import.meta.url), 'utf8'), /'slip\.js'/);
});
