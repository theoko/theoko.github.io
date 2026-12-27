// The days that lie ahead in documents, notes, calendar files and address books: an appointment, an exam, a flight, the end of a passport, a birthday. Rules only: what a day is for is what stands beside it. It runs in the frame that has no network, next to bills.js, and has no DOM.
import { plain } from './engine.js';
import { days } from './bills.js';

/** What a day can be for, by the words beside it, in English and Greek. The order counts where two stand equally near. */
const CUES = {
  birthday: "(?:birthday|bday|date of birth|place and date of birth|born(?: on| in)?|dob|γενεθλια|(?:ημ(?:ερομηνια|\\/νια|\\.)? )?γεννησησ?|γεννηθηκε)",
  ends: '(?:(?:date of )?expir(?:y|ation|es|ing|e)(?: date| on)?|exp\\.?(?: date)?|valid(?:ity)? (?:until|through|thru|to|till|up to)|best before|use by|(?:cover|policy|contract|lease|warranty|guarantee|subscription|membership|trial|term|offer|sale|permit|visa|insurance) (?:ends?|end date|until)(?: on)?|end date|ends? on|closes(?: on)?|renew(?:al|s)(?: date| on)?|to be renewed|ισχυει (?:εωσ|μεχρι|ωσ)|ισχυ(?:σ|οσ)? (?:εωσ|μεχρι)|(?:ημ(?:ερομηνια|\\/νια|\\.)? )?ληξ(?:η|ησ|εωσ)(?: ισχυοσ| συμβασησ| συμβολαιου| ασφαλισησ| ασφαλειασ| εγγυησησ)?|ληγει|ληγουν|αναλωση (?:εωσ|πριν)|ανανεωσ(?:η|ησ))',
  due: "(?:(?:payment |invoice )?due(?: date| by| on| before)?|deadlines?|cut-?off(?: date)?|closing date|last (?:day|date|chance)|(?:final|latest) date|no later than|not later than|(?:r\\.?s\\.?v\\.?p\\.?|pay(?:able)?|respond|reply|register|enrol+|sign(?: up)?|send|complete|submit(?:ted)?|submission|book|order|claim|file|cancel|apply|applications?|return(?:ed)?|deliver(?:ed)?|confirm|hand(?:ed)? in|let (?:us|me) know|received?)(?: [^.;:]{0,60}?)? (?:by|before|until)|r\\.?s\\.?v\\.?p\\.?|προθεσμι(?:α|ασ)(?: πληρωμησ| υποβολησ)?|καταληκτικη(?: ημερομηνια)?|το αργοτερο|(?:εξοφληση|πληρωμη|υποβολη|αιτησεισ|εγγραφεσ|παραδοση|δηλωση|πληρωτε\\p{L}+|πληρωστε|απαντηστε|απαντηση|επιστροφη)(?: [^.;:]{0,40}?)? (?:εωσ|μεχρι|ωσ|πριν))",
  trip: '(?:flights?|depart(?:s|ure|ing|ures)?|arriv(?:al|es|e|ing)|boarding|check-? ?(?:in|out)|ferry|train|outbound|inbound|return (?:flight|trip|journey)|pick-? ?up|drop-? ?off|travel(?:ling)? (?:date|on)|cruise|embarkation|trip|vacation|διακοπεσ|πτησ(?:η|ησ|εισ|εων)|πεταω|πεταμε|αναχωρησ(?:η|ησ)|αφιξ(?:η|ησ)|επιβιβαση|πλοιο|τρενο|ταξιδι|επιστροφη|παραλαβη οχηματοσ)',
  meet: "(?:appointments?|appt|meetings?|meet(?: with| at| on)?|interviews?|exams?|examinations?|mid-?terms?|finals?|quiz(?:zes)?|test(?: date)?|visits?|viewing|inspection|hearing|court date|surgery|operation|check-? ?up|dentist|doctor|dr\\.?|vet|clinic|lab|class(?:es)?|lectures?|seminar|webinar|conference|workshop|training|orientation|open day|wedding|baptism|christening|funeral|memorial|party|concert|show|ceremony|graduation|dinner|lunch|brunch|reunion|rehearsal|recital|match|race|marathon|game|reservation|reserved|booking|booked|event|call with|rendez-?vous|moving day|delivery|ραντεβου|συναντηση|συνεντευξη|συνελευση|συνεδριαση|συσκεψη|εξετασ(?:η|ησ|εισ|εων)|διαγωνισμα|επισκεψη|αυτοψια|δικασιμοσ?|δικαστηριο|χειρουργειο|επεμβαση|οδοντιατροσ?|γιατροσ?|κτηνιατροσ?|μαθημα|διαλεξη|σεμιναριο|συνεδριο|εκδηλωση|γαμοσ?|βαφτιση|βαπτιση|κηδεια|μνημοσυνο|γιορτη|παρτι|συναυλια|παρασταση|ορκωμοσια|τελετη|δειπνο|γευμα|κρατηση|αγωνασ?|παραδοση)",
  starts: '(?:start(?:s|ing)?(?: date| on)?|begin(?:s|ning)?(?: on)?|commenc(?:es|ement|ing)|effective(?: from| date| on)?|first day|move-? ?in|opens?(?: on)?|launch|εναρξ(?:η|ησ)|ξεκιν(?:α|αει|ημα)|αρχιζει|αρχιζουν|πρωτη μερα|ισχυει απο)',
};
const KINDS = Object.keys(CUES), RX = Object.fromEntries(KINDS.map(k => [k, new RegExp(`(?<![\\p{L}\\d-])${CUES[k]}(?!\\p{L})`, 'gu')])), HAS = Object.fromEntries(KINDS.map(k => [k, new RegExp(RX[k].source, 'u')]));
/** Days on which something was written or paid. Nobody waits for them. */
const PAST = /(?<![\p{L}-])(?:(?:invoice|issue|bill|billing|receipt|order|purchase|statement|payment|transaction|print(?:ed)?|publication|signature) date|date (?:of issue|issued|paid|of purchase|printed|signed)|issued(?: on)?|paid on|updated(?: on)?|last (?:updated|modified|changed)|created(?: on)?|printed(?: on)?|published(?: on)?|signed on|copyright|version|as of|(?:ημ(?:ερομηνια|\/νια|\.)? )(?:εκδοσησ|παραστατικου|πληρωμησ|αγορασ|τιμολογιου|εκτυπωσησ)|εκδοθηκε|ενημερωθηκε)(?!\p{L})/gu;

