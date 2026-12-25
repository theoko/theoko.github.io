// The card that turns money of one year into money of another. buying.js reads the search and does the sum, this file asks the World Bank for the prices.
import { fill, getJson, h } from '../assets/lib/dom.js';
import { answerBuying, askPrices, placeName } from './buying.js'; import { rows } from './nation.js';

const kept = new Map(), get = code => { if (!kept.has(code)) kept.set(code, getJson(askPrices(code), { timeout: 12000 }).then(rows).catch(e => { kept.delete(code); throw e; })); return kept.get(code); };
export const buyingCard = ({ say, big, note, link }) => ({
  buying: (q, box) => {
    const t = (en, gr) => (q.el ? gr : en), body = h('div', { role: 'status' }, say(t('Asking the World Bank…', 'Ρωτάω την Παγκόσμια Τράπεζα…'))); box.lang = q.el ? 'el' : 'en';
    const from = last => note(last && !q.to && t(`${last} is the newest whole year with numbers. `, `Το ${last} είναι το πιο πρόσφατο ολόκληρο έτος με αριθμούς. `), t('Average consumer prices of each year, from the ', 'Μέσες τιμές καταναλωτή κάθε έτους, από την '), link(`https://data.worldbank.org/indicator/FP.CPI.TOTL?locations=${q.code}`, t('World Bank', 'Παγκόσμια Τράπεζα')), ' (', link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0'), t('). Single things, such as rents or computers, went very different ways.', '). Κάποια πράγματα, όπως τα ενοίκια ή οι υπολογιστές, πήγαν πολύ διαφορετικά.'));
    get(q.code).then(list => {
      const a = list.length ? answerBuying(q, list) : { none: [] }; if (a.none) return fill(body, say(a.none[0] ? t(`The World Bank has prices for ${placeName(q.code)} from ${a.none[0]} to ${a.none[1]}.`, `Η Παγκόσμια Τράπεζα έχει τιμές από το ${a.none[0]} ως το ${a.none[1]} (${placeName(q.code, true)}).`) : t(`The World Bank has no prices for ${placeName(q.code)}.`, `Η Παγκόσμια Τράπεζα δεν έχει τιμές (${placeName(q.code, true)}).`)), from());
      fill(body, say(a.ask), big(a.answer, a.when && h('small', {}, ` ${a.when}`)), a.lines.map(l => say(l)), from(a.last)); box.classList.add('sure');
    }, () => fill(body, say(t('The World Bank did not answer. Search again in a moment.', 'Η Παγκόσμια Τράπεζα δεν απάντησε. Δοκίμασε ξανά σε λίγο.'))));
    return [t('MONEY OVER TIME', 'ΤΟ ΧΡΗΜΑ ΣΤΟΝ ΧΡΟΝΟ'), body];
  },
});
