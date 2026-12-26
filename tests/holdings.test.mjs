import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { before, account, amount, brief, cleaned, matcher, meaning, stands, usually } from '../stock-trends/holdings.js';
import { readPositions } from '../stock-trends/broker.js';

const ALL = [['AAPL', 1, 'Apple Inc.'], ['AMZN', 2, 'AMAZON COM INC'], ['APC', 3, 'Another Petroleum Co'], ['BRK-A', 4, 'BERKSHIRE HATHAWAY INC'], ['BRK-B', 4, 'BERKSHIRE HATHAWAY INC'], ['ACN', 5, 'Accenture plc'], ['IGLN', 6, 'Iguana Lines Inc'], ['KO', 7, 'COCA COLA CO']], today = '2026-12-21';
const share = (t, q, v, more = {}) => ({ t, id: '', n: '', cur: 'USD', q, p: v == null ? null : v / q, v, cost: null, ...more }), opt = (t, put, K, q, exp = '2027-01-15', more = {}) => ({ t, exp, put, K, mult: 100, cur: 'USD', q, p: 1, v: 100 * q, cost: null, ...more });
const file = (shares, options = [], more = {}) => ({ broker: '', day: today, base: '', rates: {}, shares, options, cash: {}, other: [], ...more }), run = f => account(f, { all: ALL, today });

