// The list of trades that a broker lets you download. All files are made up: the headings and the words of the actions follow the brokers, the trades, the days and the prices do not belong to anybody.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanedTrades, contract, dayComesFirst, dayOfTrade, deed, joined, readTrades, tradeColumns } from '../stock-trends/trades.js';
import { parseCsv } from '../assets/lib/csv.js';

const FIDELITY = `

Brokerage

Brokerage

Run Date,Action,Symbol,Description,Type,Quantity,Price ($),Commission ($),Fees ($),Accrued Interest ($),Amount ($),Cash Balance ($),Settlement Date
 12/22/2026, YOU SOLD APPLE INC (AAPL) (Cash), AAPL, APPLE INC,Cash,-10,200.5,,0.02,,2004.98,5000.00,12/23/2026
 12/18/2026, ASSIGNED as of Dec-18-2026 PUT (F) FORD MTR CO DEC 18 26 $11 (100 SHS) (Margin), -F261218P11, PUT (F) FORD MTR CO DEC 18 26 $11 (100 SHS),Margin,1,,,,,,3000.00,
 12/18/2026, YOU BOUGHT ASSIGNED PUTS AS OF 12-18-26 FORD MTR CO (F) (Margin), F, FORD MTR CO,Margin,100,11,,,,-1100.00,3000.00,12/21/2026
 11/20/2026, EXPIRED CALL (INTC) INTEL CORP NOV 20 26 $60 (100 SHS) as of Nov-20-2026 (Margin), -INTC261120C60, CALL (INTC) INTEL CORP NOV 20 26 $60 (100 SHS),Margin,1,,,,,,4100.00,
 11/02/2026, YOU SOLD OPENING TRANSACTION CALL (INTC) INTEL CORP NOV 20 26 $60 (100 SHS) (Margin), -INTC261120C60, CALL (INTC) INTEL CORP NOV 20 26 $60 (100 SHS),Margin,-1,1.25,0.65,0.03,,124.32,4100.00,11/03/2026
 11/01/2026, YOU SOLD OPENING TRANSACTION PUT (F) FORD MTR CO DEC 18 26 $11 (100 SHS) (Margin), -F261218P11, PUT (F) FORD MTR CO DEC 18 26 $11 (100 SHS),Margin,-1,0.40,0.65,0.03,,39.32,4000.00,11/03/2026
 08/14/2026, DIVIDEND RECEIVED APPLE INC (AAPL) (Cash), AAPL, APPLE INC,Cash,0.000,,,,,2.60,1.00,
 08/14/2026, REINVESTMENT FIDELITY GOVERNMENT MONEY MARKET (SPAXX) (Cash), SPAXX, FIDELITY GOVERNMENT MONEY MARKET,Cash,2.6,1,,,,-2.60,1.00,
 03/02/2026, Electronic Funds Transfer Received (Cash), , No Description,Cash,0.000,,,,,3000.00,3000.00,
 01/06/2026, YOU BOUGHT APPLE INC (AAPL) (Cash), AAPL, APPLE INC,Cash,10,250,,,,-2500.00,500.00,01/07/2026

"The data and information in this spreadsheet is provided to you solely for your use and is not for distribution."
"Date downloaded 12/26/2026 1:05 pm"
`;
const SCHWAB = `"Date","Action","Symbol","Description","Quantity","Price","Fees & Comm","Amount"
"05/18/2026 as of 05/15/2026","Expired","AAPL 05/15/2026 230.00 P","PUT APPLE INC $230 EXP 05/15/26","1","","",""
"04/14/2026","Sell to Open","AAPL 05/15/2026 230.00 P","PUT APPLE INC $230 EXP 05/15/26","1","$3.10","$0.66","$309.34"
"03/30/2026","Reinvest Shares","SCHD","SCHWAB US DIVIDEND EQUITY ETF","1.2104","$27.85","","-$33.71"
"03/30/2026","Reinvest Dividend","SCHD","SCHWAB US DIVIDEND EQUITY ETF","","","","$33.71"
"02/11/2026","Sell","NVDA","NVIDIA CORP","20","$190.00","$0.10","$3,799.90"
"02/10/2026","Buy","SCHD","SCHWAB US DIVIDEND EQUITY ETF","1,000","$27.00","","-$27,000.00"
"01/12/2026","MoneyLink Transfer","","Tfr BANK","","","","$10,000.00"
"01/05/2026","Stock Plan Activity","GOOG","ALPHABET INC","5","","",""
"06/10/2024","Stock Split","NVDA","NVIDIA CORP","18","","",""
"05/01/2024","Buy","NVDA","NVIDIA CORP","2","$900.00","","-$1,800.00"
`;
const ROBINHOOD = `"Activity Date","Process Date","Settle Date","Instrument","Description","Trans Code","Quantity","Price","Amount"
"5/18/2026","5/18/2026","5/18/2026","AAPL","Option Expiration for AAPL 5/15/2026 Call $280.00","OEXP","1S","",""
"3/31/2026","3/31/2026","3/31/2026","VOO","Cash Div: R/D 2026-03-27 P/D 2026-03-31 - 4 shares at 1.81","CDIV","","","$7.24"
"4/14/2026","4/14/2026","4/15/2026","AAPL","AAPL 5/15/2026 Call $280.00","STO","1","$3.20","$319.95"
"1/6/2026","1/6/2026","1/7/2026","VOO","Vanguard S&P 500 ETF
CUSIP: 922908363","Buy","4","$628.40","($2,513.60)"
"1/5/2026","1/5/2026","1/5/2026","","ACH Deposit","ACH","","","$5,000.00"
"","","","","","","","",""
"","","","","","","","","","The data provided is for informational purposes only."
`;
const IBKR = `Statement,Header,Field Name,Field Value
Statement,Data,Title,Activity Statement
Trades,Header,DataDiscriminator,Asset Category,Currency,Symbol,Date/Time,Quantity,T. Price,C. Price,Proceeds,Comm/Fee,Basis,Realized P/L,MTM P/L,Code
Trades,Data,Order,Stocks,USD,VOO,"2026-01-12, 09:41:05",10,638.10,638.31,-6381,-1,6382,0,2.1,O
Trades,Data,Order,Stocks,USD,MSFT,"2026-02-12, 09:41:05",-5,410,411,2050,-1,-2000,49,2.1,C
Trades,Data,Order,Equity and Index Options,USD,AAPL 15MAY26 230 P,"2026-04-14, 10:41:05",-1,3.1,3,310,-0.66,-309.34,0,2.1,O
Trades,Data,Order,Equity and Index Options,USD,AAPL 15MAY26 230 P,"2026-05-15, 16:20:00",1,0,0,0,0,309.34,309.34,0,C;Ep
Trades,SubTotal,,Stocks,USD,VOO,,10,,,-6381,-1,6382,0,2.1,
Trades,Header,DataDiscriminator,Asset Category,Currency,Symbol,Date/Time,Quantity,T. Price,,Proceeds,Comm in USD,,,MTM in USD,Code
Trades,Data,Order,Forex,USD,EUR.USD,"2026-02-12, 09:41:05","1,000",1.1,,-1100,-2,,,0,
Dividends,Header,Currency,Date,Description,Amount
Dividends,Data,USD,2026-03-31,VOO(US9229083632) Cash Dividend USD 1.81 per Share (Ordinary Dividend),18.1
Dividends,Data,Total,,,18.1
Withholding Tax,Header,Currency,Date,Description,Amount,Code
Withholding Tax,Data,USD,2026-03-31,VOO(US9229083632) Cash Dividend USD 1.81 per Share - US Tax,-2.72,
`;
const ETRADE = `For Account:,#####1234

TransactionDate,TransactionType,SecurityType,Symbol,Quantity,Amount,Price,Commission,Description
12/10/26,Sold,EQ,KO,-50,3499.9,70,0,COCA COLA CO COM
11/10/26,Bought To Open,OPTN,PUT  AAPL   12/18/26   230.000,1,-205.51,2.05,0.51,PUT  AAPL   12/18/26   230.000
10/10/26,Bought,EQ,KO,50,-3300,66,0,COCA COLA CO COM
`;
const VANGUARD = `Account Number,Investment Name,Symbol,Shares,Share Price,Total Value,
12345678,VANGUARD TOTAL STOCK MARKET ETF,VTI,12,340,4080,

Account Number,Trade Date,Settlement Date,Transaction Type,Transaction Description,Investment Name,Symbol,Shares,Share Price,Principal Amount,Commission Fees,Net Amount,Accrued Interest,Account Type,
12345678,2026-03-02,2026-03-03,Buy,Buy,VANGUARD TOTAL STOCK MARKET ETF,VTI,10,330,-3300,0,-3300,0,CASH,
12345678,2026-03-27,2026-03-27,Dividend,Dividend Received,VANGUARD TOTAL STOCK MARKET ETF,VTI,0,1,9.1,0,9.1,0,CASH,
12345678,2026-03-27,2026-03-27,Reinvestment,Dividend Reinvestment,VANGUARD TOTAL STOCK MARKET ETF,VTI,0.0276,329.7,-9.1,0,-9.1,0,CASH,
`;
const WEBULL = `Name,Symbol,Side,Status,Filled,Total Qty,Price,Avg Price,Time-in-Force,Placed Time,Filled Time
NVIDIA,NVDA,Sell,Filled,5,5,@180.00,180.10,DAY,03/20/2026 10:31:20 EDT,03/20/2026 10:31:22 EDT
NVIDIA,NVDA,Buy,Cancelled,0,5,@150.00,,GTC,03/10/2026 10:31:20 EDT,
NVIDIA,NVDA,Buy,Filled,5,5,@170.00,169.90,DAY,03/05/2026 10:31:20 EST,03/05/2026 10:31:22 EST
`;
const T212 = `Action,Time,ISIN,Ticker,Name,No. of shares,Price / share,Currency (Price / share),Exchange rate,Total,Currency (Total),Withholding tax,Currency (Withholding tax),Stamp duty reserve tax,Currency (Stamp duty reserve tax),Currency conversion fee,Currency (Currency conversion fee)
Market buy,2025-04-08 15:41:02,US0378331005,AAPL,Apple,5,198.50,USD,1.335,744.57,GBP,,,,,1.12,GBP
Limit sell,2025-05-08 15:41:02,US0378331005,AAPL,Apple,5,208.50,USD,1.335,780.00,GBP,,,,,1.12,GBP
Dividend (Dividend),2025-05-15 13:02:11,US0378331005,AAPL,Apple,5,0.26,USD,1.33,0.83,GBP,0.20,USD,,,,
Interest on cash,2025-05-31 23:59:00,,,,,,,,4.12,GBP,,,,,,
`;
const DEGIRO = `Date,Time,Product,ISIN,Reference exchange,Venue,Quantity,Price,,Local value,,Value,,Exchange rate,Transaction and/or third,,Total,,Order ID
04-12-2026,15:45,APPLE INC. - COMMON ST,US0378331005,NDQ,XNAS,-3,"200,5000",USD,"601,50",USD,"520,10",EUR,"1,1565","-2,00",EUR,"518,10",EUR,abc
03-03-2026,15:45,APPLE INC. - COMMON ST,US0378331005,NDQ,XNAS,3,"190,0000",USD,"-570,00",USD,"-493,00",EUR,"1,1565","-2,00",EUR,"-495,00",EUR,abc
`;
const REVOLUT = `Date,Ticker,Type,Quantity,Price per share,Total Amount,Currency,FX Rate
2026-01-05T14:30:01.123Z,,CASH TOP-UP,,,USD 500,USD,1.0801
2026-01-06T14:30:01.123Z,TSLA,BUY - MARKET,1.5,USD 300,USD 450,USD,1.0801
2026-02-06T14:30:01.123Z,TSLA,SELL - MARKET,1.5,USD 340,USD 509.90,USD,1.0801
2026-03-06T14:30:01.123Z,TSLA,DIVIDEND,,,USD 0.90,USD,1.0801
`;
const GREEK = `Ημερομηνία;Πράξη;Μετοχή;Σύμβολο;Ποσότητα;Τιμή;Προμήθεια;Αξία
15/09/2026;Πώληση;ΟΠΑΠ;OPAP;100;17,50;5,00;1.745,00
03/03/2026;Αγορά;ΟΠΑΠ;OPAP;100;16,20;5,00;1.625,00
`;
/** One line for each trade, short enough to compare. */
const brief = r => r.rows.map(x => [x.d, x.kind, x.t + (x.o ? ` ${x.o.exp} ${x.o.K}${x.o.put ? 'P' : 'C'}` : ''), x.q ?? '', x.m ?? '', x.fee ?? '', x.cur, x.side || ''].join(' ').trim().replace(/ +/g, ' '));

