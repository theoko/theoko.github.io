// Headlines from the GDELT Project (gdeltproject.org), which reads news sites all over the world. Free for any use with its name and a link. It wants five seconds between two requests, goes back three months, and is searched with English words, also for articles in other languages. No DOM.
export const GDELT = 'https://www.gdeltproject.org/', HOST = 'api.gdeltproject.org', GAP = 5500;
/** The address that asks for articles which say one of these phrases, or all of them. lang: the language of the articles, by its English name. */
export function newsUrl(phrases, { most = 75, days = 14, lang = 'english', all = false } = {}) {
  const l = [phrases].flat().map(p => `"${String(p).replace(/["()]/g, ' ').replace(/\s+/g, ' ').trim()}"`);
  return `https://${HOST}/api/v2/doc/doc?query=${encodeURIComponent(`${all ? l.join(' ') : l.length > 1 ? `(${l.join(' OR ')})` : l[0]} sourcelang:${lang}`)}&mode=artlist&format=json&maxrecords=${Math.min(250, most)}&timespan=${Math.min(90, Math.ceil(days))}d&sort=hybridrel`;
}
/** GDELT writes its headlines with a space around every sign: "Apple ' s plan , at $ 5 a month ( so far )". */
export const headed = s => String(s || '').replace(/\s+([,.:;!?%)\]’”])/g, '$1').replace(/([($\[‘“£€#])\s+/g, '$1').replace(/(\p{L})\s*'\s*(s|t|re|ve|ll|d|m)\b/giu, "$1'$2").replace(/(^|\s)(['"]) ([^'"]{1,90}?) \2(?=\s|$|[,.:;!?])/g, '$1$2$3$2').replace(/\b(\p{Lu})\. (?=\p{Lu}\.)/gu, '$1.').replace(/(\d)\. (?=\d)/g, '$1.').replace(/\b(\d{1,3}), (?=\d{3}\b)/g, '$1,').replace(/(\p{L}) - (?=\p{L})/gu, '$1-').trim();
/** Its answer as [{ title, url, domain, country, at }], where `at` is when GDELT saw the article, in milliseconds. */
export const headlines = json => (json?.articles || []).map(a => ({ title: headed(a.title), url: a.url, domain: a.domain || '', country: a.sourcecountry || '', at: Date.parse(String(a.seendate || '').replace(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z$/, '$1-$2-$3T$4:$5:$6Z')) || 0 }));
