// Share prices newer than the SEC's lists. They stand in a file of their own, data/backtest/live.json, and the page
// prefers them. The look-back keeps the prices of the SEC. No DOM here.

/** The gauge file with the newer numbers in it. studyDay: the last day of the SEC's prices, for what looks back. */
export function preferGauge(sec, live) {
  if (!(live?.day > sec.day && live.gauge?.v)) return { ...sec, studyDay: sec.day };
  return { ...sec, v: live.gauge.v, day: live.day, updated: live.updated, source: live.source, studyDay: sec.day };
}

/** The same for the year of every price. */
export function preferMoves(sec, live) {
  return live?.moves?.v && live.day > sec.days.at(-1) ? { ...sec, ...live.moves, source: live.source } : sec;
}

/** What Yahoo may call a share whose symbol here has only letters: BRKB is BRK-B there. */
export function yahooNames(key, listed) {
  const l = listed ? [listed.replace(/\./g, '-')] : [];
  l.push(key);
  if (key.length > 2) l.push(`${key.slice(0, -1)}-${key.at(-1)}`);
  return [...new Set(l)];
}

const NY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' });
const dayOf = new Map(); // The same few hundred times come back for every share.
const nyDay = t => { let d = dayOf.get(t); if (!d) dayOf.set(t, d = NY.format(new Date(t * 1000))); return d; };

/** Closing prices by day out of an answer of the chart, without the days that have none. */
export function chartCloses(json) {
  const r = json?.chart?.result?.[0], out = new Map();
  const l = r?.indicators?.adjclose?.[0]?.adjclose || r?.indicators?.quote?.[0]?.close || [];
  (r?.timestamp || []).forEach((t, i) => { if (l[i] > 0) out.set(nyDay(t), l[i]); });
  return out;
}
