// The page Four Rule Sets, the tab Verdict and the part of 3:30 Spread about calm and wild days. The rules themselves are in rules.js.
import { h, fill, money, pct } from '../assets/lib/dom.js';
import { linesChart } from '../assets/lib/chart.js';
import { coin } from './luck.js';
import { parts, stepFor, fair } from './years.js';
import { EARLIER, compare, spacing, verdict } from './rules.js';

let tools; export const setup = t => { tools = t; };
const COLOR = { live: '#3498db', again: '#d9812b', scalp: '#2aa876', hour: '#b07cd8' }, one = n => (Number.isInteger(+(n * 100).toFixed(2)) ? pct(n, 0) : pct(n, 1)), of100 = x => `${Math.round(x * 100)} of 100`, dot = id => h('span', { class: 'dot', style: `background:${COLOR[id]}` });
const HOW = {
  again: r => `The range is the first ${r.orb} minutes. The price has to leave it, come back inside, and leave it again on the same side. A break on the other side ends the day.`,
  scalp: r => `The range is the first ${r.orb} minutes. The first candle that opens and closes outside it starts the trade. The target is small and the stop is wide, so most trades win.`,
  hour: r => `The range is the first hour, and only full hourly candles count. The first one that opens and closes outside the range starts the trade.`,
};
const join = l => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);
/** The first sentence: which sets made money, if any did. */
export function headline(rows, sessions) {
  const up = rows.filter(r => r.s.trades && r.s.total > 0).sort((a, b) => b.s.total - a.s.total), n = sessions.toLocaleString('en-US'); if (!rows.some(r => r.s.trades)) return `None of the rule sets traded on these ${n} sessions.`;
  return up.length ? `${up.length === rows.length ? 'All of them' : `${up.length} of ${rows.length}`} made money on these ${n} sessions after costs: ${join(up.map(r => `${r.name} ${money(r.s.total)}`))}.` : `None of the ${rows.length} made money on these ${n} sessions after costs.`;
}
/** Why the set with the most wins is not the best one, in its own numbers. Empty when there is nothing to say. */
export function winning(rows) {
  const l = rows.filter(r => r.need != null && r.s.trades >= 20).sort((a, b) => b.s.winRate - a.s.winRate), t = l[0]; if (!t) return '';
  return `“${t.name}” wins most often, ${pct(t.s.winRate, 0)} of its trades. Its average loss of ${money(-t.s.avgLoss, 2)} is ${(-t.s.avgLoss / t.s.avgWin).toFixed(1)} times its average win, so it has to win ${pct(t.need, 0)} to break even${t.s.winRate > t.need ? ', and here it does' : ''}. How often a rule wins says nothing until you know how much it needs.`;
}
/** Win rate as a bar, and a mark at the rate that would break even. */
const bar = r => h('div', { class: 'need', role: 'img', 'aria-label': `Wins ${pct(r.s.winRate)}, needs ${pct(r.need)}` }, h('i', { style: `width:${r.s.winRate * 100}%;background:${COLOR[r.id]}` }), h('b', { style: `left:${r.need * 100}%` }));

