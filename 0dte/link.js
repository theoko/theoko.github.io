// The rule in the address of the page, so that a link opens the same settings. Only what differs from the first settings stands there. No DOM.
/** The first settings of a market. Bitcoin and Ether count in dollars and shares of the price, simulated prices in points. */
const START = { market: 'BTC', span: '60', seed: '7', direction: '', stop: '0.5', target: '1', cost: '5', fill: 'close', maxOrb: '', chop: '', dirgex: false, skipnews: false, gap: '', before: '', trend: '', pace: '' }, UNITS = { cash: { mult: '10000', sizeUnit: 'cash', orbUnit: 'pct' }, point: { mult: '5', sizeUnit: 'point', orbUnit: 'pts' } };
export const start = market => ({ ...START, ...UNITS[market === 'sim' ? 'point' : 'cash'], market });
const WAYS = ['', 'up', 'down', 'with', 'against'], within = (from, to) => v => /^-?\d{1,12}(?:\.\d{1,6})?$/.test(v) && +v >= from && +v <= to, one = (...l) => v => l.includes(v);
/** The name in the address, the setting, what it may be, and its words when they are others there. */
const PARTS = [
  ['market', 'market', one('BTC', 'ETH', 'sim'), { BTC: 'btc', ETH: 'eth' }], ['days', 'span', one('60', '365', '1096', '1826')], ['seed', 'seed', v => /^\d{1,9}$/.test(v)], ['side', 'direction', one('', 'SHORT', 'LONG'), { '': 'both', SHORT: 'short', LONG: 'long' }],
  ['stop', 'stop', within(0.05, 99)], ['target', 'target', within(0.05, 99)], ['size', 'mult', within(0.01, 1e9)], ['unit', 'sizeUnit', one('cash', 'point')], ['cost', 'cost', within(0, 1e6)], ['entry', 'fill', one('close', 'level'), { level: 'edge' }],
  ['range', 'maxOrb', v => v === '' || within(0, 1e6)(v)], ['rangein', 'orbUnit', one('pct', 'pts')], ['gamma', 'chop', v => v === '' || within(-1e6, 1e6)(v)], ['sign', 'dirgex', v => v === true, { true: '1' }], ['news', 'skipnews', v => v === true, { true: 'skip' }],
  ['gap', 'gap', one(...WAYS)], ['before', 'before', one(...WAYS)], ['trend', 'trend', one(...WAYS)], ['pace', 'pace', one('', 'up', 'down')],
];
/** The settings as the end of an address, "?stop=0.3&side=short", or '' for the first ones. A file stays where it is: its address says nothing of the market, and nothing that counts in points. */
export function write(f) {
  const file = f.market === 'csv', s = start(file ? 'BTC' : f.market), q = new URLSearchParams();
  for (const [name, key, , words] of PARTS) {
    if (file && (['market', 'span', 'seed'].includes(key) || (['mult', 'sizeUnit'].includes(key) && f.sizeUnit !== 'cash') || (['maxOrb', 'orbUnit'].includes(key) && f.orbUnit !== 'pct'))) continue;
    if ((key === 'span' && f.market === 'sim') || (key === 'seed' && f.market !== 'sim') || (key === 'orbUnit' && f.maxOrb === '')) continue;
    if (key === 'market' ? f.market !== START.market : f[key] !== s[key]) q.set(name, words?.[f[key]] ?? f[key]);
  }
  return q.size ? `?${q}` : '';
}
/** What an address asks for: { set, odd }, where `set` has every setting and `odd` the names of those that this page does not take. Null when it names none. */
export function read(search) {
  const q = new URLSearchParams(search), odd = [], got = {}; if (!PARTS.some(([name]) => q.has(name))) return null;
  for (const [name, key, fits, words] of PARTS) { if (!q.has(name)) continue; const raw = q.get(name).trim(), word = words && Object.entries(words).find(([, w]) => w === raw.toLowerCase())?.[0], v = word === 'true' ? true : word ?? raw; if (fits(v)) got[key] = v; else odd.push(name); }
  return { set: { ...start(got.market || START.market), ...got }, odd };
}
