// The part of the Cycle page about what all U.S. shares cost, next to GDP and to profits, and what came after each level.
import { h } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { dataTable } from '../assets/lib/table.js';
import { dotsChart, lineChart } from '../assets/lib/chart.js';
import { above, endOf, groups, history, today } from './value.js';

let kept;
/** All quarters with their numbers. Read once. */
export const worth = () => (kept ||= loadData('valuation/index.json').then(d => { const list = history(d.rows); return { list, last: list.at(-1), shares: d.rows.at(-1)[1], rows: d.rows }; }).catch(e => { kept = null; throw e; }));
const whole = x => Math.round(x * 100) + '%', yearly = x => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x * 100).toFixed(1) + '%', name = q => `Q${q[6]} ${q.slice(0, 4)}`, long = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
/** "the second highest of 296 quarters since 1952" or "higher than in 95% of the quarters since 1962" */
export function standing(list, key) {
  const l = list.filter(r => r[key] != null), v = l.at(-1)[key], over = l.filter(r => r[key] > v).length, part = above(l, key, v), since = l[0].q.slice(0, 4);
  if (over < 4) return `the ${['', 'second ', 'third ', 'fourth '][over]}highest of ${l.length} quarters since ${since}`;
  return part >= 0.5 ? `higher than in ${whole(part)} of the quarters since ${since}` : `lower than in ${whole(1 - part)} of the quarters since ${since}`;
}
/** The two cards for the front pages. A level that was rarely higher is marked, because it says something about the price and nothing about the date of a fall. */
export function worthCards({ list, last }) {
  const tone = k => { const p = above(list, k, last[k]); return p >= 0.9 ? 'warn' : p <= 0.25 ? 'good' : ''; };
  return [['Stock market to GDP', whole(last.ratio), tone('ratio'), `${name(last.q)}, ${standing(list, 'ratio')}`], ['Price to ten years of profits', last.years.toFixed(1), tone('years'), `${name(last.q)}, ${standing(list, 'years')}`]];
}
/** Whether shares cost more against GDP than in nine of ten quarters. */
export const dear = ({ list, last }) => above(list, 'ratio', last.ratio) >= 0.9;
export const worthSentence = ({ list, last }) => `At the end of ${name(last.q)} all public shares together cost ${whole(last.ratio)} of a year’s GDP, ${standing(list, 'ratio')}.`;

/** `closes` are the last year's closes of the S&P 500, to carry the last quarter forward to today. */
export function worthBlock({ list, last, shares }, closes, cards) {
  const now = today(last, closes), g = groups(list), done = list.filter(r => r.after != null), top = done.reduce((a, b) => (b.ratio > a.ratio ? b : a)), low = done.reduce((a, b) => (b.ratio < a.ratio ? b : a)), at = now ? now.ratio : last.ratio;
  const line = h('div'), dots = h('div'), points = done.map(r => ({ x: r.ratio, y: r.after, text: `${name(r.q)}: ${whole(r.ratio)} of GDP, then ${yearly(r.after)} a year` })), of = r => points[done.indexOf(r)];
  const node = h('div', { class: 'block' }, h('h2', { class: 'sect' }, 'What the market costs'),
    h('p', {}, `On ${long(endOf(last.q))} all public shares of U.S. companies were worth $${(shares / 1000).toFixed(1)} trillion, ${whole(last.ratio)} of what the country produced in a year.`, now && Math.abs(now.move) >= 0.005 && ` The S&P 500 has ${now.move > 0 ? 'risen' : 'fallen'} ${Math.abs(now.move * 100).toFixed(1)}% since, which makes that about ${whole(now.ratio)} now.`),
    h('div', { style: 'margin-top:14px' }, cards(worthCards({ list, last }))), h('h3', { style: 'margin:18px 0 6px' }, `All public shares against GDP, since ${list[0].q.slice(0, 4)}`), line,
    h('h3', { style: 'margin:22px 0 6px' }, 'What came after'), h('p', { class: 'muted small' }, 'Each dot is a quarter: what shares cost then, and how much the value of all shares grew per year over the next ten years.', at > top.ratio && ` The dashed line is ${now ? 'now' : 'the last quarter'}. No quarter as expensive has ten years behind it yet, so the past does not say what follows.`), dots,
    g.length > 0 && h('p', { class: 'muted small', style: 'margin:12px 0 8px' }, `The same in four equal groups of ${g[0].n} quarters, with the weakest, the middle and the strongest ten years after each.`),
    g.length > 0 && h('div', { class: 'snug' }, dataTable([{ h: 'Against GDP', v: x => x.from, c: x => `${whole(x.from)} to ${whole(x.to)}` }, { h: 'Weakest', v: x => x.low, c: x => yearly(x.low), r: true }, { h: 'Middle', v: x => x.mid, c: x => yearly(x.mid), r: true }, { h: 'Strongest', v: x => x.high, c: x => yearly(x.high), r: true }], g)),
    h('p', { class: 'muted small', style: 'margin-top:12px' }, `Growth is per year and without dividends. It also counts new companies that went public, and shares that companies bought back are gone from it. The quarters overlap: they hold only ${Math.floor(done.length / 40)} separate decades, so this shows a tendency and proves little. That is why it has no vote above.`),
    h('p', { class: 'muted small', style: 'margin-top:10px' }, 'The price to ten years of profits divides what shares cost by a usual year of profits after tax. A usual year is one in which profits are as large a part of GDP as they were on average over the ten years before, so that one very good or bad year does not decide. Banks and insurers are left out. The idea is that of Robert Shiller’s ratio, with other numbers. Everything comes from the ', h('a', { class: 't', href: 'https://www.federalreserve.gov/releases/z1/', target: '_blank', rel: 'noopener' }, 'Financial Accounts of the Federal Reserve'), ', which come out about ten weeks after a quarter ends.'));
  const draw = () => {
    lineChart(line, { values: list.map(r => r.ratio), labels: list.map(r => name(r.q)), label: 'Value of all public U.S. shares as a share of GDP', fmt: whole, height: 230 });
    dotsChart(dots, { points, line: { x: at, text: now ? 'now' : name(last.q) }, named: [{ point: of(top), text: name(top.q) }, { point: of(low), text: name(low.q) }], label: 'What shares cost against GDP, and how their value grew over the ten years after', fmtX: whole, fmtY: v => Math.round(v * 100) + '%', titleX: 'All public shares, as a share of GDP' });
  };
  return { node, draw };
}
