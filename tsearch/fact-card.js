// "capital of Italy": the card with the one fact that a search asks for. facts.js has the rules, this file asks Wikipedia and Wikidata and draws.
import { h, fill, safeUrl } from '../assets/lib/dom.js';
import { fact } from './compare.js';
import { sentences } from './engine.js';
import { api, among, look } from './compare-card.js';
import { LAND, TRAITS } from './traits.js';
import { PROPS, WORKS, asked, called, needs, nearly, same, stays, subjects, told } from './facts.js';
import { dated, greekDate } from './spans.js';

const bare = t => t.replace(/\s*\([^)]*\)$/, ''), isGreek = s => /\p{Script=Greek}/u.test(s), ext = { target: '_blank', rel: 'noopener' }, MOST = 6;
/** The Wikipedia pages that the name can mean: those of the index, or the most read one that is called just that. */
export async function pages(a, own) {
  if (a.earth) return look('en', ['Earth']); if (own.length) return (await look('en', own.map(d => d.t))).filter(Boolean);
  const wiki = isGreek(a.name) ? 'el' : 'en', [p] = await look(wiki, [a.name[0].toUpperCase() + a.name.slice(1)]); if (p) return [p]; return (await among(wiki, a.name, '')).filter(p => same(p.title, a.name) && p.id).sort((x, y) => y.read - x.read).slice(0, 1);
}
/** The works of that name, the most read one first, for a question that only a work answers. full: the title says which one it is. */
async function works(a, seen) {
  const kind = WORKS[a.p[0]]; if (kind == null || a.earth) return []; const el = isGreek(a.name), l = await among(el ? 'el' : 'en', a.name, el && kind === 'film' ? 'ταινία' : kind);
  return [...new Map(l.filter(p => p.id && !seen.has(p.id) && same(p.title, a.name)).map(p => [p.id, { ...p, full: true }])).values()].sort((x, y) => y.read - x.read).slice(0, 3);
}
/** The first subject with an answer: { page, fact, names }, or null when Wikidata has none. */
export async function solve(a, own, lang, today, near = null) {
  const l = await pages(a, own), land = LAND.has(a.p[0]) ? landOf(l.find(p => p?.id)).catch(() => []) : null; return (await oneOf(l, a, lang, today)) || (await oneOf(await works(a, new Set(l.map(p => p?.id))), a, lang, today)) || (near ? oneOf(await look('en', [near.t]), a, lang, today) : null) || (land ? oneOf(await land, a, lang, today) : null);
}
/** The country that a town or an island is in, for what holds for the whole country. */
async function landOf(page) {
  if (!page) return []; const { claims } = await api('www.wikidata.org', { action: 'wbgetclaims', entity: page.id, property: 'P17' }), ids = (fact(claims, ['P17', '', 'i'])?.ids || []).filter(i => i !== page.id); if (ids.length !== 1) return [];
  const { entities } = await api('www.wikidata.org', { action: 'wbgetentities', ids: ids[0], props: 'sitelinks', sitefilter: 'enwiki' }), t = entities?.[ids[0]]?.sitelinks?.enwiki?.title; return t ? (await look('en', [t])).filter(Boolean).map(p => ({ ...p, land: true })) : [];
}
async function oneOf(l, a, lang, today) {
  for (const page of l) if (page?.id) for (const p of a.p) {
    const claims = Object.assign({}, ...(await Promise.all(needs(p).map(property => api('www.wikidata.org', { action: 'wbgetclaims', entity: page.id, property })))).map(j => j.claims || {})), fact = told(claims, p, lang, today, page.id); if (!fact) continue; if (!fact.ids) return { page, fact, names: [] };
    const ids = fact.ids.slice(0, MOST), { entities } = await api('www.wikidata.org', { action: 'wbgetentities', ids: ids.join('|'), props: 'labels|sitelinks', languages: lang === 'el' ? 'el|en|mul' : 'en|mul', sitefilter: 'enwiki' }), names = called(entities, ids, lang); if (names.length) return { page, fact, names, more: fact.ids.length - names.length };
  }
  return null;
}
const kept = new Map(), once = (key, ask) => { if (!kept.has(key)) kept.set(key, ask().catch(e => { kept.delete(key); throw e; })); return kept.get(key); };

