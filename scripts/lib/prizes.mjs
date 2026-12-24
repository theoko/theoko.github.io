// What the collector of the prizes does with the answers of the Nobel Prize service and of Wikidata. No network here, so tests can import it.
import { NOBEL, OTHERS } from '../../tsearch/prizes.js';

/**
 * What Wikidata lacks or has wrong, found on 24 December 2026 by reading its lists beside others: [prize, year, page in the English Wikipedia, page of the work]. With a minus before the year it is taken out.
 * Football: uefa.com, "History of the Ballon d'Or". Basketball: nba.com, the list of its most valuable players. Cannes: lex.dk. Venice: visit-venice-italy.com, and euronews.com for 2026. Turing: nsf.gov and acm.org. The Oscars: oscars.org, the ceremonies of 1929 and 1985.
 */
export const FIXES = [
  ['oscar-director', 1929, 'Frank Borzage', '7th Heaven (1927 film)'], ['oscar-director', 1929, 'Lewis Milestone', 'Two Arabian Knights'], ['oscar-supporting-actor', 1985, 'Haing S. Ngor', 'The Killing Fields (film)'],
  ['palme', 1951, 'Miracle in Milan'], ['palme', 1954, 'Gate of Hell (film)'], ['palme', 1973, 'Scarecrow (1973 film)'], ['lion', -1965, 'The Battle of Algiers'], ['lion', 1966, 'The Battle of Algiers'], ['lion', 1992, 'The Story of Qiu Ju'], ['lion', 2016, 'The Woman Who Left'], ['lion', 2019, 'Joker (2019 film)'], ['lion', 2026, 'Woman Unknown'],
  ['ballon', 1956, 'Stanley Matthews'], ['ballon', 1960, 'Luis Suárez (footballer, born 1935)'], ['ballon', 1962, 'Josef Masopust'], ['ballon', 1963, 'Lev Yashin'], ['ballon', 1964, 'Denis Law'], ['ballon', 1965, 'Eusébio'], ['ballon', 1968, 'George Best'], ['ballon', 1969, 'Gianni Rivera'], ['ballon', 1970, 'Gerd Müller'], ['ballon', 1972, 'Franz Beckenbauer'], ['ballon', 1976, 'Franz Beckenbauer'], ['ballon', 1977, 'Allan Simonsen'], ['ballon', 1982, 'Paolo Rossi'], ['ballon', 1986, 'Igor Belanov'], ['ballon', 1990, 'Lothar Matthäus'], ['ballon', 1995, 'George Weah'], ['ballon', 2016, 'Cristiano Ronaldo'], ['ballon', 2017, 'Cristiano Ronaldo'], ['ballon', -2024, 'Aitana Bonmatí'], ['ballon-women', 2024, 'Aitana Bonmatí'], ['ballon-women', -2022, 'Asisat Oshoala'],
  ['nba-mvp', 1975, 'Bob McAdoo'], ['nba-mvp', 1978, 'Bill Walton'], ['nba-mvp', 2023, 'Joel Embiid'], ['nba-mvp', -2006, 'Kobe Bryant'], ['nba-mvp', -2009, 'Kobe Bryant'], ['turing', 2024, 'Andrew Barto'], ['turing', 2025, 'Charles H. Bennett (physicist)'],
];

const text = (v, max) => (typeof v === 'string' ? v.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, max) : ''), en = v => text(typeof v === 'string' ? v : v?.en, 400), CATEGORY = Object.fromEntries(Object.entries(NOBEL).map(([id, name]) => [name, id]));
const list = json => json?.results?.bindings || [], qid = b => /\/(Q\d+)$/.exec(b?.value || '')?.[1] || '', page = b => { try { const m = /^https:\/\/en\.wikipedia\.org\/wiki\/(.+)$/.exec(b?.value || ''); return m ? decodeURIComponent(m[1]).replace(/_/g, ' ') : ''; } catch { return ''; } };

/** The laureates of one answer of api.nobelprize.org/2.1/laureates: [{ name, wiki, prizes: [{ id, year, why, how }] }]. `how` says that a prize was declined, or that its winner was kept from it. */
export function laureates(json) {
  return (json?.laureates || []).map(l => ({ name: en(l.knownName) || en(l.orgName) || en(l.fullName), wiki: /^Q\d+$/.test(l.wikidata?.id) ? l.wikidata.id : '', prizes: (l.nobelPrizes || []).map(p => ({ id: CATEGORY[en(p.category)], year: +p.awardYear, why: en(p.motivation).replace(/^[“"]|[”"]$/g, ''), how: /^(?:declined|restricted)$/.test(p.prizeStatus) ? p.prizeStatus : '' })).filter(p => p.id && p.year > 1900 && p.year < 2100) })).filter(l => l.name && l.prizes.length);
}

