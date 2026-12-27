// One line of a company over every quarter that its open reports tell about. No DOM and no network.
// A report has its own quarter, the same one a year before, and the months of the year so far. What lies between them is worked out: six months less the first quarter is the second one, and a year less nine months is the last one.
import { ALL, asked, coin, fold, named, scale, take, value } from './ask.js';
import { whole } from './tags.js';

const DAY = 864e5, NEAR = 8 * DAY, close = (a, b) => Math.abs(a - b) < NEAR, plain = s => String(s).toLowerCase().replace(/[^\p{L}\d]+/gu, '');
/** Is it the last day of a month? */
const atEnd = end => new Date(end + DAY).getUTCDate() === 1;
/** The day three months before the end of a quarter, for a table that does not say when it began. A company that counts in weeks has thirteen of them. */
function back(end) { const d = new Date(end); return atEnd(end) ? Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 2, 0) : end - 91 * DAY; }
const endOf = doc => doc.tags?.end ?? (Date.parse(`${doc.period} UTC`) || null);
/** The open reports of the company of `file`, the oldest first. Those that do not say when their period ended are left out. */
export const family = (files, file) => files.filter(f => plain(f.name) === plain(file.name) && endOf(f.doc) != null).sort((a, b) => endOf(a.doc) - endOf(b.doc));

/* What each report has */
/** The days on which quarters end, as the marks of a report tell them. The numbers of a balance sheet can also have the day of a purchase, and that is none. */
const days = new WeakMap();
function quarterDays(tags) {
  if (days.has(tags)) return days.get(tags); const n = new Map(), put = d => n.set(d, (n.get(d) || 0) + 1); for (const f of tags.facts) if (f.months && !f.parts.length) { put(f.end); put(f.start - DAY); } const l = [...n].filter(x => x[1] > 2).map(x => x[0]); days.set(tags, l); return l;
}
const COUNTED = /\((?:in )?(thousands|millions|000s)\)/i;
/** The number of a cell without the unit of its table. */
const times = x => (x.l.per ? 1 : x.l.count && !x.mark ? { thousands: 1e3, '000s': 1e3, millions: 1e6 }[COUNTED.exec(x.label)?.[1].toLowerCase()] || 1 : scale(x.unit));
/** All that one report says about a line: [{ months, start, end, v, step }]. months is 0 for a balance sheet, and step the smallest amount that its table writes. */
function points(x, doc) {
  const k = times(x), last = endOf(doc), step = x.l.per ? 0.0051 : scale(x.shown ?? x.unit), out = [];
  for (const s of x.spans) for (const [c, years] of [[s.now, 0], [s.was, 1]]) {
    if (!c) continue; let { end } = c.col; if (end == null) { const d = new Date(last); if (c.col.year !== d.getUTCFullYear() - years || (years && !s.months)) continue; end = Date.UTC(d.getUTCFullYear() - years, d.getUTCMonth(), d.getUTCDate()); }
    out.push({ months: s.months, start: null, end, v: c.v * (c.pct ? 1 : k), step: c.pct ? 0.051 : step });
  }
  // The marks have more than two columns: three years in a yearly report, and every quarter in the table of the shareholders' equity.
  const facts = x.mark && !x.own ? whole(doc.tags, [x.mark])?.facts.filter(f => !f.pct) || [] : [], same = p => facts.find(f => f.months === p.months && f.end === p.end && f.v === p.v);
  if (facts.length && out.length && out.every(same)) { for (const p of out) p.start = same(p).start; for (const f of facts) if (!out.some(p => p.months === f.months && p.end === f.end) && (f.months || quarterDays(doc.tags).some(d => close(d, f.end)))) out.push({ months: f.months, start: f.start, end: f.end, v: f.v, step }); }
  return out;
}

