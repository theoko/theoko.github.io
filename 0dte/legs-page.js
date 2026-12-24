// The page Option Spreads. The numbers are in legs.js.
import { h, fill, money, pct } from '../assets/lib/dom.js';
import { lineChart } from '../assets/lib/chart.js';
import { chain } from '../assets/lib/deribit.js';
import { FEE, KINDS, curve, first, ladder, made, offers, volAt } from './legs.js';

const P = { cur: 'BTC', kind: 'put-credit', width: 2, size: 1, expiry: null, own: { F: '', vol: '', hours: 6.5, step: 5, half: 0.05, times: 100, fee: 1 } }, books = new Map(); let tools, box, form, ends, job = 0;
const kind = () => KINDS.find(k => k.id === P.kind), say = n => n.toLocaleString('en-US', { maximumFractionDigits: 2 }), and = l => l.map(say).join(' and ');
const usd = n => (n === Infinity ? 'No limit' : money(n, n && Math.abs(n) < 100 ? 2 : 0)), chanceOf = x => (x > 0.995 ? 'over 99%' : x < 0.005 ? 'under 1%' : pct(x, 0));
/** A price on the scale of the market, with cents when the expected move is small. */
const level = (L, n) => money(n, L.F * L.sigma > 50 ? 0 : 2), far = a => (Math.abs(a) < 0.0005 ? 'at the price' : `${a < 0 ? '−' : '+'}${pct(Math.abs(a), Math.abs(a) < 0.01 ? 2 : 1)}`);
/** Hours, or days when there are many. */
export const span = ms => { const x = ms / 36e5; return x < 1 ? `${Math.max(1, Math.round(ms / 6e4))} minutes` : x < 48 ? `${+x.toFixed(x < 10 ? 1 : 0)} hours` : `${Math.round(x / 24)} days`; };
/** "sell 90,000, buy 88,000" */
export const words = legs => (legs[0].side < 0 ? [[-1, 'sell'], [1, 'buy']] : [[1, 'buy'], [-1, 'sell']]).map(([s, w]) => [w, [...new Set(legs.filter(l => l.side === s).map(l => l.K))].sort((a, b) => a - b)]).filter(x => x[1].length).map(([w, l]) => `${w} ${and(l)}`).join(', ');
/** What the shape of the result means, in a sentence. */
export function moral(p) {
  if (p.max === Infinity) return `The most it can lose is what it costs. By the options’ own prices it ends with a loss about ${Math.round((1 - p.chance) * 100)} times in 100.`;
  const n = -p.min / p.max; return n > 1.05 ? `One full loss takes away ${n < 10 ? n.toFixed(1) : Math.round(n)} full wins.` : n < 0.95 ? `One full win pays for ${1 / n < 10 ? (1 / n).toFixed(1) : Math.round(1 / n)} full losses.` : 'A full win and a full loss are about the same size.';
}
const field = (label, node) => h('label', { class: 'f' }, label, node), select = (list, value, on) => h('select', { onchange: e => on(e.target.value) }, list.map(([v, t]) => h('option', { value: v, selected: String(v) === String(value) }, t)));
const number = (o, k, more = {}) => h('input', { type: 'number', step: 'any', min: 0, value: o[k], oninput: e => { o[k] = e.target.value === '' ? '' : +e.target.value; show(); }, ...more });