export async function draw(host, S) {
  if (!S.results) return tools.busy(host, 'Loading bars'); tools.busy(host, 'Running all rule sets'); await new Promise(r => setTimeout(r, 30));
  const cfg = { ...S.cfg, fill: 'close' }, live = S.cfg.fill === 'close' ? S.results : tools.run(cfg), { rows, dates } = compare(S.days, live, cfg), step = stepFor(dates), first = [...S.days.values()].find(d => d.length > 1), wide = first ? spacing(first) : 1;
  for (const r of rows) r.coin = coin(S.days, r.results, r.cfg, { runs: 3000 }); const c = h('div'), key = h('p', { class: 'key small muted', 'aria-live': 'off' }), some = rows.some(r => r.s.trades > 0), able = rows.filter(r => r.need != null);
  const say = i => fill(key, h('span', {}, i == null ? `To ${dates.at(-1)}` : dates[i]), rows.map(r => h('span', {}, dot(r.id), `${r.name} ${money(r.sum[i ?? dates.length - 1])}`)));
  const by = rows.map(r => ({ r, l: fair(parts(r.results, step)).whole })), names = [...new Set(by.flatMap(x => x.l.map(p => p.part)))].sort(), lucky = rows.filter(r => r.coin && r.coin.p <= 0.05 && r.s.total > 0), gone = EARLIER.filter(r => !rows.some(x => x.id === r.id));
  fill(host, h('p', { class: 'muted small' }, `${S.label}. ${dates.length.toLocaleString('en-US')} sessions, ${dates[0]} to ${dates.at(-1)}. Every set trades the same size and pays the same costs.`), h('p', {}, h('b', {}, headline(rows, dates.length)), ' ', winning(rows)), some && [c, key],
    tools.grid(['Rule set', { t: 'Stop', r: 1 }, { t: 'Target', r: 1 }, { t: 'Trades', r: 1 }, { t: 'Average', r: 1 }, '95% range of the average', { t: 'Total', r: 1 }, { t: 'A coin did as well', r: 1 }], rows.map(r => [[dot(r.id), r.name], one(r.cfg.stopPct), one(r.cfg.targetPct), r.s.trades, r.s.trades ? money(r.s.avg, 2) : '—', r.s.ci ? `${money(r.s.ci[0], 2)} to ${money(r.s.ci[1], 2)}` : '—', h('span', { class: r.s.total > 0 ? 'good' : r.s.total < 0 ? 'bad' : '' }, money(r.s.total)), r.coin ? of100(r.coin.p) : '—'])),
    h('div', { class: 'note' + (lucky.length ? ' good' : '') }, lucky.length ? `${join(lucky.map(r => r.name))} beat a coin that picks the side of the same trades at least 95 times in 100. With four sets on trial one of them gets this far by luck up to once in five times, so test it on days that are still to come.` : 'The last column tosses a coin for the side of every trade. No set made money and beat the coin at least 95 times in 100, so none of them shows that it knows the direction.'),
    able.length > 0 && [h('h3', {}, 'Wins, and the wins it takes'), h('p', { class: 'muted' }, 'The bar is how often a set wins. The white line is how often it would have to win for its wins to pay for its losses, costs included.'), h('div', { class: 'needs' }, able.map(r => h('div', {}, h('span', {}, r.name), bar(r), h('span', { class: 'num' }, `${pct(r.s.winRate, 0)}, needs ${pct(r.need, 0)}`))))],
    names.length > 1 && [h('h3', {}, `By ${step}`), tools.grid([step[0].toUpperCase() + step.slice(1), ...rows.map(r => ({ t: r.name, r: 1 }))], names.map(n => [n, ...by.map(x => { const p = x.l.find(y => y.part === n); return p ? h('span', { class: p.s.total > 0 ? 'good' : 'bad' }, money(p.s.total)) : '—'; })]))],
    h('h3', {}, 'What each one does'), h('div', { class: 'two' }, rows.map(r => h('div', { class: 'panel stack', style: 'gap:8px' }, h('h3', {}, dot(r.id), r.name), h('p', {}, r.id === 'live' ? ['The live engine with the settings of the page ', h('a', { href: '#backtest' }, 'ORB + GEX Backtest'), `: the first 15 minutes, a close outside the range by 10:15, and the filters. ${tools.rules(S.cfg)}`] : HOW[r.id](EARLIER.find(x => x.id === r.id)))))),
    h('p', { class: 'muted small' }, `“Second break”, “Small target” and “First hour” are the versions that this research tried first. They hold a trade to the end of the session, use no filters and enter at the close of the candle that gave the signal.${wide > 1 ? ` They were written for one-minute candles, except “First hour”. These bars are ${wide} minutes long, so their signals come up to ${wide - 1} minutes later here. With a file of one-minute bars they run as written.` : ''}${gone.length ? ` ${join(gone.map(r => `“${r.name}”`))} ${gone.length > 1 ? 'need' : 'needs'} shorter bars than these.` : ''}`));
  if (some) { linesChart(c, { series: rows.map(r => ({ name: r.name, color: COLOR[r.id], values: r.sum })), labels: dates, label: `Profit and loss added up: ${rows.map(r => `${r.name} ${money(r.s.total)}`).join(', ')}`, fmt: v => money(v), height: 320, onAt: say }); say(null); }
}

