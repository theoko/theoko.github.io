// The card for "synonyms of happy" and "hello in Greek". lexicon.js reads the search and the pages, this file asks Wiktionary and draws.
import { h, fill, getJson } from '../assets/lib/dom.js';
import { acrossEnglish, englishPages, everywhere, forms, found, langName, overEnglish, pagesFor, spellings } from './lexicon.js'; import { tongue } from './tongue.js';

const MOST = 18, kept = new Map();
/** The text of these pages of Wiktionary by the names that were asked for. */
function read(titles) {
  const key = titles.join('|'); if (!kept.has(key)) { const p = getJson('https://en.wiktionary.org/w/api.php?' + new URLSearchParams({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', redirects: '1', titles: key, format: 'json', formatversion: '2', origin: '*' }), { timeout: 9000 }).then(j => { const { pages = [], normalized = [], redirects = [] } = j?.query || {}, by = new Map(pages.map(p => [p.title, p.revisions?.[0]?.slots?.main?.content || ''])), to = (l, t) => l.find(x => x.from === t)?.to || t; return new Map(titles.map(t => [t, by.get(to(redirects, to(normalized, t))) || ''])); }); p.catch(() => kept.delete(key)); kept.set(key, p); } return kept.get(key);
}
/** A Greek word in another language: its page names the English words, and their pages have both. */
async function over(q) { let names = forms(q.word), at = overEnglish(names, await read(names)); if (at?.more) { names = [at.more]; at = overEnglish(names, await read(names)); } return at?.english ? acrossEnglish(at, await read(englishPages(at.english)), q.code) : null; }
/** A word in every language. A Greek one goes over the English words of its page, as above. */
async function every(q) {
  if (!/\p{Script=Greek}/u.test(q.word)) { const l = spellings(q.word); return everywhere(q.word, l, await read(pagesFor(q.word, 'every'))); }
  let names = forms(q.word), at = overEnglish(names, await read(names)); if (at?.more) { names = [at.more]; at = overEnglish(names, await read(names)); } return at?.english ? everywhere(at.word, at.english, await read(englishPages(at.english)), at.word) : null;
}
export const lexiconCard = ({ gone, say, big, note, link }) => ({
  lexicon: (q, box, go) => {
    const { t } = tongue(q.el), tongueName = langName(q.code, q.el), body = h('div', {}, h('div', { class: 'in-say asks' }, t('Asking Wiktionary…', 'Ρωτάω το Wiktionary…'))), none = text => (q.sure ? fill(body, say(text)) : gone(box)); box.hidden = !q.sure; (q.ask === 'every' ? every(q) : q.ask === 'over' ? over(q) : read(pagesFor(q.word, q.ask)).then(pages => found(q, pages))).then(r => {
      if (!r && q.ask === 'every') return none(t(`Wiktionary has no list of languages for “${q.word}”.`, `Το Wiktionary δεν έχει κατάλογο με γλώσσες για το «${q.word}».`));
      if (!r) return none(q.ask === 'say' || q.ask === 'over' ? t(`Wiktionary has no ${tongueName} word for “${q.word}”.`, `Το Wiktionary δεν έχει λέξη για το «${q.word}» στα ${tongueName}.`) : t(`Wiktionary names no ${q.ask === 'opposite' ? 'opposite' : 'other word'} for “${q.word}”.`, `Το Wiktionary δεν γράφει ${q.ask === 'opposite' ? 'αντίθετο' : 'συνώνυμο'} για το «${q.word}».`)); box.hidden = false; box.classList.add('sure'); const source = note(t('From ', 'Από το '), link('https://en.wiktionary.org/wiki/' + encodeURIComponent((r.english || r.word).replace(/ /g, '_')), 'Wiktionary'), ' (', link('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0'), ').');
      if (r.rows) return fill(body, say(t(`“${r.word}” in ${r.rows.length} languages`, `«${r.word}» σε ${r.rows.length} γλώσσες`)), r.gloss && !q.el && note(r.gloss), h('div', { class: 'in-word' }, h('ul', {}, r.rows.map(([code, l]) => h('li', {}, `${langName(code, q.el)}: `.replace(/^./, c => c.toUpperCase()), l.map((x, i) => [i > 0 && ', ', h('b', { lang: code === 'cmn' ? 'zh' : code }, x.w), x.tr && h('small', {}, ` ${x.tr}`)]))))), source);
      if (r.meanings) { const shown = ({ w, tr }) => [h('span', { lang: q.code === 'cmn' ? 'zh' : q.code }, w), tr && h('small', {}, ` ${tr}`)], many = l => l.map((x, i) => [i > 0 && ', ', shown(x)]), [first, ...rest] = r.meanings; return fill(body, say(t(`“${r.word}” in ${tongueName}`, `«${r.word}» στα ${tongueName}`)), big(many(first.words.slice(0, 4))), first.gloss && say(first.gloss), rest.length > 0 && h('div', { class: 'in-word' }, h('ol', {}, rest.slice(0, 5).map(m => h('li', {}, many(m.words.slice(0, 4)), m.gloss && h('small', {}, ` ${m.gloss}`))))), source); }
      const word = (w, look) => h('button', { class: look, type: 'button', title: t(`What “${w}” means`, `Τι σημαίνει «${w}»`), onclick: () => go(t(`meaning of ${w}`, `τι σημαίνει ${w}`)) }, w), each = l => l.map((w, i) => [i > 0 && ', ', word(w, 'linkish')]), rest = r.list.slice(3), all = h('div', { class: 'acts' }), draw = n => fill(all, rest.slice(0, n).map(w => word(w, 'kg-chip')), rest.length > n && h('button', { class: 'btn sm', type: 'button', onclick: () => draw(rest.length) }, t(`and ${rest.length - n} more`, `και άλλα ${rest.length - n}`))); draw(MOST);
      fill(body, say(q.ask === 'opposite' ? t(`The opposite of “${r.word}”`, `Το αντίθετο του «${r.word}»`) : t(`Other words for “${r.word}”`, `Συνώνυμα του «${r.word}»`)), big(each(r.list.slice(0, 3))), rest.length > 0 && all, source);
    }).catch(() => none(t('Wiktionary did not answer. Search again in a moment.', 'Το Wiktionary δεν απάντησε. Δοκίμασε ξανά σε λίγο.'))); return [/^(?:say|over|every)$/.test(q.ask) ? t('TRANSLATION', 'ΜΕΤΑΦΡΑΣΗ') : q.ask === 'opposite' ? t('OPPOSITE', 'ΑΝΤΙΘΕΤΟ') : t('SYNONYMS', 'ΣΥΝΩΝΥΜΑ'), body];
  },
});
