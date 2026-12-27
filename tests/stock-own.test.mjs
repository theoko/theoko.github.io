// Questions about the visitor's own trades and account lead to the pages that read a broker's file. Questions about everybody else go to the filings as before.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ownDoor } from '../stock-trends/own.js';
import { termOf } from '../stock-trends/terms.js';
import { alone, asks } from '../stock-trends/asking.js';

test('one\'s own trades and one\'s own account', () => {
  for (const q of ['my trades', 'how did my trades do', 'My realized gains', 'what did my sales bring', 'trade history', 'did I beat the S&P 500?', 'am i beating the market', 'how much did i make this year', 'how much money did i lose with options', 'tax loss harvesting', 'import my trades', 'show me my trading history', 'what is my win rate']) assert.equal(ownDoor(q)?.links[0][0], '#portfolio=trades', q);
  for (const q of ['my portfolio', 'how is my portfolio doing', 'open my brokerage account', 'show my positions']) assert.equal(ownDoor(q)?.links[0][0], '#portfolio=account', q);
});
test('what other people do is not taken for one\'s own', () => {
  for (const q of ['who bought nvidia', 'should i sell my nvidia shares', 'who sold my stock', "what is in buffett's portfolio", 'how much did buffett make', 'what does congress trade', 'did congress beat the market', 'biggest insider sales', 'trades', 'performance', 'history', 'how do i read a form 4', 'my bank', 'nvidia sales', '']) assert.equal(ownDoor(q), null, q);
});
test('the words of a tax return are explained, also when they stand alone', () => {
  for (const [q, name] of [['wash sale', 'A wash sale'], ['what is a wash sale', 'A wash sale'], ['wash sale rule', 'A wash sale'], ['long-term capital gains', 'Short-term and long-term'], ['what is a short term gain', 'Short-term and long-term'], ['fifo', 'FIFO'], ['1099-B', 'Form 1099-B'], ['form 1099-b', 'Form 1099-B'], ['cost basis', 'The cost basis']]) { const t = termOf(q); assert.equal(t?.name, name, q); assert.equal(t.here[0], 'portfolio=trades'); assert.match(t.more[1], /^https:\/\/www\.(?:irs|investor)\.gov\//); }
  assert.equal(termOf('what is short selling').name, 'Selling short'); assert.equal(termOf('gains'), null);
  for (const q of ['wash sale', 'my trades', 'my portfolio', 'trade history', 'fifo']) assert.ok(alone(q) && asks(q), q); assert.equal(alone('washington trust'), false);
});
