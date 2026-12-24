// Which day it is. toISOString() gives the day in London: for an evening in New York that is tomorrow, and for the first hours of a day in Athens it is yesterday.
export const NEW_YORK = 'America/New_York';
/** The day on the visitor's calendar at a moment, or the one in `zone`: YYYY-MM-DD. */
export const dayOf = (t = Date.now(), zone) => new Date(t).toLocaleDateString('sv', zone && { timeZone: zone });
/** The day in New York, where the filings and the prices of the American market come from. */
export const marketDay = (t = Date.now()) => dayOf(t, NEW_YORK);
