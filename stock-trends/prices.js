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

/**
 * The same for a file of weekly prices: the weeks after the SEC's last one follow it, and as many leave at the front, so it stays one year.
 * live.weeks: { after: the SEC's last week, ends, back: trading days that the last week still has to go, v: { TICKER: [price, …] }, k: { TICKER: what the older prices are multiplied with after a split, or [that factor, how many of the newest SEC weeks are already right] } }.
 */
export function preferYear(sec, live) {
  const l = live?.weeks, n = l?.ends?.length;
  if (!n || l.after !== sec.weeks.at(-1)) return sec;
  const own = (o, t) => (o && Object.hasOwn(o, t) ? o[t] : null), v = {}, b = {}, i = {};
  for (const t of Object.keys(sec.v)) {
    const more = own(l.v, t) || Array(n).fill(0), [k, right = 0] = [own(l.k, t) || 1].flat(), old = sec.v[t].length - right;
    v[t] = [...sec.v[t].map((p, w) => (k === 1 || w >= old ? p : +(p * k).toPrecision(4))), ...more].slice(n);
    // A week that has not ended yet stands on its real trading day.
    if (own(sec.b, t)) b[t] = (sec.b[t] + more.map((p, w) => (!p ? '-' : w === n - 1 ? l.back || 0 : 0)).join('')).slice(n);
  }
  for (const t of Object.keys(sec.i || {})) { const r = sec.i[t].filter(x => x[0] >= n).map(([w, ...x]) => [w - n, ...x]); if (r.length) i[t] = r; }
  return { ...sec, weeks: [...sec.weeks, ...l.ends].slice(n), v, b, i, secTo: l.after, short: l.back || 0, source: live.source };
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
