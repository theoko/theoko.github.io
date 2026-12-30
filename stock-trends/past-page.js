// The "If you had followed them" part of the holders page: accounts that bought what the funds reported, next to an index.
import { again, h, fill } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { dataTable } from '../assets/lib/table.js';
import { linesChart, barChart } from '../assets/lib/chart.js';
import { drawdown } from './backtest.js';
import { PICKER, isTicker } from './funds.js'; import { tell, ticker } from './dial-page.js';
import { BASKETS, SIZE, against, openPast, periodOf, verdict } from './funds-past.js';

const INDEX = { SPY: ['S&P 500', 'the S&P 500'], BIG: ['The 20 giants', 'the 20 largest companies'], IWM: ['Small companies', 'the Russell 2000 index of small companies'] };
const sign = (x, d = 1) => (x == null ? '—' : `${x < 0 ? '−' : '+'}${Math.abs(x * 100).toFixed(d)}%`), tone = x => (x == null ? '' : x < 0 ? 'bad' : 'good'), at = d => new Date(d + 'T12:00Z'), date = d => at(d).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' }), month = d => at(d).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', year: '2-digit' });
/** What to say about an account, in one sentence. */
export const says = (s, index) => ({
  early: 'There are too few quarters to say anything.', better: `It beat ${index} by more than luck explains.`, worse: `It did worse than ${index}, by more than bad luck explains.`,
  same: s.gap > 0 ? `It was ahead of ${index}, but luck alone can explain that.` : `It did not beat ${index}. Luck alone can explain the difference.`,
})[verdict(s)];
let data, set = 'bought', index = 'SPY';

export async function past(host, { title, names }) {
  const here = () => host.dataset.view === 'past'; // another tab may have been opened while this one loaded
  if (!data) { fill(host, h('div', { class: 'panel row' }, h('span', { class: 'spin' }), 'Loading five years of reports and prices')); try { const [d] = await Promise.all([loadData('funds/past.json'), names().catch(() => null)]); data = openPast(d); } catch { return here() && fill(host, h('div', { class: 'note bad' }, 'The past reports did not load. Reload the page to try again.')); } }
  if (here()) draw(host, title);
}

function draw(host, title) {
  const press = c => again(host, () => { c(); draw(host, title); tell(host.querySelector('.answer').textContent); }), f = data.baskets[set], ix = data.index[index], looks = Object.keys(BASKETS).length, s = against(f, ix, { looks }), big = data.index.BIG.at(-1) / data.index.BIG[f.from], name = INDEX[index][1], low = drawdown(f.value), base = ix.slice(f.from), years = (f.value.length - 1) / 252;
  const share = k => { const [t, n] = data.names[k] || ['', k], full = title(n.replace(/ (COM|CL A|CLASS A|CAP STK|SHS|ORD)\b.*$/i, '')); return t && isTicker(t) ? h('span', { title: full }, ticker(t)) : h('span', { class: 'muted' }, full); }, list = l => h('span', {}, l.map((k, i) => [i ? ', ' : '', share(k)]));
  const rows = f.quarters.map((q, j) => ({ ...q, period: periodOf(data, q.i), list: f.bought[j], index: ix[q.to] / ix[q.i] - 1, open: j === f.quarters.length - 1 })).map(q => ({ ...q, over: q.r - q.index })), now = rows.at(-1);
  fill(host, h('p', { class: 'muted' }, `The reports come out up to 45 days late. This is what they were still worth to somebody who read them on that day and bought.`),
    h('div', { class: 'picks', role: 'group', 'aria-label': 'What to buy' }, Object.entries(BASKETS).map(([k, [t]]) => h('button', { class: 'btn' + (k === set ? ' on' : ''), type: 'button', 'aria-pressed': k === set, onclick: () => press(() => { set = k; }) }, t))),
    h('div', { class: 'panel filters' }, h('label', { class: 'f' }, 'Compare with', h('select', { onchange: e => press(() => { index = e.target.value; }) }, Object.entries(INDEX).map(([k, [t]]) => h('option', { value: k, selected: k === index }, k === 'BIG' ? t : `${t} (${k})`)))), h('p', { class: 'muted small' }, BASKETS[set][1])),
    h('div', { class: 'block' }, h('p', { class: 'answer' }, says(s, name)), h('p', { class: 'muted' }, `From ${date(data.days[f.from])}, $10,000 became ${money(s.value)}. In ${name} it became ${money(s.market)}. `, s.range && `The average quarter differed by ${sign(s.gap)}. With so few quarters the true difference could be anywhere from ${sign(s.range[0])} to ${sign(s.range[1])}.`), index !== 'BIG' && h('p', { class: 'muted' }, `Simply buying the 20 largest companies on the same days turned $10,000 into ${money(big)}. `, s.value > big * 1.02 ? 'The list ended above that.' : s.value < big * 0.98 ? 'The list ended below that.' : 'The list ended at about the same.')),
    h('div', { class: 'metrics' }, [['A year', sign(s.year), tone(s.year)], [`${INDEX[index][0]} a year`, sign(s.marketYear), tone(s.marketYear)], ['Quarters ahead', `${s.won} of ${s.quarters}`], ['Deepest fall', sign(low), 'bad'], [`${INDEX[index][0]}, deepest fall`, sign(drawdown(base)), 'bad']].map(([k, v, t]) => h('div', {}, h('div', { class: 'k' }, k), h('div', { class: 'v ' + (t || '') }, v)))),
    account(f), quarters(rows, name),
    h('div', { class: 'block' }, h('h2', { class: 'h3' }, 'The newest list'), h('p', { class: 'muted small', style: 'margin:4px 0 8px' }, `From the reports for ${date(now.period)}, bought on ${date(data.days[now.i])}. ${sign(now.r)} until ${date(data.days[now.to])}, the last day for which the SEC has published prices, against ${sign(now.index)} for ${name}.`), h('p', {}, list(now.list))),
    h('h2', {}, 'Quarter by quarter'), dataTable([{ h: 'Reports for', v: r => r.period, c: r => h('span', { class: 'nowrap' }, date(r.period)) }, { h: 'Bought', v: r => r.i, c: r => h('span', { class: 'nowrap' }, date(data.days[r.i])) }, { h: 'Result', v: r => r.r, c: r => h('span', { class: tone(r.r) }, sign(r.r)), r: true }, { h: INDEX[index][0], v: r => r.index, c: r => h('span', { class: tone(r.index) }, sign(r.index)), r: true }, { h: 'Difference', v: r => r.over, c: r => [h('span', { class: tone(r.over) }, sign(r.over)), r.open && h('div', { class: 'muted small' }, 'so far')], r: true }, { h: 'Shares', v: r => r.list.join(), c: r => h('div', { class: 'wide small' }, list(r.list)) }], [...rows].reverse(), { limit: 8 }),
    copying(ix, name), how(years));
}
const money = x => `$${(Math.round(x * 100) * 100).toLocaleString('en-US')}`;

