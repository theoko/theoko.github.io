import test from 'node:test'; import assert from 'node:assert/strict';
import { dayOf, daysOf, dayText, feedJson, feedXml, title } from '../stock-trends/daily.js'; import { counted, impossible, limits, transfers } from '../stock-trends/market.js'; import { purchases } from '../stock-trends/backtest.js';
const row = (t, o, b, s, p, u, more = {}) => ({ t, c: `${t} SAMPLE INC`, k: t, o, r: 'Director', b, d: '2026-01-05', s, p, v: s * p, a: 0, x: 0, u: `1/${u}.txt`, ...more }), part = (b, id) => b.parts.find(p => p.id === id);

test('shares that one filing sells and buys at one price are not a purchase', () => {
  const rows = [row('AAA', 'x', 1, 5000, 20, 'f1'), row('AAA', 'x', 0, 5000, 20.01, 'f1'), row('AAA', 'y', 1, 100, 20, 'f2'), row('AAA', 'y', 0, 5000, 20, 'f3'), row('BBB', 'z', 1, 700, 9, 'f4'), row('BBB', 'z', 0, 700, 12, 'f4')], t = transfers(rows);
  assert.deepEqual(t.moved.map(r => r.u), ['1/f1.txt']); assert.deepEqual(t.rows.map(r => r.u), ['1/f2.txt', '1/f3.txt', '1/f4.txt', '1/f4.txt']); const none = rows.slice(2); assert.equal(transfers(none).rows, none);
  const twice = transfers([row('AAA', 'x', 1, 50, 20, 'f'), row('AAA', 'x', 1, 50, 20, 'f'), row('AAA', 'x', 0, 50, 20, 'f')]); assert.equal(twice.moved.length, 1); assert.equal(twice.rows.length, 1);
});
test('the backtest leaves the same shares out', () => {
  const tr = (code, n, p, acc = '1', left = '') => ({ TRANS_DATE: '02-JAN-2026', SHRS_OWND_FOLWNG_TRANS: left, ACCESSION_NUMBER: acc, SECURITY_TITLE: 'Common Stock', TRANS_CODE: code, TRANS_SHARES: String(n), TRANS_PRICEPERSHARE: String(p), TRANS_ACQUIRED_DISP_CD: code === 'P' ? 'A' : 'D' }), sub = n => ({ ACCESSION_NUMBER: n, FILING_DATE: '05-JAN-2026', DOCUMENT_TYPE: '4', ISSUERNAME: 'Sample', ISSUERTRADINGSYMBOL: 'AAA' }), own = n => ({ ACCESSION_NUMBER: n, RPTOWNERCIK: n, RPTOWNER_RELATIONSHIP: 'Director', RPTOWNER_TITLE: '' });
  const go = trades => purchases({ submissions: [sub('1'), sub('2')], owners: [own('1'), own('2')], trades }).map(x => x.value); assert.deepEqual(go([tr('P', 10000, 20), tr('S', 10000, 20)]), []); assert.deepEqual(go([tr('S', 10000, 20), tr('P', 10000, 20), tr('P', 9000, 20)]), [180000]); assert.deepEqual(go([tr('P', 10000, 20), tr('S', 10000, 20, '2')]), [200000]); assert.deepEqual(go([tr('P', 10000, 20, '1', '70000'), tr('P', 10000, 20, '2', '70000')]), [200000]); assert.deepEqual(go([tr('P', 10000, 20, '1', '10000'), tr('P', 10000, 20, '2', '10000')]), [400000]);
});
test('a trade that two holders of the same shares report counts once, equal trades of two people count twice', () => {
  const both = (a, r, more = {}) => counted([row('AAA', 'x', 1, 500, 20, 'f1', { a, r, ...more }), row('AAA', 'y', 1, 500, 20, 'f2', { a, r })]).rows.length;
  assert.equal(both(9000, 'Director'), 1); assert.equal(both(9000, 'Director', { a: 8000 }), 2); assert.equal(both(500, 'Director'), 2, 'the first shares of two people'); assert.equal(both(0, 'Chief Financial Officer'), 2, 'the last shares of two people'); assert.equal(both(0, '10% owner'), 1); assert.equal(both(9000, 'Director', { d: '2026-01-04' }), 2);
  const one = counted([row('AAA', 'x', 1, 500, 20, 'f1', { a: 9000 }), row('AAA', 'x', 1, 500, 20, 'f1', { a: 9000 })]); assert.equal(one.rows.length, 2, 'one filing may list equal trades');
});
test('a price far above the market is not counted, and a dear share is', () => {
  const at = (p, t = 'AAA') => row(t, 'x', 1, 10, p, 'f'); assert.equal(impossible(at(99), { AAA: 10 }), false); assert.equal(impossible(at(101), { AAA: 10 }), true); assert.equal(impossible(at(9000)), false); assert.equal(impossible(at(1731429)), true); assert.equal(impossible(at(750000, 'BRK.A')), false); assert.equal(impossible(at(30000, '')), false, 'a private fund has no market price');
  const b = dayOf('2026-01-06', { insiders: [at(2000), at(9, 'BBB')], highs: { AAA: 12 } }); assert.equal(b.title, 'Insiders bought $90 in 1 company'); assert.equal(part(b, 'odd').lines[0].text, 'bought at $2,000 a share in the filing, while the highest price of the last year was $12.00');
});
test('two filings that agree on a new price show a reverse split, one filing alone a mistake', () => {
  const at = (t, p, u) => row(t, 'x', 1, 10, p, u), high = t => ({ AAA: 2, BBB: 2, CCC: 2 })[t]; assert.deepEqual(limits([at('AAA', 0.6, 'f0'), at('AAA', 22, 'f1'), at('AAA', 24, 'f2'), at('BBB', 195, 'f3'), at('BBB', 195, 'f3'), at('CCC', 30, 'f4'), at('CCC', 9000, 'f5'), at('DDD', 9e6, 'f6')], high), { BBB: 2, CCC: 2 });
});
test('a day in words: sums, several insiders within a week, late House trades, first reports only', () => {
  const b = dayOf('2026-01-06', { insiders: [row('AAA', 'x', 1, 1000, 20, 'f1'), row('BBB', 'z', 1, 10, 9, 'f2', { r: 'See Remarks' }), row('CCC', 'q', 0, 50000, 4, 'f3', { x: 1, r: 'Chief Executive Officer, Director' })], earlier: [row('AAA', 'y', 1, 1000, 30, 'e1'), row('DDD', 'y', 1, 1000, 30, 'e2'), row('DDD', 'w', 1, 1000, 30, 'e3')],
    holders: [{ company: 'ONE CORP', holder: 'SOME FUND LP', pct: 7.25, form: '13G', u: '1/a.txt' }, { company: 'TWO CORP', holder: 'OTHER FUND LP', pct: 9, form: '13D/A', u: '1/b.txt' }, { company: 'THREE CORP', holder: '', pct: 3, form: '13D', u: '1/c.txt' }], reports: [{ id: '7', name: 'Sample Member', district: 'XX01', filed: '2026-01-06', year: 2026, trades: [{ ticker: 'AAA', side: 'Buy', date: '2025-11-01' }, { ticker: 'BBB', side: 'Sale (partial)', date: '2025-12-30' }] }, { id: '8', name: 'Other Member', district: 'XX02', filed: '2026-01-06', year: 2026, trades: [] }], news: [{ from: 'SEC', title: 'A sample announcement', url: 'https://www.sec.gov/x', at: '2026-01-06T10:00Z' }] });
  assert.equal(b.title, 'Insiders bought $20.1K in 2 companies'); assert.equal(part(b, 'buys').lines[0].text, '$20K bought at $20.00 by a director'); assert.equal(part(b, 'buys').lines[1].text, '$90 bought at $9.00 by an insider'); assert.deepEqual(part(b, 'many').lines.map(l => [l.name, l.text]), [['AAA', '$50K bought at $25.00 on average by 2 insiders']]);
  assert.equal(part(b, 'sales').lines[0].text, '$200K sold at $4.00 by the Chief Executive Officer, on a plan set earlier'); assert.deepEqual(part(b, 'five').lines.map(l => [l.name, l.text]), [['One Corp', '7.3% held by Some Fund LP, 13G']]);
  assert.match(part(b, 'house').about, /^2 reports, some of them scans/); assert.equal(part(b, 'house').lines[0].text, '2 trades, bought AAA, sold BBB. The oldest trade was 66 days old, and the law allows 45'); assert.equal(part(b, 'moved'), undefined); assert.match(dayText(b), /^Tuesday, January 6\. Insiders bought/);
});
test('days come newest first, each with its own filings, and an empty day says so', () => {
  const l = daysOf({ insiders: { '2026-01-05': [row('AAA', 'x', 1, 10, 20, 'f1')], '2026-01-06': [row('AAA', 'y', 1, 10, 20, 'f2')], '2026-01-07': [] }, news: [{ from: 'SEC', title: 't', url: 'https://www.sec.gov/', at: '2026-01-05T10:00Z' }] });
  assert.deepEqual(l.map(b => [b.day, b.title, b.parts.map(p => p.id).join()]), [['2026-01-07', 'Nothing was filed', ''], ['2026-01-06', 'Insiders bought $200 in 1 company', 'buys,many'], ['2026-01-05', 'Insiders bought $200 in 1 company', 'buys,news']]);
});
test('the feeds escape what filers write and drop links that are not web addresses', () => {
  const days = daysOf({ insiders: { '2026-01-05': [row('', 'x', 1, 10, 20, 'f1', { c: 'Bad <script>alert(1)</script> & Co "Ltd"' })] }, news: [{ from: 'SEC', title: 'A ]]> <b>', url: 'javascript:alert(1)', at: '2026-01-05T10:00Z' }] }), x = feedXml(days, 'https://example.org'), j = JSON.parse(feedJson(days, 'https://example.org'));
  assert.doesNotMatch(x, /<script|<b>|\]\]>|javascript:/); assert.match(x, /<pubDate>Tue, 06 Jan 2026 03:00:00 GMT<\/pubDate>/); assert.match(x, /<link>https:\/\/example\.org\/stock-trends\/#brief=2026-01-05<\/link>/); assert.doesNotMatch(j.items[0].content_html, /<script|<b>|javascript:/); assert.equal(j.items[0].id, 'stock-trends-2026-01-05'); assert.equal(x, feedXml(days, 'https://example.org'));
});
test('names lose their capitals and the class of the share', () => { assert.equal(title('SAMPLE HOLDINGS INC - CLASS A COMMON STOCK'), 'Sample Holdings Inc'); assert.equal(title('5C Lending Partners Corp.'), '5C Lending Partners Corp.'); assert.equal(title(undefined), ''); });
test('a day whose full list is not out says so, and only complete days go to feed readers', async () => {
  const files = { insiders: { '2026-01-05': [row('AAA', 'x', 1, 10, 20, 'f1')], '2026-01-06': [row('AAA', 'y', 1, 10, 20, 'f2')], '2026-01-07': [] } }, l = daysOf({ ...files, open: ['2026-01-07', '2026-01-06'] });
  assert.deepEqual(l.map(b => [b.title, b.open]), [['Nothing was filed so far', 1], ['Insiders bought $200 in 1 company so far', 1], ['Insiders bought $200 in 1 company', undefined]]); assert.deepEqual(daysOf(files).filter(b => 'open' in b), []);
  const { readFileSync } = await import('node:fs'), collector = readFileSync(new URL('../scripts/stock-trends.mjs', import.meta.url), 'utf8'); assert.match(collector, /open: \[\.\.\.partial\]/); assert.match(collector, /whole = days\.filter\(b => !b\.open\)/); assert.doesNotMatch(collector, /feed(?:Xml|Json)\(days/);
});
