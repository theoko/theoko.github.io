// When each source of the public filings last answered, so that a page can say what is old and a run knows what to ask again. No network.
/** The sources that the next try of the day asks again when they did not answer. */
export const MAIN = ['insiders', 'congress', 'lobbying', 'tickers'];
/** Hours that a source may go on failing before the run is reported as failed, counted from the first failure: one that fails once is no news. News is asked every few minutes and its hosts often limit it, so it gets longer. */
export const PATIENCE = { insiders: 12, congress: 12, lobbying: 12, tickers: 20, news: 48, press: 48 };
/** ran: the sources that this run asked. wrong: a Map of those that failed to the reason. Returns the new `sources` of index.json: { name: { at, since, error } }, where `at` is the last good answer and moves only with one, and `since` the first failure after it. */
export function answered(was, ran, wrong, stamp) {
  const out = { ...was }; for (const k of ran) { const at = wrong.has(k) ? was?.[k]?.at : stamp; out[k] = { ...(at && { at }), ...(wrong.has(k) && { since: was?.[k]?.since || stamp, error: String(wrong.get(k)).slice(0, 160) }) }; } return out;
}
/** Whether one of the main sources is still without an answer. */
export const again = index => MAIN.some(k => index?.sources?.[k]?.error);
/** The sources that failed now and have gone on failing for longer than their patience. */
export const overdue = (sources, ran, now) => ran.filter(k => sources[k]?.error && !(now - Date.parse(sources[k].since) < PATIENCE[k] * 36e5));
/** The last day of a half month as the SEC names its price files: 202611a or 202611b. */
export const halfEnd = k => (k.endsWith('a') ? `${k.slice(0, 4)}-${k.slice(4, 6)}-15` : new Date(Date.UTC(+k.slice(0, 4), +k.slice(4, 6), 0)).toISOString().slice(0, 10));
/** The SEC brings out its files at regular times. When the newest one that is listed is older than it can be, the files may have new names that no collector looks for, and the run says so instead of “Nothing new.” lists: [what, last day, most days]. */
export function aged(lists, now = Date.now()) {
  const out = lists.map(([what, end, most]) => [what, end, most, Math.floor((now - Date.parse(end + 'T00:00Z')) / 864e5)]).filter(x => !(x[3] <= x[2])).map(([what, end, most, n]) => `${what} ends on ${end}, ${n} days ago, and ${most} is the most to expect. Has the SEC renamed them?`); return out;
}
/** Says so in the run and lets it end as failed, after what there is was saved. */
export const warn = list => { for (const x of list) { console.log(`${process.env.GITHUB_ACTIONS ? '::error::' : ''}${x}`); process.exitCode = 1; } };
/** The filings that did not answer when their day was read. They are asked again by the next runs, and given up when they did not answer on `most` days. owed: [{ d, form, path, n, on }], `on` is the last day that counted. */
export function owing(owed, failed, got = new Set(), on = '', most = 10) {
  const l = new Map(owed.map(x => [x.path, x])); for (const f of failed) { const was = l.get(f.path); l.set(f.path, { d: f.d, form: f.form, path: f.path, n: (was?.n || 0) + (on && was?.on === on ? 0 : 1), ...(on && { on }) }); }
  return [...l.values()].filter(x => !got.has(x.path) && x.n < most);
}
