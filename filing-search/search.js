// Finds the sentences of a quarterly report that name a phrase and state an amount, and shows what the filter lost. No DOM and no network.
// It began as refund_search.py in github.com/theoko/filing-search: split at the periods, keep what has the phrase, a "$" and fewer than so many characters.

import { tagsOf, unitOf } from './tags.js';

const NAMED = { nbsp: ' ', ensp: ' ', emsp: ' ', thinsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', mdash: '—', ndash: '–', minus: '−', bull: '•', middot: '·', hellip: '…', reg: '®', trade: '™', copy: '©', sect: '§', para: '¶', cent: '¢', pound: '£', euro: '€', yen: '¥', deg: '°', times: '×', shy: '', zwj: '', zwnj: '' };
const decode = s => s.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (all, e) => { if (e[0] !== '#') return NAMED[e.toLowerCase()] ?? all; const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ''; });
const tidy = s => s.replace(/[\u200b\u00ad\ufeff]/g, '').replace(/\s+/g, ' ').replace(/ ([®™℠])/g, '$1').trim();
/** A page without the small raised marks of its footnotes. Else "Net income per share" would be called "Net income per share 1", and "$4.0 billion" would end in the number of a note. */
const RAISED = /vertical-align:\s*super|position:\s*relative;\s*top:\s*-/i, unnoted = html => html.replace(/<(sup|span|font)\b([^>]*)>\s*((?:\(?(?:\d{1,2}|[a-z]|\*{1,3}|[†‡§®™℠])\)?[,\s]*){1,4})<\/\1\s*>/gi, (all, tag, style, mark) => (/^sup$/i.test(tag) || RAISED.test(style) ? mark.replace(/[^®™℠]/g, '') : all));
const FIGURE = /^\(?[$€£]?\s*\(?\s*(?:\d[\d,]*(?:\.\d+)?|[—–-])\s*\)?\s*%?$/;

/** The cells of a table row as one line. Filings keep "$", "(" and "%" in cells of their own. Null when nothing is left. */
function rowOf(cells) {
  const out = []; for (const c of cells.map(x => tidy(x).replace(/^([$€£(]+) (?=[\d(])/, '$1')).filter(Boolean)) { const last = out.length - 1; if (out.length && /^[)%]+$/.test(c) && /[\d—–-]\)?$/.test(out[last])) out[last] += c; else if (out.length && /^[$€£(]+$/.test(out[last]) && !/^%/.test(c)) out[last] += c; else out.push(c); }
  if (!out.length) return null; const table = out.length > 1 && out.some(c => FIGURE.test(c)) && !out.some(c => c.length > 220); return { s: out.join(table ? ' | ' : ' '), row: table, cells: out };
}
/** The lines of a saved web page: a paragraph is one line and a table row is one line, so that a table does not turn into one endless sentence. */
function lines(html) {
  const out = [], clean = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(head|script|style|ix:header)\b[\s\S]*?<\/\1\s*>/gi, ' '); let text = '', cells = null, cell = null, id = 0, made = 0; const tables = [];
  const end = () => { const s = tidy(decode(text)); text = ''; if (s) out.push({ s, row: false }); };
  for (const [t, tag] of clean.matchAll(/<\/?([a-z][\w:-]*)[^>]*>|<|[^<]+/gi)) {
    if (!tag) { if (cell == null) text += t; else cell += t; continue; } const name = tag.toLowerCase(), shut = t[1] === '/';
    if (name === 'table') { if (shut) { [cells, cell, id] = tables.pop() || [null, null, 0]; } else { if (cell == null) end(); else if (tidy(cell)) { cells.push(decode(cell)); cell = ''; } tables.push([cells, cell, id]); cells = null; cell = null; id = ++made; } }
    else if (name === 'tr') { if (cells) { if (cell != null) cells.push(decode(cell)); const r = rowOf(cells); if (r) out.push({ ...r, table: id }); } cells = shut ? null : []; cell = null; }
    else if (name === 'td' || name === 'th') { if (cell != null) { cells?.push(decode(cell)); cell = null; } if (!shut) { cells ??= []; cell = ''; } }
    else if (/^(?:p|div|br|li|ul|ol|h[1-6]|hr|section|article|blockquote|pre)$/.test(name)) { if (cell == null) end(); else cell += ' '; }
  }
  end(); return out;
}
/** The paragraphs of plain text. Lines that were wrapped at a width are put together again, and a line made of columns is a table row. */
function paragraphs(text) {
  let run = 0, made = 0, near = []; const l = text.replace(/\r\n?/g, '\n').split('\n'), full = l.filter(x => x.trim()), wrapped = l.length - full.length > 2 && full.reduce((a, x) => a + x.length, 0) / Math.max(1, full.length) < 130, out = []; let p = '';
  const end = () => { const s = tidy(p); p = ''; if (s) out.push({ s, row: false }); };
  // A table of plain text goes on until a long line or the end of a sentence. Short lines above a row can be its heads: they start another table when they name a year or a period.
  for (const x of l) {
    const c = x.trim().split(/\t+| {3,}| \| /); if (!x.trim()) { end(); continue; } const r = c.length > 1 && rowOf(c);
    if (r && r.row) { end(); if (!run || near.some(n => /\bended\b|\b20\d\d\b/i.test(n.join(' ')))) run = ++made; out.push({ ...r, table: run, above: near }); near = []; continue; }
    if (x.trim().length > 120 || /[.;]$/.test(x.trim())) { run = 0; near = []; } else near = [...near, c.map(tidy).filter(Boolean)].slice(-4);
    if (wrapped) p += ' ' + x; else { p = x; end(); }
  }
  end(); return out;
}

const SHORT = /(?:^|[\s(“"])(?:Inc|Corp|Co|Cos|Ltd|LLC|L\.P|No|Nos|vs|v|approx|Mr|Ms|Mrs|Dr|St|Jr|Sr|U\.S|U\.K|e\.g|i\.e|etc|Jan|Feb|Mar|Apr|Aug|Sept?|Oct|Nov|Dec|\p{Lu})\.$/u;
/** Sentences. A period in "Inc.", "U.S." or "$1.5" ends none, and neither does one inside brackets. */
export function sentences(s) {
  return s.split(/(?<=[.!?]["”’)]?)\s+(?=["“(]?[\p{Lu}\d$•])/u).reduce((a, x) => { const p = a.at(-1); if (p && (SHORT.test(p) || (p.match(/\(/g) || []).length > (p.match(/\)/g) || []).length)) a[a.length - 1] = p + ' ' + x; else a.push(x); return a; }, []);
}

const HEAD = /^(?:part\s+[iv]+\b|item\s+\d+[a-z]?\b|note\s+\d+\b|\(?\d{1,2}[.)]\s+\p{Lu})/iu, SMALL = new Set('a an and as at by for from in of on or the to with our its'.split(' '));
// "(Unaudited)" on a line of its own names nothing. It stands between the name of a table and the table.
const heading = s => s.length < 110 && !/^\([^()]*\)$/.test(s) && !/[.;:,]$/.test(s.replace(/\b(?:Inc|Corp|Co)\.$/, '')) && !/[$]/.test(s) && (HEAD.test(s) || (/\p{L}{3}/u.test(s) && s.split(' ').length < 13 && s.split(' ').every(w => !/^\p{Ll}/u.test(w) || SMALL.has(w))));
const OFFICE = /\b(?:chief (?:\p{L}+ (?:and \p{L}+ )?)?officer|principal (?:executive|financial|accounting) officer|president|controller|treasurer)\b/iu, PERSON = /^(?:by:?\s*)?(?:\/s\/\s*)?(\p{Lu}[\p{L}.'’-]*(?: \p{Lu}[\p{L}.'’-]*){1,4}(?:, (?:Jr|Sr)\.)?)$/u;
const DAY = /\b(?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, ?(?:19|20)\d\d\b/, ending = all => all.slice(all.findLastIndex(b => /^signatures?$/i.test(b.s)) + 1 || all.length).slice(0, 80).flatMap(b => b.cells || [b.s]);
/** The day that stands beside the signatures: "July 24, 2026", or ''. */
const signedOn = all => { const l = ending(all).filter(s => DAY.test(s) && !/\bended\b/i.test(s)); return DAY.exec(l.find(s => /^dated?\b/i.test(s)) || l[0] || '')?.[0] || ''; };
/** Who signed the report: [{ name, title }], from the lines after "Signatures", where a name stands above its office or before it. */
function signers(all) {
  const l = ending(all), out = new Map();
  l.forEach((s, i) => { if (s.length > 140 || !(OFFICE.test(s) || /\bvice president and$/i.test(s))) return; if (/(?:\band|,)$/.test(s) && OFFICE.test(l[i + 1] || '') && l[i + 1].length < 100) s = `${s} ${l[i + 1]}`; const [, one, rest] = /^([^,]+),\s*(.+)$/.exec(s) || [], name = (one && !OFFICE.test(one) && OFFICE.test(rest) && PERSON.exec(one)?.[1]) || l.slice(Math.max(0, i - 3), i).reverse().map(x => (!OFFICE.test(x) && !/^(?:date|title|name|by|signatures?)\b[: ]*$|\b(?:inc|corp|corporation|company|llc|ltd)\b/i.test(x) ? PERSON.exec(x)?.[1] : '')).find(Boolean); if (name && !out.has(name)) out.set(name, { name, title: (name === one ? rest : s.toLowerCase().startsWith(`${name.toLowerCase()} `) ? s.slice(name.length + 1) : s).replace(/^title:?\s*/i, '').replace(/^\((.*)\)$/, '$1') }); }); return [...out.values()];
}
// The heads of the columns of a table are no heading for what comes after it.
const TIMES = /^(?:(?:[\p{L}-]+ (?:months|weeks) ended|\p{L}{3,9}\.? \d{1,2},?(?: (?:19|20)\d\d)?|(?:19|20)\d\d|as of|(?:\$ |% )?change|%)[\s,|]*)+$/iu;
const UNIT = /\bin (thousands|millions|billions)\b|\((?:u\.?s\.? )?(?:dollars |amounts |\$ ?)?(thousands|millions|billions)(?: of (?:u\.?s\.? )?dollars)?\b/i;
/** "(amounts in millions, except share data)" right under the head of an item or of the notes is about every table there that says nothing itself. */
const MAJOR = /^(?:part|item)\s|^(?:condensed |consolidated )*notes to\b|^management[’']s discussion/i;
/**
 * A filing as text: { company, period, form: "10-Q" or '', blocks: [{ s, row, head, unit }], tables: [{ head, unit, rows }], signed: [{ name, title }], signedOn, tags }. `head` is the last heading above, `unit` what the table says that its numbers are in, and a row is its cells. tags has the numbers that the company marked itself, see tags.js, or is null.
 * It takes the page as SEC EDGAR has it (HTML), or its text.
 */
export function read(source) {
  const html = /<(?:html|body|div|p|table|span|font|document)\b/i.test(source.slice(0, 20000)); if (html) source = unnoted(source); const all = html ? lines(source) : paragraphs(source), blocks = [], tables = new Map(), rows = []; let head = '', unit = '', item = '', wide = '', since = 9;
  for (const { cells, table, above, ...b } of all) {
    const m = UNIT.exec(b.s); if (m && b.s.length < 260) unit = (m[1] || m[2]).toLowerCase(); if (!table) { if (MAJOR.test(b.s) && b.s.length < 160) { wide = ''; since = 0; } else since++; if (m && since < 4 && /^\(/.test(b.s)) wide = unit; } if (table) { const t = tables.get(table) || { head, unit, rows: [...(above || [])], wide }; tables.set(table, t); t.rows.push(cells); if (m) t.unit = unit; } if (!b.row && heading(b.s)) { if (table && TIMES.test(b.s)) continue; if (/^(?:part|item|note)\b|^signatures?$/i.test(b.s) || HEAD.test(b.s)) item = b.s; head = b.s === item || !item ? b.s : `${item} › ${b.s}`; // A line such as "Three Months Ended" or "Operating Expenses" inside a table does not end what the table is in.
      if (!m && (HEAD.test(b.s) || !(table || /\b(?:ended|as of)\b/i.test(b.s)))) unit = ''; continue; }
    blocks.push({ ...b, head, unit: b.row ? unit : '' }); if (b.row && table) rows.push([blocks.at(-1), table]);
  }
  const tags = html ? tagsOf(source, s => tidy(decode(s))) : null; for (const t of tables.values()) { const mark = unitOf(tags, t.rows, t.unit); t.unit = mark === 'ones' ? '' : mark || t.unit || (t.rows.some(r => r.some(c => /^\(?[$€£]/.test(c))) ? t.wide : ''); delete t.wide; } for (const [b, id] of rows) b.unit = tables.get(id).unit || b.unit;
  const at = all.findIndex(b => /exact name of (?:the )?registrant/i.test(b.s)), company = at > 0 ? tidy(/^\(?exact/i.test(all[at].s) ? all[at - 1].s : all[at].s.replace(/\(?\s*exact name of[\s\S]*/i, '')).slice(0, 80) : tags?.told.EntityRegistrantName || '';
  const period = /(?:quarterly|annual|fiscal year|fiscal quarter|transition)[^.]{0,30}? ended:?\s+(\p{L}+ \d{1,2}, ?\d{4})/iu.exec(all.slice(0, 200).map(b => b.s).join(' '))?.[1] || (tags?.end ? new Date(tags.end).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : ''); return { company, period, blocks, form: tags?.form || /\bform\s+(10-[QK]|20-F|40-F|8-K|6-K)\b/i.exec(all.slice(0, 80).map(b => b.s).join(' '))?.[1].toUpperCase() || '', tables: [...tables.values()], signed: signers(all), signedOn: signedOn(all), tags };
}

const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), DOLLARS = /(?:US)?[$€£]\s?\(?\d[\d,]*(?:\.\d+)?\)?(?:[\s-]?(?:thousand|million|billion|trillion)\b)?/gi;
const OTHER = /\b\d[\d,]*(?:\.\d+)?(?:\s?%|[\s-](?:percent|percentage points?|basis points?|bps|million|billion)\b)/gi, NUMBER = '(?:thirteen|fourteen|twenty-six|twenty-seven|thirty-nine|forty|fifty-two|fifty-three|three|six|nine|twelve|\\d{1,2})';
const PERIOD = new RegExp(`\\b${NUMBER}[ -](?:weeks?|months?)(?: (?:period )?ended \\p{L}+ \\d{1,2}, ?\\d{4})?|\\b(?:first|second|third|fourth) (?:fiscal )?quarter(?: of (?:fiscal )?(?:year )?\\d{4})?|\\bfiscal (?:year )?\\d{4}\\b|\\bfull[ -](?:fiscal )?year\\b|\\byear[ -]to[ -]date\\b`, 'giu');
/** The amounts in a sentence, word for word and in their order. kind: 'dollars', or 'any' for percentages, basis points and millions as well. */
export const amounts = (s, kind = 'any') => [...s.matchAll(DOLLARS), ...(kind === 'any' ? s.matchAll(OTHER) : [])].map(m => [m.index, m[0]]).sort((a, b) => a[0] - b[0]).filter(([i], k, l) => !k || i >= l[k - 1][0] + l[k - 1][1].length).map(x => x[1].trim());
export const periods = s => [...new Set([...s.matchAll(PERIOD)].map(m => m[0].toLowerCase().replace(/\bended \p{L}/u, x => x.slice(0, -1) + x.at(-1).toUpperCase())))];
/** "tariff refund, duty refund" as a list. */
export const phrases = s => [...new Set(String(s).split(/[,\n;]+/).map(tidy).filter(x => x.length > 1).map(x => x.toLowerCase()))];
const finder = l => new RegExp(l.map(p => escape(p).replace(/ /g, '[\\s\\-–]+')).join('|'), 'gi');

/** A row of numbers whose table says what they are in. "Note 3 | Tariff Refunds | 9" is a table of contents, and its 9 is a page. */
const figures = b => b.row && !!b.unit && b.s.split(' | ').slice(1).some(c => /\d/.test(c) && FIGURE.test(c));
/**
 * Every sentence with one of the phrases: { s, head, row, unit, amounts, periods, length, why, times, then }. `why` is '' for one that the filter keeps, 'bare' for one without an amount and 'long' for one at or over the limit.
 * `then` is the sentence after a bare one when that states the amount, as in "We expect a tariff refund. It may reach $3 million."
 * opts: { phrases: [], max: characters or 0 for no limit, need: 'dollars', 'any' or '' }
 */
export function search(doc, { phrases: l, max = 400, need = 'dollars' }) {
  const seen = new Map(); if (!l.length) return []; const re = finder(l);
  for (const b of doc.blocks) for (const [i, s, l] of (b.row ? [b.s] : sentences(b.s)).map((s, i, l) => [i, s, l])) {
    re.lastIndex = 0; if (!re.test(s)) continue; const old = seen.get(s); if (old) { old.times++; continue; }
    const a = amounts(s), enough = !need || (need === 'dollars' ? amounts(s, 'dollars') : a).length > 0 || figures(b); seen.set(s, { s, head: b.head, row: b.row, unit: b.unit, amounts: a, periods: periods(s), length: s.length, why: !enough ? 'bare' : max && s.length >= max ? 'long' : '', times: 1, then: !enough && l[i + 1] && amounts(l[i + 1], need === 'any' ? 'any' : 'dollars').length ? l[i + 1] : '' });
  }
  return [...seen.values()];
}
/** Sentences that have every word of a phrase and not the phrase itself, such as "refunds of tariffs". A filter by phrase never sees them. */
export function near(doc, l, most = 20) {
  const stem = w => (w.length > 4 ? w.replace(/(?:ies|es|s|ed|ing|y)$/, '') : w), sets = l.map(p => p.split(/[\s-]+/).filter(w => w.length > 2).map(w => new RegExp(`\\b${escape(stem(w))}`, 'i'))).filter(x => x.length > 1), re = l.length ? finder(l) : null, out = new Map(); if (!sets.length) return [];
  for (const b of doc.blocks) for (const s of b.row ? [b.s] : sentences(b.s)) { re.lastIndex = 0; if (s.length < 900 && !re.test(s) && sets.some(x => x.every(w => w.test(s)))) { if (!out.has(s)) out.set(s, { s, head: b.head, row: b.row, unit: b.unit, amounts: amounts(s), periods: periods(s), length: s.length, why: 'other', times: 1 }); } }
  return [...out.values()].sort((a, b) => (b.amounts.length > 0) - (a.amounts.length > 0) || a.length - b.length).slice(0, most);
}
/** How many sentences each limit would keep: [{ max, kept }], 0 for no limit. */
export const LIMITS = [200, 300, 400, 600, 1000, 0];
export const limits = hits => LIMITS.map(max => ({ max, kept: hits.filter(x => x.why !== 'bare' && (!max || x.length < max)).length }));
/** The shortest sentence that only its length kept out: the limit to try next. */
export const next = hits => hits.filter(x => x.why === 'long').sort((a, b) => a.length - b.length)[0] || null;
/** Cuts a sentence into [text, kind] with kind 'phrase', 'amount' or '', so that a page can mark it without building HTML. */
export function marked(s, l) {
  const spans = [...(l.length ? s.matchAll(finder(l)) : [])].map(m => [m.index, m.index + m[0].length, 'phrase']); for (const re of [DOLLARS, OTHER]) for (const m of s.matchAll(re)) spans.push([m.index, m.index + m[0].length, 'amount']);
  const out = []; let at = 0; for (const [a, b, kind] of spans.sort((x, y) => x[0] - y[0] || y[1] - x[1])) { if (a < at) continue; if (a > at) out.push([s.slice(at, a), '']); out.push([s.slice(a, b), kind]); at = b; } if (at < s.length) out.push([s.slice(at), '']); return out;
}
/** The rows of a spreadsheet, the kept sentences first. */
export const table = files => [['Company', 'Period of the report', 'Kept', 'Why not', 'Amounts', 'Periods in the sentence', 'Section', 'Unit of the table', 'Characters', 'Sentence'], ...files.flatMap(f => [...f.hits].sort((a, b) => (a.why ? 1 : 0) - (b.why ? 1 : 0)).map(x => [f.name, f.period, x.why ? 'no' : 'yes', { bare: 'no amount', long: 'too long' }[x.why] || '', x.amounts.join('; '), x.periods.join('; '), x.head, x.unit, x.length, x.s]))];
