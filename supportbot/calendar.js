// The dates of a document for a calendar: the days that a text names, and a file that every calendar opens. No DOM and no network.
const plain = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ');
const MONTHS = ['jan|ιαν', 'feb|φεβ', 'mar|μαρ', 'apr|απρ', 'may|μαι', 'jun|ιουν', 'jul|ιουλ', 'aug|αυγ', 'sep|σεπ', 'oct|οκτ', 'nov|νοε', 'dec|δεκ'].map(m => new RegExp(`^(?:${m})`));
const NTH = 'first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|fifteenth|twentieth'.split('|'), NTH_DAY = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20], NTH_EL = 'πρωτη|δευτερη|τριτη|τεταρτη|πεμπτη|εκτη|εβδομη|ογδοη|ενατη|δεκατη'.split('|');
const two = n => String(n).padStart(2, '0'), day = (y, m, d) => { const t = new Date(Date.UTC(y, m - 1, d)); return m >= 1 && m <= 12 && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? `${y}-${two(m)}-${two(d)}` : ''; };
/**
 * What a date of a document means: { on: '2027-08-31' }, or { each: 5 } for the fifth of every month. Null when it does not name one day: without a year, only a month, or 3/4/2027, which is April for one reader and March for another.
 * `order` settles the last case: 'day' or 'month' first.
 */
export function dayOf(value, order = '') {
  const t = plain(value).replace(/^(?:the|την?|τισ|στισ|η) /, '').trim(); let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t); const on = s => (s ? { on: s } : null); if (m) return on(day(+m[1], +m[2], +m[3]));
  if ((m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4}|\d{2})$/.exec(t))) { const [a, b] = [+m[1], +m[2]], y = m[3].length === 2 ? 2000 + +m[3] : +m[3]; return a > 12 || a === b || value.includes('.') ? on(day(y, b, a)) : b > 12 ? on(day(y, a, b)) : order === 'day' ? on(day(y, b, a)) : order === 'month' ? on(day(y, a, b)) : null; }
  const month = w => MONTHS.findIndex(r => r.test(w)) + 1; if ((m = /^(\d{1,2})(?:st|nd|rd|th|η|ησ|οσ)?(?: of)? ([\p{L}]{3,})\.?,? (\d{4})$/u.exec(t)) && month(m[2])) return on(day(+m[3], month(m[2]), +m[1]));
  if ((m = /^([\p{L}]{3,})\.? (\d{1,2})(?:st|nd|rd|th)?,? (\d{4})$/u.exec(t)) && month(m[1])) return on(day(+m[3], month(m[1]), +m[2]));
  // The fifth of each month. "Of the month" alone may be any month.
  if (!/(?:each|every|καθε) (?:month|μηνα)$/.test(t) || /working|business|εργασιμη|πενθημερο|δεκαημερο|\bdays\b/.test(t)) return null; if (/^(?:last|τελευταια)/.test(t)) return { each: -1 };
  const n = +/^\d{1,2}/.exec(t)?.[0] || NTH_DAY[NTH.indexOf(t.split(' ')[0])] || NTH_EL.indexOf(t.split(' ')[0]) + 1; return n >= 1 && n <= 31 ? { each: n } : null;
}
/** Whether a document writes the day first or the month: the Greek ones the day, and in others a number above 12 tells it. */
export function orderOf(items, greek) {
  if (greek) return 'day'; const l = items.flatMap(x => x.values).map(v => /^(\d{1,2})[./-](\d{1,2})[./-]\d{2,4}$/.exec(v)).filter(Boolean), day = l.some(m => +m[1] > 12), month = l.some(m => +m[2] > 12); return day === month ? '' : day ? 'day' : 'month';
}
/** The dates of a document (facts.js, the kind 'date') that a calendar can take: { list: [{ on or each, text, value, section }], past, unclear }. Days before `today` are counted in `past`, dates that name no day in `unclear`. */
export function days(items, { today, greek = false, order = orderOf(items, greek) }) {
 
  const list = [], seen = new Set(); let past = 0, unclear = 0; for (const x of items) for (const value of x.values) { const d = dayOf(value, order); if (!d) { unclear++; continue; } if (d.on && d.on < today) { past++; continue; } const key = `${d.on || d.each} ${x.text}`; if (!seen.has(key)) { seen.add(key); list.push({ ...d, value, text: x.text, section: x.section }); } }
  return { list: list.sort((a, b) => (a.each ? 1 : 0) - (b.each ? 1 : 0) || (a.on < b.on ? -1 : a.on > b.on ? 1 : 0)), past, unclear };
}