test('Fidelity: shares, options in its words, the money fund left out, and the lines around the table', () => {
  const r = readTrades(FIDELITY); assert.equal(r.broker, 'Fidelity'); assert.deepEqual(brief(r), ['2026-01-06 buy AAPL 10 2500 USD', '2026-08-14 div AAPL 2.6 USD', '2026-11-01 sell F 2026-12-18 11P 1 39.32 0.68 USD open', '2026-11-02 sell INTC 2026-11-20 60C 1 124.32 0.68 USD open', '2026-11-20 expire INTC 2026-11-20 60C 1 USD', '2026-12-18 buy F 100 1100 USD', '2026-12-18 assign F 2026-12-18 11P 1 USD', '2026-12-22 sell AAPL 10 2004.98 0.02 USD']);
  assert.equal(r.rows.find(x => x.t === 'F' && x.kind === 'buy').via, true); assert.deepEqual(r.notes, []); assert.deepEqual([r.from, r.to], ['2026-01-06', '2026-12-22']);
});

test('Schwab: a booking on Monday belongs to the Friday on which the option ended, a split adds shares, and dividends buy more', () => {
  const r = readTrades(SCHWAB); assert.equal(r.broker, 'Schwab'); assert.deepEqual(brief(r), ['2024-05-01 buy NVDA 2 1800 USD', '2024-06-10 split NVDA 18 USD', '2026-01-05 in GOOG 5 USD', '2026-02-10 buy SCHD 1000 27000 USD', '2026-02-11 sell NVDA 20 3799.9 0.1 USD', '2026-03-30 div SCHD 33.71 USD', '2026-03-30 buy SCHD 1.2104 33.71 USD', '2026-04-14 sell AAPL 2026-05-15 230P 1 309.34 0.66 USD open', '2026-05-15 expire AAPL 2026-05-15 230P 1 USD']);
  assert.equal(r.rows.filter(x => x.again).length, 1);
});

