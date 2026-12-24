// The page Compare rules, the tab Verdict and the part of Spread at 3:30 about calm and wild days. The rules themselves are in rules.js.
import { h, fill, pct } from '../assets/lib/dom.js';
import { linesChart } from '../assets/lib/chart.js';
import { when } from './engine.js';
import { made, many, these } from './home-page.js';
import { money } from './live.js';
import { coin } from './luck.js';
import { parts, stepFor } from './years.js';
import { EARLIER, compare, spacing, verdict } from './rules.js';

let tools; export const setup = t => { tools = t; };
/** Four lines that stay apart for every kind of colour vision. Yours has the accent, as everywhere. */
const COLOR = { live: 'var(--accent)', again: 'var(--ref)', scalp: '#659dfb', hour: '#737780' }, one = n => (Number.isInteger(+(n * 100).toFixed(2)) ? pct(n, 0) : pct(n, 1)), of100 = x => `${Math.round(x * 100)} of 100`, dot = id => h('span', { class: 'dot', style: `background:${COLOR[id]}` });
const HOW = {
  again: r => `The range is the first ${r.orb} minutes. The price has to leave it, come back inside, and leave it again on the same side. A break on the other side ends the day.`,
  scalp: r => `The range is the first ${r.orb} minutes. The first bar that opens and closes outside it starts the trade. The target is small and the stop is wide, so most trades win.`,
  hour: r => `The range is the first hour, and only full hourly bars count. The first one that opens and closes outside the range starts the trade.`,
};
const join = l => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);
/** The first sentence: which sets made money, if any did. */
export function headline(rows, sessions) {
  const up = rows.filter(r => r.s.trades && r.s.total > 0).sort((a, b) => b.s.total - a.s.total), on = these(sessions, 'session'); if (!rows.some(r => r.s.trades)) return `None of the rules traded on ${on}.`;
  return up.length ? `${up.length === rows.length ? 'All of them' : `${up.length} of ${rows.length}`} made money on ${on} after costs: ${join(up.map(r => `${r.name} ${money(r.s.total)}`))}.` : `None of the ${rows.length} made money on ${on} after costs.`;
}
/** Why the set with the most wins is not the best one, in its own numbers. Empty when there is nothing to say. */
export function winning(rows) {
  const l = rows.filter(r => r.need != null && r.s.trades >= 20).sort((a, b) => b.s.winRate - a.s.winRate), t = l[0]; if (!t) return '';
  return `“${t.name}” wins most often, ${pct(t.s.winRate, 0)} of its trades. Its average loss of ${money(-t.s.avgLoss, 2)} is ${(-t.s.avgLoss / t.s.avgWin).toFixed(1)} times its average win, so it has to win ${pct(t.need, 0)} to break even${t.s.winRate > t.need ? ', and here it does' : ''}. How often a rule wins says nothing until you know how often it has to.`;
}
/** Win rate as a bar, and a mark at the rate that would break even. */
const bar = r => h('div', { class: 'need', role: 'img', 'aria-label': `Wins ${pct(r.s.winRate)}, needs ${pct(r.need)}` }, h('i', { style: `width:${r.s.winRate * 100}%;background:${COLOR[r.id]}` }), h('b', { style: `left:${r.need * 100}%` }));

