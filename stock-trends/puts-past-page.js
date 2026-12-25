// The backtest of sold puts: one on every company that insiders bought, with the strike that the Puts page would have picked that day.
import { h, fill } from '../assets/lib/dom.js';
import { dataTable } from '../assets/lib/table.js';
import { SPANS, held } from './puts-past.js'; import { LEVELS } from './puts.js';

const sign = (x, d = 1) => { if (x == null) return '—'; const t = Math.abs(x * 100).toFixed(d); return `${+t ? (x < 0 ? '−' : '+') : ''}${t}%`; }, pc = (x, d = 0) => (x == null ? '—' : `${(100 * x).toFixed(d)}%`), tone = x => (x == null ? '' : x < 0 ? 'bad' : 'good'), num = n => n.toLocaleString('en-US'), usd = v => v.toLocaleString('en-US', { style: 'currency', currency: 'USD' }), date = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' });
const NAME = { 21: '1 month', 63: '3 months' }, note = (...t) => h('p', { class: 'muted small', style: 'margin:4px 0 12px;max-width:46rem' }, ...t), set = { span: 21, risk: 'mid', from: 'all' };
const between = (r, f = sign) => (r ? `${f(r[0])} to ${f(r[1])}` : 'too few periods');

/** The answer in words: first whether it made money, then whether the index made more. */
export function verdict(s) {
  if (!s.range) return ['wait', 'Too early to tell.']; const made = s.range[0] > 0 ? 'yes' : s.range[1] < 0 ? 'no' : 'same';
  if (made === 'no') return ['no', 'No, it lost money.']; if (s.overRange[1] < 0) return ['no', made === 'yes' ? 'It made money, but less than the S&P 500.' : 'No, the S&P 500 did better.'];
  if (made === 'yes') return ['yes', s.overRange[0] > 0 ? 'Yes, and it did better than the S&P 500.' : 'It made money. Whether more than the S&P 500 is not clear.']; return ['same', 'No clear gain.'];
}
const ODDS = { held: 'The odds held.', worse: 'More puts went wrong than the odds said.', better: 'Fewer puts went wrong than the odds said.', wait: 'Too early to judge the odds.' };

