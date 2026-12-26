// Reads the marks that a company puts on the numbers of its report. Since 2019 the SEC asks for them ("Inline XBRL"): each number says which one it is, for which days and for which part of the business. No DOM and no network.
// With them the page does not have to tell from the words around a number what it is. A PDF and pasted text have no marks, and then the tables have to do.

const DAY = 864e5, local = s => String(s).replace(/^.*:/, ''), bare = s => s.replace(/<[^>]*>/g, ' ');
const attributes = s => Object.fromEntries([...s.matchAll(/([a-z][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].map(m => [m[1].toLowerCase(), m[2] ?? m[3]]));
const date = s => { const m = /(\d{4})-(\d\d)-(\d\d)/.exec(s || ''); return m ? Date.UTC(+m[1], m[2] - 1, +m[3]) : null; };
const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS = 'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
/** "twenty-five" and "one hundred" as a number. Null for other words. */
function spelled(s) {
  let n = 0; const l = s.toLowerCase().split(/[\s-]+/).filter(w => w && w !== 'and'); if (/^(?:no|none|nil)$/.test(l.join(' '))) return 0; if (!l.length) return null;
  for (const w of l) { if (ONES.includes(w)) n += ONES.indexOf(w); else if (TENS.includes(w)) n += 20 + TENS.indexOf(w) * 10; else if (w === 'hundred') n = (n || 1) * 100; else if (w === 'thousand') n = (n || 1) * 1000; else return null; } return n;
}
/** The number as it stands there, without its sign and its scale. Null when it is none. */
function written(s, format) {
  if (/zero|dash|empty/i.test(format) || /^[-—–]+$/.test(s)) return 0; const t = s.replace(/[$€£%()\s]/g, ''), n = /comma-?decimal/i.test(format) ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, ''); return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(n) ? +n : spelled(s);
}
/** For how many months a number is: 3, 6, 9 or 12, and 0 for one of a single day. Quarters have 12 to 16 weeks. Null for any other time. */
function monthsOf(start, end) { if (start == null) return 0; const d = (end - start) / DAY + 1; return d < 75 ? null : d <= 125 ? 3 : d <= 215 ? 6 : d <= 300 ? 9 : d <= 380 ? 12 : null; }

/**
 * The marked numbers of a saved report: { facts, told, end, form }, or null when it has none.
 * A fact is { name, v, pct, s, scale, unit, start, end, months, parts: [[axis, member]], label, exact }: v is the full number (a percentage as it is said, 21.3), s what stands in the text and label the first cell of its table row.
 * told has the lines of the first page, such as TradingSymbol, and end the last day of the report. `text` turns a piece of HTML into plain words.
 */
export function tagsOf(html, text) {
  if (!/<ix:nonfraction\b/i.test(html)) return null; const times = new Map(), units = new Map(), facts = [], told = {}, low = html.toLowerCase(), clean = s => text(bare(s));
  for (const m of html.matchAll(/<(?:[\w-]+:)?context\b([^>]*)>([\s\S]*?)<\/(?:[\w-]+:)?context\s*>/gi)) {
    const of = name => new RegExp(`<(?:[\\w-]+:)?${name}\\b[^>]*>([^<]*)<`, 'i').exec(m[2])?.[1], parts = [...m[2].matchAll(/<(?:[\w-]+:)?(explicit|typed)member\b([^>]*)>([\s\S]*?)<\/(?:[\w-]+:)?(?:explicit|typed)member\s*>/gi)].map(x => [local(attributes(x[2]).dimension || ''), x[1].toLowerCase() === 'typed' ? clean(x[3]) : x[3].trim()]), end = date(of('instant') ?? of('enddate')), start = date(of('startdate'));
    if (end != null) times.set(attributes(m[1]).id, { start, end, months: monthsOf(start, end), parts });
  }
  for (const m of html.matchAll(/<(?:[\w-]+:)?unit\b([^>]*)>([\s\S]*?)<\/(?:[\w-]+:)?unit\s*>/gi)) units.set(attributes(m[1]).id, [...m[2].matchAll(/<(?:[\w-]+:)?measure\b[^>]*>([^<]*)</gi)].map(x => local(x[1].trim())).join('/'));
  const rows = new Map(), label = i => { // The words at the start of the row in which a number stands.
    const a = low.lastIndexOf('<tr', i); if (a < 0 || low.lastIndexOf('</tr', i) > a || i - a > 60000) return ''; if (!rows.has(a)) rows.set(a, [...html.slice(a, i).matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]\s*>/gi)].map(x => clean(x[1])).find(x => /\p{L}{2}|^(?:19|20)\d\d$/u.test(x)) || ''); return rows.get(a); };
  const open = []; for (const m of html.matchAll(/<(\/?)ix:nonfraction\b([^>]*)>/gi)) {
    if (!m[1]) { if (!/\/\s*$/.test(m[2])) open.push([m.index, m.index + m[0].length, m[2]]); continue; } const [i, from, given] = open.pop() || []; if (given == null) continue;
    const a = attributes(given), time = times.get(a.contextref), s = clean(html.slice(from, m.index)); if (!a.name || !time || a['xsi:nil'] === 'true') continue; const n = written(s, a.format || ''); if (n == null) continue;
    const scale = +(a.scale || 0) || 0, unit = units.get(a.unitref) || '', pct = unit === 'pure' && scale === -2, v = +((a.sign === '-' ? -n : n) * 10 ** (pct ? 0 : scale)).toPrecision(15); facts.push({ name: a.name, v, pct, s: a.sign === '-' ? `(${s})` : s, scale, unit, ...time, label: label(i), exact: a.decimals === 'INF' ? 99 : +(a.decimals ?? 0) });
  }
  for (const m of html.matchAll(/<ix:nonnumeric\b([^>]*)>([\s\S]*?)<\/ix:nonnumeric\s*>/gi)) { const a = attributes(m[1]); if (!/^dei:/i.test(a.name || '')) continue; const s = clean(m[2]), k = local(a.name); if (s && !(k in told)) told[k] = s; if (k === 'DocumentType') told.end = times.get(a.contextref)?.end ?? null; }
  const { end: first, ...rest } = told, days = new Map(); for (const f of facts) if (!f.parts.length && f.months !== null) days.set(f.end, (days.get(f.end) || 0) + 1);
  return { facts, told: rest, end: first ?? [...days].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0]?.[0] ?? null, form: (rest.DocumentType || '').toUpperCase() };
}

