// The card for "16th president of the United States" and "πρωθυπουργοί της Ελλάδας". office.js reads the search and finds the answer, this file asks Wikidata and draws.
import { h, fill, getJson } from '../assets/lib/dom.js';
import { answerOffice, headOf, known, names, others, rows, sparql, split, terms, titleOf, within, years } from './office.js';

const SERVICE = 'https://query.wikidata.org/sparql', FIRST = 12, kept = new Map(), once = (key, ask) => { if (!kept.has(key)) kept.set(key, ask().catch(e => { kept.delete(key); throw e; })); return kept.get(key); };
const holders = ask => once(ask, () => getJson(`${SERVICE}?` + new URLSearchParams({ query: ask, format: 'json' }), { timeout: 30000, headers: { accept: 'application/sparql-results+json' } }).then(rows));
/** The items whose name fits, in the order in which Wikidata gives them: [{ id, label }]. */
const search = ([text, language]) => once(`${language}|${text}`, () => getJson('https://www.wikidata.org/w/api.php?' + new URLSearchParams({ action: 'wbsearchentities', search: text, language, uselang: language, type: 'item', limit: 7, format: 'json', origin: '*' }), { timeout: 12000 }).then(r => (r.search || []).filter(x => /^Q\d+$/.test(x.id)).map(x => ({ id: x.id, label: String(x.label || '').toLowerCase() }))));
/** Everybody who held the office: { list, ask }, or null when Wikidata has no such office. Of several things with the name the first one with holders is meant, and others that are called the same belong to it. */
export async function held(q) {
  let ids = known(q); if (ids.length || headOf(q)) { const ask = sparql(q, ids), list = await holders(ask); if (list.length > 1) return { list, ask }; if (ids.length) return null; }
  for (const n of names(q)) {
    const found = await search(n); if (!found.length) continue; const all = await holders(sparql(q, found.map(x => x.id))), size = id => new Set(all.filter(r => r.o === id).map(r => r.id)).size, one = found.find(x => size(x.id) > 1); if (!one) continue;
    ids = found.filter(x => x === one || (x.label === one.label && size(x.id) > 1)).map(x => x.id); return { list: all.filter(r => ids.includes(r.o)), ask: sparql(q, ids) };
  }
  return null;
}
/** { q, l, a, ask }: the question, the terms, the answer and what Wikidata was asked. */
async function solve(q) {
  const r = await held(q), l = r && terms(r.list), a = l && answerOffice(q, l); if (a) return { q, l, a, ask: r.ask };
  const wide = others(q); if (!wide.length) return null; const ask = sparql(q, wide.flatMap(known)), all = await holders(ask);
  for (const w of wide) { const ids = known(w), l2 = terms(all.filter(x => ids.includes(x.o))), a2 = answerOffice(w, l2); if (a2) return { q: w, l: l2, a: a2, ask: sparql(w, ids) }; }
  return null;
}
export const officeCard = ({ gone, say, big, note, link }) => ({
  office: (q, box, go) => {
    const { el } = q, t = (en, gr) => (el ? gr : en), body = h('div', { role: 'status' }, say(t('Asking Wikidata…', 'Ρωτάω τα Wikidata…'))); box.lang = el ? 'el' : 'en'; box.hidden = !q.at && q.role !== 'pope';
    const person = name => h('button', { class: 'linkish', type: 'button', onclick: () => go(name) }, name);
    solve(q).then(r => {
      if (!r) return gone(box); const { a, ask } = r, now = Date.now(), l = split(r.l.filter(x => within(r.q, x)), now).held, list = h('div', { class: 'in-word' }), draw = n => fill(list, a.list.slice(0, n).map(i => say(person(l[i].name), ` ${years(l, i, el, now)}`)), a.list.length > n && h('button', { class: 'linkish', type: 'button', onclick: () => draw(a.list.length) }, t(`and ${a.list.length - n} more`, `και άλλοι ${a.list.length - n}`)));
      box.hidden = false; box.classList.add('sure'); if (a.list.length) draw(FIRST);
      fill(body, say(a.ask), a.answer && big(a.answer, a.small && h('small', {}, ` ${a.small}`)), a.lines.map(x => say(x)), a.list.length > 0 && list, a.id && say(h('button', { class: 'linkish', type: 'button', onclick: () => go(a.answer) }, t(`More about ${a.answer}`, `Περισσότερα: ${a.answer}`))),
        note(a.note && a.note + ' ', t('From ', 'Από τα '), link(`https://query.wikidata.org/#${encodeURIComponent(ask)}`, 'Wikidata'), t(' (CC0), asked just now. Volunteers write it, so a name can be missing.', ' (CC0), μόλις τώρα. Τα γράφουν εθελοντές, οπότε μπορεί να λείπει κάποιος.')));
    }, () => { box.hidden = false; fill(body, say(titleOf(q)), say(t('Wikidata did not answer. Search again in a moment.', 'Τα Wikidata δεν απάντησαν. Ψάξε ξανά σε λίγο.'))); });
    return [t('WHO AND WHEN', 'ΠΟΙΟΣ ΚΑΙ ΠΟΤΕ'), body];
  },
});
