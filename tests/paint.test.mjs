import test from 'node:test'; import assert from 'node:assert/strict'; import { paint } from '../tsearch/paint.js'; import { coins } from '../tsearch/coins.js'; import { instant } from '../tsearch/instant.js'; import { asked } from '../tsearch/facts.js'; import { sparql, wanted } from '../tsearch/lists.js';
test('paint: a colour in all its ways of writing', () => {
  for (const [q, hex] of [['#ff8800', '#FF8800'], ['ff8800', '#FF8800'], ['#f80', '#FF8800'], ['rgb(255, 136, 0) to hex', '#FF8800'], ['rgb(255, 136, 0)', '#FF8800'], ['RGB 255 136 0', '#FF8800'], ['rgb to hex 255 136 0', '#FF8800'], ['hex to rgb ff8800', '#FF8800'], ['hex to rgb #ff8800', '#FF8800'], ['255, 136, 0 to hex', '#FF8800'], ['rgb to hex rgb(255, 136, 0)', '#FF8800'], ['hsl(120, 100%, 25%)', '#008000'], ['#ff0000 to rgb', '#FF0000'], ['hex code for navy', '#000080'], ['what color is #00ff00', '#00FF00'], ['κόκκινο σε hex', '#FF0000'], ['κωδικός χρώματος κόκκινο', '#FF0000']]) assert.equal(paint(q)?.hex, hex, q);
  assert.deepEqual(paint('#ff8800'), { hex: '#FF8800', rgb: [255, 136, 0], hsl: [32, 100, 50], name: '', white: 2.4, black: 8.8 }); assert.deepEqual([paint('#fff').black, paint('#000').white, paint('#000').name], [21, 21, 'black']);
  for (const q of ['decade', 'facade', '#123', '123456', '5e1234', 'red', 'color red', 'rgb 300 0 0', 'rgb(300, 0, 0)', '#1', 'color of the sun', 'what color is the sun', 'color code', '#metoo', '']) assert.equal(paint(q), null, q);
});
test('coins: the price of a coin, in dollars or euros', () => {
  for (const [q, coin, v, to] of [['bitcoin price', 'BTC', 1, 'USD'], ['How much is 2 eth worth in dollars?', 'ETH', 2, 'USD'], ['0,5 btc σε ευρώ', 'BTC', 0.5, 'EUR'], ['τιμή bitcoin', 'BTC', 1, 'USD'], ['πόσο κάνει το bitcoin', 'BTC', 1, 'USD'], ['btcusd', 'BTC', 1, 'USD'], ['price of solana today', 'SOL', 1, 'USD']]) assert.deepEqual(coins(q), { coin, v, to }, q);
  for (const q of ['bitcoin', 'btc', 'eth zurich', 'bitcoin price in 2017', 'price of gold', 'ether in chemistry', '0 btc in usd', 'sol']) assert.equal(coins(q), null, q);
});
test('coins and colours leave the other cards alone', () => { for (const [q, kind] of [['50 euros in dollars', 'money'], ['5 miles in km', 'unit'], ['2+2', 'sum'], ['weather athens', 'weather'], ['bitcoin price', 'coin'], ['#ff8800', 'paint']]) assert.equal(instant(q, '2026-12-24')?.kind, kind, q); });
test('calling codes: from the country, and from the number', () => {
  for (const [q, name] of [['country code greece', 'greece'], ['greece country code', 'greece'], ['phone code of italy', 'italy'], ['κωδικός χώρας Ελλάδα', 'Ελλάδα']]) assert.deepEqual([asked(q)?.p, asked(q)?.name], [['P474'], name], q);
  for (const [q, name] of [['what country is +30', '+30'], ['0030', '+30'], ['+44 country code', '+44'], ['ποια χώρα έχει κωδικό +357', '+357']]) assert.deepEqual([wanted(q)?.rel, wanted(q)?.name], ['dial', name], q); for (const q of ['007', '1984', '+3069', 'what country is 30']) assert.equal(wanted(q), null, q);
  assert.match(sparql(wanted('+30'), '', 'en'), /\?x wdt:P474 "\+30" \./); assert.throws(() => sparql({ kind: 'country', rel: 'dial', name: '+30" . } #' }, '', 'en'));
});
