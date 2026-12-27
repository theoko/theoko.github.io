// "which countries use the euro": the card with a list of things. lists.js reads the search and writes the question, this file asks Wikidata and draws.
import { h, fill, getJson, safeUrl } from '../assets/lib/dom.js';
import { SAY, pagesOf } from './compare.js';
import { look } from './compare-card.js';
import { pages } from './fact-card.js';
import { greekNumber, nearly } from './facts.js';
import { KINDS, called, rows, sparql, wanted } from './lists.js';

const MOST = 24, isGreek = s => /\p{Script=Greek}/u.test(s), bare = t => t.replace(/\s*\([^)]*\)$/, ''), ext = { target: '_blank', rel: 'noopener' }, SERVICE = 'https://query.wikidata.org/sparql';
/** What makes the first one the first, said when somebody asks for one. */
const BY = { city: ['By population.', 'Με βάση τον πληθυσμό.'], island: ['By area.', 'Με βάση την έκταση.'], lake: ['By area.', 'Με βάση την έκταση.'], river: ['By their whole length.', 'Με βάση όλο το μήκος τους.'], mountain: ['By height.', 'Με βάση το ύψος.'], volcano: ['By height.', 'Με βάση το ύψος.'] };
const LINK = { dial: ['Calling code', 'Κωδικός κλήσης'], use: ['Currency', 'Νόμισμα'], speak: ['Official language', 'Επίσημη γλώσσα'], with: ['With', 'Με'] };
/** The first page of that name with something on the list: { page, list, ask }, or null. */
export async function solve(w, own, lang, near = null) {
  if (w.rel === 'dial') { const ask = sparql(w, '', lang), list = rows(await getJson(`${SERVICE}?` + new URLSearchParams({ query: ask, format: 'json' }), { timeout: 30000, headers: { accept: 'application/sparql-results+json' } })); return list.length ? { page: { title: w.name }, list, ask } : null; }
  const a = { name: called(w), earth: false, p: [] }, tried = new Set(), l = await pages(a, own).catch(() => []), from = async l => { for (const page of l) { if (!page?.id || tried.has(page.id)) continue; tried.add(page.id); const ask = sparql(w, page.id, lang), list = rows(await getJson(`${SERVICE}?` + new URLSearchParams({ query: ask, format: 'json' }), { timeout: 30000, headers: { accept: 'application/sparql-results+json' } })); if (list.length) return { page, list, ask }; } return null; };
  return (await from(l)) || (near ? from(await look('en', [near.t])) : null);
}
const kept = new Map(), once = (key, ask) => { if (!kept.has(key)) kept.set(key, ask().catch(e => { kept.delete(key); throw e; })); return kept.get(key); };

/** The card for a search that wants a list, or null. open(doc) gives the attributes of a link to a page of the index. The card goes away when nothing is on the list. follow(doc) hears which page of the index it is about. */
export function listCard(engine, query, { open, follow = () => {}, other = () => null }) {
  const w = wanted(query); if (!w) return null; const k = KINDS[w.kind], dial = w.rel === 'dial', own = dial ? [] : pagesOf(engine, called(w)).slice(0, 2), near = dial || own.length ? null : nearly(engine, { name: called(w) }), lang = isGreek(query) ? 'el' : 'en', el = lang === 'el', head = () => h('div', { class: 'ov-label' }, el ? 'Απάντηση' : 'Answer');
  const box = h('div', { class: 'overview fact', lang }, head(), h('div', { class: 'ov-note asks', role: 'status' }, el ? 'Ρωτάω τα Wikidata…' : 'Asking Wikidata…')), find = t => t && engine.docs.find(d => d.t === t && !d.note && !d.own), away = () => { const x = other(); return x ? box.replaceWith(x) : box.remove(); };
  const link = n => { const d = find(n.title), url = n.title && safeUrl(`https://en.wikipedia.org/wiki/${encodeURIComponent(n.title.replace(/ /g, '_'))}`); return d ? h('a', open(d), n.name) : url ? h('a', { href: url, ...ext }, n.name) : n.name; }, size = n => { const s = n.size != null && k.sort ? SAY[k.sort[1]](n.size) : ''; return s && h('small', {}, ` ${el ? greekNumber(s) : s}`); };
  // The states of America are about the United States, and not about the city that has most of the words.
  if (own[0]) setTimeout(() => follow(own[0]));
  box.alone = !own.length && !near; // no page here is about it, so there is no overview either
  once(`${lang}|${query}`, () => solve(w, own, lang, near)).then(r => {
    if (!r || (w.nth && !r.list[w.nth - 1])) return away(); const { page, list, ask } = r, sub = find(page.title), about = (el && sub?.e) || bare(page.title), name = (LINK[w.rel] || [])[el ? 1 : 0], many = list.length, all = h('p', { class: 'fact-said' }), draw = n => fill(all, list.slice(0, n).map((x, i) => [i > 0 && ', ', link(x), size(x)]), many > n && [' ', h('button', { class: 'linkish', type: 'button', onclick: () => draw(many) }, el ? `και άλλα ${many - n}` : `and ${many - n} more`)]); draw(MOST);
    fill(box, head(), h('p', { class: 'fact-of' }, `${k.label[el ? 1 : 0]} · ${name ? name + ': ' : ''}${about}`), w.count && h('p', { class: 'fact-is' }, String(many)), w.nth && h('p', { class: 'fact-is' }, link(list[w.nth - 1])), all,
      h('div', { class: 'ov-note' }, el ? 'Από τα ' : 'From ', h('a', { href: `https://query.wikidata.org/#${encodeURIComponent(ask)}`, ...ext }, 'Wikidata'), el ? ' (CC0), μόλις τώρα. ' : ' (CC0), asked just now. ', w.nth ? `${BY[w.kind][+el]} ${w.kind === 'river' ? (el ? 'Μετράνε και όσα μόνο περνούν από εκεί. ' : 'Rivers that only pass through count as well. ') : ''}` : w.big ? (el ? 'Τα μεγαλύτερα πρώτα. ' : 'The largest first. ') : el ? 'Τα πιο γνωστά πρώτα. ' : 'The best known first. ', el ? 'Ο κατάλογος έχει ό,τι έχουν γράψει εκεί και μπορεί να λείπει κάτι.' : 'The list has what is written there, and something may be missing.'));
  }, away);
  return box;
}
