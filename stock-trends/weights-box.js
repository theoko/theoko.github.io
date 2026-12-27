// The panel "How much to buy and sell" on the page of an account: the owner writes the part that each share should have, weights.js counts the orders.
import { decimal, download, fill, h, toast } from '../assets/lib/dom.js';
import { toCsv } from '../assets/lib/csv.js';
import { lastClose } from './following.js';
import { amount, matcher } from './holdings.js';
import { bare, hundred, orders, wanted } from './weights.js';

const many = (n, one, more = one + 's') => `${n.toLocaleString('en-US')} ${n === 1 ? one : more}`, part = x => `${(x * 100).toFixed(1)}%`, and = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0]), shares = n => n.toLocaleString('en-US', { maximumFractionDigits: 4 }), metric = (k, v, small, c) => h('div', {}, h('div', { class: 'k' }, k), h('div', { class: 'v ' + (c || '') }, v), small && h('small', { class: 'muted' }, small));

/**
 * a: what account() gives. want: the parts that were written before, { TICKER: percent }, or nothing. keep(want): stores them.
 * all, moves, trading, rates: the listed companies, the closing prices, the trading days and the rates of the file, for a share that is not in the account yet. open: whether the panel stands open.
 */
export function weightsBox(a, { want, keep, all = [], moves = null, trading = [], rates = {}, name = String, example = false, open = false }) {
  const cur = a.main, M = v => amount(v, cur), own = new Map(); for (const x of a.shares) if (x.w > 0 && x.q > 0) { const y = own.get(x.t); if (y) { y.v += x.w; y.q += x.q; y.paid = y.paid == null || x.paid == null ? null : y.paid + x.paid; } else own.set(x.t, { t: x.t, c: x.c, page: x.page, v: x.w, q: x.q, paid: x.paid }); }
  const rows = [...own.values()].map(x => ({ ...x, p: x.v / x.q })), out = a.shares.filter(x => !(x.w > 0 && x.q > 0)); if (!rows.length) return null;
  const find = matcher(all), usd = cur === 'USD' ? 1 : rates?.USD; let had = wanted(want), before = Object.keys(had).length > 0;
  /** A share that nobody holds yet, with the last closing price known here. What is missing for it is said in words. */
  const fresh = t => { const x = find({ t, cur: 'USD' }); if (!x) return `No share with the ticker ${t} is in the list of the SEC.`; const last = lastClose(moves, x[0], trading); return !last ? `There is no price for ${x[0]} here, so it cannot be counted.` : !usd ? `Your account is in ${cur} and the file has no rate for dollars, so ${x[0]} cannot be counted.` : { t: x[0], c: x[2], page: true, v: 0, q: 0, p: last.price * usd, paid: null, day: last.day }; };
  for (const [t, w] of Object.entries(had)) if (w > 0 && !own.has(t)) { const x = fresh(t); if (typeof x === 'object') rows.push(x); }
  const now = hundred(rows.map(x => x.v)); rows.forEach((x, i) => { x.want = before && had[x.t] != null ? had[x.t] : now[i]; }); const unknown = before ? rows.filter(x => had[x.t] == null).map(x => x.t) : [];
  const money = decimal({ value: '', signed: true, money: true, id: 'wmoney', 'aria-describedby': 'wmoneyS' }), least = decimal({ value: '', min: 0, money: true, id: 'wleast' }), way = h('select', { id: 'wway' }, h('option', { value: 'both' }, 'Buy and sell until every part fits'), h('option', { value: 'new' }, 'Only with the new money')), whole = h('input', { type: 'checkbox', checked: true }), add = h('input', { type: 'text', id: 'wadd', size: 8, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'VOO' });
  const body = h('tbody'), total = h('p', { class: 'small muted', role: 'status' }), result = h('div', { class: 'stack', 'aria-live': 'polite' }); let last = null;
  const save = () => { const w = Object.fromEntries(rows.map(x => [x.t, x.want]).filter(([, v]) => v != null)); before = true; keep(wanted(w)); };
  const cells = x => {
    const field = decimal({ value: x.want, min: 0, max: 100, 'aria-label': `Part of ${x.t}, in percent` }); x.field = field; field.addEventListener('input', () => { const v = field.unread || field.value === '' ? NaN : +field.value; x.want = Number.isFinite(v) && v >= 0 && v <= 100 ? v : null; if (x.want != null) save(); count(); });
    x.todo = h('td', { class: 'todo' }); x.then = h('td', { class: 'then', 'data-h': 'Then' });
    return h('tr', {}, h('td', { class: 'who' }, x.page ? h('a', { class: 't', href: '#company=' + encodeURIComponent(x.t) }, x.t) : h('b', {}, x.t), h('small', { class: 'muted' }, name(x.c))), h('td', { class: 'now', 'data-h': 'Now' }, x.v ? part(x.v / a0) : '0%'), h('td', { class: 'want' }, h('span', { class: 'pct' }, field, '%')), x.todo, x.then);
  };
  const a0 = rows.reduce((s, x) => s + x.v, 0), list = () => { fill(body, rows.map(cells)); count(); }, set = l => { rows.forEach((x, i) => { x.want = l[i]; }); save(); list(); };
  function count() {
    const sum = rows.reduce((s, x) => s + (x.want || 0), 0), bad = rows.filter(x => x.want == null); fill(total, `Together ${+sum.toFixed(1)}%.${sum > 0 && Math.abs(sum - 100) >= 0.05 ? ' The page counts as if that were 100%.' : ''}`); last = null;
    const wrong = bad.length ? `The part of ${and(bad.map(x => x.t))} is not a number from 0 to 100.` : money.unread ? 'The new money is not a number.' : least.unread || +least.value < 0 ? 'The smallest order is not a number above zero.' : '', r = wrong ? { error: wrong } : orders(rows, { money: +money.value || 0, way: way.value, whole: whole.checked, least: +least.value || 0 });
    for (const x of rows) { const y = r.rows?.find(z => z.t === x.t); fill(x.todo, !y ? '—' : !y.n ? h('span', { class: 'muted' }, 'Nothing') : [h('b', { class: 'nowrap' }, `${y.n > 0 ? 'Buy' : 'Sell'} ${shares(Math.abs(y.n))}`), h('small', { class: 'muted' }, ` ${y.have ? '' : 'all of it, '}about ${M(Math.abs(y.money))}`)]); fill(x.then, y ? part(y.then) : '—'); }
    if (r.error) return void fill(result, h('div', { class: 'note warn' }, { parts: 'Give at least one share a part.', money: `You cannot take out more than the ${M(a0)} that these shares are worth.` }[r.error] || r.error));
    last = r; const n = r.rows.filter(y => y.n).length, nothing = way.value === 'new' && !+money.value, risk = bare(r.rows, a.options), lost = r.rows.filter(y => y.won < -0.5).map(y => y.t);
    fill(result, h('p', { class: 'answer' }, n ? `${many(n, 'order')}: ${[r.bought && `buy for ${M(r.bought)}`, r.sold && `sell for ${M(r.sold)}`].filter(Boolean).join(' and ')}.` : nothing ? 'Write how much new money there is. Without it nothing is bought this way.' : 'Nothing to do.'),
      n > 0 && h('div', { class: 'metrics' }, metric(r.left < -0.5 ? 'Still missing' : 'Stays in cash', M(Math.abs(r.left))), r.sales > 0 && metric(r.won < 0 ? 'Loss of the sales' : 'Gain of the sales', r.won == null ? '—' : `${r.won > 0 ? '+' : ''}${M(Math.abs(r.won))}`, r.won == null ? 'The file has no cost' : `at the average cost${r.known < r.sales ? `, for ${r.known} of ${r.sales}` : ''}`)),
      risk.map(x => h('div', { class: 'note bad' }, `You have sold calls on ${x.t} that count on ${shares(x.need)} shares. After the sale you would hold ${shares(x.have)}, so for the rest the loss has no limit.`)),
      lost.length > 0 && h('div', { class: 'note warn' }, `${and(lost)} would be sold for less than you paid. A US tax return does not count such a loss now when the same share is bought within 30 days before or after the sale. What you bought lately is on the page `, h('a', { href: '#portfolio=trades' }, 'Your trades'), '.'),
      n > 0 && h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => download('orders.csv', toCsv([['ticker', 'company', 'buy or sell', 'shares', `about, in ${cur}`, 'part now %', 'part wanted %', 'part afterwards %'], ...last.rows.filter(y => y.n).map(y => [y.t, name(y.c), y.n > 0 ? 'buy' : 'sell', Math.abs(y.n), +Math.abs(y.money).toFixed(2), +(y.now * 100).toFixed(1), +(y.want * 100).toFixed(1), +(y.then * 100).toFixed(1)])]), 'text/csv') }, 'Download the list'), h('span', { class: 'small muted' }, 'Nothing is ordered from here.')));
  }
  const more = e => { e.preventDefault(); const t = add.value.trim().toUpperCase().replace(/[^A-Z0-9.-]/g, '').replace('.', '-'); if (!t) return add.focus(); if (rows.some(x => x.t === t)) { add.value = ''; return rows.find(x => x.t === t).field.focus(); } const x = fresh(t); if (typeof x === 'string') return toast(x, 6000); if (rows.some(y => y.t === x.t)) { add.value = ''; return rows.find(y => y.t === x.t).field.focus(); } rows.push({ ...x, want: 0 }); add.value = ''; save(); list(); rows.at(-1).field.focus(); rows.at(-1).field.select?.(); };
  for (const f of [money, least]) f.addEventListener('input', count); for (const f of [way, whole]) f.addEventListener('change', count); list();
  const btn = (label, onclick) => h('button', { class: 'btn sm', type: 'button', onclick }, label), late = rows.filter(x => x.day).map(x => x.t);
  return h('details', { class: 'panel weights', open, id: 'weights' }, h('summary', {}, h('h2', { class: 'h3' }, 'How much to buy and sell')), h('div', { class: 'stack' },
    h('p', { class: 'muted' }, 'Write what part of the money each share should have, and the page counts the shares to buy and sell for it. It is arithmetic on your own numbers and no advice.'),
    h('div', { class: 'fields' }, h('label', { class: 'f' }, `New money, in ${cur}`, money, h('small', { class: 'muted', id: 'wmoneyS' }, 'Below zero to take some out')), h('label', { class: 'f' }, 'How', way), h('label', { class: 'f' }, 'No order under', least)),
    h('div', { class: 'row' }, h('label', { class: 'check' }, whole, 'Whole shares only'), a.cash > 0.5 && btn(`Use the ${M(a.cash)} in cash`, () => { money.value = a.cash.toFixed(2); count(); }), btn('The same for all', () => set(hundred(rows.map(() => 1)))), btn('As it is now', () => set(hundred(rows.map(x => x.v))))),
    unknown.length > 0 && h('div', { class: 'note' }, `New since you wrote your parts: ${and(unknown)}. The part is the one that ${unknown.length === 1 ? 'it has' : 'they have'} now.`),
    h('table', { class: 'wish' }, h('thead', {}, h('tr', {}, ['Share', 'Now', 'You want', 'To do', 'Then'].map(x => h('th', { scope: 'col' }, x)))), body), total,
    h('form', { class: 'row', onsubmit: more }, h('label', { class: 'small', for: 'wadd' }, 'Another share'), add, h('button', { class: 'btn sm' }, 'Add')), result,
    h('p', { class: 'muted small' }, `Counted with the prices of the page above.${late.length ? ` ${and(late)}: the last closing price known here.` : ''} The market gives you another price, and fees and taxes are not in it. Cash and options are not part of the 100%.${out.length ? ` Left out, sold short or without a price: ${and(out.map(x => x.t))}.` : ''}${example ? '' : ' The parts stay in this browser.'}`)));
}
