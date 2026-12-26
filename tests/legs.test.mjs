import test from 'node:test';
import assert from 'node:assert/strict';
import { FEE, KINDS, below, curve, fees, first, ladder, made, offers, priced, volAt } from '../0dte/legs.js';
import { deal, headline, span, words, moral, where } from '../0dte/legs-page.js';
import { analyse, price } from '../stock-trends/options.js';

const NOW = Date.UTC(2026, 0, 5, 20), END = Date.UTC(2026, 0, 6, 8), F = 1000, T = (END - NOW) / 31536e6, NO = { share: 0, cap: 0 };
/** A made-up market: strikes every 5, one volatility for all or a skew, and a bid and an ask around the fair price. */
const market = ({ iv = () => 0.5, half = 0, F: f = F } = {}) => { const rows = []; for (let K = 900; K <= 1100; K += 5) for (const type of ['put', 'call']) { const mark = price({ type, S: f, K, T, iv: iv(K) }); rows.push({ expiry: END, K, type, iv: iv(K), F: f, mark, bid: Math.max(0, mark - half) || null, ask: mark + half }); } return rows; };
const kind = id => KINDS.find(k => k.id === id), near = (a, b, d = 1e-6) => assert.ok(a === b || Math.abs(a - b) <= d, `${a} is not ${b}`);

