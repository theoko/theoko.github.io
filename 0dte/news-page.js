// Days with news next to the others: in the backtest, in the 3:30 spread and on the page Expected Move. The days are in news.js.
import { h, fill, money, pct } from '../assets/lib/dom.js';
import { KINDS, gap, split } from './news.js';
import { range } from './range.js';

const mean = l => l.reduce((s, x) => s + x, 0) / l.length, p2 = x => pct(x, 2), sign = x => `${Math.abs(x) < 5e-5 ? '' : x < 0 ? '−' : '+'}${p2(Math.abs(x))}`;
const spread = l => { const m = mean(l); return range(m, Math.sqrt(l.reduce((s, x) => s + (x - m) ** 2, 0) / (l.length - 1)), l.length); };
/** Where the days come from, for every place that uses them. */
export const source = () => h('p', { class: 'muted small' }, 'A day with two kinds counts under both. The CPI and the jobs report come at 8:30 AM, the Fed at 2:00 PM, New York time. Days from the calendars of the ', h('a', { href: KINDS.fed.url, rel: 'noopener' }, 'Federal Reserve'), ' and the ', h('a', { href: KINDS.cpi.url, rel: 'noopener' }, 'Bureau of Labor Statistics'), '. Other news is not in here, so “no such news” does not mean a quiet day.');
/** What a difference is worth, in a sentence. `d` comes from gap(), `say` writes one amount. */
export const verdict = (d, say) => (!d ? 'There are too few days to compare.' : `The difference is ${say(d.gap)}, with a 95% range of ${say(d.ci[0])} to ${say(d.ci[1])}. ${d.ci[0] > 0 || d.ci[1] < 0 ? 'That range leaves out zero on this sample.' : 'That range includes zero, so it may as well be chance.'}`);
const made = S => S.key?.startsWith('sim:') && h('div', { class: 'note' }, 'These sessions are simulated and know nothing of any news. Whatever differs here is chance, which shows how much chance can do.');
const nothing = () => h('div', { class: 'note' }, 'The days of news are known from February 2021 to the end of 2027, and none of these sessions falls on one.');

/** The tab of the backtest: how far the sessions went, and what the trades made. */
export function trades(box, S, { grid }) {
  const g = split(S.results), [any, , , , none] = g; if (!any.rows.length || !none.rows.length) return fill(box, nothing());
  const day = r => Math.abs(r.spotClose / r.spotOpen - 1), dollars = l => l.rows.filter(r => r.result === 'TRADED').map(r => r.dollars), a = dollars(any), b = dollars(none), far = gap(any.rows.map(day), none.rows.map(day)), n = any.rows.length;
  fill(box, h('h3', {}, 'Does the price move more on days with news?'), h('p', {}, `From the open to the close it moved ${p2(mean(any.rows.map(day)))} on the ${n} day${n === 1 ? '' : 's'} with news and ${p2(mean(none.rows.map(day)))} on the ${none.rows.length} others, in either direction. ${verdict(far, sign)}`),
    h('h3', {}, 'Do the rules do better or worse on them?'), h('p', {}, S.cfg.skipNews ? 'These rules skip days with news, so there is no trade on one. Take the tick off under “Run backtest” to compare.' : a.length && b.length ? `The average trade made ${money(mean(a), 2)} on days with news and ${money(mean(b), 2)} on the others. ${verdict(gap(a, b), x => money(x, 2))}` : 'One of the two sides has no trade.'),
    grid(['Day', { t: 'Sessions', r: 1 }, { t: 'Open to close', r: 1 }, { t: 'Opening range', r: 1 }, { t: 'Trades', r: 1 }, { t: 'Win rate', r: 1 }, { t: 'Average trade', r: 1 }, { t: '95% range', r: 1 }], g.map(x => { const t = dollars(x), c = t.length > 1 && spread(t); return [x.name, x.rows.length, x.rows.length ? p2(mean(x.rows.map(day))) : '—', x.rows.length ? p2(mean(x.rows.map(r => r.orbRange / r.spotOpen))) : '—', t.length, t.length ? pct(t.filter(v => v > 0).length / t.length, 0) : '—', t.length ? money(mean(t), 2) : '—', c ? `${money(c[0], 2)} to ${money(c[1], 2)}` : '—']; })),
    made(S), h('p', { class: 'muted' }, 'Before you skip a kind of day, look at the parameter sweep and the luck check. Both hold “Skip news days” next to the other settings.'), source());
}

/** The tab of the 3:30 spread. The Fed has spoken by then and its press conference began at 2:30, so its days are the ones to look at. */
export function late(box, rows, S, { grid }, cushion = 0.0025) {
  const g = split(rows), [any, , , fed, none] = g; if (!any.rows.length || !none.rows.length) return fill(box, nothing());
  const far = l => l.rows.map(r => Math.abs(r.ret)), part = l => l.rows.filter(r => r.ret > -cushion).length / l.rows.length;
  fill(box, h('h3', {}, 'Is the last half hour wilder after news?'), h('p', {}, `From 3:30 to the close the price moved ${p2(mean(far(none)))} on days without news${fed.rows.length ? ` and ${p2(mean(far(fed)))} on the ${fed.rows.length} day${fed.rows.length === 1 ? '' : 's'} of a Fed decision` : ''}, in either direction. ${verdict(gap(far(fed), far(none)), sign)}`),
    grid(['Day', { t: 'Sessions', r: 1 }, { t: `Closed above a strike ${p2(cushion)} below`, r: 1 }, { t: '3:30 to close', r: 1 }, { t: 'Worst', r: 1 }], g.map(x => (x.rows.length ? [x.name, x.rows.length, pct(part(x)), p2(mean(far(x))), sign(Math.min(...x.rows.map(r => r.ret)))] : [x.name, 0, '—', '—', '—']))),
    made(S), h('p', { class: 'muted' }, 'A real option costs more on a day that everyone expects to be wild. More movement alone does not say that the seller lost.'), source());
}
