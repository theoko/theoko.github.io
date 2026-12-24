// The panel "Do your shares move together?" for the shares of an account: first whether they are one bet or many, then the numbers. together.js does the counting, this file loads the weekly prices of each letter and writes it down.
import { h } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { dataTable } from '../assets/lib/table.js';
import { amount } from './holdings.js';
import { NEED, degree, together } from './together.js';
import { letterOf } from './year.js';

const kept = new Map(), once = p => { if (!kept.has(p)) kept.set(p, loadData(p).catch(e => { kept.delete(p); throw e; })); return kept.get(p); };
const day = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }), part = (x, d = 0) => `${(x * 100).toFixed(d).replace('-', '−')}%`, one = x => (Math.abs(x) < 0.05 ? '0' : x.toFixed(1).replace('-', '−')), names = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0]);
const MOST = 60, gone = l => l.length > 0 && h('div', { class: 'note bad' }, `The weekly prices of ${names(l)} did not load, so they are not counted here. Reload the page to try again.`);
const frame = (...l) => h('div', { class: 'stack together' }, h('h2', { class: 'h3' }, 'Do your shares move together?'), l), link = t => h('a', { class: 't', href: '#company=' + encodeURIComponent(t) }, t), metric = (k, v, small, c) => h('div', {}, h('div', { class: 'k' }, k), h('div', { class: 'v ' + (c || '') }, v), small && h('small', { class: 'muted' }, small));

/** One bet or many, in a sentence. who: how the shares are called, n: how many of them count, bets: see together(). */
export const oneOrMany = (who, n, bets) => { const k = Math.round(bets); return `${who} ${bets < 1.25 ? 'are almost a single bet' : bets < 1.75 ? 'are between one and two bets' : k > n ? 'partly cancel each other out' : k === n ? `are ${n} separate bets` : `are about ${k} separate bets`}.`; };
/** What the panel says, or null when there is nothing to compare. `worth` is what the shares that count are worth together in the currency `cur`, `of` how many shares the account has, `bare` names those whose worth is not known and `lost` those whose prices did not load. */
export function draw(a, { worth, cur = 'USD', of = a?.shares.length, bare = [], lost = [] }) {
  if (!a) return null; const list = (name, l) => l.length > 0 && h('div', { class: 'block' }, h('h3', { class: 'sect' }, name), h('ul', { class: 'lines' }, l.map(line))), top = a.shares[0], n = a.shares.length, line = p => h('li', {}, link(p.a), ' and ', link(p.b), `: ${one(p.r)}, ${degree(p.r)}`), many = a.pairs.length > 5, near = a.pairs.slice(0, many ? 3 : 1), far = many ? a.pairs.slice(-3).reverse() : a.pairs.length > 1 ? a.pairs.slice(-1) : [];
  return frame(gone(lost),
    h('div', { class: 'block' }, h('p', { class: 'answer' + (a.bets < Math.min(2, n / 2) ? ' bad' : '') }, oneOrMany(n < of ? `${n} of your ${of} shares` : `Your ${n} shares`, n, a.bets)), h('p', { class: 'muted' }, `Over the last year they swung like ${one(a.bets)} equal shares that have nothing to do with each other. The nearer to 1, the more hangs on one thing.`)),
    h('div', { class: 'metrics' }, metric('Swing in a week', `±${part(a.week, 1)}`, `±${amount(worth * a.week, cur)}`), a.beta != null && metric('When the S&P 500 moves 1%', `${one(a.beta)}%`, `It explains ${part(a.market)} of the moves`), metric('Moves them most', top.t, `${part(top.share)} of the moves with ${part(Math.abs(top.w))} of the money`, top.share > 0.5 && n > 2 ? 'bad' : '')),
    h('div', { class: 'grid2' }, list(far.length ? 'Most alike' : 'How alike', near), list('Least alike', far)),
    dataTable([
      { h: 'Share', v: x => x.t, c: x => link(x.t) }, { h: 'Part of the money', v: x => Math.abs(x.w), c: x => `${part(Math.abs(x.w))}${x.w < 0 ? ' short' : ''}`, r: true }, { h: 'Part of the moves', v: x => x.share, c: x => h('b', {}, part(x.share)), r: true }, { h: 'Its swing in a week', v: x => x.week, c: x => `±${part(x.week, 1)}`, r: true },
      { h: 'With the others', v: x => x.rest, c: x => (x.rest == null ? '—' : h('span', { class: 'nowrap', title: degree(x.rest) }, one(x.rest))), r: true }, { h: 'Swing without it', v: x => x.without, c: x => `±${part(x.without, 1)}`, r: true },
    ], a.shares, { sort: 2, limit: 15 }),
    h('p', { class: 'muted small' }, `From one closing price a week, ${day(a.from)} to ${day(a.to)}, as if you had held all year what you hold now. Cash and options are not counted.${of > MOST ? ` Of the shares, only the ${MOST} largest positions are.` : ''}`,
      a.out.length > 0 && ` Left out, because the SEC prints fewer than ${NEED} prices a year of them or none: ${names(a.out)}.`, bare.length > 0 && ` Left out for want of a price or a rate to ${cur}: ${names(bare)}.`, a.split.length > 0 && ` ${names([...new Set(a.split.map(x => x.t))])} fell to a clean fraction of the price in one week, which is taken for a share split and not for a loss: ${a.split.map(x => `${x.from} to ${x.to} by ${day(x.day)}`).join(', ')}.`, ' What moved together last year need not do so in the next. This is no advice.'),
    h('details', { class: 'panel' }, h('summary', {}, 'What these numbers mean, and how exact they are'), h('div', { class: 'stack' },
      h('p', {}, 'The number next to two shares, or under “With the others”, says how alike they moved: 1 is always together, 0 is nothing to do with each other, −1 is against each other. With one year of prices it can be off by 0.2 either way.'),
      h('p', {}, 'In about two of three weeks the shares together stay inside their swing. A bad week can be several times as large.'),
      h('p', {}, '“Part of the moves” is how much of the swing comes from a share. Under zero it made the others swing less. “Swing without it” puts cash in its place.'))));
}
/** The panel for the shares of holdings.js, or null when fewer than two of them have enough prices. A share without a page here has no prices either. */
export async function togetherBox(shares, cur) {
  const called = l => [...new Set(l.map(x => x.t || x.c))], list = shares.filter(x => x.page && x.w).slice(0, MOST).map(x => ({ t: x.t, w: x.w })); if (list.length < 2) return null; const by = new Map(await Promise.all([...new Set([...list.map(x => letterOf(x.t)), 'S'])].map(async l => [l, await once(`backtest/year/${l}.json`).catch(() => null)])));
  const a = together(list, t => by.get(letterOf(t))), lost = called(list).filter(t => !by.get(letterOf(t))); if (!a) return lost.length ? frame(gone(lost)) : null; a.out = [...a.out.filter(t => !lost.includes(t)), ...called(shares.filter(x => !x.page && x.w))];
  return draw(a, { worth: list.filter(x => a.shares.some(s => s.t === x.t)).reduce((s, x) => s + Math.abs(x.w), 0), cur, of: called(shares).length, bare: called(shares.filter(x => !x.w)), lost: by.get('S') ? lost : [...lost, 'the S&P 500'] });
}