/* From the reports to the quarters */
const adds = l => !l.per && !l.pct && !l.count && !l.times && !l.days, mayBeLess = l => l.gain || ['opcash', 'fcf', 'gross', 'nii', 'tax', 'own'].includes(l.id);
/** The best of several numbers for one time: what a report says itself before what is worked out, and then the newest. `was` is what its first report said, when a later one changed it. */
function best(l) {
  const own = l.filter(p => !p.worked), from = own.length ? own : l, top = from.reduce((a, b) => (own.length ? b.from > a.from : b.apart < a.apart || (b.apart === a.apart && b.from > a.from)) ? b : a), first = own.reduce((a, b) => (b.from < a.from ? b : a), top);
  return { ...top, was: own.length && Math.abs(first.v - top.v) > Math.max(first.step, top.step) ? first.v : null };
}
const gather = l => { const out = []; for (const p of l) { const g = out.find(x => x[0].months === p.months && close(x[0].end, p.end)); if (g) g.push(p); else out.push([p]); } return out.map(best); };
/** What two numbers give together: the end of a time less its beginning, and the beginning less the end. Of several ways the one counts whose reports are closest in time, because a later report can count the same months in another way. */
function between(all) {
  const out = []; for (const a of all) if (a.months > 3) for (const b of all) {
    const put = (months, start, end) => out.push({ months, start, end, v: +(a.v - b.v).toPrecision(12), step: Math.max(a.step, b.step), from: Math.max(a.from, b.from), said: Math.max(a.said, b.said), apart: Math.abs(a.said - b.said) + (a.apart || 0) + (b.apart || 0), worked: true }), gap = (a.end - b.end) / DAY;
    if (b.months === a.months - 3 && (a.start != null && b.start != null ? close(a.start, b.start) : true) && gap > 75 && gap < 126) put(3, b.end + DAY, a.end); else if (b.months === 3 && close(a.end, b.end)) put(a.months - 3, a.start, b.start == null ? back(b.end) : b.start - DAY);
  } return out;
}
const year = (a, b) => Math.abs((a.end - b.end) / DAY - 364.5) < 13;
/** By how much a number changed since `b`: { by, share }. share is null when the number before was nothing or had the other sign. */
const since = (a, b) => (!a || !b || a.v == null || b.v == null ? null : { was: b.v, by: a.v - b.v, share: b.v && Math.sign(a.v) * Math.sign(b.v) >= 0 ? (a.v - b.v) / Math.abs(b.v) : null });
/** With what each of them was a year before, and three months before. */
const beside = l => l.map(p => ({ ...p, year: since(p, l.find(x => year(p, x))), quarter: since(p, l.find(x => { const d = (p.end - x.end) / DAY; return d > 75 && d < 126; })) }));
/** The list with an empty place for each quarter, or each year, that no open report has. */
function filled(l, long = 3) {
  const out = []; for (const p of l) {
    const a = out.at(-1), n = a ? Math.round((p.end - a.end) / DAY / (long * 30.44)) - 1 : 0, whole = a && atEnd(a.end) && atEnd(p.end), d = a && new Date(a.end);
    for (let i = 1; i <= n && i < 13; i++) out.push({ months: p.months, end: whole ? Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1 + i * long, 0) : a.end + ((p.end - a.end) * i) / (n + 1), v: null }); out.push(p);
  } return out;
}

/** The numbers of a line that is no sum: a margin of a quarter is worked out from the profit and the sales of that quarter. */
const PAIRS = { grossm: [['gross', 'revenue'], (a, b) => (a / b) * 100], opm: [['opinc', 'revenue'], (a, b) => (a / b) * 100], netm: [['netinc', 'revenue'], (a, b) => (a / b) * 100], fcf: [['opcash', 'capex'], (a, b) => a - b], taxrate: [['tax', 'pretax'], (a, b) => (b > 0 ? (a / b) * 100 : NaN)] }, BY = new Map(ALL.map(l => [l.id, l]));
/** One of ratios.js: "rd/sales" and "ebitda/sales" can be worked out for each quarter, "cash/share" cannot. */
const pairOf = l => PAIRS[l.id] || (/\/sales$/.test(l.id) && adds(BY.get(l.base) || {}) ? [[l.base, 'revenue'], (a, b) => (b > 0 ? (a / b) * 100 : NaN)] : null);

/**
 * A line over time, from the reports of one company as family() has them: { l, name: [English, Greek], coin, quarters, twelve, years }, or null when no report has it.
 * Each list goes from the oldest to the newest: { end, v, year: { was, by, share } or null, worked, was }. quarters has places with v null for those that no report tells, and twelve the last twelve months at the end of each quarter.
 * `of` takes the line out of one report, for a part of the business that a question names.
 */
