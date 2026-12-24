// Is a search a thing that pages write about, or a question to a card? "Weather conditions" is no place called Conditions, "precise definition" does not ask what precise means and "greek dances" are more than the next dance.
// No list of such phrases: the pages say it themselves, and more of them say it as the index grows. No DOM and no network.
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), edge = re => new RegExp(`(?<![\\p{L}\\p{N}])${re}(?![\\p{L}\\p{N}])`, 'iu');
/** Of the pages that have all the words, at least this part has them side by side when they are one thing. A part and not a number, so that it holds for any number of pages. Tried on 2026-12-24: phrases had 7 to 100 in 100, questions to a card none. */
export const SIDE = 0.05;
/** texts: the best pages for the search. */
export function phrase(q, texts) {
  const w = q.normalize('NFC').toLowerCase().match(/[\p{L}\p{N}]+/gu) || []; if (w.length < 2) return false; const one = w.map(x => edge(esc(x))), side = edge(w.map(esc).join("[\\s'’-]+")), all = texts.filter(t => one.every(re => re.test(t)));
  const n = all.filter(t => side.test(t)).length; return n > 0 && n >= all.length * SIDE;
}

// ---------- questions about what is on ----------
/** Words that say when, where and what kind of thing, beside the names of places. What is left of a question without them is what it is really about. */
const WHEN = 'todays?|tonight|tomorrow|now|soon|next|coming|upcoming|latest|new|weekends?|weeks?|months?|years?|days?|nights?|evenings?|mornings?|dates?|times?|hours?|(?:mon|tues|wednes|thurs|fri|satur|sun)days?|january|february|march|april|may|june|july|august|september|october|november|december|summer|winter|spring|autumn|fall|\\d+(?:st|nd|rd|th)?|σημερα|αυριο|αποψε|τωρα|φετοσ|φετινο\\p{L}*|σαββατοκυριακ\\p{L}*|εβδομαδ\\p{L}*|μηνα\\p{L}*|χρονο\\p{L}*|μερα|μερεσ|ημερ\\p{L}*|βραδυ|πρωι|ωρα|ποτε|αυτ\\p{L}{1,2}|επομεν\\p{L}*|ερχομεν\\p{L}*|δευτερα\\p{L}?|τριτη\\p{L}?|τεταρτη\\p{L}?|πεμπτη\\p{L}?|παρασκευη\\p{L}?|σαββατο\\p{L}?|κυριακ\\p{L}{1,2}|ιανουαρ\\p{L}*|φεβρουαρ\\p{L}*|μαρτι\\p{L}*|απριλι\\p{L}*|μαι\\p{L}{1,2}|ιουνι\\p{L}*|ιουλι\\p{L}*|αυγουστ\\p{L}*|σεπτεμβρι\\p{L}*|οκτωβρι\\p{L}*|νοεμβρι\\p{L}*|δεκεμβρι\\p{L}*';
const SORT = 'μου|μασ|near(?:by|est)?|closest|around|local|community|communit(?:y|ies)|area|city|town|list|schedules?|program(?:me)?s?|best|top|big|biggest|free|live|music|musical|food|folk|traditional|annual|kids?|child(?:ren)?|famil(?:y|ies)|outdoor|find|see|go|attend|orthodox|divine|holy|κοντα|κοντιν\\p{L}*|καλυτερ\\p{L}*|μεγαλυτερ\\p{L}*|δωρεαν|ζωντανη|μουσικ\\p{L}*|παραδοσιακ\\p{L}*|παιδι\\p{L}*|τοπικ\\p{L}*|κοινοτητ\\p{L}*|προγραμμα\\p{L}*|εχει|εχουν|γινετ\\p{L}*|γινοντ\\p{L}*|βρω|παω|ποι\\p{L}{1,2}|θει\\p{L}{1,2}|αγι\\p{L}{1,2}|ορθοδοξ\\p{L}*';
const KNOWN = new RegExp(`^(?:${WHEN}|${SORT})$`, 'u');
/** The words of s that a calendar cannot answer. s: folded words with the ones about events and places taken out. small: is it a word like "the"? The place after "in" at the end is no such word, also when there is no calendar for it. */
export const spare = (s, small) => s.trim().replace(/(?<= |^)(?:in|near|around|at|σε|στ(?:ην?|ον?|ουσ|ισ|α))(?: \p{L}+){1,3}$/u, '').split(/\s+/).filter(w => w && !KNOWN.test(w) && !small(w));
