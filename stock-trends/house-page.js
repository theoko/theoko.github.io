// What the backtest page adds when the purchases come from members of the House: the wait for the report, what they sold, and each member on their own.
import { h } from '../assets/lib/dom.js';
import { dataTable } from '../assets/lib/table.js';
import { pick, stats } from './backtest.js'; import { PRESETS, byMember, delay, lucky } from './house.js';

const sign = (x, d = 1) => { if (x == null) return '—'; const t = Math.abs(x * 100).toFixed(d); return `${+t ? (x < 0 ? '−' : '+') : ''}${t}%`; }, tone = x => (x == null ? '' : x < 0 ? 'bad' : 'good'), num = n => n.toLocaleString('en-US'), date = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' }), range = s => (s.range ? `${sign(s.range[0])} to ${sign(s.range[1])}` : 'too few periods'), note = (...t) => h('p', { class: 'muted small', style: 'margin:4px 0 12px;max-width:46rem' }, ...t);

/** The days between the trade and the report. */
export function waited(d) {
  const x = delay(d.list); if (!x) return null;
  return h('div', { class: 'block' }, h('h2', { class: 'h3' }, 'Between the trade and the report'), note(`Half of the purchases became public ${x.days} days or more after the trade, and ${Math.round(x.late * 100)}% after the 45 days that the law allows. In that time the shares moved ${sign(x.before, 2)} against the S&P 500 on average${x.before == null ? '' : x.before > 0.002 ? ', and that part belongs to the member alone' : ', so there was nothing to miss'}. Every number on this page starts after the report.`));
}
/** The shares they sold. A good sale is followed by a share that does worse than the index. */
export function sold(d, set, h0, index, name, time) {
  const s = stats(pick(d.sells, PRESETS[set]), h0, index, { cost: 0 }); if (!s) return null;
  const says = !s.range ? 'Too early to tell.' : s.range[1] < 0 ? 'They sold in time.' : s.range[0] > 0 ? 'They sold too early.' : 'Their sales say nothing either.';
  return h('div', { class: 'block' }, h('h2', { class: 'h3' }, 'And what they sold'), note(h('strong', {}, says), ` ${num(s.n)} sales, counted the same way: in the ${time} after the report these shares earned ${sign(s.mean)} on average and ${name} ${sign(s.market)}. ${s.range ? `Chance alone could move the difference of ${sign(s.over)} between ${sign(s.range[0])} and ${sign(s.range[1])}.` : ''}`));
}
/** Every member with enough purchases, and how many would look good by luck. */
export function members(d, hold, index, name, time) {
  const l = byMember(d.list, hold, index), k = lucky(l); if (!l.length) return null;
  return h('div', { class: 'block' }, h('h2', { class: 'h3' }, 'If you had copied one member'), note(`${l.length} members have at least 20 purchases that can be measured after ${time}. The numbers are those of somebody who bought after each report, not of the member. `, k.tested ? `For ${k.tested} of them there are enough separate periods to say how much chance could do: ${k.better || 'none'} did better than ${name} beyond chance and ${k.worse || 'none'} did worse. Among so many, luck alone lets ${k.luck < 1.5 ? 'one' : Math.round(k.luck)} stand out now and then.` : 'None of them bought in enough separate periods to tell luck from skill. Selling after 1 month gives the most of them.', ' So a name at the top of this list is not a reason to follow it.'),
    dataTable([{ h: 'Member', v: r => r.who }, { h: 'Purchases', v: r => r.s.n, c: r => num(r.s.n), r: true }, { h: 'Average', v: r => r.s.mean, c: r => h('span', { class: tone(r.s.mean) }, sign(r.s.mean)), r: true }, { h: 'Difference', v: r => r.s.over, c: r => h('span', { class: tone(r.s.over) }, sign(r.s.over)), r: true }, { h: 'Range by chance', v: r => r.s.range?.[0] ?? -9, c: r => range(r.s), r: true }, { h: 'Beat the index', v: r => r.s.won, c: r => `${Math.round(r.s.won * 100)}%`, r: true }], l, { limit: 15 }));
}

const li = (...t) => h('li', {}, ...t), a = (href, t) => h('a', { href, target: '_blank', rel: 'noopener' }, t), box = (...l) => h('div', { class: 'block' }, h('h2', { class: 'h3' }, 'How this is counted'), h('ul', { class: 'lines', style: 'margin-top:8px' }, ...l));
const prices = d => li('Prices: closing prices that the SEC prints next to shares that were not delivered on time. ', a('https://www.sec.gov/data/foiadocsfailsdatahtm', 'Fails-to-deliver data'), `. Buying and selling costs ${(d.cost * 100).toFixed(1)}% together. Dividends are left out on both sides. Companies that stopped trading stay in at their last printed price.`);
const chance = d => li(`“By chance” redraws whole stretches of months a thousand times and shows where 95% of the averages fall. ${d.years} years are a short time. The past does not promise anything, and this is not advice.`);
export function howHouse(d) {
  const L = d.lost[0], late = d.found[0] - d.list.length - L.price - L.penny - L.mismatch;
  return box(li(`Purchases: trades in shares from the periodic transaction reports of the House, filed ${date(d.filed[0])} to ${date(d.filed[1])}, with those of spouses and children. `, a('https://disclosures-clerk.house.gov/FinancialDisclosure', 'Clerk of the House'), `. Options, bonds and funds are left out. So is a share that somebody bought and sold in the same report.`),
    li(`${num(d.count.reports)} reports were found. ${num(d.count.scanned)} of them are scans or have no table that can be read, and ${num(d.count.missing)} did not open, so their trades are missing here.`),
    li('A report gives a range such as $15,001 to $50,000, and the lower end counts. Each purchase weighs the same.'),
    li('Bought at the first closing price after the day the report was filed. A company bought in the last 30 days is not bought again.'),
    li(`${num(d.found[0])} purchases were found and ${num(d.list.length)} are counted. Left out: ${num(L.price)} without a public price, ${num(L.penny)} under $1 a share and ${num(L.mismatch)} whose ticker belongs to a company with another name.${late > 0 ? ` Another ${num(late)} were filed after ${date(d.days.at(-1))}, the last day for which the SEC has published prices.` : ''}`),
    prices(d), li('The Senate is not included, because its site asks each visitor to accept terms. The law forbids using these reports for commercial purposes, other than news, or to judge anyone’s credit.'), chance(d));
}
export const howBoth = d => box(li('A company counts on the day the second side became public: insiders in SEC Form 4 with $100,000 or more on the open market, or members of the House in their transaction reports, when the other side had bought in the 90 days before.'), li('This is the “Consensus” portfolio that the first version of this project wanted to follow.'), prices(d), chance(d));
