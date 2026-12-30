// A page that stays open asks whether newer filings have been collected. GitHub's raw host keeps a copy for five minutes.
export const EVERY = 5 * 60e3;
/** True when the index on the site is a later collect than the one this page already drew. */
export function changed(was, now) { return Boolean(now?.updated && !(now.updated <= was)); }
/** True when newer filings or newer share prices are on the site. seen: { index, prices } as drawn. A failed look (null) is ignored, and so is an older copy: the two places that a page reads from are not renewed at the same moment. */
export function fresh(seen, index, prices) { return changed(seen?.index, index) || changed(seen?.prices, prices); }

const WHO = { insiders: ['The SEC’s list of filings', 'the insider trades and large holders are'], congress: ['The House', 'its reports are'], lobbying: ['The lobbying register', 'its filings are'], tickers: ['The SEC’s list of companies', 'the names are'], news: ['No office with official announcements', 'those are'], press: ['The index of the headlines', 'the headlines are'] };
/** Sources of the filings that stopped answering a day or more before the newest collect: one sentence each, with the day of the last answer. An empty list when all is well. */
export function silent(index, say = t => t) {
  return Object.entries(index?.sources || {}).filter(([k, x]) => WHO[k] && x.error && x.at && Date.parse(index.updated) - Date.parse(x.at) >= 24 * 36e5).map(([k, x]) => `${WHO[k][0]} ${k === 'news' ? 'has answered' : 'has not answered'} since ${say(x.at)}, so ${WHO[k][1]} from then.`);
}
