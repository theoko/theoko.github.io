// Fear and greed for every share: the map, the list, and what came of buying at each level. The page Fear & Greed.
import { again, h, fill } from '../assets/lib/dom.js';
import { dataTable } from '../assets/lib/table.js';
import { barChart } from '../assets/lib/chart.js';
import { loadData } from '../assets/lib/data.js'; import { preferGauge, preferMoves } from './prices.js';
import { symbolOf } from './market.js';
import { BANDS, PARTS, bandOf, rowOf, verdict } from './gauge.js';
import { called, cost, jump, pc, placed, roughly, suggest, toneOf, weekdays } from './dial.js'; import { yearFile } from './year-page.js'; import { lastClose } from './following.js'; import { scale, shareMap, tell } from './dial-page.js';

const sign = (x, d = 1) => { if (x == null) return '—'; const t = Math.abs(x * 100).toFixed(d); return `${+t ? (x < 0 ? '−' : '+') : ''}${t}%`; }, tone = x => (x == null ? '' : x < 0 ? 'bad' : 'good'), num = n => n.toLocaleString('en-US'), day = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' }), date = d => `${day(d)}, ${d.slice(0, 4)}`;
const LATER = { 21: '1 month', 63: '3 months', 126: '6 months' }, MONTHS = { 21: 1, 63: 3, 126: 6 }, month = (d, back = 0) => { const x = new Date(d + 'T12:00Z'); x.setUTCDate(1); x.setUTCMonth(x.getUTCMonth() - back); return x.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }); }, note = (...t) => h('p', { class: 'muted small', style: 'margin:4px 0 12px;max-width:46rem' }, ...t), set = { whose: 'good', band: -1, q: '', later: 63 };
let got, moved, live; /** Newer closes collected by scripts/closes.mjs, or null when there are none. */
export const livePrices = () => (live ??= loadData('backtest/live.json').catch(() => null));
/** Forgets the prices read so far, so the next draw reads newer ones. */
export const dropPrices = () => { got = moved = live = undefined; };
const file = () => (got ??= Promise.all([loadData('backtest/gauge.json'), livePrices()]).then(([d, l]) => preferGauge(d, l)).catch(e => { got = null; throw e; }));
/** The year of every price: { v: { TICKER: [movement, last price, trading days since it, lowest, highest] } }. */
export const moves = () => (moved ??= Promise.all([file().catch(() => null), livePrices()]).then(([d, l]) => (d && l?.moves?.v && d.day === l.day ? { ...l.moves, source: l.source } : loadData('backtest/moves.json').then(m => preferMoves(m, l)))).catch(e => { moved = null; throw e; }));
/** The numbers of one company with what is known about its own last price: its day (null when that is not known), and the lowest and highest of the year. days: trading days. */
export const row = (d, m, days, ticker) => { const last = lastClose(m, ticker, days || []), v = m?.v?.[symbolOf(ticker)]; return { r: placed(rowOf(d, ticker), v && { price: v[1], lo: v[3], hi: v[4] }), day: last?.day || null, known: v ? { price: v[1], lo: v[3], hi: v[4], still: v[0] === 0 } : null }; };
const trading = () => loadData('stock-trends/index.json').then(i => i.insiders, () => []);

