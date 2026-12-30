// The files and the live readings behind the pages of Stock Trends. Each is asked for once, and again after drop(). app.js draws with them, and facts() hands them to ask.js, also when tSearch asks.
import { loadData } from '../assets/lib/data.js'; import { dayOf, marketDay } from '../assets/lib/day.js';
import { CALLED, issued } from './dial.js'; import { title } from './daily.js'; import { timely } from './late.js'; import { press } from './press.js'; import { current } from './lobby.js'; import { counted, symbolOf } from './market.js'; import { placeOf } from './same.js';
import { gauges, moves, row } from './gauge-page.js'; import { loadFunds } from './funds-page.js'; import { market } from './live.js'; import { ask as datesOf } from './results-live.js'; import { dear, worth, worthSentence } from './value-page.js';

const kept = []; export const once = f => { let p; const g = () => (p ||= f().catch(e => { p = null; throw e; })); g.drop = () => { p = null; }; kept.push(g); return g; };
/** Forgets what was loaded, so that the next one to ask gets it anew. */
export const drop = () => { for (const g of kept) g.drop(); };
export const index = once(() => loadData('stock-trends/index.json'));
export const within = (p, ms) => Promise.race([p.catch(() => undefined), new Promise(r => setTimeout(r, ms))]);
const highs = once(() => loadData('stock-trends/highs.json').catch(() => ({})));
export const dayFiles = async (kind, n) => { const days = (await index())[kind].slice(0, n), out = await Promise.all(days.map(d => loadData(`stock-trends/${kind}/${d}.json`).then(l => l.map(x => ({ ...x, f: d })), () => null))); const good = out.filter(Boolean); if (!good.length) throw new Error('none'); if (kind !== 'insiders') return { days, rows: good.flat() }; const H = await highs(), split = good.map(l => counted(l, H)), of = k => split.flatMap(x => x[k]); return { days, rows: of('rows'), moved: of('moved'), away: of('away'), twice: of('twice'), odd: of('odd') }; };
/** Every trade of insiders that counts once, also what they did not buy on the market. */
export const everyTrade = n => dayFiles('insiders', n).then(d => ({ ...d, rows: [...d.rows, ...d.away] }));
export const house = once(() => loadData('stock-trends/congress.json'));
export const lda = once(async () => { const d = await loadData('stock-trends/lobbying.json'); return { ...d, ...current(d.filings) }; });
export const holdersAll = once(() => dayFiles('holders', 60));
export const news = once(() => loadData('stock-trends/news.json').then(d => ({ ...d, press: press(d.press) })));
/** The companies: [ticker, number at the SEC, name]. */
export const names = once(async () => {
  const [l, g, f] = await Promise.all([loadData('stock-trends/tickers.json'), gauges().catch(() => null), within(loadFunds(), 1500)]), have = new Set(l.map(x => symbolOf(x[0]))), firms = new Map(), nameOf = t => { const s = f?.by.get(t); return Object.hasOwn(CALLED, t) ? CALLED[t] : s && !s.fund && firms.get(s.name) === 1 ? s.name : ''; }; for (const s of f?.shares || []) firms.set(s.name, (firms.get(s.name) || 0) + 1);
  return [...issued(l, title), ...Object.keys(g?.all.v || {}).filter(t => !have.has(t)).map(t => [t, null, nameOf(t)])];
});
/** Which ticker the most large managers own, to put the best-known company first, see placeOf(). Waits for it only so long, and gives nothing when it is late. */
export const owners = (ms = 1000) => within(owned(), ms), owned = once(() => loadFunds().then(f => placeOf(f.shares)));

const oldest = l => l.reduce((a, x) => (x < a ? x : a));
/** What five groups of buyers and sellers did, for agree.js. */
export const agreement = async () => {
  const [ins, con, five, f, l] = await Promise.all([dayFiles('insiders', 60), house(), holdersAll(), loadFunds(), names()]), dash = t => t?.replace(/[./]/, '-'), by = new Map(); for (const [t, k] of l) if (!by.has(k) || (!f.by.has(by.get(k)) && f.by.has(t))) by.set(k, t);
  return { insiders: ins.rows.map(r => ({ ...r, t: dash(r.t) })), house: Object.values(con.filings).flatMap(x => x.trades.filter(t => timely({ date: t.date, filed: x.filed })).map(t => ({ ticker: dash(t.ticker), side: t.side, name: x.name }))), funds: f, five: five.rows, tickerOf: k => by.get(k), numberOf: t => l.find(x => x[0] === t)?.[1], since: { insiders: oldest(ins.days), house: oldest(Object.values(con.filings).map(x => x.filed)), pickers: f.quarters, known: f.quarters, five: oldest(five.days) } };
};

/** Where the answers of ask.js come from. */
export const facts = () => ({
  today: marketDay(), here: dayOf(), names, place: () => owners(8000).then(p => p || (() => 0), () => () => 0), insiders: () => dayFiles('insiders', 60), holders: holdersAll, house, funds: loadFunds, market, agreement, news, lobbying: lda, days: () => loadData('stock-trends/days.json'),
  gauges: async () => { const [g, mv] = await Promise.all([gauges(), moves().catch(() => null)]); return { day: g.day, known: g.known.map(r => row(g.all, mv, [], r.t).r || r) }; },
  reading: async t => { const [g, mv, days] = await Promise.all([gauges(), moves().catch(() => null), index().then(i => i.insiders, () => [])]), { r, day, known } = row(g.all, mv, days, t); return (r || known) && { r, known, day: day || g.day }; },
  worth: async () => { const c = await worth(); return { says: worthSentence(c), high: dear(c) }; }, next: async k => (await datesOf([k])).answers[k],
});
