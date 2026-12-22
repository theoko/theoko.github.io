// Fear and greed for one company at a time, and what came of buying at each level. The second tab of the page Sentiment.
import { h, fill } from '../assets/lib/dom.js';
import { dataTable } from '../assets/lib/table.js';
import { barChart } from '../assets/lib/chart.js';
import { loadData } from '../assets/lib/data.js';
import { symbolOf } from './market.js';
import { BANDS, PARTS, bandOf, verdict } from './gauge.js';

const sign = (x, d = 1) => { if (x == null) return '—'; const t = Math.abs(x * 100).toFixed(d); return `${+t ? (x < 0 ? '−' : '+') : ''}${t}%`; }, tone = x => (x == null ? '' : x < 0 ? 'bad' : 'good'), num = n => n.toLocaleString('en-US'), usd = v => v.toLocaleString('en-US', { style: 'currency', currency: 'USD' }), day = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' }), date = d => `${day(d)}, ${d.slice(0, 4)}`;
const LATER = { 21: '1 month', 63: '3 months', 126: '6 months' }, note = (...t) => h('p', { class: 'muted small', style: 'margin:4px 0 12px;max-width:46rem' }, ...t), set = { whose: 'good', order: 'fear', q: '', later: 63 }, WORDS = Object.values(PARTS).map(p => p[1]);
let got; const file = () => (got ??= loadData('backtest/gauge.json').catch(e => { got = null; throw e; }));

/** One company of the file as an object, or null when it has no number. */
export function rowOf(d, ticker) { const t = symbolOf(ticker), v = Object.hasOwn(d.v, t) && d.v[t]; if (!v) return null; const own = Object.hasOwn(d.good, t) ? d.good[t] : null; return { key: t, t: own?.[0] || ticker, c: own?.[1] || '', score: v[0], parts: v.slice(1, 5), price: v[5], off: v[6] / 100, below: v[7] / 100, funds: own?.[2] || 0, pickers: own?.[3] || null, good: Boolean(own) }; }
const dial = s => h('div', { class: 'dial', role: 'img', 'aria-label': `${s} of 100, ${BANDS[bandOf(s)][0].toLowerCase()}` }, h('i', { style: `left:${s}%` }));
/** For the page of a company. Null when its price is not known well enough. */
export const fearOf = ticker => file().then(d => { const r = rowOf(d, ticker); return r && { ...r, band: BANDS[bandOf(r.score)][0], day: date(d.day) }; }, () => null);

