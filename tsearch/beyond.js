// For words that no page of the index has: what Wikipedia's own search finds, asked from the browser at that moment.
import { getJson } from '../assets/lib/dom.js';
import { fold } from './text.js';

/** The Wikipedia to ask. A question in Greek letters goes to the Greek one. */
export const langOf = query => (/[α-ω]/.test(fold(query)) ? 'el' : 'en');
export const askFor = (query, n = 6) => `https://${langOf(query)}.wikipedia.org/w/api.php?` + new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', generator: 'search', gsrsearch: query.slice(0, 200), gsrlimit: n, prop: 'extracts|info', inprop: 'url', exintro: '1', explaintext: '1', exsentences: '2', exlimit: n, redirects: '1' });
/** The pages of an answer in Wikipedia's order: { t, b, url }. A page that only lists what a name can mean says nothing by itself, so it goes last. */
export function pagesIn(json) {
  const list = (json?.query?.pages || []).filter(p => p.title && /^https:\/\/\w+\.wikipedia\.org\//.test(p.fullurl || '')).map(p => ({ t: p.title, b: String(p.extract || '').replace(/\s*\n\s*/g, ' ').replace(/\s*\((?:[,;\s]|listen)*\)/g, '').trim(), url: p.fullurl, at: p.index || 99 })), many = p => /(may|can|could) (also )?refer to|μπορεί να (αναφέρεται|σημαίνει)/.test(p.b.slice(0, 160)) || /\((disambiguation|αποσαφήνιση)\)$/.test(p.t);
  return list.sort((a, b) => many(a) - many(b) || a.at - b.at).map(({ t, b, url }) => ({ t, b, url }));
}
export const beyond = async query => pagesIn(await getJson(askFor(query), { timeout: 9000 }));