/** For the answers of tSearch. Null when its price is not known well enough. */
export const fearOf = ticker => Promise.all([file(), moves().catch(() => null), trading()]).then(([d, m, days]) => { const { r, day: on } = row(d, m, days, ticker); return r && { ...r, band: BANDS[bandOf(r.score)][0], day: date(on || d.day) }; }, () => null);
const PRICES = 'stock-trends:prices', two = n => String(n).padStart(2, '0');
/** Today where the visitor is, as 2026-12-23. */
export const today = () => { const d = new Date(); return [d.getFullYear(), two(d.getMonth() + 1), two(d.getDate())].join('-'); };
/** The price that the visitor typed for a share today, or null. A price given here is kept until midnight, only in this browser; zero takes it back. */
export function priceOf(ticker, price) {
  let x = null; try { x = JSON.parse(localStorage.getItem(PRICES)); } catch { /* private window */ } if (x?.day !== today() || !x.v) x = { day: today(), v: {} };
  if (price != null) { if (price > 0) x.v[ticker] = price; else delete x.v[ticker]; try { localStorage.setItem(PRICES, JSON.stringify(x)); } catch { /* counts for this page only */ } } return Object.hasOwn(x.v, ticker) ? x.v[ticker] : null;
}
/** The weekly prices of a share out of yearFile(), or null. */
export const weeksOf = (f, ticker) => { const t = symbolOf(ticker); return f && Object.hasOwn(f.v, t) ? f.v[t] : null; };
/** A share split makes the price fall without anybody losing anything, and then its number is wrong. For a share that lost or won so much, its weekly prices tell whether it went in one step, and the list says so next to the price. */
const cut = r => {
  if (r.below > -0.47 && r.off < 0.45) return null; const box = h('small', { class: 'gday warn' });
  yearFile(r.t).then(f => { const w = weeksOf(f, r.t), x = w && jump(w, f.weeks); if (x) box.textContent = `Split by ${day(x.day)}?`; }, () => { /* its own page says it too */ }); return box;
};
/** The number of a share with its price of today, or of the day that is given. Null when it has too few prices. */
export const withToday = (f, ticker, known, price, day = today()) => { const w = weeksOf(f, ticker); return w && placed(roughly(w, known, { price, after: Math.max(0, weekdays(f.weeks.at(-1), day) - (f.short || 0)) }), known); };
/** The number of a share for a list of somebody's own companies: with the price typed today, or its own one, or else an estimate. */
export const moodOf = async ticker => {
  const [d, m] = await Promise.all([file().catch(() => null), moves().catch(() => null)]), { r, known } = row(d || { v: {}, good: {} }, m, [], ticker), price = priceOf(ticker); if (r && !price) return r;
  const f = await yearFile(ticker).catch(() => null), w = weeksOf(f, ticker); return (price && withToday(f, ticker, known, price)) || r || (w && !known?.still && placed(roughly(w, known), known)) || null;
};
/** Two classes of one company's share have the same number, so the one that more stock pickers own stands for both. */
const once = l => { const seen = new Set(); return l.filter(r => { const k = r.c.split(' ').slice(0, 2).join(' '); return !seen.has(k) && seen.add(k); }); };
/** Every number by its ticker, and the shares that the most stock pickers own, the most first. quarter: the last day of the quarter of those reports. */
export const gauges = () => file().then(d => ({ all: d, day: d.day, quarter: d.quarter, get: t => rowOf(d, t), known: once(Object.keys(d.good).map(t => rowOf(d, t)).filter(r => r?.pickers).sort((a, b) => b.pickers - a.pickers)) }));

