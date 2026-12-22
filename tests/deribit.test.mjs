import test from 'node:test'; import assert from 'node:assert/strict';
import { parseName, parseChain, gammaByStrike } from '../assets/lib/deribit.js'; import { price } from '../stock-trends/options.js';
test('contract names', () => { assert.deepEqual(parseName('BTC-26MAR27-82000-C'), { expiry: Date.UTC(2027, 2, 26, 8), K: 82000, type: 'call' }); assert.equal(parseName('XRP_USDC-5JAN27-1d25-P')?.K, 1.25); assert.equal(parseName('BTC-PERPETUAL'), null); });
test('gamma by strike matches the change in option prices', () => {
  const now = Date.UTC(2026, 11, 22, 8), rows = parseChain({ result: [['BTC-29JAN27-100000-C', 50, 60], ['BTC-29JAN27-100000-P', 55, 20], ['BTC-29JAN27-90000-P', 60, 40], ['BTC-29JAN27-1000-C', 0, 9]].map(([instrument_name, mark_iv, open_interest]) => ({ instrument_name, mark_iv, open_interest, underlying_price: 95000, mark_price: 0.01 })) });
  const S = 95000, g = gammaByStrike(rows, S, now), T = (rows[0].expiry - now) / 31536e6, bump = 50, gam = r => { const f = s => price({ type: r.type, S: s, K: r.K, T, iv: r.iv, r: 0 }); return (f(S + bump) - 2 * f(S) + f(S - bump)) / bump ** 2 * r.oi * S * S * 0.01; };
  const at = K => g.list.find(x => x.K === K), close = (a, b) => assert.ok(Math.abs(a / b - 1) < 1e-3, `${a} is not ${b}`); close(at(100000).call, gam(rows[0])); close(at(100000).put, -gam(rows[1])); close(at(90000).net, -gam(rows[2])); close(g.net, gam(rows[0]) - gam(rows[1]) - gam(rows[2])); assert.equal(g.callWall, 100000); assert.equal(g.putWall, 90000); assert.equal(at(1000), undefined);
});
