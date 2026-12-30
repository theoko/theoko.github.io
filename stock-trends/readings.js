// What the New York Fed, the Bureau of Labor Statistics and the CFTC answer, as the pages read it. The collector scripts/market.mjs and the browser use the same functions, so both say the same. No DOM and no network here.
import { sahm } from './market.js';

export const FED = 'https://markets.newyorkfed.org/api/rates/all/latest.json', BLS = 'https://api.bls.gov/publicAPI/v2/timeseries/data/', JOBS = 'LNS14000000', CPI = 'CUUR0000SA0';
export const FUTURES = 'https://publicreporting.cftc.gov/resource/gpe5-46if.json?' + new URLSearchParams({ $limit: '53', $order: 'report_date_as_yyyy_mm_dd DESC', cftc_contract_market_code: '13874A' });
const DAY = /^\d{4}-\d\d-\d\d$/, called = m => new Date(m + '-15T12:00Z').toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

/** The rate at which banks lent to each other overnight, and the range that the Fed aims at. */
export function fedOf(j) {
  const r = j.refRates.find(x => x.type === 'EFFR'); if (!DAY.test(r.effectiveDate) || !Number.isFinite(r.percentRate)) throw new Error('shape');
  return { day: r.effectiveDate, effr: r.percentRate, lo: r.targetRateFrom, hi: r.targetRateTo };
}
/** The months of one series of the BLS, the oldest first: [['2026-11', 4.5], …]. A month without a number, such as October 2025, is left out. */
export function monthsOf(j) {
  const l = j.Results.series[0].data.filter(x => /^M(0\d|1[0-2])$/.test(x.period) && Number.isFinite(+x.value)).map(x => [`${x.year}-${x.period.slice(1)}`, +x.value]).sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0));
  if (l.length < 15) throw new Error('short'); return l;
}
/** Unemployment: the newest month, and how far the last three stand above the lowest three of the year before. */
export function jobsOf(months) { const l = months.slice(-36), at = l.at(-1); if (l.length < 15) throw new Error('short'); return { month: called(at[0]), now: at[1], sahm: sahm(l.map(x => x[1])) }; }
/** Consumer prices against the same month a year before. */
export function pricesOf(months) { const [m, v] = months.at(-1), ago = months.find(x => x[0] === `${+m.slice(0, 4) - 1}${m.slice(4)}`); return { month: called(m), change: ago ? v / ago[1] - 1 : null }; }
/** Who holds futures on the S&P 500, a year of weeks, the oldest first: contracts bought minus contracts sold. */
export function futuresOf(j) {
  const n = (r, k) => (+r[k + '_long'] || +r[k + '_long_all'] || 0) - (+r[k + '_short'] || +r[k + '_short_all'] || 0), l = j.map(r => ({ day: r.report_date_as_yyyy_mm_dd.slice(0, 10), open: +r.open_interest_all, dealer: n(r, 'dealer_positions'), asset: n(r, 'asset_mgr_positions'), funds: n(r, 'lev_money_positions') })).reverse();
  if (l.length < 10 || !l.every(x => DAY.test(x.day) && x.open > 0)) throw new Error('short'); return l;
}

/** For how many hours an answer that was collected here counts as the newest there is. They are collected every day, weekends too, and a run can come some hours late. */
export const COPY = 40;
/**
 * One reading in the collected files as { v, at }, or null when it is not there. at: when its source last answered.
 * market: data/market/index.json, rates: data/rates/index.json, which also holds unemployment.
 */
export function copyOf(key, { market, rates }) {
  try {
    const x = key === 'jobs' ? { at: rates.asked, v: jobsOf(rates.jobs) } : key === 'rates' ? { at: market.fed.at, v: market.fed.v } : key === 'prices' ? { at: market.cpi.at, v: pricesOf(market.cpi.v) } : key === 'futures' ? { at: market.futures.at, v: market.futures.v } : null;
    return x && x.v && Number.isFinite(Date.parse(x.at)) ? { v: x.v, at: Date.parse(x.at) } : null;
  } catch { return null; }
}
const clock = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
/** The day in New York and the minutes since its midnight. */
const inNewYork = t => { const p = Object.fromEntries(clock.formatToParts(t).map(x => [x.type, x.value])); return { day: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute, work: !/^S/.test(p.weekday) }; };
/**
 * Whether the BLS may have a new month: it brings them out at 8:30 in the morning, New York time, on a weekday that it sets. month: the newest one on file, such as '2026-11'. While the month before
 * this one is missing, the BLS is asked at 8:40 and once more at 10:00, and not in between: it allows few questions from one address.
 */
export function newMonthDue(month, asked, now) {
  const n = inNewYork(now), [y, m] = n.day.split('-').map(Number), before = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`; if (!n.work || (month && month >= before)) return false; if (!Number.isFinite(Date.parse(asked))) return true;
  const last = inNewYork(Date.parse(asked)); return [8 * 60 + 40, 10 * 60].some(at => n.min >= at && (last.day < n.day || (last.day === n.day && last.min < at)));
}
/** Whether the BLS did not answer a short while ago. It counts every question, so nobody asks it again at once. tried: when it was asked in vain. */
export const waiting = (tried, now) => now - Date.parse(tried) < 3 * 36e5;
/** The hours after which the collector asks again when it runs all day. entry: { at, v, tried } as on file. */
export const AGAIN = { fed: 3, futures: 6, cpi: 20 };
export const dueNow = (key, entry, now) => (key === 'cpi' && waiting(entry?.tried, now) ? false : !(now - Date.parse(entry?.at) < AGAIN[key] * 36e5) || (key === 'cpi' && newMonthDue(entry.v?.at(-1)?.[0], entry.at, now)));
