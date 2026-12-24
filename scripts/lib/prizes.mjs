// What the collector of the prizes does with the answers of the Nobel Prize service and of Wikidata. No network here, so tests can import it.
import { NOBEL, OTHERS } from '../../tsearch/prizes.js';

const text = (v, max) => (typeof v === 'string' ? v.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, max) : ''), en = v => text(typeof v === 'string' ? v : v?.en, 400), CATEGORY = Object.fromEntries(Object.entries(NOBEL).map(([id, name]) => [name, id]));
const list = json => json?.results?.bindings || [], qid = b => /\/(Q\d+)$/.exec(b?.value || '')?.[1] || '', page = b => { try { const m = /^https:\/\/en\.wikipedia\.org\/wiki\/(.+)$/.exec(b?.value || ''); return m ? decodeURIComponent(m[1]).replace(/_/g, ' ') : ''; } catch { return ''; } };

/** The laureates of one answer of api.nobelprize.org/2.1/laureates: [{ name, wiki, prizes: [{ id, year, why, how }] }]. `how` says that a prize was declined, or that its winner was kept from it. */
export function laureates(json) {
  return (json?.laureates || []).map(l => ({ name: en(l.knownName) || en(l.orgName) || en(l.fullName), wiki: /^Q\d+$/.test(l.wikidata?.id) ? l.wikidata.id : '', prizes: (l.nobelPrizes || []).map(p => ({ id: CATEGORY[en(p.category)], year: +p.awardYear, why: en(p.motivation).replace(/^[“"]|[”"]$/g, ''), how: /^(?:declined|restricted)$/.test(p.prizeStatus) ? p.prizeStatus : '' })).filter(p => p.id && p.year > 1900 && p.year < 2100) })).filter(l => l.name && l.prizes.length);
}

/** The question for the Greek names, the pages and the citizenships of some things. */
export const detailsQuery = ids => { if (!ids.length || !ids.every(i => /^Q\d+$/.test(i))) throw new Error('Not items'); return `SELECT ?x ?el ?page ?landLabel WHERE { VALUES ?x { ${ids.map(i => 'wd:' + i).join(' ')} } OPTIONAL { ?x rdfs:label ?el FILTER(LANG(?el) = "el") } OPTIONAL { ?page schema:about ?x ; schema:isPartOf <https://en.wikipedia.org/> } OPTIONAL { ?x wdt:P27 ?land } SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul" } }`; };
/** Its answer: number => { el, page, lands }. */
export function details(json) {
  const m = new Map(); for (const b of list(json)) { const id = qid(b.x); if (!id) continue; const o = m.get(id) || { el: '', page: '', lands: [] }, land = text(b.landLabel?.value, 60); m.set(id, o); o.el ||= text(b.el?.value, 120); o.page ||= page(b.page); if (land && !/^Q\d+$/.test(land) && !o.lands.includes(land)) o.lands.push(land); } return m;
}

/** The question for everything that got a prize, with the year, the work it was for and the ceremony. */
export const winnersQuery = title => `SELECT ?x ?xLabel ?date ?of ?ofLabel ?editionLabel ?kindLabel WHERE { ?article schema:about ?prize ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ${JSON.stringify(title)}@en . ?x p:P166 ?s . ?s ps:P166 ?prize ; wikibase:rank ?rank . FILTER(?rank != wikibase:DeprecatedRank) OPTIONAL { ?s pq:P585 ?date } OPTIONAL { ?s pq:P1686 ?of } OPTIONAL { ?s pq:P805 ?edition } OPTIONAL { ?x wdt:P31 ?kind } SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul" } }`;
/** The year in which the Oscars were given for the nth time. There were two ceremonies in 1930 and none in 1933. */
export const ceremony = n => (n > 5 ? 1928 + n : [1929, 1930, 1930, 1931, 1932][n - 1]);
/** Its answer: [{ wiki, name, year, of: [{ wiki, name }] }]. A winner without a year cannot be asked for by year and is counted in `left`. A year that the ceremony contradicts is the one of the ceremony. */
export function winners(json, { only = '', oscars = false } = {}) {
  const kinds = new Map(), won = new Map(); let left = 0; for (const b of list(json)) { const id = qid(b.x); if (id) kinds.set(id, [...(kinds.get(id) || []), text(b.kindLabel?.value, 80)]); }
  const fits = id => { const k = kinds.get(id); return only === 'human' ? k.includes('human') : only === 'film' ? k.some(x => /\bfilm\b/.test(x)) && !k.includes('human') : true; }, lost = new Set();
  for (const b of list(json)) {
    const wiki = qid(b.x), name = text(b.xLabel?.value, 160); if (!wiki || !name || name === wiki || !fits(wiki)) continue; const n = oscars && +/^(\d+)(?:st|nd|rd|th) Academy Awards/.exec(b.editionLabel?.value || '')?.[1], year = (n && ceremony(n)) || +/^(\d{4})-/.exec(b.date?.value || '')?.[1] || 0; if (!year) { lost.add(wiki); continue; }
    const key = `${wiki}|${year}`, o = won.get(key) || { wiki, name, year, of: [] }, of = qid(b.of), work = text(b.ofLabel?.value, 160); won.set(key, o); if (of && work && work !== of && !o.of.some(x => x.wiki === of)) o.of.push({ wiki: of, name: work });
  }
  for (const w of lost) if (![...won.values()].some(x => x.wiki === w)) left++; return { won: [...won.values()].sort((a, b) => a.year - b.year || a.name.localeCompare(b.name)), left };
}

/**
 * The file of the page. things: [name, Greek name or 0, title of its page when it differs or 0, citizenships], the last ones left out where there is nothing. prizes: id => [[year, thing, why or the works, how]].
 * nobel: what laureates() gives. others: id => what winners() gives. more: what details() gives.
 */
export function pack(nobel, others, more) {
  const things = [], at = new Map(), prizes = {}, thing = (wiki, name) => { const key = wiki || name; if (at.has(key)) return at.get(key); const d = more.get(wiki), row = [name, (d?.el !== name && d?.el) || 0, (d?.page !== name && d?.page) || 0, d?.lands?.join('|') || 0]; while (row.length > 1 && !row.at(-1)) row.pop(); at.set(key, things.length); return things.push(row) - 1; };
  for (const id of Object.keys(NOBEL)) prizes[id] = nobel.flatMap(l => l.prizes.filter(p => p.id === id).map(p => [p, l])).sort(([a], [b]) => a.year - b.year).map(([p, l]) => [p.year, thing(l.wiki, l.name), p.why, ...(p.how ? [p.how] : [])]);
  for (const id of Object.keys(OTHERS)) if (others[id]?.length) prizes[id] = others[id].map(w => [w.year, thing(w.wiki, w.name), ...(w.of.length ? [w.of.map(o => thing(o.wiki, o.name))] : [])]);
  return { things, prizes };
}
