// When the companies of a list publish their next results, and when they did over the last year. The visitor's browser asks SEC EDGAR, a few companies at a time, and keeps the answers for a day.
import { getJson } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { marketDay } from '../assets/lib/day.js';
import { nextResults, quarters } from './following.js'; import { livePrices } from './gauge-page.js';

const KEY = 'stock-trends:results', FRESH = 20 * 36e5, MOST = 300;
const kept = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const running = new Map();
/** What the filings of a company say: { next, days } with the estimate of nextResults() and the days of its last results, newest first. A quarter that was told on two days is left out. */
export const answerOf = a => ({ next: nextResults(a, marketDay()), days: quarters(a).list.filter(q => !q.twice).slice(0, 6).map(q => q.day) });
function keep(k, a) {
  const x = { at: Date.now(), ...answerOf(a) }, all = Object.entries({ ...kept(), [k]: x }).sort((p, q) => q[1].at - p[1].at).slice(0, MOST);
  try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(all))); } catch { /* asked again next time */ } return x;
}
/** Null when the SEC did not answer. */
function one(k) {
  const old = kept()[k]; if (old && Date.now() - old.at < FRESH) return Promise.resolve(old);
  if (!running.has(k)) running.set(k, getJson(`https://data.sec.gov/submissions/CIK${String(k).padStart(10, '0')}.json`).then(a => keep(k, a), () => null).finally(() => running.delete(k)));
  return running.get(k);
}
/** Asks about every company number of the list and hands each answer to `each` as it comes. Resolves to { answers, failed }. */
export async function ask(ks, each = () => {}) {
  const todo = [...new Set(ks)], answers = {}, failed = [];
  await Promise.all(Array.from({ length: 4 }, async () => { while (todo.length) { const k = todo.shift(), x = await one(k); if (x) answers[k] = x; else failed.push(k); each(k, x); } }));
  return { answers, failed };
}
/** How far the shares went in their largest steps of the last year, from daily closes, or from the prices of the SEC while those reach further. */
export const leapsFile = async () => {
  const file = f => loadData(`backtest/${f}.json`).catch(() => null), [sec, now] = await Promise.all([file('steps'), livePrices()]);
  return (now?.steps && !(sec?.dates.at(-1) >= now.steps) && await file('steps-live')) || sec;   // asked for only when the prices say that it is there
};
