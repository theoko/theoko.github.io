// A page that stays open asks whether newer filings have been collected. GitHub's raw host keeps a copy for five minutes.
export const EVERY = 5 * 60e3;
/** True when the index on the site is a later collect than the one this page already drew. */
export function changed(was, now) { return Boolean(now?.updated && now.updated !== was); }
