// The card with the minimum wage of a country, or the list of the European Union. wage.js reads the search and the answer, this file asks Eurostat in the visitor's browser.
import { fill, getJson } from '../assets/lib/dom.js';
import { WAGE_URL, answerWage, rankWage, wagesIn } from './wage.js'; import { tongue } from './tongue.js';

let kept = null; const get = () => (kept ??= getJson(WAGE_URL, { timeout: 12000 }).then(wagesIn).catch(e => { kept = null; throw e; }));
export const wageCard = ({ say, big, note, link, h }) => ({
  wage: (q, box, go) => {
    const { t } = tongue(q.el), body = h('div', { role: 'status' }, h('div', { class: 'in-say asks' }, t('Asking Eurostat…', 'Ρωτάω τη Eurostat…'))), from = () => note(t('From ', 'Από τη '), link('https://ec.europa.eu/eurostat/databrowser/view/earn_mw_cur/default/table', 'Eurostat, earn_mw_cur'), t('. It has two numbers for every year, in January and in July. A change since then is not in it.', '. Έχει δύο αριθμούς για κάθε χρόνο, τον Ιανουάριο και τον Ιούλιο. Μια αλλαγή από τότε και μετά δεν φαίνεται.'));
    get().then(data => {
      if (q.rank) { const { list, when } = rankWage(q, data); fill(body, say(t(`The European Union, ${when}. Gross for a month, twelve times a year.`, `Ευρωπαϊκή Ένωση, ${when}. Μικτά τον μήνα, δώδεκα φορές τον χρόνο.`)), big(list[0].name, h('small', {}, ` ${list[0].text}`)), h('div', { class: 'in-word' }, h('ol', { start: 2 }, list.slice(1).map(x => h('li', {}, h('b', {}, x.name), ` ${x.text}`)))), say(t('Denmark, Italy, Austria, Finland and Sweden have none for the whole country.', 'Η Δανία, η Ιταλία, η Αυστρία, η Φινλανδία και η Σουηδία δεν έχουν έναν για όλη τη χώρα.')), from()); return box.classList.add('sure'); }
      const a = answerWage(q, data); if (!a) return fill(body, say(t('Eurostat has no number for this country.', 'Η Eurostat δεν έχει αριθμό για αυτή τη χώρα.')), from());
      fill(body, say(a.ask), big(a.answer, a.when && h('small', {}, ` ${a.when}`)), a.lines.map(l => say(l)), say(h('button', { class: 'linkish', type: 'button', onclick: () => go(t('minimum wage by country', 'κατώτατος μισθός ανά χώρα')) }, t('All countries of the European Union', 'Όλες οι χώρες της Ευρωπαϊκής Ένωσης'))), from()); box.classList.add('sure');
    }, () => fill(body, say(t('Eurostat did not answer. Search again in a moment.', 'Η Eurostat δεν απάντησε. Δοκίμασε ξανά σε λίγο.'))));
    return [t('MINIMUM WAGE', 'ΚΑΤΩΤΑΤΟΣ ΜΙΣΘΟΣ'), body];
  },
});