test('a sold put spread: the credit is the most it can make, and the width less the credit the most it can lose', () => {
  const L = ladder(market(), END, NOW), p = priced(L, [['put', -1, 990], ['put', 1, 980]], NO), credit = price({ type: 'put', S: F, K: 990, T, iv: 0.5 }) - price({ type: 'put', S: F, K: 980, T, iv: 0.5 });
  near(p.net, credit); near(p.max, credit); near(p.min, credit - 10); near(p.breakevens[0], 990 - credit, 1e-3); near(p.gap, 0); near(p.at(970), credit - 10); near(p.at(1050), credit);
});
test('one volatility for all strikes: the chance is the one of the formula', () => {
  const L = ladder(market(), END, NOW); for (const k of KINDS) for (const r of offers(L, k, 2, { fee: NO }).rows) { const a = analyse(r.legs, { S: F, T, iv: 0.5, size: 1 }); near(r.chance, a.pop, 0.006); near(r.max, a.max, 1e-9); near(r.min, a.min, 1e-9); near(a.ev, 0, 0.002); }
  near(below(L, F), 0.5, 0.01); assert.equal(below(L, 0), 0); assert.equal(below(L, Infinity), 1);
});
test('a skew: puts that cost more say that a fall is likelier', () => {
  const flat = ladder(market(), END, NOW), skew = ladder(market({ iv: K => 0.5 + (F - K) * 0.002 }), END, NOW); near(volAt(skew, 902.5), 0.695); assert.ok(below(skew, 960) > below(flat, 960)); let last = 0; for (let x = 905; x < 1095; x += 5) { const b = below(skew, x); assert.ok(b >= last - 1e-9, String(x)); last = b; }
});
test('sold legs get the bid, bought legs pay the ask, and the distance is a cost', () => {
  const p = priced(ladder(market({ half: 0.2 }), END, NOW), [['put', -1, 990], ['put', 1, 980]], NO), q = priced(ladder(market(), END, NOW), [['put', -1, 990], ['put', 1, 980]], NO); near(p.net, q.net - 0.4); near(p.gap, 0.4); near(p.cost, 0.4);
});
test('fees: a share of the price, never more than an eighth of the option, and one direction of a mixed order is free', () => {
  assert.deepEqual([FEE.share, FEE.cap], [0.0003, 0.125]); const leg = (side, premium) => ({ side, premium }); near(fees([leg(1, 100)], 1000), 0.3); near(fees([leg(1, 1)], 1000), 0.125); near(fees([leg(1, 100), leg(1, 1)], 1000), 0.425); near(fees([leg(-1, 100), leg(1, 1)], 1000), 0.3);
  const L = ladder(market(), END, NOW), a = priced(L, [['put', -1, 990], ['put', 1, 980]], NO), b = priced(L, [['put', -1, 990], ['put', 1, 980]]); near(b.max, a.max - b.fee); near(b.min, a.min - b.fee); assert.ok(b.breakevens[0] > a.breakevens[0]); assert.ok(b.chance < a.chance);
});
test('offers: from the price outwards, without what has no quote and without what cannot win', () => {
  const rows = market({ half: 0.02 }), L = ladder(rows, END, NOW), o = offers(L, kind('put-credit'), 1); assert.equal(o.rows[0].legs[0].K, 1000); assert.deepEqual(o.rows.map(r => r.legs[0].K), [...o.rows.map(r => r.legs[0].K)].sort((a, b) => b - a)); for (let i = 1; i < o.rows.length; i++) assert.ok(o.rows[i].chance >= o.rows[i - 1].chance - 1e-9); assert.ok(o.dropped + o.eaten > 0);
  const c = offers(L, kind('condor'), 2).rows[0]; assert.deepEqual(c.legs.map(l => [l.type, l.side, l.K]), [['put', -1, 995], ['put', 1, 985], ['call', -1, 1005], ['call', 1, 1015]]); assert.equal(c.breakevens.length, 2); assert.equal(c.away.length, 2);
  assert.equal(offers(ladder(rows.map(r => ({ ...r, bid: null })), END, NOW), kind('put-credit'), 1).rows.length, 0); assert.equal(ladder(rows, END + 1, NOW), null);
});
test('bought options: the loss is what was paid, and a call has no top', () => {
  const L = ladder(market(), END, NOW), c = offers(L, kind('call'), 1, { fee: NO }).rows.find(r => r.legs[0].K === 1000), s = offers(L, kind('straddle'), 1, { fee: NO }).rows.find(r => r.legs[0].K === 1000); assert.equal(c.max, Infinity); near(c.min, c.net); assert.ok(c.net < 0); assert.equal(s.breakevens.length, 2); near(s.min, s.net); assert.ok(s.chance > 0.3 && s.chance < 0.5);
});
test('the row that opens first, and the curve that is drawn', () => {
  const L = ladder(market(), END, NOW), k = kind('put-credit'), l = offers(L, k, 1).rows, f = first(l, k); assert.ok(l.every(r => Math.abs(r.chance - 0.8) >= Math.abs(f.chance - 0.8) - 1e-9)); assert.equal(first([], k), null); assert.equal(first(offers(L, kind('call'), 1).rows, kind('call')).legs[0].K, 1000);
  const c = curve(L, f); assert.ok(c.some(p => p.x === f.legs[0].K)); assert.ok(c[0].x < F && c.at(-1).x > F); assert.equal(Math.max(...c.map(p => p.v)).toFixed(6), f.max.toFixed(6));
});
test('own numbers: the formula makes the quotes, and the fee is a flat one', () => {
  const rows = made({ F: 6000, vol: 0.15, hours: 0.5, step: 5, half: 0.05 }, NOW), L = ladder(rows, rows[0].expiry, NOW); near(L.sigma, 0.15 * Math.sqrt(0.5 / 1638), 1e-9); assert.ok(L.strikes.includes(6000) && L.strikes.every(k => k % 5 === 0)); near(volAt(L, 5993), 0.15);
  const f = { flat: 0.01 }, p = priced(L, [['put', -1, 5995], ['put', 1, 5985]], f); near(p.fee, 0.02); near(p.gap, 0.1, 1e-9); near(p.max - p.min, 10, 1e-9); near(below(L, 6000), 0.5, 0.01);
  for (const r of made({ F: 3, vol: 2, hours: 24, step: 1 }, NOW)) assert.ok(r.K > 0); for (const f of [6e20, 1e300, Number.MAX_VALUE]) assert.ok(made({ F: f, vol: 0.15, hours: 6.5, step: 5 }, NOW).length <= 242, 'a key held down in the field of the price does not stop the page');
});
test('the words of the page', () => {
  const leg = (side, K) => ({ side, K }); assert.equal(words([leg(-1, 90000), leg(1, 88000)]), 'sell 90,000, buy 88,000'); assert.equal(words([leg(1, 90000), leg(-1, 92000)]), 'buy 90,000, sell 92,000'); assert.equal(words([leg(-1, 90000), leg(1, 88000), leg(-1, 90000), leg(1, 92000)]), 'sell 90,000, buy 88,000 and 92,000');
  assert.equal(moral({ max: 10, min: -90, chance: 0.9 }), 'One full loss takes away 9.0 full wins.'); assert.equal(moral({ max: 20, min: -10, chance: 0.3 }), 'One full win pays for 2.0 full losses.'); assert.match(moral({ max: Infinity, min: -5, chance: 0.4 }), /60 times in 100/); assert.deepEqual([span(18e5), span(54e5), span(12 * 36e5), span(72 * 36e5)], ['30 minutes', '1.5 hours', '12 hours', '3 days']);
});
test('the answer of a trade: what it can make and lose, what is bought and sold, and where it makes money', () => {
  const L = ladder(market(), END, NOW), at = (id, w = 2) => first(offers(L, kind(id), w, { fee: NO }).rows, kind(id)), said = Object.fromEntries(KINDS.map(k => [k.id, headline(at(k.id), 10).join(' ')]));
  for (const id of ['put-credit', 'call-credit', 'condor', 'fly', 'call-debit', 'put-debit']) assert.match(said[id], /^You can make \$[\d.,]+ or lose \$[\d.,]+\.$/, id);
  // A gain without an end is told as one. Bought puts end at a price of zero, which nobody expects, so that sum is not the answer.
  for (const id of ['call', 'straddle', 'strangle', 'put']) assert.match(said[id], /^You can lose \$[\d.,]+, and make more the further it (rises|goes|falls)\.$/, id); assert.match(said.call, /rises/); assert.match(said.put, /falls/); assert.match(said.straddle, /goes/);
  const leg = (type, side, K) => ({ type, side, K }); assert.equal(deal([leg('put', -1, 90000), leg('put', 1, 88000)]), 'sell the 90,000 put and buy the 88,000 put'); assert.equal(deal([leg('call', 1, 90000)]), 'buy the 90,000 call'); assert.equal(deal([leg('put', -1, 95), leg('put', 1, 90), leg('call', -1, 105), leg('call', 1, 110)]), 'sell the 95 put and the 105 call, and buy the 90 put and the 110 call');
  const place = (id, re) => { const p = at(id), t = where(p, n => n.toFixed(0)); assert.match(t, re, id); for (const x of [905, 960, 1000, 1040, 1095]) { const n = p.breakevens.map(b => +b.toFixed(0)); if (n.includes(x)) continue; const inside = t.split(' or ').some(q => { const m = q.match(/\d+/g).map(Number); return q.startsWith('above') ? x > m[0] : q.startsWith('below') ? x < m[0] : x > m[0] && x < m[1]; }); assert.equal(inside, p.at(x) > 0, `${id} at ${x}: ${t}`); } };
  place('put-credit', /^above \d+$/); place('call-credit', /^below \d+$/); place('condor', /^between \d+ and \d+$/); place('fly', /^between/); place('call', /^above/); place('put', /^below/); place('straddle', /^below \d+ or above \d+$/); place('strangle', /^below \d+ or above \d+$/);
});