export async function draw(host, S) {
  if (!S.results) return tools.busy(host, 'Loading prices'); tools.busy(host, 'Running all four'); await new Promise(r => setTimeout(r, 30));
  const cfg = { ...S.cfg, fill: 'close' }, live = S.cfg.fill === 'close' ? S.results : tools.run(cfg), { rows, dates } = compare(S.days, live, cfg), step = stepFor(dates), first = [...S.days.values()].find(d => d.length > 1), wide = first ? spacing(first) : 1;
  for (const r of rows) r.coin = coin(S.days, r.results, r.cfg); const c = h('div'), key = h('p', { class: 'key small muted', 'aria-live': 'off' }), some = rows.some(r => r.s.trades > 0), able = rows.filter(r => r.need != null);
  const say = i => fill(key, h('span', {}, i == null ? `To ${when(dates.at(-1))}` : when(dates[i])), rows.map(r => h('span', {}, dot(r.id), `${r.name} ${money(r.sum[i ?? dates.length - 1])}`)));
  const by = rows.map(r => parts(r.results, step)), names = [...new Set(by.flat().map(p => p.part))].sort(), beat = rows.filter(r => r.coin && r.coin.p <= 0.05), lucky = beat.filter(r => r.s.total > 0), gone = EARLIER.filter(r => !rows.some(x => x.id === r.id));
  fill(host, tools.basis(dates), h('div', { class: 'answer' }, h('h2', { class: 'big' }, headline(rows, dates.length)), h('p', { class: 'muted' }, winning(rows))), some && [c, key],
    tools.grid(['Rule', { t: 'Total', r: 1 }, { t: 'Average', r: 1 }, { t: 'A coin did as well', r: 1 }, { t: 'True average (95% range)', r: 1 }, { t: 'Trades', r: 1 }, { t: 'Stop', r: 1 }, { t: 'Target', r: 1 }], rows.map(r => [[dot(r.id), r.name], h('span', { class: r.s.total > 0 ? 'good' : r.s.total < 0 ? 'bad' : '' }, money(r.s.total)), r.s.trades ? money(r.s.avg, 2) : '—', r.coin ? of100(r.coin.p) : '—', r.s.ci ? `${money(r.s.ci[0], 2)} to ${money(r.s.ci[1], 2)}` : '—', r.s.trades, one(r.cfg.stopPct), one(r.cfg.targetPct)])),
    h('div', { class: 'note' + (lucky.length ? ' good' : '') }, lucky.length ? `${join(lucky.map(r => r.name))} beat a coin that picks the side of the same trades at least 95 times in 100. With four rules on trial one of them gets this far by luck up to once in five times, so test it on days that are still to come.` : `“A coin did as well”: here a coin picks the side of every trade. ${beat.length ? `${join(beat.map(r => r.name))} beat the coin at least 95 times in 100 and still lost money, so what it may know about the direction does not pay for the costs.` : 'No rule beat the coin at least 95 times in 100, so none of them shows that it knows the direction.'}`),
    able.length > 0 && [h('h3', {}, 'Wins, and the wins it takes'), h('p', { class: 'muted' }, 'The bar is how often a rule wins. The white line is how often it would have to win for its wins to pay for its losses, costs included.'), h('div', { class: 'needs' }, able.map(r => h('div', {}, h('span', {}, r.name), bar(r), h('span', { class: 'num' }, `wins ${pct(r.s.winRate, 0)}, needs ${pct(r.need, 0)}`))))],
    names.length > 1 && [h('h3', {}, `By ${step}`), tools.grid([step[0].toUpperCase() + step.slice(1), ...rows.map(r => ({ t: r.name, r: 1 }))], names.map(n => [when(n), ...by.map(l => { const p = l.find(y => y.part === n); return p?.s.trades ? h('span', { class: p.s.total > 0 ? 'good' : 'bad' }, money(p.s.total)) : '—'; })]))],
    h('h3', {}, 'What each one does'), h('div', { class: 'steps' }, rows.map(r => h('div', {}, h('h3', {}, dot(r.id), r.name), h('p', { class: 'muted' }, r.id === 'live' ? ['The rule as you set it under ', h('a', { href: '#backtest', onclick: () => tools.ask('setup') }, 'Backtest'), `: the first 15 minutes, a close outside the range by the bar that starts at 10:15, and your filters. Now: ${tools.rules(S.cfg)}`] : HOW[r.id](EARLIER.find(x => x.id === r.id)))))),
    h('p', { class: 'muted small' }, `“Second break”, “Small target” and “First hour” hold a trade to the end of the session, use no filters and enter at the close of the bar that gave the signal.${wide > 1 ? ` They are meant for one-minute bars, except “First hour”. These bars are ${wide} minutes long, so their signals come up to ${wide - 1} minutes later here. With a file of one-minute bars they run as meant.` : ''}${gone.length ? ` ${join(gone.map(r => `“${r.name}”`))} ${gone.length > 1 ? 'need' : 'needs'} shorter bars than these.` : ''}`));
  if (some) { linesChart(c, { series: rows.map(r => ({ name: r.name, color: COLOR[r.id], values: r.sum })), labels: dates.map(when), label: `Profit and loss added up: ${rows.map(r => `${r.name} ${money(r.s.total)}`).join(', ')}`, fmt: v => money(v), height: 320, onAt: say }); say(null); }
}

