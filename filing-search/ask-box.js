// The answer to a question, under the field where it was asked: the sentence with the number, where the number stands, and the sentences of the report that belong to it.
import { h } from '../assets/lib/dom.js';
import { marked } from './search.js';
import { marks } from './subjects.js';

/** The words of the report. They stay in its language, also in a Greek answer. */
const quote = (x, id) => h('blockquote', { lang: 'en' }, (x.how && id ? marks(id, x.s) : marked(x.s, []).map(([t, k]) => [t, Boolean(k)])).map(([t, on]) => (on ? h('u', {}, t) : t)), x.head && h('small', {}, x.head));
const table = grid;
/** The table of an answer, also on the sheet of brief-box.js. */
export function grid(head, list, line, counts) { return h('div', { class: 'tw' }, h('table', { class: [counts && 'counts', head.length > 3 && 'four'].filter(Boolean).join(' ') || null }, h('thead', {}, h('tr', {}, head.map((t, i) => h('th', { class: i ? 'r' : null }, t || h('span', { class: 'vh' }, line))))), h('tbody', {}, list.map(r => h('tr', {}, r.map((t, i) => h('td', { class: i ? 'r' : null }, t))))))); }
/** q and r are the question and the answer of ask.js, `same` the same line of the other open filings, and `open` opens a subject further down. */
export function answerBox(q, r, { same = [], open }) {
  const t = (en, gr) => (q.el ? gr : en), files = same.map(([name, period, now, by]) => [[name, period && h('small', {}, period)], now || t('not found', 'δεν βρέθηκε'), by]);
  return [h('h2', { class: 'vh' }, t('Answer', 'Απάντηση')), h('p', { class: 'lead' }, r.lead), r.more.map(s => h('p', {}, s)), r.quotes.map(x => quote(x, q.subject)), r.rows && table(r.rows.head, r.rows.list, t('Line', 'Γραμμή'), r.rows.counts), r.from && h('p', { class: 'from' }, r.from),
    files.length > 0 && [h('h3', {}, t('In the open filings', 'Στις ανοιχτές εκθέσεις')), table(['', t('Now', 'Τώρα'), t('Change', 'Αλλαγή')], files, t('Filing', 'Έκθεση'))],
    r.subject && h('p', {}, h('button', { class: 'quiet', type: 'button', onclick: () => open(r.subject) }, t('All its sentences about this', 'Όλες οι προτάσεις της γι’ αυτό')))];
}