export function putsPast(d) {
  const host = h('div', { class: 'stack' }), pick = (label, k, l) => h('label', { class: 'f' }, label, h('select', { onchange: e => { set[k] = k === 'span' ? +e.target.value : e.target.value; draw(); } }, l.map(([v, t]) => h('option', { value: v, selected: String(v) === String(set[k]) }, t))));
  function draw() {
    const x = d.spans[`${set.span}-${set.risk}`], s = x?.[set.from], top = h('div', { class: 'panel filters' }, pick('Ends after', 'span', SPANS.map(([n]) => [n, NAME[n]])), pick('Risk to end under it', 'risk', Object.entries(LEVELS).map(([k, l]) => [k, l[0]])), pick('Shares', 'from', [['all', 'From $2 up'], ['ten', 'From $10 up']]));
    if (!s) return fill(host, top, h('div', { class: 'panel empty' }, 'No put could be priced.')); const [mood, says] = verdict(s), card = (t, v, sub, c = '') => h('div', {}, h('div', { class: 'k' }, t), h('div', { class: 'v ' + c }, v), h('div', { class: 'k' }, sub));
    fill(host, top,
      h('div', { class: 'block' }, h('p', { class: 'answer ' + mood }, says), h('p', { class: 'muted' }, `${num(s.n)} puts sold after an insider purchase of $100,000 or more became public, ${date(x.from)} to ${date(d.filed[1])}, each held for ${NAME[set.span]}. On the money set aside a put earned ${sign(s.mean, 2)} on average. The S&P 500 earned ${sign(s.market, 2)} over the same days.`)),
      h('div', { class: 'metrics' }, card('A put earned', sign(s.mean, 2), `chance: ${between(s.range)}`, tone(s.mean)), card('Against the S&P 500', sign(s.over, 2), `chance: ${between(s.overRange)}`, tone(s.over)), card('Premium', pc(s.get, 2), 'of the money set aside, calculated'), card('Ended with a gain', pc(s.won), `those under the strike: ${sign(s.loss)} on average`)),
      h('div', { class: 'block' }, h('h2', { class: 'h3' }, 'Did the odds hold?'), note(h('strong', {}, ODDS[held(s)]), ` The formula expected ${pc(s.odds, 1)} of the shares to end under the strike. ${pc(s.under, 1)} did${s.underRange ? `, and chance alone could put that number between ${pc(s.underRange[0], 1)} and ${pc(s.underRange[1], 1)}` : ''}. The Puts page uses the same odds.`),
        note(`Buying the share itself, instead of selling the put, earned ${sign(s.share, 2)} on average before costs.`)),
      h('h2', {}, 'Year by year'), dataTable([{ h: 'Filed in', v: r => r.y }, { h: 'Puts', v: r => r.n, c: r => num(r.n), r: true }, { h: 'Expected under', v: r => r.odds, c: r => pc(r.odds, 1), r: true }, { h: 'Ended under', v: r => r.under, c: r => h('span', { class: r.under > r.odds ? 'bad' : 'good' }, pc(r.under, 1)), r: true }, { h: 'A put earned', v: r => r.mean, c: r => h('span', { class: tone(r.mean) }, sign(r.mean, 2)), r: true }, { h: 'S&P 500', v: r => r.market, c: r => sign(r.market, 2), r: true }], x.years, { limit: 10, sort: 0 }), set.from === 'ten' && note('This table counts all shares from $2 up.'),
      h('h2', {}, 'The worst ones'), note('One of these takes back the premium of many good ones. That is what the seller of a put is paid for.'),
      dataTable([{ h: 'Filed', v: r => r[1], c: r => h('span', { class: 'nowrap' }, r[1]) }, { h: 'Company', v: r => r[0], c: r => h('span', { class: 'wide', style: 'display:inline-block' }, h('a', { href: '#company=' + encodeURIComponent(r[0]) }, r[0]), ' ', d.names[r[0]] || '') }, { h: 'Price', v: r => r[2], c: r => usd(r[2]), r: true }, { h: 'Strike', v: r => r[3], c: r => usd(r[3]), r: true }, { h: 'At the end', v: r => r[4], c: r => usd(r[4]), r: true }, { h: 'Loss', v: r => -r[5], c: r => h('span', { class: 'bad' }, sign(r[5])), r: true }], x.worst, { limit: 5, sort: 5 }), how(d));
  }
  draw(); return host;
}
const li = (...t) => h('li', {}, ...t), a = (href, t) => h('a', { href, target: '_blank', rel: 'noopener' }, t);
const how = d => h('div', { class: 'block' }, h('h2', { class: 'h3' }, 'How this is counted'), h('ul', { class: 'lines', style: 'margin-top:8px' },
  li(h('strong', {}, 'The premiums are calculated, not real quotes. '), `Old prices of stock options cost money. Each premium comes from the Black-Scholes formula and from how much the share had moved in the year before, and ${Math.round(d.off * 100)}% is taken off because a seller gets the lower price. Real premiums are often higher before news and lower in quiet times.`),
  li('Many small companies have no options at all, and nothing free says which ones had them back then. Shares from $10 up are more likely to have them. That is a guess, so both counts are here.'),
  li('The put is sold at the first closing price after the report, with the strike that the Puts page would pick that day, and it is held to the end. The money for the shares is set aside in full. The interest it earns meanwhile is not counted.'),
  li('A share needs about half a year of prices before the purchase, so the first months of the data have no puts. Dividends are left out on both sides.'),
  li('Purchases: SEC insider transactions of $100,000 or more, without those that the filings place outside the market. ', a('https://www.sec.gov/data-research/sec-markets-data/insider-transactions-data-sets', 'Insider data sets'), '. Prices: closing prices that the SEC prints next to shares that were not delivered on time. ', a('https://www.sec.gov/data/foiadocsfailsdatahtm', 'Fails-to-deliver data'), '.'),
  li('“Chance” redraws whole stretches of months a thousand times and shows where 95% of the averages fall. The past does not promise anything, and this is not advice.')));
