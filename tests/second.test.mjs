// The backtest of insiders, worked out a second time. A made-up market is known here in full: every price, every split and who bought what. The SEC's files are written from it with holes, new share numbers and
// purchases that must not count, and the page's own calculation has to find its way back. The second way is written from the description, one trade and one day after the other, and shares no code with the first.
import test from 'node:test'; import assert from 'node:assert/strict';
import { purchases, Prices, outcomes, pick, stats, curve, filled, HOLDS } from '../stock-trends/backtest.js';
const random = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const near = (a, b, what, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${what}: ${a} is not ${b}`), DAY = 864e5, iso = t => new Date(t).toISOString().slice(0, 10), SHORT = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'], sec = d => `${d.slice(8)}-${SHORT[+d.slice(5, 7) - 1]}-${d.slice(0, 4)}`;

function world(seed) {
  const rnd = random(seed), one = l => l[Math.floor(rnd() * l.length)], days = []; for (let t = Date.UTC(2024, 0, 2); days.length < 420; t += DAY) if (new Date(t).getUTCDay() % 6) days.push(iso(t));
  const names = ['ALFA', 'BETA', 'GAMA', 'DELT', 'EPSI', 'ZETA', 'ETAA', 'THET', 'IOTA', 'KAPA'], shares = names.map((t, n) => {
    // What one share bought on the first day is worth, day by day. A split changes the printed price and not this.
    const worth = []; let p = 20 + rnd() * 100; for (const _ of days) { p *= Math.exp((rnd() - 0.5) * 0.05); worth.push(p); } const kind = n < 3 ? 'split' : n < 6 ? 'reverse' : n === 6 ? 'gone' : 'plain', when = 120 + Math.floor(rnd() * 150), by = kind === 'split' ? one([2, 3, 4, 10]) : one([5, 8, 10, 20]);
    // A share that is split was dear, and one that is put together was cheap.
    const scale = kind === 'split' ? 200 / worth[when] : kind === 'reverse' ? 1.5 / worth[when] : 1; worth.forEach((v, i) => { worth[i] = v * scale; });
    const printed = i => (kind === 'gone' && i >= when ? null : kind === 'split' && i >= when ? worth[i] / by : kind === 'reverse' && i >= when ? worth[i] * by : worth[i]), id = i => (kind === 'reverse' && i >= when ? `${t}22`.padEnd(6, '0') + '201' : `${t}22`.padEnd(6, '0') + '103'), hole = days.map(() => rnd() < 0.08); for (const i of [when - 1, when, when + 1]) hole[i] = false; return { t, kind, when, worth, printed, id, hole };
  });
  const index = days.map(() => 0); let q = 400; days.forEach((_, i) => { index[i] = q *= Math.exp((rnd() - 0.49) * 0.02); });
  // The file of a day prints the close of the trading day before.
  let text = 'SETTLEMENT DATE|CUSIP|SYMBOL|QUANTITY (FAILS)|DESCRIPTION|PRICE\r\n'; days.forEach((d, k) => { if (!k) return; const at = k - 1, row = (id, t, p) => { text += `${d.replace(/-/g, '')}|${id}|${t}|100|${t} CORP|${p}\r\n`; }; row('SPYSPY103', 'SPY', index[at]); for (const s of shares) { const p = s.printed(at); if (p !== null && !s.hole[at]) row(s.id(at), s.t, p); } }); text = text.replace('\r\n', `\r\n${days[0].replace(/-/g, '')}|SPYSPY103|SPY|1|SPY CORP|400\r\n`);
  const submissions = [], owners = [], trades = [], truth = []; let no = 0;
  for (let k = 0; k < 260; k++) {
    const s = one(shares), i = 2 + Math.floor(rnd() * (days.length - 12)), price = s.printed(i); if (price === null) continue; const a = `f${no++}`, kind = one(['plain', 'plain', 'plain', 'plain', 'plain', 'award', 'holder', 'moved', 'private', 'amended', 'twice', 'option']), who = `o${Math.floor(rnd() * 5)}`, top = rnd() < 0.3, n = Math.round((3e4 + rnd() * 6e5) / price), d = days[i];
    const file = (a, id) => { submissions.push({ ACCESSION_NUMBER: a, FILING_DATE: sec(d), DOCUMENT_TYPE: kind === 'amended' ? '4/A' : '4', ISSUERNAME: `${s.t} Corp`, ISSUERTRADINGSYMBOL: one([s.t, `NYSE: ${s.t}`, s.t.toLowerCase()]) }); owners.push({ ACCESSION_NUMBER: a, RPTOWNERCIK: id, RPTOWNER_RELATIONSHIP: kind === 'holder' ? 'TenPercentOwner' : one(['Director', 'Officer', 'Director,Officer']), RPTOWNER_TITLE: top ? 'Chief Financial Officer' : 'General Counsel' }); };
    const trade = (a, code, more = {}) => trades.push({ ACCESSION_NUMBER: a, SECURITY_TITLE: kind === 'option' ? 'Series A Preferred' : 'Common Stock', TRANS_DATE: d, TRANS_CODE: code, TRANS_SHARES: String(n), TRANS_PRICEPERSHARE: String(price), TRANS_ACQUIRED_DISP_CD: code === 'S' ? 'D' : 'A', SHRS_OWND_FOLWNG_TRANS: String(n + 500 + no), way: kind === 'private' ? 'c' : one(['m', '']), ...more });
    file(a, who); trade(a, kind === 'award' ? 'A' : 'P'); if (kind === 'moved') trade(a, 'S'); if (kind === 'twice') { const b = `f${no++}`; file(b, who + 'x'); trades.push({ ...trades.at(-1), ACCESSION_NUMBER: b }); }
    if (kind === 'plain' || kind === 'twice') truth.push({ s, i, d, who, n, price, top });
  }
  return { days, shares, index, text, submissions, owners, trades, truth };
}
/** The purchases of one company on one day, from what is known of them, and what they brought. */
function again(w) {
  const out = []; for (const s of w.shares) for (const d of new Set(w.truth.filter(x => x.s === s).map(x => x.d))) {
    const today = w.truth.filter(x => x.s === s && x.d === d), value = today.reduce((a, x) => a + x.n * x.price, 0); if (value < 1e5) continue; const month = w.truth.filter(x => x.s === s && x.d <= d && Date.parse(x.d) >= Date.parse(d) - 30 * DAY);
    let i = w.days.findIndex(x => x > d); const last = w.days.length - 2, first = i; while (i <= last && i < first + 10 && (s.printed(i) === null || s.hole[i])) i++; if (first > last || i > last || i >= first + 10 || s.printed(i) < 1) continue;
    // Where the last day has no price, the last one before it counts.
    const r = HOLDS.map(h => { let j = i + h; if (j > last) return null; while (j > i && (s.printed(j) === null || s.hole[j])) j--; return j === i ? null : s.worth[j] / s.worth[i] - 1; }); out.push({ t: s.t, s, d, i, value, buyers: new Set(month.map(x => x.who)).size, top: today.some(x => x.top), r });
  }
  return out.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : b.value - a.value));
}
const prices = w => { const p = new Prices(new Set([...w.shares.map(s => s.t), 'SPY'])); p.add(w.text); return p.done(); }, SEEDS = Array.from({ length: 25 }, (_, i) => 1000 + i);

test('the same purchases, buyers and returns come out of the files, through holes, splits and new share numbers', () => {
  let seen = 0; const across = { split: 0, reverse: 0, gone: 0 }; for (const seed of SEEDS) {
    const w = world(seed), p = prices(w), found = outcomes(purchases(w), p).list, mine = again(w), key = e => `${e.t} ${e.d}`; assert.deepEqual(found.map(key).sort(), mine.map(key).sort(), `seed ${seed}`); const by = new Map(mine.map(e => [key(e), e]));
    for (const e of found) { const m = by.get(key(e)), at = `seed ${seed}, ${key(e)}`; assert.deepEqual([e.i, e.buyers, e.top], [m.i, m.buyers, m.top], at); near(e.value, m.value, at, 0.51); e.r.forEach((r, h) => { if (r === null || m.r[h] === null) assert.equal(r, m.r[h], at); else near(r, m.r[h], `${at}, ${HOLDS[h]} days`); }); seen++; if (m.s.kind in across && m.i < m.s.when && m.i + 63 >= m.s.when) across[m.s.kind]++; }
  }
  assert.ok(seen > 1500 && Math.min(...Object.values(across)) > 20, `${seen} purchases, ${JSON.stringify(across)}`);
});
test('the averages against the index, trade after trade', () => {
  for (const seed of SEEDS) for (const [hold, days] of HOLDS.entries()) {
    const w = world(seed), p = prices(w), s = stats(outcomes(purchases(w), p).list, hold, filled(p.index('SPY')), { cost: 0.004 }), l = again(w).filter(e => e.r[hold] !== null); assert.equal(s?.n ?? 0, l.length); if (!s) continue; let own = 0, market = 0, won = 0; for (const e of l) { const r = e.r[hold] - 0.004, x = w.index[e.i + days] / w.index[e.i] - 1; own += r; market += x; if (r > x) won++; }
    near(s.mean, own / l.length, `seed ${seed}`); near(s.market, market / l.length, `seed ${seed}`); near(s.over, (own - market) / l.length, `seed ${seed}`); near(s.won, won / l.length, `seed ${seed}`);
  }
});
test('a company that was just picked is not picked again for thirty days', () => {
  for (const seed of SEEDS) { const l = outcomes(purchases(world(seed)), prices(world(seed))).list, mine = []; for (const e of l) { const before = mine.filter(x => x.t === e.t).at(-1); if (e.value >= 2e5 && e.buyers >= 2 && (!before || Date.parse(e.d) - Date.parse(before.d) >= 30 * DAY)) mine.push(e); } assert.deepEqual(pick(l, { min: 2e5, buyers: 2 }), mine); }
});
test('the account that buys every pick, one position and one day at a time', () => {
  for (const seed of SEEDS.slice(0, 10)) {
    const w = world(seed), p = prices(w), l = pick(outcomes(purchases(w), p).list), c = curve(l, { hold: 21, cost: 0.01, least: 3 }), last = p.days.length - 1, rows = pick(again(w)); if (!c) continue;
    // Each day the money stands in the open positions as they are worth, and moves by what they all made together.
    let value = 1; const mine = [1], open = d => rows.filter(e => d > e.i && d <= Math.min(last, e.i + 21)), price = (e, d) => { while (d > e.i && (e.s.printed(d) === null || e.s.hole[d])) d--; return e.s.worth[d] / e.s.worth[e.i]; };
    for (let d = c.from + 1; d <= last; d++) { const o = open(d); if (o.length >= 3) { const before = o.reduce((a, e) => a + price(e, d - 1), 0), now = o.reduce((a, e) => a + price(e, d), 0), fee = o.reduce((a, e) => a + (d === e.i + 1 ? 0.005 : 0) + (d === e.i + 21 ? 0.005 * price(e, d) : 0), 0); value *= (now - fee) / before; } mine.push(value); }
    assert.equal(c.value.length, mine.length); mine.forEach((v, k) => near(c.value[k], v, `seed ${seed}, day ${k}`));
  }
});
