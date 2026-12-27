// The tables of a spreadsheet or a CSV file, with what each column holds: numbers with their unit, days, months, names, yes and no. No DOM and no network.
import { plain } from '../assets/lib/alike.js';
import { parseCsv } from '../assets/lib/csv.js';

const flat = s => String(s ?? '').replace(/\s+/g, ' ').trim();
/** The months, by the letters that every form of their name begins with, in English and in Greek. */
const MONTHS = ['jan|ιαν', 'feb|φεβ', 'mar(?:ch)?(?![a-z])|μαρτ|μαρ(?![α-ω])', 'apr|απρ', 'may(?![a-z])|μαι|μαη(?![α-ω])|μαησ', 'jun|ιουν', 'jul|ιουλ', 'aug|αυγ', 'sep|σεπ', 'oct|οκτ', 'nov|νοε', 'dec|δεκ(?!α)'].map(x => new RegExp(`^(?:${x})`)), LONG = /^(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|[α-ω]+)$/;
/** 1 to 12 for the name of a month, or 0. */
export const monthOf = w => { const s = plain(w).replace(/\.$/, ''); return LONG.test(s) && s.length < 13 ? MONTHS.findIndex(r => r.test(s)) + 1 : 0; };

/* One cell */
const UNIT = '€|\\$|£|eur|usd|gbp|ευρω|euros?|dollars?|%|[\\p{L}°²³/.]{1,7}', NUMBER = new RegExp(`^(\\()?\\s*([-+−–])?\\s*(€|\\$|£|eur|usd|gbp)?\\s*([-+−–])?\\s*(\\d[\\d.,'’ \\u00a0\\u202f]*|[.,]\\d+)\\s*(${UNIT})?\\s*\\)?$`, 'iu'), MONEY = { '€': '€', eur: '€', euro: '€', euros: '€', ευρω: '€', $: '$', usd: '$', dollar: '$', dollars: '$', '£': '£', gbp: '£' };
/** A cell as a number: { v, unit, digits }, or null. `comma` says that this column writes 1.234,5. */
export function numberOf(cell, comma = false) {
  if (typeof cell === 'number') return { v: cell, unit: '', digits: (String(cell).split('.')[1] || '').length }; const m = NUMBER.exec(flat(cell)); if (!m) return null; let s = m[5].replace(/[\s'’]/g, ''); if (/^\d+$/.test(s) && /^0\d/.test(s)) return null; if (/\s/.test(m[5].trim()) && !/^\d{1,3}(?:\s\d{3})+(?:[.,]\d+)?$/.test(m[5].trim())) return null;
  s = comma ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, ''); if (!/^\d*\.?\d+$|^\d+\.$/.test(s)) return null; const u = plain(m[3] || m[6] || ''), minus = m[1] || /[-−–]/.test((m[2] || '') + (m[4] || '')); return { v: (minus ? -1 : 1) * +s, unit: MONEY[u] || (m[6] === '%' ? '%' : flat(m[6])), digits: (s.split('.')[1] || '').length };
}
/** Does a column write a comma before the cents? Said by a number that has both signs, or by the digits after the only one. `loose` is what the file itself suggests, such as semicolons between its cells. */
function commas(cells, loose) {
  let yes = 0, no = 0; for (const c of cells) { if (typeof c !== 'string') continue; const s = NUMBER.exec(flat(c))?.[5]; if (!s) continue; const a = s.lastIndexOf(','), b = s.lastIndexOf('.'); if (a >= 0 && b >= 0) { if (a > b) yes += 9; else no += 9; } else if (a >= 0) { if (!/^\d{1,3}(?:,\d{3})+$/.test(s)) yes++; else if (/,.*,/.test(s)) no += 9; } else if (b >= 0) { if (!/^\d{1,3}(?:\.\d{3})+$/.test(s)) no++; else if (/\..*\./.test(s)) yes += 9; } }
  return yes === no ? loose : yes > no;
}
const year = y => (y < 100 ? y + (y < 70 ? 2000 : 1900) : y), real = (y, m, d) => y > 1799 && y < 2200 && m > 0 && m < 13 && d >= 0 && d <= new Date(Date.UTC(y, m, 0)).getUTCDate() && { y, m, d };
/** A cell as a day { y, m, d }, with d = 0 where only the month is given, or null. `first` is what stands first in 3/4/2026: 'd' or 'm'. */
export function dateOf(cell, first = 'd') {
  const s = plain(flat(cell)); let m; if (typeof cell !== 'string' || !/\d/.test(s) || s.length > 40) return null;
  if ((m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[t ,].*)?$/.exec(s))) return real(+m[1], +m[2], +m[3]) || null; if ((m = /^(\d{4})[-/](\d{1,2})$/.exec(s))) return real(+m[1], +m[2], 0) || null; if ((m = /^(\d{1,2})[/.-](\d{4})$/.exec(s))) return real(+m[2], +m[1], 0) || null;
  if ((m = /^(?:[\p{L}]{2,10}\.?,? )?(\d{1,2})[-/.](\d{1,2})[-/.](\d{2}|\d{4})(?:[t ,].*)?$/u.exec(s))) { const [a, b] = first === 'm' ? [+m[1], +m[2]] : [+m[2], +m[1]]; return real(year(+m[3]), a, b) || null; }
  if ((m = /^(?:[\p{L}]{2,10}\.?,? )?(\d{1,2})(?:st|nd|rd|th|η|ησ)?[ -]([\p{L}]{3,12})\.?,?[ -](\d{4}|\d{2})(?:[ ,].*)?$/u.exec(s)) && monthOf(m[2])) return real(year(+m[3]), monthOf(m[2]), +m[1]) || null; if ((m = /^([\p{L}]{3,12})\.? (\d{1,2})(?:st|nd|rd|th)?,? (\d{4})(?:[ ,].*)?$/u.exec(s)) && monthOf(m[1])) return real(+m[3], monthOf(m[1]), +m[2]) || null; if ((m = /^([\p{L}]{3,12})\.?[ -](\d{4}|'?\d{2})$/u.exec(s)) && monthOf(m[1])) return real(year(+m[2].replace("'", '')), monthOf(m[1]), 0) || null; return null;
}
const YES = /^(?:yes|y|true|paid|done|ναι|ν|✓|✔|x|χ|ok)$/, NO = /^(?:no|n|false|unpaid|οχι|ο|✗|✘|-)$/;

/* One column */
const CENTS = /(?:^|[\s_])(?:amount|price|cost|costs|net|gross|vat|tax|fee|salary|wage|pay|paid|revenue|sales|income|expenses?|balance|ποσο|τιμη|κοστοσ|φπα|καθαρο|μικτο|μισθοσ|εξοδα|εσοδα|τζιροσ|υπολοιπο|αξια)(?:$|[\s_])/;
/** A program keeps 97.60 as 97.6: an amount of money is written with both digits. */
const cents = (digits, key) => (digits === 1 && CENTS.test(key) ? 2 : digits);
/** Numbers that name something and are not counted: a telephone, a code, a postcode. */
const NAMES = /(?:^|[\s_./-])(?:id|ids|no|nr|num|code|sku|zip|postcode|postal|phone|tel|telephone|mobile|fax|ref|reference|barcode|isbn|iban|vat (?:no|number|id)|account|invoice|order|ticket|table|room|class|group|floor|seat|desk|gate|shift|τραπεζι|αιθουσα|δωματιο|ομαδα|οροφοσ|ταξη|τμημα|βαρδια|κωδικοσ|κωδ|τηλ|τηλεφωνο|κινητο|αφμ|αμκα|τκ|τ\.κ|αριθμοσ|αρ|παραστατικο|α\/α|αα)(?:$|[\s_./#:-])|^#$|number$/;
/** What a column holds: { kind, values, ... } with a value or null for each row. The kind is that of nine cells in ten. */
export function column(name, cells, loose = false) {
  const full = cells.filter(c => flat(c) !== ''), key = plain(flat(name)), none = c => typeof c === 'string' && /^(?:-|–|—|n\/?a|null|none|κενο|\?)$/i.test(flat(c)), told = full.filter(c => !none(c)), most = n => told.length > 0 && n >= told.length * 0.9, base = { name: flat(name), key, cells, filled: full.length }; if (!told.length) return { ...base, kind: 'empty', values: cells.map(() => null) };
  const split = told.map(c => /^\D*(\d{1,2})[-/.](\d{1,2})[-/.]\d{2,4}/.exec(flat(c))).filter(Boolean), first = split.some(m => +m[2] > 12) && !split.some(m => +m[1] > 12) ? 'm' : 'd', dates = cells.map(c => (none(c) ? null : dateOf(c, first)));
  if (most(dates.filter(Boolean).length)) return { ...base, kind: 'date', values: dates, first, unsure: split.length > 0 && !split.some(m => +m[1] > 12 || +m[2] > 12) && split.some(m => m[1] !== m[2]), odd: told.length - dates.filter(Boolean).length };
  const months = cells.map(c => (typeof c === 'string' ? monthOf(flat(c)) : 0) || null); if (most(months.filter(Boolean).length)) return { ...base, kind: 'month', values: months };
  const comma = commas(told, loose), nums = cells.map(c => (none(c) ? null : numberOf(c, comma))), l = nums.filter(Boolean), units = new Map(); for (const n of l) if (n.unit) units.set(n.unit, (units.get(n.unit) || 0) + 1);
  if (most(l.length) && units.size < 2) {
    const v = l.map(n => n.v), whole = v.every(Number.isInteger), years = whole && v.every(x => x > 1799 && x < 2200) && (/year|ετοσ|ετη|χρονι/.test(key) || new Set(v).size < 40 && !units.size && /^(?:year|yr|fy|ετοσ)?$/.test(key)); if (years) return { ...base, kind: 'year', values: nums.map(n => n && n.v) }; if (whole && !units.size && (NAMES.test(` ${key} `) || v.every(x => x > 1e8))) return text({ ...base });
    return { ...base, kind: 'number', values: nums.map(n => n && n.v), unit: [...units.keys()][0] || (/€|(?<!\p{L})(?:eur|euro|ευρω)(?!\p{L})/u.test(key) ? '€' : /\$|(?<!\p{L})usd(?!\p{L})/u.test(key) ? '$' : /£|(?<!\p{L})gbp(?!\p{L})/u.test(key) ? '£' : ''), digits: cents(Math.min(2, l.reduce((n, x) => Math.max(n, x.digits), 0)), key), odd: told.length - l.length, comma };
  } return text(base);
}
function text(base) {
  const values = base.cells.map(c => flat(c) || null), seen = new Map(); for (const v of values) if (v) { const k = plain(v); if (!seen.has(k)) seen.set(k, { text: v, n: 0 }); seen.get(k).n++; }
  const l = [...seen.keys()], mark = l.length === 1 && /^[xχ✓✔]$/.test(l[0]) && values.some(v => !v), flag = mark || (l.length > 0 && l.length < 3 && l.every(k => YES.test(k) || NO.test(k)) && (l.some(k => k.length > 1) || /^(?:y,n|n,y|ν,ο|ο,ν|✓,✗|✗,✓|✔,✘|✘,✔)$/.test(l.join()))); return { ...base, kind: flag ? 'flag' : 'text', values: flag ? values.map(v => (v ? YES.test(plain(v)) : mark ? false : null)) : values, seen };
}

/* One table */
const TOTAL = /^(?:(?:grand |sub ?|over ?all )?totals?|sum|(?:γενικο |μερικο )?συνολ[οα]|αθροισμα)(?![\p{L}])/u, filled = r => r.filter(c => flat(c) !== '').length;
/** Is this row the names of the columns? Several short texts, no number, and the rows below it are as wide. */
function heads(rows, i) {
  const r = rows[i], l = r.filter(c => flat(c) !== ''), next = rows.slice(i + 1, i + 6); if (l.length < 2 || !next.length || l.some(c => typeof c === 'number' && !(c > 1899 && c < 2101)) || l.some(c => flat(c).length > 60)) return false; if (l.filter(c => typeof c === 'string' && numberOf(c) && !/^(?:19|20)\d\d$/.test(flat(c))).length || l.some(c => typeof c === 'string' && dateOf(c)?.d)) return false;
  const own = new Set(l.map(c => plain(flat(c)))).size; return (own === l.length || (own > l.length / 2 && next.some(n => n.some(c => numberOf(c) || dateOf(c))))) && next.some(n => filled(n) >= Math.max(2, l.length * 0.5));
}
/** Were the lines from `head` on only a few words above the table at `k`? They are narrower, and either the first has a long number or a blank line comes after one or two of them. */
const above = (rows, head, k) => { const gap = rows.findIndex((r, i) => i > head && i < k && !filled(r)); return filled(rows[head]) < filled(rows[k]) && ((gap > 0 && gap - head < 3) || rows[head].some(c => /\d{4}/.test(flat(c)) && !/^(?:19|20)\d\d$/.test(flat(c)))); };
/** Columns that are months, quarters or years become rows: "Product, Jan, Feb, Mar" is read as product, month and amount. */
function unfold(head, rows) {
  const at = head.map(x => flat(x)), kind = x => (monthOf(x) ? 'Month' : /^(?:19|20)\d\d$/.test(x) ? 'Year' : /^q[1-4]$/i.test(x) ? 'Quarter' : ''), kinds = at.map(kind), name = ['Month', 'Year', 'Quarter'].find(k => kinds.filter(x => x === k).length > (k === 'Month' ? 2 : 1)); if (!name) return null; const wide = at.map((x, i) => (kinds[i] === name ? i : -1)).filter(i => i >= 0), rest = at.map((x, i) => i).filter(i => !wide.includes(i) && at[i] && !TOTAL.test(plain(at[i])) && !/^(?:average|avg|mean|μεσοσ)/.test(plain(at[i])));
  if (!wide.every(i => rows.filter(r => flat(r[i]) !== '').every(r => numberOf(r[i]) || numberOf(r[i], true)))) return null; const out = []; for (const r of rows) for (const i of wide) if (flat(r[i]) !== '') out.push([...rest.map(j => r[j] ?? ''), name === 'Year' ? String(at[i]) : at[i], r[i]]); return { head: [...rest.map(i => at[i]), name, 'Amount'], rows: out, wide: wide.length };
}
/** The tables of one sheet: rows as cells, a string or a number each. Lines above the names of the columns, totals under them and empty columns are left out. */
export function tablesOf(rows, name = '', { loose = false } = {}) {
  const out = [], width = Math.max(0, ...rows.slice(0, 200).map(r => r.length)); let i = 0;
  while (i < rows.length) {
    while (i < rows.length && filled(rows[i]) < 2) i++; if (i >= rows.length) break; let head = null; for (let k = i; k < Math.min(rows.length, i + 12); k++) if (heads(rows, k) && (head === null || filled(rows[head]) <= filled(rows[k]) * 0.6 || above(rows, head, k))) head = k; const from = head === null ? i : head + 1, body = []; let j = from, totals = 0, gap = 0;
    for (; j < rows.length; j++) { const r = rows[j]; if (!filled(r)) { gap++; continue; } if (gap && body.length && head !== null && heads(rows, j) && filled(r) !== 1) { const same = rows[head].map(c => plain(flat(c))).join('|') === r.map(c => plain(flat(c))).join('|'); if (!same) break; gap = 0; continue; } gap = 0; if (r.some(c => TOTAL.test(plain(flat(c)))) && r.findIndex(c => flat(c) !== '') === r.findIndex(c => TOTAL.test(plain(flat(c))))) { totals++; continue; } if (filled(r) < 2 && width > 2) continue; body.push(r); }
    i = Math.max(j, from + 1); if (!body.length || (head === null && body.length < 3)) continue; let names = head === null ? [] : rows[head].map(flat), cells = body, folded = 0; const wide = head !== null && unfold(names, body); if (wide) { names = wide.head; cells = wide.rows; folded = body.length; }
    const cols = Array.from({ length: Math.max(names.length, ...cells.slice(0, 500).map(r => r.length)) }, (_, c) => column(names[c] || `Column ${c < 26 ? String.fromCharCode(65 + c) : c + 1}`, cells.map(r => r[c] ?? ''), loose)).filter(c => c.kind !== 'empty'); if (cols.length < 2 || !cols.some(c => c.kind !== 'text') && cells.length < 3) continue;
    const used = new Map(); for (const c of cols) { const n = (used.get(c.key) || 0) + 1; used.set(c.key, n); if (n > 1) { c.name += ` (${n})`; c.key += ` ${n}`; } } out.push({ name, columns: cols, n: cells.length, totals, folded, headed: head !== null });
  } return out;
}

/* One file */
/** The letters of a file: UTF-8, or the Windows alphabets that Excel writes a CSV in, Greek where the letters then make Greek words. */
export function textOf(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes); try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { const greek = new TextDecoder('windows-1253').decode(bytes); return /[α-ωά-ώ]{4}/i.test(greek) ? greek : new TextDecoder('windows-1252').decode(bytes); }
}
/** The sign between the cells: the one that parts the first lines into the same number of cells, and into the most. */
export function separator(text) {
  const said = /^\uFEFF?sep=(.)\r?\n/.exec(text)?.[1]; if (said) return said; const head = text.slice(0, 20000), score = s => { const l = parseCsv(head, s).slice(0, 30).map(r => r.length), most = l.toSorted((a, b) => a - b)[l.length >> 1] || 1; return most < 2 ? 0 : l.filter(n => n === most).length / l.length + most / 1000; }; return [',', ';', '\t', '|'].map(s => [score(s), s]).sort((a, b) => b[0] - a[0])[0][1];
}
export const fromCsv = (text, name) => { const s = separator(text), t = text.replace(/^\uFEFF?sep=.\r?\n/, ''); return tablesOf(parseCsv(t, s).slice(0, 50001).map(r => r.map(flat)), name, { loose: s === ';' }); };
/** The tables of a file: `grid` has { name, rows } for each sheet. */
export const fromGrid = (grid, name) => grid.flatMap(s => tablesOf(s.rows, grid.length > 1 || !name ? s.name : name)).slice(0, 40);
