// Live market sources. Each is asked once, kept for a while in this browser, and may fail without stopping the others.
import { getJson } from '../assets/lib/dom.js';
import { rsi, fromAverage, sahm, standing } from './market.js';
import { yields } from './curve-page.js';

const KEEP = 'super-market-v1'; let mem = {}; try { mem = JSON.parse(localStorage.getItem(KEEP)) || {}; } catch { /* private window */ }
if (!mem.mood?.v?.read) delete mem.mood; // Before 4.0.0 the time of CNN's reading was not kept. Without it nobody can say of which day it is.
async function kept(key, hours, ask) {
  const old = mem[key], fresh = old && Date.now() - old.at < hours * 36e5; if (fresh) return { ...old, stale: false };
  try { const v = await ask(); mem[key] = { v, at: Date.now() }; try { localStorage.setItem(KEEP, JSON.stringify(mem)); } catch { /* full or private */ } return { ...mem[key], stale: false }; } catch { return old && Date.now() - old.at < 7 * 864e5 ? { ...old, stale: true } : null; }
}
// CNN sends the last day twice after the close, so the S&P 500 keeps one value a day.
const iso = ms => new Date(+ms).toISOString().slice(0, 10), last = l => l?.data?.at(-1)?.y;
const ask = {
  mood: () => kept('mood', 0.5, async () => { const j = await getJson('https://production.dataviz.cnn.io/index/fearandgreed/graphdata', { timeout: 15000 }), sp = [...new Map(j.market_momentum_sp500.data.map(d => [iso(d.x), +d.y]))]; if (!(j.fear_and_greed.score >= 0) || sp.length < 60) throw new Error('shape'); return { read: j.fear_and_greed.timestamp, score: j.fear_and_greed.score, label: j.fear_and_greed.rating, week: j.fear_and_greed.previous_1_week, month: j.fear_and_greed.previous_1_month, year: j.fear_and_greed.previous_1_year, sp, vix: last(j.market_volatility_vix), credit: j.junk_bond_demand.score, spread: last(j.junk_bond_demand), putcall: last(j.put_call_options), breadth: j.stock_price_breadth.score, strength: j.stock_price_strength.score, haven: j.safe_haven_demand.score, past: j.fear_and_greed_historical.data.map(d => [iso(d.x), +d.y]) }; }).then(x => x && { ...x, old: Date.now() - Date.parse(x.v.read) > 4 * 864e5 }),
  curve: () => kept('curve', 6, yields),
  rates: () => kept('rates', 6, async () => { const j = await getJson('https://markets.newyorkfed.org/api/rates/all/latest.json', { timeout: 12000 }), r = j.refRates.find(x => x.type === 'EFFR'); return { day: r.effectiveDate, effr: r.percentRate, lo: r.targetRateFrom, hi: r.targetRateTo }; }),
  jobs: () => kept('jobs', 24, async () => { const j = await getJson('https://api.bls.gov/publicAPI/v2/timeseries/data/LNS14000000', { timeout: 15000 }), d = j.Results.series[0].data.filter(x => Number.isFinite(+x.value)).reverse(); if (d.length < 15) throw new Error('short'); return { month: `${d.at(-1).periodName} ${d.at(-1).year}`, now: +d.at(-1).value, sahm: sahm(d.map(x => +x.value)) }; }),
  prices: () => kept('prices', 24, async () => { const j = await getJson('https://api.bls.gov/publicAPI/v2/timeseries/data/CUUR0000SA0', { timeout: 15000 }), d = j.Results.series[0].data.filter(x => Number.isFinite(+x.value)), at = d[0], ago = d.find(x => x.period === at.period && +x.year === +at.year - 1); return { month: `${at.periodName} ${at.year}`, change: ago ? +at.value / +ago.value - 1 : null }; }),
  futures: () => kept('futures', 12, async () => { const j = await getJson('https://publicreporting.cftc.gov/resource/gpe5-46if.json?' + new URLSearchParams({ $limit: '53', $order: 'report_date_as_yyyy_mm_dd DESC', cftc_contract_market_code: '13874A' }), { timeout: 15000 }), n = (r, k) => (+r[k + '_long'] || +r[k + '_long_all'] || 0) - (+r[k + '_short'] || +r[k + '_short_all'] || 0), l = j.map(r => ({ day: r.report_date_as_yyyy_mm_dd.slice(0, 10), open: +r.open_interest_all, dealer: n(r, 'dealer_positions'), asset: n(r, 'asset_mgr_positions'), funds: n(r, 'lev_money_positions') })).reverse(); if (l.length < 10) throw new Error('short'); return l; }),
};
let first; /** Only what CNN says about the mood and the S&P 500, for the page that does not wait for the others. old: CNN answers, but with a reading of more than four days ago, longer than any weekend. */
export const mood = () => (first ||= ask.mood());
const together = l => {
  const got = Object.fromEntries(Object.keys(ask).map((k, i) => [k, l[i]])), m = got.mood?.v, sp = m?.sp.map(x => x[1]), f = got.futures?.v;
  return { ...got, read: { mood: m?.score, vix: m?.vix, credit: m?.credit, trend: sp && fromAverage(sp), rsi: sp && rsi(sp), curve: got.curve ? got.curve.v.ten - got.curve.v.two : null, sahm: got.jobs?.v.sahm, funds: f && standing(f.map(x => x.funds / x.open)) } };
};
let all; /** Everything at once. Each entry is { v, at, stale } or null, next to the figures the rules use. Nobody waits longer than six seconds for a source. `late` says whether one of those left out has answered after all; then the next call has it. */
export const market = () => (all ||= (async () => {
  const asked = Object.keys(ask).map(k => (k === 'mood' ? mood() : ask[k]())), now = await Promise.all(asked.map(p => Promise.race([p, new Promise(r => setTimeout(r, 6000, null))])));
  return { ...together(now), late: Promise.all(asked).then(l => { const more = l.some((v, i) => v && !now[i]); if (more) all = Promise.resolve(together(l)); return more; }) };
})());
