// The page Price a trade (address #legs). The numbers are in legs.js.
import { $, decimal, h, fill, money, pct, unread } from '../assets/lib/dom.js';
import { mount, niceTicks } from '../assets/lib/chart.js';
import { chain } from '../assets/lib/deribit.js';
import { cause } from './data.js';
import { FEE, KINDS, curve, first, ladder, made, offers, volAt } from './legs.js';

const P = { cur: 'BTC', kind: 'put-credit', width: 2, size: 1, expiry: null, row: '', own: { F: '', vol: '', hours: 6.5, step: 5, half: 0.05, times: 100, fee: 1 } }, books = new Map(); let tools, box, ends, odd, job = 0;
const kind = () => KINDS.find(k => k.id === P.kind), say = n => n.toLocaleString('en-US', { maximumFractionDigits: 2 }), and = l => l.map(say).join(' and ');
const usd = n => (n === Infinity ? 'No limit' : money(n, n && Math.abs(n) < 100 ? 2 : 0)), chanceOf = x => (x > 0.995 ? 'over 99%' : x < 0.005 ? 'under 1%' : pct(x, 0));
/** What somebody expects of the price who makes this trade. The list of trades stands in these groups. */
const HOPE = { 'put-credit': 'It does not fall', 'call-credit': 'It does not rise', condor: 'It stays about where it is', fly: 'It stays about where it is', 'call-debit': 'It rises', call: 'It rises', 'put-debit': 'It falls', put: 'It falls', straddle: 'It goes far, up or down', strangle: 'It goes far, up or down' }, hope = k => HOPE[k.id] || 'Something else';
/** A price on the scale of the market, with cents when the expected move is small. */
const level = (L, n) => money(n, L.F * L.sigma > 50 ? 0 : 2), far = a => (Math.abs(a) < 0.0005 ? 'at the price' : `${a < 0 ? '−' : '+'}${pct(Math.abs(a), Math.abs(a) < 0.01 ? 2 : 1)}`), tidy = t => t.replace(':00', '').replace(/ ([AP]M)/, '\u00a0$1'), when = (t, size = 'short') => tidy(new Date(t).toLocaleString('en-US', { weekday: size, month: size, day: 'numeric', hour: 'numeric', minute: '2-digit' }));
/** Hours, or days when there are many. */
export const span = ms => { const x = ms / 36e5; return x < 1 ? `${Math.max(1, Math.round(ms / 6e4))} minutes` : x < 48 ? `${+x.toFixed(x < 10 ? 1 : 0)} hours` : `${Math.round(x / 24)} days`; };
/** "sell 90,000, buy 88,000" */
export const words = legs => (legs[0].side < 0 ? [[-1, 'sell'], [1, 'buy']] : [[1, 'buy'], [-1, 'sell']]).map(([s, w]) => [w, [...new Set(legs.filter(l => l.side === s).map(l => l.K))].sort((a, b) => a - b)]).filter(x => x[1].length).map(([w, l]) => `${w} ${and(l)}`).join(', ');
/** The same in a sentence: "sell the 90,000 put and buy the 88,000 put" */
export const deal = legs => [legs[0].side, -legs[0].side].map(s => [s < 0 ? 'sell' : 'buy', legs.filter(l => l.side === s)]).filter(x => x[1].length).map(([w, l]) => `${w} ${l.map(x => `the ${say(x.K)} ${x.type}`).join(' and ')}`).join(legs.length > 2 ? ', and ' : ' and ');
/** Where the price has to end for a profit: "above 48,890", or "below 900 or above 1,100". */
export function where(p, name = say) { const c = [0, ...p.breakevens, Infinity], l = []; for (let i = 1; i < c.length; i++) { const a = c[i - 1], b = c[i]; if (p.at(b === Infinity ? a * 2 : (a + b) / 2) > 0) l.push(b === Infinity ? `above ${name(a)}` : a ? `between ${name(a)} and ${name(b)}` : `below ${name(b)}`); } return l.join(' or '); }
/** Which way the gain has no end: up, or down until the price is zero. Such a trade gets no largest gain, because no price that anybody expects gives it. */
const endless = p => { const half = Math.min(...p.legs.map(l => l.K)) / 2, down = p.at(0) - p.at(half) > half / 2; return p.max === Infinity ? (down ? 'goes' : 'rises') : down ? 'falls' : ''; };
/** The answer in two parts: the most that the trade can make and lose. */
export function headline(p, unit = 1) { const way = endless(p), lose = usd(-p.min * unit); return way ? [`You can lose ${lose},`, `and make more the further it ${way}.`] : [`You can make ${usd(p.max * unit)}`, `or lose ${lose}.`]; }
/** What the shape of the result means, in a sentence. */
export function moral(p) {
  if (p.max === Infinity) return `The most it can lose is what it costs. By the options’ own prices it ends with a loss about ${Math.round((1 - p.chance) * 100)} times in 100.`;
  const n = -p.min / p.max; return n > 1.05 ? `One full loss takes away ${n < 10 ? n.toFixed(1) : Math.round(n)} full wins.` : n < 0.95 ? `One full win pays for ${1 / n < 10 ? (1 / n).toFixed(1) : Math.round(1 / n)} full losses.` : 'A full win and a full loss are about the same size.';
}
const field = (label, node, wide) => h('label', { class: `f${wide ? ' wide' : ''}` }, label, node), option = (v, t, on) => h('option', { value: v, selected: String(v) === String(on) }, t), select = (list, value, on) => h('select', { onchange: e => on(e.target.value) }, list.map(([v, t]) => option(v, t, value))), note = text => h('div', { class: 'note' }, text);
const number = (o, k, more = {}) => decimal({ value: o[k], oninput: e => { o[k] = e.target.value === '' ? '' : +e.target.value; show(); }, ...more });

