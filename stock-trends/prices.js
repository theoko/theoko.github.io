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

const own = (o, t) => (o && Object.hasOwn(o, t) ? o[t] : null);
/**
 * A year of weekly prices for the shares with one first letter, as new as they are here.
 * sec: data/backtest/year/<letter>.json, which also holds the weeks in which insiders traded. weekly: data/backtest/weekly/<letter>.json, the daily closes at the end of the same weeks and of those that are over since,
 * { after: the last week of the SEC's file, weeks, v, b, source }. It counts only when it follows that file. live: data/backtest/live.json, whose last price stands for the week that is not over.
 * closes: the shares whose prices all are daily closes. short: trading days that the last week still has to go.
 */
export function preferYear(sec, weekly, live) {
  if (!weekly?.weeks || weekly.after !== sec.weeks.at(-1) || weekly.weeks.length !== sec.weeks.length) return sec;
  const last = weekly.weeks.at(-1), late = (live?.moves?.days || []).filter(d => d > last), more = Math.ceil(late.length / 5), back = more * 5 - late.length, n = weekly.weeks.length - 1 - weekly.weeks.indexOf(weekly.after);
  const ends = Array.from({ length: more }, (_, w) => late[Math.min(5 * w + 4, late.length - 1)]), v = {}, b = {}, i = {}, s = {}, gone = n + more;
  for (const t of Object.keys(sec.v)) if (!own(weekly.v, t)) {
    v[t] = [...sec.v[t], ...Array(gone).fill(0)].slice(gone); if (own(sec.b, t)) b[t] = (sec.b[t] + '-'.repeat(gone)).slice(gone); if (own(sec.s, t)) s[t] = sec.s[t];
  }
  for (const t of Object.keys(weekly.v)) {
    const m = own(live?.moves?.v, t), at = m ? late.length - 1 - m[2] : -1, p = Array(more).fill(0), k = Array(more).fill('-'); if (at >= 0) { const w = Math.floor(at / 5); p[w] = +m[1].toPrecision(4); k[w] = 5 * w + 4 - at; }
    v[t] = [...weekly.v[t], ...p].slice(more); b[t] = ((own(weekly.b, t) || '') + k.join('')).slice(more);
  }
  for (const t of Object.keys(sec.i || {})) { const r = sec.i[t].filter(x => x[0] >= gone).map(([w, ...x]) => [w - gone, ...x]); if (r.length) i[t] = r; }
  return { ...sec, weeks: [...weekly.weeks, ...ends].slice(more), v, b, i, s, secTo: weekly.after, short: back, source: weekly.source, closes: weekly.v };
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
