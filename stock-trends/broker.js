// The file of positions that a broker lets its customers download: which shares, options and cash it lists. No DOM here.
// It keeps the symbol, the number, the prices and the cost. Account numbers and names of people are never read out of the file.
import { parseCsv } from '../assets/lib/csv.js';

const COLUMNS = {
  symbol: ['symbol', 'ticker', 'ticker symbol', 'symbol/isin', 'symbol/cusip', 'stock symbol', 'stock ticker'],
  name: ['description', 'investment name', 'name', 'product', 'company', 'company name', 'security', 'security name', 'security description', 'holding', 'instrument'],
  isin: ['isin', 'security id'],
  q: ['quantity', 'qty', 'shares', 'units', 'position', 'open quantity', 'number of shares', 'no. of shares', 'amount'],
  p: ['last price', 'close price', 'share price', 'current price', 'market price', 'mark price', 'closing price', 'closing', 'last', 'price'],
  v: ['current value', 'market value', 'mkt val', 'total value', 'position value', 'value', 'local value'],
  each: ['average cost basis', 'average cost', 'avg cost', 'cost price', 'average price', 'avg price', 'avg. price', 'price paid', 'cost per share', 'cost/share', 'unit cost', 'purchase price', 'buy price', 'open price'],
  all: ['cost basis total', 'cost basis', 'total cost', 'cost'],
  cur: ['currency', 'ccy', 'currencyprimary', 'currency primary'],
  type: ['security type', 'asset category', 'asset class', 'asset type', 'type'],
  mult: ['mult', 'multiplier'],
};
const TRADES = ['action', 'side', 'transaction type', 'trade date', 'run date', 'buy/sell', 'date/time', 't. price', 'order type'];
const plain = s => String(s ?? '').replace(/\u00a0/g, ' ').trim().toLowerCase().replace(/[$€£#]/g, '').replace(/\s+/g, ' ').trim();
/** A heading such as "Qty (Quantity)" counts under both of its names. */
const names = s => { const x = plain(s), m = x.match(/^(.*?)\s*\((.+)\)$/); return m ? [x, m[1].trim(), m[2].trim()] : [x]; };
/** Which column holds what, or null when the row is no heading of a list of positions. */
export function columns(row) {
  const has = row.map(names), at = {}, used = new Set();
  for (const [k, list] of Object.entries(COLUMNS)) for (const n of list) { const i = has.findIndex((x, j) => !used.has(j) && x.includes(n)); if (i >= 0) { at[k] = i; used.add(i); break; } }
  return at.q != null && (at.symbol != null || at.isin != null || at.name != null) && (at.p != null || at.v != null || at.symbol != null) ? at : null;
}

const NOTHING = /^(--?|n\/?a|null|none)?$/i;
/** A number as brokers write it: $1,234.50, (12.00), 1.234,50, 1'234.5. Null when there is none. `comma` says that the comma is the decimal sign of this file. */
export function number(s, comma = false) {
  let x = String(s ?? '').replace(/[\s\u00a0'’]/g, ''); if (NOTHING.test(x)) return null; const minus = /^\(.*\)$/.test(x) || /^[^\d]*[-−]/.test(x) || /-$/.test(x);
  x = x.replace(/[^\d.,]/g, ''); if (!/\d/.test(x)) return null; const a = x.lastIndexOf('.'), b = x.lastIndexOf(',');
  if (a >= 0 && b >= 0) x = a > b ? x.replace(/,/g, '') : x.replace(/\./g, '').replace(',', '.');
  else if (b >= 0) x = comma && x.indexOf(',') === b ? x.replace(',', '.') : x.replace(/,/g, '');
  else if (a >= 0 && (x.indexOf('.') !== a || (comma && /^\d{1,3}\.\d{3}$/.test(x)))) x = x.replace(/\./g, '');
  const n = Number(x); return Number.isFinite(n) ? (minus ? -n : n) : null;
}
/** Whether the comma is the decimal sign: some number ends in a comma with one, two or more than three digits, and none does so with a point. */
const commas = cells => cells.some(c => /^\D*\d+(\.\d{3})*,(\d{1,2}|\d{4,})\D*$/.test(c)) && !cells.some(c => /\d\.(\d{1,2}|\d{4,})\D*$/.test(c));

const MONTHS = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 }, two = n => String(n).padStart(2, '0');
const date = (y, m, d) => { const s = `${y < 100 ? 2000 + +y : y}-${two(+m)}-${two(+d)}`, t = new Date(s + 'T00:00Z'); return !Number.isNaN(+t) && t.toISOString().slice(0, 10) === s ? s : null; };
/** An option out of its symbol or its description: "-AAPL250117P150", "AAPL  250117P00150000", "AAPL 17JAN25 150 P", "AAPL 01/17/2025 150.00 P" or "AAPL Jan 17 '25 $150 Put". */
export function option(s) {
  const x = String(s ?? '').toUpperCase().replace(/\s+/g, ' ').trim(); let m, exp, put, K;
  if ((m = x.match(/^-?([A-Z]{1,5}\d?) ?(\d\d)(\d\d)(\d\d)([CP])(\d{8}|\d+(?:\.\d+)?)$/))) { exp = date(m[2], m[3], m[4]); put = m[5]; K = /^\d{8}$/.test(m[6]) ? m[6] / 1000 : +m[6]; }
  else if ((m = x.match(/^([A-Z]{1,5}(?:[ ./][A-Z])?) (\d{1,2})([A-Z]{3})(\d\d) (\d+(?:\.\d+)?) ([CP])$/))) { exp = date(m[4], MONTHS[m[3]] || 0, m[2]); put = m[6]; K = +m[5]; }
  else if ((m = x.match(/^([A-Z]{1,5}(?:[ ./][A-Z])?) (\d\d)\/(\d\d)\/(\d{4}) \$?(\d+(?:\.\d+)?) ([CP])$/))) { exp = date(m[4], m[2], m[3]); put = m[6]; K = +m[5]; }
  else if ((m = x.match(/^([A-Z]{1,5}(?:[ ./][A-Z])?) ([A-Z]{3}) (\d{1,2}),? '?(\d{2}|\d{4}) \$?(\d+(?:\.\d+)?) (C|P)(?:ALL|UT)?$/))) { exp = date(m[4], MONTHS[m[2]] || 0, m[3]); put = m[6]; K = +m[5]; }
  return exp && K > 0 ? { t: m[1], exp, put: put === 'P', K } : null;
}

const CASH = /^(cash (&|and|balance|equivalent|investment|sweep).*|pending activity|.*\bmoney market\b.*)$/i, SWEEP = /\*\*$|^(SPAXX|FDRXX|FZFXX|FCASH|SPRXX|FZDXX|SWVXX|SNAXX|SNVXX|SNOXX|SNSXX|VMFXX|VMRXX|TIMXX)$/, OTHER = /crypto|bond|fixed|treasur|certificate|^cds?$|future|forex|warrant|\bbill\b|\bnote\b/i, OPTION = /option/i, TOTAL = /^(account |positions? |grand |portfolio )?total\b|^total\b/i;
export const isIsin = s => /^[A-Z]{2}[A-Z0-9]{9}\d$/.test(s);
const ticker = s => (/^[A-Z]{1,6}(?:[ ./-][A-Z]{1,3})?$/.test(s) ? s.replace(/[ ./]/, '-') : '');

/** What the lines under one heading say. */
function table(rows, at, { cur: base = '', comma, names: known = {} }) {
  const out = []; for (const r of rows) {
    const cell = k => (at[k] == null ? '' : String(r[at[k]] ?? '').trim()), sym = cell('symbol').toUpperCase(), name = cell('name'), type = cell('type'), n = k => number(cell(k), comma); if (TOTAL.test(sym) || TOTAL.test(name) || (!sym && !name && !cell('isin'))) continue;
    // DEGIRO writes the currency into the column of the value and the value into the column after it.
    const moved = /^[A-Z]{3}$/.test(cell('v')), cur = (cell('cur') || (moved ? cell('v') : '') || base).toUpperCase(), q = n('q'), p = n('p'), more = known[sym] || {}, id = [cell('isin').toUpperCase(), sym, more.isin || ''].find(isIsin) || '';
    let v = moved ? number(r[at.v + 1], comma) : n('v'); const row = { cur, q, p, v }, opt = option(sym) || option(name), mult = n('mult') || (opt ? 100 : 1); if (v == null && q != null && p != null) row.v = v = q * p * mult;
    // "Cash" alone can be the ticker of a company, and in Fidelity's file the kind of account that holds a share.
    const bare = /^cash$/i, isCash = CASH.test(sym) || CASH.test(type) || SWEEP.test(sym) || (bare.test(sym) && (p == null || p === 1)) || (!sym && (CASH.test(name) || bare.test(name))) || (bare.test(type) && q == null);
    if (isCash) { if (v != null) out.push({ kind: 'cash', cur, v }); continue; }
    if (q == null || q === 0) { if (v) out.push({ kind: 'other', ...row, n: name || sym }); continue; }
    const each = n('each'), all = n('all'), cost = all != null ? Math.abs(all) * Math.sign(q) : each != null ? each * q * mult : null; if (p == null && v != null) row.p = Math.abs(v / q / mult);
    if (opt && !OTHER.test(type)) out.push({ kind: 'option', ...row, ...opt, mult, cost });
    else if (OTHER.test(type) || OPTION.test(type)) out.push({ kind: 'other', ...row, n: name || sym });
    else { const t = isIsin(sym) ? '' : ticker(sym); out.push(t || id || (!sym && name) ? { kind: 'share', ...row, t, id, n: name || more.name || '', cost } : { kind: 'other', ...row, n: name || sym }); }
  }
  return out;
}

const word = s => String(s ?? '').trim(), LONG = { january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12 };
/** The last day that a line names, as brokers in the US write it: 12/22/2026, 2026-12-22 or December 22, 2026. */
export function dayIn(s) {
  const all = [...String(s).matchAll(/(\d{4})[-/](\d\d)[-/](\d\d)|(\d{1,2})\/(\d{1,2})\/(\d{4})|([A-Za-z]{3,9})\.?[- ](\d{1,2}),?[- ](\d{4})/g)].map(m => (m[1] ? date(m[1], m[2], m[3]) : m[4] ? date(m[6], m[4], m[5]) : date(m[9], LONG[m[7].toLowerCase()] || MONTHS[m[7].slice(0, 3).toUpperCase()] || 0, m[8]))).filter(Boolean); return all.at(-1) || null;
}

/** The activity statement of Interactive Brokers: many tables in one file, each line starts with the name of its table. */
function interactive(rows) {
  const heads = {}, body = {}, put = (k, r) => (body[k] ||= []).push(r); for (const r of rows) { const k = word(r[0]); if (word(r[1]) === 'Header') { heads[k] = r; put(k, { head: r }); } else if (word(r[1]) === 'Data') put(k, { head: heads[k], row: r }); }
  const pick = (k, f) => (body[k] || []).filter(x => x.row && x.head).map(x => Object.fromEntries(x.head.map((c, i) => [plain(c), word(x.row[i])]))).filter(f), field = (k, name) => pick(k, x => x['field name'] === name)[0]?.['field value'] || '';
  const about = {}; for (const x of pick('Financial Instrument Information', x => x.symbol)) for (const s of x.symbol.split(',')) about[s.trim().toUpperCase()] = { name: x.description, isin: (x['security id'] || '').toUpperCase() };
  const base = field('Account Information', 'Base Currency'), rates = {}; for (const x of pick('Base Currency Exchange Rate', x => x.currency)) { const n = number(x.rate); if (n > 0) rates[x.currency.toUpperCase()] = n; }
  const out = [], open = (body['Open Positions'] || []).filter(x => x.row && x.head && /^(summary)?$/i.test(x.row[2]?.trim() || '') && !/total/i.test(x.row[2] || '')); for (const x of open) { const at = columns(x.head); if (at) out.push(...table([x.row], at, { cur: base, names: about })); }
  for (const x of pick('Cash Report', x => /^ending cash$/i.test(x['currency summary'] || '') && /^[A-Z]{3}$/.test(x.currency))) { const v = number(x.total); if (v) out.push({ kind: 'cash', cur: x.currency, v }); }
  return { broker: 'Interactive Brokers', day: dayIn(field('Statement', 'Period')), base, rates, rows: out, found: Boolean(body['Open Positions']) };
}

const separator = text => { const head = text.split(/\r?\n/).slice(0, 40), count = c => Math.max(...head.map(l => l.replace(/"[^"]*"/g, '').split(c).length)); return [',', ';', '\t'].map(c => [count(c), c]).sort((a, b) => b[0] - a[0])[0][1]; };
/** Bytes to text: UTF-8, UTF-16 with its mark, or the old Windows alphabet. */
export function decode(bytes) { const b = new Uint8Array(bytes); if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b); if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b); try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1252').decode(b); } }

const same = r => (r.kind === 'option' ? ['o', r.t, r.exp, r.put, r.K, r.mult] : [r.t || r.id || r.n.toUpperCase()]).concat(r.cur).join('|');
/** The same share in several accounts is one position. Its cost is known only when every part has one. */
function merge(rows) {
  const by = new Map(), rest = []; for (const r of rows) { if (r.kind !== 'share' && r.kind !== 'option') { rest.push(r); continue; } const k = same(r), o = by.get(k); if (!o) { by.set(k, { ...r }); continue; } o.q += r.q; o.v = o.v == null || r.v == null ? null : o.v + r.v; o.cost = o.cost == null || r.cost == null ? null : o.cost + r.cost; o.id ||= r.id; o.n ||= r.n; }
  return { held: [...by.values()].filter(r => Math.abs(r.q) > 1e-9), rest };
}
/**
 * A file of positions: { broker, day, base, rates, shares, options, cash, other } or { error }.
 * `cash` is one sum for each currency. `other` counts what this page cannot follow: bonds, futures, coins.
 */
export function readPositions(text) {
  const s = String(text ?? ''); if (/^PK\x03\x04/.test(s)) return { error: 'This is an Excel file. Open it and save it as CSV, or copy the table and paste it here.' }; if (/^%PDF/.test(s)) return { error: 'This is a PDF. Download the positions as CSV instead.' };
  const rows = parseCsv(s, separator(s)); let got = null;
  if (rows.some(r => word(r[1]) === 'Header' && r.length > 3) && rows.some(r => word(r[1]) === 'Data')) { got = interactive(rows); if (!got.found) return { error: 'This statement has no list of open positions. Choose the activity statement, which has one.' }; }
  else {
    const heads = rows.map((r, i) => [i, r.length > 1 && columns(r)]).filter(x => x[1]); if (!heads.length) return { error: 'No list of positions was found. The table needs a column for the symbol and one for the quantity.' };
    if (heads.some(([i]) => rows[i].flatMap(names).some(n => TRADES.includes(n)))) return { error: 'This file lists trades. The page needs the file with what you hold now, usually called Positions or Holdings.' };
    const first = rows[heads[0][0]], cells = rows.slice(heads[0][0] + 1).flat(), about = rows.filter((r, i) => i < heads[0][0] || (r.filter(c => word(c)).length === 1 && r.length === 1)).flat().join(' '), all = [first, ...rows].flat().join(' '), eur = /€|\bEUR\b/.test(all) && !/\$/.test(all), comma = commas(cells.map(word));
    const has = n => first.some(c => names(c).includes(n)), broker = has('average cost basis') && has('account name') ? 'Fidelity' : has('mkt val (market value)') || /cash & cash investments/i.test(all) ? 'Schwab' : '';
    got = { broker, day: dayIn(about), base: '', rates: {}, rows: heads.flatMap(([i, at], k) => table(rows.slice(i + 1, heads[k + 1]?.[0] ?? rows.length), at, { cur: eur ? 'EUR' : 'USD', comma })) };
  }
  const { held, rest } = merge(got.rows), cash = {}; for (const r of rest) if (r.kind === 'cash') cash[r.cur] = (cash[r.cur] || 0) + r.v;
  const strip = ({ kind, ...r }) => r, out = { broker: got.broker, day: got.day, base: got.base, rates: got.rates, shares: held.filter(r => r.kind === 'share').map(strip), options: held.filter(r => r.kind === 'option').map(strip), cash, other: rest.filter(r => r.kind === 'other').map(r => ({ n: r.n, v: r.v, cur: r.cur })) };
  return out.shares.length || out.options.length ? out : { error: 'The table was found, but no line in it is a share or an option.' };
}