test('a line finds its company, and the same letters on another market do not', () => {
  const find = matcher(ALL), t = r => find({ t: '', id: '', n: '', cur: 'USD', ...r })?.[0];
  assert.equal(t({ t: 'AAPL' }), 'AAPL'); assert.equal(t({ t: 'BRKB' }), 'BRK-B'); assert.equal(t({ t: 'BRK-B' }), 'BRK-B'); assert.equal(t({ t: 'APC', cur: 'EUR', id: 'US0378331005', n: 'APPLE INC' }), 'AAPL'); assert.equal(t({ t: 'APC', cur: 'EUR' }), undefined);
  assert.equal(t({ id: 'US0231351067', n: 'AMAZON.COM INC. - COMMON STOCK' }), 'AMZN'); assert.equal(t({ t: 'IGLN', id: 'IE00B4ND3602', n: 'ISHARES PHYSICAL GOLD ETC' }), undefined); assert.equal(t({ t: 'ACN', id: 'IE00B4BNMY34', n: 'ACCENTURE PLC-CL A' }), 'ACN'); assert.equal(t({ n: 'Coca-Cola Co' }), 'KO'); assert.equal(t({ n: '' }), undefined);
});
test('shares of the whole, the gain and how widely it is spread', () => {
  const a = run(file([share('AAPL', 10, 6000, { cost: 4000 }), share('KO', 10, 2000, { cost: 3000 })], [], { cash: { USD: 2000 } })); assert.equal(a.total, 10000); assert.deepEqual(a.shares.map(x => [x.t, x.k, x.part]), [['AAPL', 1, 0.6], ['KO', 7, 0.2]]); assert.deepEqual(a.gain, { v: 1000, part: 1000 / 7000, n: 2, of: 2 }); assert.equal(a.cash, 2000); assert.equal(+a.alike.toFixed(3), 1.6); assert.equal(a.out, 0);
});
test('a fund has a page here without a number at the SEC, and a share that nobody knows has none', () => {
  const a = account(file([share('VOO', 4, 2440), share('AAPL', 1, 200), share('XYZQQ', 1, 100)]), { all: [...ALL, ['VOO', null, 'Vanguard S&P 500']], today }); assert.deepEqual(a.shares.map(x => [x.t, x.k, x.page, x.c]), [['VOO', 0, true, 'Vanguard S&P 500'], ['AAPL', 1, true, 'Apple Inc.'], ['XYZQQ', 0, false, '']]);
});
test('several currencies: with the rates of the file, and without them', () => {
  const s = [share('AAPL', 1, 100), share('KO', 1, 100), share('XYZ', 1, 100, { cur: 'EUR' })], a = run(file(s, [], { base: 'EUR', rates: { USD: 0.5 } })), b = run(file(s)); assert.equal(a.main, 'EUR'); assert.equal(a.total, 200); assert.equal(a.out, 0); assert.equal(b.main, 'USD'); assert.equal(b.total, 200); assert.equal(b.out, 1); assert.equal(b.shares.find(x => x.t === 'XYZ').part, null);
});
test('a file without prices takes the last close of the SEC and names its day', () => {
  const moves = { days: ['2025-11-17', '2026-11-27'], v: { AAPL: [26, 50, 1, 40, 60] } }, a = account(file([share('AAPL', 3, null), share('ZZZ', 3, null)]), { all: ALL, moves, trading: ['2026-11-26', '2026-11-27'], today }); assert.deepEqual([a.shares[0].v, a.shares[0].old, a.total, a.out, a.old], [150, '2026-11-26', 150, 1, '2026-11-26']); assert.equal(a.gain, null);
});
test('sold puts and calls: what they need, what covers them, what limits them', () => {
  const a = run(file([share('AAPL', 150, 30000), share('KO', 100, 7000)], [opt('AAPL', true, 210, -1), opt('AAPL', false, 220, -2), opt('KO', true, 60, -1), opt('KO', true, 50, 1), opt('KO', false, 80, 1, '2026-12-18')])), by = (t, K) => a.options.find(o => o.t === t && o.K === K);
  assert.deepEqual([by('AAPL', 210).inside, by('AAPL', 210).needs, by('AAPL', 210).worst], [true, 21000, null]); assert.equal(by('AAPL', 220).covered, 1); assert.deepEqual([by('KO', 60).inside, by('KO', 60).worst], [false, 1000]); assert.equal(by('KO', 80).days, -3); assert.equal(by('AAPL', 210).days, 25);
  assert.match(meaning(by('AAPL', 210)), /under \$210 at the end, you buy 100 shares for \$21,000/); assert.match(meaning(by('AAPL', 220)), /For 1 contract you hold no shares, so the loss has no limit/); assert.match(meaning(by('KO', 60)), /limits the loss to \$1,000/); assert.match(meaning(by('KO', 50)), /right to sell 100 shares at \$50\. It ends worthless if the price is over \$50/); assert.match(meaning(by('KO', 80)), /has ended/);
});
test('two sold calls do not count the same shares twice', () => { const a = run(file([share('KO', 100, 7000)], [opt('KO', false, 80, -1, '2027-01-15'), opt('KO', false, 85, -1, '2027-02-19')])); assert.deepEqual(a.options.map(o => o.covered), [1, 0]); assert.match(meaning(a.options[0]), /You hold them/); assert.match(meaning(a.options[1]), /You hold no shares for it, so the loss has no limit/); });
const sold = (shares, options) => run(file(shares, options)).options.filter(o => o.q < 0);
test('a spread is not a loss without a limit: an own option that pays at least as much covers the sold one', () => {
  const [bull] = sold([], [opt('KO', false, 70, 1), opt('KO', false, 80, -1)]); assert.deepEqual([bull.held, bull.free, bull.worst], [[[70, 1]], 0, 0]); assert.match(meaning(bull), /you sell 100 shares at \$80\. The call that you hold at \$70 covers it\.$/);
  const [bear] = sold([], [opt('KO', true, 60, 1), opt('KO', true, 55, -1)]); assert.deepEqual([bear.needs, bear.cash], [5500, 0]); assert.match(meaning(bear), /The put that you hold at \$60 covers it\.$/);
  const [wings] = sold([], [opt('KO', false, 70, 1), opt('KO', false, 75, -2), opt('KO', false, 80, 1)]); assert.deepEqual([wings.held, wings.capped, wings.free, wings.worst], [[[70, 1]], [[80, 1]], 0, 500]); assert.match(meaning(wings), /at \$70 covers 1 contract\. The call that you hold at \$80 limits the loss on the rest to \$500, less/);
  for (const l of [[opt('KO', false, 70, 1), opt('KO', false, 80, -1)], [opt('KO', true, 60, 1), opt('KO', true, 55, -1)]]) assert.deepEqual(stands(run(file([], l, { cash: { USD: 10 } })), { today }), [], 'and nothing is pressing');
});
test('one own option stands behind one sold one, not behind two', () => {
  const a = run(file([], [opt('KO', true, 60, -1), opt('KO', true, 55, -1), opt('KO', true, 50, 1)], { cash: { USD: 6000 } })), l = a.options.filter(o => o.q < 0); assert.deepEqual(l.map(o => o.free).sort(), [0, 1]); assert.equal(l.reduce((s, o) => s + o.cash, 0), 6500); assert.match(stands(a, { today })[0].text, /you need \$6,500\. The file shows \$6,000/);
  const [ratio] = sold([], [opt('KO', false, 80, -3), opt('KO', false, 90, 1)]); assert.equal(ratio.free, 2); assert.equal(ratio.worst, null); assert.match(meaning(ratio), /limits the loss on 1 contract\. For 2 contracts you hold no shares, so the loss has no limit\.$/); assert.match(stands(run(file([], [opt('KO', false, 80, -3), opt('KO', false, 90, 1)])), { today })[0].text, /You sold 2 calls at \$80 without the shares/);
  assert.deepEqual(sold([], [opt('KO', true, 40, 1), opt('KO', true, 60, -1), opt('KO', true, 50, 1)])[0].capped, [[50, 1]], 'the nearest one limits it');
  assert.match(meaning(sold([], [opt('KO', true, 60, -2), opt('KO', true, 50, 1)])[0]), /limits the loss on 1 contract\. Nothing covers 1 contract\.$/);
});
test('what ends earlier stands behind nothing later, and shares free an option for another', () => {
  assert.equal(sold([], [opt('KO', false, 80, -1, '2027-02-19'), opt('KO', false, 70, 1, '2027-01-15')])[0].free, 1); assert.equal(sold([], [opt('KO', false, 80, -1, '2027-01-15'), opt('KO', false, 70, 1, '2027-02-19')])[0].free, 0); assert.equal(sold([], [opt('AAPL', false, 80, -1), opt('KO', false, 70, 1)])[0].free, 1);
  const [c] = sold([share('KO', 100, 7000)], [opt('KO', false, 80, -1), opt('KO', false, 90, 1)]); assert.deepEqual([c.covered, c.capped, c.worst], [1, [], 0], 'who has the shares does not lose up to the next strike'); assert.equal(sold([share('KO', 60, 4200), share('KO', 40, 2800, { cur: 'USD' })], [opt('KO', false, 80, -1)])[0].covered, 1);
});
test('sold options worked out a second time: every way to match them, and the whole account at every price', () => {
  const random = s => () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, ends = ['2027-01-15', '2027-02-19', '2027-03-19'];
  /** The most sold contracts that can have something behind them, by trying everything. */
  const most = (short, long, k = 0, used = 0) => (k === short.length ? 0 : Math.max(most(short, long, k + 1, used), ...long.map((l, i) => (used >> i & 1 || l && l < short[k] ? 0 : 1 + most(short, long, k + 1, used | 1 << i)))));
  for (let seed = 1; seed <= 400; seed++) {
    const r = random(seed), one = seed % 2 === 0, all = Array.from({ length: 2 + Math.floor(r() * 5) }, () => opt('KO', r() < 0.5, 50 + 5 * Math.floor(r() * 10), Math.round(r() * 4) - 2 || -1, one ? ends[0] : ends[Math.floor(r() * 3)])), n = Math.floor(r() * 4) * 75, l = sold(n ? [share('KO', n, n * 70)] : [], all), say = `account ${seed}`;
    for (const kind of [true, false]) { const each = f => all.filter(o => o.put === kind && f(o)).flatMap(o => Array(Math.abs(o.q)).fill(o.exp)), short = each(o => o.q < 0), long = [...each(o => o.q > 0), ...Array(kind ? 0 : Math.floor(n / 100)).fill('')]; if (short.length > 6 || long.length > 6) continue; assert.equal(l.filter(o => o.put === kind).reduce((s, o) => s + o.free, 0), short.length - most(short, long), say); }
    for (const o of l) assert.equal(o.free + o.covered + [...o.held, ...o.capped].reduce((s, x) => s + x[1], 0), -o.q, say); if (!one) continue;
    const pays = (o, S) => o.q * 100 * Math.max(0, o.put ? o.K - S : S - o.K), loss = (kind, S) => -all.filter(o => o.put === kind).reduce((s, o) => s + pays(o, S), 0), prices = Array.from({ length: 60 }, (_, i) => i * 5);
    assert.ok(Math.max(...prices.map(S => loss(true, S))) <= l.filter(o => o.put).reduce((s, o) => s + o.cash, 0) + 1e-9, `${say}: the puts never cost more than it says`);
    const calls = l.filter(o => !o.put), rises = all.filter(o => !o.put).reduce((s, o) => s + o.q * 100, 0) + n; assert.equal(calls.some(o => o.free), calls.length > 0 && rises < 0, `${say}: without a limit only when it is so`); if (!n && !calls.some(o => o.free)) assert.ok(Math.max(0, ...prices.map(S => loss(false, S))) <= calls.reduce((s, o) => s + o.worst, 0) + 1e-9, `${say}: the calls never cost more than it says`);
  }
});
test('a strike is compared with the price of the share in the file, and without a price nothing is claimed', () => { const a = run(file([], [opt('AAPL', true, 100, -1)])); assert.deepEqual([a.options[0].S, a.options[0].inside, a.options[0].away], [null, null, null]); assert.equal(stands(a, { today }).length, 0); });
test('what deserves a look, the pressing things first', () => {
  const a = run(file([share('AAPL', 10, 3000), share('KO', 10, 1000)], [opt('AAPL', true, 310, -1, '2026-12-24'), opt('KO', false, 200, -1)], { cash: { USD: 500 } }));
  const found = [{ k: 7, f: '2026-12-10', kind: 'insiders', up: 1, text: 'A Person bought $1M at $70.00', note: '', url: 'u' }, { k: 7, f: '2026-12-11', kind: 'insiders', up: -1, text: 'B sold', note: '', url: 'u' }, { k: 1, f: '2026-12-12', kind: 'filings', up: 0, text: 'News from the company: a write-down', note: '8-K', url: 'u' }, { k: 9, f: '2026-12-12', kind: 'insiders', up: 1, text: 'of another company', url: 'u' }];
  const l = stands(a, { found, next: { 1: { day: '2026-12-30' }, 7: { day: '2027-02-20' } }, day: '2026-12-01', today }).map(x => `${x.t}: ${x.text}`);
  assert.match(l[0], /20 days old/); assert.ok(l.some(x => /^KO: You sold 1 call at \$200 without the shares/.test(x))); assert.ok(l.some(x => /^AAPL: The price is under the strike of the put at \$310 that you sold, with 3 days left/.test(x))); assert.ok(l.some(x => /you need \$31,000\. The file shows \$500 in cash/.test(x)));
  assert.ok(stands(a, { found: [{ ...found[0], note: 'In an offering' }], today }).some(x => x.text === 'A Person bought $1M at $70.00, in an offering, filed December 10.'), 'it says when they did not buy on the market');
  assert.ok(l.some(x => /^AAPL: It is \d+% of the account/.test(x))); assert.ok(l.some(x => /write-down, December 12/.test(x))); assert.ok(l.some(x => /^KO: A Person bought/.test(x))); assert.ok(l.some(x => /around December 30, by an estimate/.test(x))); assert.ok(!l.some(x => /another company|B sold/.test(x))); assert.equal(l.length, 8);
});
test('results: the usual move in words and money, and which options end after them', () => {
  const past = [{ move: 0.12 }, { move: -0.081 }, { under: 0.042 }, { move: -0.15 }]; assert.deepEqual(usually(past, { v: 3000, cur: 'USD' }, 'EUR'), { size: 0.081, atMost: false, text: '8.1%', money: '$243' });
  assert.deepEqual(usually([{ under: 0.04 }, { under: 0.05 }, { move: 0.2 }], { v: null }, 'USD'), { size: 0.05, atMost: true, text: 'at most 5.0%', money: '' }); assert.equal(usually([{ move: 0.1 }], { v: 1 }, 'USD'), null); assert.equal(usually(undefined, { v: 1 }, 'USD'), null);
  const o = { put: true, K: 90, S: 100, days: 24, inside: false }, next = { day: '2027-01-14' }; assert.deepEqual(before(o, next, past, '2026-12-21'), { inside: true, day: '2027-01-14', far: 1, of: 4 }); assert.deepEqual(before({ ...o, put: false, K: 110 }, next, past, '2026-12-21'), { inside: true, day: '2027-01-14', far: 1, of: 4 });
  assert.equal(before({ ...o, days: 23 }, next, past, '2026-12-21').inside, false); assert.equal(before(o, { day: '2026-12-01' }, past, '2026-12-21').inside, true, 'overdue results can come any day'); assert.equal(before({ ...o, S: null }, next, past, '2026-12-21').far, 0, 'without a price nothing is claimed'); assert.equal(before(o, undefined, past, '2026-12-21'), null); assert.equal(before({ ...o, days: -1 }, next, past, '2026-12-21'), null);
});
test('what deserves a look: a sold option that ends after the results, also without a share of the company', () => {
  const a = run(file([share('KO', 100, 7000)], [opt('AAPL', true, 270, -1), opt('AAPL', true, 200, -1), opt('AAPL', true, 280, 1)])); a.options.forEach(o => { o.S = 300; o.inside = false; }); const past = { 1: [{ move: -0.12 }, { move: 0.09 }, { move: -0.2 }] };
  const l = stands(a, { next: { 1: { day: '2027-01-05' } }, past, today }).map(x => `${x.t}: ${x.text}`); assert.deepEqual(l.filter(x => /strike/.test(x)), ['AAPL: Results are expected around January 5, before the put at $270 that you sold ends. Of the moves known from earlier results, two of three went further down than from here to the strike.']);
  assert.ok(!stands(a, { next: { 1: { day: '2027-03-05' } }, past, today }).some(x => /strike/.test(x.text))); const ko = stands(a, { next: { 7: { day: '2026-12-30' } }, past: { 7: [{ move: 0.05, day: '2026-10-20' }, { move: -0.03, day: '2026-07-21' }] }, today }).find(x => x.t === 'KO' && /Results/.test(x.text)); assert.equal(ko.text, 'Results are expected around December 30, by an estimate. When results came before, the share moved +5.0% in October and −3.0% in July. The usual move is 3.0%, here $210.');
});
test('what is kept survives the way through the browser, and strange things do not', () => {
  const r = readPositions('Symbol,Quantity,Price,Cost Basis\nAAPL,2,10,15\nAAPL 01/15/2027 150.00 P,-1,3,\n'), k = cleaned(JSON.parse(JSON.stringify({ ...r, account: 'U123', shares: [...r.shares, { t: 'X', q: 'many' }, null] }))); assert.deepEqual(k.shares.map(x => [x.t, x.q, x.v, x.cost]), [['AAPL', 2, 20, 15]]); assert.equal(k.options[0].K, 150); assert.ok(!JSON.stringify(k).includes('U123'));
  for (const x of [null, {}, [], { shares: [], options: [] }, { shares: 'a', options: [] }]) assert.equal(cleaned(x), null);
});
test('the file that the page writes can be opened again, with the cost, also one of an older version', () => {
  const page = fs.readFileSync(new URL('../stock-trends/holdings-page.js', import.meta.url), 'utf8'), heads = page.match(/toCsv\(\[\[('ticker'[^\]]+)\]/)[1].replace(/'/g, '').split(', '); assert.equal(heads.length, 8);
  for (const cost of [heads[6], 'cost']) { const r = readPositions(`${heads.with(6, cost).join(',')}\nAAPL,Apple Inc.,10,USD,300,3000,1500,0.75\nKO,Coca-Cola Co,20,USD,50,1000,,0.25\n`); assert.equal(r.error, undefined); assert.deepEqual(r.shares.map(x => [x.t, x.q, x.p, x.v, x.cost ?? null, x.cur]), [['AAPL', 10, 300, 3000, 1500, 'USD'], ['KO', 20, 50, 1000, null, 'USD']], cost); }
});
test('money in other currencies', () => { assert.equal(amount(-1234.5, 'EUR', 2), '−€1,234.50'); assert.equal(brief(21000), '$21K'); assert.equal(amount(5, ''), '$5'); });
test('a position that a note names is in the total and is not counted again as a bond', () => {
  const a = run(file([{ t: 'AAPL', id: '', n: '', cur: 'USD', q: 10, p: 100, v: 1000, cost: null }], [], { other: [{ n: 'MSFT', v: 500, cur: 'USD', named: true }, { n: 'A bond', v: 300, cur: 'USD' }] })); assert.deepEqual([a.total, a.other], [1800, 1]);
});