test('Robinhood: letters for the action, money in brackets, a name over two lines, and a contract written out', () => {
  const r = readTrades(ROBINHOOD); assert.equal(r.broker, 'Robinhood'); assert.deepEqual(brief(r), ['2026-01-06 buy VOO 4 2513.6 USD', '2026-03-31 div VOO 7.24 USD', '2026-04-14 sell AAPL 2026-05-15 280C 1 319.95 USD open', '2026-05-15 expire AAPL 2026-05-15 280C 1 USD']); assert.equal(r.rows[0].name, 'Vanguard S&P 500 ETF');
});

test('Interactive Brokers: the parts of a statement, a cost that it names itself, and currencies that are no trade in shares', () => {
  const r = readTrades(IBKR); assert.equal(r.broker, 'Interactive Brokers'); assert.deepEqual(brief(r), ['2026-01-12 buy VOO 10 6382 1 USD open', '2026-02-12 sell MSFT 5 2049 1 USD close', '2026-03-31 div VOO 18.1 USD', '2026-03-31 tax VOO -2.72 USD', '2026-04-14 sell AAPL 2026-05-15 230P 1 309.34 0.66 USD open', '2026-05-15 expire AAPL 2026-05-15 230P 1 USD']);
  assert.equal(r.rows.find(x => x.t === 'MSFT').basis, 2000); assert.equal(r.notes.length, 1); assert.match(r.notes[0], /1 line .*EUR\.USD/);
});