export function overTime(l, reports, of = doc => take(l.id, doc)) {
  const pair = pairOf(l); if (pair) return worked(l, pair, reports); let any = null; const raw = reports.flatMap((r, from) => { const x = of(r.doc); if (!x?.spans.length) return []; any = x; return points(x, r.doc).map(p => ({ ...p, from, said: endOf(r.doc) })); }); if (!raw.length) return null;
  const line = any.l, flows = raw.filter(p => p.months), sums = flows.length > 0 && adds(line); let made = []; if (sums) for (let i = 0; i < 3; i++) made = gather(between([...raw, ...made])).filter(p => p.v >= 0 || mayBeLess(line)).filter(p => !raw.some(x => x.months === p.months && close(x.end, p.end)));
  const all = gather([...raw, ...made]).sort((a, b) => a.end - b.end), quarters = all.filter(p => p.months === (flows.length ? 3 : 0)), years = all.filter(p => p.months === 12), find = (months, end) => all.find(p => p.months === months && close(p.end, end));
  return { ...told(line, any, reports), flow: flows.length > 0, quarters: filled(beside(quarters)), years: filled(beside(years), 12), twelve: sums ? filled(beside(twelve(quarters, years, all, find))) : [] };
}
/** The last twelve months on every day that a report has: the year itself, four quarters, or the last year with what was added since and without the same months of the year before. */
function twelve(quarters, years, all, find) {
  const out = [], ends = []; for (const p of all) if (p.months && !ends.some(x => close(x.end, p.end))) ends.push(p);
  for (const q of ends) {
    const own = find(12, q.end), four = [find(3, q.end)].filter(Boolean); while (four.length && four.length < 4) { const next = quarters.find(x => { const d = (four[0].end - x.end) / DAY; return d > 75 && d < 126; }); if (!next) break; four.unshift(next); }
    if (own) { out.push({ ...own, months: 12 }); continue; } if (four.length === 4) { out.push({ months: 12, end: q.end, v: +four.reduce((a, x) => a + x.v, 0).toPrecision(12), worked: true, from: q.from }); continue; }
    for (const months of [9, 6, 3]) { const now = find(months, q.end), then = now && all.find(p => p.months === months && year(now, p)), full = then && years.find(y => Math.abs((now.end - y.end) / DAY - months * 30.4) < 25); if (!full) continue; out.push({ months: 12, end: q.end, v: +(full.v + now.v - then.v).toPrecision(12), worked: true, from: q.from }); break; }
  } return out;
}
const told = (l, x, reports) => ({ l, name: x?.own ? [x.label, x.label] : l.name, coin: coin(reports.at(-1).doc), part: x?.own ? x.part : '' });
/** A line that two others give, time by time. */
function worked(l, [ids, how], reports) {
  const [a, b] = ids.map(id => overTime(BY.get(id) || { id, name: ['', ''] }, reports)); if (!a || !b) return null; const join = k => a[k].map(p => { const q = p.v != null && b[k].find(x => x.v != null && close(x.end, p.end)), v = q ? how(p.v, q.v) : NaN; return { months: p.months, end: p.end, v: Number.isFinite(v) ? v : null, worked: Boolean(p.worked || q?.worked), from: p.from }; }), full = k => beside(join(k).filter(p => p.v != null)), quarters = filled(full('quarters')), out = { ...told({ ...l, pct: l.pct || l.id !== 'fcf', gain: false }, null, reports), flow: true, quarters, years: filled(full('years'), 12), twelve: filled(full('twelve')) }; return out.years.length || quarters.length ? out : null;
}
/** How many quarters have a number. */
export const known = s => (s ? s.quarters.filter(p => p.v != null).length : 0);

/** The lines that the page offers, in the order of a report. */
export const LINES = ['revenue', 'nii', 'gross', 'grossm', 'rd', 'opinc', 'opm', 'netinc', 'netm', 'eps', 'opcash', 'capex', 'fcf', 'buyback', 'dividend', 'cash', 'debt', 'stock', 'receivables', 'deposits', 'equity', 'assets'];
/** Those of them that the reports have at three times or more, as overTime() gives them. */
export const linesOver = reports => LINES.map(id => overTime(BY.get(id), reports)).filter(s => s && (known(s) > 2 || s.years.length > 2));

