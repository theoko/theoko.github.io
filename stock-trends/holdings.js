// What is in an account: how large each position is, what the options oblige to, and what deserves a look. No DOM here.
import { lastClose } from './following.js'; import { wanted } from './weights.js'; import { NUMBER, moved, pc, usual } from './results.js';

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
 * page: the share has a page here. Funds such as VOO have one, although they have no number at the SEC.
 */
export function account(file, { all = [], moves = null, trading = [], today }) {
  const find = matcher(all), count = {}; for (const r of file.shares) count[r.cur || 'USD'] = (count[r.cur || 'USD'] || 0) + 1; const rated = file.base && Object.keys(file.rates || {}).length > 0, main = rated ? file.base : Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0] || file.options[0]?.cur || 'USD';
  const turn = (v, cur) => (v == null ? null : (cur || main) === main ? v : file.rates?.[cur] && rated ? v * file.rates[cur] : null);
  const shares = file.shares.map(r => { const x = find(r), old = r.v == null && x ? lastClose(moves, x[0], trading) : null, p = r.p ?? old?.price ?? null, v = r.v ?? (p == null ? null : p * r.q); return { ...r, t: x?.[0] || r.t || r.id, k: x?.[1] || 0, page: Boolean(x), c: x?.[2] || r.n || '', p, v, old: old?.day || '', w: turn(v, r.cur), paid: turn(r.cost, r.cur) }; });
  const options = readOptions(file.options, shares, { find, moves, trading, today }).map(o => ({ ...o, w: turn(o.v, o.cur) })), cash = Object.entries(file.cash || {}).map(([cur, v]) => ({ cur, v, w: turn(v, cur) })), other = (file.other || []).map(r => ({ ...r, w: turn(r.v, r.cur) }));
  const parts = [...shares, ...options, ...cash, ...other], known = parts.filter(x => x.w != null), total = sum(known.map(x => x.w)), gross = sum(shares.map(x => Math.abs(x.w || 0))), costs = [...shares, ...options.map(o => ({ ...o, paid: turn(o.cost, o.cur) }))].filter(x => x.w != null && x.paid != null), paid = sum(costs.map(x => Math.abs(x.paid))), counted = cash.filter(x => x.w != null);
  for (const x of shares) x.part = x.w != null && total > 0 ? x.w / total : null; shares.sort((a, b) => Math.abs(b.w ?? 0) - Math.abs(a.w ?? 0));
  return { main, total, shares, options, cash: counted.length ? sum(counted.map(x => x.w)) : null, other: other.filter(x => !x.named).length, out: parts.length - known.length, gain: costs.length ? { v: sum(costs.map(x => x.w - x.paid)), part: paid ? sum(costs.map(x => x.w - x.paid)) / paid : null, n: costs.length, of: shares.length + options.length } : null,
    // As many positions of the same size would be spread this widely.
    alike: gross ? 1 / sum(shares.map(x => (Math.abs(x.w || 0) / gross) ** 2)) : null, old: shares.filter(x => x.old).map(x => x.old).sort()[0] || '' };
}

/** The options: how far the price is from the strike, how many days are left, and what a sold one can oblige to. */
function readOptions(list, shares, { find, moves, trading, today }) {
  const rows = list.map(o => { const x = find({ ...o, id: '', n: '' }), t = x?.[0] || o.t, own = shares.find(s => s.t === t && s.p != null), last = own ? null : lastClose(moves, t, trading), S = own?.p ?? last?.price ?? null; return { ...o, t, k: x?.[1] || 0, S, from: own ? own.old : last?.day || '', days: days(today, o.exp), inside: S == null ? null : o.put ? S < o.K : S > o.K, away: S == null ? null : S / o.K - 1 }; }).sort((a, b) => a.days - b.days || (a.t < b.t ? -1 : a.t > b.t ? 1 : 0));
  cover(rows, shares); return rows;
}
/**
 * What stands behind each sold option. Every share and every option that is held counts once, and only for what ends no later than itself. Adds to each sold one:
 * covered: contracts for which the shares are there. held: [[strike, contracts]] of own options that pay at least as much as this one costs. capped: the same for own options that only limit the loss.
 * free: contracts with nothing behind them. worst: the most that can be lost at the end without counting what was paid, or null when there is no limit or nothing that limits it. needs and cash, for puts: what the shares cost, and how much of it nothing covers.
 */