/**
 * What the numbers of a table are in, by its marks: 'thousands', 'millions', 'billions', 'ones', or '' when no row of it has one. Against a unit that stands above the table (`said`) one mark is not enough.
 */
export function unitOf(tags, rows, said = '') {
  if (!tags) return ''; const key = (label, s) => `${label}|${s.replace(/[^\d.]/g, '')}`; if (!tags.scales) { tags.scales = new Map(); for (const f of tags.facts) if (f.label && /^[A-Z]{3}$/.test(f.unit) && f.v) tags.scales.set(key(f.label, f.s), f.scale); }
  const votes = new Map(); for (const [label, ...cells] of rows) for (const c of cells) { const n = /\d/.test(c) ? tags.scales.get(key(label, c)) : undefined; if (n !== undefined) votes.set(n, (votes.get(n) || 0) + 1); }
  const [scale, n] = [...votes].sort((a, b) => b[1] - a[1])[0] || [], unit = { 0: 'ones', 3: 'thousands', 6: 'millions', 9: 'billions' }[scale] || ''; return !said || unit === said || n > 2 ? unit : '';
}

const NEAR = 8 * DAY, standard = f => /^(?:us-gaap|ifrs-full|ifrs|dei|srt)$/i.test(f.name.split(':')[0]);
/** Of several facts for the same days the most exact one, and of those the one in a table. */
const best = l => { const out = new Map(); for (const f of l) { const k = `${f.start}|${f.end}|${f.pct}`, o = out.get(k); if (!o || f.exact > o.exact || (f.exact === o.exact && !o.label && f.label)) out.set(k, f); } return [...out.values()]; };
/** A fact as a cell of a table row, the way figures.js has them. */
export const cell = f => ({ v: f.v, pct: f.pct, s: f.s, col: { months: f.months, year: new Date(f.end).getUTCFullYear(), end: f.end, name: '' } });
const PLAIN = /^(?:OperatingSegmentsMember|ReportableSegmentsMember|ReportableSegmentAggregationBeforeOtherOperatingSegmentMember)$/;
/** The parts of a fact without the marks that only say "as the segments count it" and "because so much comes from one place". */
const cut = f => f.parts.filter(([a, m]) => !(a === 'ConsolidationItemsAxis' && PLAIN.test(local(m))) && !(a === 'ConcentrationRiskByTypeAxis' && !f.pct && f.parts.length > 1));
/** The numbers under the first of these names that has one for the last day of the report: { name, facts, label, scale, unit }, or null. They are those of the whole company, or of one part of it. `late` takes a number of a later day as well, such as the shares on the first page. */
export function whole(tags, names, { late = false, member = '' } = {}) {
  if (!tags) return null; for (const n of names) {
    const all = best(tags.facts.filter(f => local(f.name) === n && standard(f) && (member ? cut(f).length === 1 && cut(f)[0][1] === member : !f.parts.length) && f.months !== null)), now = all.filter(f => (late ? f.end > tags.end - NEAR : Math.abs(f.end - tags.end) < NEAR)); if (!now.length) continue;
    const kept = new Set(now.map(f => f.months)), l = all.filter(f => kept.has(f.months) && (late || f.end < tags.end + NEAR)), top = now.find(f => f.label) || now[0]; return { name: n, facts: l, label: top.label, scale: top.scale, unit: top.unit };
  } return null;
}