/* In words */
const count = (n, el) => n.toLocaleString(el ? 'el-GR' : 'en-US', { maximumFractionDigits: 1 });
/** A number of the line as the answers of ask.js write it: "$1.2 billion", "a loss of $3 million", "38.4%". small: for a table, "−$3 million" and with the sign of the money in Greek too. */
export const say = (s, v, el = false, small = false) => value({ l: small ? { ...s.l, gain: false } : s.l, label: '', unit: 'ones', mark: 'x' }, s.coin, el, small)({ v, pct: Boolean(s.l.pct), s: '' });
/** The same for the side of a chart: "$1.2B". */
export function short(s, v) {
  const n = Math.abs(v), minus = v < 0 ? '−' : '', f = (x, d) => x.toLocaleString('en-US', { maximumFractionDigits: d }); if (s.l.pct) return `${minus}${f(n, 1)}%`; const c = s.l.count || s.l.times || s.l.days ? '' : s.coin; if (s.l.per) return `${minus}${c}${n.toFixed(2)}`;
  const [by, w] = n >= 1e12 ? [1e12, 'T'] : n >= 1e9 ? [1e9, 'B'] : n >= 1e6 ? [1e6, 'M'] : n >= 1e3 ? [1e3, 'K'] : [1, '']; return `${minus}${c}${f(n / by, 2)}${w}`;
}
export const month = (end, el = false) => new Date(end).toLocaleDateString(el ? 'el-GR' : 'en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const day = (end, el) => new Date(end).toLocaleDateString(el ? 'el-GR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
/** The change of a number in short, for a table: "+4.2%", "−1.3 points", "from a loss". '' when nothing stands beside it. */
export function change(s, y, el = false) {
  if (!y) return ''; const sign = n => (n > 0 ? '+' : n < 0 ? '−' : ''); if (s.l.pct) { const n = count(Math.abs(y.by), el); return n === '0' ? (el ? 'ίδιο' : 'the same') : `${sign(y.by)}${n} ${el ? (n === '1' ? 'μονάδα' : 'μονάδες') : n === '1' ? 'point' : 'points'}`; }
  if (y.share == null) return y.was < 0 ? (el ? 'από ζημιά' : 'from a loss') : y.was > 0 ? (el ? 'από κέρδος' : 'from a gain') : el ? 'από το μηδέν' : 'from nothing'; const n = count(Math.abs(y.share * 100), el); if (n === '0') return el ? 'ίδιο' : 'the same'; if (y.was < 0) return y.by > 0 ? (el ? 'μικρότερη ζημιά' : 'a smaller loss') : el ? 'μεγαλύτερη ζημιά' : 'a larger loss'; return `${sign(y.share)}${n}%`;
}
/** The end of a sentence: ", 4.2% more than a year before ($1.1 billion)". */
function against(s, y, then, el) {
  if (!y) return ''; const was = say(s, y.was, el), t = (en, gr) => (el ? gr : en), more = y.by > 0; if (s.l.pct) { const n = count(Math.abs(y.by), el); return n === '0' ? t(`, almost the same as ${then}`, `, σχεδόν όσο ${then}`) : t(`, ${n} ${n === '1' ? 'point' : 'points'} ${more ? 'more' : 'less'} than ${then} (${was})`, `, ${n} ${n === '1' ? 'μονάδα' : 'μονάδες'} ${more ? 'πάνω' : 'κάτω'} από ό,τι ${then} (${was})`); }
  if (y.share == null || y.was < 0 || s.l.times || s.l.days || Math.abs(y.share) >= 3) return t(`, and ${then} it was ${was}`, `, ενώ ${then} ήταν ${was}`); const n = count(Math.abs(y.share * 100), el); return n === '0' ? t(`, almost the same as ${then} (${was})`, `, σχεδόν όσο ${then} (${was})`) : t(`, ${n}% ${more ? 'more' : 'less'} than ${then} (${was})`, `, ${n}% ${more ? 'περισσότερα' : 'λιγότερα'} από ό,τι ${then} (${was})`);
}
const NUMBERS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], GREEK_NUMBERS = ['', 'ένα', 'δύο', 'τρία', 'τέσσερα', 'πέντε', 'έξι', 'επτά', 'οκτώ', 'εννέα', 'δέκα'], word = (n, el) => (el ? GREEK_NUMBERS : NUMBERS)[n] || String(n);
/** The end of the list without a hole in it. */
const run = l => { let i = l.length; while (i && l[i - 1].v != null) i--; return l.slice(i); };
/** What the quarters show, in sentences. The first one is the newest quarter. how: 'quarter', 'twelve' or 'year', and top: 1 for the highest first, −1 for the lowest. */
export function sentences(s, { how = 'quarter', top = 0, el = false } = {}) {
  const t = (en, gr) => (el ? gr : en), l = (how === 'twelve' ? s.twelve : how === 'year' ? s.years : s.quarters).filter(p => p.v != null), out = []; if (!l.length) return out; const p = l.at(-1), name = el ? s.name[1] : s.name[0], aYear = t('a year before', 'έναν χρόνο πριν');
  const time = p => (how === 'twelve' ? t(`in the twelve months to ${day(p.end)}`, `στους δώδεκα μήνες ως τις ${day(p.end, true)}`) : how === 'year' ? t(`in the year to ${day(p.end)}`, `στο έτος ως τις ${day(p.end, true)}`) : s.flow ? t(`in the quarter to ${day(p.end)}`, `στο τρίμηνο ως τις ${day(p.end, true)}`) : t(`on ${day(p.end)}`, `στις ${day(p.end, true)}`)), first = `${name}: ${say(s, p.v, el)} ${time(p)}${p.year ? against(s, p.year, aYear, el) : s.flow ? '' : against(s, p.quarter, t('three months before', 'τρεις μήνες πριν'), el)}.`;
  const high = l.reduce((a, b) => (b.v > a.v ? b : a)), low = l.reduce((a, b) => (b.v < a.v ? b : a)), units = how === 'year' ? t('years', 'έτη') : s.flow && how === 'quarter' ? t('quarters', 'τρίμηνα') : t('times', 'χρονικά σημεία'), end = (x, more) => t(`The ${more ? 'highest' : 'lowest'} of the ${word(l.length)} ${units} that the open reports have is ${say(s, x.v)} ${time(x)}.`, `${more ? 'Το υψηλότερο' : 'Το χαμηλότερο'} από τα ${word(l.length, true)} ${units} που έχουν οι ανοιχτές εκθέσεις είναι ${say(s, x.v, true)} ${time(x)}.`);
  if (top && l.length > 1) return [end(top > 0 ? high : low, top > 0), first]; out.push(first); if (l.length > 2) {
    const own = l.filter(x => x.year && x.year.by), up = own.filter(x => x.year.by > 0).length, tail = []; for (const x of [...run(how === 'quarter' ? s.quarters : l)].reverse()) { if (!x.year || Math.sign(x.year.by) !== Math.sign(p.year?.by) || !x.year.by) break; tail.unshift(x); }
    const which = how === 'year' ? t('years', 'έτη') : t('quarters', 'τρίμηνα'); if (how !== 'twelve' && own.length > 1) out.push(tail.length > 1 ? t(`It was ${p.year.by > 0 ? 'more' : 'less'} than a year before in each of the last ${word(tail.length)} ${which}.`, `Ήταν ${p.year.by > 0 ? 'πάνω' : 'κάτω'} από έναν χρόνο πριν και στα ${word(tail.length, true)} τελευταία ${which}.`) : up === own.length ? t(`It was more than a year before in ${up === 2 ? 'both' : `all ${word(up)}`} ${which} that can be compared.`, `Ήταν πάνω από έναν χρόνο πριν και στα ${word(up, true)} ${which} που συγκρίνονται.`) : t(`It was more than a year before in ${word(up)} of the ${word(own.length)} ${which} that can be compared.`.replace('in  of', 'in none of'), up ? `Ήταν πάνω από έναν χρόνο πριν σε ${word(up, true)} από τα ${word(own.length, true)} ${which} που συγκρίνονται.` : `Σε κανένα από τα ${word(own.length, true)} ${which} που συγκρίνονται δεν ήταν πάνω από έναν χρόνο πριν.`));
    const pace = tail.slice(-4).map(x => (s.l.pct || x.year.was < 0 ? null : x.year.share)); if (pace.length > 2 && how === 'quarter' && pace.every(x => x != null && Math.abs(x) < 3)) { const n = pace.map(x => `${x < 0 ? '−' : ''}${count(Math.abs(x * 100), el)}%`), slower = pace.every((x, i) => !i || Math.abs(x) < Math.abs(pace[i - 1])), faster = pace.every((x, i) => !i || Math.abs(x) > Math.abs(pace[i - 1])); out.push(t(`Quarter by quarter the change on the year before was ${n.slice(0, -1).join(', ')} and ${n.at(-1)}${slower ? ', smaller each time' : faster ? ', larger each time' : ''}.`, `Τρίμηνο με τρίμηνο η αλλαγή από έναν χρόνο πριν ήταν ${n.slice(0, -1).join(', ')} και ${n.at(-1)}${slower ? ', μικρότερη κάθε φορά' : faster ? ', μεγαλύτερη κάθε φορά' : ''}.`)); }
  }
  const y = how === 'quarter' && s.twelve.at(-1); if (y && close(y.end, p.end)) out.push(t(`Over the last twelve months: ${say(s, y.v)}${against(s, y.year, 'in the twelve before', false)}.`, `Στους τελευταίους δώδεκα μήνες: ${say(s, y.v, true)}${against(s, y.year, 'στους δώδεκα πριν', true)}.`)); return out;
}
/** What to know about the numbers: how some were worked out, which ones a later report changed, and which quarters are not there. */
export function notes(s, { how = 'quarter', el = false } = {}) {
  const t = (en, gr) => (el ? gr : en), l = how === 'twelve' ? s.twelve : how === 'year' ? s.years : s.quarters, out = []; if (how === 'quarter' && s.flow && l.some(p => p.v != null && p.worked)) out.push(t('A report does not have every quarter by itself. Those with “worked out” are what is left of six months, nine months or a year without the quarters that are known.', 'Μια έκθεση δεν έχει κάθε τρίμηνο χωριστά. Όσα γράφουν «υπολογισμένο» είναι ό,τι μένει από εξάμηνο, εννεάμηνο ή έτος χωρίς τα γνωστά τρίμηνα.'));
  if (how === 'twelve') out.push(t('The twelve months are four quarters together, or the last year with the months since and without the same months a year before.', 'Οι δώδεκα μήνες είναι τέσσερα τρίμηνα μαζί, ή το τελευταίο έτος με τους μήνες που πέρασαν από τότε και χωρίς τους ίδιους μήνες έναν χρόνο πριν.'));
  if (how === 'quarter' && (s.l.per || (s.l.count && s.flow)) && s.quarters.some(p => p.v == null)) out.push(t('The last quarter of a year is missing where only the whole year is in a report, because the number of shares changes and the rest cannot be taken away from it.', 'Λείπει το τελευταίο τρίμηνο του έτους όπου η έκθεση έχει μόνο το έτος, γιατί ο αριθμός των μετοχών αλλάζει και δεν βγαίνει με αφαίρεση.')); else if (how === 'quarter') { const gone = l.filter(p => p.v == null); if (gone.length) out.push(t(`No open report has the quarter${gone.length > 1 ? 's' : ''} that ended about ${gone.slice(0, 4).map(p => month(p.end)).join(', ')}${gone.length > 4 ? ' and others' : ''}.`, `Καμία ανοιχτή έκθεση δεν έχει ${gone.length > 1 ? 'τα τρίμηνα που τελείωσαν' : 'το τρίμηνο που τελείωσε'} περίπου ${gone.slice(0, 4).map(p => month(p.end, true)).join(', ')}${gone.length > 4 ? ' και άλλα' : ''}.`)); }
  const other = l.filter(p => p.v != null && p.was != null); if (other.length) out.push(t(`A later report changed ${other.length > 1 ? 'some of the numbers' : 'a number'}, and the later one counts: ${other.slice(-3).map(p => `${month(p.end)} was ${say(s, p.was)} first`).join(', ')}.`, `Νεότερη έκθεση άλλαξε ${other.length > 1 ? 'μερικούς αριθμούς' : 'έναν αριθμό'} και μετράει η νεότερη: ${other.slice(-3).map(p => `${month(p.end, true)}, πρώτα ${say(s, p.was, true)}`).join(', ')}.`)); return out;
}

