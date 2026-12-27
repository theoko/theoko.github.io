// The file of positions that a broker lets its customers download: which shares, options and cash it lists. No DOM here.
// It keeps the symbol, the number, the prices and the cost. Account numbers and names of people are never read out of the file.
import { parseCsv } from '../assets/lib/csv.js';

const COLUMNS = {
  symbol: ['symbol', 'ticker', 'ticker symbol', 'symbol/isin', 'symbol/cusip', 'stock symbol', 'stock ticker', 'συμβολο', 'κωδικος'],
  name: ['description', 'investment name', 'name', 'product', 'company', 'company name', 'security', 'security name', 'security description', 'holding', 'instrument', 'περιγραφη', 'τιτλος', 'ονομα', 'ονομασια', 'μετοχη', 'εταιρεια', 'προιον'],
  isin: ['isin', 'security id'],
  q: ['quantity', 'qty', 'shares', 'units', 'position', 'open quantity', 'number of shares', 'no. of shares', 'ποσοτητα', 'τεμαχια', 'μεριδια', 'αριθμος μετοχων', 'μετοχες', 'amount'],
  p: ['last price', 'close price', 'share price', 'current price', 'market price', 'mark price', 'closing price', 'closing', 'last', 'price', 'τρεχουσα τιμη', 'τελευταια τιμη', 'τιμη κλεισιματος', 'κλεισιμο', 'τιμη'],
  v: ['current value', 'market value', 'mkt val', 'total value', 'position value', 'value', 'local value', 'τρεχουσα αξια', 'αξια θεσης', 'αποτιμηση', 'αξια'],
  each: ['average cost basis', 'average cost', 'avg cost', 'cost price', 'average price', 'avg price', 'avg. price', 'price paid', 'cost per share', 'cost/share', 'unit cost', 'purchase price', 'buy price', 'open price', 'μεση τιμη κτησης', 'μεση τιμη αγορας', 'μεση τιμη', 'τιμη κτησης', 'τιμη αγορας'],
  all: ['cost basis total', 'cost basis', 'total cost', 'cost', 'συνολικο κοστος', 'αξια κτησης', 'κοστος κτησης', 'κοστος'],
  cur: ['currency', 'ccy', 'currencyprimary', 'currency primary', 'νομισμα'],
  type: ['security type', 'asset category', 'asset class', 'asset type', 'type', 'ειδος', 'κατηγορια'],
  mult: ['mult', 'multiplier'],
};
const TRADES = ['action', 'side', 'transaction type', 'trade date', 'run date', 'buy/sell', 'date/time', 't. price', 'order type', 'trans code', 'activity date', 'process date', 'settle date', 'settlement date', 'transaction date'], WHEN = /\b(date|time|datetime)\b|ημερομηνια/, DEAL = /^(αγορ[αά]|π[ωώ]ληση|buy|sell|bought|sold)( ?[-–] ?\w+| to (open|close))?$/i, SIDE = /^(?:(?:trans(?:action)?|trade|order|activity|action|event) )?(?:type|code|side)$|^(?:transaction|activity|operation|direction|event)$|^(?:πραξη|κινηση|ειδος(?: πραξης| κινησης)?|τυπος)$/, PAID = /^(?:(?:pay(?:ment|able)?|ex|ex-dividend|posted|posting|record|booking|value) )?date$|^ημερομηνια$/;
const word = s => String(s ?? '').trim();
const plain = s => String(s ?? '').replace(/\u00a0/g, ' ').trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[$€£#]/g, '').replace(/\s+/g, ' ').trim();
/** A heading such as "Qty (Quantity)" counts under both of its names. */
const names = s => { const x = plain(s).slice(0, 80), m = x.match(/^(.*?)\s*\((.+)\)$/); return m ? [x, m[1].trim(), m[2].trim()] : [x]; };
/** Which column holds what, or null when the row is no heading of a list of positions. */
export function columns(row) {
  const has = row.map(names), at = {}, used = new Set();
  for (const [k, list] of Object.entries(COLUMNS)) for (const n of list) { const i = has.findIndex((x, j) => !used.has(j) && x.includes(n)); if (i >= 0) { at[k] = i; used.add(i); break; } }
  return at.q != null && (at.symbol != null || at.isin != null || at.name != null) && (at.p != null || at.v != null || at.symbol != null) ? at : null;
}
const KNOWN = new Set([...Object.values(COLUMNS).flat(), ...TRADES]);
/** Words in two cells at least and no number, as in the heading of any table. And one that names columns, such as "Symbol, Description, P/L Open". */
const words = r => r.filter(c => word(c)).length > 1 && !r.some(c => /\d/.test(c) && !/\p{L}/u.test(c)), another = r => words(r) && r.filter(c => names(c).some(n => KNOWN.has(n))).length > 1;

const NOTHING = /^(--?|n\/?a|null|none)?$/i, ROUNDED = /\d ?(?:k|mm?|bn|mn|mio|mln|mrd|tsd)(?!\p{L})|\db(?!\p{L})/iu;
/** How a number is written when the point is the decimal sign, and when the comma is. Thousands stand in groups of three, in India as 18,75,000. */
const POINT = /^(?:\d+|[1-9]\d{0,2}([,'’ ])\d{3}(?:\1\d{3})*|[1-9]\d?(?:,\d\d)+,\d{3})?(?:\.\d+)?$/, COMMA = /^(?:\d+|[1-9]\d{0,2}([.'’ ])\d{3}(?:\1\d{3})*)?(?:,\d+)?$/;
/**
 * What a cell says under each of the two signs: [1234, 1.234] for "1,234", and [null, 30.5] for "30,5", which is no number with points. Undefined for a cell without a digit.
 * Money, units and punctuation around the number do not count: "7.628,05 kr.", "12.5 shs.", "12.25,", and neither do the letters that German exchanges put behind a price: "90,50 b", "90,50 -T". A dash behind the decimal sign stands for two zeros: "8.400,-", "2'865.-". Any other dash before or behind the number is a minus: "-C$290.00", "4.200,00- €", "3.000,00 €-". Two numbers in one cell are none, and neither is a rounded one such as 1.2M.
 */
function ways(s) {
  let x = word(s); if (NOTHING.test(x) || !/\d/.test(x)) return; if (x.length > 80) return [null, null]; x = x.replace(/\s+/g, ' ').replace(/[´`]/g, "'"); const finite = n => (Number.isFinite(n) ? n : null);
  const tiny = /^([-+−]?\d+)(?:([.,])(\d+))?(e[-+]\d{1,3})$/i.exec(x); if (tiny) { const n = finite(Number(`${tiny[1].replace('−', '-')}.${tiny[3] || 0}${tiny[4]}`)); return [tiny[2] === ',' ? null : n, tiny[2] === '.' ? null : n]; }
  const m = !ROUNDED.test(x) && /^(\D*?)([.,]?\d(?:[\d.,'’ ]*\d)?)(\D*)$/.exec(x.replace(/(\d ?)[-−–]\p{L}(?!\p{L})/gu, '$1 ').replace(/\p{L}+(?:\.|-(?=\$))?/gu, ' ').replace(/([.,]) ?[-−–—]{1,2}(?=\D*$)/, '$100')); if (!m) return [null, null];
  const minus = /[-−–]/.test(m[1]) || /^[-−–]|[-−–]\s*$/.test(m[3]) || (/\(\D*$/.test(m[1]) && /^[^(]*\)/.test(m[3])), read = (rule, groups) => { const n = rule.test(m[2]) ? finite(Number(m[2].replace(groups, '').replace(',', '.'))) : null; return minus && n ? -n : n; };
  return [read(POINT, /[,'’ ]/g), read(COMMA, /[.'’ ]/g)];
}
/** A number as brokers write it: $1,234.50, (12.00), 1.234,50, 1'234.5. Null when there is none. `comma` says that the comma is the decimal sign where the number stands. It counts only for a number such as 1,234, which can be read in two ways. */
export const number = (s, comma = false) => pick(ways(s), comma);
const pick = (read, comma) => (comma ? read?.[1] ?? read?.[0] : read?.[0] ?? read?.[1]) ?? null;
/** Which of the two is the decimal sign, as the ways to read some cells show it: true for the comma, false for the point, null when nothing tells or both do. */
const agree = list => (list.length && list.every(x => x === list[0]) ? list[0] : null), shown = read => agree(read.filter(x => x && (x[0] == null) !== (x[1] == null)).map(x => x[0] == null));

/** The same for the cells of a file: true for the comma, false for the point, null when nothing tells. */
export const decimalSign = cells => shown(cells.map(ways));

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

const CASH = /^(cash (&|and|balance|equivalent|investment|sweep).*|pending activity|.*\bmoney market\b.*)$/i, SWEEP = /\*\*$|^(SPAXX|FDRXX|FZFXX|FCASH|SPRXX|FZDXX|SWVXX|SNAXX|SNVXX|SNOXX|SNSXX|VMFXX|VMRXX|TIMXX)$/, OTHER = /crypto|bond|fixed|treasur|certificate|^cds?$|future|forex|warrant|\bbill\b|\bnote\b/i, OPTION = /option|^(put|call)s?$/i, TOTAL = /^(?:(?:account|positions?|grand|portfolio|sub|overall)[ -]?)?totals?(?!\p{L})|^(?:sum|summe|gesamt|gesamtsumme|insgesamt|somme|totale|suma|σ[ύυ]νολο)(?!\p{L})/iu;
/** Money and no share, in the column of the symbol next to a name such as "Total stocks". */
const MONEY = /^(?:USD|EUR|GBP|CHF|JPY|CAD|AUD|NZD|SEK|NOK|DKK|PLN|CZK|HUF|RON|TRY|ILS|HKD|SGD|CNY|INR|KRW|TWD|BRL|MXN|ZAR)$/;
export const isIsin = s => /^[A-Z]{2}[A-Z0-9]{9}\d$/.test(s);
/** The symbol of a share in Athens, written in Greek letters. No list from the SEC knows it, so the line goes by its name. */
const ATHENS = /^[Α-ΩΆΈΉΊΌΎΏ]{2,8}$/u;
const ticker = s => (/^[A-Z]{1,6}(?:[ ./-][A-Z]{1,3})?$/.test(s) ? s.replace(/[ ./]/, '-') : '');

const NUMBERS = ['q', 'p', 'v', 'each', 'all', 'mult'];
/** DEGIRO writes the currency into the column of the value and the value into the column after it. */
const moved = (r, at) => at.v != null && /^[A-Z]{3}$/.test(word(r[at.v])), cellOf = (r, at, k) => (at[k] == null ? '' : word(r[at[k] + (k === 'v' && moved(r, at) ? 1 : 0)]));
/** The ways to read each number of a table, one list for each of its columns. */
const amounts = ({ at, rows }) => NUMBERS.map(k => rows.map(r => ways(cellOf(r, at, k))));
/**
 * Which sign is the decimal one in the column `k` when its own numbers can be read in two ways, by the sum of each line: ten shares at “3,845” that are worth 38.45 cost 3.845 each.
 * Null when no line tells. A price in pence or in another currency is not near the value either way, so it decides nothing.
 */
const bySum = (cols, k) => { const [Q, P, V] = cols, near = x => x > 1 / 3 && x < 3, plainly = z => !z || z[0] == null || z[1] == null || z[0] === z[1], ask = i => { const q = plainly(Q[i]) ? pick(Q[i]) : null, two = k === 'p' ? P[i] : V[i], known = k === 'p' ? V[i] : P[i]; if (!q || plainly(two) || !known || !plainly(known)) return null; const w = pick(known), [a, b] = two.map(x => near(Math.abs(k === 'p' ? (q * x) / w : x / (q * w)))); return a === b ? null : b; }; return agree(Q.map((_, i) => ask(i)).filter(x => x != null)); };
/** Words of the name of a fund. "Total World Stock Index Fund" without a symbol is one when its price times its number is its value. */
const FUND = /\b(?:index|fund|etf|trust|return|energies|ucits|admiral|investor)\b/i;
/** One of the purchases that a share is made of, on a line of its own below it. */
const LOT = /^(?:tax )?(?:lot|tranche|παρτ[ιί]δα)(?: ?(?:no\.?|nr\.?|#))? ?\d+$/i;
/** The names under which cash in a currency is listed. */
const COIN = /\b(?:cash|currency|dollars?|euros?|pounds? sterling|swiss francs?|yen|krona|kroner?)\b|ευρ[ωώ]|μετρητ[αά]/iu;
/**
 * What the lines under one heading say. A column shows by itself which sign is the decimal one, else the other numbers of the table do, else the file: `sign`. When nothing tells, `usual` counts.
 * `heard` keeps what a person should know: the numbers that can be read in two ways, the lines that are left out, and in a table with commas between the cells a line that has more of them than its heading, because a comma may stand inside a number there.
 */
function table({ at, head = [], rows, cols }, { cur: base = '', sign = null, usual = false, names: known = {}, sep = '', heard }) {
  let wide = head.length; while (wide && !word(head[wide - 1])) wide--;
  const most = shown(cols.flat()) ?? sign, own = Object.fromEntries(NUMBERS.map((k, i) => [k, shown(cols[i]) ?? ((k === 'p' || k === 'v') && cols[i].some(Boolean) ? bySum(cols, k) : null) ?? most])), out = [], leave = (n, s, why = 'Left out, because the number cannot be read') => (heard.left[why] ||= []).push(`${n.slice(0, 40)} “${s.slice(0, 40)}”`);
  for (const [i, r] of rows.entries()) {
    const cell = k => cellOf(r, at, k), sym = cell('symbol').toUpperCase(), name = cell('name'), type = cell('type'), given = cols[0][i], more = known[sym] || {}, id = [cell('isin').toUpperCase(), sym, more.isin || ''].find(isIsin) || '';
    // SUM was the ticker of a company until February 2025, so a line that could have one does not go without a word.
    if (given && TOTAL.test(sym) && /^(?!TOTAL)[A-Z]{1,6}$/.test(cell('symbol'))) leave(sym, cell('q'), 'Left out, because it looks like the sum of the list');
    // "Total World Stock ETF" is a name. "Total" and "Total USD" are none, whatever stands next to them, and neither is "Total APPLE INC" next to the lots of that share, or a line without a price where the others have one.
    const same = o => ['symbol', 'isin'].some(k => cell(k) && cell(k).toUpperCase() === cellOf(o, at, k).toUpperCase()), other = (o, j) => { const s = cellOf(o, at, 'name'); return j !== i && s !== name && (j < i || !TOTAL.test(s)) && same(o); };
    const [w, x, y] = [cols[0][i], cols[1][i], cols[2][i]].map(z => pick(z, most ?? usual)), fund = w && x && y && FUND.test(name) && Math.abs(w * x - y) <= Math.abs(y) * 0.02;
    if ((LOT.test(name) || LOT.test(cell('symbol'))) && given && out.at(-1)?.kind === 'share') continue;
    const sum = !fund && TOTAL.test(name) && (!given || !(id || ticker(sym)) || MONEY.test(sym) || /^\P{L}*(?:\p{Lu}{3}\P{L}*)?$/u.test(name.replace(TOTAL, '')) || (!cols[1][i] && cols[1].some(Boolean)) || rows.some(other)); if (TOTAL.test(sym) || sum || (!sym && !name && !cell('isin'))) continue;
    if (sep === ',' && given && (sym ? id || ticker(sym) || option(sym) : name) && r.length > head.length && !r.some(c => /\d,\d/.test(c)) && r.slice(Math.max(wide, moved(r, at) ? at.v + 2 : 0)).some(c => /^\s*[-+−($€£]*\s*\d/.test(c) && !/^\s+(?:19|20)\d\d(?![\d.,])|\d[:/-]\d/.test(c))) heard.cut.push(r.join(','));
    const n = k => { const w = cols[NUMBERS.indexOf(k)][i]; if (w && own[k] == null && w[0] != null && w[1] != null && w[0] !== w[1]) heard.two.push([cell(k), ...w]); return pick(w, own[k] ?? usual); };
    const cur = (cell('cur') || (moved(r, at) ? word(r[at.v]) : '') || base).toUpperCase(), q = n('q'), p = n('p');
    let v = n('v'); const row = { cur, q, p, v }, opt = option(sym) || option(name), mult = n('mult') || (opt ? 100 : 1); if (v == null && q != null && p != null) row.v = v = q * p * mult;
    // "Cash" alone can be the ticker of a company, and in Fidelity's file the kind of account that holds a share.
    const bare = /^cash$/i, isCash = CASH.test(sym) || CASH.test(type) || SWEEP.test(sym) || (bare.test(sym) && (p == null || p === 1)) || (MONEY.test(sym) && !id && q != null && ((p === 1 && (v == null || Math.abs(v - q) < 0.01)) || (COIN.test(name) && !/\b(?:etf|fund|trust|shares?)\b/i.test(name)))) || (!sym && (CASH.test(name) || bare.test(name))) || (bare.test(type) && q == null);
    if (isCash) { v ??= p == null ? q : null; if (MONEY.test(sym) && at.cur == null && !moved(r, at) && q != null && v != null && Math.abs(v - q) < 0.01) { out.push({ kind: 'cash', cur: sym, v }); continue; } const s = [cell('v'), cell('q')].find(x => /\d/.test(x)); if (v != null) out.push({ kind: 'cash', cur, v }); else if (s) leave(sym || name, s); continue; }
    if (q == null || q === 0) { const named = q == null && !!(given || (/\S/.test(cell('q')) && !NOTHING.test(cell('q')) && !another(r) && (id || (sym && ticker(cell('symbol')))))); if (named) leave(sym || name, cell('q'), v ? 'Only in the total, because the number cannot be read' : undefined); if (v) out.push({ kind: 'other', ...row, n: name || sym, ...(named && { named }) }); continue; }
    const each = n('each'), all = n('all'), cost = all != null ? Math.abs(all) * Math.sign(q) : each != null ? each * q * mult : null; if (p == null && v != null) row.p = Math.abs(v / q / mult);
    if (opt && !OTHER.test(type)) out.push({ kind: 'option', ...row, ...opt, mult, cost });
    else if (OTHER.test(type) || OPTION.test(type)) out.push({ kind: 'other', ...row, n: name || sym });
    else { const t = isIsin(sym) ? '' : ticker(sym); out.push(t || id || (!sym && name) || ATHENS.test(sym) ? { kind: 'share', ...row, t, id, n: name || more.name || (ATHENS.test(sym) ? sym : ''), cost } : { kind: 'other', ...row, n: name || sym }); }
  }
  return out;
}

const LONG = { january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12 };
/** The last day that a line names, as brokers in the US write it: 12/22/2026, 2026-12-22 or December 22, 2026. */
export function dayIn(s) {
  const all = [...String(s).matchAll(/(\d{4})[-/](\d\d)[-/](\d\d)|(\d{1,2})\/(\d{1,2})\/(\d{4})|([A-Za-z]{3,9})\.?[- ](\d{1,2}),?[- ](\d{4})/g)].map(m => (m[1] ? date(m[1], m[2], m[3]) : m[4] ? date(m[6], m[4], m[5]) : date(m[9], LONG[m[7].toLowerCase()] || MONTHS[m[7].slice(0, 3).toUpperCase()] || 0, m[8]))).filter(Boolean); return all.at(-1) || null;
}

/** The activity statement of Interactive Brokers: many tables in one file, each line starts with the name of its table. */
function interactive(rows, sep, heard) {
  const heads = {}, body = {}, put = (k, r) => (body[k] ||= []).push(r); for (const r of rows) { const k = word(r[0]); if (word(r[1]) === 'Header') { heads[k] = r; put(k, { head: r }); } else if (word(r[1]) === 'Data') put(k, { head: heads[k], row: r }); }
  const lines = (k, f) => (body[k] || []).filter(x => x.row && x.head).map(x => Object.fromEntries(x.head.map((c, i) => [plain(c), word(x.row[i])]))).filter(f), field = (k, name) => lines(k, x => x['field name'] === name)[0]?.['field value'] || '';
  const about = {}; for (const x of lines('Financial Instrument Information', x => x.symbol)) for (const s of x.symbol.split(',')) about[s.trim().toUpperCase()] = { name: x.description, isin: (x['security id'] || '').toUpperCase() };
  const open = (body['Open Positions'] || []).filter(x => x.row && x.head && /^(summary)?$/i.test(x.row[2]?.trim() || '') && !/total/i.test(x.row[2] || '')), lists = [...new Set(open.map(x => x.head))].map(head => ({ at: columns(head), head, rows: open.filter(x => x.head === head).map(x => x.row) })).filter(x => x.at).map(x => ({ ...x, cols: amounts(x) }));
  const cash = lines('Cash Report', x => /^ending cash$/i.test(x['currency summary'] || '') && /^[A-Z]{3}$/.test(x.currency)), worth = lines('Base Currency Exchange Rate', x => x.currency);
  // Excel in Europe saves the statement again with its own signs: 1,234 between semicolons.
  const usual = sep === ';', rate = shown(worth.map(x => ways(x.rate))), sign = shown([...lists.flatMap(x => x.cols.flat()), ...[...cash.map(x => x.total), ...worth.map(x => x.rate)].map(ways)]), base = field('Account Information', 'Base Currency'), rates = {};
  for (const x of worth) { const n = number(x.rate, rate ?? sign ?? usual); if (n > 0) rates[x.currency.toUpperCase()] = n; }
  const out = lists.flatMap(x => table(x, { cur: base, sign, usual, names: about, heard })); for (const x of cash) { const v = number(x.total, sign ?? usual); if (v) out.push({ kind: 'cash', cur: x.currency, v }); }
  return { broker: 'Interactive Brokers', day: dayIn(field('Statement', 'Period')), base, rates, rows: out, found: Boolean(body['Open Positions']) };
}

/** The sign between the cells: the one that makes some line the heading of a list of positions. Only without such a line is it the one that stands there most, because numbers such as 30,5 have commas too. */
const separator = text => {
  const lines = text.split(/\r?\n/), count = c => Math.max(...lines.slice(0, 40).map(l => l.replace(/"[^"]*"/g, '').split(c).length));
  return ['\t', ';', ','].find(c => lines.some(l => l.includes(c) && columns(parseCsv(l, c)[0] || []))) || [',', ';', '\t'].map(c => [count(c), c]).sort((a, b) => b[0] - a[0])[0][1];
};
const LINE = /^([A-Za-z][A-Za-z.\-/]{0,7})(,+(?=[-−]?[\d.'’]+$)|[\s,;:]*[\s;:][\s,;:]*)([-−]?[\d.,'’]+)$/;
/** A line such as "AAPL 30,5," in its parts, or null. "Dec 22,2026" is a day. In "AAPL,30,5" nobody can tell which comma is which. A quantity below zero counts only with `below`: in "AAPL -30" the dash can be there to look nice. */
const bare = (l, below) => { const x = l.trim(), m = x.length < 80 && LINE.exec(x.replace(/[\s.,;]+$/, '')); return m && number(m[3]) != null && (below || /^[^-−]/.test(m[3])) && !((MONTHS[m[1].toUpperCase()] || LONG[m[1].toLowerCase()]) && /^\d{1,2},(?:19|20)\d\d$/.test(m[3])) ? m : null; };
/** Whether a line only names the two parts, as in "Symbol, Quantity". */
const titled = l => { const c = l.trim().slice(0, 80).split(/\s*[\t;:,]\s*/).filter(Boolean), at = columns(c.length === 1 ? c[0].split(/\s+/) : c); return Boolean(at) && at.symbol === 0 && at.q === 1 && Object.keys(at).length === 2; };
/** What somebody types or pastes: a table as it is, and bare lines with a heading of ours, also when they have one of their own. */
export function pasted(text) {
  const lines = text.split(/\r?\n/).filter(l => l.trim()), own = lines.length > 1 && titled(lines[0]), list = (own ? lines.slice(1) : lines).map(l => bare(l, own)); if (!list.length || !list.every(Boolean)) return text.replace(/^\s*\n/, '').trimEnd();
  const c = list.every(m => m[2].includes(';')) ? ';' : '\t'; return `Symbol${c}Quantity\n` + list.map(m => m[1] + c + m[3]).join('\n');
}
/** Why a text without a heading is no list: the first of its typed lines that is no symbol with one quantity. */
const odd = text => { const l = text.split(/\r?\n/).filter(x => x.trim()), x = l.length < 2000 && (/^\s*[A-Za-z][A-Za-z.\-/]{0,7}[\s,;:]+[-−]?\d/.test(l[0]) || l.some(x => bare(x))) && l.find(x => !bare(x)), it = x && `“${x.trim().slice(0, 60)}”`; return x ? (bare(x, true) ? `The quantity in ${it} is below zero. If you sold these shares short, write “Symbol, Quantity” as the first line.` : `This line is no symbol with one quantity: ${it}. Write it like AAPL 30.5.`) : 'The table needs a column for the symbol and one for the quantity.'; };
/** Bytes to text: UTF-8, UTF-16 with its mark, or the old Windows alphabet. */
export function decode(bytes) { const b = new Uint8Array(bytes); if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b); if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b); try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1252').decode(b); } }

const same = r => (r.kind === 'option' ? ['o', r.t, r.exp, r.put, r.K, r.mult] : [r.t || r.id || r.n.toUpperCase()]).concat(r.cur).join('|');
/** The same share in several accounts is one position. Its cost is known only when every part has one. */
function merge(rows) {
  const by = new Map(), rest = []; for (const r of rows) { if (r.kind !== 'share' && r.kind !== 'option') { rest.push(r); continue; } const k = same(r), o = by.get(k); if (!o) { by.set(k, { ...r }); continue; } o.q += r.q; o.v = o.v == null || r.v == null ? null : o.v + r.v; o.cost = o.cost == null || r.cost == null ? null : o.cost + r.cost; o.id ||= r.id; o.n ||= r.n; }
  return { held: [...by.values()].filter(r => Math.abs(r.q) > 1e-9), rest };
}
/** A list of payments, such as dividends: a day next to an amount, and no price. */
const pays = ({ at, head }) => head.flatMap(names).some(x => PAID.test(x)) && names(head[at.q]).includes('amount') && at.p == null;
/**
 * A list of trades: one of their headings, or a day and a column such as "Type" that says "Buy" or "SELL - MARKET" with every quantity. A plan or an opinion that says Buy makes no trade.
 * `first` is for a list that has none of what you hold above it. Open positions can say "Buy" too, with the day they were opened, so one of its lines has to say more: that something was sold, or "BUY - MARKET".
 */
const deals = ({ at, head, rows }, first = false) => {
  const n = head.flatMap(names), held = n.some(x => WHEN.test(x)) ? rows.filter(r => number(r[at.q]) != null) : [];
  // Below the holdings a day next to an amount is a payment, such as a dividend, and one line that says Buy or Sell tells what the others are.
  if (!first && held.length && (pays({ at, head }) || head.some((c, i) => names(c).some(x => SIDE.test(x)) && held.some(r => DEAL.test(word(r[i])))))) return true;
  return n.some(x => TRADES.includes(x)) || (held.length > 0 && head.some((c, i) => { const said = names(c).some(x => SIDE.test(x)) ? held.map(r => word(r[i])).filter(s => DEAL.test(s)) : []; return said.length > held.length * 0.8 && (!first || said.some(s => !/^(buy|bought)$/i.test(s))); }));
};
/** What a person should know about the reading: which way a number was read when nothing told, and what is missing. */
function told({ two, left, trades, cut, inside }, usual) {
  const out = [], title = head => `“${head.map(word).filter(Boolean).slice(0, 5).join(', ').slice(0, 80)}”`; if (two.length) { const [x, p, c] = two[0], point = Math.abs(p) < Math.abs(c), other = Math.abs(usual ? p : c), decimal = point !== usual; out.push(`In “${x}” the ${point ? 'point' : 'comma'} was read as ${decimal ? 'the decimal sign' : 'a sign for thousands'}, because nothing else shows what it means. ${decimal ? `If it marks thousands, write ${other}.` : `If it is the decimal sign, write ${other.toFixed(3).replace('.', usual ? ',' : '.')}.`}`); }
  if (cut.length) out.push(`${cut.length > 1 ? `${cut.length} lines have more cells than the heading, such as` : 'This line has more cells than the heading:'} “${cut[0].slice(0, 80)}”. If a comma stands inside a number, put that number in quotes, or paste the table out of the sheet itself.`);
  if (inside) out.push(`Another heading stands among the lines: ${title(inside)}. What is below it was read like the lines above it.`);
  for (const [why, l] of Object.entries(left)) out.push(`${why}: ${l.slice(0, 3).join(', ')}${l.length > 3 ? ` and ${l.length - 3} more` : ''}.`);
  const lines = new Map(); for (const { head, n, paid } of trades) { const k = (paid ? 'p' : 't') + title(head); lines.set(k, (lines.get(k) || 0) + n); }
  for (const [s, n] of lines) if (n) out.push(`Left out, because it looks like a list of ${s[0] === 'p' ? 'payments' : 'trades'}: ${n} ${n === 1 ? 'line' : 'lines'} under ${s.slice(1)}.`); return out;
}
/**
 * A file of positions: { broker, day, base, rates, shares, options, cash, other, notes } or { error }.
 * `cash` is one sum for each currency. `other` counts what this page cannot follow: bonds, futures, coins. `notes` are sentences for the person who opened it.
 */
export function readPositions(text) {
  const s = String(text ?? ''); if (/^PK\x03\x04/.test(s)) return { error: 'This is an Excel file. Open it and save it as CSV, or copy the table and paste it here.' }; if (/^%PDF/.test(s)) return { error: 'This is a PDF. Download the positions as CSV instead.' };
  const sep = separator(s), rows = parseCsv(s, sep), usual = sep === ';', heard = { two: [], left: {}, trades: [], cut: [], inside: null }; let got = null;
  if (rows.some(r => word(r[1]) === 'Header' && r.length > 3) && rows.some(r => word(r[1]) === 'Data')) { got = interactive(rows, sep, heard); if (!got.found) return { error: 'This statement has no list of open positions. Choose the activity statement, which has one.' }; }
  else {
    const heads = rows.map((r, i) => [i, r.length > 1 && columns(r)]).filter(x => x[1]), all = heads.map(([i, at], k) => ({ i, at, head: rows[i], rows: rows.slice(i + 1, heads[k + 1]?.[0] ?? rows.length) })); if (!all.length) return { error: `No list of positions was found. ${odd(s)}` }; const { i: top, head: first } = all[0];
    // Vanguard writes the trades below the holdings. In any other order, and next to a table of another kind, such as dividends or what was sold, nobody knows what belongs to what.
    const end = all.findIndex((x, k) => deals(x, !k || String(x.head) === String(first))), lists = (end < 0 ? all : all.slice(0, end)).map(x => ({ ...x, cols: amounts(x) })), trades = all.slice(lists.length), known = new Set(heads.map(x => x[0])); if (!lists.length || !trades.every(x => deals(x)) || (trades.length && (lists.length > 1 || names(first[all[0].at.q]).includes('amount') || first.flatMap(names).some(x => WHEN.test(x)) || rows.some((r, i) => i > top && !known.has(i) && words(r))))) return { error: 'This file lists trades. The page needs the file with what you hold now, usually called Positions or Holdings.' };
    heard.trades = trades.map(({ at, head, rows }) => ({ head, n: rows.filter(r => { const who = cellOf(r, at, 'symbol') || cellOf(r, at, 'isin') || cellOf(r, at, 'name'); return who && !TOTAL.test(who) && ways(cellOf(r, at, 'q')); }).length, paid: pays({ at, head }) }));
    // Without trades everything below a heading is read, also behind a second heading that names no quantity: in the lots that Fidelity opens under a share it is only a line between.
    for (const { at, rows: l, cols: [n] } of lists) {
      const first = n.findIndex(Boolean), last = n.length - 1 - [...n].reverse().findIndex(Boolean);
      heard.inside ||= l.find((r, i) => { const q = cellOf(r, at, 'q'); return first >= 0 && i > first && i < last && /\p{L}/u.test(q) && !/\d/.test(q) && word(r[at.symbol ?? at.isin ?? at.name]) && !names(q).some(x => COLUMNS.q.includes(x)) && another(r); });
    }
    const about = rows.filter((r, i) => i < top || (!trades.length && r.filter(c => word(c)).length === 1 && r.length === 1)).flat().join(' '), every = [first, ...rows].flat().join(' ');
    // A line for euros that cost something other than 1 stands in a list in another currency.
    const foreign = new Set(lists.flatMap(x => x.rows.filter((r, i) => word(r[x.at.symbol]) === 'EUR' && x.cols[1][i] && pick(x.cols[1][i]) !== 1))), eur = /€|\bEUR\b/.test(foreign.size ? rows.filter(r => !foreign.has(r)).flat().join(' ') : every) && !/\$/.test(every);
    // Numbers in other columns count only when they show that they are some: 4,50% and +1,20, but not a time such as 15.30. A comma may also stand alone: 12,50.
    const bare = rows.slice(top + 1).flat().filter(c => !/\p{L}/u.test(c)), sign = shown(lists.flatMap(x => x.cols.flat())) ?? shown(bare.filter(c => /^\s*[-+−(]|[%$€£]/.test(c)).map(ways)) ?? (shown(bare.map(ways)) || null);
    const has = n => first.some(c => names(c).includes(n)), broker = has('average cost basis') && has('account name') ? 'Fidelity' : has('mkt val (market value)') || /cash & cash investments/i.test(every) ? 'Schwab' : '';
    got = { broker, day: dayIn(about), base: '', rates: {}, rows: lists.flatMap(x => table(x, { cur: eur ? 'EUR' : 'USD', sign, usual, sep, heard })) };
  }
  const { held, rest } = merge(got.rows), cash = {}; for (const r of rest) if (r.kind === 'cash') cash[r.cur] = (cash[r.cur] || 0) + r.v;
  const strip = ({ kind, ...r }) => r, out = { broker: got.broker, day: got.day, base: got.base, rates: got.rates, shares: held.filter(r => r.kind === 'share').map(strip), options: held.filter(r => r.kind === 'option').map(strip), cash, other: rest.filter(r => r.kind === 'other').map(r => ({ n: r.n, v: r.v, cur: r.cur, ...(r.named && { named: true }) })), notes: told(heard, usual) };
  return out.shares.length || out.options.length ? out : { error: ['The table was found, but no line in it is a share or an option.', ...told({ ...heard, two: [] }, usual)].join(' ') };
}
