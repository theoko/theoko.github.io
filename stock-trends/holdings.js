// What is in an account: how large each position is, what the options oblige to, and what deserves a look. No DOM here.
import { lastClose } from './following.js'; import { NUMBER, moved, pc, usual } from './results.js';

const DROP = new Set('THE INC INCORPORATED CORP CORPORATION CO COMPANY LTD LIMITED PLC LLC LP NV SA AG SE COM COMMON STOCK STK CAP CLASS CL A B C ORD ORDINARY SHARES SHS ADR ADS SPONSORED NEW DEL DE REG REGISTERED'.split(' '));
const wordsOf = s => String(s || '').toUpperCase().replace(/[^A-Z0-9& ]+/g, ' ').split(' ').filter(w => w && !DROP.has(w)), key = s => wordsOf(s).join(' ');
/** Finds the company of a line at the SEC. `all` holds [ticker, number at the SEC, name] rows. A share of another market is matched only by its number (ISIN) and its name, since the same letters mean another company there. */
export function matcher(all) {
  const exact = new Map(all.map(x => [x[0], x])), bare = new Map(), name = new Map(); for (const x of all) { if (x[0].includes('-')) bare.set(x[0].replace('-', ''), x); const k = key(x[2]); if (k && !name.has(k)) name.set(k, x); }
  return r => {
    const x = r.t && (!r.cur || r.cur === 'USD') ? exact.get(r.t) || bare.get(r.t) : null, us = !r.id || r.id.startsWith('US');
    if (x) { if (us || !r.n) return x; const own = new Set(wordsOf(x[2])); return wordsOf(r.n).some(w => w.length > 2 && own.has(w)) ? x : null; }
    return (r.id && us) || (!r.t && !r.id) ? name.get(key(r.n)) || null : null;
  };
}

const made = new Map(), form = (cur, o) => { const k = cur + JSON.stringify(o); if (!made.has(k)) made.set(k, new Intl.NumberFormat('en-US', { style: 'currency', currency: cur, ...o })); return made.get(k); };
/** Money in the currency of the account, whole or with cents. */
export const amount = (v, cur = 'USD', d = 0) => form(cur || 'USD', { minimumFractionDigits: d, maximumFractionDigits: d }).format(v).replace('-', '−');
export const brief = (v, cur = 'USD') => form(cur || 'USD', { notation: 'compact', minimumFractionDigits: 0, maximumFractionDigits: 1 }).format(v).replace('-', '−');

const DAY = 864e5, days = (a, b) => Math.round((Date.parse(b + 'T00:00Z') - Date.parse(a + 'T00:00Z')) / DAY), sum = l => l.reduce((s, x) => s + x, 0);
/**
 * The account in one currency: that of the account when the file has its rates, otherwise the one that most positions are in.
 * What has no price or no rate stays out of every sum and is counted in `out`. A missing price is taken from the last close that the SEC has published.
 */
export function account(file, { all = [], moves = null, trading = [], today }) {
  const find = matcher(all), count = {}; for (const r of file.shares) count[r.cur || 'USD'] = (count[r.cur || 'USD'] || 0) + 1; const rated = file.base && Object.keys(file.rates || {}).length > 0, main = rated ? file.base : Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0] || file.options[0]?.cur || 'USD';
  const turn = (v, cur) => (v == null ? null : (cur || main) === main ? v : file.rates?.[cur] && rated ? v * file.rates[cur] : null);
  const shares = file.shares.map(r => { const x = find(r), old = r.v == null && x ? lastClose(moves, x[0], trading) : null, p = r.p ?? old?.price ?? null, v = r.v ?? (p == null ? null : p * r.q); return { ...r, t: x?.[0] || r.t || r.id, k: x?.[1] || 0, c: x?.[2] || r.n || '', p, v, old: old?.day || '', w: turn(v, r.cur), paid: turn(r.cost, r.cur) }; });
  const options = readOptions(file.options, shares, { find, moves, trading, today }).map(o => ({ ...o, w: turn(o.v, o.cur) })), cash = Object.entries(file.cash || {}).map(([cur, v]) => ({ cur, v, w: turn(v, cur) })), other = (file.other || []).map(r => ({ ...r, w: turn(r.v, r.cur) }));
  const parts = [...shares, ...options, ...cash, ...other], known = parts.filter(x => x.w != null), total = sum(known.map(x => x.w)), gross = sum(shares.map(x => Math.abs(x.w || 0))), costs = [...shares, ...options.map(o => ({ ...o, paid: turn(o.cost, o.cur) }))].filter(x => x.w != null && x.paid != null), paid = sum(costs.map(x => Math.abs(x.paid))), counted = cash.filter(x => x.w != null);
  for (const x of shares) x.part = x.w != null && total > 0 ? x.w / total : null; shares.sort((a, b) => Math.abs(b.w ?? 0) - Math.abs(a.w ?? 0));
  return { main, total, shares, options, cash: counted.length ? sum(counted.map(x => x.w)) : null, other: other.length, out: parts.length - known.length, gain: costs.length ? { v: sum(costs.map(x => x.w - x.paid)), part: paid ? sum(costs.map(x => x.w - x.paid)) / paid : null, n: costs.length, of: shares.length + options.length } : null,
    // As many positions of the same size would be spread this widely.
    alike: gross ? 1 / sum(shares.map(x => (Math.abs(x.w || 0) / gross) ** 2)) : null, old: shares.filter(x => x.old).map(x => x.old).sort()[0] || '' };
}