const SAYS = { better: ['yes', 'Yes, those in fear did better than the others.'], worse: ['no', 'No, those in fear did worse than the others.'], same: ['same', 'No clear difference. Fear alone was no reason to buy.'], early: ['wait', 'Too early to tell.'] };
/** The part that looks back. */
export function lookBack(d) {
  const p = d.past, box = h('div', { class: 'stack' }), sel = h('label', { class: 'f' }, 'Looked at again after', h('select', { onchange: e => { set.later = +e.target.value; draw(); } }, Object.keys(p.spans).map(k => h('option', { value: k, selected: +k === set.later }, LATER[k]))));
  function draw() {
    const s = p.spans[set.later], f = s.fear, g = s.greed, [mood, says] = SAYS[verdict(f)], chart = h('div'), rows = s.bands.map((x, i) => x && { name: BANDS[i][0], at: i, ...x }).filter(Boolean);
    fill(box, h('div', { class: 'panel filters' }, sel), h('div', { class: 'block' }, h('p', { class: 'answer ' + mood }, says), f && h('p', { class: 'muted' }, `Between ${date(p.from)} and ${date(p.to)} a company that known funds owned stood in fear at the start of a month ${num(f.n)} times. ${LATER[set.later]} later it had made ${sign(f.mean)} on average. All these companies together made ${sign(f.all)} over the same months, and the S&P 500 ${sign(f.market)}.`), g && h('p', { class: 'muted' }, `Those in greed, ${num(g.n)} times, made ${sign(g.mean)}. ${{ better: 'That is better than the others.', worse: 'That is worse than the others.' }[verdict(g)] || 'That is no clear difference either.'}`)),
      h('div', { class: 'block' }, h('h3', {}, `${LATER[set.later]} later, by level`), chart),
      dataTable([{ h: 'Level', v: r => r.at, c: r => r.name }, { h: 'Times', v: r => r.n, c: r => num(r.n), r: true }, { h: `${LATER[set.later]} later`, v: r => r.mean, c: r => h('span', { class: tone(r.mean) }, sign(r.mean)), r: true }, { h: 'All of them', v: r => r.all, c: r => sign(r.all), r: true }, { h: 'Difference', v: r => r.over, c: r => h('span', { class: tone(r.over) }, sign(r.over)), r: true }, { h: 'Chance', v: r => r.range?.[0] ?? 0, c: r => h('span', { class: 'nowrap' }, r.range ? `${sign(r.range[0])} to ${sign(r.range[1])}` : 'too few months'), r: true }, { h: 'Beat the average', v: r => r.won, c: r => `${Math.round(100 * r.won)}%`, r: true }], rows, { sort: 0, desc: false, limit: 5 }),
      note('“Chance” is where 95% of the averages fall when whole stretches of months are drawn again a thousand times. A difference counts only when the whole range is on one side of zero. Several levels and three lengths stand side by side here, so one of them can look special by luck.'),
      h('h3', {}, 'Year by year, 3 months later'), dataTable([{ h: 'Year', v: r => r.y }, { h: 'Times in fear', v: r => r.n, c: r => num(r.n), r: true }, { h: 'After fear', v: r => r.fear ?? -9, c: r => h('span', { class: tone(r.fear) }, sign(r.fear)), r: true }, { h: 'After greed', v: r => r.greed ?? -9, c: r => h('span', { class: tone(r.greed) }, sign(r.greed)), r: true }, { h: 'All of them', v: r => r.all, c: r => sign(r.all), r: true }], p.years, { sort: 0, limit: 10 }));
    barChart(chart, { values: rows.map(r => r.mean), labels: rows.map(r => r.name), label: `Average change ${LATER[set.later]} later by level of fear and greed`, fmt: v => sign(v), height: 220, every: 1 });
  }
  draw(); return box;
}
/** tools: title, more, sym and star of the page, names() with every listed company. */
export async function gaugePage(host, { title, more, sym, star, names }) {
  if (!host.firstChild) fill(host, h('div', { class: 'panel row' }, h('span', { class: 'spin' }), 'Loading prices')); let d, all; try { [d, all] = await Promise.all([file(), names().catch(() => [])]); } catch { return fill(host, h('div', { class: 'note bad' }, 'The prices did not load. Reload the page to try again.')); }
  const good = Object.keys(d.good).map(t => rowOf(d, t)), every = new Map(good.map(r => [r.key, r])); for (const [t, k, c] of all) { const key = symbolOf(t), old = every.get(key); if (old?.k) continue; const r = old || rowOf(d, t); if (r) every.set(key, Object.assign(r, { t, c, k })); }
  const list = h('div'), q = h('input', { type: 'search', value: set.q, autocomplete: 'off', oninput: () => { set.q = q.value; draw(); } }), pick = (label, k, l) => h('label', { class: 'f' }, label, h('select', { onchange: e => { set[k] = e.target.value; draw(); } }, l.map(([v, t]) => h('option', { value: v, selected: v === set[k] }, t)))), count = b => good.filter(r => bandOf(r.score) === b).length, fear = count(0) + count(1);
  const card = r => h('article', { class: 'card' }, h('div', { class: 'card-header' }, h('div', {}, sym(r.t, r.c), star(r), h('p', {}, title(r.c))), h('div', { class: 'price-info' }, h('b', {}, r.score), h('small', {}, BANDS[bandOf(r.score)][0]))), h('div', { class: 'card-body' }, dial(r.score), h('div', { class: 'legend' }, h('span', {}, 'Fear'), h('span', {}, 'Greed')), h('p', { class: 'small' }, `${usd(r.price)}, ${r.below > -0.005 ? 'at its highest price of the year' : `${Math.round(-100 * r.below)}% under its highest price of the year`}`), h('p', { class: 'muted small' }, r.parts.map((x, i) => `${WORDS[i]} ${x}`).join(' · ')), r.good && h('p', { class: 'muted small' }, [r.funds && `Among the ten largest of ${r.funds} known ${r.funds === 1 ? 'fund' : 'funds'}`, r.pickers && `${num(r.pickers)} stock pickers own it`].filter(Boolean).join('. ') || 'One of the shares with the most money of all managers in it')));
  function draw() {
    const s = set.q.trim().toLowerCase(), from = s || set.whose === 'all' ? [...every.values()] : good, l = from.filter(r => !s || r.t.toLowerCase().startsWith(s) || r.key.toLowerCase() === s || title(r.c).toLowerCase().includes(s)).sort((a, b) => (s ? (b.t.toLowerCase() === s) - (a.t.toLowerCase() === s) || b.good - a.good : 0) || (set.order === 'fear' ? a.score - b.score || a.below - b.below : b.score - a.score || b.below - a.below) || (a.t < b.t ? -1 : 1));
    fill(list, l.length ? more(l, 9, card) : h('div', { class: 'panel empty' }, 'No company with a year of prices matches.'));
  }
  fill(host, h('div', { class: 'block' }, h('p', { class: 'answer' }, `${fear} of ${good.length} companies that known funds own are in fear.`), h('p', { class: 'muted' }, `Good companies that fell, as the original looked for them. Each has its own number from 0, panic, to 100, euphoria, by its prices up to ${date(d.day)}. The SEC prints them two to four weeks late, so look up today’s price before you decide anything.`)),
    h('div', { class: 'metrics' }, BANDS.map(([n], b) => h('div', {}, h('div', { class: 'k' }, n), h('div', { class: 'v' }, count(b))))),
    h('div', { class: 'panel filters' }, h('label', { class: 'f' }, 'Company or ticker', q), pick('Companies', 'whose', [['good', 'Owned by known funds'], ['all', 'All with a year of prices']]), pick('First', 'order', [['fear', 'The most fearful'], ['greed', 'The greediest']])), list,
    h('h2', {}, 'Did it pay to buy fear?'), lookBack(d), h('div', { class: 'panel stack' }, h('h3', {}, 'How this is counted'),
      h('p', {}, `Four parts, with the weights of the original: ${Object.values(PARTS).map(([w, n, t]) => `${n} (${w}): ${t}`).join('; ')}. The original also added what funds and insiders do. Here the page `, h('a', { href: '#agreement' }, 'Agreement'), ' shows that by itself.'),
      h('p', {}, `“Owned by known funds” means among the ten largest positions of a known fund, the shares that most stock pickers own, or those with the most money of all managers, by the reports for the quarter to ${date(d.quarter)}. For the past, the reports that were public at that time decide, so companies that failed later are in it too.`),
      h('p', {}, `For the look back every company gets its number at the start of each month and is bought on the close of the day after: ${num(d.past.n)} readings of ${num(d.past.companies)} companies in ${d.past.months} months. A share that stopped trading counts with its last price. Dividends and costs are left out on both sides.`),
      h('p', {}, 'Prices come from the files of the SEC about shares that were not delivered on time, which print a closing price. Days without one keep the price before them. That usually moves the number by a point or two. This is not the index of CNN and not advice.')));
  draw();
}
