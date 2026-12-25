// For words that no page of the index has: what Wikipedia's own search finds, asked from the browser at that moment.
import { getJson } from '../assets/lib/dom.js';
import { fold } from './text.js';

/** The Wikipedia to ask. A question in Greek letters goes to the Greek one. */
export const langOf = query => (/[α-ω]/.test(fold(query)) ? 'el' : 'en');
/** The language that a question is asked in: that of the words around the names. "How is the Εικασία του Καραθεοδωρή connected with Claude" is English, and "τι είναι το machine learning" is Greek. */
const FRAME = /^(?:how|what|who|whose|why|when|where|which|is|are|was|were|does|do|did|has|have|can|could|should|will|explain|define|compare|tell|show|list|find) .*[α-ω]|[α-ω].* (?:connection|relation|relationship|difference|meaning|in english|connected|related|linked)$/, ASKED = /(?<![α-ω])(?:τι|πωσ|ποι(?:οσ|α|ο|οι|εσ)|ποτε|γιατι|ειναι|σημαινει|σημασια|μεταφραση|στιχοι|ελληνικα)(?![α-ω])/;
export const tongueOf = query => { const f = fold(query).replace(/[?;.!,:"“”«»\u037e]+/g, ' ').replace(/\s+/g, ' ').trim(); return FRAME.test(f) && !ASKED.test(f) ? 'en' : langOf(query); };
export const askFor = (query, n = 6) => `https://${langOf(query)}.wikipedia.org/w/api.php?` + new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', generator: 'search', gsrsearch: query.slice(0, 200), gsrlimit: n, prop: 'extracts|info', inprop: 'url', exintro: '1', explaintext: '1', exsentences: '2', exlimit: n, redirects: '1' });
/** The beginning of a page without its line breaks and without the brackets that are left when a sound or a sign is taken out. */
export const tidy = text => String(text || '').replace(/\s*\n\s*/g, ' ').replace(/\s*\((?:[,;\s]|listen)*\)/g, '').trim();
/** The pages of an answer in Wikipedia's order: { t, b, url }. A page that only lists what a name can mean says nothing by itself, so it goes last. */
export function pagesIn(json) {
  const list = (json?.query?.pages || []).filter(p => p.title && /^https:\/\/\w+\.wikipedia\.org\//.test(p.fullurl || '')).map(p => ({ t: p.title, b: tidy(p.extract), url: p.fullurl, at: p.index || 99 })), many = p => /(may|can|could) (also )?refer to|μπορεί να (αναφέρεται|σημαίνει)/.test(p.b.slice(0, 160)) || /\((disambiguation|αποσαφήνιση)\)$/.test(p.t);
  return list.sort((a, b) => many(a) - many(b) || a.at - b.at).map(({ t, b, url }) => ({ t, b, url }));
}
export const beyond = async query => pagesIn(await getJson(askFor(query), { timeout: 9000 }));
