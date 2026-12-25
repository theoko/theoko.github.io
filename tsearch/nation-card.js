// The card for "unemployment in Greece" and "country with the highest inflation". nation.js reads the search and the answer, this file asks the World Bank and draws.
import { h, fill, getJson } from '../assets/lib/dom.js';
import { answerNation, answerRank, askFor, placeName, rows } from './nation.js';

const kept = new Map(), get = url => { if (!kept.has(url)) kept.set(url, getJson(url, { timeout: 12000 }).then(rows).catch(e => { kept.delete(url); throw e; })); return kept.get(url); };
export const nationCard = ({ say, big, note, link }) => ({
  nation: (q, box) => {
    const t = (en, gr) => (q.el ? gr : en), body = h('div', { role: 'status' }, h('div', { class: 'in-say asks' }, t('Asking the World Bank…', 'Ρωτάω την Παγκόσμια Τράπεζα…'))); box.lang = q.el ? 'el' : 'en';
    const from = () => note(t('From the ', 'Από την '), link(`https://data.worldbank.org/indicator/${q.id}${q.code && /^[A-Z]{2}$/.test(q.code) ? `?locations=${q.code}` : ''}`, t('World Bank', 'Παγκόσμια Τράπεζα')), ' (', link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0'), t('), asked just now.', '), μόλις τώρα.'));
    get(askFor(q)).then(list => {
      const a = q.rank ? answerRank(q, list) : answerNation(q, list, new Date().getFullYear()); if (!a) return fill(body, say(q.rank ? t('The World Bank has too few numbers for a list.', 'Η Παγκόσμια Τράπεζα δεν έχει αρκετούς αριθμούς για κατάλογο.') : t(`The World Bank has no number for this in ${placeName(q.code)}${q.year ? ` for ${q.year}` : ''}.`, `Η Παγκόσμια Τράπεζα δεν έχει αριθμό για αυτό: ${placeName(q.code, true)}${q.year ? `, ${q.year}` : ''}.`)), from());
      if (!q.rank) return fill(body, say(a.ask), big(a.answer, h('small', {}, ` ${a.year}`)), a.lines.map(l => say(l)), from());
      const [x, ...more] = a.list, line = r => [h('b', {}, r.name), ` ${r.text} `, h('small', {}, r.year)]; fill(body, say(a.ask), big(x.name, h('small', {}, ` ${x.text}, ${x.year}`)), h('div', { class: 'in-word' }, h('ol', { start: 2 }, more.map(r => h('li', {}, line(r))))), a.what && say(a.what), say(t(`Of ${a.of} countries with a number from the last years.`, `Από ${a.of} χώρες που έχουν αριθμό των τελευταίων ετών.`)), from());
    }, () => fill(body, say(t('The World Bank did not answer. Search again in a moment.', 'Η Παγκόσμια Τράπεζα δεν απάντησε. Δοκίμασε ξανά σε λίγο.'))));
    return [t('COUNTRIES IN NUMBERS', 'ΧΩΡΕΣ ΣΕ ΑΡΙΘΜΟΥΣ'), body];
  },
});
