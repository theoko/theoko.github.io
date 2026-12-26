import test from 'node:test'; import assert from 'node:assert/strict';
import { columns, dayIn, decode, number, option, pasted, readPositions } from '../stock-trends/broker.js';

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
test('pasted lines and tables: a comma inside a number does not cut it in two', () => {
  const read = s => readPositions(pasted(s)), held = s => read(s).shares?.map(x => [x.t, x.q]);
  for (const [s, ...q] of [['AAPL, 30\nMSFT, 12', 30, 12], ['AAPL,30\nMSFT,12.5', 30, 12.5], ['AAPL 30,5\nMSFT 12,25', 30.5, 12.25], ['AAPL, 30,5\r\nMSFT, 12', 30.5, 12], ['AAPL; 1.250,5\nMSFT; 12', 1250.5, 12], [' AAPL, 1,250\n\n MSFT, 12 ', 1250, 12], ['AAPL 0,125\nMSFT: 1.000', 0.125, 1000], ['AAPL 30,5\nMSFT 12.25', 30.5, 12.25],
    ['AAPL: 12.25,\nMSFT: 3.5,', 12.25, 3.5], ['AAPL 30,5,\nMSFT 12,', 30.5, 12], ['AAPL 0,125,\nMSFT 7.', 0.125, 7], ['AAPL,,30\nMSFT,,12', 30, 12], ['AAPL 1.250,125\nMSFT 12,345', 1250.125, 12.345], ['AAPL 1234,567\nMSFT 12,345', 1234.567, 12.345], ['FXAIX 12.345\nVOO 8.120\nAAPL 30\nMSFT 12', 30, 12], ["AAPL 1'250\nMSFT 12", 1250, 12],
    ['Symbol, Quantity\nAAPL, 1,250\nMSFT, 12', 1250, 12], ['Symbol: Quantity\nAAPL: 30,5\nMSFT: 12', 30.5, 12], ['Symbol, Quantity\nAAPL -30\nMSFT -12,5', -30, -12.5], ['Symbol\tQuantity\nAAPL\t30\nMSFT 12', 30, 12], ['\tSymbol\tPrice\tQuantity\n0\tAAPL\t250.10\t30\n1\tMSFT\t400.00\t12', 30, 12], ['\n\nSymbol\tQuantity\tPrice\nAAPL\t30\t1\nMSFT\t12\t1\n\n', 30, 12],
    ['Symbol\tQuantity\nAAPL\t30,5\nMSFT\t12', 30.5, 12], ['Symbol;Quantity\nAAPL;30,5\nMSFT;12', 30.5, 12], ['Symbol,Quantity\nAAPL,"30,5"\nMSFT,12', 30.5, 12], ['Symbol\tQuantity\tPrice\nAAPL\t30,5\t250,10\nMSFT\t12\t400,00', 30.5, 12], ['Symbol\tQuantity\tValue\nAAPL\t1,250,000\t312,500,000.00\nMSFT\t12\t4,800.00', 1250000, 12], ['Symbol;Quantity;Price;Date\nAAPL;1.250;1.250,10;22.12.2026\nMSFT;12;400,00;22.12.2026', 1250, 12]]) assert.deepEqual(held(s).slice(-2), [['AAPL', q[0]], ['MSFT', q[1]]], s);
  // Funds are counted to three decimals, next to whole shares. That is read as it always was, and the page says so.
  assert.deepEqual([held('VOO 8.120\nAAPL 30'), read('VOO 8.120\nAAPL 30').notes.length], [[['VOO', 8.12], ['AAPL', 30]], 1]);
  for (const s of ['AAPL,30,5', 'AAPL,30,250\nMSFT,12,400', 'AAPL 30 250', 'AAPL']) assert.match(read(s).error, /No list of positions/, `${s}: nobody can tell what the second number is`); assert.equal(pasted(' \n '), '');
  for (const [s, bad] of [['AAPL 30\nMSFT,12,5', 'MSFT,12,5'], ['Dec 22,2026\nAAPL 30', 'Dec 22,2026'], ['AAPL 30,250,10', 'AAPL 30,250,10'], ['My shares\nAAPL 30', 'My shares'], ['AAPL 30\nTSLA -10', 'TSLA -10']]) assert.ok(read(s).error.includes(`“${bad}”`), `${s}: the line is named`); assert.match(read('AAPL,30\nTSLA,-10').error, /below zero.*write “Symbol, Quantity” as the first line/);
  for (const s of ['Symbol,Quantity\nAAPL,30,5\nMSFT,12', 'Symbol,Quantity,Price\nAAPL,1,250,$189.50\nMSFT,12,$400.00', 'Symbol, Quantity, Price\nAAPL, 1,250, 189.50\nMSFT, 12, 400.00', 'Symbol,Quantity,Price\nAAPL,1,250,189.50\nMSFT,12,400.00', 'Symbol,Quantity,\nAAPL,30,5,\nMSFT,12,', 'Symbol,Quantity,\nAAPL,30,5,\n']) assert.match(read(s).notes[0], /^This line has more cells than the heading: “AAPL,.*put that number in quotes/, s);
  assert.match(read('Symbol,Quantity\nAAPL,0,5\nMSFT,12,25\nKO,1').notes[0], /^2 lines have more cells than the heading, such as “AAPL,0,5”/, 'also a share of which nothing would be left');
  const two = [['AAPL', 30], ['MSFT', 12]]; for (const s of ['Symbol,Quantity\nAAPL,30,my note\nMSFT,12\n', 'Symbol,Quantity\nAAPL,30\nMSFT,12\n\nAs of December 24, 2026, 3:10 PM\n', 'Symbol,Quantity,Price,Bought\nAAPL,30,250.10,Jan 5, 2025\nMSFT,12,400.00,Mar 5, 2025, 15:30\n', 'Symbol,Quantity,Price\nAAPL,30,"1,250.10",12.5\nMSFT,12,"1,400.00",3.5\n', 'Symbol,Quantity,Price,Value\nAAPL,30,250.10,7503.00\nMSFT,12,400.00,4800.00\n\nMonth,Start,Deposits,Fees,End,Return %\n2026-10,11000.00,0.00,0.00,11500.00,4.55\n']) assert.deepEqual([held(s), read(s).notes], [two, []], `${s}: no number was cut`);
  for (const s of ['Symbol,Shares,Price,\nAAPL,30,250.10,0.61\nMSFT,12,400.00,0.39\n', 'Symbol,Shares,Price,Value,,\nAAPL,30,250.10,"7,503.00",Total,"12,303.00"\nMSFT,12,400.00,"4,800.00",Cash,500.25\n', 'Symbol,Quantity,\nAAPL,30,2026-01-15\nMSFT,12,2026-02-20\n']) assert.deepEqual(held(s), [['AAPL', 30], ['MSFT', 12]], `${s}: a column without a name`);
  assert.deepEqual(held('MARA 12,2026\nDEC 30'), [['MARA', 12.2026], ['DEC', 30]], 'only the name of a month in front of a day and a year makes a date');
});
test('which sign is the decimal one: the column tells first, then the rest of the numbers, and never a name, a day or a time', () => {
  const all = s => { const r = readPositions(s); return [r.shares.map(x => [x.q, x.p, x.v]).flat(), r.notes.length]; };
  for (const [s, ...want] of [
    ['Symbol\tQuantity\tValue\nASML\t12\t€ 8.400,-\n', 12, 700, 8400], ['Symbol;Quantity;Value\nNESN;30;2,865.-\nROG;12;3,000.-\n', 30, 95.5, 2865, 12, 250, 3000], ['Symbol\tQuantity\tMarket value\nNESN\t3.699\t67.993.295\n', 3699, 67993295 / 3699, 67993295], ['Symbol;Quantity;Price\nVOO;12,345;1.600,125\n', 12.345, 1600.125, 12.345 * 1600.125],
    ['Symbol;Name;Quantity;Price;Time\nTTE;Made-up Industry 4.0;1.250;189,50;15.30\n', 1250, 189.5, 236875], ['Symbol;Quantity;Price;Day\nAAPL;1.250;189,50;22.12.\n', 1250, 189.5, 236875],
    ['Symbol\tQuantity\tPrice\tValue\nAAPL\t30,5 Stk.\t250,10 kr.\t7.628,05 kr.\n', 30.5, 250.1, 7628.05], ["Symbol\tQuantity\tPrice\tValue\nROG\t12\tFr. 250\tFr. 3'000\nNESN\t30\tFr. 95.50\t2'865.-\n", 12, 250, 3000, 30, 95.5, 2865],
    ['Symbol,Quantity,Value\nINFY,"1,250","18,75,000.50"\n', 1250, 1500.0004, 1875000.5], ['Symbol\tQuantity\tPrice\nAAPL\t1,23E-05\t250,10\n', 0.0000123, 250.1, 0.0000123 * 250.1], ['Symbol;Quantity;Price;Weight\nAAPL;1,234;200;12,50%\n', 1.234, 200, 1.234 * 200],
    ['Symbol\tName\tQuantity\tLast\tWeight\nENEL\tENEL SPA\t500\t6,215\t12,50\n', 500, 6.215, 3107.5], ['Symbol;Quantity;Multiplier;Price\nBMW;30;1,000;90,50\n', 30, 90.5, 2715]]) assert.deepEqual(all(s), [want, 0], s);
  for (const [s, ...want] of [['Symbol,Name,Quantity,Price,Value\nTTE,"TOTALENERGIES SE EO 2,50","1,250",50,"62,500"\nMC,LVMH,12,600,"7,200"\n', 1250, 50, 62500, 12, 600, 7200], ['Symbol,Quantity,Price,Value,Bought\nAAPL,"1,250",2,"2,500","Dec 22,2026"\nMSFT,12,400,"4,800","Dec 22,2026"\n', 1250, 2, 2500, 12, 400, 4800], ['Symbol\tQuantity\tPrice\nAAA\t100\t12\nBBB\t50\t8.120\n', 100, 12, 1200, 50, 8.12, 50 * 8.12]]) assert.deepEqual(all(s), [want, 1], `${s}: read in the usual way, with a note`);
  // Nothing tells: the page says how it read the number, and what to write if that is wrong.
  for (const [s, q, note] of [['Symbol\tQuantity\nAAPL\t1,234\n', 1234, /the comma was read as a sign for thousands.*write 1\.234\.$/], ['Symbol\tQuantity\nAAPL\t1.234\n', 1.234, /the point was read as the decimal sign.*write 1234\.$/], ['Symbol;Quantity\nAAPL;1,234\n', 1.234, /the comma was read as the decimal sign.*write 1234\.$/], ['Symbol;Quantity\nAAPL;1.234\n', 1234, /the point was read as a sign for thousands.*write 1,234\.$/]]) { const r = readPositions(s); assert.equal(r.shares[0].q, q, s); assert.equal(r.notes.length, 1); assert.match(r.notes[0], note); }
});
test('a line that cannot be read is named, and a total is no share', () => {
  const r = readPositions('Symbol\tQuantity\nAAPL\t30\nMSFT\t12/5\nKO\t1.2M\nCash\t500.25\n'); assert.deepEqual(r.shares.map(x => x.t), ['AAPL']); assert.deepEqual(r.notes, ['Left out, because the number cannot be read: MSFT “12/5”, KO “1.2M”.']); assert.deepEqual(r.cash, { USD: 500.25 });
  const some = readPositions('Symbol\tQuantity\tPrice\tValue\nAAPL\t30\t250.10\t$7,503.00\nCash\t\t\t$1.2K\nCash\t--\t--\t--\n'); assert.deepEqual([some.cash, some.notes], [{}, ['Left out, because the number cannot be read: CASH “$1.2K”.']]);
  for (const w of ['Total', 'Totals', 'Subtotal', 'Grand total', 'OVERALL TOTALS', 'Sum', 'SUM', 'Summe', 'Totale', 'Σύνολο']) assert.deepEqual(readPositions(`Symbol\tQuantity\tValue\nAAPL\t30\t7,625.50\n${w}\t30\t7,625.50\n`).shares.map(x => x.t), ['AAPL'], w);
  assert.deepEqual(readPositions('Name,Symbol,Quantity,Value\nTOTAL SE,TTE,12,500.00\nTotal World Stock ETF,VT,3,400.00\nTotal,,12,500.00\nTotal,USD,,500.00\nTotal,USD,42,900.00\nTotal (EUR),ETF,42,900.00\n').shares.map(x => [x.t, x.q]), [['TTE', 12], ['VT', 3]], 'a company or a fund with that name is one');
  for (const w of ['TOTAL', 'TOTAL USD', 'GESAMT', 'ΣΥΝΟΛΟ']) assert.deepEqual(readPositions(`Symbol,Quantity,Price,Value\nAAPL,30,250.10,7503.00\n${w},42,292.93,12303.00\n`).shares.map(x => x.t), ['AAPL'], `${w} with an average price`);
  const s = readPositions('Symbol,Quantity,Price\nSUM,30,52.50\nAAPL,12,250.10\nSum,42,\nSUMA,42,\nTotal,42,\n'); assert.deepEqual([s.shares.map(x => x.t), s.notes], [['AAPL'], ['Left out, because it looks like the sum of the list: SUM “30”, SUMA “42”.']], 'no company has this ticker any more, and still the line does not go without a word');
  const v = readPositions('Symbol,Quantity,Price,Value\nAAPL,30,250.10,7503.00\nMSFT,12/5,400.00,4800.00\n'); assert.deepEqual([v.shares.map(x => x.t), v.other.map(x => x.v), v.notes], [['AAPL'], [4800], ['Only in the total, because the number cannot be read: MSFT “12/5”.']]);
  assert.deepEqual(readPositions('Symbol;Quantity;Price\nBMW;30;90,50 b\nSAP;12;250,00 G\nBAS;2;45,00 -T\nIFX;1;1,2B\n').shares.map(x => x.p), [90.5, 250, 45, null], 'letters behind a price at a German exchange, and a rounded number');
  // Many brokers write a total under the lots of each share, with its symbol. A fund or a company whose name begins with Total is still one, also in two accounts.
  const lots = (name, isin, w) => `Symbol,ISIN,Description,Date Acquired,Quantity,Price,Market Value\nAAPL,${isin},APPLE INC,01/05/2025,10,250.10,2501.00\nAAPL,${isin},APPLE INC,03/05/2025,20,250.10,5002.00\n${name},${isin},${w},,30,250.10,7503.00\n`; for (const w of ['Total', 'Total AAPL', 'Total APPLE INC', 'Total (2 lots)', 'Total shares']) for (const s of [lots('AAPL', '', w), lots('', 'US0378331005', w), lots('AAPL', '', w).split('\n').map((l, i, a) => a[[0, 3, 1, 2, 4][i]]).join('\n')]) assert.deepEqual(readPositions(s).shares.map(x => x.q), [30], s);
  assert.deepEqual(readPositions('Symbol,Name,Quantity,Price,Value\nVT,Total World Stock ETF,3,120.00,360.00\nVT,Total World Stock ETF,4,120.00,480.00\nVT,Total VT,7,120.00,840.00\nTTE,TOTAL SE,12,60.00,720.00\nUSD,Total stocks,19,82.11,1560.00\nSTOCKS,Total stocks,19,,1560.00\n').shares.map(x => [x.t, x.q]), [['VT', 7], ['TTE', 12]]);
});
test('a statement that Excel in Europe saved again', () => {
  const r = readPositions('Statement;Header;Field Name;Field Value\nStatement;Data;Title;Activity Statement\nAccount Information;Data;Name;x\nAccount Information;Header;Field Name;Field Value\nAccount Information;Data;Base Currency;EUR\nCash Report;Header;Currency Summary;Currency;Total\nCash Report;Data;Ending Cash;USD;1,234\nOpen Positions;Header;DataDiscriminator;Asset Category;Currency;Symbol;Quantity;Mult;Cost Price;Cost Basis;Close Price;Value\nOpen Positions;Data;Summary;Stocks;USD;AAPL;1,234;1;178,41;220,158;231,5;285,671\nOpen Positions;Data;Summary;Stocks;USD;KO;1250;1;60;75000;61;76250\nBase Currency Exchange Rate;Header;Currency;Rate\nBase Currency Exchange Rate;Data;USD;0,853\n');
  assert.deepEqual(r.shares.map(x => [x.t, x.q, x.p, x.v, x.cost]), [['AAPL', 1.234, 231.5, 285.671, 220.158], ['KO', 1250, 61, 76250, 75000]]); assert.deepEqual([r.cash, r.rates, r.notes], [{ USD: 1.234 }, { USD: 0.853 }, []]);
});
test('trades are no holdings, also under other headings, and a list of holdings above them is read', () => {
  assert.match(readPositions('Date,Ticker,Type,Quantity,Price per share,Total Amount,Currency\n2026-11-02,,CASH TOP-UP,,,USD 5000,USD\n2026-11-03,AAPL,BUY - MARKET,10,USD 250.10,USD 2501,USD\n2026-12-03,AAPL,SELL - MARKET,4,USD 260.10,USD 1040.40,USD\n').error, /lists trades/);
  assert.match(readPositions('date;time;reference;type;isin;shares;price;amount\n2026-12-03;09:04:26;SC1;Sell;IE00B4L5Y983;4,5;90,12;405,54\n').error, /lists trades/); assert.match(readPositions('Date,Ticker,Type,Quantity,Price per share\n2026-11-03,AAPL,BUY - MARKET,10,USD 250.10\n').error, /lists trades/);
  // Open positions say "Buy" too, with the day they were opened, and so do those of a second account below. What was sold, or an order, makes trades of them.
  const open = 'Instrument,Symbol,Direction,Quantity,Open price,Current price,Open date\nApple,AAPL,Buy,30,200.00,250.10,2026-01-05\n'; assert.deepEqual(readPositions(`${open}\n${open.replace('Apple,AAPL', 'Microsoft,MSFT')}`).shares.map(x => [x.t, x.q, x.cost]), [['AAPL', 30, 6000], ['MSFT', 30, 6000]]); assert.match(readPositions(`${open}Tesla,TSLA,Sell,10,400.00,420.00,2026-02-05\n`).error, /lists trades/);
  const held = 'Account Number,Investment Name,Symbol,Shares,Share Price,Total Value,\n1,MADE-UP ETF,VOO,12.345,500.00,6172.50,\n\n', trades = 'Account Number,Trade Date,Transaction Type,Investment Name,Symbol,Shares,Share Price,\n', v = readPositions(`${held}${trades}1,12/01/2026,Buy,MADE-UP ETF,VOO,1.000,500.00,\n`);
  assert.deepEqual([v.shares.map(x => [x.t, x.q]), v.notes], [[['VOO', 12.345]], ['Left out, because it looks like a list of trades: 1 line under “Account Number, Trade Date, Transaction Type, Investment Name, Symbol”.']]); assert.deepEqual(readPositions(held + trades).notes, [], 'no trades, no note');
  assert.match(readPositions(`${held}Symbol,Side,Quantity,Price\nTSLA,Short,-10,420.12\n`).notes[0], /looks like a list of trades: 1 line under “Symbol, Side, Quantity, Price”/, 'nothing goes without a word');
  assert.deepEqual(readPositions('Symbol,Quantity,Bought (date),Rating,Note\nAAPL,1,2026-12-22,Buy,sell\nMSFT,2,2026-12-22,Buy,sold 5 of 10\n').shares.map(x => x.q), [1, 2], 'an opinion and a note are no trades'); for (const w of ['Opinion', 'Plan', 'Status', 'Recommended action', 'Planned order', 'Next trade', 'Type of advice', 'Trade']) assert.deepEqual(readPositions(`Symbol\tShares\tPrice\tEarnings date\t${w}\nAAPL\t30\t250.10\t01/28/2027\tBuy\nMSFT\t12\t400.00\t01/27/2027\tBuy\n`).shares.map(x => x.q), [30, 12], w);
});
test('a file with several tables: next to trades it has to be plain, and else every line below a heading is read', () => {
  const own = 'Equities\nSymbol,Description,Qty,Trade Price,Mark,Mark Value\nAAPL,APPLE INC COM,+30,250.10,251.20,"$7,536.00"\n,OVERALL TOTALS,,,,"$7,536.00"\n\n', gain = 'Profits and Losses\nSymbol,Description,P/L Open,P/L %,P/L Day,Margin Req,Mark Value\nAAPL,APPLE INC COM,$33.00,+0.44%,$33.00,"$2,260.80","$7,536.00"\n,OVERALL TOTALS,$33.00,+0.44%,$33.00,"$2,260.80","$7,536.00"\n';
  const inside = /^Another heading stands among the lines: “Symbol, Description, (P\/L Open|Contracts).*”\. What is below it was read like the lines above it\.$/; assert.match(readPositions(own + gain).notes[0], inside, 'gains or shares: nobody can tell, so the page says it');
  const lots = readPositions('Symbol\tLast price\tQuantity\tCurrent value\tAverage cost basis\tCost basis total\nAAPL\t$250.10\t30\t$7,503.00\t$200.00\t$6,000.00\n\tAcquired\tQuantity\tCurrent value\tAverage cost basis\tCost basis total\n\tJan-05-2025\t20\t$5,002.00\t$190.00\t$3,800.00\n\tMar-05-2025\t10\t$2,501.00\t$220.00\t$2,200.00\nMSFT\t$400.00\t12\t$4,800.00\t$300.00\t$3,600.00\n'); assert.deepEqual([lots.shares.map(x => [x.t, x.q, x.cost]), lots.notes], [[['AAPL', 30, 6000], ['MSFT', 12, 3600]], []], 'the lots that Fidelity opens under a share');
  const sold = readPositions('Symbol,Description,Quantity,Price,Market Value\nAAPL,APPLE INC,30,250.10,7503.00\n\nSymbol,Description,Contracts,Price,Market Value\nAAPL 01/15/2027 300.00 C,CALL APPLE INC,-1,3.10,-310.00\n'); assert.deepEqual([sold.shares.length, sold.options.map(x => [x.t, x.q])], [1, [['AAPL', -1]]]); assert.match(sold.notes[0], inside);
  for (const second of ['\t\tPrice\tValue', 'Symbol\tAnzahl\tKurs\tWert', 'Description\tType\tChange\tGain/Loss']) assert.deepEqual(readPositions(`Symbol\tQuantity\tLast\tMarket\n${second}\nAAPL\t30\t250.10\t7,503.00\nMSFT\t12\t400.00\t4,800.00\n`).shares.map(x => [x.t, x.q]), [['AAPL', 30], ['MSFT', 12]], 'a heading in two rows');
  const day = 'Account Trade History\n,Exec Time,Spread,Side,Qty,Pos Effect,Symbol,Exp,Strike,Type,Price,Net Price,Order Type\n\n'; assert.match(readPositions(day + own + gain).error, /lists trades/, 'the trades come first, so nobody knows what follows');
  const three = readPositions('Symbol,Quantity,Price,Value\nAAPL,30,250.10,7503.00\n\nTrade Date,Action,Symbol,Quantity,Price\n12/02/2026,Buy,AAPL,30,249.00\n\nDate,Symbol,Description,Amount\n12/10/2026,AAPL,Cash dividend,7.50\n'); assert.deepEqual([three.shares.map(x => [x.t, x.q]), three.notes.map(x => /list of (\w+): 1 line/.exec(x)[1])], [[['AAPL', 30]], ['trades', 'payments']], 'both lists below the holdings say what they are');
  const plain = 'Symbol,Quantity,Price\nAAPL,30,250.10\n\n', paid = 'Symbol,Description,Amount\nAAPL,Cash dividend,7.50\n\n', sales = 'Symbol,Quantity,Date acquired,Date sold,Proceeds\nAAPL,10,01/05/2025,11/05/2026,2501.00\n\n', bought = 'Trade Date,Action,Symbol,Quantity,Price\n12/02/2026,Buy,AAPL,30,249.00\n';
  assert.deepEqual(readPositions(plain + bought).shares.map(x => x.q), [30]); for (const s of [plain + paid, plain + sales, plain + plain, paid, sales]) assert.match(readPositions(s + bought).error, /lists trades/, `${s}: dividends and sales are no holdings, and next to trades nobody knows which table is what`);
  for (const last of ['Symbol,Name,Number held,Price\nMSFT,MICROSOFT CORP,12,400.00', 'Symbol,Profit\nAAPL,33.00']) for (const all of [`Trade date,Action,Symbol,Quantity,Price\n12/01/2026,Buy,AAPL,5,240.00\n\n${last}\n`, `${last}\n\nTrade date,Action,Symbol,Quantity,Price\n12/01/2026,Buy,AAPL,5,240.00\n`]) assert.match(readPositions(`Symbol,Name,Quantity,Price\nAAPL,APPLE INC,30,250.10\n\n${all}`).error, /lists trades/, 'a third table next to trades');
  const dated = readPositions('Positions as of 12/24/2026\n\nSymbol,Quantity,Price\nAAPL,30,250.10\n\nTransactions from 01/01/2026 to 06/30/2026\nTrade Date,Action,Symbol,Quantity,Price\n06/01/2026,Buy,AAPL,5,190.00\n,,,,\nTotal,,,5,\n,,,,\n'); assert.deepEqual([dated.day, dated.notes], ['2026-12-24', ['Left out, because it looks like a list of trades: 1 line under “Trade Date, Action, Symbol, Quantity, Price”.']], 'the day of the holdings, and only lines with a number count');
  assert.deepEqual(readPositions('Symbol,Type,Qty,Price\nAAPL,Stock,30,250.10\nAAPL,PUT,-1,2.50\n').shares.map(x => [x.t, x.q]), [['AAPL', 30]], 'a put without its strike is no share');
});
test('what is not a list of positions is refused with a reason', () => {
  assert.match(readPositions('Run Date,Action,Symbol,Description,Quantity,Price\n12/01/2026,YOU BOUGHT,AAPL,APPLE,1,2\n').error, /lists trades/); assert.match(readPositions('PK\x03\x04zz').error, /Excel/); assert.match(readPositions('%PDF-1.7').error, /PDF/);
  assert.match(readPositions('Date,Description,Amount\n1,2,3\n').error, /No list of positions/); assert.match(readPositions('').error, /No list/); assert.match(readPositions('Symbol,Quantity,Price\nAccount Total,,\n').error, /no line in it/);
});
test('numbers', () => {
  for (const [s, n, c] of [['$1,234.50', 1234.5], ['(12.00)', -12], ['-$450.00', -450], ['+$1.00', 1], ['--', null], ['n/a', null], ['', null], ['1.234,50', 1234.5], ["1'234.5", 1234.5], ['30  000', 30000], ['1 234 \u00a0567,5', 1234567.5], ['1,5', 1.5, true], ['1,500', 1500], ['1.500', 1500, true], ['1.500', 1.5], ['30,5', 30.5], ['0,125', 0.125], ['0.125', 0.125, true], ['1234,567', 1234.567], ['12,345', 12345], ['12,345', 12.345, true], ['1,23,456', 123456], ['-0,5', -0.5], ['1,234,567', 1234567], ['−3', -3], ['0', 0], ['12.25,', 12.25], ['30,250,10', null], ['22.12.2026', null], ['12/5', null], ['5 (2 lent)', null], ['1.2M', null], ['250 Kč', 250], ['12.5 shs.', 12.5], ['250,- €', 250], ['€ 8.400,-', 8400], ['€ 8.400,--', 8400], ['2,865.-', 2865], ["2'865.-", 2865, true], ['-200,-', -200], ['US-$ 250,10', 250.1], ['EUR-250.10', -250.1], ['1.234,50-', -1234.5], ['($12.00)', -12], ['.5', 0.5], [',5', 0.5], ['2.5E-3', 0.0025], ['1 250,5', 1250.5], ['12 5', null], ['1.250.000', 1250000], ['1.250,125', 1250.125], ['9'.repeat(400), null], ['-C$2,000.00', -2000], ['-R$ 500,00', -500], ['-R450.00', -450], ['C$-5.00', -5], ['(A$12.00)', -12], ['90,50 -T', 90.5], ['3.000,00 €-', -3000], ['4.200,00- €', -4200], ['1´250', 1250], ['119`375.50', 119375.5]]) assert.equal(number(s, c), n, s);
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
test('what stands below the holdings and says its day is no holding', () => {
  const held = 'Symbol,Quantity,Price,Value\nAAPL,30,250.10,7503.00\nKO,100,60.00,6000.00\n\n', q = s => readPositions(s).shares.map(x => [x.t, x.q]), both = [['AAPL', 30], ['KO', 100]];
  const paid = readPositions(`${held}Date,Symbol,Description,Amount\n12/10/2026,AAPL,Cash dividend,7.50\n12/15/2026,KO,Cash dividend,51.00\n`); assert.deepEqual([paid.shares.map(x => [x.t, x.q]), paid.notes], [both, ['Left out, because it looks like a list of payments: 2 lines under “Date, Symbol, Description, Amount”.']]);
  assert.deepEqual(q(`${held}Date,Type,Symbol,Quantity,Price\n12/01/2026,Buy,AAPL,5,240.00\n12/02/2026,Dividend,KO,1,0.51\n12/03/2026,Split,KO,50,0\n12/04/2026,Transfer,KO,3,60.00\n`), both, 'one line that says Buy tells what the others are');
  assert.match(readPositions('Activity Date,Process Date,Settle Date,Instrument,Description,Trans Code,Quantity,Price,Amount\n12/1/2026,12/1/2026,12/2/2026,AAPL,AAPL 1/15/2027 Call $300.00,STO,1,$3.10,$309.95\n12/2/2026,12/2/2026,12/3/2026,AAPL,Apple,CDIV,,,$7.50\n12/3/2026,12/3/2026,12/4/2026,KO,Coca-Cola,Buy,5,$60.00,($300.00)\n').error, /lists trades/, 'the activity of Robinhood, most of it options');
});
test('a price that can be read in two ways is the one that gives the value', () => {
  const r = readPositions('Product,Symbol/ISIN,Quantity,Closing,Local value,,Value in EUR\nMADE-UP A,IE00B4L5Y983,10,"3,845",EUR 38.45,,38.45\n'); assert.equal(r.shares.length, 1);
  const p = s => readPositions(s).shares.map(x => x.p); assert.deepEqual(p('Symbol,Quantity,Price,Value\nAAA,10,"3,845",38.45\nBBB,20,"1,250",25.00\n'), [3.845, 1.25]); assert.deepEqual(p('Symbol,Quantity,Price,Value\nAAA,10,"3,845",38450.00\n'), [3845]);
  assert.deepEqual(p('Symbol,Quantity,Price,Value\nAAA,10,"3,845",384.50\n'), [3845], 'pence: near neither way, so the other numbers tell');
});
test('a quantity in words is named, a lot is part of its share, and money is no share', () => {
  const r = readPositions('Symbol,Quantity,Price,Value\nAAPL,30,250.10,7503.00\nMSFT,twelve,400.00,4800.00\nKO,#REF!,,\nNVDA,--,,\n'); assert.deepEqual(r.shares.map(x => x.t), ['AAPL']); assert.deepEqual(r.notes, ['Only in the total, because the number cannot be read: MSFT “twelve”.', 'Left out, because the number cannot be read: KO “#REF!”.']); assert.deepEqual(r.other, [{ n: 'MSFT', v: 4800, cur: 'USD', named: true }], 'the page names it once');
  assert.deepEqual(readPositions('Symbol,Description,Quantity,Price,Value\nAAPL,APPLE INC,30,250.10,7503.00\n,Lot 1,10,250.10,2501.00\n,Lot 2,20,250.10,5002.00\nMSFT,MICROSOFT,12,400.00,4800.00\n').shares.map(x => [x.t, x.q]), [['AAPL', 30], ['MSFT', 12]]);
  const c = readPositions('Ticker,Description,Quantity,Price,Value\nAAPL,APPLE INC,30,250.10,7503.00\nUSD,US DOLLAR,1500.25,1,1500.25\n'); assert.deepEqual([c.shares.map(x => x.t), c.cash], [['AAPL'], { USD: 1500.25 }]); const e = readPositions('Ticker,Description,Quantity,Price,Value\nAAPL,APPLE INC,30,250.10,7503.00\nEUR,EURO CURRENCY,1000,1.17,1170.00\n'); assert.deepEqual([e.shares.map(x => x.t), e.cash], [['AAPL'], { USD: 1170 }], 'the value is in dollars');
  assert.deepEqual(readPositions('Symbol,Name,Quantity,Price,Value\nUSD,ProShares Ultra Semiconductors,10,98.20,982.00\nNOK,Nokia Oyj ADR,100,6.10,610.00\n').shares.map(x => x.t), ['USD', 'NOK'], 'a fund and a company with the letters of a currency'); assert.deepEqual(readPositions(pasted('NOK 100\nAAPL 30')).shares.map(x => x.t), ['NOK', 'AAPL']);
});
test('a fund called Total without a symbol is a fund, and the total of the list is none', () => {
  assert.deepEqual(readPositions('Investment name,Shares,Share price,Total value\nTotal World Stock Index Fund,12.5,40.00,500.00\nMade-up Growth Fund,10,100.00,1000.00\nTotal funds,22.5,,1500.00\nTotal,,,1500.00\n').shares.map(x => [x.n, x.q]), [['Total World Stock Index Fund', 12.5], ['Made-up Growth Fund', 10]]);
});
test('headings in Greek', () => {
  const r = readPositions('Σύμβολο;Τίτλος;Ποσότητα;Τρέχουσα τιμή;Αποτίμηση;Μέση τιμή κτήσης;Νόμισμα\nAAPL;Apple Inc;30;250,10;7.503,00;200,00;USD\nMSFT;Microsoft;12,5;400,00;5.000,00;300,00;USD\nΣύνολο;;;;12.503,00;;\n'); assert.deepEqual(r.shares.map(x => [x.t, x.q, x.p, x.v, x.cost, x.cur]), [['AAPL', 30, 250.1, 7503, 6000, 'USD'], ['MSFT', 12.5, 400, 5000, 3750, 'USD']]);
  assert.deepEqual(readPositions('ΤΙΤΛΟΣ;ISIN;ΤΕΜΑΧΙΑ;ΤΙΜΗ;ΑΞΙΑ\nΔΟΚΙΜΑΣΤΙΚΗ ΑΕ;GRS000000008;100;2,50;250,00\n').shares.map(x => [x.n, x.q, x.p]), [['ΔΟΚΙΜΑΣΤΙΚΗ ΑΕ', 100, 2.5]]);
  assert.deepEqual(readPositions('Σύμβολο;Περιγραφή;Τεμάχια;Τιμή;Αξία\nΑΑΑ;ΔΟΚΙΜΗ ΑΕ;100;12,50;1.250,00\nΒΒΒ;;50;18,00;900,00\n').shares.map(x => [x.t, x.n, x.q, x.v]), [['', 'ΔΟΚΙΜΗ ΑΕ', 100, 1250], ['', 'ΒΒΒ', 50, 900]], 'a symbol in Greek letters goes by its name');
  assert.match(readPositions('Ημερομηνία;Σύμβολο;Πράξη;Ποσότητα;Τιμή\n01/12/2026;AAPL;Αγορά;5;240,00\n02/12/2026;AAPL;Πώληση;2;250,00\n').error, /lists trades/);
});