async function load(again = false) {
  const cur = P.cur, my = ++job; if (cur === 'own') return show(); const old = books.get(cur);
  if (!again && old && Date.now() - old.at < 6e4) return expiries(old);
  tools.busy(box, 'Reading the prices on Deribit, an options exchange'); try { const b = await chain(cur); books.set(cur, b); if (my === job) expiries(b); } catch (e) { if (my === job) { fill(ends, h('option', {}, 'No answer')); fill(box, tools.silent(`Deribit did not send its prices: ${cause(e)}. You can still price a trade on an index with numbers of your own.`, () => load(true))); } }
}
function expiries(b) {
  const l = [...new Set(b.rows.map(r => r.expiry))].sort((x, y) => x - y).filter(t => t > Date.now());
  if (!l.includes(P.expiry)) P.expiry = l.find(t => t - Date.now() > 36e5) ?? l[0]; fill(ends, l.map(t => option(t, `${when(t)}, in ${span(t - Date.now())}`, P.expiry))); show();
}
/** The strikes with their quotes, the money of one unit and the fees, for a coin or for the numbers that the visitor typed. */
function now() {
  if (P.cur !== 'own') { const b = books.get(P.cur); return b && { L: ladder(b.rows, P.expiry, Math.max(b.at, 0)), unit: P.size, fee: FEE, at: b.at }; }
  const o = P.own; if (!(o.F > 0) || !(o.vol > 0) || !(o.hours > 0) || !(o.step > 0)) return null; const t = Date.now(), rows = made({ ...o, vol: o.vol / 100, half: o.half || 0 }, t); return { L: ladder(rows, rows[0].expiry, t), unit: P.size * (o.times || 1), fee: { flat: (o.fee || 0) / (o.times || 1) }, own: true };
}
function show() {
  if (odd()) return fill(box, note(odd())); const x = now(), k = kind(); if (!x) return fill(box, P.cur === 'own' && note('Type the price of the index and its volatility. The strikes, the prices and the chances then come from the formula.')); if (!(P.size > 0)) return fill(box, note('Type a size above zero.')); const { L, unit } = x; if (!L?.sigma) return fill(box, note('Nobody quotes options for this day.'));
  const o = offers(L, k, P.width, { fee: x.fee }), credit = r => r.net > 0, got = o.rows.length > 0 && o.rows.every(credit), more = o.rows.length ? ' more' : '', left = [o.dropped && `${o.dropped}${more} ${o.dropped === 1 ? 'has' : 'have'} no bid or no ask`, o.eaten && `${o.eaten}${more} cannot win, because the fees and the distance between bid and ask take everything`].filter(Boolean).join(', and ');
  const basis = h('p', { class: 'muted small' }, x.own ? 'Calculated prices, not quotes. The formula takes one volatility for every strike and shares it out over the 1,638 hours that an index trades in a year. Real puts below the price usually cost more than that.' : [`Based on the bids and asks on Deribit, an options exchange, at ${tidy(new Date(x.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }))} your time. `, h('button', { class: 'link', type: 'button', onclick: () => load(true).then(() => box.querySelector('button')?.focus({ preventScroll: true })) }, 'Read them again')]);
  if (!o.rows.length) return fill(box, basis, note(`There is no such trade to show right now.${left ? ` ${left}.` : ''} Try ${[!k.single && 'another gap between the strikes', x.own ? 'other numbers' : 'another day'].filter(Boolean).join(' or ')}.`));
  const answer = h('div', { class: 'answer' }), stats = h('div', { class: 'stats' }), detail = h('div', { class: 'stack' }), body = h('tbody'), open = r => { for (const tr of body.children) tr.row === r ? tr.setAttribute('aria-current', 'true') : tr.removeAttribute('aria-current'); one(answer, stats, detail, x, r); };
  for (const r of o.rows) { const away = r.away.map(far).join(', '), pick = () => { P.row = words(r.legs); open(r); answer.scrollIntoView({ block: 'nearest' }); }, tr = h('tr', { class: 'click', tabindex: 0, onclick: pick, onkeydown: e => e.key === 'Enter' && pick() }, h('td', {}, words(r.legs).replace(/(sell|buy) /g, '$1\u00a0'), h('span', { class: 'less muted' }, /^[−+]\S+$/.test(away) ? `${away} away` : away)), h('td', { class: 'r' }, chanceOf(r.chance)), h('td', { class: 'r more' }, usd(Math.abs(r.net * unit))), h('td', { class: 'r good' }, usd(r.max * unit)), h('td', { class: 'r bad' }, usd(r.min * unit)), h('td', { class: 'r more' }, away)); tr.row = r; body.append(tr); }
  fill(box, basis, answer, stats, h('div', { class: 'beside' }, detail, h('div', { class: 'stack' }, h('h3', {}, 'The same trade at other strikes'), h('p', { class: 'muted small' }, 'Select a row to see it. You sell at the bid, the price that buyers offer, and buy at the ask, the price that sellers want. What a trade can make and lose is after fees. The chance is that of any profit, however small.'),
    h('div', { class: 'tw offers' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Strikes'), ['Chance', got ? 'You get' : 'You pay', 'Can make', 'Can lose', 'From the price'].map((t, i) => h('th', { class: `r${i === 1 || i === 4 ? ' more' : ''}` }, t)))), body)), left && h('p', { class: 'muted small' }, `${left}.`))),
    h('p', { class: 'muted small' }, 'The chance comes from the prices of all strikes of that day, so it is the market’s guess and not a promise. How often the price really went further is on the page ', h('a', { href: '#moves' }, 'Expected move'), '. ', x.own ? 'The fee is the one you typed, for each option.' : ['Fees are those of a Deribit customer without a discount, read on ', FEE.read, ' from ', h('a', { href: FEE.url, target: '_blank', rel: 'noopener' }, 'its help pages'), ': 0.03% of the coin’s price for each option, at most 12.5% of the option’s own price, and in one order with bought and sold options only the dearer side pays. Options that last longer than a day can also pay a fee at the end. Deribit counts in coins, so the dollars here are those of this moment.'], ' This is a calculator, not advice.'));
  open(o.rows.find(r => words(r.legs) === P.row) ?? first(o.rows, k));
}
const PAYS = { put: 'A put pays its buyer when the price ends below its strike, the number in its name.', call: 'A call pays its buyer when the price ends above its strike, the number in its name.', both: 'A put pays its buyer when the price ends below its strike, the number in its name, and a call when it ends above.' };
/** One trade in full: the answer in words, its four numbers, the drawing, and two tables for those who want every number. */
function one(answer, stats, host, x, p) {
  const { L, unit } = x, said = headline(p, unit), plot = h('div', { class: 'plot tall' }), types = new Set(p.legs.map(l => l.type)), cost = p.cost * unit, steps = [-2, -1, -0.5, 0, 0.5, 1, 2], name = { '-2': 'two expected moves down', '-1': 'one expected move down', '-0.5': 'half a move down', 0: 'where it is', 0.5: 'half a move up', 1: 'one expected move up', 2: 'two expected moves up' };
  $('#said').textContent = said.join(' ');
  fill(answer, h('h2', { class: 'big' }, said[0], ' ', h('i', {}, said[1])), h('p', { class: 'muted' }, `${HOPE[P.kind] ? `For a price that ${HOPE[P.kind].slice(3)}: you` : 'You'} ${deal(p.legs)}. ${PAYS[types.size > 1 ? 'both' : [...types][0]]}`),
    h('p', { class: 'muted' }, `The trade makes money if the price ends ${where(p, n => level(L, n))} ${x.own ? `after ${say(P.own.hours)} hours of trading. Now it stands at` : `on ${when(P.expiry, 'long')}. Today’s price for that day is`} ${level(L, L.F)}. ${moral(endless(p) ? { ...p, max: Infinity } : p)}`));
  fill(stats, tools.stat(p.net > 0 ? 'You get now' : 'You pay now', usd(Math.abs(p.net * unit)), 'before fees'), tools.stat('Chance of a profit', chanceOf(p.chance), 'by the options’ own prices'), tools.stat('Expected move', pct(L.sigma, 2), `${level(L, L.F * L.sigma)} up or down`), tools.stat('Volatility', pct(volAt(L, L.F), 0), 'how far it swings in a year'));
  fill(host, tools.chart('What it makes, by where the price ends', plot), h('p', { class: 'muted small' }, `The dashed line is ${x.own ? 'the price now' : 'today’s price for that day'}. In the pale part, one expected move to each side, it ends about two times in three.`),
    cost > 0.005 && h('p', {}, `The trade starts ${usd(cost)} behind: ${usd(p.gap * unit)} because you ${p.legs.some(l => l.side < 0) ? 'sell at the bid and ' : ''}buy at the ask, and ${usd(p.fee * unit)} of fees. If the options are priced right, that is what it loses on average.`),
    h('div', {}, fold('The same in numbers', tools.grid(['If the price ends', { t: 'At', r: 1 }, { t: 'Result', r: 1 }], steps.map(s => { const S = L.F * (1 + s * L.sigma), v = p.at(S) * unit; return [name[s], level(L, S), h('span', { class: v > 0 ? 'good' : 'bad' }, usd(v))]; }))),
      fold('The options one by one', tools.grid(['Option', { t: 'Bid or ask', r: 1 }, { t: 'Middle price', r: 1 }, { t: 'Volatility', r: 1 }], p.legs.map(l => [`${l.side > 0 ? 'Buy' : 'Sell'} the ${say(l.K)} ${l.type}`, usd(l.premium), usd(l.mark), pct(volAt(L, l.K), 0)])))));
  picture(plot, x, p);
}
/** A part that opens. It stays open when another trade is picked. */
const opened = new Set(), fold = (name, node) => h('details', { open: opened.has(name), ontoggle: e => (e.target.open ? opened.add(name) : opened.delete(name)) }, h('summary', {}, name), node);
/** The result for every price at the end, green where the trade makes money and red where it loses. The pointer reads it. */
function picture(host, { L, unit }, p) {
  const xs = curve(L, p).map(q => q.x), lo = xs[0], hi = xs.at(-1), v = q => p.at(q) * unit, all = xs.map(v), cuts = [lo, ...p.breakevens.filter(b => b > lo && b < hi), hi], top = Math.max(0, ...all), low = Math.min(0, ...all), pad = (top - low) * 0.06;
  mount(host, w => {
    const H = host.clientHeight, l = 62, r = w - 4, a = 24, b = H - 30, x = q => +(l + (q - lo) / (hi - lo) * (r - l)).toFixed(1), y = q => +(a + (top + pad - q) / (top - low + 2 * pad) * (b - a)).toFixed(1), here = x(L.F), upright = at => ({ x1: at, x2: at, y1: a, y2: b }), text = (at, to, t, cls) => h('text', { x: at, y: to, 'text-anchor': at === l ? 'start' : at === r ? 'end' : 'middle', class: cls }, t);
    const today = level(L, L.F), room = 3.7 * today.length + 8, bar = h('line', { ...upright(0), class: 'at', visibility: 'hidden' }), read = h('text', { y: 12 });
    const svg = h('svg', { class: 'chart', viewBox: `0 0 ${w} ${H}`, role: 'img', 'aria-label': `Result at the end by price. Most ${usd(p.max * unit)}, least ${usd(p.min * unit)}` },
      h('rect', { class: 'reach', x: Math.max(l, x(L.F * (1 - L.sigma))), width: Math.min(r, x(L.F * (1 + L.sigma))) - Math.max(l, x(L.F * (1 - L.sigma))), y: a, height: b - a }),
      niceTicks(low - pad, top + pad, 4, usd).map(t => [h('line', { class: t ? 'grid' : 'zero', x1: l, x2: r, y1: y(t), y2: y(t) }), h('text', { class: 'axis', x: l - 8, y: y(t) + 4, 'text-anchor': 'end' }, usd(t))]), h('line', { ...upright(here), class: 'now' }),
      cuts.slice(1).map((to, i) => { const from = cuts[i], line = [from, ...xs.filter(q => q > from && q < to), to].map((q, j) => `${j ? 'L' : 'M'}${x(q)} ${y(v(q))}`).join(''), cls = v((from + to) / 2) > 0 ? 'won' : 'lost'; return [h('path', { class: `area ${cls}`, d: `${line}L${x(to)} ${y(0)}L${x(from)} ${y(0)}Z` }), h('path', { class: `price ${cls}`, d: line })]; }),
      cuts.slice(1, -1).map(q => h('circle', { cx: x(q), cy: y(0), r: 5 })), here - room > l + 8 * level(L, lo).length && text(l, H - 8, level(L, lo), 'axis'), here + room < r - 8 * level(L, hi).length && text(r, H - 8, level(L, hi), 'axis'), text(here, H - 8, today), bar, read);
    const at = e => { const s = svg.getBoundingClientRect(), q = Math.min(hi, Math.max(lo, lo + ((e.clientX - s.left) / s.width * w - l) / (r - l) * (hi - lo))), side = x(q) > w / 2; for (const k of ['x1', 'x2']) bar.setAttribute(k, x(q)); bar.setAttribute('visibility', 'visible'); read.textContent = `${level(L, q)}  ${usd(v(q))}`; read.setAttribute('x', side ? r : l); read.setAttribute('text-anchor', side ? 'end' : 'start'); };
    svg.addEventListener('pointermove', at); svg.addEventListener('pointerdown', at); svg.addEventListener('pointerleave', () => { bar.setAttribute('visibility', 'hidden'); read.textContent = ''; }); return svg;
  });
}
export function draw(host, t) {
  tools = t; if (box?.isConnected) return load(); box = h('div', { class: 'page' }); ends = h('select', { onchange: e => { P.expiry = +e.target.value; show(); } }, h('option', {}, 'Loading')); const o = P.own, day = field('They end, your time', ends, true), widths = field('Gap between the strikes', select([1, 2, 3, 4, 6, 10].map(n => [n, n === 1 ? '1 step' : `${n} steps`]), P.width, v => { P.width = +v; show(); }));
  const sizes = field('Size', number(P, 'size', { min: 0.1 })), trades = h('select', { onchange: e => { P.kind = e.target.value; ui(); show(); } }, [...new Set(KINDS.map(hope))].map(g => h('optgroup', { label: g }, KINDS.filter(k => hope(k) === g).map(k => option(k.id, k.name, P.kind))))), ui = () => { const own = P.cur === 'own'; day.hidden = own; mine.hidden = !own; widths.hidden = !!kind().single; sizes.firstChild.textContent = own ? 'Contracts' : `Size, in ${P.cur}`; };
  const mine = h('div', { class: 'stack' }, h('div', { class: 'asks' }, field('Price of the index', number(o, 'F', { placeholder: 'for example 6000' })), field('Volatility, % a year', number(o, 'vol', { placeholder: 'for example 15' })), field('Hours of trading left', number(o, 'hours'))), h('p', { class: 'muted small' }, 'Volatility is how much the price swings. The VIX is this number for the S&P 500 over the next 30 days.'),
    h('details', {}, h('summary', {}, 'Strikes, bid and ask, contract and fee'), h('div', { class: 'asks' }, field('Points between strikes', number(o, 'step')), field('Bid or ask from the middle, $', number(o, 'half')), field('$ for each point', number(o, 'times')), field('Fee for each option, $', number(o, 'fee')))));
  const form = h('form', { class: 'stack', onsubmit: e => e.preventDefault() }, h('div', { class: 'asks' }, field('The trade, by what you expect', trades, true), field('Options on', select([['BTC', 'Bitcoin'], ['ETH', 'Ether'], ['own', 'An index']], P.cur, v => { P.cur = v; P.expiry = null; P.size = 1; sizes.lastChild.value = 1; ui(); return load(); })), day, widths, sizes), mine); odd = () => unread(P.cur === 'own' ? form : sizes); ui(); fill(host, form, box); return load();
}
