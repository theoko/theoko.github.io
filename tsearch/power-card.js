// The card with the price of electricity, or what a device costs to run. power.js reads the search and the answer, this file asks Eurostat in the visitor's browser.
import { fill, getJson } from '../assets/lib/dom.js';
import { LEAFLET, POWER_URL, answerPower, half, pricesIn, rankPower } from './power.js'; import { tongue } from './tongue.js';

let kept = null; const get = () => (kept ??= getJson(POWER_URL, { timeout: 12000 }).then(pricesIn).catch(e => { kept = null; throw e; }));
export const powerCard = ({ say, big, note, link, h }) => ({
  power: (q, box, go) => {
    const { t } = tongue(q.el), body = h('div', { role: 'status' }), source = () => link('https://ec.europa.eu/eurostat/databrowser/view/nrg_pc_204/default/table', 'Eurostat, nrg_pc_204'), other = (words, text) => say(h('button', { class: 'linkish', type: 'button', onclick: () => go(words) }, text)), none = (...why) => { box.classList.remove('sure'); fill(body, ...why); }; box.classList.add('sure');
    const from = (a = {}) => note(t('From ', 'Από: '), !q.own && source(), !q.own && a.leaflet && t(' and ', ' και '), a.leaflet && link(LEAFLET[1], LEAFLET[0]), q.own > 0 && !a.leaflet && t('your own numbers', 'τους δικούς σου αριθμούς'), t('. Your own contract can have another price.', '. Το δικό σου τιμολόγιο μπορεί να έχει άλλη τιμή.'));
    const show = data => {
      if (q.rank) { const r = rankPower(q, data); if (!r) return none(say(t('Eurostat has no numbers right now.', 'Η Eurostat δεν έχει αριθμούς αυτή τη στιγμή.')), from()); return fill(body, say(t(`Electricity at home in the European Union, for a kilowatt-hour with taxes, ${half(r.when)}. ${q.rank === 'low' ? 'The cheapest first.' : 'The dearest first.'}`, `Ρεύμα στο σπίτι στην Ευρωπαϊκή Ένωση, η κιλοβατώρα με φόρους, ${half(r.when, true)}. ${q.rank === 'low' ? 'Πρώτα η φθηνότερη χώρα.' : 'Πρώτα η ακριβότερη χώρα.'}`)), big(r.list[0].name, h('small', {}, ` ${r.list[0].text}`)), h('div', { class: 'in-word' }, h('ol', { start: 2 }, r.list.slice(1).map(x => h('li', {}, h('b', {}, x.name), ` ${x.text}`)))), from()); }
      const a = answerPower(q, data); if (!a) return none(say(t('Eurostat has no new price for this country.', 'Η Eurostat δεν έχει νέα τιμή για αυτή τη χώρα.')), from());
      fill(body, say(a.ask), big(a.answer, a.when && h('small', {}, ` ${a.when}`)), a.lines.map(l => say(l)), !q.use && !q.kwh && other(t('electricity prices in europe', 'τιμή ρεύματος στην ευρώπη'), t('All countries of the European Union', 'Όλες οι χώρες της Ευρωπαϊκής Ένωσης')), q.home && !q.own && q.code === 'EU' && say(t('Add a country for its own price, for example “in Greece”.', 'Πρόσθεσε μια χώρα για τη δική της τιμή.')), from(a));
    };
    if (q.own) show(null); else { fill(body, h('div', { class: 'in-say asks' }, t('Asking Eurostat…', 'Ρωτάω τη Eurostat…'))); get().then(show, () => none(say(t('Eurostat did not answer. Search again in a moment, or write the price yourself, for example “at 0.25 per kWh”.', 'Η Eurostat δεν απάντησε. Δοκίμασε ξανά σε λίγο, ή γράψε εσύ την τιμή, για παράδειγμα «με 0,25 την κιλοβατώρα».')))); }
    return [t('ELECTRICITY', 'ΡΕΥΜΑ'), body];
  },
});
