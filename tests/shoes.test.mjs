import test from 'node:test';
import assert from 'node:assert/strict';
import { shoes, sizes } from '../tsearch/shoes.js';

const is = (q, want) => assert.equal(shoes(q)?.answer ?? null, want, q);

test('a shoe size in another system', () => {
  for (const [q, want] of [['42 eu to us', 'US men 9, US women 10.5'], ['size 42 eu to uk shoes', 'UK 8'], ['eu to us shoe size 42', 'US men 9, US women 10.5'], ['us 9 to eu', 'men EU 42, women EU 40'], ["us women's 8 in eu", 'EU 38.5'], ['uk 8 to eu shoe size', 'EU 42'], ['27 cm shoe size', 'EU 43'], ['shoe size 42', 'UK 8, US men 9, US women 10.5'], ['νούμερο 42 σε uk', 'UK 8'], ['42 ευρωπαϊκό σε αμερικάνικο', 'US ανδρικό 9, US γυναικείο 10,5'], ['παπούτσι 42 σε εκατοστά', '26,5 εκ.'], ['παιδικό παπούτσι 28 σε uk', 'UK 10']]) is(q, want);
  assert.equal(shoes('νούμερα παπουτσιών').lines.length, 7); assert.match(shoes('shoe size chart').lines[3], /^EU 42: UK 8, US men 9/);
  // Countries, clothes, a number alone, sizes that nobody makes.
  for (const q of ['eu 27 uk', 'usa 10 greece', '20 to uk', '42 to us', 'eu 27 to uk', 'dress size 38 eu to us', 'us to eu', 'us 50 to eu', '10 cm to us', 'size 9 shoes', 'shoes', 'usb 3', 'eu 42 to eu']) is(q, null);
});

test('the systems agree with each other', () => {
  for (let eu = 35; eu <= 48; eu += 1) { const x = sizes(eu / 1.5); assert.equal(x.eu, eu); assert.equal(x.men - x.uk, 1); assert.equal(x.women - x.men, 1.5); }
  // The sizes of children end at 13.5 and start again.
  assert.deepEqual(sizes(28 / 1.5, true), { eu: 28, uk: 10, us: 10.5, cm: 17 }); assert.ok(sizes(34 / 1.5, true).uk < 3);
});
