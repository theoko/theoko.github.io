// "which countries use the euro", "νησιά της Ελλάδας", "movies by Kubrick": reads which things a search wants listed, and writes the question for Wikidata. No DOM and no network here, so tests can import it.
import { fold } from './text.js';

/** What can be listed. q: its classes in Wikidata, deep: also the classes below them, en and el: how it is called, by and with: who made it and who is in it, sort: what makes one larger, with its measure, only: where this class is used. */
export const KINDS = {
  country: { q: ['Q6256', 'Q3624078'], en: 'countries|nations', el: 'χωρεσ|κρατη', label: ['Countries', 'Χώρες'], sort: ['P2046', 'area'] },
  state: { q: ['Q35657'], en: 'states', el: 'πολιτειεσ', label: ['States', 'Πολιτείες'], sort: ['P1082', ''], only: /^(?:the )?(?:usa?|u\.s\.(?:a\.?)?|united states(?: of america)?|america|ηπα|αμερικησ?|ηνωμεν(?:εσ|ων) πολιτει(?:εσ|ων)(?: τησ αμερικησ)?)$/ },
  city: { q: ['Q515'], deep: 1, en: 'cities', el: 'πολεισ', label: ['Cities', 'Πόλεις'], sort: ['P1082', ''] }, island: { q: ['Q23442'], deep: 1, en: 'islands', el: 'νησια', label: ['Islands', 'Νησιά'], sort: ['P2046', 'area'] },
  river: { q: ['Q4022'], deep: 1, en: 'rivers', el: 'ποταμια|ποταμοι', label: ['Rivers', 'Ποτάμια'], sort: ['P2043', 'length'] }, lake: { q: ['Q23397'], deep: 1, en: 'lakes', el: 'λιμνεσ', label: ['Lakes', 'Λίμνες'], sort: ['P2046', 'area'] },
  mountain: { q: ['Q8502'], deep: 1, en: 'mountains', el: 'βουνα|ορη', label: ['Mountains', 'Βουνά'], sort: ['P2044', 'length'] }, volcano: { q: ['Q8072'], deep: 1, en: 'volcanoe?s', el: 'ηφαιστεια', label: ['Volcanoes', 'Ηφαίστεια'], sort: ['P2044', 'length'] },
  university: { q: ['Q3918'], deep: 1, en: 'universities', el: 'πανεπιστημια', label: ['Universities', 'Πανεπιστήμια'] }, museum: { q: ['Q33506'], deep: 1, en: 'museums', el: 'μουσεια', label: ['Museums', 'Μουσεία'] }, airport: { q: ['Q1248784'], deep: 1, en: 'airports', el: 'αεροδρομια', label: ['Airports', 'Αεροδρόμια'] },
  film: { q: ['Q11424'], deep: 1, en: 'movies|films', el: 'ταινιεσ', by: 'P57', with: 'P161', label: ['Films', 'Ταινίες'] }, book: { q: ['Q7725634'], deep: 1, en: 'books|novels', el: 'βιβλια|μυθιστορηματα', by: 'P50', label: ['Books', 'Βιβλία'] },
  painting: { q: ['Q3305213'], deep: 1, en: 'paintings', el: '(?:ζωγραφικοι )?πινακεσ', by: 'P170', label: ['Paintings', 'Πίνακες'] }, song: { q: ['Q7366', 'Q105543609', 'Q134556'], en: 'songs', el: 'τραγουδια', by: 'P175', label: ['Songs', 'Τραγούδια'] },
  album: { q: ['Q482994'], deep: 1, en: 'albums', el: 'αλμπουμ|δισκοι', by: 'P175', label: ['Albums', 'Δίσκοι'] }, game: { q: ['Q7889'], deep: 1, en: 'video ?games', el: 'βιντεοπαιχνιδια', by: 'P178', label: ['Video games', 'Βιντεοπαιχνίδια'] },
};
const LANDS = { african: 'Africa', european: 'Europe', asian: 'Asia', 'south american': 'South America', 'north american': 'North America', eu: 'European Union', nato: 'NATO', greek: 'Greece', italian: 'Italy', french: 'France', spanish: 'Spain', german: 'Germany', british: 'United Kingdom', american: 'United States', us: 'United States', japanese: 'Japan', turkish: 'Turkey' };
const N = '(?:(?:the|a|an|του|τησ|των|το|τη|την|τον|τα|τουσ|ο|η|οι) )?(.{2,60}?)', STEP = '(?:(?:which|what|list(?: of)?|list all|show me|name|all) )?(?:are )?(?:all )?(?:the )?', ASK = '(?:(?:ποι(?:εσ|α|οι)|ολ(?:εσ|α|οι)|τι) )?(?:ειναι )?(?:ολ(?:εσ|α|οι) )?(?:οι |τα )?';
const BIG = '(?:(largest|biggest|longest|highest|tallest|most populous)|(?:main|famous|most famous|best known|best|most important|popular|most popular)) ', GREAT = '(?:(μεγαλυτερ(?:εσ|α|οι)|ψηλοτερ(?:α|εσ|οι)|μακρυτερ(?:α|εσ|οι))|(?:γνωστοτερ(?:εσ|α|οι)|διασημ(?:εσ|α|οι)|γνωστ(?:εσ|α|οι)|πιο γνωστ(?:εσ|α|οι)|καλυτερ(?:εσ|α|οι)|κυριοτερ(?:εσ|α|οι))) ';
const LAND = Object.values(KINDS).filter(k => !k.by), WORK = Object.values(KINDS).filter(k => k.by), any = (l, x) => l.map(k => k[x]).join('|'), which = (w, x) => Object.keys(KINDS).find(k => new RegExp(`^(?:${KINDS[k][x]})$`).test(w)), C = 'countries|nations', X = 'χωρεσ|κρατη';
/** [what to match, what the groups are, which relation]. */
const RULES = [
  [`how many (states) (?:are |are there |there are )?(?:in|of|on) ${N}`, 'kn', 'at', 1], [`how many (states) (?:does|do|has) ${N}(?: have)?`, 'kn', 'at', 1], [`ποσεσ (πολιτειεσ) (?:εχουν|εχει|υπαρχουν σ(?:ε|την?|τισ|ουσ)|ειναι σ(?:ε|την?|τισ)) ${N}`, 'kn', 'at', 1],
  [`how many (?:${C}) (?:use|have|pay with) ${N}`, 'n', 'use', 1], [`how many (?:${C}) (?:speak) ${N}`, 'n', 'speak', 1], [`how many (?:${C}) (?:are |are there )?(?:members of|in|on) ${N}`, 'n', 'in', 1], [`how many (?:${C}) does ${N} have`, 'n', 'in', 1],
  [`ποσεσ χωρεσ (?:εχουν|χρησιμοποιουν|πληρωνουν με) ${N}`, 'n', 'use', 1], [`ποσεσ χωρεσ (?:μιλανε|μιλουν|μιλαν) ${N}`, 'n', 'speak', 1], [`ποσεσ χωρεσ (?:εχει|ειναι σ|ειναι μελη|ανηκουν σ|υπαρχουν σ) ?(?:το|τη|την|τον|τα)? ?${N}`, 'n', 'in', 1],
  [`${STEP}(?:${C}) (?:that |which )?(?:use|using|have|pay with|with) ${N}(?: as (?:their |its |a |the )?(?:official )?currency)?`, 'n', 'use'], [`${ASK}(?:${X}) (?:που )?(?:εχουν|χρησιμοποιουν|πληρωνουν με|με)(?: για)?(?: νομισμα)? ${N}`, 'n', 'use'], [`(?:where (?:do they|can (?:i|you)) (?:use|pay with)) ${N}`, 'n', 'use'],
  [`${STEP}(?:${C}) (?:that |which |where (?:they |people )?)?(?:speak|speaking) ${N}`, 'n', 'speak'], [`${STEP}(.{3,30}?)[ -]speaking (?:${C})`, 'n', 'speak'], [`(?:where (?:is|do (?:they|people) speak)) ${N}? ?(?:spoken|language spoken)`, 'n', 'speak'], [`where do (?:they|people) speak ${N}`, 'n', 'speak'], [`${ASK}(?:${X}) (?:που )?(?:μιλανε|μιλουν|μιλαν) ${N}`, 'n', 'speak'], [`που (?:μιλανε|μιλουν|μιλαν|μιλιουνται|μιλιεται) ${N}`, 'n', 'speak'],
  [`${STEP}(?:${C}) (?:that |which )?(?:are |is )?(?:members of|part of|in|on|of) ${N}`, 'n', 'in'], [`${STEP}(?:members|member (?:states|countries)) of ${N}`, 'n', 'in'], [`${STEP}(.{2,30}?) (?:member (?:states|countries)|countries)`, 'a', 'in'], [`${ASK}(?:${X}) (?:που )?(?:ειναι |ανηκουν |βρισκονται )?(?:μελη )?(?:σε |στ(?:ην|η|ο|ον|α) |τησ |του |των )${N}`, 'n', 'in'],
  [`${STEP}(?:${BIG})?(${any(LAND, 'en')}) (?:that are |are |are there |located )?(?:in|of|on) ${N}`, 'skn', 'at'], [`${STEP}(?:${BIG})?(.{2,15}?) (${any(LAND, 'en')})`, 'sak', 'at'], [`${ASK}(?:${GREAT})?(${any(LAND, 'el')}) (?:που )?(?:ειναι |βρισκονται |υπαρχουν )?(?:σε |στ(?:ην|η|ο|ον|α|ισ|ουσ) |τησ |του |των )${N}`, 'skn', 'at'], [`${ASK}(?:${GREAT})?(${any(LAND, 'el')}) (?:εχει) ${N}`, 'skn', 'at'],
  [`${STEP}(?:${BIG})?(${any(WORK, 'en')}) (?:that (?:were|are) )?(?:by|directed by|written by|painted by|made by|from|of) ${N}`, 'skn', 'by'], [`(?:which|what) (?:${BIG})?(${any(WORK, 'en')}) (?:did|has|have) (.{2,60}?) (?:write|written|direct|directed|paint|painted|sing|sung|make|made|record|recorded|develop|developed)`, 'skn', 'by'], [`${ASK}(?:${GREAT})?(${any(WORK, 'el')}) (?:του|τησ|των|απο|(?:εχει )?(?:εγραψε|γραψει|σκηνοθετησε|σκηνοθετησει|ζωγραφισε|ζωγραφισει|τραγουδησε|τραγουδησει|εκανε|κανει)) ${N}`, 'skn', 'by'],
  [`${STEP}(?:${BIG})?(movies|films) (?:with|starring|featuring) ${N}`, 'skn', 'with'], [`(?:which|what) (movies|films) (?:is|was|did) (.{2,60}?) (?:in|star in|play in|act in|appear in)`, 'kn', 'with'], [`${ASK}(?:${GREAT})?(ταινιεσ) (?:με|που παιζει|που επαιξε|στισ οποιεσ παιζει) ${N}`, 'skn', 'with'],
].map(([s, is, rel, count]) => [new RegExp(`^${s}$`, 'd'), is, rel, !!count]);