/* A question about it */
const N = '(?:\\d+|two|three|four|five|six|seven|eight|ten|twelve|few|several|recent|many)', OVER = new RegExp(`\\b(?:by|per|each|every|for each|for every|in each|in every|of each|of every) quarters?\\b|\\bquarter (?:by|over|after|to|on) quarter\\b|\\b(?:over|across|through|during|in|for|of) (?:the |all )?(?:(?:last|past|recent|previous|open) )?(?:${N} )?quarters\\b|\\b(?:last|past|previous) ${N} quarters\\b|\\bover time\\b|\\b(?:how many )?(?:quarters in a row|(?:consecutive|straight) quarters)\\b|\\b(?:slowing(?: down)?|accelerating|speeding up)\\b|\\b(?:trends?|history)(?: (?:of|in|for))?\\b`), QUARTERLY = /\bquarterly\b/, LOOSE = /^(?:over time|(?:trends?|history)\b.*|quarter (?:over|to|on|after) quarter|quarterly|over (?:the )?(?:last |past )?years|(?:η |την )?(?:εξελιξη|πορεια|ιστορικο|ταση)(?: .*)?|διαχρονικ.*|στον χρονο|με τον καιρο|ετησι.*|τριμηνιαι.*)$/;
const TWELVE = /\b(?:in |over |for |during )?(?:the |its |their )?(?:last|past|trailing|previous) (?:twelve|12)[- ]months?\b|\b[tl]tm\b|\b(?:in |over |for )?(?:the )?(?:last|past) (?:four|4) quarters (?:together|combined|in total|summed)\b/, YEARS = new RegExp(`\\b(?:by|per|each|every|for each|for every|in each|in every) (?:fiscal )?year\\b|\\byear by year\\b|\\bover (?:the )?(?:(?:last|past) )?(?:${N} )?years\\b`);
const TOP = /\b(best|highest|largest|biggest|strongest|top|record|worst|lowest|weakest|smallest)(?: ever)? quarters?\b|\b(?:which|what) quarters? (?:had|has|was|were|is|did|saw|brought)\b.*\b(best|highest|largest|biggest|strongest|most|worst|lowest|weakest|smallest|least|fewest)\b/;
const OVER_GREEK = /(?:σε )?(?:ανα|καθε) τριμηνο|τριμηνο (?:με|προσ|ανα) (?:το )?τριμηνο|τριμηνιαι[α-ω]+|(?:(?:στα|τα|των|για τα|σε) )?(?:τελευται[α-ω]+ )?(?:\d+ |δυο |τρια |τεσσερα |πεντε |εξι |οκτω |δεκα )?(?:τελευται[α-ω]+ )?τριμην(?:α|ων)(?![α-ω])|(?:ποσα |για ποσα )?τριμηνα στη σειρα|επιβραδυν[α-ω]+|επιταχυν[α-ω]+|διαχρονικ[α-ω]+|(?<![α-ω])στον χρονο|με τον καιρο|(?<![α-ω])(?:η |την )?(?:εξελιξη|πορεια|ιστορικο|ταση)(?: (?:των|του|τησ|στισ|στα))?(?![α-ω])|(?:πωσ )?(?:εξελιχθηκ|εξελισσ)[α-ω]+/;
const TWELVE_GREEK = /(?:(?:στουσ|τουσ|των|στο|το|του) )?τελευται[α-ω]+ (?:(?:12|δωδεκα) μην[α-ω]+|δωδεκαμην[α-ω]+)/, YEARS_GREEK = /(?:σε )?(?:ανα|καθε) (?:χρονο|χρονια|ετοσ)|χρονο με (?:τον |τη )?χρονο|ετησι[α-ω]+/, TOP_GREEK = /(?:(?:ποιο|το) )*(?:ειναι |ηταν )?(?:το )?(καλυτερ|μεγαλυτερ|ισχυροτερ|υψηλοτερ|ψηλοτερ|χειροτερ|μικροτερ|χαμηλοτερ|ασθενεστερ)[α-ω]* τριμηνο|(?:σε )?ποιο τριμηνο .*(περισσοτερ|μεγαλυτερ|υψηλοτερ|ψηλοτερ|λιγοτερ|μικροτερ|χαμηλοτερ)[α-ω]*/;
const LEAST = /worst|lowest|weakest|smallest|least|fewest|χειροτερ|μικροτερ|χαμηλοτερ|ασθενεστερ|λιγοτερ/;
/**
 * A question for a line over time: { q, l, words, how: 'quarter' | 'twelve' | 'year', top, el }, or null. q is the question without the words for the time, as asked() of ask.js has it.
 * "quarterly dividend", "over time" and "operating history" stay phrases to look for, because reports write them.
 */
