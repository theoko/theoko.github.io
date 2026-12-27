// The list of trades that a broker lets its customers download: what was bought, sold, paid out or expired, and when. No DOM here.
// It keeps the day, the symbol, the number, the price, the money and the fee. Account numbers and names of people are never read out of the file.
import { parseCsv } from '../assets/lib/csv.js';
import { decimalSign, isIsin, number, option } from './broker.js';

const COLUMNS = {
  d: ['trade date', 'activity/trade date', 'run date', 'activity date', 'transactiondate', 'transaction date', 'filled time', 'execution time', 'date/time', 'date', 'datetime', 'time', 'ημερομηνια συναλλαγης', 'ημερομηνια', 'ημ/νια'],
  act: ['action', 'trans code', 'transaction type', 'transactiontype', 'activity type', 'side', 'buy/sell', 'b/s', 'type', 'πραξη', 'ειδος πραξης', 'κινηση', 'ειδος'],
  symbol: ['symbol', 'ticker', 'instrument', 'ticker symbol', 'stock symbol', 'συμβολο'],
  isin: ['isin'],
  name: ['description', 'security description', 'investment name', 'product', 'name', 'security', 'company', 'transaction description', 'περιγραφη', 'μετοχη', 'τιτλος'],
  q: ['quantity', 'qty', 'filled', 'no. of shares', 'shares', 'units', 'number of shares', 'ποσοτητα', 'τεμαχια', 'μεριδια'],
  p: ['avg price', 'average price', 'price', 'share price', 't. price', 'price / share', 'price per share', 'execution price', 'τιμη'],
  amt: ['net amount', 'amount', 'total amount', 'total', 'proceeds', 'value', 'principal amount', 'καθαρο ποσο', 'συνολο', 'αξια', 'ποσο'],
  fee: ['commission', 'fees & comm', 'commissions and fees', 'commission fees', 'commissions & fees', 'comm/fee', 'transaction costs', 'transaction and/or third party fees', 'transaction and/or third', 'commission and fees', 'fee', 'fees', 'προμηθεια', 'εξοδα'],
  more: ['fees', 'currency conversion fee', 'autofx fee'],
  cur: ['currency (total)', 'currency', 'ccy', 'νομισμα'],
  status: ['status', 'order status'],
};
const word = s => String(s ?? '').replace(/\u00a0/g, ' ').trim(), plain = s => word(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ς/g, 'σ').replace(/\s+/g, ' ');
const folded = Object.fromEntries(Object.entries(COLUMNS).map(([k, l]) => [k, l.map(plain)])), CODE = /^[A-Z]{3}$/, MONEY = /\s(USD|EUR|GBP|CHF|CAD|AUD)$/;
/** "Price ($)", "Quantity #" and "Total EUR" are the price, the quantity and the total. */
const heading = s => plain(word(s).replace(MONEY, '')).replace(/[$€£#]/g, '').replace(/\(\s*\)/g, '').replace(/\s+/g, ' ').trim();
/** Which column holds what, or null when the row is no heading of a list of trades. */
export function tradeColumns(row) {
  const has = row.map(heading), at = {}, used = new Set(); for (const [k, list] of Object.entries(folded)) for (const n of list) { const i = has.findIndex((x, j) => !used.has(j) && x === n); if (i >= 0) { at[k] = i; used.add(i); break; } }
  return at.d != null && at.q != null && (at.symbol != null || at.isin != null || at.name != null) && (at.p != null || at.amt != null) ? at : null;
}

const MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' '), two = n => String(n).padStart(2, '0');
const date = (y, m, d) => { const s = `${+y < 100 ? 2000 + +y : +y}-${two(+m)}-${two(+d)}`, t = new Date(s + 'T00:00Z'); return !Number.isNaN(+t) && t.toISOString().slice(0, 10) === s ? s : ''; };
/** The day of a cell. "05/18/2026 as of 05/15/2026" is the 15th: the second day is the one that counts. dayFirst: 3/4/2026 is April 3. */
export function dayOfTrade(s, dayFirst = false) {
  const x = word(s).replace(/^.*\bas of\s+/i, ''); let m;
  if ((m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(x))) return date(m[1], m[2], m[3]); if ((m = /^(20\d\d)(\d\d)(\d\d)\b/.exec(x))) return date(m[1], m[2], m[3]);
  if ((m = /^(\d{1,2})([-/.])(\d{1,2})\2(\d{4}|\d\d)(?!\d)/.exec(x))) return dayFirst ? date(m[4], m[3], m[1]) : date(m[4], m[1], m[3]);
  if ((m = /^(\d{1,2})[- ]([A-Za-z]{3})[a-z]*\.?[- ,]+(\d{4}|\d\d)(?!\d)/.exec(x))) return date(m[3], MONTHS.indexOf(m[2].toLowerCase()) + 1, m[1]);
  if ((m = /^([A-Za-z]{3})[a-z]*\.?[- ](\d{1,2}),?[- ](\d{4}|\d\d)(?!\d)/.exec(x))) return date(m[3], MONTHS.indexOf(m[1].toLowerCase()) + 1, m[2]);
  return '';
}
/** Whether the days of a file stand before the months: true or false when a day over 12 or the dots and dashes of Europe show it, null when nothing does. */
export function dayComesFirst(cells) {
  let first = false, second = false, dots = false; for (const c of cells) { const m = /^(\d{1,2})([-/.])(\d{1,2})\2\d{2,4}/.exec(word(c)); if (!m) continue; if (+m[1] > 12) first = true; if (+m[3] > 12) second = true; if (m[2] !== '/') dots = true; }
  return first !== second ? first : dots && !second ? true : null;
}

/** An option in the words of a trade: what option() reads, and "AAPL 5/15/2026 Call $280.00", "PUT AAPL 05/15/26 230.000", "CALL (AAPL) APPLE INC JAN 17 25 $150 (100 SHS)". */
export function contract(s) {
  const x = word(s).replace(/^ *-(?=[A-Z])/, ''), known = option(x); if (known) return known; let m; const made = (t, exp, put, K) => (exp && +K > 0 ? { t: t.toUpperCase(), exp, put: /^p/i.test(put), K: +K } : null), num = k => k.replace(/,/g, '');
  if ((m = /\b([A-Z]{1,6}(?:\.[A-Z])?) (\d{1,2})\/(\d{1,2})\/(\d{4}|\d\d) (call|put)s? \$?([\d,]+(?:\.\d+)?)/i.exec(x))) return made(m[1], date(m[4], m[2], m[3]), m[5], num(m[6]));
  if ((m = /\b(call|put) +\(?([A-Z]{1,6}(?:\.[A-Z])?)\)? +(\d{1,2})\/(\d{1,2})\/(\d{4}|\d\d) +\$?([\d,]+(?:\.\d+)?)/i.exec(x))) return made(m[2], date(m[5], m[3], m[4]), m[1], num(m[6]));
  if ((m = /\b(call|put) \(([A-Z]{1,6}(?:\.[A-Z])?)\).*?\b([A-Z]{3}) (\d{1,2}),? '?(\d{4}|\d\d) \$?([\d,]+(?:\.\d+)?)/i.exec(x))) return made(m[2], date(m[5], MONTHS.indexOf(m[3].toLowerCase()) + 1, m[4]), m[1], num(m[6]));
  return null;
}

/** What an entry is, by the words of the broker. The first rule that fits counts. A dividend that buys shares is two entries at most brokers: the money, and the purchase. */
const DEEDS = [
  [/^cancel/, 'cancel'],
  [/^reinvest dividend|^(?:qual|non-?qual|pr yr|long term|short term|special|cash)\b.*\breinvest/, 'div'], [/^reinvest|^dividend reinvest|^drip\b/, 'buy', { again: true }],
  [/^you (?:bought|sold).*\b(?:assigned|exercised)\b/, 'trade', { via: true }], [/^you (?:bought|sold).*\bopening\b/, 'trade', { side: 'open' }], [/^you (?:bought|sold).*\bclosing\b/, 'trade', { side: 'close' }],
  [/^(?:bto\b|b(?:uy|ought) to open)/, 'buy', { side: 'open' }], [/^(?:btc\b|b(?:uy|ought) to (?:close|cover)|cover\b)/, 'buy', { side: 'close' }], [/^(?:sto\b|s(?:ell|old) to open|s(?:ell|old) short|short\b)/, 'sell', { side: 'open' }], [/^(?:stc\b|s(?:ell|old) to close)/, 'sell', { side: 'close' }],
  [/\bexpir(?:ed|ation|e)\b|^oexp/, 'expire'], [/^(?:option )?assign|^oasgn/, 'assign'], [/^(?:option )?exercise|^oex/, 'exercise'], [/\bsplit\b|^spl$|^spr$/, 'split'],
  [/^you bought|^(?:(?:market|limit|stop|stop limit) )?(?:buy|bought|purchase)\b|^αγορα/, 'buy'], [/^you sold|^(?:(?:market|limit|stop|stop limit) )?(?:sell|sold|sale)\b|^πωληση/, 'sell'],
  [/\btax\b|withh|^dtax|φορο/, 'tax'], [/in lieu|merger|spin|tender|name change|^sxch|exchange\b|rights/, 'event'], [/dividend|^[cm]div|cap(?:ital)? gain|^div\b|μερισμα/, 'div'], [/^distribution/, 'more'], [/interest|^int\b|^slip\b|^mint\b|τοκ(?:οσ|οι|ων)\b/, 'int'], [/\bfees?\b|commission|^gold\b|προμηθει/, 'fee'],
  [/stock plan|award|vest|^rec\b/, 'in'], [/acat|transfer|journal|moneylink|wire|deposit|withdraw|^ach\b|^eft\b|electronic funds|contribution|^rtp\b|^xent|check|debit|direct|bill pay|καταθεσ|αναληψ/, 'move'],
];
export function deed(text) {
  const s = plain(text); if (!s) return null; const r = DEEDS.find(([re]) => re.test(s)); if (!r) return null;
  return { kind: r[1] === 'trade' ? (s.startsWith('you bought') ? 'buy' : 'sell') : r[1], ...r[2] };
}
/** Money that waits in a fund for cash is no trade. */
const SWEEP = /^(?:SPAXX|FDRXX|FZFXX|FCASH|SPRXX|FZDXX|SWVXX|SNAXX|SNVXX|SNOXX|SNSXX|VMFXX|VMRXX|TIMXX|QACDS|CORE)$|money market|\bsweep\b/i, tickerOf = s => (/^[A-Z]{1,6}(?:[ ./-][A-Z]{1,3})?$/.test(s) && !/\/USD$/.test(s) ? s.replace(/[ ./]/, '-') : '');
const cents = x => Math.round(x * 1e4) / 1e4;

/** One entry: { d, kind, t, name, q, p, m, fee, cur, o, side, via, again }. q is never negative, m is the money with the fees in it, without a sign, except for income, where a minus is a payment by you. */
function entry({ d, act, sym, isin, name, q, p, amt, fee, cur, side }, heard) {
  const o = contract(sym) || contract(act) || contract(name), t = o ? o.t : tickerOf(sym) || (isIsin(isin) ? isin : isIsin(sym) ? sym : ''), was = act ? deed(act) || deed(name) : q ? { kind: q < 0 ? 'sell' : 'buy' } : null, say = why => { (heard[why] ||= []).push(`${act || name || sym}`.slice(0, 60)); return null; };
  if (!was) return q || t ? say('unknown') : null; let { kind } = was; if (kind === 'move') { if (!t || !q || SWEEP.test(sym) || SWEEP.test(name)) return null; kind = q < 0 ? 'out' : 'in'; } if (kind === 'more') kind = q && !amt ? 'split' : 'div'; if (!d) return say('date');
  if (['div', 'tax', 'int', 'fee'].includes(kind)) return amt ? { d, kind, t, m: cents(amt), cur } : null;
  if (SWEEP.test(sym) || SWEEP.test(name) || SWEEP.test(act)) return null; if (kind === 'event') return say('event'); if (!q) return kind === 'cancel' ? say('cancel') : say('quantity'); if (!t) return say('other');
  const n = Math.abs(q), row = { d, kind, t, name: o ? '' : name.replace(/\s+/g, ' ').replace(/ ?CUSIP:.*$/i, '').slice(0, 60), q: kind === 'split' ? q : n, cur, ...(o && { o: { exp: o.exp, put: o.put, K: o.K } }), ...((was.side || side) && { side: was.side || side }), ...(was.via && { via: true }), ...(was.again && { again: true }) };
  if (kind === 'buy' || kind === 'sell' || kind === 'cancel') {
    const worth = p == null ? null : n * Math.abs(p) * (o ? 100 : 1), up = kind === 'sell' ? -1 : 1, net = worth == null ? null : worth + up * fee; if (amt == null && worth == null) return say('price');
    // Some brokers write the money without the fees in it: then it is the price times the number to the cent. A price in another currency than the money is worked out from the money.
    const m = amt == null || (fee > 0.005 && net != null && Math.abs(Math.abs(amt) - worth) < 0.011) ? net : Math.abs(amt), odd = p == null || Math.abs(m - net) > worth * 0.03 + 1; return { ...row, p: odd ? cents((m - up * fee) / n / (o ? 100 : 1)) : Math.abs(p), m: cents(Math.max(0, m)), ...(fee && { fee: cents(fee) }) };
  }
  // Brokers book the end of an option on the next business day.
  return { ...row, ...(['expire', 'assign', 'exercise'].includes(kind) && { ...(o && o.exp < d && { d: o.exp }), ...(amt && { m: cents(amt) }) }) };
}

/** The activity statement of Interactive Brokers: many tables in one file, each line starts with the name of its table. */
function interactive(rows, heard) {
  const heads = {}, lines = {}; for (const r of rows) { const k = word(r[0]); if (word(r[1]) === 'Header') heads[k] = r.map(heading); else if (word(r[1]) === 'Data' && heads[k]) (lines[k] ||= []).push(Object.fromEntries(heads[k].map((c, i) => [c, word(r[i])]))); }
  const sign = decimalSign((lines.Trades || []).flatMap(x => [x.quantity, x['t. price'], x.proceeds])) ?? false, num = s => number(s, sign) ?? 0, out = [], trades = (lines.Trades || []).filter(x => x.symbol && x.quantity), order = trades.some(x => x.datadiscriminator === 'Order') ? 'Order' : 'Trade';
  for (const x of trades.filter(x => x.datadiscriminator === order)) {
    const type = x['asset category'] || '', q = num(x.quantity), d = dayOfTrade(x['date/time']), codes = (x.code || '').split(/[;, ]+/); if (!/^(?:stocks|equity and index options)/i.test(type)) { (heard.other ||= []).push(`${type} ${x.symbol}`.slice(0, 60)); continue; }
    const o = contract(x.symbol), kind = o && codes.includes('Ep') ? 'expire' : o && codes.includes('A') ? 'assign' : o && codes.includes('Ex') ? 'exercise' : q < 0 ? 'sell' : 'buy', fee = Math.abs(num(x['comm/fee'])), made = entry({ d, act: '', sym: x.symbol, isin: '', name: '', q, p: num(x['t. price']), amt: null, fee, cur: x.currency || 'USD', side: codes.includes('O') ? 'open' : codes.includes('C') ? 'close' : '' }, heard); if (!made) continue;
    const basis = codes.includes('C') && x.basis ? Math.abs(num(x.basis)) : 0; if (kind !== made.kind) { const m = num(x.proceeds); out.push({ d, kind, t: made.t, q: made.q, cur: made.cur, o: made.o, name: '', ...(m && { m }) }); continue; }
    out.push({ ...made, ...(!o && (codes.includes('A') || codes.includes('Ex')) && { via: true }), ...(basis && { basis }) });
  }
  const paid = (k, kind) => { for (const x of lines[k] || []) { const d = dayOfTrade(x.date), m = num(x.amount); if (d && m && CODE.test(x.currency)) out.push({ d, kind, t: tickerOf((/^([A-Z][A-Z .-]{0,8})\s*\(/.exec(x.description || '') || [])[1] || ''), m: cents(m), cur: x.currency }); } }; paid('Dividends', 'div'); paid('Withholding Tax', 'tax'); paid('Interest', 'int'); paid('Fees', 'fee');
  for (const x of lines['Corporate Actions'] || []) { const q = num(x.quantity), d = dayOfTrade(x['date/time'] || x['report date']), t = tickerOf((/^([A-Z][A-Z .-]{0,8})\s*\(/.exec(x.description || '') || [])[1] || ''); if (!d || !q) continue; if (/split/i.test(x.description) && t) out.push({ d, kind: 'split', t, name: '', q, cur: x.currency || 'USD' }); else (heard.event ||= []).push(x.description.slice(0, 60)); }
  return out;
}

const many = (n, one, more = one + 's') => `${n.toLocaleString('en-US')} ${n === 1 ? one : more}`, WHY = { unknown: ['whose kind this page does not know', 1], event: ['about mergers, spin-offs and cash for parts of a share', 1], other: ['in bonds, futures, coins or something without a ticker', 1], quantity: ['without a quantity', 1], price: ['without a price', 1], date: ['without a day', 1], cancel: ['about a cancelled trade that is not in the file', 1], status: ['for orders that were not filled', 0] };
/** What a person should know about the lines that do not count, in sentences. */
export const told = heard => Object.entries(WHY).filter(([k]) => heard[k]?.length).map(([k, [why, show]]) => `Not counted: ${many(heard[k].length, 'line')} ${why}${show ? `, such as “${heard[k][0].replace(/\s+/g, ' ')}”` : ''}.`);

const brokerOf = (row, about) => { const has = row.map(heading), all = (...l) => l.every(x => has.includes(x)); return all('run date', 'action') ? 'Fidelity' : all('fees & comm', 'action') ? 'Schwab' : all('trans code', 'instrument') ? 'Robinhood' : all('transactiondate', 'transactiontype') || all('activity/trade date') ? 'E*TRADE' : all('investment name', 'transaction type') ? 'Vanguard' : all('time-in-force', 'filled time') ? 'Webull' : all('no. of shares', 'price / share') ? 'Trading 212' : all('product', 'venue') || all('product', 'reference exchange') ? 'DEGIRO' : all('price per share', 'fx rate') ? 'Revolut' : ''; };

/**
 * A file of trades: { broker, rows, from, to, notes } or { error }. The rows stand in the order of time, the oldest first.
 * `positions: true` comes with the error when the file says what somebody holds and not what they did.
 */
export function readTrades(text) {
  const s = String(text ?? '').replace(/^\ufeff/, ''); if (/^PK\x03\x04/.test(s)) return { error: 'This is an Excel file. Open it and save it as CSV, or copy the table and paste it here.' }; if (/^%PDF/.test(s)) return { error: 'This is a PDF. Download the activity or history as CSV instead.' };
  const top = s.split(/\r?\n/).slice(0, 40).join('\n'), count = c => top.split(c).length - 1, sep = count('\t') > count(',') ? '\t' : count(';') > count(',') ? ';' : ',', rows = parseCsv(s, sep), heard = {}, notes = []; let out, broker = '';
  if (rows.some(r => word(r[1]) === 'Header' && r.length > 3) && rows.some(r => word(r[1]) === 'Data')) { broker = 'Interactive Brokers'; out = interactive(rows, heard); if (!out.some(r => r.kind === 'buy' || r.kind === 'sell')) return { error: 'This statement has no list of trades. Choose the activity statement for a period in which you traded.' }; }
  else {
    const heads = rows.map((r, i) => [i, r.length > 3 && tradeColumns(r)]).filter(x => x[1]); if (!heads.length) return { error: 'No list of trades was found. The page needs the file with your history or activity: a table with the day, what was done, the symbol, the quantity and the price.', positions: true };
    const lists = heads.map(([i, at], k) => ({ at, head: rows[i], rows: rows.slice(i + 1, heads[k + 1]?.[0] ?? rows.length) })); broker = lists.map(x => brokerOf(x.head)).find(Boolean) || '';
    const cell = (r, at, k) => (at[k] == null ? '' : word(r[at[k]])), days = lists.flatMap(x => x.rows.map(r => cell(r, x.at, 'd').replace(/^.*\bas of\s+/i, ''))), known = dayComesFirst(days), dayFirst = known ?? broker === 'DEGIRO'; if (known == null && !broker && days.some(d => /^\d{1,2}\/\d{1,2}\/\d/.test(d))) notes.push('Every day in the file can be read in two ways. A day such as 3/4 counts as March 4.');
    const base = !/\$/.test(s) && (/€/.test(s) || lists.some(x => /[α-ω]/i.test(x.head.join('')))) ? 'EUR' : 'USD'; out = [];
    for (const { at, head, rows: l } of lists) {
      const sign = decimalSign(l.flatMap(r => [cell(r, at, 'q'), cell(r, at, 'p'), cell(r, at, 'amt')])) ?? sep === ';', here = sign && !/\$|\bUSD\b/.test(s) ? 'EUR' : base, num = (r, k) => (cell(r, at, k) ? number(cell(r, at, k).replace(/^@/, ''), sign) : null), named = at.amt != null && (MONEY.exec(word(head[at.amt])) || [])[1], aside = at.amt != null && !word(head[at.amt + 1]) ? at.amt + 1 : null;
      for (const r of l) {
        if (r.filter(c => word(c)).length < 3) continue; const d = dayOfTrade(cell(r, at, 'd'), dayFirst), act = cell(r, at, 'act'), name = cell(r, at, 'name'), status = cell(r, at, 'status'); if (status && !/^(?:filled|executed|partially filled|partial|completed?|settled)/i.test(status) && /cancel|fail|reject|pending|working|expired|open/i.test(status)) { (heard.status ||= []).push(status); continue; } if (!d && !num(r, 'q')) continue;
        // DEGIRO writes the currency into the column without a name that follows the total, or into the total itself with the sum behind it.
        const swapped = aside != null && CODE.test(cell(r, at, 'amt')), unit = swapped ? cell(r, at, 'amt') : aside != null && CODE.test(word(r[aside])) ? word(r[aside]) : '', cur = (cell(r, at, 'cur') || unit || named || here).toUpperCase(), amt = swapped ? number(word(r[aside]), sign) : num(r, 'amt'), late = /\bas of ([A-Za-z]{3}-\d{1,2}-\d{4}|\d\d-\d\d-\d{2,4})/i.exec(act);
        const e = entry({ d: (late && dayOfTrade(late[1])) || d, act, sym: cell(r, at, 'symbol').toUpperCase(), isin: cell(r, at, 'isin').toUpperCase(), name, q: num(r, 'q'), p: num(r, 'p'), amt, fee: Math.abs(num(r, 'fee') || 0) + Math.abs(num(r, 'more') || 0), cur: CODE.test(cur) ? cur : here }, heard); if (e) out.push(e);
      }
    }
    // Most brokers write the newest day first.
    if (out.length > 1 && out[0].d > out.at(-1).d) out.reverse();
  }
  out = out.map((r, i) => [r, i]).sort((a, b) => (a[0].d < b[0].d ? -1 : a[0].d > b[0].d ? 1 : a[1] - b[1])).map(x => x[0]);
  // A cancelled trade takes the one with it that it cancels.
  for (const c of out.filter(r => r.kind === 'cancel')) { const i = out.findLastIndex(r => (r.kind === 'buy' || r.kind === 'sell') && r.t === c.t && r.q === c.q && Math.abs(r.m - c.m) < 0.02); if (i >= 0) out.splice(i, 1); else (heard.cancel ||= []).push(c.t); } out = out.filter(r => r.kind !== 'cancel');
  if (!out.some(r => r.kind === 'buy' || r.kind === 'sell')) return { error: ['The table was found, but no line in it is a purchase or a sale.', ...told(heard)].join(' ') };
  return { broker, rows: out, from: out[0].d, to: out.at(-1).d, notes: [...notes, ...told(heard)] };
}

const same = r => [r.d, r.kind, r.t, r.q ?? '', r.m ?? '', r.o ? `${r.o.exp}${r.o.put}${r.o.K}` : ''].join('|');
/** The rows of two files together. What stands in both counts once, and two equal trades in one file stay two. */
export function joined(a, b) {
  const have = new Map(); for (const r of a) have.set(same(r), (have.get(same(r)) || 0) + 1); const fresh = b.filter(r => { const k = same(r), n = have.get(k) || 0; if (n) have.set(k, n - 1); return !n; });
  return { rows: [...a, ...fresh].map((r, i) => [r, i]).sort((x, y) => (x[0].d < y[0].d ? -1 : x[0].d > y[0].d ? 1 : x[1] - y[1])).map(x => x[0]), fresh: fresh.length };
}

const KINDS = new Set(['buy', 'sell', 'expire', 'assign', 'exercise', 'split', 'div', 'tax', 'int', 'fee', 'in', 'out']), DAY = /^\d{4}-\d\d-\d\d$/, num = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
/** The rows that this browser kept, with only what can be true in them. */
export function cleanedTrades(x) {
  if (!x || !Array.isArray(x.rows)) return null; const rows = x.rows.filter(r => r && DAY.test(r.d) && KINDS.has(r.kind) && typeof r.t === 'string' && r.t.length <= 14 && CODE.test(r.cur) && (r.q == null ? num(r.m, -1e12, 1e12) : num(r.q, -1e9, 1e9)) && (!r.o || (DAY.test(r.o.exp) && num(r.o.K, 0, 1e6))));
  return rows.length ? { rows, brokers: (Array.isArray(x.brokers) ? x.brokers : []).filter(b => typeof b === 'string').slice(0, 9), saved: DAY.test(x.saved) ? x.saved : '' } : null;
}
