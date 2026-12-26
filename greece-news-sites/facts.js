// What Wikidata knows about a news site besides its place in the order: who owns it, when it began, where it sits, and whether Wikipedia has an article about it. No network and no DOM.
// scripts/greek-news.mjs asks with query() and saves what factsFrom() makes of the answers; the page reads the saved file.
import { hostOf } from './logic.js';
import { flat } from './site.js';

/** Raise this when the shape of the file changes, so that the next run writes it again. */
export const SHAPE = 2;
/** An address is written in many ways: with www or without, with a slash or without. */
const written = d => ['https', 'http'].flatMap(p => ['www.', ''].flatMap(w => ['/', ''].map(s => `<${p}://${w}${d}${s}>`)));
const label = (of, as) => ['el', 'en'].map(l => `OPTIONAL { ${of} rdfs:label ${as}_${l} FILTER(lang(${as}_${l})="${l}") }`).join(' ');
/** The question to Wikidata about a few dozen addresses. An owner whose time has ended does not count, nor one that has died or closed, nor a person that no Wikipedia writes about. */
export const query = domains => `SELECT ?site ?item ?links ?name_el ?name_en ?start ?owner ?owner_el ?owner_en ?seat ?seat_el ?seat_en ?wiki_el ?wiki_en WHERE { VALUES ?site { ${domains.flatMap(written).join(' ')} } ?item wdt:P856 ?site ; wikibase:sitelinks ?links . ${label('?item', '?name')} OPTIONAL { ?item wdt:P571 ?start } OPTIONAL { ?item p:P127 ?s . ?s ps:P127 ?owner . FILTER NOT EXISTS { ?s pq:P582 ?gone } FILTER NOT EXISTS { ?s wikibase:rank wikibase:DeprecatedRank } FILTER NOT EXISTS { ?owner wdt:P570|wdt:P576 ?ended } FILTER NOT EXISTS { ?owner wdt:P31 wd:Q5 ; wikibase:sitelinks 0 } ${label('?owner', '?owner')} } OPTIONAL { ?item wdt:P159 ?seat . ${label('?seat', '?seat')} } OPTIONAL { ?wiki_el schema:about ?item ; schema:isPartOf <https://el.wikipedia.org/> } OPTIONAL { ?wiki_en schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> } }`;

const titleOf = at => { try { return decodeURIComponent(new URL(at).pathname.replace('/wiki/', '')).replace(/_/g, ' '); } catch { return ''; } };
/**
 * { address: { q, year, owners: [[English, Greek]], seat: [English, Greek], el, en } } from the answers, with el and en the titles in the two Wikipedias. What is not known is left out.
 * Two things can share an address, such as a channel and its radio station: the one that is called like the site counts, else the one that more Wikipedias write about.
 */
export function factsFrom(rows, names = new Map()) {
  const items = new Map(); for (const b of rows) {
    const d = hostOf(b.site?.value || ''), q = (b.item?.value || '').match(/Q\d+$/)?.[0]; if (!d || !q) continue; const key = `${d} ${q}`, two = k => [b[`${k}_en`]?.value || b[`${k}_el`]?.value || '', b[`${k}_el`]?.value || b[`${k}_en`]?.value || ''], x = items.get(key) || { d, q, links: +b.links?.value || 0, names: two('name'), year: 0, owners: new Map(), seat: null, el: '', en: '' }; items.set(key, x);
    const y = +(b.start?.value || '').match(/^\d{4}/)?.[0] || 0; if (y && (!x.year || y < x.year)) x.year = y; if (b.owner && two('owner')[0]) x.owners.set(b.owner.value, two('owner')); if (!x.seat && two('seat')[0]) x.seat = two('seat'); if (b.wiki_el) x.el = titleOf(b.wiki_el.value); if (b.wiki_en) x.en = titleOf(b.wiki_en.value);
  }
  const by = new Map(); for (const x of items.values()) by.set(x.d, [...(by.get(x.d) || []), x]);
  return Object.fromEntries([...by].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).map(([d, l]) => {
    const same = x => x.names.some(n => n && flat(n) === flat(names.get(d) || d.replace(/\.[^.]+$/, ''))), x = l.sort((a, b) => same(b) - same(a) || b.links - a.links || (a.q.length - b.q.length || (a.q < b.q ? -1 : a.q > b.q ? 1 : 0)))[0];
    return [d, Object.fromEntries(Object.entries({ q: x.q, year: x.year, owners: [...x.owners.values()].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)), seat: x.seat, el: x.el, en: x.en }).filter(([, v]) => v && (!Array.isArray(v) || v.length)))];
  }));
}

/** Hangs what the saved file knows on the rows of the list: `known` on every site that has something, and the year where the list had none. */
export function withFacts(rows, saved) { for (const r of rows) { const f = saved?.sites?.[r.domain]; if (!f) continue; r.known = f; r.year ||= f.year || 0; } return rows; }
/** The addresses of a site outside of the list: its entry in Wikidata and its articles, as [[name, language, address]]. */
export const pages = r => (r.known ? [['el', 'Greek'], ['en', 'English']].filter(([l]) => r.known[l]).map(([l, name]) => [name, l, `https://${l}.wikipedia.org/wiki/${encodeURIComponent(r.known[l].replace(/ /g, '_'))}`]) : []);
export const entry = r => (r.known ? `https://www.wikidata.org/wiki/${r.known.q}` : '');
/** The other sites that have an owner in common with this one. */
export const kin = (rows, r) => { const own = new Set((r.known?.owners || []).map(o => o[0])); return own.size ? rows.filter(x => x !== r && x.known?.owners?.some(o => own.has(o[0]))) : []; };