const MONTHS = ['jan(?:uary)?|ιαν(?:ουαριο[συ]?)?|γεναρη', 'feb(?:ruary)?|φεβ(?:ρουαριο[συ]?)?|φλεβαρη', 'mar(?:ch)?|μαρ(?:τιο[συ]?)?|μαρτη', 'apr(?:il)?|απρ(?:ιλιο[συ]?)?|απριλη', 'may|μαι(?:ο[συ]?)?|μαη', 'june?|ιουν(?:ιο[συ]?)?|ιουνη', 'july?|ιουλ(?:ιο[συ]?)?|ιουλη', 'aug(?:ust)?|αυγ(?:ουστο[συ]?)?', 'sept?(?:ember)?|σεπτ?(?:εμβριο[συ]?|εμβρη)?', 'oct(?:ober)?|οκτ(?:ωβριο[συ]?|ωβρη)?', 'nov(?:ember)?|νοε(?:μβριο[συ]?|μβρη)?', 'dec(?:ember)?|δεκ(?:εμβριο[συ]?|εμβρη)?'];
const WEEK = ['sun(?:day)?|κυρ(?:ιακη)?', 'mon(?:day)?|δευ(?:τερα)?', 'tue(?:s(?:day)?)?|τρι(?:τη)?', 'wed(?:nesday)?|τετ(?:αρτη)?', 'thu(?:r(?:s(?:day)?)?)?|πεμ(?:πτη)?', 'fri(?:day)?|παρ(?:ασκευη)?', 'sat(?:urday)?|σαβ(?:βατο)?'];
const M = MONTHS.map(m => `(${m})`).join('|'), DAY = '(3[01]|[12]\\d|0?[1-9])(?:st|nd|rd|th|η|ησ)?', END = '(?![\\p{L}\\d])(?!,? ?(?:19|20)\\d\\d)(?! ?[:%€$£])';
/** A day without its year: "Friday 12 March", "March 12". */
const SHORT = [new RegExp(`(?<![\\d.,/:-])${DAY}[ .-]{1,2}(?:of )?(?:${M})\\.?${END}`, 'gu'), new RegExp(`(?<!\\p{L})(?:${M})\\.? ${DAY}${END}`, 'gu')], WEEKDAY = new RegExp(`(?<!\\p{L})(?:${WEEK.map(w => `(${w})`).join('|')})\\.?,? ?(?:the |στισ |τισ )?$`, 'u');
const CLOCK = /(?<![\d.:/-])(?:([01]?\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?(?: ?(am|pm|a\.m\.|p\.m\.|π\.?μ\.?|μ\.?μ\.?)(?!\p{L}))?|(1[0-2]|0?[1-9])(?:\.([0-5]\d))? ?(am|pm|a\.m\.|p\.m\.|π\.?μ\.?|μ\.?μ\.?)(?!\p{L})|(?<=(?:στισ|ωρα:?|στη) )([01]?\d|2[0-3])(?:\.([0-5]\d))?(?![\d./-]))/gu;
/** "12-14 March 2027": what stands before the last day of some days in a row. */
const SPAN = /(?<![\d.,/:-])(3[01]|[12]\d|0?[1-9])(?:st|nd|rd|th|η|ησ)? ?(?:-|–|—|to|until|and|&|εωσ|μεχρι|και|ωσ) ?(?:the |την? |τισ )?$/u;
const LEAD = /^\s*(?:#+ |>+ |[-*+•·] |\d{1,3}[.)] )?\s*(?:\[[ xX]?\] )?/;
const ITEM = /^\s*(?:[-*+•·]|\d{1,3}[.)]) /, THROUGH = /^ ?(?:-|–|—|to|until|till|through|εωσ|μεχρι|ωσ) ?(?:the |την? |τισ |στισ )?(?:\p{L}{2,9}\.?,? )?$/u;
/** The cells of a line of a table, with where each begins. */
function cells(l, sep) { const out = [{ at: 0, s: '' }]; let q = false; for (let i = 0; i < l.length; i++) { const c = l[i]; if (c === '"') q = !q; else if (c === sep && !q) { out.push({ at: i + 1, s: '' }); continue; } out.at(-1).s += c === '"' ? ' ' : c; } return out; }
const WRITTEN = new RegExp(PAST.source, 'u'), two = n => String(n).padStart(2, '0'), iso = (y, m, d) => { const t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? `${y}-${two(m)}-${two(d)}` : ''; }, noon = day => Date.parse(day + 'T12:00Z');

/** "10:30", "3 pm", "στις 7": the hour that a line names, as "15:00", or ''. */
function hour(low, from, to) {
  let best = '', far = 1e9; for (const m of low.matchAll(CLOCK)) { const end = m.index + m[0].length, gap = m.index >= to ? m.index - to : from - end + 20; if (gap < 0 || gap > 60 || gap >= far) continue; let h = +(m[1] ?? m[4] ?? m[7]); const min = m[2] ?? m[5] ?? m[8] ?? '00', half = (m[3] || m[6] || '').replace(/\./g, ''); if (/^(?:pm|μμ)$/.test(half) && h < 12) h += 12; if (/^(?:am|πμ)$/.test(half) && h === 12) h = 0; best = `${two(h)}:${min}`; far = gap; } return best;
}
/** The year of a day that names none: with its weekday the last year in which that fits, which may have passed, else the first one from a month before the paper was written. */
function yearOf(m, d, week, written) {
  const y = new Date(written).getUTCFullYear(), late = [y - 1, y, y + 1].map(v => iso(v, m, d)).filter(x => x && noon(x) >= written - 30 * 864e5); if (week >= 0) return [...late, ...[0, 1, 2, 3, 4, 5, 6].map(v => iso(y - v, m, d))].find(x => x && new Date(noon(x)).getUTCDay() === week) || ''; return late[0] || '';
}
/** What stands beside a day: the kinds, the nearest first, or null for a day on which a paper was written. */
function beside(low, from, to) {
  const near = m => { const end = m.index + m[0].length; return end <= from ? from - end : m.index >= to ? m.index - to + 15 : 0; }, best = re => Math.min(...[...low.matchAll(re)].map(near)); const l = KINDS.map(k => [k, best(RX[k])]).filter(x => x[1] <= 90).sort((a, b) => a[1] - b[1]); return best(PAST) < (l[0]?.[1] ?? 60) ? null : l.map(x => x[0]);
}

/**
 * The days in a text: [{ day: 'YYYY-MM-DD', time, kinds, text, line, guess }], lines from 1. `written` is when the file was last changed. `first`: 3/4/2027 is in March, unless another day of the text shows the other order.
 * `guess` says that the year is not in the text. A birthday keeps the year of birth and has `yearly`.
 */
export function dates(text, written, first = false, most = 300) {
  const own = String(text).normalize('NFC').slice(0, 400000).split('\n').slice(0, 12000).map(l => l.slice(0, 600)), rows = own.map(l => plain(l)), out = [], seen = new Set(); const greek = /[α-ω]{3}/.test(rows.slice(0, 400).join('\n')); const euro = /€/.test(text) && !/\$/.test(text); let order = first && !greek && !euro, sure = greek || euro;
  scan: for (const r of rows) for (const m of r.matchAll(/(?<![\d.,/-])(\d{1,2})[-/.](\d{1,2})[-/.](?:20)?\d\d(?!\d)/g)) { if (+m[1] > 12) { order = false; sure = true; break scan; } if (+m[2] > 12) { order = sure = true; break scan; } }
  // 10/1/2027 is in October for one reader and in January for another. Where nothing in the text tells, the other day goes along.
  const other = (s, day) => { const m = sure ? null : /^(\d{1,2})[-/](\d{1,2})[-/]/.exec(s), o = m && m[1] !== m[2] ? iso(+day.slice(0, 4), +day.slice(8), +day.slice(5, 7)) : ''; return o && { or: o }; };
  const above = i => { for (let j = i - 1; j >= Math.max(0, i - 3); j--) if (own[j].trim()) return j; return -1; };
  // The first line of a table says what stands under it: "Name, Birthday, Phone".
  let table = null; const heads = low => { for (const sep of ['\t', ';', ',', '|']) { const l = cells(low, sep); if (l.length < 2 || l.some(c => c.s.trim().length > 40)) continue; const kinds = l.map(c => { const s = c.s.trim(); return WRITTEN.test(s) ? null : KINDS.filter(k => HAS[k].test(s)); }); if (kinds.some(k => k === null || k.length)) return { sep, kinds }; } return null; };
  for (let i = 0; i < rows.length && out.length < most; i++) {
    const low = rows[i]; if (!low.trim()) { table = null; continue; } if (/^\s*(?:[-*+] )?\[x\] /.test(low)) continue; if (!/\d/.test(low)) { table = heads(low) || table; continue; } const open = (table ? low.replaceAll(table.sep, ' ') : low).replace(/(?<=\d)[-–—](?=\d{1,2}(?:st|nd|rd|th|η|ησ)? \p{L}{3})/gu, ' '), found = days(open, order).map(d => ({ ...d, guess: false }));
    SHORT.forEach((re, back) => { for (const m of open.matchAll(re)) { const at = m.index, end = at + m[0].length; if (found.some(f => at < f.end && end > f.at)) continue; const part = m.slice(1), n = back ? part.findIndex(Boolean) + 1 : part.slice(1).findIndex(Boolean) + 1, d = +(back ? part[12] : part[0]), w = WEEKDAY.exec(low.slice(0, at)), week = w ? w.slice(1).findIndex(Boolean) : -1, day = yearOf(n, d, week, written); if (day) found.push({ day, at, end, guess: true, week: week >= 0 }); } });
    // "12 March 2027 - 19 March 2027" is one thing that lasts, and from one year to another it is a beginning and an end.
    found.sort((a, b) => a.at - b.at); for (let k = found.length - 1; k > 0; k--) { const a = found[k - 1], b = found[k]; if (!THROUGH.test(low.slice(a.end, b.at)) || b.day <= a.day) continue; if (noon(b.day) - noon(a.day) <= 45 * 864e5) { a.until = b.until || b.day; a.end = b.end; found.splice(k, 1); } else { a.role = 'starts'; b.role = 'ends'; } }
    for (const f of found) {
      const run = SPAN.exec(low.slice(0, f.at)), start = run && +run[1] < +f.day.slice(8) && /\p{L}/u.test(low.slice(f.at, f.end)) ? f.day.slice(0, 8) + two(run[1]) : '', until = start ? f.until || f.day : f.until; if (start) f.at = run.index;
      if (table) { const l = cells(low, table.sep), n = l.findLastIndex(c => c.at <= f.at), kind = l.length > 1 && l.length <= table.kinds.length + 1 ? table.kinds[n] : undefined; if (kind === null) continue; if (kind?.length) { const said = l.map(c => own[i].slice(c.at, c.at + c.s.length).replace(/"/g, ' ').trim()).filter(Boolean).join(' · ').replace(/\s+/g, ' ').slice(0, 220), key = `${f.day} ${plain(said)}`; if (!seen.has(key)) { seen.add(key); out.push({ day: f.day, time: hour(low, f.at, f.end), kinds: kind, text: said, line: i + 1, guess: false, ...other(low.slice(f.at, f.end), f.day), ...(kind[0] === 'birthday' && { yearly: true }) }); } continue; } }
      const rest = (low.slice(0, f.at) + low.slice(f.end)).replace(/[^\p{L}]/gu, ''), up = above(i); let kinds = beside(low, f.at, f.end), said = own[i].replace(LEAD, '').trim(); if (!kinds) continue; const time = hour(low, f.at, f.end);
      // "Date of expiry" on one line and the day alone on the next, or a heading above "14 March 2027, 10:30".
      if (rest.length < 14 && up >= 0 && !(ITEM.test(own[i]) && ITEM.test(own[up]))) { const over = beside(rows[up], rows[up].length, rows[up].length); if (!kinds.length && !over) continue; if (!days(rows[up], order).length && own[up].trim().length <= 120) { if (!kinds.length) kinds = over || []; said = `${own[up].replace(LEAD, '').trim().replace(/[:,]$/, '')}: ${said}`; } }
      if (f.role && !kinds.includes(f.role)) kinds = [f.role, ...kinds.filter(k => k !== 'starts' && k !== 'ends')]; if (f.guess && !kinds.length && !time && !f.week && !(said.length <= 80 && (/^\s*(?:$|[.,;:!)(–-])/.test(low.slice(f.end)) || /(?:^|[:,;–-]|(?<!\p{L})(?:on|the|στισ|τισ|την)) ?$/u.test(low.slice(0, f.at).replace(LEAD, ''))) && Math.abs(noon(f.day) - written - 40 * 864e5) < 45 * 864e5)) continue; const yearly = kinds[0] === 'birthday', key = `${f.day} ${plain(said)}`; if (seen.has(key)) continue; seen.add(key);
      out.push({ day: start || f.day, time, kinds, text: said.replace(/\s+/g, ' ').slice(0, 220), line: i + 1, guess: f.guess && !yearly, ...other(low.slice(f.at, f.end), f.day), ...(yearly && { yearly }), ...(until && !yearly && { until }) });
    }
  }
  return out;
}

/** The lines of a calendar file or an address book, [text, number]. A long one goes on after a space. */
const unfolded = text => { const out = []; String(text).split(/\r\n?|\n/).forEach((l, i) => { if (/^[ \t]/.test(l) && out.length) out.at(-1)[0] += l.slice(1); else out.push([l, i + 1]); }); return out; }, clean = s => s.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
const WD = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
/** "FREQ=WEEKLY;BYDAY=TU" as { freq, every, on, nth, until, count }, or { odd: true } for a rule that is not read here. */
function rule(s) {
  const r = Object.fromEntries(s.toUpperCase().split(';').map(p => p.split('='))), by = r.BYDAY ? r.BYDAY.split(',').map(d => /^([+-]?\d+)?(SU|MO|TU|WE|TH|FR|SA)$/.exec(d)) : [], freq = { DAILY: 'day', WEEKLY: 'week', MONTHLY: 'month', YEARLY: 'year' }[r.FREQ];
  if (!freq || r.BYSETPOS || r.BYWEEKNO || r.BYYEARDAY || by.some(d => !d) || (freq === 'year' && by.length) || (freq === 'month' && by.some(d => !d[1])) || (r.BYMONTHDAY && !/^\d+$/.test(r.BYMONTHDAY))) return { odd: true };
  return { freq, every: +r.INTERVAL || 1, on: by.map(d => WD.indexOf(d[2])), nth: +(by[0]?.[1] || 0), until: /^(\d{4})(\d\d)(\d\d)/.exec(r.UNTIL || '')?.slice(1).join('-') || '', count: +r.COUNT || 0 };
}
/** The events and tasks of a calendar file. A time in world time becomes the one on the clock of this computer, and one that comes back has `repeat`, or `yearly` when it is a birthday. `zone` is the clock that a time is of. */
export function events(text) {
  const out = []; let e = null; unfolded(text).forEach(([l, i]) => { if (/^BEGIN:V(?:EVENT|TODO)/i.test(l)) e = { line: i, not: [] }; else if (/^END:V(?:EVENT|TODO)/i.test(l)) { if (e?.day && !e.off) { const own = plain(e.text || ''), day = /birthday|γενεθλια/.test(own), kind = day ? 'birthday' : e.todo ? 'due' : KINDS.find(k => k !== 'birthday' && HAS[k].test(own)) || 'meet'; out.push({ day: e.day, time: e.time || '', kinds: [kind], text: [e.text, e.place].filter(Boolean).join(', '), line: e.line, guess: false, ...(e.zone && { zone: e.zone }), ...(day && (!e.repeat || e.repeat.freq === 'year') ? { yearly: true, any: true } : e.repeat && { repeat: e.repeat, not: e.not }) }); } e = null; } if (!e) return;
    const m = /^(DTSTART|DUE)[^:]*:(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?/i.exec(l); if (m && !(e.day && m[1].toUpperCase() === 'DTSTART')) { e.todo = m[1].toUpperCase() === 'DUE'; e.day = iso(+m[2], +m[3], +m[4]); if (m[5]) { e.time = `${m[5]}:${m[6]}`; e.zone = /TZID="?([^":;]+)/i.exec(l)?.[1] || ''; } if (m[8]) { const t = new Date(Date.UTC(+m[2], m[3] - 1, +m[4], +m[5], +m[6])); e.day = iso(t.getFullYear(), t.getMonth() + 1, t.getDate()); e.time = `${two(t.getHours())}:${two(t.getMinutes())}`; } }
    const s = /^SUMMARY[^:]*:(.*)$/i.exec(l); if (s) e.text = clean(s[1]).slice(0, 220); const p = /^LOCATION[^:]*:(.*)$/i.exec(l); if (p) e.place = clean(p[1]).slice(0, 120); if (/^RRULE:/i.test(l)) e.repeat = rule(l.slice(6)); if (/^EXDATE/i.test(l)) e.not.push(...[...l.matchAll(/(\d{4})(\d\d)(\d\d)(?!\d)/g)].map(x => x.slice(1).join('-'))); if (/^STATUS:(?:CANCELLED|COMPLETED)/i.test(l)) e.off = true; });
  return out;
}
/** The birthdays of an address book. One without a year stands as 0000. */
export function births(text) {
  const out = []; let name = '', day = '', line = 0; unfolded(text).forEach(([l, i]) => { if (/^BEGIN:VCARD/i.test(l)) { name = day = ''; line = i; } const n = /^FN[^:]*:(.+)$/i.exec(l), b = /^BDAY[^:]*:(?:(\d{4})-?|--)(\d\d)-?(\d\d)/i.exec(l); if (n) name = clean(n[1]); if (b) day = `${b[1] || '0000'}-${b[2]}-${b[3]}`; if (/^END:VCARD/i.test(l) && day && name) out.push({ day, time: '', kinds: ['birthday'], text: name, line, guess: false, yearly: true }); }); return out;
}
/** Every day that a file names, by its kind. */
export const calls = (name, text, written, first) => (/\.ics$/i.test(name) ? events(text) : /\.vcf$/i.test(name) ? births(text) : dates(text, written, first));
