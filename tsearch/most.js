// "ο πιο ψηλός άνθρωπος", "η πλουσιότερη χώρα": the Greek ways to say the most of something, in the English of the pages. No DOM.
import { fold } from './text.js';
/** What the word begins with, without its accent, and the English for the most of it. A second entry is the form in -ότερος or -έστερος when it changes. */
const MOST = [
  ['ψηλ', 'tallest'], ['υψηλ', 'highest'], ['μεγαλ', 'largest', 'μεγαλυτερ'], ['μικρ', 'smallest'], ['μακρ', 'longest'], ['βαθ', 'deepest'], ['παλι', 'oldest'], ['αρχαι', 'oldest'], ['νε', 'youngest'], ['γρηγορ', 'fastest'], ['ταχ', 'fastest'], ['βαρ', 'heaviest'], ['ελαφρ', 'lightest'],
  ['πλουσι', 'richest'], ['φτωχ', 'poorest'], ['ακριβ', 'most expensive'], ['φθην', 'cheapest'], ['φτην', 'cheapest'], ['ζεστ', 'hottest'], ['θερμ', 'hottest'], ['κρυ', 'coldest'], ['ψυχρ', 'coldest'], ['ξηρ', 'driest'], ['φωτειν', 'brightest'], ['δυνατ', 'strongest'], ['ισχυρ', 'most powerful'], ['κοντιν', 'nearest'],
  ['δημοφιλ', 'most popular', 'δημοφιλεστερ'], ['πολυπληθ', 'most populous', 'πολυπληθεστερ'], ['πυκνοκατοικημεν', 'most densely populated'], ['διασημ', 'most famous'], ['γνωστ', 'most famous'], ['επικινδυν', 'most dangerous'], ['συχν', 'most common'], ['κοιν', 'most common'],
];
/** “η νεότερη ιστορία” is modern history and “τα νεότερα” are the news. */
const MODERN = /^(?:ιστορι|χρον|ελλ|εποχ|γλωσσ|λογοτεχν)/u;
const END = '(?:οσ|η|ο|οι|εσ|α|ον|ην|ου|ησ|ων|ουσ|υ|υσ|ια|ιοσ|ιο|ιοι|ιεσ|εισ)', ARTICLE = /^(?:ο|η|το|οι|τα|τον|την|τη|του|τησ|των|τουσ|τισ|ποι\p{L}{1,3}|στον|στην|στη|στο)$/u;
const AFTER = MOST.map(([s, en]) => [new RegExp(`^${s}${END}$`, 'u'), en]), ONE = MOST.map(([s, en, own]) => [new RegExp(`^(?:${own || `${s}(?:ο|υ|ω)?τερ`})(?:οσ|η|ο|οι|εσ|α|ον|ην|ου|ησ|ων|ουσ)$`, 'u'), en]);
const find = (l, w) => l.find(([re]) => re.test(w))?.[1];
/** The query with such words in English. “Πώς να τρέχω πιο γρήγορα” has no article before it and stays as it is. */
export function mostGreek(query) {
  if (!/[α-ωά-ώ]/iu.test(query)) return query; const parts = String(query).normalize('NFC').split(/([\p{L}\p{M}]+)/u), at = parts.flatMap((p, i) => (i % 2 ? [i] : []));
  at.forEach((i, n) => { const w = fold(parts[i]), next = at[n + 1], before = n ? fold(parts[at[n - 1]]) : ''; if (w === 'πιο' && next && ARTICLE.test(before)) { const en = find(AFTER, fold(parts[next])); if (en) { parts[i] = en; for (let j = i + 1; j <= next; j++) parts[j] = ''; } } else if (ARTICLE.test(before)) { const en = find(ONE, w); if (en && !(en === 'youngest' && (!next || MODERN.test(fold(parts[next]))))) parts[i] = en; } });
  return parts.join('');
}
