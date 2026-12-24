// The panel "Do they move together?" for the shares of an account. together.js does the counting, this file loads the weekly prices of each letter and writes it down.
import { h } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { dataTable } from '../assets/lib/table.js';
import { amount } from './holdings.js';
import { NEED, degree, together } from './together.js';
import { letterOf } from './year.js';

const kept = new Map(), once = p => { if (!kept.has(p)) kept.set(p, loadData(p).catch(e => { kept.delete(p); throw e; })); return kept.get(p); };
const day = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }), part = (x, d = 0) => `${(x * 100).toFixed(d).replace('-', '−')}%`, one = x => (Math.abs(x) < 0.05 ? '0' : x.toFixed(1).replace('-', '−')), names = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0]);
const link = t => h('a', { class: 't', href: '#company=' + encodeURIComponent(t) }, t), metric = (k, v, small, c) => h('div', {}, h('div', { class: 'k' }, k), h('div', { class: 'v ' + (c || '') }, v), small && h('small', { class: 'muted' }, small));

/** What the panel says, or null when there is nothing to compare. `list` holds { t, w } as together() wants them, `worth` is what they are worth together in the currency `cur`. */
export function draw(a, { worth, cur = 'USD' }) {
  if (!a) return null; const top = a.shares[0], n = a.shares.length, line = p => h('li', {}, link(p.a), ' and ', link(p.b), `: ${one(p.r)}, ${degree(p.r)}`), many = a.pairs.length > 5, near = a.pairs.slice(0, many ? 3 : 1), far = many ? a.pairs.slice(-3).reverse() : a.pairs.length > 1 ? a.pairs.slice(-1) : [];
  return h('div', { class: 'stack' }, h('h2', { class: 'h3', style: 'margin-top:12px' }, 'Do they move together?'),
    h('div', { class: 'metrics' }, metric('Swing in a week', `±${part(a.week, 1)}`, `±${amount(worth * a.week, cur)}`), metric('Move like', `${one(a.bets)} shares`, `of the ${n} here, if none had to do with another`, a.bets < Math.min(2, n / 2) ? 'bad' : ''), a.beta != null && metric('When the S&P 500 moves 1%', `${a.beta < 0 ? '−' : ''}${Math.abs(a.beta).toFixed(1)}%`, `It explains ${part(a.market)} of the moves`), metric('Moves them most', top.t, `${part(top.share)} of the moves with ${part(Math.abs(top.w))} of the money`, top.share > 0.5 && n > 2 ? 'bad' : '')),
    h('div', { class: 'grid2' }, h('div', {}, h('h3', { class: 'sect' }, 'Most alike'), h('ul', { class: 'lines' }, near.map(line))), far.length > 0 && h('div', {}, h('h3', { class: 'sect' }, 'Least alike'), h('ul', { class: 'lines' }, far.map(line)))),
    dataTable([
      { h: 'Share', v: x => x.t, c: x => link(x.t) }, { h: 'Part of the money', v: x => Math.abs(x.w), c: x => `${part(Math.abs(x.w))}${x.w < 0 ? ' short' : ''}`, r: true }, { h: 'Part of the moves', v: x => x.share, c: x => h('b', {}, part(x.share)), r: true }, { h: 'Its swing in a week', v: x => x.week, c: x => `±${part(x.week, 1)}`, r: true },
      { h: 'With the others', v: x => x.rest, c: x => (x.rest == null ? '—' : h('span', { class: 'nowrap', title: degree(x.rest) }, one(x.rest))), r: true }, { h: 'Swing without it', v: x => x.without, c: x => `±${part(x.without, 1)}`, r: true },
    ], a.shares, { sort: 2, limit: 15 }),
    h('p', { class: 'muted small' }, `From one closing price a week, ${day(a.from)} to ${day(a.to)}, with what you hold now as if you had held it all year. 1 means that two shares always moved together, 0 that they had nothing to do with each other, −1 that they moved against each other. With one year of prices each of these numbers can be off by 0.2 either way. A part of the moves under zero belongs to a share that made the others swing less. “Without it” puts cash in the place of the share. In about two of three weeks the shares together stay inside their swing, and a bad week can be several times as large. Cash and options are not counted.`,
      a.out.length > 0 && ` Left out, because the SEC prints fewer than ${NEED} prices a year of them or none: ${names(a.out)}.`, a.split.length > 0 && ` ${names([...new Set(a.split.map(x => x.t))])} fell to a clean fraction of the price in one week, which is taken for a share split and not for a loss: ${a.split.map(x => `${x.from} to ${x.to} by ${day(x.day)}`).join(', ')}.`, ' What moved together last year need not do so in the next. This is no advice.'));
}
/** The panel for the shares of holdings.js, or null when fewer than two of them have enough prices. */
export async function togetherBox(shares, cur) {
  const list = shares.filter(x => x.k && x.w).slice(0, 60).map(x => ({ t: x.t, w: x.w })); if (list.length < 2) return null; const by = new Map(await Promise.all([...new Set([...list.map(x => letterOf(x.t)), 'S'])].map(async l => [l, await once(`backtest/year/${l}.json`).catch(() => null)])));
  const a = together(list, t => by.get(letterOf(t))); return draw(a, { worth: a && list.filter(x => a.shares.some(s => s.t === x.t)).reduce((s, x) => s + Math.abs(x.w), 0), cur });
}