/** The options: how far the price is from the strike, how many days are left, and what a sold one can oblige to. */
function readOptions(list, shares, { find, moves, trading, today }) {
  const left = new Map(shares.map(x => [x.t, Math.max(0, x.q)])), rows = list.map(o => { const x = find({ ...o, id: '', n: '' }), t = x?.[0] || o.t, own = shares.find(s => s.t === t && s.p != null), last = own ? null : lastClose(moves, t, trading), S = own?.p ?? last?.price ?? null; return { ...o, t, k: x?.[1] || 0, S, from: own ? own.old : last?.day || '', days: days(today, o.exp), inside: S == null ? null : o.put ? S < o.K : S > o.K, away: S == null ? null : S / o.K - 1 }; }).sort((a, b) => a.days - b.days || (a.t < b.t ? -1 : 1));
  for (const o of rows) {
    if (o.q > 0 || o.days < 0) continue; const n = -o.q, size = n * o.mult, twin = rows.find(x => x !== o && x.q >= n && x.t === o.t && x.put === o.put && x.days >= o.days && x.mult === o.mult && (o.put ? x.K < o.K : x.K > o.K));
    if (o.put) { o.needs = o.K * size; o.worst = twin ? (o.K - twin.K) * size : null; }
    else { const have = left.get(o.t) || 0, by = Math.min(n, Math.floor(have / o.mult)); left.set(o.t, have - by * o.mult); o.covered = by; o.worst = twin ? (twin.K - o.K) * size : null; }
  }
  return rows;
}
const many = (n, one, more = one + 's') => `${n.toLocaleString('en-US')} ${n === 1 ? one : more}`, cents = (v, cur) => amount(v, cur, Number.isInteger(v) ? 0 : 2);
/** What one option means at its end, in one sentence. */
export function meaning(o) {
  const n = Math.abs(o.q), size = n * o.mult, K = cents(o.K, o.cur); if (o.days < 0) return 'It has ended. Download a new file to see what became of it.';
  if (o.q > 0) return `The right to ${o.put ? 'sell' : 'buy'} ${many(size, 'share')} at ${K}. It ends worthless if the price is ${o.put ? 'over' : 'under'} ${K}.`;
  if (o.put) return `If the price is under ${K} at the end, you buy ${many(size, 'share')} for ${cents(o.needs, o.cur)}.${o.worst != null ? ` The put that you hold below it limits the loss to ${cents(o.worst, o.cur)}, less what you were paid.` : ''}`;
  const free = n - o.covered; return `If the price is over ${K} at the end, you sell ${many(size, 'share')} at ${K}.${o.worst != null && free > 0 ? ` The call that you hold above it limits the loss to ${cents(o.worst, o.cur)}, less what you were paid.` : free > 0 ? ` ${free === n ? 'You hold no shares for it' : `For ${many(free, 'contract')} you hold no shares`}, so the loss has no limit.` : ' You hold them.'}`;
}

const SERIOUS = ['bankruptcy', 'a cyber attack', 'a write-down', 'a listing at risk', 'earlier accounts that no longer hold', 'a change of control'], near = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
/** What results usually do to a position, in words: “the share usually moves 5.1%, which is $1,530 here”. Empty for fewer than two past results. */
export function usually(past, x, cur) { const u = usual(past || []); return u ? { size: u.size, atMost: u.atMost, text: `${u.atMost ? 'at most ' : ''}${pc(u.size)}`, money: x.v == null ? '' : amount(Math.abs(x.v) * u.size, x.cur || cur) } : null; }
/**
 * Whether a company is expected to publish results before an option ends, and how often the share went past the strike on the last ones: { inside, day, far, of }.
 * far counts the moves larger than from the price now to the strike, down for a put and up for a call. Null without an estimate or without a price.
 */
