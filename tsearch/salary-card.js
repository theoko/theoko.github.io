// The card with the average salary of a country, or the list of the European Union. salary.js reads the search and the answer, this file asks Eurostat in the visitor's browser.
import { fill, getJson } from '../assets/lib/dom.js';
import { SALARY_URL, answerSalary, rankSalary, salariesIn } from './salary.js'; import { tongue } from './tongue.js';

let kept = null; const get = () => (kept ??= getJson(SALARY_URL, { timeout: 12000 }).then(salariesIn).catch(e => { kept = null; throw e; }));
export const salaryCard = ({ say, big, note, link, h }) => ({
  salary: (q, box, go) => {
    const { t } = tongue(q.el), body = h('div', { role: 'status' }, h('div', { class: 'in-say asks' }, t('Asking Eurostat…', 'Ρωτάω τη Eurostat…'))), from = () => note(t('From ', 'Από τη '), link('https://ec.europa.eu/eurostat/databrowser/view/nama_10_fte/default/table', 'Eurostat, nama_10_fte'), t('. It counts part-time work as a share of a full-time job. The newest numbers come about ten months after the year.', '. Η μερική απασχόληση μετρά ως μέρος μιας πλήρους θέσης. Οι νεότεροι αριθμοί βγαίνουν περίπου δέκα μήνες μετά τη χρονιά.')), other = (words, text) => say(h('button', { class: 'linkish', type: 'button', onclick: () => go(words) }, text)), none = (...why) => { box.classList.remove('sure'); fill(body, ...why); }; box.classList.add('sure');
    get().then(data => {
      if (q.rank) { const r = rankSalary(q, data); if (!r) return none(say(t('Eurostat has no numbers for this year.', 'Η Eurostat δεν έχει αριθμούς για αυτή τη χρονιά.')), from()); return fill(body, say(t(`Average salary in the European Union, ${r.year}. Gross for a year of full-time work.`, `Μέσος μισθός στην Ευρωπαϊκή Ένωση, ${r.year}. Μικτά για έναν χρόνο πλήρους απασχόλησης.`)), big(r.list[0].name, h('small', {}, ` ${r.list[0].text}`)), h('div', { class: 'in-word' }, h('ol', { start: 2 }, r.list.slice(1).map(x => h('li', {}, h('b', {}, x.name), ` ${x.text}`)))), from()); }
      const a = answerSalary(q, data); if (!a) return none(say(q.year ? t(`Eurostat has no number for ${q.year}.`, `Η Eurostat δεν έχει αριθμό για το ${q.year}.`) : t('Eurostat has no number for this country.', 'Η Eurostat δεν έχει αριθμό για αυτή τη χώρα.')), from());
      fill(body, say(a.ask), big(a.answer, h('small', {}, ` ${a.when}`)), a.lines.map(l => say(l)), other(t('average salary by country', 'μέσος μισθός ανά χώρα'), t('All countries of the European Union', 'Όλες οι χώρες της Ευρωπαϊκής Ένωσης')), q.code === 'GR' && other(t('minimum wage greece', 'κατώτατος μισθός'), t('The minimum wage', 'Ο κατώτατος μισθός')), from());
    }, () => none(say(t('Eurostat did not answer. Search again in a moment.', 'Η Eurostat δεν απάντησε. Δοκίμασε ξανά σε λίγο.'))));
    return [t('AVERAGE SALARY', 'ΜΕΣΟΣ ΜΙΣΘΟΣ'), body];
  },
});
