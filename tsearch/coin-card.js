// The card for "bitcoin price". coins.js reads the search, this file asks Deribit, and the European Central Bank's rates for euros.
import { decimal, h, fill, getJson } from '../assets/lib/dom.js';
import { COINS } from './coins.js'; import { tongue } from './tongue.js';
import { date } from './chrome.js';

export const coinCard = ({ say, big, note, link }) => ({
  coin: (q, box) => {
    const { t, lang } = tongue(q.el), [index, name, says] = COINS[q.coin], mine = new RegExp(`^(?:${q.coin.toLowerCase()}|${says}${q.coin === 'BTC' ? '|₿' : ''})$`), out = big('…'), n = note(t('Asking Deribit for the price…', 'Ρωτάω το Deribit για την τιμή…')), amount = decimal({ lang: q.el ? 'el' : 'en', mine: w => mine.test(w), value: q.v, 'aria-label': t(`Amount in ${name}`, `Ποσό σε ${name}`) }); let one = 0;
    const money = v => v.toLocaleString(lang, { style: 'currency', currency: q.to, maximumFractionDigits: v >= 1 ? 2 : 5 }), draw = () => { if (one) fill(out, amount.value === '' ? '…' : money(+amount.value * one)); }; amount.oninput = draw;
    Promise.all([getJson(`https://www.deribit.com/api/v2/public/get_index_price?index_name=${index}`, { timeout: 9000 }), q.to === 'EUR' ? getJson('https://api.frankfurter.dev/v2/providers/ecb/rate/usd/eur', { timeout: 9000 }) : { rate: 1 }]).then(([p, r]) => {
      const price = p?.result?.index_price; if (!(price > 0) || !(r.rate > 0)) throw new Error('no price'); one = price * r.rate; draw(); box.classList.add('sure');
      fill(n, `1 ${name} = ${money(one)}, ${t('the index price of', 'η τιμή δείκτη του')} `, link('https://www.deribit.com/', 'Deribit'), t(', asked just now. ', ', μόλις τώρα. '), /usdc$/.test(index) && t('It is counted in USDC, a coin made to be worth one dollar. ', 'Μετριέται σε USDC, ένα νόμισμα φτιαγμένο να αξίζει ένα δολάριο. '), q.to === 'EUR' && t(`Turned into euros at the European Central Bank’s rate${r.date ? ` of ${date(r.date)}` : ''}. `, `Σε ευρώ με την ισοτιμία της Ευρωπαϊκής Κεντρικής Τράπεζας${r.date ? `, ${tongue(true).short(r.date)}` : ''}. `), t('An exchange may ask a little more or less.', 'Ένα ανταλλακτήριο μπορεί να ζητάει λίγο περισσότερο ή λιγότερο.'));
    }).catch(() => { fill(out, t('No price now', 'Δεν υπάρχει τιμή τώρα')); fill(n, t('Deribit did not answer. Search again in a moment.', 'Το Deribit δεν απάντησε. Δοκίμασε ξανά σε λίγο.')); });
    return [t('PRICE', 'ΤΙΜΗ'), say(amount, ` ${name} =`), out, n];
  },
});
