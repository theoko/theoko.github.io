// A page that stays open asks whether newer filings have been collected. GitHub's raw host keeps a copy for five minutes.
export const EVERY = 5 * 60e3;
/** True when the index on the site is a later collect than the one this page already drew. */
export function changed(was, now) { return Boolean(now?.updated && now.updated !== was); }
/** True when newer filings or newer share prices are on the site. seen: { index, prices } as drawn. A failed look (null) is ignored. */
export function fresh(seen, index, prices) { return Boolean((index?.updated && index.updated !== seen?.index) || (prices?.updated && prices.updated !== seen?.prices)); }