const SAYS = { better: ['yes', 'Yes, those in fear did better than the others.'], worse: ['no', 'No, those in fear did worse than the others.'], same: ['same', 'No clear difference. Fear alone was no reason to buy.'], early: ['wait', 'Too early to tell.'] };
/** The part that looks back. */
export function lookBack(d, like) {
  let was = like; const p = d.past, box = h('div', { class: 'stack' }), sel = h('label', { class: 'f' }, 'Looked at again after', h('select', { onchange: e => { set.later = +e.target.value; draw(); } }, Object.keys(p.spans).map(k => h('option', { value: k, selected: +k === set.later }, LATER[k]))));
  function draw() {
    const s = p.spans[set.later], f = s.fear, g = s.greed, [mood, says] = SAYS[verdict(f)], chart = h('div'), rows = s.bands.map((x, i) => x && { name: BANDS[i][0], at: i, ...x }).filter(Boolean);
    fill(box, h('div', { class: 'filters' }, sel), h('div', { class: 'block' }, h('p', { class: 'answer ' + mood }, says), f && h('p', { class: 'muted' }, `From ${month(p.from)} to ${month(d.studyDay || d.day, MONTHS[set.later])}, the last month whose result is known, a company that known funds owned stood in fear at the start of a month ${num(f.n)} times. ${LATER[set.later]} later it had made ${sign(f.mean)} on average, where all these companies together made ${sign(f.all)} over the same months and the S&P 500 ${sign(f.market)}.${verdict(f) === 'same' ? ` A gap of ${sign(f.over)} can be luck.` : ''}`), g && h('p', { class: 'muted' }, `Those in greed, ${num(g.n)} times, made ${sign(g.mean)}, where all of them made ${sign(g.all)} over the same months. ${{ better: 'That is better than the others.', worse: 'That is worse than the others.' }[verdict(g)] || 'That is no clear difference either.'}`)),
      h('div', { class: 'block' }, h('h2', { class: 'h3' }, `${LATER[set.later]} later, against all of them in the same months`), chart),
      dataTable([{ h: 'Level', v: r => r.at, c: r => r.name }, { h: 'Times', v: r => r.n, c: r => num(r.n), r: true }, { h: `${LATER[set.later]} later`, v: r => r.mean, c: r => h('span', { class: tone(r.mean) }, sign(r.mean)), r: true }, { h: 'All of them', v: r => r.all, c: r => sign(r.all), r: true }, { h: 'Difference', v: r => r.over, c: r => h('span', { class: tone(r.over) }, sign(r.over)), r: true }, { h: 'Chance', v: r => r.range?.[0] ?? 0, c: r => h('span', { class: 'nowrap' }, r.range ? `${sign(r.range[0])} to ${sign(r.range[1])}` : 'too few months'), r: true }, { h: 'Beat the average', v: r => r.won, c: r => `${Math.round(100 * r.won)}%`, r: true }], rows, { sort: 0, desc: false, limit: 5, like: was }),
      note('“Chance” is where 95% of the averages fall when whole stretches of months are drawn again a thousand times. A difference counts only when the whole range is on one side of zero. Several levels and three lengths stand side by side here, so one of them can look special by luck.'),
      h('h2', { class: 'h3' }, 'Year by year, 3 months later'), note(verdict(p.spans[63].fear) === 'same' && p.years.every(y => y.fear > y.greed) ? 'Fear looks better than greed in every year here, and still there is no clear difference from the others. Fear comes in months when most shares are down, and after those nearly all of them rose. Against the others in the same months little is left.' : 'A year in which most shares rose makes every level look good. What counts is the difference from all of them in the same months, further up.'), dataTable([{ h: 'Year', v: r => r.y }, { h: 'Times in fear', v: r => r.n, c: r => num(r.n), r: true }, { h: 'After fear', v: r => r.fear ?? -9, c: r => h('span', { class: tone(r.fear) }, sign(r.fear)), r: true }, { h: 'After greed', v: r => r.greed ?? -9, c: r => h('span', { class: tone(r.greed) }, sign(r.greed)), r: true }, { h: 'All of them', v: r => r.all, c: r => sign(r.all), r: true }], p.years, { sort: 0, limit: 10, like: was })); was = null;
    barChart(chart, { values: rows.map(r => r.over), labels: () => rows.map(r => (innerWidth < 380 ? ['0–24', '25–44', '45–54', '55–74', '75+'][r.at] : innerWidth < 560 ? r.name.replace('Extreme ', 'Ext. ') : r.name)), label: `Difference from all of them ${LATER[set.later]} later, by level of fear and greed`, fmt: v => sign(v), height: 220, every: 1 });
  }
  draw(); return box;
}
const PART = ['Against its average', 'Within its year', 'Its last two weeks', 'How calm it was'];
const counting = d => h('details', { class: 'panel' }, h('summary', {}, 'How the number is worked out, and how exact it is'), h('div', { class: 'stack' },
  h('p', {}, `Four parts of its price: ${Object.values(PARTS).map(([w, , t], i) => `${PART[i].toLowerCase()} (${Math.round(100 * w / 63)}%), ${t}`).join('; ')}. RSI is a usual measure of how much larger the rises were than the falls. What insiders and funds do is not in it. That stands on the page `, h('a', { href: '#agreement' }, 'Where they agree'), '.'),
  d.source && h('p', {}, `Today’s numbers come from the daily closing prices that ${d.source} shows, up to ${date(d.day)}. They are collected about once an hour on trading days. While the market is open, the last one is the price at that moment. What came of buying at each level is worked out from the lists of the SEC described next.`),
  h('p', {}, `${d.source ? 'The look back uses' : 'The prices come from'} lists that the SEC publishes about shares that were delivered late. They print a closing price, for most shares on about every second day, and appear two to five weeks later. Checked in December 2026 against the price of every day: half of these numbers were within 2 points and nine of ten within 9. The part about calm is the weakest one.`),
  h('p', {}, 'A share with a price on fewer than a third of the days gets no exact number, and its own page then shows an estimate where it can. A share that is listed for less than four months has none, and neither has one whose price hardly moves, such as a fund of short government bonds. “Split by Nov 12?” next to a price says that it nearly halved or doubled in one step until that week. If that was a share split, the number is wrong.'),
  h('p', {}, `“Held by known funds” means among the ten largest positions of a well-known fund, or the shares that the most stock pickers own, or those with the most money of all managers, by the reports for the quarter to ${date(d.quarter)}. It is no promise that a company is good.`)));
