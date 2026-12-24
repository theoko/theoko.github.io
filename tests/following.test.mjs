import { has } from '../stock-trends/names.js'; import test from 'node:test'; import assert from 'node:assert/strict';
import { byDay, clean, closedOn, events, filingsOf, findCompany, itemWords, lastClose, looked, readList, unseen, nextResults, quarters } from '../stock-trends/following.js'; import { named, newsSays, setup } from '../stock-trends/following-page.js'; import { placeOf } from '../stock-trends/same.js';

// Made-up companies and people.
const ALL = [['APX', 11, 'APPLEX HOSPITALITY TRUST, INC.'], ['AXL', 12, 'Applex Inc.'], ['BRQ-B', 13, 'BERKLEY QUARRY INC'], ['GOX', 14, 'Alphabrick Inc.'], ['GOXL', 14, 'Alphabrick Inc.'], ['ZED', 15, 'Zed & Co']];
const row = (k, o, b, v, s, u, f, x = 0) => ({ t: 'X', c: 'X', k, o, r: 'Director, Other', b, d: f, s, p: v / s, v, a: 0, x, u, f });
const LIST = [{ k: 12, t: 'AXL', c: 'Applex Inc.' }, { k: 14, t: 'GOX', c: 'Alphabrick Inc.' }];

test('following: finds a company by ticker, by name and by a part of it, the shortest name first', () => {
  assert.equal(findCompany(ALL, 'apx')[1], 11); assert.equal(findCompany(ALL, 'applex')[1], 12); assert.equal(findCompany(ALL, 'brq.b')[1], 13); assert.equal(findCompany(ALL, 'quarry')[1], 13); assert.equal(findCompany(ALL, 'qu'), null); assert.equal(findCompany(ALL, ' '), null);
  // The one at home of several tickers, a name with its signs, and a name that people use and the company does not.
  const more = [['RYDXF', 21, 'Shellix plc'], ['SHLX', 21, 'Shellix plc'], ['LOX', 22, 'LOXES COMPANIES INC'], ['META', 23, 'Meta Platforms, Inc.'], ['ZCAR', 24, 'Zoomixcar Holdings, Inc.'], ['ZMX', 25, 'Zoomix Communications, Inc.'], ['CKB', 26, 'Cola-Bottle Consolidated, Inc.'], ['CK', 27, 'COLA BOTTLE CO'], ['BQ-A', 28, 'BERQ INC'], ['BQ-B', 28, 'BERQ INC']];
  for (const [q, t] of [['shellix', 'SHLX'], ["loxe's", 'LOX'], ['Facebook', 'META'], ['zoomix', 'ZMX'], ['cola-bottle', 'CK'], ['bq b', 'BQ-B'], ['bq.a', 'BQ-A'], ['ZCAR', 'ZCAR'], ['bottle', 'CK']]) assert.equal(findCompany(more, q)?.[0], t, q);
});
test('following: reads tickers with spaces or commas, names with spaces, and says what it did not find', () => {
  const a = readList(ALL, 'apx axl, berkley quarry; nothing here\nzed & co, AXL'); assert.deepEqual(a.found.map(x => x.t), ['APX', 'AXL', 'BRQ-B', 'ZED']); assert.deepEqual(a.missing, ['nothing here']); assert.deepEqual(readList(ALL, '').found, []);
});
test('following: what somebody types is read like the search field, a mistake is asked about, and a fund that the SEC does not list cannot be followed', async () => {
  setup({ owners: async () => placeOf([{ k: 'APX' }, { k: 'GOXL' }]) }); const read = async text => { const { found, missing } = await named([...ALL, ['FND', null, 'A FUND']], text); return [found.map(x => x.t), missing.map(x => [x.q, x.fund || x.near?.t])]; };
  assert.deepEqual(await read('axl zed'), [['AXL', 'ZED'], []]); assert.deepEqual(await read('alphabrick, appl, berkley quarry'), [['GOXL', 'APX', 'BRQ-B'], []], 'of one company and of several the share that more funds hold'); assert.deepEqual(await read('aplex, axl'), [['AXL'], [['aplex', 'APX']]]); assert.deepEqual(await read('nothing here, fnd'), [[], [['nothing here', undefined], ['fnd', 'FND']]]);
});
test('following: keeps only what belongs in the list', () => {
  const m = clean({ list: [{ k: 12, t: 'AXL', c: 'A', n: 1, junk: 5 }, { k: 12 }, { k: '14' }, null, { k: -1 }], seen: ['a', 5, 'b'] }); assert.deepEqual(m, { list: [{ k: 12, t: 'AXL', c: 'A', n: 1 }], seen: ['a', 'b'] }); assert.deepEqual(clean(null), { list: [], seen: [] }); assert.deepEqual(clean({ list: 'x', seen: {} }), { list: [], seen: [] });
});
test('following: an 8-K in words, without the attached documents', () => { assert.deepEqual(itemWords('2.02,9.01'), ['results']); assert.deepEqual(itemWords('5.02, 6.03,9.01'), ['directors or officers', 'item 6.03']); assert.deepEqual(itemWords(''), []); assert.deepEqual(itemWords('9.01'), []); });