test('E*TRADE, Vanguard and Webull', () => {
  const e = readTrades(ETRADE); assert.equal(e.broker, 'E*TRADE'); assert.deepEqual(brief(e), ['2026-10-10 buy KO 50 3300 USD', '2026-11-10 buy AAPL 2026-12-18 230P 1 205.51 0.51 USD open', '2026-12-10 sell KO 50 3499.9 USD']);
  const v = readTrades(VANGUARD); assert.equal(v.broker, 'Vanguard'); assert.deepEqual(brief(v), ['2026-03-02 buy VTI 10 3300 USD', '2026-03-27 div VTI 9.1 USD', '2026-03-27 buy VTI 0.0276 9.1 USD']);
  const w = readTrades(WEBULL); assert.equal(w.broker, 'Webull'); assert.deepEqual(brief(w), ['2026-03-05 buy NVDA 5 849.5 USD', '2026-03-20 sell NVDA 5 900.5 USD']); assert.match(w.notes.join(), /1 line for orders that were not filled/);
});

test('files from Europe: the money of the account counts, not the currency of the price', () => {
  const t = readTrades(T212); assert.equal(t.broker, 'Trading 212'); assert.deepEqual(brief(t), ['2025-04-08 buy AAPL 5 744.57 1.12 GBP', '2025-05-08 sell AAPL 5 780 1.12 GBP', '2025-05-15 div AAPL 0.83 GBP', '2025-05-31 int 4.12 GBP']);
  const d = readTrades(DEGIRO); assert.equal(d.broker, 'DEGIRO'); assert.deepEqual(brief(d), ['2026-03-03 buy US0378331005 3 495 2 EUR', '2026-12-04 sell US0378331005 3 518.1 2 EUR']);
  const r = readTrades(REVOLUT); assert.equal(r.broker, 'Revolut'); assert.deepEqual(brief(r), ['2026-01-06 buy TSLA 1.5 450 USD', '2026-02-06 sell TSLA 1.5 509.9 USD', '2026-03-06 div TSLA 0.9 USD']);
  const g = readTrades(GREEK); assert.deepEqual(brief(g), ['2026-03-03 buy OPAP 100 1625 5 EUR', '2026-09-15 sell OPAP 100 1745 5 EUR']); assert.equal(g.rows[0].name, 'ΟΠΑΠ');
});

