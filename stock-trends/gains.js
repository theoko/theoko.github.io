// What the trades of an account came to: which purchase each sale belongs to, what was gained, and what the tax rules of the US make of it. No DOM here.
// The oldest shares are sold first, as the IRS counts when nobody names others. The rules for a loss with a purchase within 30 days follow § 1.1091-1 of the tax regulations.
const DAY = 864e5, at = d => Date.parse(d + 'T00:00Z'), iso = t => new Date(t).toISOString().slice(0, 10), sum = l => l.reduce((s, x) => s + x, 0), TINY = 1e-6;
export const shift = (d, n) => iso(at(d) + n * DAY), days = (a, b) => Math.round((at(b) - at(a)) / DAY);
/** The first day on which a sale counts as long-term. The count begins on the day after the purchase, and it takes more than a year. */
export function longFrom(d) { const x = new Date(at(d) + DAY); return iso(Date.UTC(x.getUTCFullYear() + 1, x.getUTCMonth(), x.getUTCDate())); }
/** Options on a broad index, such as SPX. Of what they bring, 60% counts as long-term and 40% as short-term, however short they were held. */
const INDEX = new Set('SPX SPXW XSP NDX NDXP XND RUT RUTW MRUT VIX VIXW DJX OEX XEO'.split(' ')); export const onIndex = x => Boolean(x.o) && INDEX.has(x.t);
export const optionName = o => `${o.K} ${o.put ? 'put' : 'call'}, ${new Date(o.exp + 'T12:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}`;
const keyOf = r => `${r.cur}|${r.t}${r.o ? `|${r.o.exp}${r.o.put ? 'P' : 'C'}${r.o.K}` : ''}`, held = l => sum(l.map(x => x.q));

/** An option that ends in shares belongs to the trade in the shares at its strike, within a few days. The premium then goes into the price of the shares. */
function paired(rows) {
  const list = rows.map((r, i) => ({ ...r, i })), room = new Map();
  for (const a of list) {
    if (a.kind !== 'assign' && a.kind !== 'exercise') continue; const want = (a.kind === 'assign') === a.o?.put ? 'buy' : 'sell'; let need = a.q * 100;
    const fits = list.filter(r => a.o && r.kind === want && !r.o && r.t === a.t && r.cur === a.cur && Math.abs(r.p - a.o.K) < 0.011 && Math.abs(days(a.d, r.d)) <= 5 && (room.get(r) ?? r.q) > TINY).sort((x, y) => Math.abs(days(a.d, x.d)) - Math.abs(days(a.d, y.d)) || (y.via ? 1 : 0) - (x.via ? 1 : 0)); a.into = [];
    for (const r of fits) { const n = Math.min(need, room.get(r) ?? r.q); if (n <= TINY) break; room.set(r, (room.get(r) ?? r.q) - n); a.into.push([r, n / (a.q * 100)]); need -= n; if (r.d < a.d) a.d = r.d; }
  }
  const rank = r => (r.into?.length ? 0 : r.kind === 'split' ? 1 : 2); return list.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : rank(a) - rank(b) || a.i - b.i));
}

/**
 * Every sale with the purchase it belongs to, and what is still there: { sales, open, waits, missing, assumed }.
 * A sale is { t, name, o, cur, from, to, q, got, cost, gain, days, long, how, short, add, wash }: `cost` is what was paid, `add` what a loss that did not count put on top of it, and `wash` how much of this loss does not count.
 * `gain` is null when the purchase is not in the files. `waits` are the losses of the last 30 days that a new purchase would still touch.
 */
