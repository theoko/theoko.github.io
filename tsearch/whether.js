// "is Sydney the capital of Australia", "έγραψε ο Όμηρος την Οδύσσεια": reads which fact a yes-or-no question asks about, and what Wikidata's claims say to it. No DOM and no network here, so tests can import it.
import { fold } from './text.js';
import { valid } from './compare.js';
import { PROPS, asked } from './facts.js';

const PAST = { write: 'wrote', paint: 'painted', compose: 'composed', direct: 'directed', invent: 'invented', discover: 'discovered', found: 'founded', design: 'designed', create: 'created', sculpt: 'sculpted', sing: 'sang', develop: 'developed', build: 'built' }, DONE = { written: 'wrote', painted: 'painted', composed: 'composed', directed: 'directed', invented: 'invented', discovered: 'discovered', founded: 'founded', designed: 'designed', created: 'created', sculpted: 'sculpted', sung: 'sang', developed: 'developed', built: 'built' };
const DID = 'εγραψε|ζωγραφισε|συνεθεσε|σκηνοθετησε|εφηυρε|ανακαλυψε|επινοησε|ιδρυσε|σχεδιασε|δημιουργησε|εφτιαξε|τραγουδησε|εχτισε|εκτισε', THE = '(?:the |a |an )?', O = '(?:ο |η |το |οι |τα )?', TO = '(?:στη |στην |στον |στο |στα |στισ |στουσ |σε )', TON = '(?:τη |την |τον |το |τα |τισ |τουσ |τησ |του |των )?', N = '(.{2,60}?)';
const E = s => new RegExp(`^${s}$`, 'd'), YEAR = /^\d{3,4}$/;
/** Each way to ask, and what it means. x and y are the two names in the order of the question. */
const FORMS = [
  [E(`(?:is|are) ${THE}${N} (?:still )?(?:alive|living|with us)`), x => ({ ask: 'life', of: x, dead: false })], [E(`(?:is|are) ${THE}${N} dead`), x => ({ ask: 'life', of: x, dead: true })], [E(`has ${THE}${N} died`), x => ({ ask: 'life', of: x, dead: true })],
  [E(`(?:ζει|ζουν) (?:ακομ[αη] )?${O}${N}(?: ακομ[αη])?`), x => ({ ask: 'life', of: x, dead: false })], [E(`ειναι (?:ακομ[αη] )?(?:ζωντανοσ|ζωντανη) ${O}${N}`), x => ({ ask: 'life', of: x, dead: false })], [E(`ειναι ${O}${N} (?:ακομ[αη] )?(?:ζωντανοσ|ζωντανη|εν ζωη)`), x => ({ ask: 'life', of: x, dead: false })],
  [E(`(?:εχει πεθανει|ειναι (?:νεκροσ|νεκρη|πεθαμενοσ|πεθαμενη)) ${O}${N}`), x => ({ ask: 'life', of: x, dead: true })], [E(`ειναι ${O}${N} (?:νεκροσ|νεκρη|πεθαμενοσ|πεθαμενη)`), x => ({ ask: 'life', of: x, dead: true })],
  [E(`was ${THE}${N} born in ${THE}${N}`), (x, y) => lived('P19', 'P569', x, y)], [E(`did ${THE}${N} die in ${THE}${N}`), (x, y) => lived('P20', 'P570', x, y)], [E(`γεννηθηκε ${O}${N} (?:${TO}|το )${N}`), (x, y) => lived('P19', 'P569', x, y)], [E(`πεθανε ${O}${N} (?:${TO}|το )${N}`), (x, y) => lived('P20', 'P570', x, y)],
  [E(`(?:is|are) ${THE}${N} married to ${THE}${N}`), (x, y) => ({ ask: 'fact', p: ['P26'], of: x, is: y })], [E(`ειναι παντρεμεν(?:οσ|η) ${O}${N} με ${TON}${N}`), (x, y) => ({ ask: 'fact', p: ['P26'], of: x, is: y })], [E(`(?:does|do) ${THE}${N} (?:share a border with|border) ${THE}${N}`), (x, y) => ({ ask: 'fact', p: ['P47'], of: x, is: y })], [E(`συνορευει ${O}${N} με ${TON}${N}`), (x, y) => ({ ask: 'fact', p: ['P47'], of: x, is: y })],
  [E(`(?:is|are) ${THE}${N} (?:still )?(?:located |situated |a )?(?:in|inside|within|part of|(?:a )?member of) ${THE}${N}`), (x, y) => inside(x, y)], [E(`does ${THE}${N} belong to ${THE}${N}`), (x, y) => inside(x, y)],
  [E(`(?:ειναι|βρισκεται|ανηκει) ${O}${N} ${TO}${N}`), (x, y) => inside(x, y)], [E(`ειναι ${O}${N} (?:μελοσ|μεροσ|τμημα) ${TON}${N}`), (x, y) => inside(x, y)],
];
const lived = (place, day, x, y) => (YEAR.test(y) ? { ask: 'year', p: [day], of: x, is: y } : { ask: 'place', p: [place], of: x, is: y });
const inside = (x, y) => (/\d/.test(y) ? null : { ask: 'in', of: x, is: y });
const NOT = /^(?:i|you|we|he|she|it|they|there|this|that|these|those|my|your|our|his|her|its|their|here|εδω|αυτοσ|αυτη|αυτο|εγω|εσυ|κατι|καποιοσ)\b|^(?:αυτ|κατι|καποι)/;
/** What a yes-or-no question asks, or null: { ask: 'fact' | 'place' | 'year' | 'life' | 'in', p, of, is, dead }. `of` is the subject whose claims are read and `is` the name that the question proposes, both as typed. */
export function whether(query) {
  const typed = String(query).normalize('NFC').trim().replace(/\s+/g, ' '), q = typed.replace(/[?;.!\s]+$/u, '').replace(/\s+(?:really|today|now|currently|σήμερα|σημερα|τώρα|τωρα)$/iu, ''), f = fold(q); if (q.length > 110 || f.length !== q.length) return null;
  const good = w => (w && !NOT.test(fold(w.of)) && !(w.is && (NOT.test(fold(w.is)) || fold(w.is) === fold(w.of))) ? w : null), cutOf = m => m.indices.slice(1).filter(Boolean).map(([a, b]) => q.slice(a, b));
  // "is A the capital of B": what follows A is a question that facts.js knows.
  if (/^(?:is|are|ειναι) /.test(f)) {
    const l = q.split(' '); for (let i = /^(?:the|a|an|ο|η|το|οι|τα)$/.test(f.split(' ')[1]) ? 3 : 2; i < l.length - 1; i++) { const rest = l.slice(i).join(' '), a = asked(rest), own = /['’]s /.test(rest); if (!a || a.loose || a.earth || PROPS[a.p[0]]?.[0] !== 'i' || a.p[0] === 'P800' || (own && (i > 2 || / /.test(a.name)) && !/^the /i.test(rest))) continue; const is = l.slice(1, i).join(' ').replace(/^(?:the|a|an|ο|η|το|οι|τα|Ο|Η|Το) /, ''); return good({ ask: 'fact', p: a.p, of: a.name, is }); }
  }
  // "did A write B", "was B written by A": the same as "who wrote B".
  let m = new RegExp(`^did ${THE}${N} (${Object.keys(PAST).join('|')}) (.{2,60})$`, 'd').exec(f), by = m && { is: 1, verb: PAST[m[2]], of: 3 }; if (!m) { m = new RegExp(`^(?:was|were|is) (.{2,60}?) (${Object.keys(DONE).join('|')}) by ${THE}(.{2,60})$`, 'd').exec(f); by = m && { of: 1, verb: DONE[m[2]], is: 3 }; } const at = i => q.slice(...m.indices[i]);
  if (m) { const a = asked(`who ${by.verb} ${at(by.of)}`); return a && good({ ask: 'fact', p: a.p, of: a.name, is: at(by.is) }); }
  m = new RegExp(`^(${DID}) (?:ο|η|οι) (.{2,60}?) ((?:τη|την|τον|το|τα|τισ|τουσ) .{2,60})$`, 'd').exec(f); const verb = m && 1, who = m ? 2 : 1; if (!m && /[?;]\s*$/.test(typed)) m = new RegExp(`^(?:ο|η|οι) (.{2,60}?) (${DID}) (.{2,60})$`, 'd').exec(f);
  if (m) { const a = asked(`ποιος ${at(verb || 2)} ${at(3)}`); return a && good({ ask: 'fact', p: a.p, of: a.name, is: at(who) }); }
  for (const [re, make] of FORMS) { const r = re.exec(f), w = r && good(make(...cutOf(r))); if (w) return w; } return null;
}

/** Offices: Wikidata says who heads a state, not whether as king or as president. So a match is shown and not called a yes. */
const OFFICE = new Set(['P35', 'P6', 'P488']);
/** Whether the names that a fact has are the one that was proposed: 'yes', 'no', or null when that cannot be told. ids: what the proposed name can mean. */
export function verdict(w, fact, ids) { const hit = fact.ids?.some(i => ids.includes(i)); return hit ? (OFFICE.has(fact.p) ? null : 'yes') : fact.ids && ids.length ? 'no' : null; }
/** Whether a date as facts.js writes it is in that year. A date that names only a century says nothing. */
export function inYear(text, year) { const m = /(?:^|\s)(\d{1,4})$/.exec(text); return m ? (+m[1] === +year ? 'yes' : 'no') : null; }

const idsOf = (claims, p) => valid(claims?.[p], 'i').map(s => s.mainsnak.datavalue.value?.id).filter(Boolean), COUNTRY = ['Q6256', 'Q3624078', 'Q3336843'], CONTINENT = 'Q5107';
/**
 * Whether something lies in, or belongs to, one of `targets`: { verdict, path } with the numbers from the thing to the target, or with what Wikidata says instead: { verdict, country, continent }.
 * A place that Wikidata gives to several countries, or whose country is disputed, gets no verdict, only the names. claims(id, property) brings claims. Every request is small, and there are at most about fifteen.
 */
export async function within(start, targets, claims) {
  const from = new Map([[start, null]]), path = id => { const l = []; for (let i = id; i; i = from.get(i)) l.unshift(i); return l; }, step = (id, l) => l.filter(i => !from.has(i) && from.set(i, id)), hit = () => targets.find(t => t !== start && from.has(t)), done = () => hit() && { verdict: 'yes', path: path(hit()) };
  const own = await claims(start), said = idsOf(own, 'P17'), country = said.filter(i => i !== start), land = idsOf(own, 'P31').some(k => COUNTRY.includes(k)), disputed = said.length > 1 || valid(own.P17, 'i').some(s => s.qualifiers?.P1310); let level = [...step(start, idsOf(own, 'P131')), ...step(start, idsOf(own, 'P361')), ...step(start, idsOf(own, 'P706')), ...step(start, country)], continent = idsOf(own, 'P30'), member = idsOf(own, 'P463'); step(start, continent); step(start, member);
  if (disputed && country.includes(hit())) return { verdict: null, country: said, continent: [] }; if (done()) return done(); const kinds = targets[0] ? idsOf(await claims(targets[0], 'P31'), 'P31') : [], isCountry = kinds.some(k => COUNTRY.includes(k)), isContinent = kinds.includes(CONTINENT);
  // The country of a place says which continent it is on and what it is a member of.
  if (!isCountry) for (const c of country.slice(0, 2)) { const [soil, clubs] = isContinent ? [await claims(c, 'P30'), null] : await Promise.all([claims(c, 'P30'), claims(c, 'P463')]), on = idsOf(soil, 'P30'); if (!continent.length) continent = on; step(c, on); if (clubs) { const l = idsOf(clubs, 'P463'); if (!member.length) member = l; step(c, l); } if (done()) return done(); }
  if (!isContinent) for (let n = 0; n < 4 && level.length; n++) { const ids = level.filter(i => !country.includes(i)).slice(0, 3); level = (await Promise.all(ids.map(async i => step(i, idsOf(await claims(i, 'P131'), 'P131'))))).flat(); if (done()) return done(); }
  // Nothing found says no only where Wikidata is known to be complete: the one country of a place, a continent, and what a country is a member of.
  const club = !isCountry && !isContinent && land && member.length > 2 && !idsOf(await claims(targets[0], 'P17'), 'P17').length, no = isCountry ? !land && !disputed && country.length === 1 : isContinent ? continent.length > 0 : club; return { verdict: no ? 'no' : null, country: isCountry && !no ? [] : country, continent, member: club };
}
/** Whether somebody is dead: { dead, day } or null when Wikidata does not say when the person was born or died. A death with an unknown day counts. */
export function lives(claims, year) { const died = (claims?.P570 || []).filter(s => s.rank !== 'deprecated'), born = valid(claims?.P569, 'd')[0]?.mainsnak.datavalue.value; if (died.length) return { dead: true }; const y = born && +/^[+-]\d+/.exec(born.time)?.[0]; return y && y > year - 115 ? { dead: false } : null; }