test('a table that somebody made: the least that is needed, in any order, with tabs or semicolons', () => {
  assert.deepEqual(brief(readTrades('Date,Action,Symbol,Quantity,Price\n2026-01-06,Buy,aapl,10,250\n2026-02-06,Sell,AAPL,4,260')), ['2026-01-06 buy AAPL 10 2500 USD', '2026-02-06 sell AAPL 4 1040 USD']);
  assert.deepEqual(brief(readTrades('Price\tSymbol\tQuantity\tAction\tDate\n250\tAAPL\t10\tBought\t1/6/2026')), ['2026-01-06 buy AAPL 10 2500 USD']);
  assert.deepEqual(brief(readTrades('Date;Action;Symbol;Quantity;Price\n06.01.2026;Buy;OPAP;10;16,20')), ['2026-01-06 buy OPAP 10 162 EUR']);
});

test('what is no list of trades is said to be none', () => {
  for (const x of ['', 'hello\nworld', 'a,b,c\n1,2,3', '{"a":1}']) assert.ok(readTrades(x).error, x);
  const p = readTrades('Symbol,Quantity,Last Price,Market Value\nAAPL,10,300,3000\nKO,5,80,400'); assert.ok(p.error); assert.equal(p.rows, undefined);
  assert.ok(readTrades('Date,Action,Symbol,Quantity,Price\n').error);
});

test('days in every form, with the order of day and month read from the whole column', () => {
  for (const [s, d] of [['12/22/2026', '2026-12-22'], ['1/6/2026', '2026-01-06'], ['12/10/26', '2026-12-10'], ['2026-03-02', '2026-03-02'], ['2026-01-12, 09:41:05', '2026-01-12'], ['2026-01-06T14:30:01.123Z', '2026-01-06'], ['05/18/2026 as of 05/15/2026', '2026-05-15'], ['03/20/2026 10:31:22 EDT', '2026-03-20']]) assert.equal(dayOfTrade(s, false), d, s);
  assert.equal(dayOfTrade('04-12-2026', true), '2026-12-04'); assert.equal(dayOfTrade('31/12/2026', true), '2026-12-31'); for (const s of ['', '13/45/2026', '2026-02-30', 'Total']) assert.equal(dayOfTrade(s, false), '', s);
  assert.equal(dayComesFirst(['04/12/2026', '15/09/2026']), true); assert.equal(dayComesFirst(['04/12/2026', '09/15/2026']), false);
});