/** The tab Verdict: what would make the idea wrong, decided before looking, and what these days say. */
export async function trial(host, S, gexOf) {
  tools.busy(host, 'Picking days blindly'); await new Promise(r => setTimeout(r, 30)); const c = { ...S.cfg, fill: 'close' }, v = verdict(S.days, gexOf, c); if (S.sub.backtest !== 'trial') return;
  const line = (ok, title, text) => h('div', { class: 'panel stack' }, h('div', { class: 'row between' }, h('h3', {}, title), h('span', { class: 'tag' }, ok == null ? 'Not asked' : ok ? '✓ Passed' : '✕ Failed')), h('p', { class: 'muted' }, text)), n = v.mine.trades, m = x => money(x, 2), count = x => x.toLocaleString('en-US');
  const word = !v.enough ? ['No verdict yet,', `${v.least - n} more ${v.least - n === 1 ? 'trade is' : 'trades are'} needed.`] : v.fails ? ['Rejected', 'on these days.'] : v.sure && (v.p == null || v.p <= 0.05) ? ['It stands', 'by more than luck usually gives.'] : ['Not rejected,', 'and not shown either.'];
  fill(host, h('h2', {}, word[0], ' ', h('i', {}, word[1])), h('p', { class: 'muted' }, 'The idea is that after a break the price keeps going, on the days that your filters let through. Three things would make it wrong. They are fixed, so that a good number cannot move them.'),
    line(v.enough, `At least ${v.least} trades`, `${v.helps == null ? `There ${n === 1 ? 'was' : 'were'} ${many(n, 'breakout')}, and no filter skipped one.` : `${count(n)} of ${many(v.all.trades, 'breakout')} passed the filters.`} ${v.enough ? 'That is enough to look at.' : 'With so few, a handful of days decides everything.'}`),
    line(n ? v.pays : null, 'Money left after costs', n ? `The average trade ${made(v.mine.avg, 2)} after ${m(c.costPerTrade)} of costs.${v.mine.ci ? ` Its 95% range is ${m(v.mine.ci[0])} to ${m(v.mine.ci[1])}${v.sure ? '.' : v.mine.ci[1] < 0 ? ', all of it below zero.' : ', which includes zero.'}` : ''}` : 'There was no trade.'),
    line(n ? v.helps : null, 'Better than no filter at all', v.helps == null ? ['No filter skipped a day, so there is nothing to compare. ', h('button', { class: 'link', type: 'button', onclick: () => tools.preset() }, 'Put the strict version on trial')] : n ? `Every breakout without a filter ${made(v.all.avg, 2)} on average, and the ones that passed ${made(v.mine.avg, 2)}.${v.p != null ? ` Picking ${count(n)} of the ${count(v.all.trades)} blindly did at least as well in ${of100(v.p)} tries.${v.helps && v.p > 0.05 ? ' So the filters may only have been lucky.' : ''}` : ''}` : 'There was no trade.'),
    S.cfg.fill === 'level' && h('p', { class: 'muted small' }, 'This tab enters at the close of the bar that broke out, a price you could have had, so its numbers differ from the other tabs.'),
    h('p', { class: 'muted small' }, S.gexText ? 'Gamma comes from your file, one session late, so no day knows its own close.' : 'Without a gamma file the gamma limit works on an estimate from the size of the opening range. A verdict about real gamma needs your own file.'));
}

/** Calm, middle and wild days for the spread of 3:30. */
export function calm(groups, below) {
  if (!groups) return null; const share = x => `${x < 0 ? '−' : ''}${pct(Math.abs(x), 2)}`, [a, , z] = groups, sure = g => g.spread.ci[0] > 0 || g.spread.ci[1] < 0, firm = groups.filter(sure);
  return [h('h3', {}, 'Does it pay to wait for calm days?'), h('p', {}, `The sessions in three equal groups by the volatility index at 3:30. ${a.rate > z.rate ? `On calm days ${pct(a.rate, 0)} closed above the strike, on wild days ${pct(z.rate, 0)}. The pay is smaller on calm days too, so look at what is left over.` : `Calm days did not close above the strike more often than wild ones: ${pct(a.rate, 0)} against ${pct(z.rate, 0)}.`}`),
    tools.grid(['Days', { t: 'Left over', r: 1 }, { t: `Closed above, strike ${below}`, r: 1 }, { t: '95% range', r: 1 }, { t: 'Average pay', r: 1 }, { t: 'Index', r: 1 }, { t: 'Sessions', r: 1 }], groups.map(g => [g.name, share(g.spread.net), pct(g.rate), `${share(g.spread.ci[0])} to ${share(g.spread.ci[1])}`, pct(g.spread.credit, 2), `${g.from.toFixed(0)} to ${g.to.toFixed(0)}`, g.n])),
    h('p', { class: 'muted' }, firm.length === 3 ? (groups.every(g => g.spread.net > 0) ? 'Something was left on all three kinds of days. How calm the day was changes only how much.' : groups.every(g => g.spread.net < 0) ? 'The seller lost on all three kinds of days. How calm the day was changes only how much.' : 'Every range leaves out zero, so the kind of day decided here whether something was left.') : firm.length ? `The range leaves out zero for ${join(firm.map(g => g.name.toLowerCase()))} days. With three groups on the table, one does this by luck up to once in seven times.` : 'Every range includes zero, so a filter on volatility would rest on luck here.')];
}
