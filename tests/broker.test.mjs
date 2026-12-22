import test from 'node:test'; import assert from 'node:assert/strict';
import { columns, dayIn, decode, number, option, readPositions } from '../stock-trends/broker.js';

// The layouts are those of the real files. Every number, account and holding is made up.
const FIDELITY = `\uFEFFAccount Number,Account Name,Symbol,Description,Quantity,Last Price,Last Price Change,Current Value,Today's Gain/Loss Dollar,Today's Gain/Loss Percent,Total Gain/Loss Dollar,Total Gain/Loss Percent,Percent Of Account,Cost Basis Total,Average Cost Basis,Type
X00000001,Individual,SPAXX**,HELD IN MONEY MARKET,,,,$1000.50,,,,,10.00%,,,Cash,
X00000001,Individual,AAPL,APPLE INC,10,$200.00,+$1.00,$2000.00,+$10.00,+0.50%,+$500.00,+33.33%,20.00%,$1500.00,$150.00,Cash,
X00000001,Individual,BRKB,BERKSHIRE HATHAWAY INC COM CLASS B,2,$450.00,-$1.00,$900.00,-$2.00,-0.22%,-$100.00,-10.00%,9.00%,$1000.00,$500.00,Margin,
X00000001,Individual, -AAPL270115P150,AAPL JAN 15 2027 $150 PUT,-1,$4.50,-$0.10,-$450.00,+$10.00,+2.17%,+$50.00,+10.00%,-4.50%,$500.00,$5.00,Margin,
X00000002,ROTH IRA,AAPL,APPLE INC,5,$200.00,+$1.00,$1000.00,+$5.00,+0.50%,+$100.00,+11.11%,10.00%,$900.00,$180.00,Cash,
X00000002,ROTH IRA,912797LB1,UNITED STATES TREAS BILLS ZERO CPN,1000,$99.10,,$991.00,,,,,9.91%,$985.00,$98.50,Cash,
X00000002,ROTH IRA,Pending Activity,,,,,-$20.00,,,,,,,,

"The data and information in this spreadsheet is provided to you solely for your use and is not for distribution."

"Date downloaded Dec-21-2026 3:01 p.m ET"
`;
test('a file of Fidelity', () => {
  const r = readPositions(FIDELITY); assert.equal(r.error, undefined); assert.equal(r.broker, 'Fidelity'); assert.equal(r.day, '2026-12-21');
  assert.deepEqual(r.shares.map(x => [x.t, x.q, x.p, x.v, x.cost, x.cur]), [['AAPL', 15, 200, 3000, 2400, 'USD'], ['BRKB', 2, 450, 900, 1000, 'USD']]);
  assert.deepEqual(r.options.map(x => [x.t, x.exp, x.put, x.K, x.q, x.v, x.cost, x.mult]), [['AAPL', '2027-01-15', true, 150, -1, -450, -500, 100]]);
  assert.deepEqual(r.cash, { USD: 980.5 }); assert.deepEqual(r.other.map(x => x.v), [991]);
});
test('no account number and no name of an account comes out of the file', () => { const s = JSON.stringify(readPositions(FIDELITY)); for (const x of ['X0000', 'ROTH', 'Individual']) assert.ok(!s.includes(x), x); });

