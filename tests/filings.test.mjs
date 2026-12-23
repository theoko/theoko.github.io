import test from 'node:test'; import assert from 'node:assert/strict';
// The companies, people and amounts in this file are made up.
const row = (t, o, s, p, more = {}) => ({ t, c: t + ' Inc', k: t.length, o, r: '10% owner', b: 0, d: '2027-01-04', s, p, v: s * p, a: 500, x: 0, u: `1/${o}.txt`, ...more });
const DATA = {
  'stock-trends/index.json': { updated: '2027-01-05T22:00Z', insiders: ['2027-01-05'], holders: [] }, 'stock-trends/congress.json': { filings: {} }, 'stock-trends/tickers.json': [], 'stock-trends/highs.json': { ODD: 20 },
  'stock-trends/insiders/2027-01-05.json': [row('SAME', 'Fund One', 1000, 30), row('SAME', 'Fund Two', 1000, 30), row('SAME', 'Person Three', 400, 30, { r: 'Director' }), row('ODD', 'Person Four', 2000, 50000)],
};
test('tSearch counts insider trades as Stock Trends does: one block once, and nothing at a price that cannot be right', async t => {
  const was = globalThis.fetch; t.after(() => { globalThis.fetch = was; });
  globalThis.fetch = async u => { const k = Object.keys(DATA).find(k => String(u).endsWith('/data/' + k)); return k ? new Response(JSON.stringify(DATA[k]), { status: 200, headers: { 'content-type': 'application/json' } }) : new Response('', { status: 404 }); };
  const { filings } = await import('../tsearch/chrome.js'), { rankCompanies } = await import('../tsearch/answers.js'), f = await filings(), l = rankCompanies(f);
  assert.deepEqual(f.insiders.map(r => [r.t, r.o, r.f]), [['SAME', 'Fund One', '2027-01-05'], ['SAME', 'Person Three', '2027-01-05']]);
  assert.deepEqual(l.map(r => [r.t, r.sellers, r.sold]), [['SAME', 2, 42000]]);
});