const PAST = d => h('p', { class: 'muted small' }, `Every company gets its number at the start of each month and is bought on the close of the day after: ${num(d.past.n)} readings of ${num(d.past.companies)} companies in ${d.past.months} months. Only companies count that known funds owned by the reports that were public at that time, so those that failed later are in it too. A share that stopped trading counts with its last price. Dividends and costs are left out on both sides. Not advice.`);

/** view: "past" looks back, everything else shows the shares. tools: title and star of the page, names() with every listed company, owners(), days() with the trading days. */
export async function gaugePage(host, view, { title, star, names, owners, days, still, fail }) {
  if (!host.firstChild) fill(host, h('div', { class: 'panel row' }, h('span', { class: 'spin' }), 'Loading prices')); let d, all, g, m, on, own; try { [d, g, all, m, on, own] = await Promise.all([file(), gauges(), names().catch(() => []), moves().catch(() => null), days().catch(() => []), owners()]); } catch { return fail(host, 'The prices did not load. Reload the page to try again.'); }
  if (view === 'past') return void fill(host, lookBack(d, still && host), PAST(d)); if (!own) owners(15000).then(f => { own = f; });
  const good = new Set(Object.keys(d.good)), every = new Map(), take = (t, c, k) => { const key = symbolOf(t), old = every.get(key); if (old?.k) return; const x = row(d, m, on, t); if (x.r) every.set(key, Object.assign(old || {}, x.r, { t, c, k, on: x.day, held: good.has(key), bare: !k && !c })); };
  for (const [t, k, c] of all) take(t, c, k); for (const t of good) if (!every.has(t)) take(d.good[t][0], d.good[t][1]);
  let was = still && host.querySelector('.gtable'); const map = h('div', { class: 'map-host' }), list = h('div', { class: 'gtable' }), chips = h('div', { class: 'row', role: 'group', 'aria-label': 'Zone' }), q = h('input', { type: 'search', value: set.q, autocomplete: 'off', placeholder: 'Ticker or name', 'aria-label': 'Ticker or name', oninput: () => { set.q = q.value; set.band = -1; side(); draw(true); } });
  const pick = f => again(chips, () => { f(); draw(true); }), chip = (on, text, f) => h('button', { class: 'btn sm' + (on ? ' on' : ''), type: 'button', 'aria-pressed': on, onclick: () => pick(f) }, text);
  /** While somebody types, all shares are searched, whatever was chosen before. speak: tells a screen reader how many are left. */
  function draw(speak) {
    const s = set.q.trim(), rows = [...every.values()], fit = s ? suggest(all, s, own, 1e5) : [], near = fit[0]?.near, hits = s ? new Map((near ? fit.slice(0, 6) : fit).map((x, i) => [symbolOf(x.t), i])) : null, found = hits ? rows.filter(r => hits.has(symbolOf(r.t))) : rows.filter(r => (set.whose === 'all' ? !r.bare : r.held)), l = found.filter(r => set.band < 0 || bandOf(r.score) === set.band), other = fit.slice(0, 3).filter(x => !every.has(symbolOf(x.t)));
    fill(chips, chip(set.band < 0, `All ${num(found.length)}`, () => { set.band = -1; }), BANDS.map(([n], b) => chip(set.band === b, [h('i', { class: 'zone ' + toneOf(BANDS[b][1]), 'aria-hidden': 'true' }), `${n} ${num(found.filter(r => bandOf(r.score) === b).length)}`], () => { set.band = set.band === b ? -1 : b; })));
    const cols = [{ h: 'Company', v: r => r.t, c: r => h('div', { class: 'gname' }, star(r), h('a', { href: '#company=' + encodeURIComponent(r.t) }, h('b', {}, r.t), h('small', {}, called(r.t, r.c, title)))) }, { h: 'Fear and greed', v: r => r.score, c: r => scale(r.score) }, { h: 'Last price', v: r => r.price, c: r => [cost(r.price), h('small', { class: 'gday' }, r.on ? day(r.on) : `up to ${day(d.day)}`), cut(r)], r: true }, { h: 'Under its high', v: r => r.below, c: r => (r.below > -0.005 ? 'at its high' : pc(r.below)), r: true }, { h: 'Against its half-year average', v: r => r.off, c: r => { const t = pc(r.off); return t === '0%' ? t : (r.off < 0 ? '−' : '+') + t; }, r: true }];
    // While somebody types, the best match stands first. Otherwise the list begins with the most fearful, or with the greediest when greed was asked for.
    if (hits) l.sort((a, b) => hits.get(symbolOf(a.t)) - hits.get(symbolOf(b.t))); fill(list, near && h('p', { class: 'also' }, `Nothing is called “${s}”. Did you mean one of these?`), l.length > 0 && dataTable(cols, l, { ...(!hits && { sort: 1, desc: set.band > 2 }), limit: 25, like: was }), !l.length && h('div', { class: 'panel empty' }, other.length ? 'No exact number.' : s && !found.length ? `Nothing here is called “${s}”.` : 'No share stands at this level.'), other.length > 0 && h('p', { class: 'also' }, 'With an estimate or without a number: ', other.map((x, i) => [i > 0 && ', ', h('a', { href: '#company=' + encodeURIComponent(x.t) }, `${called(x.t, x.c, title)} (${x.t})`)]), '.'));
    was = null; if (speak) tell(`${num(l.length)} ${l.length === 1 ? 'share' : 'shares'}`);
  }
  const whose = h('div', { class: 'row', role: 'group', 'aria-label': 'Companies' }), side = () => { for (const b of whose.children) { const on = !set.q.trim() && b.dataset.whose === set.whose; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } };
  fill(whose, [['good', `Held by known funds, ${good.size}`], ['all', `All with an exact number, ${num([...every.values()].filter(r => !r.bare).length)}`]].map(([v, t]) => h('button', { class: 'btn sm', type: 'button', 'data-whose': v, onclick: () => { set.whose = v; set.q = q.value = ''; side(); draw(true); } }, t))); side();
  fill(host, h('section', { class: 'part first' }, h('div', { class: 'part-head' }, h('h2', {}, 'The best-known shares'), h('p', {}, MAP(g))), map),
    h('section', { class: 'part' }, h('div', { class: 'part-head' }, h('h2', {}, 'Find yours'), h('p', {}, `Prices up to ${date(d.day)}. Within four weeks about half of all shares move to another zone, as a check in December 2026 showed, so press one and type what it costs today. This is not CNN’s index, and not advice.`)),
      h('div', { class: 'gfilter' }, q, whose), chips, list), counting(d));
  draw(); shareMap(map, g.known);
}
/** What the map shows, in a sentence. */
export const MAP = g => `${g.known.length} of the shares that the most stock pickers own: managers of large sums who hold no more than 60 different shares. Each stands at its own number, by its prices up to ${date(g.day)}.`;
