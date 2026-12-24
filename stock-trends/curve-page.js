// The part of the Cycle page about what the U.S. government pays for each length of time, and the times when ten years paid less than two.
import { h } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { dataTable } from '../assets/lib/table.js';
import { lineChart, linesChart } from '../assets/lib/chart.js';
import { TERMS, climb, dips, read, twoYears, usual } from './curve.js';

let kept;
/** The file of the collector. Read once. */
export const rates = () => (kept ||= loadData('rates/index.json').catch(e => { kept = null; throw e; }));
/** The four numbers that the other parts of the site use. */
export const yields = () => rates().then(d => read(d.now));
const long = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }), month = m => new Date(m + '-15T12:00Z').toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const pc = (v, d = 2) => (v == null ? '—' : `${v.toFixed(d)}%`), points = v => (v ? `${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(2)}` : '0'), grew = v => `${v < 0 ? '−' : '+'}${Math.abs(v * 100).toFixed(0)}%`, say = n => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] ?? n;

/** d: data/rates/index.json, shares: [[quarter, value of all public shares]] or nothing. */
export function curveBlock(d, shares = []) {
  const now = read(d.now), ago = d.ago && read(d.ago), gap = now.ten - now.two, jobs = new Map(d.jobs), list = dips(d.gaps), normal = usual(d.gaps, jobs, shares), after = usual(list.map(x => [x.from]), jobs, shares), since = d.gaps[0][0].slice(0, 4), last = d.gaps.at(-1), open = list.at(-1)?.to === last[0], lines = h('div'), gaps = h('div');
  const key = h('div', { class: 'legend', style: 'justify-content:flex-start;gap:18px' }), show = i => key.replaceChildren(...[[d.now, 'var(--chart-line, #9cc9a8)'], d.ago && [d.ago, '#8a93a6']].filter(Boolean).map(([[day, v], c]) => h('span', {}, h('i', { style: `display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;background:${c}`, 'aria-hidden': 'true' }), `${long(day)}${i == null ? '' : `, ${terms[i]}: ${pc(v[at[i]])}`}`)));
  const at = TERMS.map((_, i) => i).filter(i => d.now[1][i] != null), terms = at.map(i => TERMS[i].replace(' Mo', ' months').replace(' Yr', ' years').replace(/^1 (month|year)s/, '1 $1')); show(null);
  const rows = list.map((x, i) => ({ ...x, job: climb(jobs, x.from), grown: twoYears(shares, x.from), open: open && i === list.length - 1 })).reverse();
  const node = h('div', { class: 'block', id: 'curve' }, h('h2', { class: 'sect' }, 'What the government pays to borrow'),
    h('p', {}, `On ${long(now.day)} the U.S. Treasury paid ${pc(now.bill)} for three months, ${pc(now.two)} for two years and ${pc(now.ten)} for ten.`, ago && ` A year before it was ${pc(ago.bill)}, ${pc(ago.two)} and ${pc(ago.ten)}.`),
    h('h3', { style: 'margin:18px 0 6px' }, 'From one month to thirty years'), key, lines,
    h('h3', { style: 'margin:22px 0 6px' }, `Ten-year against two-year bonds, since ${since}`),
    h('p', { class: 'muted small' }, `Ten years usually pay more than two. They pay less mostly when lenders expect rates to fall. Now ten years pay ${Math.abs(gap).toFixed(2)} points ${gap < 0 ? 'less' : 'more'}. Each point of the line is the average of a month.`), gaps,
    rows.length > 0 && [h('h3', { style: 'margin:22px 0 6px' }, 'What came after ten-year bonds paid less than two-year ones'), h('div', { class: 'snug' }, dataTable([
      { h: 'Below zero', v: x => x.from, c: x => h('span', { class: 'nowrap' }, x.from === x.to ? month(x.from) : `${month(x.from)} to ${x.open ? 'now' : month(x.to)}`) }, { h: 'Months', v: x => x.n, r: true }, { h: 'Lowest', v: x => x.low, c: x => points(x.low), r: true },
      { h: 'Unemployment then', v: x => x.job?.now ?? -1, c: x => pc(x.job?.now, 1), r: true }, { h: 'Highest in the 3 years after', v: x => x.job?.high ?? -1, c: x => (x.job ? `${pc(x.job.high, 1)}${x.job.whole ? '' : ' so far'}` : '—'), r: true },
      ...(shares.length ? [{ h: 'All shares 2 years later', v: x => x.grown ?? -9, c: x => (x.grown == null ? 'not yet' : h('span', { class: x.grown < 0 ? 'bad' : 'good' }, grew(x.grown))), r: true }] : [])], rows, { sort: 0, limit: 12 })),
      h('p', { class: 'muted small', style: 'margin-top:12px' }, after.climb != null && normal.climb != null && `On average unemployment rose to ${after.climb.toFixed(1)} points above its start within three years. After any month since ${since} it was ${normal.climb.toFixed(1)}, and that includes the jump of 2020. `, after.shares != null && normal.shares != null && `The value of all shares changed by ${grew(after.shares)} in two years, against ${grew(normal.shares)} after any month. `, `Since ${since} this happened ${say(list.length)} ${list.length === 1 ? 'time' : 'times'}, too few for a rule.`)],
    h('p', { class: 'muted small', style: 'margin-top:10px' }, 'Yields are what a new bond of each length would have to pay that day, the par yield curve of the ', h('a', { class: 't', href: 'https://home.treasury.gov/resource-center/data-chart-center/interest-rates/TextView?type=daily_treasury_yield_curve', target: '_blank', rel: 'noopener' }, 'U.S. Treasury'), ', unemployment comes from the ', h('a', { class: 't', href: 'https://www.bls.gov/cps/', target: '_blank', rel: 'noopener' }, 'BLS'), shares.length > 0 && ', and the value of shares from the Financial Accounts of the Federal Reserve, without dividends', '.'));
  const draw = () => {
    linesChart(lines, { series: [...(d.ago ? [{ name: 'A year before', color: '#8a93a6', values: at.map(i => d.ago[1][i]) }] : []), { name: 'Now', color: 'var(--chart-line, #9cc9a8)', values: at.map(i => d.now[1][i]) }], labels: terms, label: `Yields on ${long(now.day)}: ${pc(now.bill)} for three months, ${pc(now.two)} for two years, ${pc(now.ten)} for ten${ago ? `. A year before ${pc(ago.bill)}, ${pc(ago.two)} and ${pc(ago.ten)}` : ''}`, fmt: v => `${v.toFixed(0)}%`, height: 230, onAt: show });
    lineChart(gaps, { values: d.gaps.map(x => x[1]), labels: d.gaps.map(x => month(x[0])), label: 'Ten-year yield minus two-year yield, average of each month', fmt: v => points(v), height: 210 });
  };
  return { node, draw };
}