/** "the second largest city in Turkey", "μεγαλύτερο νησί της Ισπανίας": one thing out of a list that goes by size. */
const FIRST = { city: ['city|town', 'πολη'], island: ['island', 'νησι'], river: ['river', 'ποταμι|ποταμοσ'], lake: ['lake', 'λιμνη'], mountain: ['mountain|peak', 'βουνο|οροσ|κορυφη'], volcano: ['volcano', 'ηφαιστειο'] }, NTH = [/^(?:second|2nd|δευτερ)/, /^(?:third|3rd|τριτ)/, /^(?:fourth|4th|τεταρτ)/, /^(?:fifth|5th|πεμπτ)/], WHAT = x => Object.values(FIRST).map(k => k[x]).join('|');
const ONES = [`(?:(?:what|which)(?: is| are|'s|s)? )?(?:the )?(?:(second|third|fourth|fifth|2nd|3rd|4th|5th) )?(?:largest|biggest|longest|highest|tallest|most populous) (${WHAT(0)}) (?:in|of|on) ${N}(?: by (?:population|area|length|height|size))?`, `(?:ποι(?:α|ο|οσ) ειναι )?(?:η |το |ο )?(?:((?:δευτερ|τριτ|τεταρτ|πεμπτ)(?:οσ|η|ο)) )?(?:μεγαλυτερ(?:οσ|η|ο)|υ?ψηλοτερ(?:οσ|η|ο)|μακρυτερ(?:οσ|η|ο)) (${WHAT(1)}) (?:σε |στ(?:ην|η|ο|ον|α|ισ|ουσ) |τησ |του |των )${N}`].map(s => new RegExp(`^${s}$`, 'd'));
/** The one that is asked for: like a wish for the whole list, with nth for its place in it, or null. The highest mountain of a country is left to facts.js, which knows it by name. */
function single(q, f) {
  const own = /^(?:(?:what|which)(?: is| are|['’]?s)? )?([^'’]{2,40})['’]s ((?:\w+ )?(?:largest|biggest|longest|highest|tallest|most populous) \w+)$/i.exec(q); if (own) return single(`${own[2]} in ${own[1]}`, fold(`${own[2]} in ${own[1]}`));
  for (const re of ONES) { const m = re.exec(f.replace(/[’]/g, "'")); if (!m) continue; const kind = Object.keys(FIRST).find(k => new RegExp(`^(?:${FIRST[k].join('|')})$`).test(m[2])), nth = m[1] ? NTH.findIndex(r => r.test(m[1])) + 2 : 1, name = q.slice(...m.indices[3]).trim(); return /^(?:the )?(?:world|earth|planet|κοσμου?|γη|my|our|all|history|\d+)(?:\s.*)?$/.test(fold(name)) || (kind === 'mountain' && nth === 1) ? null : { kind, rel: 'at', name, count: false, big: true, nth }; }
  return null;
}
/** "what country is +30", "0030", "κωδικός +30": the number behind which a country answers, as Wikidata writes it. */
const DIAL = /^(?:(?:which|what) (?:country|countries) (?:is|are|has|have|uses?)(?: (?:the )?(?:country |calling |dialling |dialing |phone |area |dial )?(?:code|prefix))?|(?:country |calling |dialling |dialing |phone |dial )+(?:code|prefix)|whose (?:country |calling )?code is|where is|(?:σε )?ποια χωρα (?:εχει|ειναι|ανηκει)(?: (?:τον? |το )?(?:κωδικο|προθεμα))?(?: το)?|κωδικοσ(?: χωρασ| κλησησ)?|χωρα(?: με κωδικο)?)? ?(?:\+|00(?=[1-9]\d))([1-9]\d{0,2})(?: (?:country|calling|dialling|dialing|phone|dial|area)?(?: ?code)?(?: (?:which|what) country)?(?: country)?| χωρα| ποια χωρα(?: ειναι)?| κωδικοσ(?: χωρασ)?)?$/;
/** { kind, rel, name, count, big, nth } for a search that wants a list, or null. The name is as it was typed. */
export function wanted(query) {
  const q = String(query).normalize('NFC').trim().replace(/\s+/g, ' ').replace(/[?;.!\s]+$/u, ''), f = fold(q); if (q.length > 100 || f.length !== q.length) return null; const d = DIAL.exec(f); if (d) return { kind: 'country', rel: 'dial', name: `+${d[1]}`, count: false, big: false }; const one = single(q, f); if (one) return one;
  for (const [re, is, rel, count] of RULES) {
    const m = re.exec(f); if (!m) continue; const at = {}; let g = 1; for (const c of is) { at[c] = g; g++; } const text = c => (at[c] && m.indices[at[c]] ? q.slice(...m.indices[at[c]]) : ''), low = c => fold(text(c));
    const kind = at.k ? which(low('k'), /[α-ω]/.test(low('k')) ? 'el' : 'en') : 'country', land = at.a && LANDS[low('a')], name = at.a ? land : text('n'); if (!kind || !name || /^(?:the )?(?:world|earth|κοσμου?|γη|my|common|future|past|same|all|world war.*|\d+)$/.test(fold(name))) { if (at.a) continue; return null; }
    // The states of Germany and of matter are other things.
    const { only } = KINDS[kind]; if (only && !only.test(fold(name))) return null;
    return { kind, rel, name: only ? 'United States' : name.trim(), count, big: !!text('s') && !!KINDS[kind].sort };
  }
  return null;
}
/** What the page of the other side can be called: Spanish is a language here. */
export const called = w => (w.rel === 'speak' && !/[α-ω]/i.test(fold(w.name)) && !/language$/i.test(w.name) ? w.name[0].toUpperCase() + w.name.slice(1) + ' language' : w.name);
const PATH = { use: 'wdt:P38', speak: 'wdt:P37', in: 'wdt:P30|wdt:P463', at: 'wdt:P17|wdt:P30|wdt:P131|wdt:P131/wdt:P131|wdt:P706' };
/** The question in SPARQL for the item `id` on the other side. The best known come first, or the largest. */
export function sparql(w, id, lang, limit = 300) {
  const dial = w.rel === 'dial'; if (dial ? !/^\+\d{1,3}$/.test(w.name) : !/^Q\d+$/.test(id)) throw new Error('Not an item'); const k = KINDS[w.kind], path = w.kind === 'country' && w.rel === 'at' ? PATH.in : PATH[w.rel] || `wdt:${k[w.rel]}`, size = w.big ? k.sort : null;
  return ['SELECT DISTINCT ?x ?xLabel ?page ?links' + (size ? ' ?size' : '') + ' WHERE {', `  VALUES ?kind { ${k.q.map(q => 'wd:' + q).join(' ')} }`, dial ? `  ?x wdt:P474 "${w.name}" .` : `  ?x (${path}) wd:${id} .`, `  ?x wdt:P31${k.deep ? '/wdt:P279*' : ''} ?kind .`, '  ?x wikibase:sitelinks ?links .', ...(size ? [size[1] ? `  ?x p:${size[0]}/psn:${size[0]}/wikibase:quantityAmount ?size .` : `  ?x wdt:${size[0]} ?size .`] : []),
    ...(k.by ? [] : ['  FILTER NOT EXISTS { ?x wdt:P576 ?gone . }']), '  OPTIONAL { ?article schema:about ?x ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?page . }', `  SERVICE wikibase:label { bd:serviceParam wikibase:language "${lang === 'el' ? 'el,en,mul' : 'en,mul'}" . }`, '}', `ORDER BY DESC(${size ? '?size' : '?links'})`, `LIMIT ${limit}`].join('\n');
}
/** The answer of Wikidata as [{ id, name, title, size }], each thing once and none without a name. */
export function rows(json) {
  const m = new Map(); for (const b of json?.results?.bindings || []) { const id = /Q\d+$/.exec(b.x?.value || '')?.[0], name = b.xLabel?.value || '', size = b.size ? +b.size.value : null; if (!id || !name || /^Q\d+$/.test(name) || m.has(id) || (size != null && !Number.isFinite(size))) continue; m.set(id, { id, name, title: b.page?.value || '', size }); } return [...m.values()];
}