const letters = s => String(s).normalize('NFD').replace(/[^\p{L}\d]+/gu, '').toLowerCase(), split = s => s.replace(/([a-z\d])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2').replace(/([a-z])(\d)/g, '$1 $2').replace(/_/g, ' ').trim();
/** The name of a mark as words: "OperatingLeaseLiabilityCurrent" is "Operating lease liability current". */
export const spoken = name => { const s = split(local(name).replace(/(?<=[a-z])\d$/, '')); return s.charAt(0) + s.slice(1).replace(/\b[A-Z](?=[a-z])/g, c => c.toLowerCase()); };
/** What a part of the business is called: a country by its name, and else as a table row of the report has it, or by the words of its mark. */
export function called(tags, member, language = 'en') {
  if (/^country:/i.test(member)) { try { return new Intl.DisplayNames([language], { type: 'region' }).of(local(member).toUpperCase()); } catch { return local(member); } }
  const name = local(member).replace(/(?:(?:Operating)?Segments?)?Member$/, '').replace(/^ProductsAndServices(?=[A-Z])/, '') || local(member), k = letters(name); tags.names ||= new Map(); if (tags.names.has(member)) return tags.names.get(member);
  const own = tags.facts.filter(f => f.parts.some(p => p[1] === member) && f.label).map(f => f.label.replace(/\s*\((?:\d+|[a-z])\)$/, '').replace(/[®™℠]/g, '')).find(s => { const x = letters(s); return x === k || x === letters(local(member).replace(/Member$/, '')) || (x.length > 5 && k.length > 5 && (x.startsWith(k) || k.startsWith(x))); }), said = own || (/^Non-?US$/i.test(name) ? 'Outside the United States' : split(name.replace(/([a-z])and(?=[A-Z])/g, '$1And').replace(/^A(?=(?:19|20)\d\d)/, '')).replace(/ And /g, ' and ').replace(/ Of /g, ' of ')); tags.names.set(member, said); return said;
}
/** What cuts a business into parts: what it sells, where, and how it is run. */
export const AXES = { product: ['ProductOrServiceAxis', 'ProductsAndServicesAxis'], region: ['StatementGeographicalAxis', 'GeographicalAreasAxis'], segment: ['StatementBusinessSegmentsAxis', 'SegmentsAxis', 'SubsegmentsAxis'], customer: ['MajorCustomersAxis'] };
/**
 * The parts of one number along one axis: [{ member, now, was, share }], the largest first, or [] when the report has fewer than two. now and was are cells, and share is of the whole company, null when that is not marked.
 * A line that is the sum of others, such as "Products" above the four kinds of them, is left out. overlap is true when the parts still add up to more than the whole, and all has every part, also those that are the sum of others.
 */
export function partsOf(tags, names, kind) { // One name at a time, because a report can count its sales with and without rents or taxes. The name whose parts come closest to the whole is the one.
  if (!tags) return []; const all = whole(tags, names), miss = l => (l.total ? Math.abs(1 - l.reduce((a, x) => a + x.now.v, 0) / l.total) : 1); return names.map(n => pieces(tags, n, AXES[kind], all)).filter(l => l.length).sort((a, b) => miss(a) - miss(b))[0] || [];
}
function pieces(tags, name, axes, all) {
  const of = tags.facts.filter(f => local(f.name) === name && f.months !== null); let l = of.filter(f => { const p = cut(f); return p.length === 1 && axes.includes(p[0][0]); }).map(f => ({ ...f, member: cut(f)[0][1] }));
  l = l.filter(f => Math.abs(f.end - tags.end) < NEAR || f.end < tags.end); const now = l.filter(f => Math.abs(f.end - tags.end) < NEAR); if (!now.length) return []; const lengths = [...new Set(now.map(f => f.months))].sort((a, b) => a - b), months = /^(?:10-K|20-F|40-F)/.test(tags.form) && lengths.includes(12) ? 12 : lengths[0];
  const total = all?.facts.find(f => f.months === months && Math.abs(f.end - tags.end) < NEAR)?.v ?? null, out = []; for (const member of new Set(now.filter(f => f.months === months).map(f => f.member))) {
    const mine = best(l.filter(f => f.member === member && f.months === months)), a = mine.find(f => Math.abs(f.end - tags.end) < NEAR), b = mine.find(f => Math.abs((a.end - f.end) / (365.25 * DAY) - 1) < 0.08) || (months ? null : mine.filter(f => f.end < a.end - NEAR).sort((x, y) => y.end - x.end)[0]); out.push({ member, now: cell(a), was: b ? cell(b) : null, share: total ? a.v / total : null });
  }
  const sum = x => x.reduce((a, y) => a + y.now.v, 0), off = x => Math.abs(sum(x) - total) > Math.abs(total) * 0.005; let list = out; if (total && out.length > 4 && Math.abs(sum(out) - 2 * total) < Math.abs(total) * 0.002) { // Two ways to cut the same whole, such as products and services, and what each of them is. The one with more parts says more.
    const few = (l, left, n) => (n && Math.abs(left) < Math.abs(total) * 5e-4 ? [] : !l.length || n > 2 ? null : (r => r && [l[0], ...r])(few(l.slice(1), left - l[0].now.v, n + 1)) || few(l.slice(1), left, n)), two = few(out, total, 0); if (two && two.length * 2 < out.length) list = out.filter(x => !two.includes(x));
  } if (list === out && total && out.length > 2 && out.every(x => x.now.v >= 0) && off(out) && sum(out) > total) {
    const sums = out.filter(x => out.length < 13 && adds(x, out.filter(y => y !== x))); for (let n = 1; n < 2 ** Math.min(sums.length, 6) && off(list); n++) { const rest = out.filter(x => !(n & (1 << sums.indexOf(x)) && sums.includes(x))); if (rest.length > 1 && !off(rest)) list = rest; }
  }
  list.sort((a, b) => b.now.v - a.now.v); list.overlap = Boolean(total) && sum(list) > total * 1.005; list.total = total; list.months = months; list.label = all?.label || ''; list.all = out; return list.length > 1 ? list : [];
}
/** Is a part the sum of some of the others, two or more? */
function adds(x, l) { const near = Math.abs(x.now.v) * 0.002 + 1e-9, small = l.filter(y => y.now.v > 0 && y.now.v < x.now.v); const walk = (i, left, n) => (n > 1 && Math.abs(left) <= near) || (i < small.length && left > 0 && (walk(i + 1, left - small[i].now.v, n + 1) || walk(i + 1, left, n))); return x.now.v > 0 && walk(0, x.now.v, 0); }
/** The numbers of one name that stand for single things, such as the interest rate of each loan: [{ member, fact }] of the last day of the report, the largest first. */
export function each(tags, names, axis = null) {
  if (!tags) return []; const out = new Map(); for (const n of names) { for (const f of tags.facts) { const p = cut(f); if (local(f.name) !== n || !p.length || f.months === null || f.end < tags.end - NEAR) continue; const own = (axis && p.find(x => axis.includes(x[0]))) || (axis ? null : p.at(-1)); if (own && !out.has(own[1])) out.set(own[1], f); } if (out.size) break; }
  return [...out].map(([member, fact]) => ({ member, fact })).sort((a, b) => b.fact.v - a.fact.v);
}
const stem = w => letters(w).replace(/(?:ies|es|s|y)$/, '');
/** The number whose mark has all these words in its name, the shortest name first: what whole() gives, or null. */
export function byWords(tags, words) {
  if (!tags || !words.length) return null; const want = words.flatMap(w => String(w).split(/[^\p{L}\d]+/u)).map(stem).filter(w => w.length > 2); if (!want.length) return null; const names = new Map(); for (const f of tags.facts) if (!f.parts.length && standard(f) && f.months !== null && Math.abs(f.end - tags.end) < NEAR) names.set(local(f.name), Boolean(names.get(local(f.name)) || f.label));
  const hits = [...names].map(([n, row]) => ({ n, row, l: split(n).split(' ').map(stem) })).filter(x => want.every(w => x.l.some(y => y === w || (w.length > 4 && y.startsWith(w))))).sort((a, b) => b.row - a.row || a.l.length - b.l.length); return hits.length ? whole(tags, [hits[0].n]) : null;
}
/** Does the name of a part have all these words? "china" finds "Greater China", and "us" the country. */
export const isCalled = (tags, member, words) => { const l = `${called(tags, member)} ${split(local(member).replace(/Member$/, ''))}`.split(/[^\p{L}\d]+/u).map(letters), all = letters(called(tags, member)); return words.length > 0 && words.map(letters).every(w => w && (l.includes(w) || (w.length > 2 && l.some(x => x.startsWith(w.replace(/s$/, '')))) || (w.length > 3 && all.startsWith(w)))); };
/** Every marked number as a table, for a spreadsheet. */
export const tagTable = tags => [['Mark', 'In words', 'Part', 'From', 'To', 'Number', 'Unit', 'Line of the report'], ...tags.facts.map(f => [f.name, spoken(f.name), f.parts.map(p => called(tags, p[1])).join(', '), f.start == null ? '' : new Date(f.start).toISOString().slice(0, 10), new Date(f.end).toISOString().slice(0, 10), f.v, f.pct ? '%' : f.unit, f.label])];