function account(f) {
  const labels = data.days.slice(f.from).map(date), lines = [['The account', 'Account', 'var(--s1)', f.value], ...['SPY', index === 'IWM' ? 'IWM' : 'BIG'].map((k, i) => { const l = data.index[k].slice(f.from); return [k === 'BIG' ? INDEX[k][0] : `${INDEX[k][0]} (${k})`, INDEX[k][0], `var(--s${i + 2})`, l.map(x => x / l[0])]; })], value = lines.map(() => h('b')), when = h('span'), put = i => { const k = i ?? labels.length - 1; when.textContent = labels[k]; lines.forEach((l, j) => { value[j].textContent = sign(l[3][k] - 1); }); }, chart = h('div', { style: 'min-height:300px' }); put(null);
  linesChart(chart, { series: lines.map(([n, short, color, v]) => ({ name: n, short, color, values: v.map(x => x - 1) })), labels, label: `Growth from ${labels[0]} to ${labels.at(-1)}: ${lines.map(l => `${l[0]} ${sign(l[3].at(-1) - 1)}`).join(', ')}`, fmt: v => `${v < 0 ? '−' : ''}${Math.abs(Math.round(v * 100))}%`, onAt: put });
  const full = f.quarters.slice(1), turn = full.reduce((a, q) => a + q.turn, 0) / Math.max(1, full.length);
  return h('div', { class: 'block' }, h('h2', { class: 'h3' }, 'One account that did it every quarter'), h('p', { class: 'muted small', style: 'margin:4px 0 12px;max-width:46rem' }, `The same amount in ${SIZE} shares, bought anew each time the reports are due. About ${Math.round(turn * 100)}% of the account changes hands each quarter.`), h('div', { class: 'keys' }, lines.map((l, i) => h('span', {}, h('i', { style: `background:${l[2]}` }), l[0], value[i])), when), chart);
}
function quarters(rows, name) {
  const l = rows.filter(r => !r.open || r.to - r.i > 40), chart = h('div', { style: 'min-height:220px' }); barChart(chart, { values: l.map(r => r.over), labels: l.map(r => month(data.days[r.i])), label: 'Difference from the index by quarter', fmt: v => (v ? sign(v, Math.abs(v) < 0.1 ? 1 : 0) : '0%') });
  return h('div', { class: 'block' }, h('h2', { class: 'h3' }, 'Difference by quarter'), h('p', { class: 'muted small', style: 'margin:4px 0 10px;max-width:46rem' }, `How far each quarter ended from ${name}, by the month of the purchase.`), chart);
}
function copying(ix, name) {
  const l = data.funds.map(f => ({ label: f.label, since: data.days[f.from], late: f.late, ...against(f, ix, { looks: data.funds.length }), low: drawdown(f.week) })), sure = l.filter(x => ['better', 'worse'].includes(verdict(x))), ahead = l.filter(x => x.gap > 0).length;
  return h('section', { class: 'stack' }, h('h2', {}, 'Copying one well-known fund'), h('p', { class: 'muted', style: 'max-width:46rem' }, `The ten largest shares that each fund reported, in the same proportions. The average quarter was better than ${name} for ${ahead} of ${l.length} funds, ${sure.length === 0 ? 'and luck alone can explain every one of them' : `and for ${sure.length} of them luck alone does not explain the difference`}.`),
    h('p', { class: 'note' }, `Read this table with care. Some of these funds are well known today because these years went well for them, so nobody could have picked this list five years ago.${data.silent.length ? ` Left out, because they stopped reporting or were late too often: ${data.silent.join(', ')}.` : ''}`),
    dataTable([{ h: 'Fund', v: r => r.label, c: r => [r.label, r.since > data.days[data.baskets.held.from] && h('div', { class: 'muted small nowrap' }, `since ${month(r.since)}`)] }, { h: 'A year', v: r => r.year, c: r => h('span', { class: tone(r.year) }, sign(r.year)), r: true }, { h: `${INDEX[index][0]} a year`, v: r => r.marketYear, c: r => sign(r.marketYear), r: true }, { h: 'Quarters ahead', v: r => r.won / r.quarters, c: r => `${r.won} of ${r.quarters}`, r: true }, { h: 'Difference a quarter', v: r => r.gap, c: r => h('span', { class: tone(r.gap) }, sign(r.gap)), r: true }, { h: 'Could truly be', v: r => r.range?.[0] ?? -9, c: r => (r.range ? h('span', { class: 'nowrap' }, `${sign(r.range[0])} to ${sign(r.range[1])}`) : 'too few'), r: true }, { h: 'Deepest fall', v: r => r.low, c: r => sign(r.low), r: true }], l.sort((a, b) => b.year - a.year), { limit: 25 }));
}
function how(years) {
  const li = (...t) => h('li', {}, ...t), a = (href, t) => h('a', { href, target: '_blank', rel: 'noopener' }, t);
  return h('div', { class: 'block' }, h('h2', { class: 'h3' }, 'How this is counted'), h('ul', { class: 'lines', style: 'margin-top:8px' },
    li('Reports: Form 13F of every manager with more than $100 million in listed shares. Only what was filed by the day the reports were due counts, so nothing uses information that was not public yet. ', a('https://www.sec.gov/data-research/sec-markets-data/form-13f-data-sets', '13F data sets')),
    li(`A stock picker is a manager with ${PICKER.min} to ${PICKER.max} shares worth over $100 million in total. Exchange-traded funds and options are left out.`),
    li('Prices: closing prices that the SEC prints next to shares that were not delivered on time. ', a('https://www.sec.gov/data/foiadocsfailsdatahtm', 'Fails-to-deliver data'), '. Shares are bought at the first closing price after the day the reports are due.'),
    li('Buying and selling costs 0.2% together. Taxes are not counted. Dividends are left out on both sides, so shares that pay a lot look worse here than they were. When a company splits off a part of itself, that part is lost here, which also makes the account look worse.'),
    li('A share that nobody traded near the day of the purchase is passed over for the next on the list. A share that stops trading later keeps its last printed price until the next purchase.'),
    li('A company whose number changed, after a merger or a move, is recognized by its symbol and name, and a share split from the prices. A wrong guess there is possible.'),
    li('The 20 giants are the shares in which all managers together have the most money. They are bought on the same days and at the same cost.'),
    li(`“Could truly be” is the 95% range around the average quarter (Student’s t). It is wider because ${Object.keys(BASKETS).length} lists and ${data.funds.length} funds are compared side by side, and one of many always looks special. ${years.toFixed(1).replace(/\.0$/, '')} years are a short time with one kind of market. The past does not promise anything, and this is not advice.`),
    li('A fund whose report came late keeps its older list for that quarter, as somebody who follows it would.')));
}