export function settle(rows, { today }) {
  const lots = new Map(), sales = [], waits = [], carry = new Map(); let assumed = 0; const of = k => { if (!lots.has(k)) lots.set(k, []); return lots.get(k); }, tidy = k => lots.set(k, of(k).filter(x => Math.abs(x.q) > TINY));
  const put = (r, d, x) => { const s = { t: r.t, name: r.name || '', cur: r.cur, to: d, add: 0, wash: 0, short: false, ...(r.o && { o: r.o }), ...(r.again && { again: true }), ...x }; s.gain = s.got == null || s.cost == null ? null : s.got - s.cost; s.days = s.from ? days(s.from, d) : null; s.long = Boolean(s.from) && !s.short && d >= longFrom(s.held || s.from); sales.push(s); return s; };
  /** Takes n out of the lots of one side, the oldest first, and calls back with each part of a lot. */
  const take = (k, side, n, each) => { for (const l of of(k)) { if (n <= TINY) break; if (Math.sign(l.q) !== side) continue; const part = Math.min(n, Math.abs(l.q)), f = part / Math.abs(l.q); each(part, { ...l, m: l.m == null ? null : l.m * f, add: l.add * f }); l.q -= side * part; if (l.m != null) l.m *= 1 - f; l.add *= 1 - f; n -= part; } tidy(k); return n; };
  /** The loss of `n` shares moves into this lot: it costs that much more, and it counts as held for as long as the shares that were sold. */
  const moves = (k, l, n, w) => { const list = of(k), i = list.indexOf(l), rest = l.q - n; if (rest > TINY) { const f = n / l.q; list.splice(i + 1, 0, { ...l, q: rest, m: l.m * (1 - f), add: l.add * (1 - f) }); l.q = n; l.m *= f; l.add *= f; } l.add += w.each * n; l.used = true; l.held = shift(l.held || l.d, -w.held); w.sale.wash += w.each * n; w.need -= n; };
  const washed = (k, made, d) => {
    for (const s of made) { if (!(s.gain - s.add < -0.005) || onIndex(s)) continue; const w = { k, d, need: s.q, each: (s.cost + s.add - s.got) / s.q, held: days(s.held || s.from, d), sale: s };
      while (w.need > TINY) { const l = of(k).find(x => x.q > 0 && x.m != null && !x.used && !x.given && x.d >= shift(d, -30)); if (!l) break; moves(k, l, Math.min(w.need, l.q), w); } if (w.need > TINY) waits.push(w); }
  };
  const bought = (r, k, n, m) => { const l = { d: r.d, q: n, m, add: 0, name: r.name, again: r.again }; of(k).push(l); if (m == null || onIndex(r)) return; let cur = l; for (const w of waits) { if (w.k !== k || w.need <= TINY || r.d > shift(w.d, 30)) continue; const list = of(k), i = list.indexOf(cur), n = Math.min(w.need, cur.q), more = cur.q - n > TINY; moves(k, cur, n, w); if (!more) break; cur = list[i + 1]; } };
  const buy = r => { const k = keyOf(r), m = r.m - (carry.get(r) || 0); let n = r.q; if (r.side !== 'open') n = take(k, -1, n, (q, l) => put(r, r.d, { from: l.d, q, got: l.m, cost: m * q / r.q, short: true, how: 'bought back' })); if (n <= TINY) return; if (r.side === 'close') put(r, r.d, { q: n, got: r.basis ? r.basis * n / r.q : null, cost: m * n / r.q, short: true, how: 'bought back' }); else bought(r, k, n, m * n / r.q); };
  const sell = (r, last) => {
    const k = keyOf(r), m = r.m + (carry.get(r) || 0), made = []; if (!last && r.side !== 'open' && !(r.o && !r.side) && held(of(k).filter(l => l.q > 0)) < r.q - TINY) return false;
    let n = r.q; if (r.side !== 'open') n = take(k, 1, n, (q, l) => made.push(put(r, r.d, { from: l.d, held: l.held, q, got: m * q / r.q, cost: l.m, add: l.add, how: 'sold' }))); washed(k, made.filter(s => s.gain != null), r.d); if (n <= TINY) return true;
    if (r.side === 'open' || (r.o && r.side !== 'close')) of(k).push({ d: r.d, q: -n, m: m * n / r.q, add: 0, name: r.name }); else put(r, r.d, { q: n, got: m * n / r.q, cost: r.basis ? r.basis * n / r.q : null, how: 'sold' }); return true;
  };
  const ends = (r, d = r.d) => { const k = keyOf(r), into = r.into || [], how = r.kind === 'expire' ? 'expired' : r.kind === 'assign' ? 'assigned' : 'exercised', cash = r.m == null ? 0 : Math.abs(r.m), lost = r.kind !== 'expire' && r.m == null; let premium = 0;
    for (const side of [-1, 1]) take(k, side, r.q, (q, l) => { if (into.length) premium += (side < 0 ? 1 : -1) * (l.m || 0); else put(r, d, { from: l.d, q, how, short: side < 0, got: side < 0 ? l.m : lost ? null : cash * q / r.q, cost: side > 0 ? l.m : lost ? null : cash * q / r.q }); }); for (const [row, part] of into) carry.set(row, (carry.get(row) || 0) + premium * part); };
  const splits = l => { for (const t of new Set(l.map(keyOf))) { const own = l.filter(r => keyOf(r) === t), have = held(of(t)), more = sum(own.map(r => r.q)), f = have ? (have + more) / have : 0; if (f > 0) { for (const x of of(t)) x.q *= f; for (const w of waits) if (w.k === t) { w.need *= f; w.each /= f; } } else if (!have && more > 0) of(t).push({ d: own[0].d, q: more, m: null, add: 0, name: own[0].name, given: true }); } };
  const list = paired(rows); for (let i = 0; i < list.length;) {
    const d = list[i].d, today = []; while (i < list.length && list[i].d === d) today.push(list[i++]); splits(today.filter(r => r.kind === 'split')); let late = [];
    for (const r of today) { if (r.kind === 'buy') buy(r); else if (r.kind === 'sell') { if (!sell(r)) late.push(r); } else if (['expire', 'assign', 'exercise'].includes(r.kind)) { if (r.o) ends(r); } else if (r.kind === 'in') of(keyOf(r)).push({ d, q: r.q, m: null, add: 0, name: r.name, given: true }); else if (r.kind === 'out') take(keyOf(r), 1, r.q, () => {}); if (r.kind === 'buy') late = late.filter(x => !sell(x)); }
    // Some files do not say what came first within a day. A sale waits for the purchases of the same day before it counts as one without a purchase.
    for (const r of late) sell(r, true);
  }
  const open = []; for (const [k, l] of lots) for (const x of l) { const [cur, t, o] = k.split('|'), m = o && /^(.{10})([PC])(.+)$/.exec(o), opt = m ? { exp: m[1], put: m[2] === 'P', K: +m[3] } : null; if (opt && opt.exp < today) { const f = x.q < 0; assumed += Math.abs(x.q); put({ t, o: opt, cur, name: x.name }, opt.exp, { from: x.d, q: Math.abs(x.q), how: 'expired', short: f, got: f ? x.m : 0, cost: f ? 0 : x.m }); } else open.push({ t, cur, name: x.name || '', d: x.d, held: x.held || x.d, q: x.q, cost: x.m, add: x.add, ...(opt && { o: opt }), ...(x.again && { again: true }) }); }
  return { sales: sales.sort((a, b) => (a.to < b.to ? -1 : a.to > b.to ? 1 : 0)), open, waits: waits.filter(w => w.need > TINY && today <= shift(w.d, 30)).map(w => ({ t: w.sale.t, ...(w.sale.o && { o: w.sale.o }), cur: w.sale.cur, d: w.d, until: shift(w.d, 30), q: w.need, loss: w.need * w.each })), assumed };
}

