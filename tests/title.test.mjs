import test from 'node:test'; import assert from 'node:assert/strict'; import { title } from '../stock-trends/title.js';

test('names of companies: the capitals of the SEC become the names that people write', () => {
  for (const [from, to] of [['JPMORGAN CHASE & CO', 'JPMorgan Chase & Co'], ['UNITED THERAPEUTICS Corp', 'United Therapeutics Corp'], ['DEERE & CO /DE/', 'Deere & Co'], ['AT&T INC.', 'AT&T Inc.'], ['3M CO', '3M Co'], ['US BANCORP \\DE\\', 'US Bancorp'], ['BANK OF AMERICA CORP /DE/', 'Bank of America Corp'], ['AMAZON COM INC', 'Amazon.com Inc'],
    ['CVS HEALTH Corp', 'CVS Health Corp'], ["LOWE'S COMPANIES INC", "Lowe's Companies Inc"], ["CAMPBELL'S Co", "Campbell's Co"], ["O'REILLY AUTOMOTIVE INC", "O'Reilly Automotive Inc"], ['NEWMONT Corp /DE/', 'Newmont Corp'], ['Duke Energy CORP', 'Duke Energy Corp'], ['AMETEK INC/', 'AMETEK Inc'], ['SOME FUND LP', 'Some Fund LP'], ['ONE TRUST II', 'One Trust II'],
    ['GAMMA CORP - CLASS A COMMON STOCK', 'Gamma Corp'], ['SMITH JOHN JR', 'Smith John Jr']]) assert.equal(title(from), to, from);
});
test('names of companies: what the company writes itself stays', () => {
  for (const s of ['NIKE, Inc.', 'EMCOR Group, Inc.', 'KKR & Co. Inc.', 'Apple Inc.', 'PG&E Corp', 'S&P Global Inc.', 'Novo Nordisk A/S', 'NOV Inc', 'T-Mobile US, Inc.', 'eBay Inc']) assert.equal(title(s), s);
  assert.deepEqual([title(''), title(null), title(undefined)], ['', '', '']);
});
