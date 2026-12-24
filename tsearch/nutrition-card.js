// The card for "calories in a banana". nutrition.js reads the search and the table, this file asks Wikipedia and draws.
import { h, fill } from '../assets/lib/dom.js';
import { pagesOf } from './compare.js';
import { api } from './compare-card.js';
import { greekNumber } from './facts.js';
import { PARTS, found, neat, nutrition, titles } from './nutrition.js';

const isGreek = s => /\p{Script=Greek}/u.test(s), ext = { target: '_blank', rel: 'noopener' }, REST = ['energy', 'protein', 'fat', 'carbs', 'sugars', 'fiber'], kept = new Map(), once = (key, ask) => { if (!kept.has(key)) kept.set(key, ask().catch(e => { kept.delete(key); throw e; })); return kept.get(key); };
/** The texts of these pages of the English Wikipedia, by title and in this order. A page that two names lead to comes once. */
async function read(names) {
  const { query: q = {} } = await api('en.wikipedia.org', { action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', redirects: '1', titles: names.join('|') }), to = (l, t) => l?.find(x => x.from === t)?.to || t, by = new Map((q.pages || []).map(p => [p.title, p.revisions?.[0]?.slots?.main?.content || '']));
  return new Map(names.map(n => to(q.redirects, to(q.normalized, n))).filter(t => by.get(t)).map(t => [t, by.get(t)]));
}
/** The English page of a food that only the Greek Wikipedia knows under this name. */
const abroad = async name => { const { query: q = {} } = await api('el.wikipedia.org', { action: 'query', prop: 'langlinks', lllang: 'en', redirects: '1', titles: name[0].toUpperCase() + name.slice(1) }); return (q.pages || []).flatMap(p => p.langlinks || []).map(l => l.title).filter(Boolean); };

/** The card for a search about what a food has in it, or null. open(doc) gives the attributes of a link to a page of the index, follow(doc) hears which page it is about. other() makes what stands there when no page has the numbers. */
export function nutritionCard(engine, query, { open, follow = () => {}, other = () => null }) {
  const w = nutrition(query); if (!w) return null; const own = pagesOf(engine, w.food).slice(0, 2); if (!w.sure && (!own.length || pagesOf(engine, query).length)) return null;
  const lang = isGreek(query) ? 'el' : 'en', el = lang === 'el', say = s => (el ? greekNumber(s) : s), head = () => h('div', { class: 'ov-label' }, el ? 'Απάντηση' : 'Answer'), box = h('div', { class: 'overview fact', lang }, head(), h('div', { class: 'ov-note asks', role: 'status' }, el ? 'Ρωτάω τη Wikipedia…' : 'Asking Wikipedia…')), away = () => { const x = other(); return x ? box.replaceWith(x) : box.remove(); };
  if (w.sure && own[0]) setTimeout(() => follow(own[0])); else if (w.sure) box.alone = true;
  once(`${w.part}|${w.food}`, async () => { const names = titles(w.food, [...own.map(d => d.t), ...(isGreek(w.food) && !own.length ? await abroad(w.food) : [])]); return names.length ? found(w.part, await read(names)) : null; }).then(r => {
    if (!r) return away(); const { title, facts } = r, doc = engine.docs.find(d => d.t === title && !d.note && !d.own), grams = facts.per ? w.grams || facts.per : 0, times = grams ? grams / facts.per : 1, amount = part => { const x = facts.of(part); return x && say(`${neat(x.unit === 'kcal' && x.v * times >= 10 ? Math.round(x.v * times) : x.v * times)} ${x.unit}`); }, name = part => PARTS[part].label[el ? 1 : 0], portion = grams ? `${say(neat(grams))} ${el ? 'γρ.' : 'g'}` : facts.portion;
    const rest = REST.filter(p => p !== w.part && facts.of(p)), url = `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`, kj = w.part === 'energy' && say(`${neat(facts.of('energy').v * 4.184 * times)} kJ`);
    fill(box, head(), h('p', { class: 'fact-of' }, `${(el && doc?.e) || title.replace(/\s*\([^)]*\)$/, '')} · ${name(w.part)}`), h('p', { class: 'fact-is' }, amount(w.part), h('small', {}, ` ${el ? 'σε' : 'in'} ${portion}${kj ? `, ${kj}` : ''}`)), rest.length > 0 && h('p', { class: 'fact-said' }, rest.map(p => `${name(p)} ${amount(p)}`).join(' · ')),
      h('div', { class: 'ov-note' }, facts.name && (el ? ['Για: ', h('span', { lang: 'en' }, facts.name), '. '] : `For ${facts.name}. `), el ? 'Από τον πίνακα της σελίδας ' : 'From the table on the page ', doc ? h('a', open(doc), title) : h('a', { href: url, ...ext }, title), el ? ' της ' : ' of ', h('a', { href: url, ...ext }, 'Wikipedia'), ' (', h('a', { href: 'https://creativecommons.org/licenses/by-sa/4.0/', ...ext }, 'CC BY-SA 4.0'), el ? '), μόλις τώρα.' : '), asked just now.'));
    if (!w.sure && doc) follow(doc);
  }, () => (w.sure ? fill(box, head(), h('div', { class: 'ov-note' }, el ? 'Η Wikipedia δεν απάντησε. Δοκίμασε ξανά σε λίγο.' : 'Wikipedia did not answer. Search again in a moment.')) : away()));
  return box;
}