/** What a sale adds to the year for the tax return: the gain with the loss of before on top of the cost, and without the part that does not count. */
export const taxed = s => (s.gain == null ? null : s.gain - s.add + s.wash), splitTerm = s => { const x = taxed(s); return onIndex(s) ? [0.4 * x, 0.6 * x] : s.long ? [0, x] : s.short || s.from ? [x, 0] : [0, 0]; };
/** One line for each year, the newest first. `dark` is what was gained on shares whose day of purchase is not in the files, so nobody knows which term it is. */
export function yearly(sales, rows, cur) {
  const out = new Map(), of = d => { const y = d.slice(0, 4); if (!out.has(y)) out.set(y, { y, n: 0, gain: 0, short: 0, long: 0, wash: 0, dark: 0, div: 0, int: 0, fee: 0, tax: 0, missing: 0 }); return out.get(y); };
  for (const s of sales) { if (s.cur !== cur) continue; const x = of(s.to); if (s.gain == null) { x.missing++; continue; } const [a, b] = splitTerm(s); x.n++; x.gain += s.gain; x.short += a; x.long += b; x.wash += s.wash; x.dark += taxed(s) - a - b; }
  for (const r of rows) { if (r.cur !== cur) continue; if (r.fee) of(r.d).fee += r.fee; if (['div', 'int', 'tax'].includes(r.kind)) of(r.d)[r.kind] += r.m; else if (r.kind === 'fee') of(r.d).fee -= r.m; } return [...out.values()].sort((a, b) => b.y - a.y);
}
/** One line for each share, with its options: what it brought and what is left of it. `price` gives what one share costs now, or null. */
export function byShare(sales, open, rows, cur, price = () => null) {
  const out = new Map(), of = x => { if (!out.has(x.t)) out.set(x.t, { t: x.t, name: '', n: 0, gain: 0, options: 0, div: 0, q: 0, cost: 0, now: null, missing: 0 }); const r = out.get(x.t); if (x.name && !x.o) r.name = x.name; return r; };
  for (const s of sales) if (s.cur === cur) { const x = of(s); if (s.gain == null) x.missing++; else { x.n++; x.gain += s.gain; if (s.o) x.options += s.gain; } } for (const r of rows) if (r.cur === cur && r.t && (r.kind === 'div' || r.kind === 'tax')) of(r).div += r.m;
  for (const l of open) if (l.cur === cur && !l.o) { const x = of(l); x.q += l.q; x.cost = l.cost == null || x.cost == null ? null : x.cost + Math.sign(l.q) * l.cost; } for (const x of out.values()) { const p = x.q ? price(x.t) : null; if (p != null && x.cost != null) x.now = x.q * p - x.cost; } return [...out.values()].map(x => ({ ...x, all: x.gain + x.div + (x.now || 0) }));
}
const middle = l => { const s = [...l].sort((a, b) => a - b), k = s.length >> 1; return s.length ? (s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2) : null; }, mean = l => (l.length ? sum(l) / l.length : null);
/** How somebody trades. The parts of one sale count together, and only sales whose purchase is known count at all. */
export function habits(sales, cur) {
  const by = new Map(); for (const s of sales) { if (s.cur !== cur || s.gain == null) continue; const k = [s.t, s.o ? optionName(s.o) : '', s.to, s.how].join('|'), x = by.get(k); if (!x) by.set(k, { ...s, wait: s.days == null ? null : s.days * s.q }); else { x.gain += s.gain; x.cost += s.cost; x.got += s.got; x.q += s.q; x.wait = x.wait == null || s.days == null ? null : x.wait + s.days * s.q; } }
  const all = [...by.values()].map(x => ({ ...x, days: x.wait == null ? null : x.wait / x.q })), won = all.filter(x => x.gain > 0.005), lost = all.filter(x => x.gain < -0.005), wait = l => middle(l.map(x => x.days).filter(x => x != null)), order = [...all].sort((a, b) => b.gain - a.gain);
  const shares = l => l.filter(x => !x.o && !x.short); return { n: all.length, won: won.length, lost: lost.length, win: mean(won.map(x => x.gain)), loss: mean(lost.map(x => x.gain)), winDays: wait(shares(won)), lossDays: wait(shares(lost)), winShares: shares(won).length, lossShares: shares(lost).length, best: order[0]?.gain > 0 ? order[0] : null, worst: order.at(-1)?.gain < 0 ? order.at(-1) : null, sameDay: all.filter(x => x.days === 0).length };
}
/** What selling options brought, and how they ended. */
export function written(sales, cur) { const l = sales.filter(s => s.cur === cur && s.o && s.short && s.gain != null), by = how => sum(l.filter(s => s.how === how).map(s => s.q)); return { n: sum(l.map(s => s.q)), gain: sum(l.map(s => s.gain)), expired: by('expired'), back: by('bought back') }; }

