// The tab of the backtest about what came before the day: the opening gap, the day before, the average of 20 days. What is known then is in prior.js.
import { h, fill, pct } from '../assets/lib/dom.js';
import { many } from './home-page.js'; import { money } from './live.js';
import { gap } from './news.js';
import { LOOK, byLuck, sides } from './prior.js';
import { range } from './range.js';

const mean = l => l.reduce((s, x) => s + x, 0) / l.length, dollars = l => l.filter(r => r.result === 'TRADED').map(r => r.dollars), cents = v => money(v, 2);
const spread = l => { const m = mean(l); return range(m, Math.sqrt(l.reduce((s, x) => s + (x - m) ** 2, 0) / (l.length - 1)), l.length).map(cents).join(' to '); };
/** The question of each kind, the head of its table and the names of its rows. */
const TEXT = {
  gap: ['Did it open higher or lower?', 'It opened', { up: 'Above the last close', down: 'Below the last close', with: 'Break on the side of the gap', against: 'Break against the gap' }],
  day: ['Did the day before rise or fall?', 'The day before', { up: 'It rose', down: 'It fell', with: 'Break the same way', against: 'Break the other way' }],
  trend: ['Was the price above its average?', `Average of ${LOOK} days`, { up: 'Above it', down: 'Below it', with: 'Break with the trend', against: 'Break against the trend' }],
  pace: ['Was the day before wild or calm?', 'The day before', { up: 'Wilder than usual', down: 'Calmer than usual' }],
}, PAIRS = [['up', 'down'], ['with', 'against']];

export function draw(box, S, { grid }) {
  const all = sides(S.results), one = S.cfg.direction, unknown = S.results.filter(r => r.prior?.trend == null).length;   // a rule that takes one side has the same trades under “with the trend” and “below the average”
  const blocks = Object.entries(TEXT).map(([k, [title, head, name]]) => { const pairs = PAIRS.filter(p => all[k][p[0]] && !(one && p[0] === 'with')); return { k, title, head, name, rows: pairs.flat(), pairs: pairs.map(([a, b]) => ({ a: name[a], b: name[b], d: gap(dollars(all[k][a]), dollars(all[k][b])) })) }; });
  const told = blocks.flatMap(b => b.pairs.filter(p => p.d)), clear = told.filter(p => p.d.ci[0] > 0 || p.d.ci[1] < 0).sort((x, y) => Math.abs(y.d.gap) - Math.abs(x.d.gap)), best = clear[0], [more, less] = best ? (best.d.gap > 0 ? [best.a, best.b] : [best.b, best.a]) : [];
  fill(box, h('h3', {}, 'Does it matter what came before?'),
    h('p', {}, !told.length ? 'There are too few trades to compare.' : best ? `${clear.length} of ${many(told.length, 'comparison')} ${clear.length === 1 ? 'is' : 'are'} larger than chance usually makes it. “${more}” made ${cents(Math.abs(best.d.gap))} a trade more than “${less}”. But with ${told.length} of them, luck alone shows at least one in up to ${Math.round(100 * byLuck(told.length))} of 100 cases.` : `Not on these days. In ${told.length === 1 ? 'the one comparison' : `all ${told.length} comparisons`} below the difference may as well be chance.`),
    S.cfg.prior && h('div', { class: 'note' }, 'Your rule already chooses its days by what came before, so the other side has no trades here. Take that choice back under “Change the rule” to compare.'),
    blocks.map(b => h('div', { class: 'stack' }, h('h3', {}, b.title), grid([b.head, ...['Average trade', '95% range', 'Trades won', 'Trades', 'Days'].map(t => ({ t, r: 1 }))], b.rows.map(w => { const l = all[b.k][w], t = dollars(l); return [b.name[w], t.length ? cents(mean(t)) : '—', t.length > 1 ? spread(t) : '—', t.length ? pct(t.filter(v => v > 0).length / t.length, 0) : '—', t.length, l.length]; })),
      b.pairs.some(p => p.d) && h('p', { class: 'muted small' }, b.pairs.filter(p => p.d).map(p => { const up = p.d.gap >= 0, [a, b, ci] = up ? [p.a, p.b, p.d.ci] : [p.b, p.a, [-p.d.ci[1], -p.d.ci[0]]]; return `“${a}” made ${cents(Math.abs(p.d.gap))} a trade more than “${b}”, with a 95% range of ${ci.map(cents).join(' to ')}.`; }).join(' ')))),
    S.key?.startsWith('sim:') && h('div', { class: 'note' }, 'These sessions are simulated, and what comes next knows nothing of what came before. Whatever differs here is chance, which shows how much chance can do.'),
    h('p', { class: 'muted' }, 'To trade only such days, choose them under “Change the rule”, in “What came before the day”. Then see under “Luck check” whether the choice holds on days that it was not made on.'),
    h('p', { class: 'muted small' }, `All of this is known at 9:30, before the rule can trade. ${S.live ? 'This market also trades at night and on weekends, so the gap is its whole way from the last 4:00 PM to 9:30 AM. ' : 'The gap is the way from the last close to the first price of the day. '}A day rose when it ended above its own first price. It was wild when it went further from its lowest to its highest price than the average of ${LOOK} days.${unknown ? ` ${many(unknown, 'day')} ${unknown === 1 ? 'has' : 'have'} fewer than ${LOOK} before ${unknown === 1 ? 'it' : 'them'} and ${unknown === 1 ? 'is' : 'are'} missing in the last two tables.` : ''}`));
}
