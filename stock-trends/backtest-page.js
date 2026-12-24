import { again, h, fill, compact } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { dataTable } from '../assets/lib/table.js';
import { linesChart, barChart } from '../assets/lib/chart.js';
import { PRESETS, HOLDS, pick, stats, unpack, answer, drawdown } from './backtest.js'; import * as house from './house.js'; import { howBoth, howHouse, members, sold, waited } from './house-page.js'; import { putsPast } from './puts-past-page.js'; import { tell, ticker } from './dial-page.js';

const NAMES = { all: ['Every purchase', 'purchases of $100,000 or more'], cluster: ['Three or more buyers', 'purchases where at least three insiders bought within 30 days'], top: ['Top officers', 'purchases by a chief executive, finance chief, president or chair'], big: ['$1M or more', 'purchases of $1 million or more'], apart: ['From the company itself', 'purchases of $100,000 or more in an offering or a private sale of the company'] };
const HOUSE = { all: ['Every purchase', 'purchases by members of the House'], big: ['$50K or more', 'purchases reported at more than $50,000'], several: ['Several members', 'purchases where at least two members bought within 30 days'] };
/** Whose purchases. The page is the same for all of them. */
const WHOSE = {
  insiders: { tab: 'Company insiders', file: 'backtest/insiders.json', names: NAMES, presets: { ...PRESETS, apart: {} }, read: d => ({ list: d.trades.map(x => unpack(x)), apart: d.apart?.trades.map(x => unpack(x)), curves: d.curves }), how: d => how(d) },
  house: { tab: 'House members', file: 'house/past.json', names: HOUSE, presets: house.PRESETS, read: d => ({ list: d.buys.map(x => house.unpack(x, d.people)), sells: d.sells.map(x => house.unpack(x, d.people)), curves: d.curves }), how: howHouse },
  both: { tab: 'Both at once', file: 'house/past.json', names: { both: ['Both at once', 'companies that insiders and members of the House bought within 90 days of each other'] }, presets: { both: { min: 0 } }, read: d => ({ list: d.both.map(x => house.unpack(x)), curves: d.curves }), how: howBoth },
  puts: { tab: 'Selling puts', file: 'backtest/puts.json', page: putsPast },
};
const TIME = ['1 month', '3 months', '6 months', '12 months'], INDEX = { SPY: ['S&P 500', 'the S&P 500'], IWM: ['Small companies', 'the Russell 2000 index of small companies'] };
const sign = (x, d = 1) => { if (x == null) return '—'; const t = Math.abs(x * 100).toFixed(d); return `${+t ? (x < 0 ? '−' : '+') : ''}${t}%`; }, tone = x => (x == null ? '' : x < 0 ? 'bad' : 'good'), num = n => n.toLocaleString('en-US'), date = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' });
const got = {}, sets = { insiders: 'all', house: 'all', both: 'both' }; let data, who = 'insiders', hold = 1, index = 'SPY', shown = null;

/** On a phone the open tab may be out of sight. */
const bring = tabs => { const on = tabs.querySelector('.on'); tabs.scrollLeft = on.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - on.offsetWidth) / 2; };
export function backtest(host, use, arg) {
  who = Object.hasOwn(WHOSE, arg || '') ? arg : 'insiders'; const w = WHOSE[who], mine = who, tabs = h('div', { class: 'tabs', role: 'group', 'aria-label': 'Whose purchases' }, Object.entries(WHOSE).map(([k, x]) => h('a', { href: '#backtest' + (k === 'insiders' ? '' : '=' + k), 'aria-current': k === who ? 'true' : null, class: k === who && 'on' }, x.tab)));
  if (got[who]) { data = got[who]; if (shown !== who) { shown = who; draw(host, use); } return; } shown = null; fill(host, tabs, h('div', { class: 'panel row' }, h('span', { class: 'spin' }), 'Loading filings and prices')); bring(tabs);
  if (w.page) return void loadData(w.file).then(d => { if (who === mine) { fill(host, tabs, w.page(d)); bring(tabs); } }, () => who === mine && fill(host, tabs, h('div', { class: 'note bad' }, 'The backtest did not load. Reload the page to try again.')));
  Promise.all([loadData(w.file), use.names().catch(() => null)]).then(([d]) => { got[mine] = { ...d, ...w.read(d), tabs, years: Math.round(d.days.length / 252) }; for (const e of [...got[mine].list, ...(got[mine].apart || []), ...(got[mine].sells || [])]) e.c = mine === 'insiders' ? d.names[e.t] : house.company(d.names[e.t]); if (who === mine) { data = got[mine]; shown = mine; draw(host, use); } }, () => who === mine && fill(host, tabs, h('div', { class: 'note bad' }, 'The backtest did not load. Reload the page to try again.')));
}