/** The last known value of a series [[day, value], …] on or before a day. */
export function valueOn(series, d) { let a = 0, b = series.length - 1; if (b < 0 || series[0][0] > d) return null; while (a < b) { const m = (a + b + 1) >> 1; if (series[m][0] <= d) a = m; else b = m - 1; } return series[a][1]; }
/**
 * The same money in the S&P 500 for the same days: for each purchase of shares, from the day it was made until the day it was sold or until now.
 * { mine, index, n, of, paid }: what the purchases brought, what the index would have, and how many of them could be compared. Dividends are in neither.
 */
export function against(sales, open, series, cur, price, today) {
  const l = [...sales.filter(s => s.cur === cur && !s.o && !s.short && s.how === 'sold').map(s => ({ from: s.from, to: s.to, cost: s.cost, gain: s.gain })), ...open.filter(x => x.cur === cur && !x.o && x.q > 0).map(x => { const p = price(x.t); return { from: x.d, to: today, cost: x.cost, gain: p == null || x.cost == null ? null : x.q * p - x.cost }; })];
  const known = l.flatMap(x => { const a = x.from && x.gain != null ? valueOn(series, x.from) : null, b = a ? valueOn(series, x.to) : null; return b ? [{ ...x, index: x.cost * (b / a - 1) }] : []; }); return { mine: sum(known.map(x => x.gain)), index: sum(known.map(x => x.index)), paid: sum(known.map(x => x.cost)), n: known.length, of: l.length };
}