/** Who the pages of the index name themselves, for "goddess of wisdom" and for when Wikidata is silent: { names, first }, or null when no page says it clearly. `by` is what engine.search found. */
export const clear = by => { const l = (by || []).filter(x => x.v >= 0.9).slice(0, 3); return l.length ? { names: l.map(x => x.d), first: l[0] } : null; };
/** The inside of the card for them: the names, the sentence that says so, word for word, and the page where it stands. */
function named({ names, first }, query, open, el, silent) {
  return [h('div', { class: 'ov-label' }, el ? 'ΑΠΑΝΤΗΣΗ' : 'ANSWER'), h('p', { class: 'fact-of' }, query), h('p', { class: `fact-is${names.length > 2 ? ' many' : ''}` }, names.map((d, i) => [i > 0 && ', ', h('a', open(d), (el && d.e) || bare(d.t))])), h('p', { class: 'fact-said', lang: 'en' }, first.s),
    h('div', { class: 'ov-note' }, silent && (el ? 'Τα Wikidata δεν απάντησαν. ' : 'Wikidata did not answer. '), el ? 'Η πρόταση είναι από τη σελίδα ' : 'The sentence is from the Wikipedia page ', h('a', open(first.from), bare(first.from.t)), el ? ' της Wikipedia.' : '.', names.length > 1 && (el ? ' Ίσως υπάρχουν κι άλλοι.' : ' There may be others.'))];
}
/** The same for a day that the first sentence of a page gives in brackets. */
const spoken = ({ text, s, from }, a, open, el, silent) => [h('div', { class: 'ov-label' }, el ? 'ΑΠΑΝΤΗΣΗ' : 'ANSWER'), h('p', { class: 'fact-of' }, `${(el && from.e) || bare(from.t)} · ${PROPS[a.p[0]][el ? 2 : 1]}`), h('p', { class: 'fact-is' }, el ? greekDate(text) : text), h('p', { class: 'fact-said', lang: 'en' }, s),
  h('div', { class: 'ov-note' }, silent && (el ? 'Τα Wikidata δεν απάντησαν. ' : 'Wikidata did not answer. '), el ? 'Η πρόταση είναι από τη σελίδα ' : 'The sentence is from the Wikipedia page ', h('a', open(from), bare(from.t)), el ? ' της Wikipedia.' : '.')];
/** The card for a search that Wikidata is not asked about, from the pages of the index alone, or null. */
export function whoCard(by, query, open) { const c = clear(by), el = isGreek(query); return c && h('div', { class: 'overview fact', lang: el ? 'el' : 'en' }, named(c, query, open, el)); }

