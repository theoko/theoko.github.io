// The market readings. The collector asks most sources every day and keeps the answers in data/market and data/rates. A source is asked from here when that copy is old, and CNN always, because its numbers are not collected.
// What a source said to this browser is kept for a while. Each may fail without stopping the others.
import { onDrop, once } from './once.js'; import { getJson } from '../assets/lib/dom.js'; import { loadData } from '../assets/lib/data.js';
import { rsi, fromAverage, standing } from './market.js';
import { rates } from './curve-page.js'; import { read as yieldsOf } from './curve.js';
import { livePrices } from './gauge-page.js';
import { BLS, COPY, CPI, FED, FUTURES, JOBS, copyOf, fedOf, futuresOf, jobsOf, monthsOf, pricesOf } from './readings.js';

const KEEP = 'super-market-v1', HOUR = 36e5; let mem = {}; try { mem = JSON.parse(localStorage.getItem(KEEP)) || {}; } catch { /* private window */ }
if (!mem.mood?.v?.read) delete mem.mood; // Before 4.0.0 the time of CNN's reading was not kept. Without it nobody can say of which day it is.
/**
 * { v, at, stale, copy } or null. at: when the source said it. stale: it did not answer now, and this is older than it should be. copy: collected by this site, and not from an earlier visit.
 * ask: the question to the source itself, have: what this site has collected of it, { v, at } or null.
 */
async function kept(key, hours, ask, have = async () => null) {
  const copy = await have().catch(() => null), old = mem[key], now = Date.now(); if (copy && now - copy.at < COPY * HOUR) return { ...copy, stale: false, copy: true };
  if (old && now - old.at < hours * HOUR) return { ...old, stale: false };
  try { const v = await ask(); mem[key] = { v, at: Date.now() }; try { localStorage.setItem(KEEP, JSON.stringify(mem)); } catch { /* full or private */ } return { ...mem[key], stale: false }; } catch { /* the source does not answer */ }
  const mine = old && now - old.at < 7 * 24 * HOUR ? old : null; return copy && !(mine?.at > copy.at) ? { ...copy, stale: true, copy: true } : mine ? { ...mine, stale: true } : null;
}
const file = once(() => loadData('market/index.json')), collected = key => async () => { const [market, d] = await Promise.all([file().catch(() => null), rates().catch(() => null)]); return copyOf(key, { market, rates: d }); };
// CNN sends the last day twice after the close, so the S&P 500 keeps one value a day.
const iso = ms => new Date(+ms).toISOString().slice(0, 10), last = l => l?.data?.at(-1)?.y, get = (url, ms = 15000) => getJson(url, { timeout: ms });
const ask = {
  mood: () => kept('mood', 0.5, async () => { const j = await get('https://production.dataviz.cnn.io/index/fearandgreed/graphdata'), sp = [...new Map(j.market_momentum_sp500.data.map(d => [iso(d.x), +d.y]))]; if (!(j.fear_and_greed.score >= 0) || sp.length < 60) throw new Error('shape'); return { read: j.fear_and_greed.timestamp, score: j.fear_and_greed.score, label: j.fear_and_greed.rating, week: j.fear_and_greed.previous_1_week, month: j.fear_and_greed.previous_1_month, year: j.fear_and_greed.previous_1_year, sp, vix: last(j.market_volatility_vix), credit: j.junk_bond_demand.score, spread: last(j.junk_bond_demand), putcall: last(j.put_call_options), breadth: j.stock_price_breadth.score, strength: j.stock_price_strength.score, haven: j.safe_haven_demand.score, past: j.fear_and_greed_historical.data.map(d => [iso(d.x), +d.y]) }; }).then(x => x && { ...x, old: Date.now() - Date.parse(x.v.read) > 4 * 24 * HOUR }),
  // The Treasury answers no browser, so there is only what was collected. It prints on every trading day, and no weekend is longer than four days.
  curve: () => rates().then(d => { const v = yieldsOf(d.now), at = Date.parse(d.updated); return { v, at, copy: true, stale: Date.now() - Date.parse(v.day) > 6 * 24 * HOUR }; }, () => null),
  rates: () => kept('rates', 6, async () => fedOf(await get(FED, 12000)), collected('rates')),
  jobs: () => kept('jobs', 24, async () => jobsOf(monthsOf(await get(BLS + JOBS))), collected('jobs')),
  prices: () => kept('prices', 24, async () => pricesOf(monthsOf(await get(BLS + CPI))), collected('prices')),
  futures: () => kept('futures', 12, async () => futuresOf(await get(FUTURES)), collected('futures')),
};
/** Only what CNN says about the mood and the S&P 500, for the page that does not wait for the others. old: CNN answers, but with a reading of more than four days ago, longer than any weekend. */
export const mood = once(ask.mood);
/** The closing prices of SPY, the largest fund of the S&P 500, as [[day, price], …], for when CNN does not answer. Null when they are not here. */
export const fund = async () => { const l = await livePrices(); return l?.index?.length > 60 && l.index.length === l.moves?.days?.length ? l.moves.days.map((d, i) => [d, l.index[i]]) : null; };
const together = (l, spy) => {
  const got = Object.fromEntries(Object.keys(ask).map((k, i) => [k, l[i]])), m = got.mood?.v, index = m?.sp || spy, sp = index?.map(x => x[1]), f = got.futures?.v;
  return { ...got, index, spy: !m && Boolean(spy), read: { mood: m?.score, vix: m?.vix, credit: m?.credit, trend: sp && fromAverage(sp), rsi: sp && rsi(sp), curve: got.curve ? got.curve.v.ten - got.curve.v.two : null, sahm: got.jobs?.v.sahm, funds: f && standing(f.map(x => x.funds / x.open)) } };
};
let all; /** Everything at once. Each entry is { v, at, stale } or null, next to the figures the rules use. index: the S&P 500 day by day, or SPY when CNN is silent, and then spy is true. Nobody waits longer than six seconds for a source. `late` says whether one of those left out has answered after all; then the next call has it. */
export const market = () => (all ||= (async () => {
  const asked = Object.keys(ask).map(k => (k === 'mood' ? mood() : ask[k]())), within = p => Promise.race([p, new Promise(r => setTimeout(r, 6000, null))]), [spy, ...now] = await Promise.all([fund().catch(() => null), ...asked].map(within));
  return { ...together(now, spy), late: Promise.all(asked).then(l => { const more = l.some((v, i) => v && !now[i]); if (more) all = Promise.resolve(together(l, spy)); return more; }) };
})());
onDrop(() => { all = undefined; });
