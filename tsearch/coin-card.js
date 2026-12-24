// The card for "bitcoin price". coins.js reads the search, this file asks Deribit, and the European Central Bank's rates for euros.
import { h, fill, getJson } from '../assets/lib/dom.js';
import { COINS } from './coins.js';

export const coinCard = ({ say, big, note, link }) => ({
  coin: (q, box) => {
    const [index, name] = COINS[q.coin], out = big('…'), n = note('Asking Deribit for the price…'), amount = h('input', { type: 'number', min: 0, step: 'any', value: q.v, 'aria-label': `Amount in ${name}` }); let one = 0;
    const money = v => v.toLocaleString('en-US', { style: 'currency', currency: q.to, maximumFractionDigits: v >= 1 ? 2 : 5 }), draw = () => { if (one) fill(out, money(+amount.value * one)); }; amount.oninput = draw;
    Promise.all([getJson(`https://www.deribit.com/api/v2/public/get_index_price?index_name=${index}`, { timeout: 9000 }), q.to === 'EUR' ? getJson('https://api.frankfurter.dev/v2/providers/ecb/rate/usd/eur', { timeout: 9000 }) : { rate: 1 }]).then(([p, r]) => {
      const price = p?.result?.index_price; if (!(price > 0) || !(r.rate > 0)) throw new Error('no price'); one = price * r.rate; draw(); box.classList.add('sure');
      fill(n, `1 ${name} = ${money(one)}, the index price of `, link('https://www.deribit.com/', 'Deribit'), ', asked just now. ', /usdc$/.test(index) && 'It is counted in USDC, a coin made to be worth one dollar. ', q.to === 'EUR' && `Turned into euros at the European Central Bank’s rate${r.date ? ` of ${r.date}` : ''}. `, 'An exchange may ask a little more or less.');
    }).catch(() => { fill(out, 'No price now'); fill(n, 'Deribit did not answer. Search again in a moment.'); });
    return ['PRICE', say(amount, ` ${name} =`), out, n];
  },
});