/** The card for a search that asks for one fact, or null. open(doc) gives the attributes of a link to a page of the index, follow(doc) hears which page of the index the answer is, or is about. found() gives what the pages of the index say about it, for when Wikidata has nothing. other() makes what stands there when nobody knows the answer, or the card goes away. */
export function factCard(engine, query, { open, follow, found = () => null, other = () => null }) {
  const a = asked(query), own = a && (a.earth ? [] : subjects(engine, a, query)); if (!a || !own) return null; const lang = isGreek(query) ? 'el' : 'en', el = lang === 'el', today = new Date().toLocaleDateString('en-CA');
  const box = h('div', { class: 'overview fact', lang, 'aria-live': 'polite' }, h('div', { class: 'ov-label' }, el ? 'ΑΠΑΝΤΗΣΗ' : 'ANSWER'), h('div', { class: 'ov-note asks', role: 'status' }, el ? 'Ρωτάω τα Wikidata…' : 'Asking Wikidata…')), find = t => t && engine.docs.find(d => d.t === t && !d.note && !d.own);
  const link = n => { const d = find(n.title), url = n.title && safeUrl(`https://en.wikipedia.org/wiki/${encodeURIComponent(n.title.replace(/ /g, '_'))}`); return d ? h('a', open(d), n.name) : url ? h('a', { href: url, ...ext }, n.name) : n.name; };
  let close; const near = () => (close === undefined ? (close = own.length ? null : nearly(engine, a)) : close), first = () => clear(found()) || dated(a, own[0] || near()), tell = (x, silent) => fill(box, x.names ? named(x, query, open, el, silent) : spoken(x, a, open, el, silent));
  // “The population of Greece” is about Greece from the start, and not about the exchange of populations of 1923.
  if (own[0] && stays(a)) setTimeout(() => follow(own[0]));
  once(`${lang}|${query}`, () => solve(a, own, lang, today, near())).then(r => {
    if (!r) { const c = first(); if (c) return tell(c); const x = other(); return x ? box.replaceWith(x) : box.remove(); } const { page, fact, names, more } = r, sub = own.find(d => d.t === page.title) || (!own.length && !page.full && page.wiki === 'en' && find(page.title)) || (a.earth && find(page.title)) || undefined, about = (el && (sub || (page.land && find(page.title)))?.e) || (page.full ? page.title : bare(page.title)), one = names.length === 1 && fact.p !== 'where' && find(names[0].title), said = one && sentences(one.b)[0], pic = h('div', { class: 'fact-pic' });
    fill(box, h('div', { class: 'ov-label' }, el ? 'ΑΠΑΝΤΗΣΗ' : 'ANSWER'), h('div', { class: 'fact-in' }, h('div', {}, h('p', { class: 'fact-of' }, `${about} · ${fact.label}`), h('p', { class: `fact-is${names.length > 2 ? ' many' : ''}` }, names.length ? [names.map((n, i) => [i > 0 && ', ', link(n)]), more > 0 && (el ? ` και ${more} ακόμη` : ` and ${more} more`)] : fact.text, fact.note && !fact.said && h('small', {}, ` ${fact.note}`)), (fact.said || fact.old) && h('p', { class: 'fact-said' }, fact.old || fact.note), said && h('p', { class: 'fact-said', lang: 'en' }, said)), pic),
      h('div', { class: 'ov-note' }, el ? 'Από τα ' : 'From ', h('a', { href: `https://www.wikidata.org/wiki/${page.id}${/^P/.test(fact.p) ? '#' + fact.p : ''}`, ...ext }, `Wikidata: ${bare(page.title)}`), el ? ' (CC0), μόλις τώρα.' : ' (CC0), asked just now.', fact.at && [' ', h('a', { href: `https://www.openstreetmap.org/?mlat=${fact.at[0].toFixed(4)}&mlon=${fact.at[1].toFixed(4)}#map=8/${fact.at[0].toFixed(4)}/${fact.at[1].toFixed(4)}`, ...ext }, el ? 'Στον χάρτη του OpenStreetMap' : 'On the map of OpenStreetMap')]));
    const its = sub || (page.wiki === 'en' && find(page.title)), lead = fact.p in TRAITS ? its || one : one || its; if (lead) follow(lead);
    const t = names.length === 1 ? names[0].title : !names.length && page.wiki === 'en' ? page.title : ''; if (t === page.title) show(page.src); else if (t) look('en', [t]).then(([p]) => show(p?.src), () => {}); function show(src) { const u = src && safeUrl(src); if (u) fill(pic, h('img', { src: u, alt: '', referrerpolicy: 'no-referrer', onerror: () => fill(pic) })); }
  }, () => { const c = first(); if (c) return tell(c, true); fill(box, h('div', { class: 'ov-label' }, el ? 'ΑΠΑΝΤΗΣΗ' : 'ANSWER'), h('div', { class: 'ov-note' }, el ? 'Τα Wikidata δεν απάντησαν. Δοκίμασε ξανά σε λίγο.' : 'Wikidata did not answer. Search again in a moment.')); });
  return box;
}
