// What the collector of the places does with the answers of Wikidata. No network here, so tests can import it.
const list = json => json?.results?.bindings || [], qid = b => /\/(Q\d+)$/.exec(b?.value || '')?.[1] || '', text = b => String(b?.value || '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 60), near = n => Math.round(n * 1000) / 1000;
/** A name without what tells it from another one: "Halki (Greece)". */
const bare = s => s.replace(/\s*\([^)]*\)$/, ''), point = b => { const m = /^Point\((-?[\d.]+(?:E-?\d+)?) (-?[\d.]+(?:E-?\d+)?)\)$/i.exec(b?.value || ''); return m && Math.abs(m[2]) <= 90 && Math.abs(m[1]) <= 180 ? [near(+m[2]), near(+m[1])] : null; };
const NAMES = 'OPTIONAL { ?i rdfs:label ?e0 FILTER(lang(?e0) = "en") } OPTIONAL { ?i rdfs:label ?m0 FILTER(lang(?m0) = "mul") } BIND(COALESCE(?e0, ?m0) AS ?e) OPTIONAL { ?i rdfs:label ?g FILTER(lang(?g) = "el") }', values = ids => `VALUES ?i { ${ids.map(x => `wd:${x}`).join(' ')} }`;
/** Cities that have a page in more than `most` languages, and everything on the map of Greece with more than `greek`. */
export const citiesQuery = most => `SELECT DISTINCT ?i WHERE { ?i wdt:P31/wdt:P279* wd:Q515; wikibase:sitelinks ?s. FILTER(?s > ${most}) }`;
/** Any place with people, on the map and in more than `most` languages: Wikidata counts Miami, Nagasaki and Tromsø as towns, but not as cities. */
export const peopleQuery = most => `SELECT DISTINCT ?i WHERE { ?i wikibase:sitelinks ?s. hint:Prior hint:rangeSafe true. FILTER(?s > ${most}) ?i wdt:P1082 ?p; wdt:P625 ?c }`;
/** The same for one country. */
export const landQuery = (land, most) => `SELECT DISTINCT ?i WHERE { ?i wdt:P17 wd:${land}; wikibase:sitelinks ?s. hint:Prior hint:rangeSafe true. FILTER(?s > ${most}) ?i wdt:P1082 ?p; wdt:P625 ?c }`;
export const greekQuery = greek => `SELECT DISTINCT ?i WHERE { ?i wdt:P17 wd:Q41; wdt:P625 ?c; wikibase:sitelinks ?s. FILTER(?s > ${greek}) }`;
export const ids = json => [...new Set(list(json).map(b => qid(b.i)).filter(Boolean))];
/** Where they are, how many live there and what they are called. only: '' for cities, 'settled' for the Greek ones, 'towns' for the others, where municipalities count too and states and provinces do not. */
const ONLY = { settled: 'FILTER EXISTS { ?i wdt:P31/wdt:P279* wd:Q486972 } ', towns: 'FILTER(EXISTS { ?i wdt:P31/wdt:P279* wd:Q486972 } || EXISTS { ?i wdt:P31/wdt:P279* wd:Q15284 }) FILTER NOT EXISTS { ?i wdt:P31/wdt:P279* wd:Q10864048 } ' };
export const detailsQuery = (l, only) => `SELECT ?i (SAMPLE(?c0) AS ?c) (MAX(?p) AS ?pop) (SAMPLE(?k) AS ?cc) (SAMPLE(?e) AS ?en) (SAMPLE(?g) AS ?el) WHERE { ${values(l)} ?i wdt:P625 ?c0. ${ONLY[only] || ''}OPTIONAL { ?i wdt:P1082 ?p } OPTIONAL { ?i wdt:P17/wdt:P297 ?k0 } BIND(COALESCE(?k0, IF(EXISTS { ?i wdt:P17 wd:Q55 }, "NL", "")) AS ?k) ${NAMES} } GROUP BY ?i`;
export const islandsQuery = greek => `SELECT ?i (SAMPLE(?c0) AS ?c) (MAX(?a) AS ?area) (SAMPLE(?e) AS ?en) (SAMPLE(?g) AS ?el) WHERE { ?i wdt:P17 wd:Q41; wdt:P31/wdt:P279* wd:Q23442; wikibase:sitelinks ?s; wdt:P625 ?c0. FILTER(?s > ${greek}) OPTIONAL { ?i wdt:P2046 ?a } ${NAMES} } GROUP BY ?i ?s ORDER BY DESC(?s)`;
const rough = n => (n > 0 ? +Number(n).toPrecision(2) : 0);
/** What is no town although it counts as one there: "Ruhr Region", "Miami-Dade County". And two ancient places in the Peloponnese that have the people of others there. */
const WIDE = /^(?:County|Canton of|Metropolis of|Metro|Free (?:State|Territory)|North East State|Kurdistan|Kingdom of) |(?: (?:Region|Area|Park|County|Islands|Peninsula|Regional Unit|Province|Prefecture)| Kurdistanê)$|^Greater London$/i, PEOPLE = { 'Pisa GR': 0, 'Elis GR': 0 }, own = s => bare(s).replace(/ (?:Municipality|district)$/, '');
/** [[English, Greek or '', country, latitude, longitude, people]]: Greek is left out when it is the same or missing. */
export const towns = json => list(json).map(b => { const at = point(b.c), en = own(text(b.en)) || bare(text(b.el)), el = bare(text(b.el)).replace(/^(?:Δήμος|Επαρχία) (?=\S+$)/, ''); return at && en && !WIDE.test(en) && [en, el === en ? '' : el, /^[A-Z]{2}$/.test(b.cc?.value) ? b.cc.value : '', ...at, PEOPLE[`${en} ${b.cc?.value}`] ?? rough(b.pop?.value)]; }).filter(Boolean);
/** What Wikidata has wrong: Delos has 3.4 square kilometres there and 351 beside it, taken from a list without the comma. */
const AREA = { Delos: 3.4 };
/** [[English, Greek or '', latitude, longitude, square kilometres]] of the Greek islands from 3 square kilometres on. */
export const islands = json => list(json).map(b => { const at = point(b.c), en = bare(text(b.en)).replace(/ [Ii]sland$/, ''), el = bare(text(b.el)), km = AREA[en] || +(b.area?.value) || 0; return at && en && km >= 3 && [en, el, ...at, Math.round(km)]; }).filter(Boolean);
/** One row for each place: the same name within a few kilometres stands once, with the larger number of people. The largest come first. */
export function once(rows) { const out = []; for (const r of [...rows].sort((a, b) => b[5] - a[5] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))) if (!out.some(o => o[0] === r[0] && Math.abs(o[3] - r[3]) < 0.1 && Math.abs(o[4] - r[4]) < 0.1)) out.push(r); return out; }