export function wantsTime(text, company = '') {
  const raw = String(text).replace(/\s+/g, ' ').trim(), s = fold(raw).replace(/[?;\u037e.!]+$/, '').trim(); if (s.length < 5 || s.length > 160) return null; const el = /[α-ω]/.test(s), hit = (...l) => l.map(re => re.exec(s)).find(Boolean), top = hit(TOP, TOP_GREEK), twelve = !top && hit(TWELVE, TWELVE_GREEK), years = !top && !twelve && hit(YEARS, YEARS_GREEK), m = top || twelve || years || hit(OVER, OVER_GREEK) || (!/dividend|report|filing|basis|payment/.test(s) && hit(QUARTERLY)); if (!m) return null;
  const left = (top && /^(?:which|what|ποιο|σε ποιο)/.test(m[0]) ? s.replace(/\b(?:which|what) quarters?\b|(?:σε )?ποιο τριμηνο/, ' ').replace(/\b(?:had|has|was|were|is|did|saw|brought|the|best|highest|largest|biggest|strongest|most|worst|lowest|weakest|smallest|least|fewest)\b|(?<![α-ω])(?:ειχε|ηταν|εκανε|εβγαλε|τα|τισ|περισσοτερ[α-ω]*|μεγαλυτερ[α-ω]*|υψηλοτερ[α-ω]*|ψηλοτερ[α-ω]*|λιγοτερ[α-ω]*|μικροτερ[α-ω]*|χαμηλοτερ[α-ω]*)(?![α-ω])/g, ' ') : s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).replace(/\b(?:for|in|of|by|and|show me|give me|draw|chart|graph|plot|table|the|its|their)\s*$|^\s*(?:(?:for|in|of|show me|give me|draw|plot|a|the|its|their|(?:chart|graph|table)(?: of)?)\b\s*)+/g, ' ').replace(/(?<![α-ω])(?:για|σε|στα|των|του|τησ|δειξε μου|δωσε μου|διαγραμμα)\s*$|^\s*(?:δειξε μου |δωσε μου |διαγραμμα |για |των |του |τισ |τα |οι |η |το )+/g, ' ').replace(/^(?:(?:is|are|has|have|been)\b\s*)+|\bgrowth\b|(?<![α-ω])(?:η |την )?(?:αναπτυξη|αυξηση)(?![α-ω])/g, ' ').replace(/\b(?:develop(?:ed|ing)?|evolved?|chang(?:e|ed|ing)|look|do|go|moved?)\s*$/, ' ').replace(/\s+/g, ' ').trim();
  const loose = LOOSE.test(m[0].trim()) && !/[?;\u037e]\s*$/.test(raw), bare = !left || /^(?:how (?:did|has|have|is|was) )?(?:it|they|the company|the business|this company|business|results?|numbers|things|figures|εταιρεια|αποτελεσματα|αριθμοι)(?: (?:do|done|doing|go|gone|develop(?:ed)?|change[d]?|look|perform(?:ed)?))?$/.test(left), q = bare ? asked(el ? 'πωλήσεις' : 'sales', company) : asked(left, company) || asked(`${left}?`, company), l = q && (BY.get(q.id) || (q.line?.id === q.id && q.line)); if (!q || (bare && loose)) return null; const words = bare ? [] : q.words;
  if (!l && !(q.id === 'words' && words.length && !loose)) return null; return { q, l: l || null, words, how: twelve ? 'twelve' : years ? 'year' : 'quarter', top: top ? (LEAST.test(top[0]) ? -1 : 1) : 0, el, all: bare };
}
/** The line that a question names, over time. A part of the business that the company marks comes before the line itself. Null when no report has it. */
export function lineFor(w, reports) {
  // The newest report says which part is meant. An older one may have had another part with that word in its name, and the two are not one line.
  const lead = w.words.length ? reports.map(r => named(w.words, w.q, r.doc)).filter(Boolean).at(-1) : null, of = doc => (lead.member ? named(w.words, w.q, doc, lead.member) : named(w.words, w.q, doc)), own = lead ? overTime({ id: 'own', name: ['', ''] }, reports, doc => { const x = of(doc); return x && !x.member === !lead.member ? { ...x, own: true } : null; }) : null; return own || (w.l && !w.words.length ? overTime(w.l, reports) : null);
}

const cell = v => (v == null ? '' : +v.toPrecision(12));
/** All lines as the rows of a spreadsheet, in full numbers. */
export function timeTable(lines) {
  const rows = []; for (const [k, name] of [['quarters', 'Quarter'], ['twelve', 'Twelve months'], ['years', 'Year']]) { const ends = []; for (const s of lines) for (const p of s[k]) if (p.v != null && !ends.some(e => close(e, p.end))) ends.push(p.end); for (const e of ends.sort((a, b) => a - b)) { const at = lines.map(s => s[k].find(p => p.v != null && close(p.end, e))); rows.push([name, new Date(e).toISOString().slice(0, 10), ...at.map(p => cell(p?.v)), lines.filter((s, i) => at[i]?.worked).map(s => s.name[0]).join('; ')]); } }
  return [['Time', 'Ended', ...lines.map(s => `${s.name[0]}${s.l.pct ? ', %' : ''}`), 'Worked out by the page'], ...rows];
}