/** The tab Verdict: what would make the idea wrong, decided before looking, and what these days say. */
export async function trial(host, S, gexOf) {
  tools.busy(host, 'Picking days blindly'); await new Promise(r => setTimeout(r, 30)); const c = { ...S.cfg, fill: 'close' }, v = verdict(S.days, gexOf, c); if (S.sub.backtest !== 'trial') return;
  const line = (ok, title, text) => h('div', { class: 'panel stack', style: 'gap:6px' }, h('div', { class: 'row between' }, h('h3', {}, title), h('span', { class: `tag ${ok == null ? '' : ok ? 'good' : 'bad'}` }, ok == null ? 'Not asked' : ok ? 'Passed' : 'Failed')), h('p', {}, text)), n = v.mine.trades, m = x => money(x, 2);
  const word = !v.enough ? ['', `No verdict yet. ${v.least - n} more ${v.least - n === 1 ? 'trade is' : 'trades are'} needed.`] : v.fails ? ['bad', 'Rejected on these days.'] : v.sure && (v.p == null || v.p <= 0.05) ? ['good', 'It stands on these days, and by more than luck usually gives.'] : ['', 'Not rejected, and not shown either. What it made is still inside what luck gives.'];
  fill(host, h('p', { class: 'muted' }, 'The idea: after a breakout the price keeps going, on the days that the filters let through. Three things would make it wrong. They were fixed before the results, so that a good number cannot move them.'), h('div', { class: `note ${word[0]}` }, h('b', {}, word[1])),
    line(v.enough, `At least ${v.least} trades`, `${n} of ${v.all.trades} breakouts passed the filters. ${v.enough ? 'That is enough to look at.' : 'With so few, a handful of days decides everything.'}`),
    line(n ? v.pays : null, 'Money left after costs', n ? `The average trade made ${m(v.mine.avg)} after ${m(c.costPerTrade)} of costs.${v.mine.ci ? ` Its 95% range is ${m(v.mine.ci[0])} to ${m(v.mine.ci[1])}${v.sure ? '.' : v.mine.ci[1] < 0 ? ', all of it below zero.' : ', which includes zero.'}` : ''}` : 'There was no trade.'),
    line(n ? v.helps : null, 'Better than no filter at all', v.helps == null ? ['These settings use no filter, so there is nothing to compare. ', h('button', { class: 'link', type: 'button', onclick: () => tools.preset() }, 'Put the filters of the live engine on trial')] : n ? `Every breakout without a filter made ${m(v.all.avg)} on average, and the ones that passed made ${m(v.mine.avg)}.${v.p != null ? ` Picking ${n} of the ${v.all.trades} blindly did at least as well in ${of100(v.p)} tries.${v.helps && v.p > 0.05 ? ' So the filters may only have been lucky.' : ''}` : ''}` : 'There was no trade.'),
    S.cfg.fill === 'level' && h('p', { class: 'muted small' }, 'This tab enters at the close of the bar that broke out, a price you could have had, so its numbers differ from the other tabs.'),
    h('p', { class: 'muted small' }, S.gexText ? 'Gamma comes from your file, one session late, so no day knows its own close.' : 'Without a gamma file the GEX limit works on an estimate from the size of the opening range. A verdict about real gamma needs your own file.'));
}

/** Calm, middle and wild days for the spread of 3:30. */
export function calm(groups, below) {
  if (!groups) return null; const share = x => `${x < 0 ? '−' : ''}${pct(Math.abs(x), 2)}`, [a, , z] = groups, sure = g => g.spread.ci[0] > 0 || g.spread.ci[1] < 0, firm = groups.filter(sure);
  return [h('h3', {}, 'Does it pay to wait for calm days?'), h('p', {}, `The sessions in three equal groups by the volatility index at 3:30. ${a.rate > z.rate ? `On calm days ${pct(a.rate, 0)} closed above the strike, on wild days ${pct(z.rate, 0)}. The credit is smaller on calm days too, so look at what is left over.` : `Calm days did not close above the strike more often than wild ones: ${pct(a.rate, 0)} against ${pct(z.rate, 0)}.`}`),
    tools.grid(['Days', { t: 'Index', r: 1 }, { t: 'Sessions', r: 1 }, { t: `Closed above, strike ${below}`, r: 1 }, { t: 'Average credit', r: 1 }, { t: 'Left over', r: 1 }, { t: '95% range', r: 1 }], groups.map(g => [g.name, `${g.from.toFixed(0)} to ${g.to.toFixed(0)}`, g.n, pct(g.rate), pct(g.spread.credit, 2), share(g.spread.net), `${share(g.spread.ci[0])} to ${share(g.spread.ci[1])}`])),
    h('p', { class: 'muted' }, firm.length === 3 ? 'Every range leaves out zero, so the kind of day changes the size of what is left and not whether something is.' : firm.length ? `The range leaves out zero for ${join(firm.map(g => g.name.toLowerCase()))} days. With three groups on the table, one does this by luck up to once in seven times.` : 'Every range includes zero, so a filter on volatility would rest on luck here.')];
}