const ANSWER = { filings: { recent: { form: ['8-K', '4', '424B2', '424B2', '10-Q', '8-K', 'SC 13G'], filingDate: ['2026-05-08', '2026-05-07', '2026-05-07', '2026-05-07', '2026-05-01', '2026-01-02', '2026-05-07'], items: ['2.02,9.01', '', '', '', '', '8.01', ''], accessionNumber: ['0000000012-26-000009', 'a', '0000000012-26-000008', '0000000012-26-000007', '0000000012-26-000006', 'b', 'c'], primaryDocument: ['x.htm', '', 'p.htm', 'q.htm', '', '', ''] } } };
test('following: the filings of the company itself, one line for many of a kind, nothing old and nothing that insiders or holders file', () => {
  const l = filingsOf(ANSWER, 12, '2026-04-01'); assert.deepEqual(l.map(x => [x.form, x.f, x.n]), [['8-K', '2026-05-08', 1], ['424B2', '2026-05-07', 2], ['10-Q', '2026-05-01', 1]]); assert.equal(l[0].url, 'https://www.sec.gov/Archives/edgar/data/12/000000001226000009/x.htm'); assert.deepEqual(filingsOf({}, 12, ''), []);
});

const SOURCES = { all: ALL, insiders: [row(12, 'DOE JANE', 1, 1000, 100, '1/a.txt', '2026-05-07'), row(12, 'DOE JANE', 1, 3000, 100, '1/a.txt', '2026-05-07'), row(12, 'ROE SAM', 0, 500000, 1000, '1/b.txt', '2026-05-06', 1), row(99, 'NOBODY', 1, 5, 1, '1/c.txt', '2026-05-07')], holders: [{ company: 'Applex Inc.', cik: 12, holder: 'BIG FUND LP', pct: 6.25, shares: 1, form: '13D', u: '2/a.txt', f: '2026-05-07' }],
  house: { 77: { name: 'Test Member', district: 'ZZ01', filed: '2026-05-08', year: 2026, trades: [{ ticker: 'GOXL', side: 'Buy', date: '2026-04-10', lo: 1001, hi: 15000 }, { ticker: 'GOX', side: 'Buy', date: '2026-04-02', lo: 1001, hi: 15000 }, { ticker: 'GOX', side: 'Sale (partial)', date: '2026-04-02', lo: 1001, hi: 15000 }, { ticker: null, side: 'Buy', lo: 1 }, { ticker: 'ZED', side: 'Buy', lo: 1001, hi: 15000 }] } }, filings: { 12: filingsOf(ANSWER, 12, '2026-04-01'), 99: filingsOf(ANSWER, 99, '2026-04-01') } };