const IBKR = `Statement,Header,Field Name,Field Value
Statement,Data,Title,Activity Statement
Statement,Data,Period,"December 21, 2026"
Account Information,Header,Field Name,Field Value
Account Information,Data,Name,Somebody Else
Account Information,Data,Account,U0000000
Account Information,Data,Base Currency,EUR
Cash Report,Header,Currency Summary,Currency,Total,Securities,Futures,
Cash Report,Data,Ending Cash,Base Currency Summary,500,500,0,
Cash Report,Data,Ending Cash,EUR,330,330,0,
Cash Report,Data,Ending Cash,USD,200,200,0,
Open Positions,Header,DataDiscriminator,Asset Category,Currency,Symbol,Quantity,Mult,Cost Price,Cost Basis,Close Price,Value,Unrealized P/L,Code
Open Positions,Data,Summary,Stocks,USD,AMZN,12,1,178.41,2140.92,231.5,2778,637.08,
Open Positions,Data,Lot,Stocks,USD,AMZN,12,1,178.41,2140.92,231.5,2778,637.08,
Open Positions,Data,Summary,Stocks,USD,BRK B,"1,000",1,400,"400,000",500,"500,000","100,000",
Open Positions,Data,Summary,Stocks,EUR,APC,3,1,150,450,170,510,60,
Open Positions,Total,,Stocks,USD,,,,,402140.92,,502778,100637.08,
Open Positions,Header,DataDiscriminator,Asset Category,Currency,Symbol,Quantity,Mult,Cost Price,Cost Basis,Close Price,Value,Unrealized P/L,Code
Open Positions,Data,Summary,Equity and Index Options,USD,AMZN 15JAN27 250 C,-2,100,3,-600,4,-800,-200,
Open Positions,Data,Summary,Futures,USD,ESH7,1,50,6000,300000,6100,305000,5000,
Financial Instrument Information,Header,Asset Category,Symbol,Description,Conid,Security ID,Multiplier,Type,Code
Financial Instrument Information,Data,Stocks,AMZN,AMAZON.COM INC,1,US0231351067,1,COMMON,
Financial Instrument Information,Data,Stocks,APC,APPLE INC,2,US0378331005,1,COMMON,
Base Currency Exchange Rate,Header,Currency,Rate
Base Currency Exchange Rate,Data,USD,0.85
`;
test('an activity statement of Interactive Brokers', () => {
  const r = readPositions(IBKR); assert.equal(r.broker, 'Interactive Brokers'); assert.equal(r.day, '2026-12-21'); assert.equal(r.base, 'EUR'); assert.deepEqual(r.rates, { USD: 0.85 });
  assert.deepEqual(r.shares.map(x => [x.t, x.q, x.v, x.cost, x.cur, x.id]), [['AMZN', 12, 2778, 2140.92, 'USD', 'US0231351067'], ['BRK-B', 1000, 500000, 400000, 'USD', ''], ['APC', 3, 510, 450, 'EUR', 'US0378331005']]);
  assert.deepEqual(r.options.map(x => [x.t, x.exp, x.put, x.K, x.q, x.v, x.cost]), [['AMZN', '2027-01-15', false, 250, -2, -800, -600]]);
  assert.deepEqual(r.cash, { EUR: 330, USD: 200 }); assert.equal(r.other.length, 1); assert.ok(!/Somebody|U0000/.test(JSON.stringify(r)));
});
test('a statement without open positions says so', () => assert.match(readPositions('Statement,Header,Field Name,Field Value\nStatement,Data,Title,x\nTrades,Header,DataDiscriminator,Asset Category,Currency,Symbol\n').error, /no list of open positions/));

