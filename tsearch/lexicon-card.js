// The card for "synonyms of happy" and "hello in Greek". lexicon.js reads the search and the pages, this file asks Wiktionary and draws.
import { h, fill, getJson } from '../assets/lib/dom.js';
import { found, langName, pagesFor } from './lexicon.js';

const MOST = 18, kept = new Map();
/** The text of these pages of Wiktionary by the names that were asked for. */
function read(titles) {
  const key = titles.join('|'); if (!kept.has(key)) { const p = getJson('https://en.wiktionary.org/w/api.php?' + new URLSearchParams({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', redirects: '1', titles: key, format: 'json', formatversion: '2', origin: '*' }), { timeout: 9000 }).then(j => { const { pages = [], normalized = [], redirects = [] } = j?.query || {}, by = new Map(pages.map(p => [p.title, p.revisions?.[0]?.slots?.main?.content || ''])), to = (l, t) => l.find(x => x.from === t)?.to || t; return new Map(titles.map(t => [t, by.get(to(redirects, to(normalized, t))) || ''])); }); p.catch(() => kept.delete(key)); kept.set(key, p); } return kept.get(key);
}
export const lexiconCard = ({ gone, say, big, note, link }) => ({
  lexicon: (q, box, go) => {
    const body = h('div', {}, say('Asking Wiktionary…')), none = text => (q.sure ? fill(body, say(text)) : gone(box)); box.hidden = !q.sure; read(pagesFor(q.word, q.ask)).then(pages => {
      const r = found(q, pages); if (!r) return none(q.ask === 'say' ? `Wiktionary has no ${langName(q.code)} word for “${q.word}”.` : `Wiktionary names no ${q.ask === 'opposite' ? 'opposite' : 'other word'} for “${q.word}”.`); box.hidden = false; const source = note('From ', link('https://en.wiktionary.org/wiki/' + encodeURIComponent(r.word.replace(/ /g, '_')), 'Wiktionary'), ' (', link('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0'), ').');
      if (r.meanings) { const shown = ({ w, tr }) => [h('span', { lang: q.code === 'cmn' ? 'zh' : q.code }, w), tr && h('small', {}, ` ${tr}`)], many = l => l.map((x, i) => [i > 0 && ', ', shown(x)]), [first, ...rest] = r.meanings; return fill(body, say(`“${r.word}” in ${langName(q.code)}`), big(many(first.words.slice(0, 4))), first.gloss && say(first.gloss), rest.length > 0 && h('div', { class: 'in-word' }, h('ol', {}, rest.slice(0, 5).map(m => h('li', {}, many(m.words.slice(0, 4)), m.gloss && h('small', {}, ` ${m.gloss}`))))), source); }
      const each = l => l.map((w, i) => [i > 0 && ', ', h('button', { class: 'linkish', type: 'button', title: `What “${w}” means`, onclick: () => go(`meaning of ${w}`) }, w)]), rest = r.list.slice(3), all = h('div', { class: 'in-say' }), draw = n => fill(all, each(rest.slice(0, n)), rest.length > n && [' ', h('button', { class: 'linkish', type: 'button', onclick: () => draw(rest.length) }, `and ${rest.length - n} more`)]); draw(MOST);
      fill(body, say(q.ask === 'opposite' ? `The opposite of “${r.word}”` : `Other words for “${r.word}”`), big(each(r.list.slice(0, 3))), rest.length > 0 && all, source);
    }).catch(() => none('Wiktionary did not answer. Search again in a moment.')); return [q.ask === 'say' ? 'TRANSLATION' : q.ask === 'opposite' ? 'OPPOSITE' : 'SYNONYMS', body];
  },
});