export function before(o, next, past = [], today) {
  if (!next || o.days < 0) return null; const day = next.day < today ? today : next.day, inside = days(today, day) <= o.days, go = o.S ? o.K / o.S - 1 : null;
  return { inside, day: next.day, far: go == null || o.inside ? 0 : past.filter(x => x.move != null && (o.put ? x.move < go : x.move > go)).length, of: past.length };
}
/** What deserves a look, the most pressing first: { t, text, url, bad }. `found` holds what was filed, `next` the expected results and `past` the moves on the last ones, both by the number at the SEC. */
export function stands(a, { found = [], next = {}, past = {}, day = null, today }) {
  const l = [], put = (rank, t, text, more = {}) => l.push({ rank, t, text, ...more }), of = new Map([...a.options.filter(o => o.days >= 0), ...a.shares].filter(x => x.k).map(x => [x.k, x.t])), age = day ? days(day, today) : 0;
  if (age > 7) put(0, '', `The prices of the file are ${age} days old. Download a new one for the values of today.`, { bad: true });
  for (const o of a.options) { if (o.days < 0) continue; const what = `the ${o.put ? 'put' : 'call'} at ${cents(o.K, o.cur)} that you sold`; if (o.q < 0 && !o.put && o.covered < -o.q && o.worst == null) put(1, o.t, `You sold ${many(-o.q - o.covered, 'call')} at ${cents(o.K, o.cur)} without the shares for it. The loss has no limit.`, { bad: true }); if (o.q < 0 && o.inside && o.days <= 14) put(1, o.t, `The price is ${o.put ? 'under' : 'over'} the strike of ${what}, ${o.days === 0 ? 'and it ends today' : `with ${many(o.days, 'day')} left`}.${o.from ? ` The price is of ${near(o.from)}.` : ''}`, { bad: true }); }
  const needs = sum(a.options.filter(o => o.needs && o.days >= 0 && (o.cur || a.main) === a.main).map(o => o.worst ?? o.needs)); if (needs > 0 && a.cash != null && needs > a.cash) put(2, '', `If every put that you sold is used, you need ${amount(needs, a.main)}. The file shows ${amount(a.cash, a.main)} in cash.`, { bad: true });
  const big = a.shares[0]; if (big?.part >= 0.25 && a.shares.length > 1) put(3, big.t, `It is ${Math.round(big.part * 100)}% of the account.`);
  for (const e of found) { const t = of.get(e.k); if (!t) continue; if (e.kind === 'filings' && SERIOUS.some(s => e.text.includes(s))) put(2, t, `${e.text}, ${near(e.f)}.`, { url: e.url, bad: true }); else if (e.kind === 'insiders' && e.up > 0) put(4, t, `${e.text}, filed ${near(e.f)}.`, { url: e.url, good: true }); else if (e.kind === 'holders' && /influence$/.test(e.note) && /^May/.test(e.note)) put(4, t, `${e.text} and may seek influence, filed ${near(e.f)}.`, { url: e.url }); }
  const due = r => (r.day < today ? 'any day now' : `around ${near(r.day)}`);
  for (const x of a.shares) { const r = next[x.k], p = past[x.k] || []; if (!r || days(today, r.day) > 14) continue; const u = usually(p, x, a.main); put(3, x.t, `Results are expected ${due(r)}, by an estimate.${p.length ? ` On the last ${p.length === 1 ? 'ones' : NUMBER[p.length]} the share went ${moved(p)}.` : ''}${u?.money ? ` The usual move is ${u.text}, here ${u.atMost ? 'at most ' : ''}${u.money}.` : ''}`); }
  for (const o of a.options) { if (o.q >= 0) continue; const b = before(o, next[o.k], past[o.k], today); if (b?.inside && b.far) put(2, o.t, `Results are expected ${due(next[o.k])}, before the ${o.put ? 'put' : 'call'} at ${cents(o.K, o.cur)} that you sold ends. On ${NUMBER[b.far]} of the last ${NUMBER[b.of]} the share ${o.put ? 'fell' : 'rose'} further than from here to the strike.`, { bad: true }); }
  return l.sort((x, y) => x.rank - y.rank);
}
/** What stays in the browser: the tickers and names of the shares, numbers and days, and nothing else that a file or an older version may hold. */
export function cleaned(x) {
  if (!x || !Array.isArray(x.shares) || !Array.isArray(x.options)) return null; const n = v => (typeof v === 'number' && Number.isFinite(v) ? v : null), s = (v, most = 80) => (typeof v === 'string' ? v.slice(0, most) : ''), day = v => (/^\d{4}-\d\d-\d\d$/.test(v) ? v : null), sums = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => /^[A-Z]{3}$/.test(k) && n(v) != null));
  const shares = x.shares.filter(r => r && n(r.q) != null && (r.t || r.id || r.n)).map(r => ({ t: s(r.t, 12), id: s(r.id, 12), n: s(r.n), cur: s(r.cur, 3), q: r.q, p: n(r.p), v: n(r.v), cost: n(r.cost) })), options = x.options.filter(o => o && n(o.q) != null && day(o.exp) && n(o.K) > 0).map(o => ({ t: s(o.t, 12), exp: o.exp, put: Boolean(o.put), K: o.K, mult: n(o.mult) || 100, cur: s(o.cur, 3), q: o.q, p: n(o.p), v: n(o.v), cost: n(o.cost) }));
  return shares.length || options.length ? { broker: s(x.broker, 30), day: day(x.day), base: s(x.base, 3), rates: sums(x.rates), shares, options, cash: sums(x.cash), other: (Array.isArray(x.other) ? x.other : []).map(r => ({ v: n(r?.v), cur: s(r?.cur, 3) })) } : null;
}