function draw(host, use) {
  const press = f => v => again(host, () => { f(v); draw(host, use); tell(host.querySelector('.answer').textContent); }), w = WHOSE[who], set = sets[who], names = w.names, off = set === 'apart', list = pick(off ? data.apart : data.list, w.presets[set]), ix = data.index[index], all = HOLDS.map((_, i) => stats(list, i, ix)), s = all[hold], [mood, says] = answer(s), c = data.curves[set];
  const choose = (label, value, options, f) => h('label', { class: 'f' }, label, h('select', { onchange: e => press(f)(e.target.value) }, options.map(([v, t]) => h('option', { value: v, selected: String(v) === String(value) }, t))));
  fill(host, data.tabs,
    Object.keys(names).length > 1 && h('div', { class: 'picks', role: 'group', 'aria-label': 'Which purchases' }, Object.keys(names).filter(k => k !== 'apart' || data.apart?.length).map(k => h('button', { class: 'btn' + (k === set ? ' on' : ''), type: 'button', 'aria-pressed': k === set, onclick: () => press(() => { sets[who] = k; })() }, names[k][0]))),
    h('div', { class: 'panel filters' }, choose('Sell after', hold, TIME.map((t, i) => [i, t]), v => { hold = +v; }), choose('Compare with', index, Object.entries(INDEX).map(([k, [t]]) => [k, `${t} (${k})`]), v => { index = v; })),
    h('div', { class: 'block' }, h('p', { class: 'answer' }, says), s && h('p', { class: 'muted' }, `${num(s.n)} ${names[set][1]}, sold after ${TIME[hold]}, earned ${sign(s.mean)} on average. Money put in ${INDEX[index][1]} on the same days earned ${sign(s.market)}. `, s.range ? `Chance alone could move the difference of ${sign(s.over)} anywhere between ${sign(s.range[0])} and ${sign(s.range[1])}.` : `The difference of ${sign(s.over)} rests on too few separate periods to call.`, mood === 'yes' && s.trimmed < 0 && ' Without the best one in a hundred the advantage is gone.')),
    s && h('div', { class: 'metrics' }, [['Average', sign(s.mean), tone(s.mean)], ['Middle one', sign(s.median), tone(s.median)], [INDEX[index][0], sign(s.market), tone(s.market)], ['Beat the index', `${Math.round(s.won * 100)}%`], ['Difference without the best 1%', sign(s.trimmed), tone(s.trimmed)]].map(([k, v, t]) => h('div', {}, h('div', { class: 'k' }, k), h('div', { class: 'v ' + (t || '') }, v)))),
    who === 'house' && waited(data),
    off && h('p', { class: 'muted small', style: 'max-width:46rem' }, 'Here the buyer paid a price that the company had set, often below the market. The backtest buys at the first closing price after the filing, as anybody else could.'),
    c && account(c),
    s?.months.length > 1 && months(s),
    who === 'house' && [sold(data, set, hold, ix, INDEX[index][1], TIME[hold]), members(data, hold, ix, INDEX[index][1], TIME[hold])],
    h('h2', {}, 'By holding time'), dataTable([{ h: 'Sold after', v: r => r.i, c: r => h('span', { class: 'nowrap' }, TIME[r.i]) }, { h: 'Purchases', v: r => r.n, c: r => num(r.n), r: true }, ...[['Average', 'mean'], ['Middle one', 'median'], [INDEX[index][0], 'market'], ['Difference', 'over']].map(([t, k]) => ({ h: t, v: r => r[k], c: r => h('span', { class: tone(r[k]) }, sign(r[k])), r: true })), { h: 'Range by chance', v: r => r.range?.[0] ?? -9, c: r => (r.range ? `${sign(r.range[0])} to ${sign(r.range[1])}` : 'too few periods'), r: true }, { h: 'Beat the index', v: r => r.won, c: r => `${Math.round(r.won * 100)}%`, r: true }], all.map((x, i) => x && { ...x, i }).filter(Boolean)),
    h('h2', {}, 'Every purchase counted'), dataTable([{ h: 'Filed', v: r => r.d, c: r => h('span', { class: 'nowrap' }, r.d) }, { h: 'Company', v: r => r.t, c: r => h('span', { class: 'wide', style: 'display:inline-block' }, ticker(r.t), ' ', use.title(r.c)) }, who === 'house' ? { h: 'Members', v: r => r.who.join(', '), c: r => h('span', { class: 'wide', style: 'display:inline-block' }, r.who.join(', ')) } : null, who === 'both' ? null : { h: who === 'house' ? 'At least' : 'Bought', v: r => r.value, c: r => compact(r.value), r: true }, who === 'both' ? null : { h: 'Buyers', v: r => r.buyers, r: true }, who === 'house' ? { h: 'Days later', v: r => r.lag, r: true } : null, { h: TIME[hold], v: r => r.r[hold], c: r => h('span', { class: tone(r.r[hold]) }, sign(r.r[hold])), r: true }, { h: 'Against the index', v: r => r.o, c: r => h('span', { class: tone(r.o) }, sign(r.o)), r: true }].filter(Boolean), list.filter(e => e.r[hold] != null).map(e => ({ ...e, o: e.r[hold] - (ix[e.i + HOLDS[hold]] / ix[e.i] - 1) })).reverse(), { limit: 25 }),
    w.how(data)); bring(data.tabs);
}

