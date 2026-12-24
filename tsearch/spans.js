// The years a page gives in brackets behind its name: “World War I (28 July 1914 – 11 November 1918)”, “Denzel Washington (born December 28, 1954)”. For a question when something began or ended, or when somebody was born or died, while Wikidata is silent. No DOM.
import { sentences } from './engine.js';

const MONTH = '(?:January|February|March|April|May|June|July|August|September|October|November|December)', ERA = '(?: ?(?:BC|AD|BCE|CE))?';
const DATE = `(?:c\\. ?|circa |around )?(?:\\d{1,2} ${MONTH} |${MONTH} \\d{1,2}, |${MONTH} )?\\d{1,4}${ERA}`;
const RANGE = new RegExp(`(?:^|[;,] )(bapti[sz]ed )?(${DATE}) ?[–-] ?(${DATE})(?=$|[;,])`), BORN = new RegExp(`(?:^|[;,] )born (?:on )?(?:\\p{Lu}[\\p{L}.'’ -]{1,60}, )?(${DATE})(?=$|[;,]| in \\p{Lu})`, 'u');
const year = d => { const m = /(\d{1,4}) ?(BCE?|AD|CE)?$/.exec(d); return m ? (/^BC/.test(m[2] || '') ? -m[1] : +m[1]) : null; };
/** { from, to, s } from the first sentence of a page, `to` empty for somebody who lives and `from` for somebody whose baptism is all that is known, or null when it gives no such years in brackets. */
export function span(body) {
  // The old calendar's day stands in square brackets. What follows “is” or “was” belongs to somebody else: Ovid's years stand on the page of Arachne.
  const s = sentences(String(body || ''))[0] || ''; for (const m of s.slice(0, 400).matchAll(/\(([^()]*)\)/g)) {
    if (/ (?:is|was|are|were|by) /.test(s.slice(0, m.index))) break; const inside = m[1].replace(/ ?\[[^\]]*\]/g, '');
    const r = RANGE.exec(inside); if (r) { let [, water, from, to] = r; if (/BCE?$/.test(to) && !/(?:BCE?|AD|CE)$/.test(from)) from += to.match(/ ?BCE?$/)[0]; if (year(from) == null || year(to) < year(from) || year(to) - year(from) > 3000) return null; return { from: water ? '' : from, to, s }; }
    const b = BORN.exec(inside); if (b) return { from: b[1], to: '', s };
  } return null;
}
const MONTHS = MONTH.slice(3, -1).split('|'), IN = 'Ιανουάριος Φεβρουάριος Μάρτιος Απρίλιος Μάιος Ιούνιος Ιούλιος Αύγουστος Σεπτέμβριος Οκτώβριος Νοέμβριος Δεκέμβριος'.split(' '), OF = 'Ιανουαρίου Φεβρουαρίου Μαρτίου Απριλίου Μαΐου Ιουνίου Ιουλίου Αυγούστου Σεπτεμβρίου Οκτωβρίου Νοεμβρίου Δεκεμβρίου'.split(' ');
/** Such a date for a Greek card: “August 16, 1977” is 16 Αυγούστου 1977 and “c. 428 BC” is περίπου 428 π.Χ. */
export const greekDate = d => d.replace(/^(?:c\. ?|circa |around )/, 'περίπου ').replace(new RegExp(`(${MONTH}) (\\d{1,2}), `), '$2 $1 ').replace(new RegExp(`(\\d{1,2} )?(${MONTH})`), (_, day, m) => (day || '') + (day ? OF : IN)[MONTHS.indexOf(m)]).replace(/ ?BCE?$/, ' π.Χ.').replace(/ ?(?:AD|CE)$/, ' μ.Χ.');
/** What begins and ends. A person is born and dies: “when did Elvis start” is not about a birthday. */
const KIND = 'wars?|conflict|empire|state|kingdom|caliphate|sultanate|principality|county|colony|province|period|era|age|dynasty|republic|revolution|revolt|uprising|battle|siege|crisis|movement|campaign|crusade|union|league|culture|civili[sz]ation|party|plague|pandemic|genocide|famine', THING = new RegExp(`\\b(?:${KIND})\\b`, 'i'), WAS = new RegExp(`\\) (?:was|were|is) (?:\\S+ ){1,6}?(?:${KIND})\\b`, 'i');
/** What the page `d` says to such a question: { text, s, from: d }, or null. Somebody who lives has no answer to when they died. */
export function dated(a, d) {
  const p = a?.p?.[0] || '', start = /^P5(?:69|71|80)$/.test(p); if (!d || !start && !/^P5(?:70|76|82)$/.test(p)) return null; const x = span(d.b); if (!x || !/^P5(?:69|70)$/.test(p) && !THING.test(d.t) && !WAS.test(x.s)) return null;
  const text = start ? x.from : x.to; return text ? { text, s: x.s, from: d } : null;
}
