// The "Stop and target" part of the backtest.
import { h, fill, pct } from '../assets/lib/dom.js';
import { dotsChart } from '../assets/lib/chart.js';
import { when } from './engine.js';
import { exitMap, marks, paths, readMap } from './exits.js';
import { made } from './home-page.js';
import { money } from './live.js';
import { compare, named, readWays } from './manage.js';

const p2 = v => pct(v, 2), of = (a, b) => (b ? pct(a / b, 0) : '—');
/** The same entries with a stop that moves, a set hour to leave or no target, next to the rule. */
function onTheWay(S, grid) {
  const c = compare(S.days, S.results, S.cfg), r = readWays(c), up = s => s[0].toUpperCase() + s.slice(1), more = v => `${v > 0 ? '+' : ''}${money(v, 2)}`; if (!r) return null;
  const { own, best, early } = r, now = `${made(best.avg, 2)} a trade, and your rule ${made(own.avg, 2)}`;
  return [h('h3', {}, 'What to do while a trade is open'), h('p', { class: 'muted' }, `The same ${c.n.toLocaleString('en-US')} entries once more. Your stop, your target and the end of the day stay, unless the row says otherwise.`),
    h('div', { class: 'ways' }, grid(['Your rule with', { t: 'A trade', r: 1 }, { t: 'Against your rule', r: 1 }, { t: 'Won', r: 1 }, { t: 'In total', r: 1 }, { t: 'Deepest fall', r: 1 }], c.rows.map(x => [x.way ? up(named(x.way)) : h('b', {}, 'Nothing changed'), more(x.avg), x.way ? more(x.more) : '—', of(x.wins, x.n), money(x.total), money(x.fall)]))),
    h('div', { class: 'note' }, r.better ? `${r.better} of ${r.of} ways did better than your rule. The best was ${named(best.way)}: it ${now}. ${r.sure ? 'That is more than the best of so many usually gets by luck. Try it on other days before you believe it.' : 'With so many ways to choose from, luck alone can make a difference of that size.'}` : `None of the ${r.of} ways did better than your rule.`,
      c.n >= 20 && early && (early.way ? `${early === best ? ` It led on the trades before ${when(c.cut)} too.` : ` Picked on the trades before ${when(c.cut)}, the best would have been ${named(early.way)}.`} From that day on it ${made(early.second, 2)} a trade, and your rule ${made(own.second, 2)}.` : ` On the trades before ${when(c.cut)} your rule was the best of them all.`)),
    h('p', { class: 'muted small' }, 'A stop that moves counts from the next bar on, because nobody knows what came first inside a bar. The hours are New York time.')];
}
/** S: the page's state with days, results and cfg. grid: the table of the page. */
export function draw(host, S, { grid }) {
  const list = paths(S.days, S.results, S.cfg), c = S.cfg; if (list.length < 5) return fill(host, h('div', { class: 'note' }, 'Fewer than 5 trades. Loosen the filters or load more days.'));
  const m = exitMap(S.days, S.results, c), r = readMap(m), k = marks(list, c), dots = h('div'), top = Math.max(...m.rows.flat().map(x => Math.abs(x.avg))) || 1, won = list.filter(x => x.dollars > 0), deep = [...won].sort((a, b) => a.against - b.against)[Math.floor((won.length - 1) / 2)];
  const cell = x => h('td', { class: `r${x.yours ? ' yours' : ''}`, style: `background:color-mix(in srgb, ${x.avg >= 0 ? 'var(--map-up)' : 'var(--map-down)'} ${Math.round(6 + 74 * Math.abs(x.avg) / top)}%, var(--sheet))`, title: `Stop ${p2(x.stop)}, target ${p2(x.target)}: ${money(x.avg, 2)} a trade, ${of(x.wins, m.n)} won, ${money(x.total)} in all` }, `${x.avg > 0 ? '+' : ''}${money(x.avg, Math.abs(top) < 100 ? 2 : 0)}`, x.yours && h('span', { class: 'sr' }, ', your settings'));
  fill(host, h('h3', {}, 'Every stop with every target'), h('p', { class: 'muted' }, `The same ${m.n.toLocaleString('en-US')} entries, left at other prices. Each number is the average of a trade, after costs. The frame marks your settings.`),
    h('div', { class: 'exitmap' }, h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Stop'), m.rows[0].map(x => h('th', { class: 'r', scope: 'col' }, `Target ${p2(x.target)}`)))), h('tbody', {}, m.rows.map(l => h('tr', {}, h('th', { scope: 'row' }, p2(l[0].stop)), l.map(cell))))))),
    h('div', { class: 'note' }, `${r.good || 'None'} of ${r.good ? '' : 'the '}${r.of} pairs made money. The best was a stop of ${p2(r.best.stop)} with a target of ${p2(r.best.target)}, ${money(r.best.avg, 2)} a trade, and the pairs that touch it averaged ${money(r.near, 2)}. ${r.best.avg > 0 && r.near <= 0 ? 'A single good cell between bad ones is luck.' : 'An edge that is real covers a whole area. Luck with the entries does too, because every cell has the same ones.'}`, m.n >= 20 && r.later != null && ` Picked on the trades before ${when(m.cut)}, the best pair would have been ${p2(r.early.stop)} with ${p2(r.early.target)}. From that day on it ${made(r.early.second, 2)} a trade and came in as number ${r.later} of ${r.of}.`),
    onTheWay(S, grid),
    h('h3', {}, 'How far the trades went before they closed'), h('p', {}, won.length ? `Half of the ${won.length.toLocaleString('en-US')} winners were never more than ${p2(deep.against)} against the entry. ` : 'No trade won. ', `Each dot is a trade: to the right the furthest it was against you while it was open, up what it made. A winner far to the right nearly hit the stop.`), dots,
    h('div', { class: 'grid2' }, h('div', { class: 'stack' }, h('h3', {}, 'On the way to the stop'), grid(['Against you by at least', { t: 'Trades', r: 1 }, { t: 'Still won', r: 1 }, { t: 'Share', r: 1 }], k.stop.map(x => [`${p2(x.pct)}, ${pct(x.share, 0)} of the way`, x.n, x.won, of(x.won, x.n)]))),
      h('div', { class: 'stack' }, h('h3', {}, 'On the way to the target'), grid(['Ahead by at least', { t: 'Trades', r: 1 }, { t: 'Lost after all', r: 1 }, { t: 'Share', r: 1 }], k.target.map(x => [`${p2(x.pct)}, ${pct(x.share, 0)} of the way`, x.n, x.n - x.won, of(x.n - x.won, x.n)])))),
    h('p', { class: 'muted small' }, 'Inside a bar nobody knows whether the high or the low came first, so the bar that closed a trade counts only with the exit price, and a stop comes before a target. You see this map after the fact. Choose from it, then try the choice on days that are not in it, for example with a ', h('a', { href: '#forward' }, 'forward test'), '.'));
  dotsChart(dots, { points: list.map(x => ({ x: x.against, y: x.dollars, text: `${when(x.date)}, ${x.long ? 'long' : 'short'}: ${p2(x.against)} against, ${p2(x.ahead)} ahead, ${made(x.dollars, 2)}` })), line: { x: c.stopPct, text: 'your stop' }, label: `Furthest distance against the entry and result of ${list.length} trades`, fmtX: v => p2(v), fmtY: v => money(v), titleX: 'Furthest against you', height: 300 });
}
