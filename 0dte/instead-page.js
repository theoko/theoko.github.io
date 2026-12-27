// The tab of the backtest that puts an option in the place of the coin. The numbers are in instead.js.
import { decimal, fill, h, pct, unread } from '../assets/lib/dom.js';
import { linesChart } from '../assets/lib/chart.js';
import { when } from './engine.js';
import { many } from './home-page.js';
import { LOOK, STRIKES, TERMS, even, own, reach, road, row, swaps, waiting, without } from './instead.js';
import { money } from './live.js';

const NAME = { in: 'Halfway in the money', at: 'At the money', out: 'Halfway out of the money', far: 'Out of the money' };
const LINE = { option: 'var(--chart-line)', rule: 'var(--slate)' };
/** What became of 100 dollars, from what each of them made. */
const back = v => money(100 * (1 + v), 2), plus = v => `${v > 0 ? '+' : ''}${money(v, 2)}`, part = (a, b) => (b ? pct(a / b, 0) : '—');

/** The sentences above the tables. `kept` and `sold` are the options at the money, `r` is the rule, `cut` the price at which the option would have ended at nothing. */
export function says({ kept, sold, r, cut, idle, bare }) {
  const sure = kept.ci && (kept.ci[0] > 0 ? 'more' : kept.ci[1] < 0 ? 'less' : ''), l = [];
  l.push(`Of every $100 paid for an option at the money and kept to 4:00 PM, ${back(kept.avg)} came back on average, after costs.`, sure ? `The 95% range stays ${sure === 'more' ? 'above' : 'below'} $100, so chance alone hardly explains it.` : 'The 95% range holds $100, so it may as well be chance.');
  if (r.avg != null) l.push(`Of every $100 that your stop put at risk, ${back(r.avg)} came back.`);
  if (cut != null) l.push(Math.abs(cut) < 0.005 ? 'That option was about as dear as it may be.' : cut > 0 ? `That option could have been up to ${pct(cut, 0)} dearer before the average trade lost.` : `That option would have had to be ${pct(-cut, 0)} cheaper for the average trade to end at nothing.`);
  const more = []; if (bare != null) more.push(`Without its 5 best trades it would have been ${back(bare)}: a few large days carry an option.`);
  if (idle != null) more.push(`While your rule was in a trade, waiting alone took ${pct(idle, 0)} of the option’s price.`);
  if (sold && kept.n >= 20) more.push(sold.avg > kept.avg ? 'Selling it where your rule gets out did better than keeping it to the end.' : 'Keeping it to the end did better than selling it where your rule gets out.');
  return [l, more];
}
/** S: the page's state with days, results and cfg. grid: the table of the page. */
export function draw(host, S, { grid }) {
  const at = S.terms ||= { ...TERMS }, known = reach(S.days), out = h('div', { class: 'page' }), field = (k, label, a) => h('label', { class: 'f' }, label, decimal({ value: +(at[k] * 100).toFixed(4), max: 100, ...a, oninput: e => { at[k] = e.target.value === '' ? NaN : +e.target.value / 100; put(); } }));
  const form = h('div', { class: 'grid2' }, field('dear', 'Options cost more than the days before say, %', { min: -50, signed: true }), field('cost', 'Costs of buying and of selling, % of the option', { min: 0, max: 50 }));
  const put = () => {
    const odd = unread(form); if (odd || !Number.isFinite(at.dear) || !Number.isFinite(at.cost)) return fill(out, h('div', { class: 'note' }, odd || 'Fill in both numbers.'));
    if (at.dear < -0.5 || at.dear > 1 || at.cost < 0 || at.cost > 0.5) return fill(out, h('div', { class: 'note' }, 'The first number goes from −50 to 100, the second from 0 to 50.'));
    const { list, of } = swaps(S.days, S.results, S.cfg, at, known); if (list.length < 5) return fill(out, h('div', { class: 'note' }, `Fewer than 5 trades have ${LOOK} whole sessions before them. Loosen the filters or load more days.`));
    const r = own(list), rows = how => STRIKES.map(s => row(list, s.id, how)), kept = rows('kept'), sold = rows('sold'), chart = h('div'), ci = x => (x.ci ? x.ci.map(back).join(' to ') : '—');
    const line = (name, x, first) => [name, x.avg == null ? '—' : back(x.avg), x.avg == null ? '—' : ci(x), part(x.wins, x.n), first || x.how === 'sold' ? null : part(x.gone, x.n), first ? '—' : money(x.paid, 2), plus(x.trade)];
    const table = (l, worthless) => h('div', { class: 'ways' }, grid(['The option', 'Of $100 came back', '95% range', 'Trades won', worthless && 'Ended worthless', 'It cost', 'Average trade'].filter(Boolean).map((t, i) => (i ? { t, r: 1 } : t)), [line(h('b', {}, 'None, your rule'), r, true), ...l.map(x => line(NAME[x.id], x))].map(c => (worthless ? c.map(v => v ?? '—') : c.filter((v, i) => i !== 4)))));
    const each = list.map(x => x.legs.at.kept / x.legs.at.paid - 1), mine = r.avg != null && list.map(x => x.dollars / x.risk), way = road(each), other = mine && road(mine), sums = l => l.line.map(v => 100 * v), [first, more] = says({ kept: kept[1], sold: sold[1], r, cut: even(S.days, S.results, S.cfg, 'at', 'kept', at.cost, known), idle: waiting(list), bare: list.length >= 50 ? without(each) : null });
    fill(out, h('p', {}, first.join(' ')), more.length > 0 && h('p', {}, more.join(' ')),
      h('h3', {}, 'Kept to 4:00 PM'), h('p', { class: 'muted' }, 'No stop and no target. What you paid is all that you can lose.'), table(kept, true),
      h('h3', {}, 'Sold where your rule gets out'), table(sold),
      h('h3', {}, 'With $100 at risk in every trade'), h('p', { class: 'muted' }, `Added up, trade by trade. The option is the one at the money, kept to 4:00 PM. Its deepest fall was ${money(-100 * way.fall)}, with up to ${way.most} losses in a row${other ? `. For your rule it was ${money(-100 * other.fall)}, with up to ${other.most}` : ''}.`), chart,
      h('p', { class: 'key small muted' }, h('span', {}, h('i', { style: `background:${LINE.option}` }), 'With the option'), other && h('span', {}, h('i', { style: `background:${LINE.rule}` }), 'Your rule')),
      S.key?.startsWith('sim:') && h('div', { class: 'note' }, 'These sessions are simulated and no side has an edge in them. Whatever is above or below $100 here is costs and luck.'),
      h('p', { class: 'muted small' }, `These are no real prices of options. Nobody that this page asks keeps old ones for options that end at 4:00 PM, so each gets its price from the formula of Black and Scholes. How far the price may still go is what the same hours of the ${LOOK} sessions before showed, more on a day that was livelier by then and less on a calm one. Real options often cost more, above all on days with news. Try that in the first field.`),
      h('p', { class: 'muted small' }, `A break up buys a call, a break down buys a put, for the same amount that your rule trades. In or out of the money is counted in the distance that the price usually still goes: out of the money is one such distance away, halfway is half of it. With eight of them to choose from, one can look good by luck alone. For your rule the $100 are what the stop can lose, with the costs.${of > list.length ? ` ${many(of - list.length, 'trade')} ${of - list.length === 1 ? 'is' : 'are'} missing here, because fewer than ${LOOK} whole sessions came before or the day ended early.` : ''} Research on past days, not advice.`));
    linesChart(chart, { series: [{ name: 'With the option', short: 'Option', color: LINE.option, values: sums(way) }, other && { name: 'Your rule', color: LINE.rule, values: sums(other) }].filter(Boolean), labels: list.map(x => when(x.date)), label: `Sum of ${list.length} trades with $100 at risk in each: ${money(100 * way.line.at(-1))} with the option${other ? `, ${money(100 * other.line.at(-1))} with your rule` : ''}`, fmt: v => money(v) });
  };
  fill(host, h('h3', {}, 'The same trades with an option'), h('p', { class: 'muted' }, 'What if you had bought an option that ends the same day each time, in place of the coin or the share?'), form, out); put();
}
