// The page Expected Move. The numbers are in moves.js.
import { h, fill, pct, getJson } from '../assets/lib/dom.js';
import { share as exact } from './manage.js';
import { barChart } from '../assets/lib/chart.js';
import { MARKETS, cause, volatility, wholeDays } from './data.js';
import { nyParts } from './engine.js';
import { about, isSession } from './calendar.js';
import { recall, remember } from './keep.js';
import { money } from './live.js';
import { split } from './news.js'; import { source, three } from './news-page.js';
import { SESSION, byLevel, byYear, expected, held, inside, left, moves, shape, shared, sum, touched, whole } from './moves.js';

let tools, job = 0; export const setup = t => { tools = t; };
const ofDays = (x, n) => `${Math.round(x * n).toLocaleString('en-US')} of ${n.toLocaleString('en-US')} days`, p2 = x => pct(x, 2), diff = x => `${x < 0 ? '−' : '+'}${pct(Math.abs(x), 2)}`, range = c => `${diff(c[0])} to ${diff(c[1])}`;
/** Did the price move less or more than options expected? What the seller kept decides first, because it counts how far the price went and not only how often. When its range includes zero, the share of closes inside decides, if the range around that leaves out what a bell curve gives. */
const side = s => (s.keptCi[0] > 0 ? 'less' : s.keptCi[1] < 0 ? 'more' : s.in1ci[0] > inside(1) ? 'less' : s.in1ci[1] < inside(1) ? 'more' : 'the same');
/** The first sentence. The last part of it is the title of the page. */
export function headline(s) {
  const what = { less: 'The price moved less than options expected.', more: 'The price moved more than options expected.', 'the same': `The price moved ${s.kept < 0 ? 'more' : 'less'} than options expected, which chance could explain.` }[side(s)];
  return `The price closed inside the expected move on ${ofDays(s.in1, s.n)}, ${pct(s.in1, 0)}. Options that are exactly right give ${pct(inside(1), 0)}. ${what}`;
}
/** Is it the price of the options, or the hours? The same question for whole days, weekends included. */
export function hours(s, d, part) {
  const a = side(s), b = side(d), even = SESSION * 365;
  const said = { less: 'the price moved less than options expected', more: 'the price moved more than options expected', 'the same': 'the price moved about as much as options expected' }[b];
  return `Over whole days ${said}: it closed inside on ${ofDays(d.in1, d.n)}, ${pct(d.in1, 0)}.${part ? ` The session is ${pct(even, 0)} of the day’s hours and held ${pct(part.part, 0)} of its movement.` : ''}${a === 'more' && b !== 'more' ? ' So the options were not too cheap. The session is the lively part of the day, and one number for all hours expects too little of it.' : a === 'less' && b === 'more' ? ' So the session is the quiet part of the day here.' : ''}`;
}
const HEAD = ['Seller kept', 'Closed inside', 'Real distance', 'Expected distance'].map(t => ({ t, r: 1 })), cells = x => [h('span', { class: x.kept > 0 ? 'good' : 'bad' }, diff(x.kept)), pct(x.in1, 0), p2(x.real), p2(x.wait)];
async function round(box, mkt, rows, s, vols) {
  const d = whole(await wholeDays({ market: mkt, from: rows[0].date }), vols), x = sum(d); if (!x || x.n < 20) return fill(box); const part = held(rows, d), y2 = part && sum(shared(rows, part.part));
  fill(box, h('h3', {}, 'Is it the price, or the hours?'), h('p', {}, hours(s, x, part)), tools.grid(['Time', ...HEAD, { t: 'Days', r: 1 }], [['The session, 9:30 AM to 4:00 PM', s], ['The whole day, weekends included', x], y2 && [`The session, given ${pct(part.part, 0)} of the day`, y2]].filter(Boolean).map(([n, y]) => [n, ...cells(y), y.n])), h('p', { class: 'muted small' }, 'Whole days run from midnight to midnight UTC and use the last reading before them, from the morning of a full trading day. Movement is counted as squared distance, the way volatility adds up. The last row uses a share that was known only afterwards.'));
  return part;
}
/** Today: how far options expect the price to go until 4 PM, from the index of this moment. */
async function today(box, mkt, part) {
  const now = Date.now(), get = q => getJson('https://www.deribit.com/api/v2/public/' + q, { timeout: 12000 }), [p, v] = await Promise.all([get(`get_index_price?index_name=${mkt.toLowerCase()}_usd`), get(`get_volatility_index_data?currency=${mkt}&start_timestamp=${now - 6 * 36e5}&end_timestamp=${now}&resolution=3600`)]);
  const price = p.result.index_price, vol = v.result.data.at(-1)?.[4]; if (!(price > 0) || !(vol > 0)) throw new Error('no reading'); const at = nyParts(now), open = isSession(at.date) && at.min >= 570 && at.min < 960, s = expected(vol, SESSION * (open ? left(at.min) : 1)), d = price > 10000 ? 0 : 2;
  fill(box, h('div', { class: 'answer' }, h('h2', { class: 'big' }, `${p2(s)} up or down `, h('i', {}, open ? 'until 4:00 PM in New York.' : 'in one session.')), h('p', { class: 'muted' }, `That is what options expected at ${new Date(now).toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).replace(' ', '\u00a0')} New York time. The price was ${money(price, d)}, so it is about ${money(price * s, d)} either way (${MARKETS[mkt].name}, from Deribit’s volatility index at ${vol.toFixed(1)}). ${open ? `${Math.floor((960 - at.min) / 60)} h ${(960 - at.min) % 60} min of the session were left.` : `${about(at.date)}A session lasts six and a half hours, 9:30 to 16:00 in New York.`}`)),
    h('div', { class: 'stats few' }, tools.stat('Two times in three it ends within', `${money(price * (1 - s), d)} to ${money(price * (1 + s), d)}`), tools.stat('19 times in 20 within', `${money(price * (1 - 2 * s), d)} to ${money(price * (1 + 2 * s), d)}`)));
  const more = await part; if (more && Math.abs(more.part - SESSION * 365) > 0.03) { const real = s * Math.sqrt(more.part / (SESSION * 365)); box.append(h('p', { class: 'muted' }, `The index gives every hour the same weight. On the days below, these hours held ${pct(more.part, 0)} of the movement and not ${pct(SESSION * 365, 0)}. Counted that way the expected move is `, h('b', {}, `${p2(real)}, ${money(price * real, d)} either way`), '.')); }
}
/** For Live Session: two levels one expected move above and below the open, and `say`, the sentence on where the last closed bar stands. Null without a reading, so the session shows without them. */
const morning = { BTC: new Map(), ETH: new Map() };
export async function lines(market, date, bars) {
  const keep = morning[market]; if (!keep.has(date)) try { await volatility({ market, days: [date], keep, at: 570 }); } catch { return null; }
  const vol = keep.get(date), a = bars[0]; if (!(vol > 0) || a?.min !== 570) return null; const s = expected(vol);
  return { levels: [{ v: a.o * (1 + s), name: 'Expected +' }, { v: a.o * (1 - s), name: 'Expected −' }], say: b => { const move = b.c / a.o - 1; return ['Options expected ', h('a', { href: '#moves' }, `${p2(s)} either way`), ` from the open. The last bar closed ${p2(Math.abs(move))} ${move < 0 ? 'below' : 'above'} it, ${Math.abs(move) > s ? 'outside' : 'inside'} that range.`]; } };
}
export async function draw(host, S) {
  const no = ++job, mkt = S.live; if (!S.bars) return tools.busy(host, 'Loading prices'); if (!mkt) return fill(host, h('div', { class: 'note' }, 'There is a volatility index only for the two live markets. ', tools.change()));
  const id = mkt + ':open'; tools.busy(host, 'Loading the volatility index'); let vols; try { vols = await recall(id); const had = vols.size; await volatility({ market: mkt, days: [...S.days.keys()], keep: vols, at: 570, onProgress: p => no === job && tools.busy(host, `Loading the volatility index, ${Math.round(p * 100)}%`) }); if (vols.size !== had) remember(id, vols); } catch (e) { return no === job && fill(host, tools.silent(`Deribit did not answer: ${cause(e)}.`, () => draw(host, S))); }
  if (no !== job) return; const rows = moves(S.days, vols), s = sum(rows); if (!s || s.n < 20) return fill(host, h('div', { class: 'note' }, 'Fewer than 20 of these sessions have a volatility reading. The index starts in March 2021.'));
  const said = headline(s), cut = said.lastIndexOf('. ') + 2, live = h('div', { class: 'page guess' }), day = h('div', { class: 'page' }), c = h('div', { class: 'plain' }), steps = shape(rows), sign = x => `${x > 0 ? '+' : ''}${x}`.replace('-', '−'), name = x => (x.from === -3 ? 'below −2.5' : x.to === 3 ? 'above +2.5' : `${sign(x.from)} to ${sign(x.to)}`);
  const table = (first, l, label) => tools.grid([first, ...HEAD, { t: 'Sessions', r: 1 }], l.map(x => [label(x), ...cells(x), x.n])), years = byYear(rows).filter(x => x.n >= 20), levels = byLevel(rows), news = split(rows).filter(g => g.rows.length >= 5).map(g => ({ name: g.name, ...sum(g.rows) })), target = S.cfg.targetPct, hit = rows.filter(r => r.far >= target).length / s.n, sure = s.keptCi[0] > 0 || s.keptCi[1] < 0;
  fill(host, live, tools.basis(rows.map(x => x.date), ', each with a volatility reading'), h('div', { class: 'answer' }, h('h2', { class: 'big' }, said.slice(cut)), h('p', { class: 'muted' }, said.slice(0, cut))),
    h('div', { class: 'stats' }, tools.stat('Average expected move', p2(s.sigma), 'open to close'), tools.stat('Closed inside', pct(s.in1, 0), `a bell curve: ${pct(inside(1), 0)}`), tools.stat('Inside two of them', pct(s.in2, 0), `a bell curve: ${pct(inside(2), 0)}`), tools.stat('Went outside at some point', pct(s.out, 0), `a bell curve: ${pct(touched(1), 0)}`)),
    h('h3', {}, 'Where the sessions closed'), h('p', { class: 'muted' }, 'From the open to the close, counted in expected moves. A higher middle means more quiet days than options are priced for, higher ends mean more wild ones.'), c, h('p', { class: 'key small muted' }, h('span', {}, h('i', { style: 'background:var(--slate);height:11px' }), 'These sessions'), h('span', {}, h('i', { style: 'background:var(--ref)' }), 'If options were exactly right')),
    h('h3', {}, 'Was it worth selling?'), h('p', {}, `The seller of a call and a put at the opening price, both ending at 4 PM, takes in the expected distance and pays the real one. Over these sessions ${s.kept >= 0 ? 'that left' : 'that cost'} ${p2(Math.abs(s.kept))} of the price each day on average, before costs. The 95% range is ${range(s.keptCi)}${sure ? '.' : ', so it may as well be nothing.'}`), day,
    years.length > 1 && [h('h3', {}, 'Year by year'), table('Year', years, x => x.name)], levels.length > 0 && [h('h3', {}, 'Calm and wild mornings'), h('p', { class: 'muted' }, 'Three equal groups by the volatility index before the open.'), table('Index', levels, x => `${x.name}, ${x.from.toFixed(0)} to ${x.to.toFixed(0)}`)],
    news.length > 1 && [h('h3', {}, 'Days with news'), three(), h('p', { class: 'muted' }, 'The index looks thirty days ahead, so it hardly moves for the news of one day. A real option that ends the same day costs more on such a morning, so its seller did better than this table shows.'), table('News', news, x => x.name), source()],
    target > 0 && h('div', { class: 'note' }, `The breakout rules aim for ${exact(target)}. That is ${(target / s.sigma).toFixed(1)} expected moves on an average day, and the price went that far from the open, on one side or the other, on ${ofDays(hit, s.n)}.`),
    h('p', { class: 'muted small' }, 'Expected moves come from Deribit’s volatility index, read at the last full hour before the open. It looks thirty days ahead, around the clock and over weekends. A real option for one day has its own price, with a spread and fees. The expected distance is 80% of the expected move, the average of a bell curve.'));
  barChart(c, { values: steps.map(x => x.n), aside: steps.map(x => x.bell), labels: steps.map(name), label: 'Share of the sessions by how far they closed from the open, next to what a bell curve gives', fmt: v => pct(v, 0), height: 280, read: i => `${name(steps[i])}  ${pct(steps[i].n)}, expected ${pct(steps[i].bell)}` });
  const part = round(day, mkt, rows, s, vols).catch(e => { fill(day, h('div', { class: 'note' }, `The comparison with whole days is missing. ${cause(e)}`)); });
  today(live, mkt, part).catch(() => fill(live, h('div', { class: 'note' }, 'Deribit gave no price for this moment. The past below is complete.'))); return part;
}