async function load(again = false) {
  const cur = P.cur, my = ++job; if (cur === 'own') { ends = null; return show(); } const old = books.get(cur);
  if (!again && old && Date.now() - old.at < 6e4) return expiries(old);
  tools.busy(box, 'Reading the bids and asks on Deribit'); try { const b = await chain(cur); books.set(cur, b); if (my === job) expiries(b); } catch (e) { if (my === job) fill(box, h('div', { class: 'note bad row between' }, `Deribit did not send its prices: ${e.message}. You can still enter the numbers of an index yourself.`, h('button', { class: 'btn sm', type: 'button', onclick: () => load(true) }, 'Try again'))); }
}
function expiries(b) {
  const l = [...new Set(b.rows.map(r => r.expiry))].sort((x, y) => x - y).filter(t => t > Date.now()), at = t => new Date(t).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  if (!l.includes(P.expiry)) P.expiry = l.find(t => t - Date.now() > 36e5) ?? l[0]; fill(ends, l.map(t => h('option', { value: t, selected: t === P.expiry }, `${at(t)}, in ${span(t - Date.now())}`))); show();
}
/** The strikes with their quotes, the money of one unit and the fees, for a coin or for the numbers that the visitor typed. */
function now() {
  if (P.cur !== 'own') { const b = books.get(P.cur); return b && { L: ladder(b.rows, P.expiry, Math.max(b.at, 0)), unit: P.size, fee: FEE, at: b.at }; }
  const o = P.own; if (!(o.F > 0) || !(o.vol > 0) || !(o.hours > 0) || !(o.step > 0)) return null; const t = Date.now(), rows = made({ ...o, vol: o.vol / 100, half: o.half || 0 }, t); return { L: ladder(rows, rows[0].expiry, t), unit: P.size * (o.times || 1), fee: { flat: (o.fee || 0) / (o.times || 1) }, own: true };
}
function show() {
  const x = now(), k = kind(); if (!x) return fill(box, P.cur === 'own' ? h('div', { class: 'note' }, 'Type the price of the index and its volatility. The strikes, the prices and the chances then come from the formula.') : null); const { L, unit } = x; if (!L?.sigma) return fill(box, h('div', { class: 'note' }, 'Nobody quotes options for this day.'));
  const o = offers(L, k, P.width, { fee: x.fee }), start = first(o.rows, k), detail = h('div', { class: 'page' }), many = k.at === 'out', credit = r => r.net > 0, got = o.rows.length > 0 && o.rows.every(credit);
  const left = [o.dropped && `${o.dropped} more ${o.dropped === 1 ? 'has' : 'have'} no bid or no ask`, o.eaten && `${o.eaten} more cannot win, because the fees and the distance between bid and ask take everything`].filter(Boolean).join(', and ');
  const top = [h('div', { class: 'stats' }, tools.stat(x.own ? 'Index' : `${P.cur}, for this day`, level(L, L.F)), tools.stat('Expected move', pct(L.sigma, 2), `${level(L, L.F * L.sigma)} either way`), tools.stat('Volatility', pct(volAt(L, L.F), 0), x.own ? 'yours' : 'at the price, a year')), h('p', {}, h('b', {}, 'It wins when: '), k.wants)];
  if (!o.rows.length) return fill(box, top, h('div', { class: 'note' }, `No place for this structure right now.${left ? ` ${left[0].toUpperCase()}${left.slice(1)}.` : ''} Try more strikes between the legs, or another day.`));
  const body = h('tbody'), open = r => { for (const tr of body.children) { const on = tr.row === r, t = words(tr.row.legs); on ? tr.setAttribute('aria-current', 'true') : tr.removeAttribute('aria-current'); fill(tr.firstChild, on ? h('b', {}, t) : t); } one(detail, x, r); };
  for (const r of o.rows) { const tr = h('tr', { class: 'click', tabindex: 0, onclick: () => { open(r); detail.scrollIntoView({ block: 'nearest' }); }, onkeydown: e => e.key === 'Enter' && open(r) }, h('td', {}, words(r.legs)), h('td', { class: 'r' }, chanceOf(r.chance)), h('td', { class: 'r' }, usd(Math.abs(r.net * unit))), h('td', { class: 'r good' }, usd(r.max * unit)), h('td', { class: 'r bad' }, usd(r.min * unit)), h('td', { class: 'r' }, r.away.map(far).join(', '))); tr.row = r; body.append(tr); }
  fill(box, top, h('div', { class: 'stack' }, h('p', { class: 'muted small' }, `Select a row to see it below. ${x.own ? 'Prices are the formula’s, with one volatility for every strike, shared out over the 1,638 hours that an index trades in a year. Real puts below the price usually cost more than that.' : `Sold options get the bid and bought ones pay the ask, as of ${new Date(x.at).toLocaleTimeString()}.`} The chance is that of a profit, however small. Fees are taken off.`),
    h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Strikes'), ['Chance', got ? 'You get' : 'You pay', 'Can make', 'Can lose', many ? 'From the price' : 'First strike'].map(t => h('th', { class: 'r' }, t)))), body)), left && h('p', { class: 'muted small' }, `${left[0].toUpperCase()}${left.slice(1)}.`)), detail); open(start);
}
function one(host, x, p) {
  const { L, unit } = x, line = h('div'), pts = curve(L, p), ends = p.breakevens.map(b => level(L, b)).join(' and '), steps = [-2, -1, -0.5, 0, 0.5, 1, 2], name = { '-2': 'two expected moves down', '-1': 'one expected move down', '-0.5': 'half a move down', 0: 'where it is', 0.5: 'half a move up', 1: 'one expected move up', 2: 'two expected moves up' };
  fill(host, h('h3', {}, `${words(p.legs)[0].toUpperCase()}${words(p.legs).slice(1)}`), h('div', { class: 'stats' }, tools.stat(p.net > 0 ? 'You get now' : 'You pay now', usd(Math.abs(p.net * unit)), 'before fees'), tools.stat('Can make', usd(p.max * unit), p.max === Infinity ? 'after fees' : 'at most, after fees'), tools.stat('Can lose', usd(p.min * unit), 'at most, after fees'), tools.stat('Chance of a profit', chanceOf(p.chance), 'by the options’ own prices'), tools.stat('Ends even at', ends || '—')),
    h('p', {}, moral(p), ` The distance to the middle price costs ${usd(p.gap * unit)} and the fees ${usd(p.fee * unit)}. If the options are priced right, that is also what the trade loses on average.`), tools.chart('Result at the end, by price', line),
    tools.grid(['If the price ends', { t: 'At', r: 1 }, { t: 'Result', r: 1 }], steps.map(s => { const S = L.F * (1 + s * L.sigma), v = p.at(S) * unit; return [name[s], level(L, S), h('span', { class: v > 0 ? 'good' : 'bad' }, usd(v))]; })),
    tools.grid(['Option', { t: 'Bid or ask', r: 1 }, { t: 'Middle price', r: 1 }, { t: 'Volatility', r: 1 }], p.legs.map(l => [`${l.side > 0 ? 'Buy' : 'Sell'} the ${say(l.K)} ${l.type}`, usd(l.premium), usd(l.mark), pct(volAt(L, l.K), 0)])),
    h('p', { class: 'muted small' }, 'The chance comes from the prices of all strikes of that day, so it is the market’s guess and not a promise. How often the price really went further is on the page ', h('a', { href: '#moves' }, 'Expected Move'), '. ', x.own ? 'The fee is the one you typed, for each option.' : ['Fees are those of a Deribit customer without a discount, read on ', FEE.read, ' from ', h('a', { href: FEE.url, target: '_blank', rel: 'noopener' }, 'its help pages'), ': 0.03% of the coin’s price for each option, at most 12.5% of the option’s own price, and in one order with bought and sold options only the dearer side pays. Options that last longer than a day can also pay a fee at the end. Deribit counts in coins, so the dollars here are those of this moment.'], ' This is a calculator, not advice.'));
  lineChart(line, { values: pts.map(q => q.v * unit), labels: pts.map(q => level(L, q.x)), label: `Result at the end by price. Most ${usd(p.max * unit)}, least ${usd(p.min * unit)}`, fmt: v => usd(v), height: 280 });
}
export function draw(host, t) {
  tools = t; if (box?.isConnected) return load(); box = h('div', { class: 'page', 'aria-live': 'polite' }); ends = h('select', { onchange: e => { P.expiry = +e.target.value; show(); } }); const day = field('Ends', ends), mine = h('div', { class: 'grid3' }), widths = field('From the sold to the bought option, in strikes', select([1, 2, 3, 4, 6, 10].map(n => [n, n]), P.width, v => { P.width = +v; show(); })), o = P.own;
  const sizes = field('Size', number(P, 'size', { min: 0.1 })), again = h('button', { class: 'btn', type: 'button', onclick: () => load(true) }, 'Read the prices again'), ui = () => { const own = P.cur === 'own'; day.hidden = again.hidden = own; mine.hidden = !own; widths.hidden = !!kind().single; sizes.firstChild.textContent = own ? 'Contracts' : `Size, in ${P.cur}`; };
  fill(mine, field('Price of the index', number(o, 'F', { placeholder: 'for example 6000' })), field('Volatility, % a year', number(o, 'vol', { placeholder: 'for example 15' })), field('Hours of trading left', number(o, 'hours')), field('Points between strikes', number(o, 'step')), field('Bid or ask from the middle, $', number(o, 'half')), field('$ for each point', number(o, 'times')), field('Fee for each option, $', number(o, 'fee')));
  form = h('form', { class: 'stack', onsubmit: e => e.preventDefault() }, h('div', { class: 'grid3' }, field('Market', select([['BTC', 'Bitcoin, live quotes'], ['ETH', 'Ether, live quotes'], ['own', 'An index, with my numbers']], P.cur, v => { P.cur = v; P.expiry = null; P.size = 1; sizes.lastChild.value = 1; ui(); load(); })), field('What you do', select(KINDS.map(k => [k.id, k.name]), P.kind, v => { P.kind = v; ui(); show(); })), day, widths, sizes), mine, h('div', { class: 'row' }, again)); ui(); fill(host, form, box); load();
}