const SCHWAB = `"Positions for account Individual ...001 as of 03:12 PM ET, 2026/12/21"

"Symbol","Description","Qty (Quantity)","Price","Price Chng $ (Price Change $)","Mkt Val (Market Value)","Cost Basis","Gain $ (Gain/Loss $)","Security Type",
"BRK/B","BERKSHIRE HATHAWAY CLASS B","4","450.00","1.00","$1,800.00","$1,600.00","$200.00","Equity",
"MSFT 01/15/2027 400.00 P","PUT MICROSOFT CORP $400 EXP 01/15/27","-1","6.00","0.10","-$600.00","$550.00","-$50.00","Option",
"Cash & Cash Investments","--","--","--","--","$2,500.00","--","--","Cash and Money Market",
"Account Total","","--","--","--","$3,700.00","$2,150.00","$150.00","--",
`;
test('a file of Schwab, with its banner and its total', () => {
  const r = readPositions(SCHWAB); assert.equal(r.broker, 'Schwab'); assert.equal(r.day, '2026-12-21'); assert.deepEqual(r.cash, { USD: 2500 }); assert.equal(r.other.length, 0);
  assert.deepEqual(r.shares.map(x => [x.t, x.q, x.v, x.cost]), [['BRK-B', 4, 1800, 1600]]); assert.deepEqual(r.options.map(x => [x.t, x.exp, x.put, x.K, x.cost]), [['MSFT', '2027-01-15', true, 400, -550]]);
});
test('any table with a symbol and a number, also pasted from a sheet or with commas for decimals', () => {
  const a = readPositions('Ticker\tShares\tAvg Cost\tPrice\nNVDA\t3\t100\t120.5\nCASH\t2\t50\t81\n'); assert.deepEqual(a.shares.map(x => [x.t, x.q, x.v, x.cost]), [['NVDA', 3, 361.5, 300], ['CASH', 2, 162, 100]]);
  const b = readPositions('Name;ISIN;Quantity;Price;Value;Currency\nApple Inc.;US0378331005;1.000;189,5;189.500,00;EUR\n'); assert.deepEqual(b.shares.map(x => [x.id, x.n, x.q, x.p, x.v, x.cur]), [['US0378331005', 'Apple Inc.', 1000, 189.5, 189500, 'EUR']]);
  const c = readPositions('Product,Symbol/ISIN,Amount,Closing,Local value,,Value in EUR\nAPPLE INC,US0378331005,2,"200,50",USD,"401,00","340,85"\n'); assert.deepEqual(c.shares.map(x => [x.id, x.q, x.p, x.v, x.cur]), [['US0378331005', 2, 200.5, 401, 'USD']]);
  assert.equal(readPositions('Symbol,Quantity\nKO 01/15/2027 60.00 C,-1\n').day, null, 'the end of an option is not the day of the file');
  assert.deepEqual(readPositions('Symbol,Quantity\nKO,7\n').shares.map(x => [x.t, x.q, x.p, x.v, x.cost]), [['KO', 7, null, null, null]]);
});
test('what is not a list of positions is refused with a reason', () => {
  assert.match(readPositions('Run Date,Action,Symbol,Description,Quantity,Price\n12/01/2026,YOU BOUGHT,AAPL,APPLE,1,2\n').error, /lists trades/); assert.match(readPositions('PK\x03\x04zz').error, /Excel/); assert.match(readPositions('%PDF-1.7').error, /PDF/);
  assert.match(readPositions('Date,Description,Amount\n1,2,3\n').error, /No list of positions/); assert.match(readPositions('').error, /No list/); assert.match(readPositions('Symbol,Quantity,Price\nAccount Total,,\n').error, /no line in it/);
});
test('numbers', () => {
  for (const [s, n, c] of [['$1,234.50', 1234.5], ['(12.00)', -12], ['-$450.00', -450], ['+$1.00', 1], ['--', null], ['n/a', null], ['', null], ['1.234,50', 1234.5], ["1'234.5", 1234.5], ['1,5', 1.5, true], ['1,500', 1500], ['1.500', 1500, true], ['1.500', 1.5], ['1,234,567', 1234567], ['−3', -3], ['0', 0]]) assert.equal(number(s, c), n, s);
});
test('options in the ways that brokers write them', () => {
  const x = { t: 'AAPL', exp: '2027-01-15', put: true, K: 152.5 }; for (const s of ['-AAPL270115P152.5', 'AAPL  270115P00152500', 'AAPL 15JAN27 152.5 P', 'AAPL 01/15/2027 152.50 P', "AAPL Jan 15 '27 $152.50 Put"]) assert.deepEqual(option(s), x, s);
  for (const s of ['AAPL', 'BRK B', 'AAPL 270230P100', 'AAPL 15XXX27 152.5 P', '', null]) assert.equal(option(s), null, String(s));
});
test('headings, days and letters', () => {
  assert.equal(columns(['Date', 'Text']), null); assert.equal(columns(['Symbol', 'Qty (Quantity)', 'Mkt Val (Market Value)']).v, 2);
  for (const s of ['as of 12/21/2026 4:00', 'x 2026/12/21', 'November 1, 2026 - December 21, 2026', 'Dec-21-2026 3:01']) assert.equal(dayIn(s), '2026-12-21', s); assert.equal(dayIn('02/30/2026'), null);
  assert.equal(decode(new Uint8Array([0xff, 0xfe, 0x41, 0])), 'A'); assert.equal(decode(new Uint8Array([0x80])), '€'); assert.equal(decode(new TextEncoder().encode('Ω')), 'Ω');
});