test('following: everything about the companies of the list and nothing about others, newest first', () => {
  const l = events(LIST, SOURCES); assert.deepEqual(l.map(e => [e.f, e.k, e.kind, e.up]), [['2026-05-08', 14, 'house', 1], ['2026-05-08', 14, 'house', -1], ['2026-05-08', 12, 'filings', 0], ['2026-05-07', 12, 'insiders', 1], ['2026-05-07', 12, 'holders', 0], ['2026-05-07', 12, 'filings', 0], ['2026-05-06', 12, 'insiders', -1], ['2026-05-01', 12, 'filings', 0]]); assert.equal(new Set(l.map(e => e.id)).size, l.length);
  assert.equal(l[0].text, 'Test Member (ZZ01) bought $2K to $30K'); assert.equal(l[0].note, '2 trades, traded Apr 2 to Apr 10'); assert.equal(l[2].text, 'News from the company: results'); assert.equal(l[3].text, 'Doe Jane (Director) bought $4K at $20.00'); assert.equal(l[4].text, 'Big Fund LP reported 6.3%'); assert.equal(l[5].note, '424B2, 2 of them'); assert.equal(l[6].note, 'On a plan set earlier'); assert.deepEqual(byDay(l).map(([d, x]) => [d, x.length]), [['2026-05-08', 3], ['2026-05-07', 3], ['2026-05-06', 1], ['2026-05-01', 1]]);
});
test('following: trades that were years old when they were reported have a line of their own, with their years', () => {
  const T = (date, lo, side = 'Buy') => ({ ticker: 'GOX', side, date, lo, hi: lo * 2 }), of = trades => events(LIST, { all: ALL, house: { 78: { name: 'Test Member', district: 'ZZ01', filed: '2026-12-22', year: 2026, trades } } }).map(e => [e.text, e.note]);
  assert.deepEqual(of([T('2019-08-23', 50000), T('2026-07-31', 10000), T('2026-11-12', 1000)]).sort(), [['Test Member (ZZ01) bought $1K to $2K', 'traded Nov 12'], ['Test Member (ZZ01) bought $60K to $120K', '2 trades, traded Aug 23, 2019 to Jul 31, 2026, more than 90 days before the report']]);
  assert.deepEqual(events(LIST, { all: ALL, house: { 79: { name: 'Test Member', district: 'ZZ01', filed: '2027-01-08', year: 2027, trades: [T('2026-12-20', 1000)] } } }).map(e => e.note), ['traded Dec 20, 2026']);
});
test('following: a holder who fell under five percent is not called a new one', () => {
  const of = (pct, form) => events(LIST, { all: ALL, holders: [{ company: 'Applex Inc.', cik: 12, holder: 'BIG FUND LP', pct, shares: 1, form, u: '2/b.txt', f: '2026-05-07' }] })[0]; assert.match(of(4.4, '13G').note, /^Under 5% now/); assert.match(of(0, '13D/A').note, /^Under 5% now/); assert.equal(of(5, '13G').note, 'Says that it seeks no influence'); assert.equal(of(null, '13D').note, 'May seek influence');
});
test('following: new means filed since the last look, and never what was there when the company was added', () => {
  const l = events(LIST, SOURCES), mine = { list: LIST.map(x => ({ ...x, n: 1 })), seen: [] }; assert.deepEqual(unseen(mine.list, mine.seen, l), []);
  const half = looked(mine, l.filter(e => e.k === 12), new Set([12])); assert.deepEqual(half.list.map(x => x.n), [undefined, 1]); assert.equal(half.seen.length, 6); assert.deepEqual(unseen(half.list, half.seen, l), []);
  const done = looked(half, l, new Set([12, 14])); assert.deepEqual(done.list, LIST); assert.deepEqual(unseen(done.list, done.seen, l), []); const next = events(LIST, { ...SOURCES, insiders: [...SOURCES.insiders, row(14, 'POE ANN', 1, 10, 1, '1/z.txt', '2026-05-06')] }); assert.deepEqual(unseen(done.list, done.seen, next).map(e => e.text), ['Poe Ann (Director) bought $10 at $10.00']);
});
test('following: the last public close carries its day, or nothing', () => {
  const m = { days: ['2025-05-01', '2026-05-07'], v: { AXL: [30, 12.5, 1, 9, 14], BRQB: [30, 400, 0, 300, 410], ZED: [30, 5, 9, 4, 6] } }, days = ['2026-05-08', '2026-05-07', '2026-05-06', '2026-05-05']; assert.deepEqual(lastClose(m, 'AXL', days), { price: 12.5, day: '2026-05-06', lo: 9, hi: 14 }); assert.equal(lastClose(m, 'BRQ-B', days).day, '2026-05-07'); assert.equal(lastClose(m, 'ZED', days), null); assert.equal(lastClose(m, 'NONE', days), null); assert.equal(lastClose(m, 'AXL', ['2026-06-01']), null); assert.equal(lastClose(null, 'AXL', days), null);
});
// A made-up company: results in an 8-K, the report a few days later, four quarters a year.
const filed = rows => ({ filings: { recent: { form: rows.map(r => r[0]), filingDate: rows.map(r => r[1]), items: rows.map(r => r[2] || ''), reportDate: rows.map(r => r[3] || '') } } });
const YEAR = [['10-Q', '2026-11-03', '', '2026-09-30'], ['8-K', '2026-10-29', '2.02,9.01'], ['8-K', '2026-09-10', '5.02'], ['10-Q', '2026-08-04', '', '2026-06-30'], ['8-K', '2026-07-30', '2.02,9.01'], ['10-Q', '2026-05-05', '', '2026-03-31'], ['8-K', '2026-04-30', '2.02,9.01'], ['10-K', '2026-02-20', '', '2025-12-31'], ['8-K', '2026-01-29', '2.02,9.01'], ['8-K', '2026-01-08', '2.02'], ['10-Q', '2025-11-04', '', '2025-09-30'], ['8-K', '2025-10-30', '2.02,9.01']];
test('results: the day of each quarter is the last news about results before the report', () => assert.deepEqual(quarters(filed(YEAR)).list.map(q => [q.end, q.day, q.said]), [['2026-09-30', '2026-10-29', true], ['2026-06-30', '2026-07-30', true], ['2026-03-31', '2026-04-30', true], ['2025-12-31', '2026-01-29', true], ['2025-09-30', '2025-10-30', true]]));
test('results: next is the same quarter a year ago plus 52 weeks, on the same day of the week', () => { const r = nextResults(filed(YEAR), '2026-12-22'); assert.deepEqual(r, { day: '2027-01-28', was: '2026-01-29', said: true }); assert.equal(new Date(r.day).getUTCDay(), new Date(r.was).getUTCDay()); assert.equal(nextResults(filed(YEAR), '2027-02-20'), null, 'long past and nothing came'); });
test('results: once they are out the quarter after them is next, also before the report itself is filed', () => assert.equal(nextResults(filed([['8-K', '2027-01-28', '2.02,9.01'], ...YEAR]), '2027-01-30').day, '2027-04-29'));
test('results: a company that only files the report is told from its report, one without a year of quarters is not guessed', () => { const only = YEAR.filter(r => r[0] !== '8-K'); assert.deepEqual(nextResults(filed(only), '2026-12-22'), { day: '2027-02-19', was: '2026-02-20', said: false }); assert.equal(nextResults(filed(YEAR.slice(0, 5)), '2026-12-22'), null); assert.equal(nextResults({}, '2026-12-22'), null); assert.equal(nextResults(filed([['6-K', '2026-11-03']]), '2026-12-22'), null); });
test('the search boxes over the tables: all the words, the names that people use, and the states of members', () => {
  const sale = ['GOOGL', 'Alphabet Inc.', 'Sample Person'], trade = ['Ann Example', 'GOOG', 'Alphabet Inc. - Class C', 'TX12'], note = ['MSFT', 'Microsoft Corp', 'José Sample'];
  assert.ok(has('google', ...sale)); assert.ok(has('Google', ...trade)); assert.ok(has('alphabet', ...sale)); assert.ok(has('sample alphabet', ...sale)); assert.ok(!has('google', ...note)); assert.ok(has('jose', ...note)); assert.ok(has('', ...note)); assert.ok(has(' ', ...note)); assert.ok(has('texas', ...trade)); assert.ok(has('tx12', ...trade)); assert.ok(!has('ohio', ...trade)); assert.ok(!has('texas', ...sale)); assert.ok(!has('constructor', ...sale)); assert.ok(has('msft', 'MSFT', null, undefined));
});
test('a list of names can use another way to find a company', () => {
  const all = [['AAA', 1, 'Aaa Corp'], ['BBB', 2, 'Bbb Corp']]; assert.deepEqual(readList(all, 'aaa corp, something', (l, q) => (q === 'something' ? l[1] : l[0])).found.map(x => x.t), ['AAA', 'BBB']);
});
test('following: the price before a holiday of the SEC is from that holiday, when the exchange was open', () => {
  assert.equal(closedOn('2026-11-10', '2026-11-12'), '2026-11-11', 'Veterans Day'); assert.equal(closedOn('2026-10-09', '2026-10-13'), '2026-10-12', 'Columbus Day'); assert.equal(closedOn('2026-11-25', '2026-11-27'), '2026-11-25', 'Thanksgiving, both closed'); assert.equal(closedOn('2026-11-06', '2026-11-09'), '2026-11-06', 'a weekend'); assert.equal(closedOn('2026-11-10'), '2026-11-10');
  const days = ['2026-11-13', '2026-11-12', '2026-11-10', '2026-11-09'], m = { days: ['2025-11-13', '2026-11-13'], v: { AXL: [30, 5, 2, 4, 6], ZED: [30, 9, 1, 8, 10] } }; assert.equal(lastClose(m, 'AXL', days).day, '2026-11-11'); assert.equal(lastClose(m, 'ZED', days).day, '2026-11-12');
});
test('results: a quarter that was told on two days gives no day', () => {
  const R = { form: ['10-Q', '8-K', '8-K', '10-Q', '8-K'], filingDate: ['2026-07-23', '2026-07-22', '2026-07-14', '2026-04-23', '2026-04-22'], reportDate: ['2026-06-30', '', '', '2026-03-31', ''], items: ['', '2.02', '2.02,8.01', '', '2.02'], accessionNumber: ['a', 'b', 'c', 'd', 'e'], primaryDocument: [] }, { list } = quarters({ filings: { recent: R } });
  assert.deepEqual(list.map(q => [q.end, q.day, q.twice]), [['2026-06-30', '2026-07-22', true], ['2026-03-31', '2026-04-22', false]]);
});
test('first page: what is new about the companies somebody follows, also for one and for none', () => { assert.deepEqual([[38, 2], [1, 1], [0, 3]].map(([n, of]) => newsSays({ n, of })), ['38 new filings about your 2 companies.', '1 new filing about your company.', 'Nothing new about your 3 companies.']); });
