// The "Bad runs" part of the backtest.
import { h, fill, money, pct } from '../assets/lib/dom.js';
import { barChart } from '../assets/lib/chart.js';
import { histogram } from './engine.js';
import { account, ahead, orders } from './runs.js';

const NEXT = [20, 50, 100, 250], say = n => n.toLocaleString('en-US'), times = n => (n === 1 ? 'one loss' : `${n} losses`); let next = 100;
/** S: the page's state with results and cfg. grid and stat: the table and the number of the page. */
export function draw(host, S, { grid, stat }) {
  const list = S.results.filter(r => r.result === 'TRADED').map(r => r.dollars), c = S.cfg, n = list.length; if (n < 10) return fill(host, h('div', { class: 'note' }, 'Fewer than 10 trades. Loosen the filters or load more days.'));
  const box = h('div', { class: 'stack' }), size = c.cash ? `positions of ${money(c.cash)}` : 'the size in the sidebar', o = orders(list), avg = list.reduce((s, x) => s + x, 0) / n;
  const show = () => {
    const a = ahead(list, { next }), bars = h('div', { style: '--chart-up:#e2725b' }), bins = histogram(a.falls, 31), at = bins.findIndex(b => a.fall.bad <= b.to);
    fill(box, h('div', { class: 'stats' }, stat('Deepest fall, usually', money(a.fall.mid)), stat('One run in twenty', money(a.fall.bad), 'or deeper'), stat('Losses in a row, usually', a.row.mid, `one run in twenty: ${a.row.bad} or more`), stat('Ends with a loss', pct(a.below, a.below < 0.1 ? 1 : 0), `of the runs of ${a.next} trades`)),
      h('p', {}, `With ${size}, half of the runs of ${a.next} trades were ${money(a.fall.mid)} or more below their best point at some time, and saw at least ${times(a.row.mid)} in a row. Nine in ten ended between ${money(a.end.low)} and ${money(a.end.high)}.`), avg <= 0 && h('div', { class: 'note' }, 'These rules lose money on average, so the fall grows with every trade and no account is large enough in the long run.'),
      h('div', { class: 'stack', style: 'gap:8px' }, h('h3', {}, `Deepest fall in each of ${say(a.runs)} runs`), bars),
      h('div', { class: 'stack', style: 'gap:8px' }, h('h3', {}, 'What that means for an account'), h('p', {}, `One run of ${a.next} trades in twenty falls ${money(a.fall.bad)} or more, always with the same size. How much that is depends on the account.`), grid(['That fall is', { t: 'In an account of', r: 1 }, ...(c.cash ? [{ t: 'One position is', r: 1 }] : [])], [0.1, 0.2, 0.3, 0.5].map(s => [pct(s, 0), money(account(a.fall.bad, s)), ...(c.cash ? [`${pct(c.cash / account(a.fall.bad, s), 0)} of it`] : [])]))));
    barChart(bars, { values: bins.map(b => b.n), labels: bins.map(b => money((b.from + b.to) / 2)), label: `Deepest fall in ${a.runs} runs of ${a.next} trades. One in twenty fell ${money(a.fall.bad)} or more`, fmt: v => (Number.isInteger(v) ? say(v) : ''), height: 280, mark: { i: at < 0 ? bins.length - 1 : at, name: 'one in twenty' } });
  };
  const pick = h('select', { 'aria-label': 'Trades in a run', style: 'max-width:200px', onchange: () => { next = +pick.value; show(); } }, NEXT.map(x => h('option', { value: x, selected: x === next }, `${x} trades`)));
  const order = o.deeper >= 0.8 ? 'The real order was kind. Expect a deeper fall than the backtest shows.' : o.deeper <= 0.1 ? 'The real order was worse than most. The losses came close together, so trades may depend on each other, and then the runs above are too mild.' : 'The real order was nothing special.';
  fill(host, h('h3', {}, 'How bad can it get with the same trades?'), h('p', { class: 'muted' }, `A backtest shows one order of wins and losses. Here the next trades are drawn by luck from the ${n} of this one, 5,000 times over.`), h('label', { class: 'f' }, 'How many trades ahead', pick), box,
    h('h3', {}, 'Was the order of the backtest lucky?'), h('p', {}, `Its deepest fall was ${money(o.real)}. The same ${n} trades in another order fell deeper in ${pct(o.deeper, 0)} of ${say(o.runs)} shuffles, usually ${money(o.mid)}. ${order}`),
    h('p', { class: 'muted small' }, `The page assumes that the next trades are like the last ones and that no trade depends on the one before. Real losses often come together, so take this as the mild version.${n < 30 ? ` With only ${n} trades it is a rough one too.` : ''}`)); show();
}
