// Tokenizer shared by the index builder and the page. Accents are dropped so "Αθηνα" finds "Αθήνα".
const STOP = new Set(('a an the of to in is are and or for on with at by from as it its how what who when where why which do does did done be been being was were am will would could should can may might i you we they he she him her his them me my your our their this that these those there here about all any some much many s t d ll m re ve also such than then into other more most one two first known used not has have had between during both each including often usually ' +
  'ο η το οι τα του της των τον την τη στο στη στην στον στους στις στα σε με για από απο και είναι ειναι ήταν ηταν ένα ενα μια ένας ενας που πως τι ποιος ποια ποιο δεν μην να θα ως κατά κατα').split(' '));
// Dashes, quotes and the signs of Latin-1 have nothing to drop, and nearly every page has one, so they do not send its whole text the long way.
export const fold = s => (/[^\x00-\xbf\u2010-\u2027\u2030-\u205e\u20ac]/.test(s) ? s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ') : s.toLowerCase());
const STOPF = new Set([...STOP].map(fold));
/** Light English stemming: plurals and -ing/-ed only, so terms stay readable. Greek words are left alone. */
export function stem(w) {
  if (!/^[a-z]+$/.test(w) || w.length < 4) return w;
  if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y'; if (/(ss|us|is)$/.test(w)) return w; if (/(xes|ches|shes|sses|zes)$/.test(w)) return w.slice(0, -2); if (w.endsWith('s')) w = w.slice(0, -1);
  for (const e of ['ing', 'ed']) if (w.endsWith(e) && w.length > e.length + 3 && /[aeiouy]/.test(w.slice(0, -e.length))) { let r = w.slice(0, -e.length); if (/([bdfgmnprt])\1$/.test(r)) r = r.slice(0, -1); return r; } return w.length > 5 && w.endsWith('e') ? w.slice(0, -1) : w;
}
/** Raise it when words(), stem(), the small words or the form of the file in pack.js change: an index that was made by other rules is then not used. */
export const RULES = 1;
export const words = s => fold(s).match(/[\p{L}\p{N}]+(?:[+#]+)?/gu) || [];
export const tokens = s => words(s).filter(w => !STOPF.has(w)).map(stem);
/** Wikipedia's plain text leaves holes where a pronunciation stood: "Crete ( KREET) is", "Plato ( PLAY-toh; Greek: ...)". Closes them. */
export const tidy = s => s.replace(/\s*\[[^[\]]*[ˈˌːəɪʊɛɔæʃʒθðŋɒʌɡ][^[\]]*\]/g, '').replace(/\((?=[\s,;])\s*(?:[,;]\s*)*([^();]*)(;\s*)?/g, (m, first, semi) => (!first.trim() || /\p{Lu}{2}/u.test(first) ? '(' : '(' + first + (semi || ''))).replace(/\s*\(\s*\)/g, '').replace(/\s+([,.;])/g, '$1').replace(/\s+/g, ' ').trim();
