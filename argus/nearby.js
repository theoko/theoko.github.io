// A search such as “greek church near me” asks for a map, which Argus is not. This finds such words and names the page of this site that has one. No DOM here.
import { plain } from '../assets/lib/alike.js';

const NEAR = /(?:^| )(?:near ?by|near me|near here|around me|around here|close by|close to me|in my area|in my neighbou?rhood|κοντα μου|εδω κοντα|εδω γυρω|στη γειτονια μου|στην περιοχη μου)(?= |$)/u, NEAREST = /^(?:(?:where is|που ειναι) )?(?:the |το |η |ο )?(?:nearest|closest|κοντινοτερ(?:η|ο|οσ|α|εσ)|πλησιεστερ(?:η|ο|οσ|α|εσ)) /u;
const GREEK = /\bgreek\b|\bhellenic\b|\borthodox\b|ελλην|ορθοδοξ/, CHURCH = /\bchurch(?:es)?\b|\bparish(?:es)?\b|\bcathedrals?\b|\bfestivals?\b|εκκλησ|ενορι|πανηγυρ|φεστιβαλ/, FOOD = /\bfood\b|\brestaurants?\b|\btavernas?\b|\bgyros?\b|\bsouvlaki\b|\bbaker(?:y|ies)\b|εστιατορ|ταβερν|φαγητ|σουβλακ|φουρνο/;
/** “Nearest” alone may be the nearest neighbor of mathematics, so there the words have to name a kind of place. */
const PLACE = /\b(?:stores?|shops?|caf[eé]s?|coffee|bars?|museums?|parks?|pharmac(?:y|ies)|gyms?|beach(?:es)?|hotels?|stations?|airports?|schools?|hospitals?|librar(?:y|ies)|theat(?:er|re)s?|cinemas?)\b|μαγαζ|φαρμακει|μουσει|παρκο|παραλια|ξενοδοχει|σταθμο|νοσοκομει|σχολει|βιβλιοθηκ|σινεμα|θεατρο/;
/** { phrase, href, name, what } for words that ask for something nearby, with the phrase that is left for the search, or null. */
export function nearby(text) {
  const s = String(text || '').normalize('NFC').replace(/\s+/g, ' ').trim(), f = [...s].map(c => plain(c)[0] ?? c).join(''), flat = f.length === s.length ? f : s.toLowerCase(), bare = flat.replace(/[?!.;]+$/, ''), m = NEAR.exec(bare) || ([CHURCH, FOOD, PLACE].some(r => r.test(flat)) && NEAREST.exec(bare)); if (!m) return null;
  const phrase = `${s.slice(0, m.index)} ${s.slice(m.index + m[0].length, bare.length)}`.replace(/\s+/g, ' ').trim(); if (!phrase) return null;
  return { phrase, ...(GREEK.test(flat) && (CHURCH.test(flat) || FOOD.test(flat)) ? { href: '../greek-events/', name: 'Greek events', what: 'has the Greek churches, associations and restaurants around the city that you pick' } : { href: 'places/', name: 'Places', what: 'finds a place by its name on the map of a city and keeps the ones that you like' }) };
}
