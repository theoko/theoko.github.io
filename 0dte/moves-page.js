// The page Expected Move. The numbers are in moves.js.
import { h, fill, money, pct, getJson } from '../assets/lib/dom.js';
import { barChart } from '../assets/lib/chart.js';
import { MARKETS, volatility, wholeDays } from './data.js';
import { nyParts } from './engine.js';
import { about, isSession } from './calendar.js';
import { recall, remember } from './keep.js';
import { split } from './news.js'; import { source } from './news-page.js';
import { SESSION, byLevel, byYear, expected, held, inside, left, moves, shape, shared, sum, touched, whole } from './moves.js';

let tools, job = 0; export const setup = t => { tools = t; };
const of100 = x => `${Math.round(x * 100)} of 100`, p2 = x => pct(x, 2), diff = x => `${x < 0 ? '−' : '+'}${pct(Math.abs(x), 2)}`, range = c => `${diff(c[0])} to ${diff(c[1])}`;
/** The first sentence. It says more only when the range around the share leaves out what a bell curve gives. */
export function headline(s) {
  const bell = inside(1), [a, b] = s.in1ci, what = a > bell ? 'The price moved less than options expected.' : b < bell ? 'The price moved more than options expected.' : 'That is about what options expected.';
  return `The price closed inside the expected move on ${of100(s.in1)} days. Options that are exactly right give ${of100(bell)}. ${what}`;
}
/** Is it the price of the options, or the hours? The same question for whole days, weekends included. */
export function hours(s, d, part) {
  const side = x => (x.in1ci[0] > inside(1) ? 'less' : x.in1ci[1] < inside(1) ? 'more' : 'the same'), a = side(s), b = side(d), even = SESSION * 365;
  const said = { less: 'the price moved less than options expected', more: 'the price moved more than options expected', 'the same': 'the price moved about as much as options expected' }[b];
  return `Over whole days ${said}: it closed inside on ${of100(d.in1)}.${part ? ` The session is ${pct(even, 0)} of the day’s hours and held ${pct(part.part, 0)} of its movement.` : ''}${a === 'more' && b !== 'more' ? ' So the options were not too cheap. The session is the lively part of the day, and one number for all hours expects too little of it.' : a === 'less' && b === 'more' ? ' So the session is the quiet part of the day here.' : ''}`;
}
async function round(box, mkt, rows, s, vols) {
  const d = whole(await wholeDays({ market: mkt, from: rows[0].date }), vols), x = sum(d); if (!x || x.n < 20) return fill(box); const part = held(rows, d), y2 = part && sum(shared(rows, part.part));
  fill(box, h('h3', {}, 'Is it the price, or the hours?'), h('p', {}, hours(s, x, part)), tools.grid(['Time', { t: 'Days', r: 1 }, { t: 'Expected distance', r: 1 }, { t: 'Real distance', r: 1 }, { t: 'Closed inside', r: 1 }, { t: 'Seller kept', r: 1 }], [['The session, 9:30 AM to 4:00 PM', s], ['The whole day, weekends included', x], y2 && [`The session, given ${pct(part.part, 0)} of the day`, y2]].filter(Boolean).map(([n, y]) => [n, y.n.toLocaleString('en-US'), p2(y.wait), p2(y.real), pct(y.in1, 0), h('span', { class: y.kept > 0 ? 'good' : 'bad' }, diff(y.kept))])), h('p', { class: 'muted small' }, 'Whole days run from midnight to midnight UTC and use the reading of the last weekday morning before them. Movement is counted as squared distance, the way volatility adds up. The last row uses a share that was known only afterwards.'));
  return part;
}
/** Today: how far options expect the price to go until 4 PM, from the index of this moment. */
async function today(box, mkt, part) {
  const now = Date.now(), get = q => getJson('https://www.deribit.com/api/v2/public/' + q, { timeout: 12000 }), [p, v] = await Promise.all([get(`get_index_price?index_name=${mkt.toLowerCase()}_usd`), get(`get_volatility_index_data?currency=${mkt}&start_timestamp=${now - 6 * 36e5}&end_timestamp=${now}&resolution=3600`)]);
  const price = p.result.index_price, vol = v.result.data.at(-1)?.[4]; if (!(price > 0) || !(vol > 0)) throw new Error('no reading'); const at = nyParts(now), open = isSession(at.date) && at.min >= 570 && at.min < 960, s = expected(vol, SESSION * (open ? left(at.min) : 1)), d = price > 10000 ? 0 : 2;
  fill(box, h('h3', {}, open ? 'Until 4 PM today' : 'Over one session from here'), h('div', { class: 'stats' }, tools.stat(MARKETS[mkt].name, money(price, d)), tools.stat('Expected move', p2(s), `${money(price * s, d)} either way`), tools.stat('Two times in three', `${money(price * (1 - s), d)} to ${money(price * (1 + s), d)}`), tools.stat('19 times in 20', `${money(price * (1 - 2 * s), d)} to ${money(price * (1 + 2 * s), d)}`)), h('p', { class: 'muted small' }, `From Deribit’s volatility index at ${vol.toFixed(1)}. ${open ? `${Math.floor((960 - at.min) / 60)} h ${(960 - at.min) % 60} min of the session are left.` : `${about(at.date)}A session lasts six and a half hours, 9:30 AM to 4:00 PM in New York.`}`));
  const more = await part; if (more && Math.abs(more.part - SESSION * 365) > 0.03) { const real = s * Math.sqrt(more.part / (SESSION * 365)); box.append(h('p', {}, `The index gives every hour the same weight. In the ${more.n.toLocaleString('en-US')} sessions below, these hours held ${pct(more.part, 0)} of a day’s movement and not ${pct(SESSION * 365, 0)}. Counted that way the expected move is `, h('b', {}, `${p2(real)}, ${money(price * real, d)} either way`), '.')); }
}
/** For Live Session: two levels one expected move above and below the open, and a sentence on where the last bar stands. Null without a reading, so the session shows without them. */
const morning = { BTC: new Map(), ETH: new Map() };
export async function lines(market, date, bars) {
  const keep = morning[market]; if (!keep.has(date)) try { await volatility({ market, days: [date], keep, at: 570 }); } catch { return null; }
  const vol = keep.get(date), a = bars[0], b = bars.at(-1); if (!(vol > 0) || a?.min !== 570) return null; const s = expected(vol), z = (b.c / a.o - 1) / s;
  return { levels: [{ v: a.o * (1 + s), name: 'Expected +' }, { v: a.o * (1 - s), name: 'Expected −' }], text: ['Options expected ', h('a', { href: '#moves' }, `${p2(s)} either way`), ` from the open. The last bar is ${Math.abs(z).toFixed(1)} of that ${z < 0 ? 'below' : 'above'} it${Math.abs(z) > 1 ? ', outside the expected move' : ''}.`] };
}
export async function draw(host, S) {
  const no = ++job, mkt = S.live; if (!S.bars) return tools.busy(host, 'Loading bars'); if (!mkt) return fill(host, h('div', { class: 'note' }, 'This page needs the volatility index of Bitcoin or Ether. Pick one of them in the sidebar.'));
  const id = mkt + ':open'; tools.busy(host, 'Loading the volatility index'); let vols; try { vols = await recall(id); const had = vols.size; await volatility({ market: mkt, days: [...S.days.keys()], keep: vols, at: 570, onProgress: p => no === job && tools.busy(host, `Loading the volatility index, ${Math.round(p * 100)}%`) }); if (vols.size !== had) remember(id, vols); } catch (e) { return no === job && fill(host, h('div', { class: 'note bad' }, `Deribit did not answer: ${e.message}`)); }
  if (no !== job) return; const rows = moves(S.days, vols), s = sum(rows); if (!s || s.n < 20) return fill(host, h('div', { class: 'note' }, 'Fewer than 20 of these sessions have a volatility reading. The index starts in March 2021.'));
  const live = h('div', { class: 'page' }), day = h('div', { class: 'page' }), c = h('div', { style: '--chart-up:#3498db;--chart-aside:#d98a12' }), steps = shape(rows), sign = x => `${x > 0 ? '+' : ''}${x}`.replace('-', '−'), name = x => (x.from === -3 ? 'below −2.5' : x.to === 3 ? 'above +2.5' : `${sign(x.from)} to ${sign(x.to)}`);
  const table = (first, l, label) => tools.grid([first, { t: 'Sessions', r: 1 }, { t: 'Expected distance', r: 1 }, { t: 'Real distance', r: 1 }, { t: 'Closed inside', r: 1 }, { t: 'Seller kept', r: 1 }], l.map(x => [label(x), x.n, p2(x.wait), p2(x.real), pct(x.in1, 0), h('span', { class: x.kept > 0 ? 'good' : 'bad' }, diff(x.kept))])), years = byYear(rows).filter(x => x.n >= 20), levels = byLevel(rows), news = split(rows).filter(g => g.rows.length >= 5).map(g => ({ name: g.name, ...sum(g.rows) })), target = S.cfg.targetPct, hit = rows.filter(r => r.far >= target).length / s.n, sure = s.keptCi[0] > 0 || s.keptCi[1] < 0;
  fill(host, live, h('p', { class: 'muted small' }, `${S.label}. ${s.n.toLocaleString('en-US')} sessions with a reading, ${rows[0].date} to ${rows.at(-1).date}.`), h('p', {}, h('b', {}, headline(s))),
    h('div', { class: 'stats' }, tools.stat('Average expected move', p2(s.sigma), 'open to close'), tools.stat('Closed inside', pct(s.in1, 0), `a bell curve: ${pct(inside(1), 0)}`), tools.stat('Inside two of them', pct(s.in2, 0), `a bell curve: ${pct(inside(2), 0)}`), tools.stat('Went outside at some point', pct(s.out, 0), `a steady price: ${pct(touched(1), 0)}`)),
    h('h3', {}, 'Where the sessions closed'), h('p', { class: 'muted' }, 'From the open to the close, counted in expected moves. A higher middle means more quiet days than options are priced for, higher ends mean more wild ones.'), c, h('p', { class: 'key small muted' }, h('span', {}, h('span', { class: 'dot', style: 'background:#3498db' }), 'These sessions'), h('span', {}, h('span', { class: 'dot', style: 'background:#d98a12;height:4px;border-radius:2px' }), 'If options were exactly right')),
    h('h3', {}, 'Was it worth selling?'), h('p', {}, `The seller of a call and a put at the opening price, both ending at 4 PM, takes in the expected distance and pays the real one. Over these sessions ${s.kept >= 0 ? 'that left' : 'that cost'} ${p2(Math.abs(s.kept))} of the price each day on average, before costs. The 95% range is ${range(s.keptCi)}${sure ? '.' : ', so it may as well be nothing.'}`), day,
    years.length > 1 && [h('h3', {}, 'Year by year'), table('Year', years, x => x.name)], levels.length > 0 && [h('h3', {}, 'Calm and wild mornings'), h('p', { class: 'muted' }, 'Three equal groups by the volatility index before the open.'), table('Index', levels, x => `${x.name}, ${x.from.toFixed(0)} to ${x.to.toFixed(0)}`)],
    news.length > 1 && [h('h3', {}, 'Days with news'), h('p', { class: 'muted' }, 'The index looks thirty days ahead, so it hardly moves for the news of one day. An option that ends the same day would cost more on such a morning, so a seller who lost here did not lose that much with one.'), table('News', news, x => x.name), source()],
    target > 0 && h('div', { class: 'note' }, `The breakout rules aim for ${pct(target, 1)}. That is ${(target / s.sigma).toFixed(1)} expected moves on an average day, and the price went that far from the open, on one side or the other, on ${of100(hit)} days.`),
    h('p', { class: 'muted small' }, 'Expected moves come from Deribit’s volatility index, read at the last full hour before the open. It looks thirty days ahead, around the clock and over weekends. A real option for one day has its own price, with a spread and fees. The expected distance is 80% of the expected move, the average of a bell curve.'));
  barChart(c, { values: steps.map(x => x.n), aside: steps.map(x => x.bell), labels: steps.map(name), label: 'Share of the sessions by how far they closed from the open, next to what a bell curve gives', fmt: v => pct(v, 0), height: 280, read: i => `${name(steps[i])}  ${pct(steps[i].n)}, expected ${pct(steps[i].bell)}` });
  const part = round(day, mkt, rows, s, vols).catch(e => { fill(day, h('div', { class: 'note' }, `The comparison with whole days is missing. ${e.message}`)); });
  today(live, mkt, part).catch(() => fill(live, h('div', { class: 'note' }, 'Deribit gave no price for this moment. The past below is complete.')));
}