function cover(rows, shares) {
  const left = new Map(); for (const x of shares) left.set(x.t, (left.get(x.t) || 0) + Math.max(0, x.q)); const own = rows.filter(o => o.q > 0 && o.days >= 0).map(o => ({ o, n: o.q })), sold = rows.filter(o => o.q < 0 && o.days >= 0), over = (o, K) => (o.put ? o.K - K : K - o.K), first = o => (o.put ? -o.K : o.K);
  // The one that ends last has the fewest that can stand behind it, so it chooses first, and of two that end together the one that costs more.
  for (const o of [...sold].sort((a, b) => b.days - a.days || first(a) - first(b))) {
    o.free = -o.q; o.covered = 0; const fits = own.filter(x => x.o.t === o.t && x.o.put === o.put && x.o.mult === o.mult && x.o.days >= o.days).map(x => ({ x, gap: over(o, x.o.K) })), take = l => l.flatMap(({ x }) => { const k = Math.min(o.free, x.n); if (!(k > 0)) return []; x.n -= k; o.free -= k; return [[x.o.K, k]]; });
    o.held = take(fits.filter(y => y.gap <= 0).sort((a, b) => b.gap - a.gap)); o.capped = take(fits.filter(y => y.gap > 0).sort((a, b) => a.gap - b.gap));
  }
  // Shares go to calls with nothing behind them, the one that ends first before the others, and then take the place of options that only limit the loss.
  const calls = sold.filter(o => !o.put), give = (o, most) => { const k = Math.min(most, Math.floor((left.get(o.t) || 0) / o.mult)); if (k > 0) { left.set(o.t, left.get(o.t) - k * o.mult); o.covered += k; } return Math.max(0, k); };
  for (const o of calls) o.free -= give(o, o.free); for (const o of calls) for (const c of [...o.capped].reverse()) c[1] -= give(o, c[1]);
  for (const o of sold) { o.capped = o.capped.filter(c => c[1] > 0); const loss = sum(o.capped.map(([K, k]) => over(o, K) * k * o.mult)); o.worst = o.free ? null : loss; if (o.put) { o.needs = -o.q * o.mult * o.K; o.cash = loss + o.free * o.mult * o.K; } }
}
const many = (n, one, more = one + 's') => `${n.toLocaleString('en-US')} ${n === 1 ? one : more}`, cents = (v, cur) => amount(v, cur, Number.isInteger(v) ? 0 : 2);
/** What stands behind a sold option, in words. A number of contracts is only said when it is not all of them. */
function behind(o) {
  const n = -o.q, word = o.put ? 'put' : 'call', count = l => sum(l.map(x => x[1])), part = (k, all, some) => (!k ? '' : k === n ? all : some(many(k, 'contract'))), at = l => l.map(x => cents(x[0], o.cur)).join(' and '), names = l => `The ${count(l) === 1 ? `${word} that you hold` : `${word}s that you hold`} at ${at(l)}`, verb = l => (count(l) === 1 ? 's' : ''), held = count(o.held), capped = count(o.capped);
  return [part(o.covered, 'You hold them.', k => `You hold the shares for ${k}.`), part(held, `${names(o.held)} cover${verb(o.held)} it.`, k => `${names(o.held)} cover${verb(o.held)} ${k}.`),
    capped && (capped === n ? `${names(o.capped)} limit${verb(o.capped)} the loss to ${cents(o.worst, o.cur)}, less what you were paid.` : o.free ? `${names(o.capped)} limit${verb(o.capped)} the loss on ${many(capped, 'contract')}.` : `${names(o.capped)} limit${verb(o.capped)} the loss on the rest to ${cents(o.worst, o.cur)}, less what you were paid.`),
    o.free && !o.put && `${o.free === n ? 'You hold no shares for it' : `For ${many(o.free, 'contract')} you hold no shares`}, so the loss has no limit.`, o.free && o.put && o.free < n && `Nothing covers ${many(o.free, 'contract')}.`].filter(Boolean).map(x => ' ' + x).join('');
}
/** What one option means at its end, in one sentence. */
export function meaning(o) {
  const n = Math.abs(o.q), size = n * o.mult, K = cents(o.K, o.cur); if (o.days < 0) return 'It has ended. Download a new file to see what became of it.';
  if (o.q > 0) return `The right to ${o.put ? 'sell' : 'buy'} ${many(size, 'share')} at ${K}. It ends worthless if the price is ${o.put ? 'over' : 'under'} ${K}.`;
  if (o.put) return `If the price is under ${K} at the end, you buy ${many(size, 'share')} for ${cents(o.needs, o.cur)}.${behind(o)}`;
  return `If the price is over ${K} at the end, you sell ${many(size, 'share')} at ${K}.${behind(o)}`;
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
  for (const o of a.options) { if (o.days < 0) continue; const what = `the ${o.put ? 'put' : 'call'} at ${cents(o.K, o.cur)} that you sold`; if (o.q < 0 && !o.put && o.free) put(1, o.t, `You sold ${many(o.free, 'call')} at ${cents(o.K, o.cur)} without the shares for it. The loss has no limit.`, { bad: true }); if (o.q < 0 && o.inside && o.days <= 14) put(1, o.t, `The price is ${o.put ? 'under' : 'over'} the strike of ${what}, ${o.days === 0 ? 'and it ends today' : `with ${many(o.days, 'day')} left`}.${o.from ? ` The price is of ${near(o.from)}.` : ''}`, { bad: true }); }
  const needs = sum(a.options.filter(o => o.cash && (o.cur || a.main) === a.main).map(o => o.cash)); if (needs > 0 && a.cash != null && needs > a.cash) put(2, '', `If every put that you sold is used, you need ${amount(needs, a.main)}. The file shows ${amount(a.cash, a.main)} in cash.`, { bad: true });
  const big = a.shares[0]; if (big?.part >= 0.25 && a.shares.length > 1) put(3, big.t, `It is ${Math.round(big.part * 100)}% of the account.`);
  for (const e of found) { const t = of.get(e.k); if (!t) continue; if (e.kind === 'filings' && SERIOUS.some(s => e.text.includes(s))) put(2, t, `${e.text}, ${near(e.f)}.`, { url: e.url, bad: true }); else if (e.kind === 'insiders' && e.up > 0) put(4, t, `${e.text}${e.note ? `, ${e.note[0].toLowerCase()}${e.note.slice(1)}` : ''}, filed ${near(e.f)}.`, { url: e.url, good: true }); else if (e.kind === 'holders' && /influence$/.test(e.note) && /^May/.test(e.note)) put(4, t, `${e.text} and may seek influence, filed ${near(e.f)}.`, { url: e.url }); }
  const due = r => (r.day < today ? 'any day now' : `around ${near(r.day)}`);
  for (const x of a.shares) { const r = next[x.k], p = past[x.k] || []; if (!r || days(today, r.day) > 14) continue; const u = usually(p, x, a.main); put(3, x.t, `Results are expected ${due(r)}, by an estimate.${p.length ? ` When results came before, the share moved ${moved(p)}.` : ''}${u?.money ? ` The usual move is ${u.text}, here ${u.atMost ? 'at most ' : ''}${u.money}.` : ''}`); }
  for (const o of a.options) { if (o.q >= 0) continue; const b = before(o, next[o.k], past[o.k], today); if (b?.inside && b.far) put(2, o.t, `Results are expected ${due(next[o.k])}, before the ${o.put ? 'put' : 'call'} at ${cents(o.K, o.cur)} that you sold ends. Of the moves known from earlier results, ${NUMBER[b.far]} of ${NUMBER[b.of]} went further ${o.put ? 'down' : 'up'} than from here to the strike.`, { bad: true }); }
  return l.sort((x, y) => x.rank - y.rank);
}
/** What stays in the browser: the tickers and names of the shares, numbers and days, the parts that the owner wants, and nothing else that a file or an older version may hold. */
export function cleaned(x) {
  if (!x || !Array.isArray(x.shares) || !Array.isArray(x.options)) return null; const n = v => (typeof v === 'number' && Number.isFinite(v) ? v : null), s = (v, most = 80) => (typeof v === 'string' ? v.slice(0, most) : ''), day = v => (/^\d{4}-\d\d-\d\d$/.test(v) ? v : null), sums = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => /^[A-Z]{3}$/.test(k) && n(v) != null));
  const shares = x.shares.filter(r => r && n(r.q) != null && (r.t || r.id || r.n)).map(r => ({ t: s(r.t, 12), id: s(r.id, 12), n: s(r.n), cur: s(r.cur, 3), q: r.q, p: n(r.p), v: n(r.v), cost: n(r.cost) })), options = x.options.filter(o => o && n(o.q) != null && day(o.exp) && n(o.K) > 0).map(o => ({ t: s(o.t, 12), exp: o.exp, put: Boolean(o.put), K: o.K, mult: n(o.mult) || 100, cur: s(o.cur, 3), q: o.q, p: n(o.p), v: n(o.v), cost: n(o.cost) }));
  const want = wanted(x.want); return shares.length || options.length ? { ...(Object.keys(want).length > 0 && { want }), broker: s(x.broker, 30), day: day(x.day), base: s(x.base, 3), rates: sums(x.rates), shares, options, cash: sums(x.cash), other: (Array.isArray(x.other) ? x.other : []).map(r => ({ v: n(r?.v), cur: s(r?.cur, 3), ...(r?.named === true && { named: true }) })) } : null;
}