function account(c) {
  const days = data.days.slice(c.from), labels = days.map(date), lines = [['These purchases', 'Purchases', 'var(--s1)', c.value], ...Object.entries(INDEX).map(([k, [t]], i) => [`${t} (${k})`, t, `var(--s${i + 2})`, data.index[k].slice(c.from).map(x => x / data.index[k][c.from])])];
  const value = lines.map(() => h('b')), when = h('span'), put = i => { const k = i ?? labels.length - 1; when.textContent = labels[k]; lines.forEach((l, j) => { value[j].textContent = sign(l[3][k] - 1); }); }, chart = h('div', { style: 'min-height:300px' }); put(null);
  linesChart(chart, { series: lines.map(([name, short, color, v]) => ({ name, short, color, values: v.map(x => x - 1) })), labels, label: `Growth of one account from ${labels[0]} to ${labels.at(-1)}: ${lines.map(l => `${l[0]} ${sign(l[3].at(-1) - 1)}`).join(', ')}`, fmt: v => `${v < 0 ? '−' : ''}${Math.abs(Math.round(v * 100))}%`, onAt: put });
  const held = c.held.filter(x => x), low = drawdown(c.value), spy = drawdown(lines[1][3]);
  return h('div', { class: 'block' }, h('h2', { class: 'h3' }, 'One account that bought them all'), h('p', { class: 'muted small', style: 'margin:4px 0 12px;max-width:46rem' }, `The same amount in every purchase, each sold after 3 months. About ${num(Math.round(held.reduce((a, b) => a + b, 0) / held.length))} companies at a time. Deepest fall ${sign(low)}, against ${sign(spy)} for the S&P 500.`), h('div', { class: 'keys' }, lines.map((l, i) => h('span', {}, h('i', { style: `background:${l[2]}` }), l[0], value[i])), when), chart);
}
function months(s) {
  const chart = h('div', { style: 'min-height:220px' }), l = s.months, name = m => new Date(m + '-15T12:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', year: '2-digit' }), won = l.filter(m => m.over > 0).length;
  barChart(chart, { values: l.map(m => m.over), labels: l.map(m => name(m.month)), label: 'Average difference from the index by month of purchase', fmt: v => (v ? sign(v, Math.abs(v) < 0.1 ? 1 : 0) : '0%') });
  return h('div', { class: 'block' }, h('h2', { class: 'h3' }, 'Month by month'), h('p', { class: 'muted small', style: 'margin:4px 0 10px;max-width:46rem' }, `Average difference from ${INDEX[index][1]}, by the month the purchase was reported. Ahead in ${won} of ${l.length} months.`), chart);
}
/** How many of the purchases were made on the market, as far as the footnotes say. */
function ways({ how: w, apart }) {
  const all = Object.values(w).reduce((a, b) => a + b, 0), part = n => `${num(n)} (${n && n < all / 200 ? 'under 1' : Math.round(100 * n / all)}%)`;
  return `The form has one code for every purchase, so the footnotes decide. ${part(w.m)} speak of trades on the market and ${part(w[''])} say nothing about it. Both count. Left out are ${part(w.o)} in an offering, ${part(w.c)} directly from the company, ${part(w.e)} through a plan of the company and ${part(w.n)} from another holder. The first two have a choice of their own above, ${num(apart.length)} of them with a price.`;
}
function how(d) {
  const L = d.lost, li = (...t) => h('li', {}, ...t), a = (href, t) => h('a', { href, target: '_blank', rel: 'noopener' }, t);
  return h('div', { class: 'block' }, h('h2', { class: 'h3' }, 'How this is counted'), h('ul', { class: 'lines', style: 'margin-top:8px' },
    li('Purchases by officers and directors in SEC Form 4, ', `filed ${date(d.filed[0])} to ${date(d.filed[1])}, added up per company and day. `, a('https://www.sec.gov/data-research/sec-markets-data/insider-transactions-data-sets', 'Insider data sets')),
    d.how && li(ways(d)),
    li('Prices: closing prices that the SEC prints next to shares that were not delivered on time. ', a('https://www.sec.gov/data/foiadocsfailsdatahtm', 'Fails-to-deliver data'), '. A quiet company is missing on some days, and then the last printed price counts.'),
    li('Bought at the first closing price after the filing day, so nothing uses information that was not public yet. A company bought in the last 30 days is not bought again.'),
    li(`${num(d.found)} purchases were found and ${num(d.list.length)} are counted. Left out: ${num(L.price)} without a public price, ${num(L.penny)} under $1 a share and ${num(L.mismatch)} whose ticker leads to another price.`),
    li(`Buying and selling costs ${(d.cost * 100).toFixed(1)}% together. Dividends are left out on both sides, so companies that pay a lot look worse here than they were. ${num(d.splits)} share splits were recognized from the prices, and a wrong guess there is possible. ${num(d.odd)} prices that were three times off for a single day were ignored.`),
    li('Companies that stopped trading stay in at their last printed price. The real result of a bankruptcy can be worse.'),
    li(`“By chance” redraws whole stretches of months a thousand times and shows where 95% of the averages fall. ${d.years} years are a short time. The past does not promise anything, and this is not advice.`)));
}
