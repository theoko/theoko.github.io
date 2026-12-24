// The card for "wingspan of the albatross" and every other fact that only Wikidata has a name for. anyfact.js has the rules, this file asks and draws.
import { h, safeUrl } from '../assets/lib/dom.js';
import { pagesOf } from './compare.js';
import { api, look } from './compare-card.js';
import { called } from './facts.js';
import { cuts, properties, trivial, value } from './anyfact.js';

const bare = t => t.replace(/\s*\([^)]*\)$/, ''), ext = { target: '_blank', rel: 'noopener' }, greek = s => /\p{Script=Greek}/u.test(s), data = o => api('www.wikidata.org', o), MOST = 6;
const kept = new Map(), once = (key, ask) => { if (!kept.has(key)) kept.set(key, ask().catch(e => { kept.delete(key); throw e; })); return kept.get(key); };
/** The facts of that name. Wikidata finds them by how their names begin, so when none is called just so, the other names of the found ones are read too. */
const facts = (noun, lang) => once(`p|${lang}|${noun}`, async () => {
  const { search = [] } = await data({ action: 'wbsearchentities', type: 'property', search: noun, language: lang, uselang: lang, limit: '7' }), l = properties(search, noun); if (l.length || !search.length) return l;
  const { entities = {} } = await data({ action: 'wbgetentities', ids: search.slice(0, 5).map(p => p.id).join('|'), props: 'aliases', languages: lang }); return properties(search.flatMap(p => (entities[p.id]?.aliases?.[lang] || []).map(a => ({ ...p, match: { text: a.value } }))), noun);
});
/** What Wikidata says to a search that names a fact and its subject: { page, prop, v, names, unit, own }, or null. common: pages write the words side by side, so they are one thing and no question. */
export const anyFact = (engine, query, common = false) => once(`q|${common}|${query}`, async () => {
  const lang = greek(query) ? 'el' : 'en', l = cuts(query).filter(c => !(c.loose && common)).map(c => ({ ...c, own: pagesOf(engine, c.name).slice(0, 2) })), known = l.filter(c => c.own.length), tried = known.length ? known : l.filter(c => !c.loose);
  for (const c of tried.slice(0, 2)) {
    const props = await facts(c.noun, lang); if (!props.length) continue; const pages = (await look(c.own.length ? 'en' : lang, c.own.length ? c.own.map(d => d.t) : [c.name[0].toUpperCase() + c.name.slice(1)])).filter(p => p?.id);
    for (const page of pages) for (const prop of props) {
      const { claims } = await data({ action: 'wbgetclaims', entity: page.id, property: prop.id }), v = value(claims, prop, lang, new Date().toLocaleDateString('en-CA')); if (!v) continue; const ids = [...(v.ids || []).slice(0, MOST), ...(v.unit ? [v.unit] : [])]; if (!ids.length) return { page, prop, v, names: [], unit: '', own: c.own.find(d => d.t === page.title) };
      const { entities } = await data({ action: 'wbgetentities', ids: ids.join('|'), props: 'labels|sitelinks', languages: `${lang}|en|mul`, sitefilter: 'enwiki' }), names = called(entities, ids, lang); if (!names.length || trivial(names, query)) continue; return { page, prop, v, names: v.unit ? [] : names, unit: v.unit ? names[0].name : '', own: c.own.find(d => d.t === page.title) };
    }
  }
  return null;
});
/** The card of it. open(doc) gives the attributes of a link to a page of the index. */
export function anyFactCard(engine, query, { page, prop, v, names, unit, own }, open) {
  const el = greek(query), link = n => { const d = n.title && engine.docs.find(x => x.t === n.title && !x.note && !x.own), url = n.title && safeUrl(`https://en.wikipedia.org/wiki/${encodeURIComponent(n.title.replace(/ /g, '_'))}`); return d ? h('a', open(d), n.name) : url ? h('a', { href: url, ...ext }, n.name) : n.name; }, more = (v.ids?.length || 0) - names.length;
  return h('div', { class: 'overview fact', lang: el ? 'el' : 'en' }, h('div', { class: 'ov-label' }, el ? '✦ ΑΠΑΝΤΗΣΗ' : '✦ ANSWER'), h('p', { class: 'fact-of' }, `${(el && own?.e) || bare(page.title)} · ${prop.label}`),
    h('p', { class: `fact-is${names.length > 2 ? ' many' : ''}` }, names.length ? [names.map((n, i) => [i > 0 && ', ', link(n)]), more > 0 && (el ? ` και άλλα ${more}` : ` and ${more} more`)] : unit ? `${v.text} ${unit}` : v.text, v.note && h('small', {}, ` ${v.note}`)), v.old && h('p', { class: 'fact-said' }, v.old),
    h('div', { class: 'ov-note' }, el ? 'Από τα ' : 'From ', h('a', { href: `https://www.wikidata.org/wiki/${page.id}#${prop.id}`, ...ext }, `Wikidata: ${bare(page.title)}`), el ? ` (CC0), μόλις τώρα. Εκεί λέγεται «${prop.label}».` : ` (CC0), asked just now. It is called “${prop.label}” there.`));
}