test('one option in the words of seven brokers', () => {
  const o = { exp: '2026-05-15', put: true, K: 230 };
  for (const s of ['AAPL 05/15/2026 230.00 P', '-AAPL260515P230', 'AAPL 15MAY26 230 P', 'PUT  AAPL   05/15/26   230.000', 'AAPL 5/15/2026 Put $230.00', 'AAPL260515P00230000', 'PUT (AAPL) APPLE INC MAY 15 26 $230 (100 SHS)']) { const c = contract(s); assert.ok(c, s); assert.equal(c.t, 'AAPL', s); assert.deepEqual({ exp: c.exp, put: c.put, K: c.K }, o, s); }
  for (const s of ['AAPL', 'APPLE INC', 'CALL ME', 'VANGUARD S&P 500 ETF', '']) assert.equal(contract(s) || null, null, s);
});

test('what was done, in the words of the brokers', () => {
  const kind = s => deed(s)?.kind ?? null; for (const [s, k] of [['Buy', 'buy'], ['YOU BOUGHT APPLE INC (AAPL) (Cash)', 'buy'], ['Bought To Open', 'buy'], ['Market buy', 'buy'], ['Αγορά', 'buy'], ['Sell to Close', 'sell'], ['STO', 'sell'], ['Πώληση', 'sell'], ['Limit sell', 'sell'], ['OEXP', 'expire'], ['Expired', 'expire'], ['Assigned', 'assign'], ['Stock Split', 'split'], ['CDIV', 'div'], ['Qualified Dividend', 'div'], ['Reinvest Shares', 'buy'], ['Reinvest Dividend', 'div']]) assert.equal(kind(s), k, s);
});

test('columns are known by their headings', () => {
  const c = tradeColumns(parseCsv(SCHWAB)[0]); assert.ok(c); assert.equal(tradeColumns(['Symbol', 'Quantity', 'Market Value']) || null, null);
});

test('two files that share some weeks count each trade once, and two equal trades of one day stay two', () => {
  const a = readTrades('Date,Action,Symbol,Quantity,Price\n2026-01-06,Buy,AAPL,10,250\n2026-01-06,Buy,AAPL,10,250\n2026-02-06,Sell,AAPL,4,260').rows, b = readTrades('Date,Action,Symbol,Quantity,Price\n2026-02-06,Sell,AAPL,4,260\n2026-03-06,Sell,AAPL,6,270').rows;
  assert.equal(joined([], a).rows.length, 3); const j = joined(a, b); assert.equal(j.fresh, 1); assert.deepEqual(j.rows.map(r => r.d), ['2026-01-06', '2026-01-06', '2026-02-06', '2026-03-06']); assert.equal(joined(j.rows, a).fresh, 0); assert.equal(joined(j.rows, b).fresh, 0); assert.deepEqual(joined(b, a).rows.length, 4);
});

test('nothing about the account is kept, and what comes back from the browser is checked', () => {
  for (const f of [FIDELITY, SCHWAB, ROBINHOOD, IBKR, ETRADE, VANGUARD, WEBULL, T212, DEGIRO, REVOLUT, GREEK]) { const r = readTrades(f), kept = JSON.stringify(cleanedTrades({ rows: r.rows, brokers: [r.broker], saved: '2026-12-27' })); assert.doesNotMatch(kept, /12345678|1234\b|Brokerage|BANK|Cash Balance|abc/); assert.deepEqual(cleanedTrades(JSON.parse(kept)).rows, JSON.parse(JSON.stringify(r.rows))); }
  for (const x of [null, {}, { rows: [] }, { rows: 'x' }, { rows: [{ d: 'x', kind: 'buy' }] }, 7]) assert.equal(cleanedTrades(x) || null, null);
  const mixed = cleanedTrades({ rows: [{ d: '2026-01-06', kind: 'buy', t: 'AAPL', q: 1, p: 2, m: 2, cur: 'USD' }, { d: '2026-01-06', kind: 'hack', t: '<b>', q: 1 }], brokers: ['Schwab', 5], saved: '2026-12-27' }); assert.equal(mixed.rows.length, 1);
});