/** What is open at a loss and at a gain, share by share: { t, q, gain, short, long, fresh }. `fresh` is how many shares were bought in the last 30 days: next to a sale at a loss they keep that much of it from counting. */
export function standing(open, cur, price, today) {
  const by = new Map(); for (const x of open) { if (x.cur !== cur || x.o || x.q <= 0) continue; const p = price(x.t); if (p == null || x.cost == null) continue; const g = x.q * p - x.cost - x.add, r = by.get(x.t) || { t: x.t, name: x.name, q: 0, gain: 0, short: 0, long: 0, loss: 0, added: 0, fresh: 0, soon: [] }, long = today >= longFrom(x.held); r.q += x.q; r.gain += g; r[long ? 'long' : 'short'] += g; r.added += x.add; if (g < 0) r.loss += g; if (x.d >= shift(today, -30)) r.fresh += x.q; if (!long && g > 0 && days(today, longFrom(x.held)) <= 60) r.soon.push({ q: x.q, day: longFrom(x.held), gain: g }); by.set(x.t, r); } return [...by.values()];
}

const us = d => `${d.slice(5, 7)}/${d.slice(8)}/${d.slice(0, 4)}`, cents = x => (x == null ? '' : (Math.round(x * 100) / 100).toFixed(2));
/** The sales of a year in the columns of Form 8949, to hold against the 1099-B of the broker. */
export function form8949(sales, cur, year) {
  return [['Part', '(a) Description', '(b) Date acquired', '(c) Date sold', '(d) Proceeds', '(e) Cost', '(f) Code', '(g) Adjustment', '(h) Gain or loss'], ...sales.filter(s => s.cur === cur && s.to.startsWith(year) && !onIndex(s)).map(s => [s.long ? 'II, long-term' : s.short || s.from ? 'I, short-term' : '', `${+s.q.toFixed(4)} ${s.t}${s.o ? ' ' + optionName(s.o).replace(',', '') : ''}`, s.short ? us(s.to) : s.from ? us(s.from) : '', s.short ? us(s.from || s.to) : us(s.to), cents(s.got), s.cost == null ? '' : cents(s.cost + s.add), s.wash > 0.005 ? 'W' : '', s.wash > 0.005 ? cents(s.wash) : '', cents(taxed(s))])];
}

/**
 * What the shares of a sale did since: { t, to, got, move, more }. `then(t, day)` is a closing price of the week of the sale, counted in the shares of today, `price(t)` the one of now.
 * The price of the sale itself counts, unless it is far from the one of its week: then the share was split since, and the week counts.
 */
export function after(sales, then, price) {
  const by = new Map(); for (const s of sales) { if (!(s.got > 0) || !(s.q > 0)) continue; const k = `${s.t}|${s.to}`, x = by.get(k); if (x) { x.got += s.got; x.q += s.q; } else by.set(k, { t: s.t, to: s.to, got: s.got, q: s.q }); }
  return [...by.values()].flatMap(x => { const week = then(x.t, x.to), now = price(x.t), own = x.got / x.q; if (!week || !now) return []; const base = own / week > 0.7 && own / week < 1.4 ? own : week, move = now / base - 1; return [{ t: x.t, to: x.to, got: x.got, move, more: x.got * move }]; });
}