const bare = s => s.replace(/\s*\([^)]*\)$/, '');
/** The question for the numbers of some pages of the English Wikipedia, and its answer: title => { wiki, name }. */
export const pagesQuery = titles => `SELECT ?x ?xLabel ?name WHERE { VALUES ?name { ${titles.map(t => JSON.stringify(t) + '@en').join(' ')} } ?page schema:name ?name ; schema:isPartOf <https://en.wikipedia.org/> ; schema:about ?x . SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul" } }`;
export const pagesFound = json => new Map(list(json).map(b => [text(b.name?.value, 200), { wiki: qid(b.x), name: bare(text(b.xLabel?.value, 160)) }]).filter(([t, o]) => t && o.wiki && !/^Q\d+$/.test(o.name)));
/** The winners of one prize with its corrections. found: what pagesFound() gave. One that was not found stands with its name, and with its page when the title is surely one, with something in brackets. */
export function fixed(id, won, found, fixes = FIXES) {
  const l = [...won], as = t => found.get(t) || { wiki: '', name: bare(t), page: t === bare(t) ? '' : t }, is = (w, x) => (x.wiki ? w.wiki === x.wiki : w.name === x.name);
  for (const [prize, year, page, work] of fixes) { if (prize !== id) continue; const x = as(page), at = l.findIndex(w => is(w, x) && w.year === Math.abs(year)); if (year < 0) { if (at >= 0) l.splice(at, 1); } else if (at < 0) l.push({ ...x, year, of: work ? [as(work)] : [] }); }
  return l.sort((a, b) => a.year - b.year);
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
    const wiki = qid(b.x), name = bare(text(b.xLabel?.value, 160)); if (!wiki || !name || name === wiki || !fits(wiki)) continue; const n = oscars && +/^(\d+)(?:st|nd|rd|th) Academy Awards/.exec(b.editionLabel?.value || '')?.[1], year = (n && ceremony(n)) || +/^(\d{4})-/.exec(b.date?.value || '')?.[1] || 0; if (!year) { lost.add(wiki); continue; }
    const key = `${wiki}|${year}`, o = won.get(key) || { wiki, name, year, of: [] }, of = qid(b.of), work = bare(text(b.ofLabel?.value, 160)); won.set(key, o); if (of && work && work !== of && !o.of.some(x => x.wiki === of)) o.of.push({ wiki: of, name: work });
  }
  for (const w of lost) if (![...won.values()].some(x => x.wiki === w)) left++; return { won: [...won.values()].sort((a, b) => a.year - b.year || a.name.localeCompare(b.name)), left };
}

/**
 * The file of the page. things: [name, Greek name or 0, title of its page when it differs or 0, citizenships], the last ones left out where there is nothing. prizes: id => [[year, thing, why or the works, how]].
 * nobel: what laureates() gives. others: id => what winners() gives. more: what details() gives.
 */
export function pack(nobel, others, more) {
  const things = [], at = new Map(), prizes = {}, thing = (wiki, name, known) => { const key = wiki || name; if (at.has(key)) return at.get(key); const d = more.get(wiki), page = d?.page || known || 1, row = [name, (d?.el !== name && d?.el) || 0, page === name ? 0 : page, d?.lands?.join('|') || 0]; while (row.length > 1 && !row.at(-1)) row.pop(); at.set(key, things.length); return things.push(row) - 1; };
  for (const id of Object.keys(NOBEL)) prizes[id] = nobel.flatMap(l => l.prizes.filter(p => p.id === id).map(p => [p, l])).sort(([a], [b]) => a.year - b.year).map(([p, l]) => [p.year, thing(l.wiki, l.name), p.why, ...(p.how ? [p.how] : [])]);
  for (const id of Object.keys(OTHERS)) if (others[id]?.length) prizes[id] = others[id].map(w => [w.year, thing(w.wiki, w.name, w.page), ...(w.of.length ? [w.of.map(o => thing(o.wiki, o.name, o.page))] : [])]);
  return { things, prizes };
}