const cut = (s, n) => (s.length <= n ? s : s.slice(0, Math.max(s.lastIndexOf(' ', n), n / 2)).replace(/[,.;:]$/, ''));
/** What stands in the calendar: the sentence. Of a long one the beginning, and the words around the date when they come later. */
export function titleOf({ text, value }, most = 90) {
  if (text.length <= most) return text.replace(/[.;]$/, ''); const at = Math.max(0, text.indexOf(value)), end = at + value.length; if (end <= most - 2) return `${cut(text, most - 2)} …`;
  const from = text.indexOf(' ', Math.max(0, at - 25)) + 1; return `${cut(text.slice(0, from), most - 30 - value.length).trim()} … ${text.slice(Math.min(from, at), end)}`;
}
const safe = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'), hash = s => { let a = 0x811c9dc5; for (const c of s) { a ^= c.codePointAt(0); a = Math.imul(a, 0x01000193); } return (a >>> 0).toString(36); };
/** A line of a calendar file has 75 bytes at most. The rest goes on the next one, after a space. */
const folded = line => { const enc = new TextEncoder(), out = []; let cur = '', n = 0; for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 74) { out.push(cur); cur = ' '; n = 1; } cur += ch; n += b; } return [...out, cur].join('\r\n'); };
/** A calendar file with whole days, or with an hour where one is given as `time`. `until` is the last of several days, and `yearly` one that comes back every year. One that comes every month begins on its next day after `today` and goes on for a year, since the document may end before the calendar does. */
export function calendar(list, { name, today, where = () => '', stamp = new Date().toISOString(), by = 'supportbot' }) {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${by}//EN`, 'CALSCALE:GREGORIAN', `X-WR-CALNAME:${safe(name)}`], bare = s => s.replace(/-/g, ''), [y, m, d] = today.split('-').map(Number);
  for (const x of list) {
    let on = x.on; if (x.each) { const at = n => { const last = new Date(Date.UTC(y, m - 1 + n + 1, 0)); return new Date(Date.UTC(last.getUTCFullYear(), last.getUTCMonth(), x.each < 0 ? last.getUTCDate() : x.each)).toISOString().slice(0, 10); }; on = [0, 1, 2, 3].map(at).find(s => s >= today && (x.each < 0 || +s.slice(8) === x.each)); }
    const last = x.until > on ? x.until : on, next = new Date(Date.parse(`${last}T00:00Z`) + 864e5).toISOString().slice(0, 10), hour = x.time && last === on ? x.time.replace(':', '') + '00' : '', place = where(x.section);
    L.push('BEGIN:VEVENT', `UID:${hash(x.text + (x.on || x.each))}-${hash(name)}@${by}`, `DTSTAMP:${stamp.replace(/[-:]|\.\d+/g, '')}`, ...(hour ? [`DTSTART:${bare(on)}T${hour}`, 'DURATION:PT1H'] : [`DTSTART;VALUE=DATE:${bare(on)}`, `DTEND;VALUE=DATE:${bare(next)}`])); if (x.yearly) L.push('RRULE:FREQ=YEARLY'); if (x.each) L.push(`RRULE:FREQ=MONTHLY;BYMONTHDAY=${x.each};COUNT=12`);
    L.push(`SUMMARY:${safe(titleOf(x))}`, `DESCRIPTION:${safe([x.text, [name, place].filter(Boolean).join(', ')].join('\n'))}`, 'TRANSP:TRANSPARENT', 'END:VEVENT');
  }
  return [...L, 'END:VCALENDAR'].map(folded).join('\r\n') + '\r\n';
}
