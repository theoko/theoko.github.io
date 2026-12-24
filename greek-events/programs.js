// Churches that publish their services for one month, as a PDF or as a page: "24 THURSDAY CHRISTMAS EVE VESPERAL DIVINE LITURGY 6:30 – 8:30 p.m." The text of a PDF comes from tsearch/pdf.js. No DOM.
import { calm, clean, kindOf } from './extract.js';
const pad = n => String(n).padStart(2, '0'), MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'], ANY = MONTHS.map(m => (m.length > 4 ? `${m}|${m.slice(0, 3)}` : m)).join('|');
const WEEK = '(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?', dayOf = w => ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(w.slice(0, 3).toLowerCase());
const GREEK = /(?:δευτέρα|τρίτη|τετάρτη|πέμπτη|παρασκευή|σάββατο|κυριακή|δευτερα|τριτη|τεταρτη|πεμπτη|παρασκευη|σαββατο|κυριακη)/giu;

/** The month that a link or a file name is about, as "2026-12", or null: "December 2026", "12-DECEMBER_PROGRAMME_2026.pdf", "Dates-Jan2027.pdf", "A3-January27.pdf", "202701 January.pdf". Where the month and the year stand apart, there has to be one of each. */
export function monthOf(text) {
  const t = text.replace(/[_\-.+]|%20/g, ' '), n = t.match(/(?<!\d)(20\d\d)(0[1-9]|1[0-2])(?!\d)/), m = t.match(new RegExp(`(?<!\\p{L})(${ANY})\\s*(20\\d\\d)(?!\\d)`, 'iu')), as = (name, y) => `${y}-${pad(MONTHS.findIndex(x => x.startsWith(name.slice(0, 3).toLowerCase())) + 1)}`; if (m) return as(m[1], m[2]); if (n) return `${n[1]}-${n[2]}`;
  const one = [...new Set([...t.matchAll(new RegExp(`(?<!\\p{L})(?:${ANY})(?!\\p{L})`, 'giu'))].map(x => x[0].slice(0, 3).toLowerCase()))], year = [...new Set([...t.matchAll(/(?<!\d)20\d\d(?!\d)/g)].map(x => x[0]))]; if (one.length === 1 && year.length === 1) return as(one[0], year[0]);
  const short = t.match(new RegExp(`(?<!\\p{L})(${ANY})(2[5-9]|3\\d)(?!\\d)`, 'iu')); return short ? as(short[1], `20${short[2]}`) : null;
}
/** Some sites open a PDF in a viewer of their own, and the link holds the address in base64: "?pdfemb-data=eyJ1cmwiOi…". */
function behindViewer(u) { const d = u.searchParams.get('pdfemb-data'); if (!d) return null; try { const x = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(d.replace(/ /g, '+').replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); return { u: new URL(x.url, u), title: String(x.title || '') }; } catch { return null; } }
/** The links of a page that are about one month from `from` to `to`: { pdfs, pages }, each [address, month], newest month last. */
export function programLinks(html, page, { from, to }) {
  const pdfs = new Map(), pages = new Map(), host = new URL(page).hostname.replace(/^www\./, '');
  for (const m of html.matchAll(/<a\s[^>]*?href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    let u; try { u = new URL(m[1].replace(/&amp;/g, '&'), page); } catch { continue; } const v = behindViewer(u); if (v) u = v.u; if (!/^https?:$/.test(u.protocol)) continue; let name = u.pathname.split('/').pop(); try { name = decodeURIComponent(name); } catch { /* as it stands */ }
    const month = monthOf(v ? v.title : clean(m[2], 200)) || monthOf(name); if (!month || month < from.slice(0, 7) || month > to.slice(0, 7)) continue; u.hash = '';
    if (/\.pdf$/i.test(u.pathname)) pdfs.set(u.href, month); else if (u.hostname.replace(/^www\./, '') === host) pages.set(u.href, month);
  }
  const list = m => [...m].sort((a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0)); return { pdfs: list(pdfs), pages: list(pages) };
}

const HOUR = '(\\d{1,2})(?:[:.](\\d\\d))?\\s*(?:([ap])\\.?\\s?m\\b\\.?|(noon))?', SPAN = new RegExp(`(?<![\\d:.])${HOUR}(?:\\s*(?:[-–—]|to|until)\\s*${HOUR})?(?![\\d:])`, 'gi');
/** "8:45 – 11:30 a.m." and "10:00 – 1:00 p.m.": the first hour takes the half of the day that puts it before the second. */
function hours(m) {
  const min = (h, mm, half, noon) => (noon ? 720 : (+h % 12) * 60 + +(mm || 0) + (half?.toLowerCase() === 'p' ? 720 : 0)); if (+m[1] > 12 || +m[1] < 1 || +(m[2] || 0) > 59) return null;
  if (!m[5]) return m[3] || m[4] ? { start: min(m[1], m[2], m[3], m[4]), stop: null } : null; if (!m[7] && !m[8]) return null; if (+m[5] > 12 || +(m[6] || 0) > 59) return null;
  const stop = min(m[5], m[6], m[7], m[8]); let start = min(m[1], m[2], m[3] || m[7] || 'p', m[4]); if (!m[3] && !m[4] && start >= stop) start -= 720; if (start >= 1080 && stop <= 240) return { start, stop: stop + 1440 }; return start >= 0 && stop > start ? { start, stop } : null;
}
/** "Vespers 4.30": some programs leave the half of the day to the reader. It is taken only where the service leaves one answer: Vespers at 7.30 is in the evening, Matins at 9.00 in the morning. Anything else gives the day without an hour (start: null). A program that also writes 19:00 counts to 24, and then nothing is open (exact). */
const BARE = /(?<![\d:.])(\d{1,2})[:.](\d\d)(?:(?:\s*(?:[-–—]|to|until)\s*|\s+)(\d{1,2})[:.](\d\d)(?![\d:]|\.\d))?(?![\d:]|\.\d)/g, EVENING = /vespers|compline|paraklesis|supplication|salutations|akathist|bridegroom|presanctified/i, MORNING = /matins|orth?ros|orthos|liturgy|hours/i;
const bare = (m, title, exact) => {
  const h = +m[1], e = EVENING.test(title), a = MORNING.test(title); if (h > 23 || (h < 1 && !exact) || +m[2] > 59) return null;
  const pm = exact || h > 11 ? 0 : h < 5 || (h < 7 && e) || (h < 9 && e && !a) ? 12 : h > 6 && a && (!e || h > 8) ? 0 : null; if (pm == null) return { start: null, stop: null };
  // "09:00 – 12:00", or two cells of a table next to each other. A service that starts in the evening may end after midnight.
  const start = (h + pm) * 60 + +m[2]; let stop = m[3] && +m[3] < 24 && +m[4] < 60 ? +m[3] * 60 + +m[4] : null; if (stop != null && stop <= start) stop = !exact && stop + 720 > start ? stop + 720 : start >= 1080 && stop <= 240 ? stop + 1440 : null; return { start, stop: stop != null && stop - start <= 360 ? stop : null };
};
const KIND = 'first|second|hierarch(?:ic)?al|vesperal|resurrectional|festive|festal|archieratical', SERVICE = `(?:(?:${KIND}|(?<!\\bthe\\s)great)\\s+)*(?:matins|orth?ros|orthos|divine\\s+liturgy|vespers|royal\\s+hours|great\\s+hours|paraklesis|supplication)`;
/** A long line keeps the first name of its feast and its services: "Sunday after the Nativity, of the holy ancestors …, Matins and Divine Liturgy". */
function brief(t) { if (t.length <= 150) return t; const i = t.search(new RegExp(`(?<!\\p{L})${SERVICE}(?!\\p{L})`, 'iu')); if (i < 1) return t; const head = t.slice(0, i).split(/[.;:(]|,\s/).find(x => /\p{L}.{8}/u.test(x)); return head ? `${head.trim()}, ${t.slice(i)}` : t; }
const ordinal = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
/** A title as a person would write it: in normal letters, with a comma between the feast and the service. */
function titled(raw, sunday) {
  // A second language behind the first is left out: "Synaxis of the Theotokos Σύναξις της Θεοτόκου". Where Greek comes first and English follows, line by line, the English parts are the title.
  if (/^\P{L}*\p{Script=Greek}/u.test(raw)) { const parts = raw.split(/\p{Script=Greek}(?:(?!\d{1,2}(?:st|nd|rd|th)(?!\p{L}))[^\p{Script=Latin}])*/iu).map(x => clean(x, 300).replace(/^[^\p{L}\d]+|[^\p{L}\d)]+$/gu, '')).filter(x => /\p{L}{3}/u.test(x)); if (parts.length) raw = parts.join(', ').length > 180 ? parts.findLast(x => new RegExp(SERVICE, 'i').test(x)) || parts[0] : parts.join(', '); }
  let t = brief(clean(raw.replace(/\u0002|[\p{Extended_Pictographic}†✝✠]/gu, ' ').replace(/\s*\u0004[\s,]*/g, ', '), 900).replace(/\s+(?=,)/g, '').replace(/(?<!\p{L})(\p{L}{4,})[\s,]+\1(?!\p{L})/giu, '$1').replace(/^[\s,]+/, '')).replace(/^(\P{Script=Greek}*?\p{Script=Latin}{3}\P{Script=Greek}*)\p{Script=Greek}{4}.*$/u, '$1').replace(/[\s/|]+$/, '').replace(/^[\s,;:.·•–—"“”″|&@-]+|(?:[\s,;:–—@-]|\s(?:at|from|begins at|starts at)(?=[\s,;:–—-]*$))+$|(?<=\p{Ll}{4})\.\s*$/giu, '').replace(/^evening\s*[–—:-]+\s*/i, '').replace(/^(?:Evening|EVENING)\s+(?=\p{Lu}{2})/u, '').replace(/\bO\.?\s?&\s?D\.?\s?L\.?(?=\W|$)/g, 'Orthros & Divine Liturgy').replace(/\borthos\b/gi, 'Orthros').replace(/\s*[–—]\s*/g, ', ');
  if (t.split('(').length !== t.split(')').length) t = t.replace(/[()]/g, '');
  // "20 SUNDAY BEFORE THE NATIVITY OF CHRIST Matins": the day belongs to the name of the feast, and the feast is in capitals while the service is not.
  if (sunday && /^(?:before|after|of)\b/i.test(t)) t = 'Sunday ' + t; if (sunday) t = t.replace(/^(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(luke|matthew)\b/i, (x, n, w) => `${ordinal(+n)} Sunday of ${w[0].toUpperCase()}${w.slice(1).toLowerCase()}`); const m = t.match(new RegExp(`(?<=[\\p{L})’'])\\s+(?=${SERVICE}\\b)`, 'iu')), feast = m && t.slice(0, m.index), join = m && !new RegExp(`^${SERVICE}\\b`, 'i').test(t) && !new RegExp(`(?:\\b(?:and|the|of|with|to|for)|&)$|(?:^|[\\s,])(?:${KIND})$|(?:^|[,.;:]\\s*)great$`, 'i').test(feast), low = s => s.replace(/^Sunday (?=\p{Lu}{2})/u, 'SUNDAY ').replace(/^([\d\s]*\p{Lu})(\p{Lu}{4,})$/u, (x, a, b) => a + b.toLowerCase());
  return join ? `${calm(low(feast))}, ${calm(t.slice(m.index).trim())}` : calm(low(t));
}
const SPREAD = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map(w => [...w].join(' ?')).join('|'), GREEK_SHORT = /(?<!\p{L})(?:Δ ?Ε ?Υ|Τ ?Ρ ?Ι|Τ ?Ε ?Τ|Π ?Ε ?Μ|Π ?Α ?Ρ|Σ ?Α ?Β|Κ ?Υ ?Ρ) ?\d/gu;
// The readings of the day are no hours: "Matthew 2:13-23". "St John 7:30" and "11th Sunday of Luke 8:45 – 11:30 a.m." are.
const READING = /(?<!\b(?:sts?|ss|saints?|of|and|the|\d{1,2}(?:st|nd|rd|th)?)\.?\s|&\s)\b(?:[1-3]\s)?(?:genesis|exodus|isaiah|micah|matt(?:hew)?|mark|luke|john|acts|rom(?:ans)?|cor(?:inthians)?|gal(?:atians)?|eph(?:esians)?|phil(?:ippians)?|col(?:ossians)?|thess(?:alonians)?|tim(?:othy)?|titus|heb(?:rews)?|james|peter|jude)\.?\s+[1-9]\d?:[1-9]\d{0,2}(?:\s?[-–]\s?\d{1,3}(?![\d:.]\d))?(?:\s?[;,]\s?\d{1,3}(?::\d{1,3})?(?:\s?[-–]\s?\d{1,3})?(?![\d:.]\d))*(?!\d|\s*[-–:]|\s*[ap]\.?\s?m\b)/gi;
/** Some programs set the day apart letter by letter, "◆ S A T 2 6 T H D E C:". It becomes "SAT 26TH DEC:", and the marks in front of a line go. */
const closed = (t, mo) => t.replace(/[\u200b-\u200f\u2060\ufeff\u00ad]/g, '').replace(READING, ' ').replace(/[\p{Co}◆◇♦❖●•▪■]/gu, ' ').replace(/(\d)\s*(?:π\.?\s?μ|μ\.?\s?μ)\.?\s*(?=[ap]\.?\s?m\b)/giu, '$1 ').replace(/\s+/g, ' ').replace(new RegExp(`(?<!\\p{L})(${SPREAD}) ?(\\d ?\\d?) ?(S ?T|N ?D|R ?D|T ?H)? ?(${[...MONTHS[mo - 1].slice(0, 3).toUpperCase()].join(' ?')})(?!\\p{L})`, 'gu'), (m, w, d, th = '', own) => `${w.replace(/ /g, '')} ${d.replace(/ /g, '')}${th.replace(/ /g, '')} ${own.replace(/ /g, '')}`);
/** "Sunday" and what stands before the date. A second name of a day there is the one that belongs to the date: "SUNDAY OF THE FOREFATHERS Sunday 13.12.26". */
function named(w, feast) { const m = feast && feast.match(new RegExp(`^(.*?)[\\s,]*(?<!\\p{L})(${WEEK})$`, 'iu')); return !m ? { w, feast: feast || '' } : { w: m[2], feast: m[1] && `${w} ${m[1]}` }; }
/**
 * The services in the text of a program for one month ("2026-12"). A line counts only when its day of the week is right for its date, and a program only when most of its lines are, so a text that was read in the wrong order gives nothing.
 * With `named` only lines count that write the month next to the day, for pages that hold more than one month. With `sure` every line needs words between its day and its hour, or the page gives nothing: in "Sat, Jan 23 – 2:00 pm Orthros" nothing tells whether the name stands before the date or behind the hour. Returns events the way the other readers do.
 */
export function programEvents(text, { month, from, to, source, place = '', page, named: strict, sure }) {
  const [y, mo] = month.split('-').map(Number), t = closed(text.replace(/\u00a0/g, ' '), mo), last = new Date(Date.UTC(y, mo, 0)).getUTCDate(), right = (w, d) => d >= 1 && d <= last && new Date(Date.UTC(y, mo - 1, d)).getUTCDay() === dayOf(w);
  const own = `${MONTHS[mo - 1]}|${MONTHS[mo - 1].slice(0, 3)}`, OWN = new RegExp(`(?<!\\p{L})(?:${own})(?!\\p{L})`, 'iu'), OTHER = new RegExp(`^\\s*(?:of\\s+)?(?!(?:${own})(?!\\p{L}))(?:${ANY})(?!\\p{L})`, 'iu'), DATE = `(\\d{1,2})[./](?:0?${mo})[./](?:20)?${String(y).slice(2)}(?!\\d)`, ways = [
    { re: new RegExp(`(?<![\\p{L}\\d:.])(?:(?:${own})\\.?\\s+)?(\\d{1,2})(?:st|nd|rd|th)?[,.\\s–-]{1,3}(?:(?:${GREEK.source})\\s?[/|–-]\\s?)?(${WEEK})(?!\\p{L})(?:,?\\s+(?:${own})\\.?)?(?:,?\\s+${y}(?!\\d))?[:.,]?`, 'giu'), d: 1, w: 2 },
    { re: new RegExp(`(?<!\\p{L})(${WEEK})[.,\\s]{1,3}(?:(?:${own})\\.?\\s+)?(\\d{1,2})(?:st|nd|rd|th)?(?!\\d|[:.]\\d|\\s*[ap]\\.?\\s?m\\b)(?:\\s+(?:of\\s+)?(?:${own})(?!\\p{L}))?(?:,?\\s+${y}(?!\\d))?[:.,]?`, 'giu'), d: 2, w: 1 },
    // "Saturday 19.12.26" and "Friday The Nativity of Christ 25.12.26", as in London.
    { re: new RegExp(`(?<!\\p{L})(${WEEK})(?!\\p{L})[.,\\s]{1,3}((?:[^\\d]|\\d{1,2}(?:st|nd|rd|th)(?!\\p{L})){0,120}?)\\s*${DATE}`, 'giu'), d: 3, w: 1, feast: 2 },
  ].map(x => { const all = [...t.matchAll(x.re)].map(m => ({ i: m.index, end: m.index + m[0].length, d: +m[x.d], ...named(m[x.w], x.feast && m[x.feast]) })), of = all.filter(h => (/^[\s,|]*(20\d\d)(?!\d)/.exec(t.slice(h.end, h.end + 10))?.[1] ?? y) == y), mine = strict ? of.filter(h => OWN.test(t.slice(h.i, h.end))) : of.filter(h => !OTHER.test(t.slice(h.end, h.end + 16))); return { all, mine, good: mine.filter(h => right(h.w, h.d)) }; }).sort((a, b) => b.good.length - a.good.length);
  const { all, mine, good } = ways[0], dates = [...t.matchAll(new RegExp(`(?<![\\d.])\\d{1,2}[./]\\d{1,2}[./](?:20)?\\d\\d(?!\\d)`, 'g'))].map(m => m.index); if (good.length < (strict ? 2 : 3) || good.length < 0.7 * mine.length) return []; const HALF = /\d\s?[ap]\.?\s?m\b/i, some = HALF.test(t), exact = /(?<![\d:.])(?:1[3-9]|2[0-3]):[0-5][05](?![\d:])/.test(t), stops = [...[...t.matchAll(GREEK), ...t.matchAll(GREEK_SHORT)].map(m => m.index), ...ways.flatMap(w => (w === ways[0] ? w.all : w.good).map(h => h.i)), ...dates, ...[...t.matchAll(new RegExp(`(?<!\\p{L})(?:${WEEK})[.,\\s]{1,3}(?:${ANY})\\.?\\s+\\d|(?<!\\p{L})(?:${MONTHS.join('|')})\\s+20\\d\\d(?!\\d)`, 'giu'))].map(m => m.index)].sort((a, b) => a - b), out = [], begins = new Set(all.map(h => h.i));
  // A line ends where anything else that looks like a day or a date begins, also one that is not right, so that no service lands on the day before its own. "13 SUNDAY 11th SUNDAY of Luke" is one line all the same.
  for (const h of good) {
    const to1 = stops.find(i => i >= h.end && !(i < h.end + 3 && /^\d+(?:st|nd|rd|th)/i.test(t.slice(i, i + 5)))) ?? t.length; let part = t.slice(h.end, to1);
    // Behind the last line of a list comes the rest of the page, so it ends with the block that its first hour stands in (\u0002, from pageEvents).
    if (!begins.has(to1)) { const n = part.search(/\d[:.]\d\d|\d\s?[ap]\.?\s?m\b/i), cut = n < 0 ? -1 : part.indexOf('\u0002', n); if (cut > 0) part = part.slice(0, cut); }
    // A page that counts to 24 may say "10am" somewhere else.
    const halves = some && (!exact || HALF.test(part)), ahead = !/\p{L}/u.test(part.slice(0, Math.max(0, part.search(/\d{1,2}[:.]\d\d/)))), date = `${month}-${pad(h.d)}`, at = [...part.matchAll(halves ? SPAN : BARE)].map((m, k, l) => ({ i: m.index, end: m.index + m[0].length, ...(halves ? hours(m) : bare(m, ahead ? part.slice(m.index + m[0].length, l[k + 1]?.index) : part.slice(k ? l[k - 1].index : 0, m.index), exact)) })).filter(x => x.start !== undefined), wall = v => `${v < 1440 ? date : new Date(Date.parse(date + 'T00:00Z') + 864e5).toISOString().slice(0, 10)}T${pad(Math.floor(v / 60) % 24)}:${pad(v % 60)}`, sunday = dayOf(h.w) === 0; if (!at.length || date < from || date > to) continue;
    const first = !/\p{L}/u.test(part.slice(0, at[0].i));   // the hour stands before its service
    if (sure && first) return [];
    at.forEach((x, k) => {
      let title = titled(`${k ? '' : h.feast} ${first ? part.slice(x.end, at[k + 1]?.i ?? part.length) : part.slice(k ? at[k - 1].end : 0, x.i)}`, sunday), about = ''; const then = title.match(/^(.*?\p{L}{3}.*?)[\s,.;:(–-]+(?:to be |and |will be )?(followed by\b.*)$/iu); if (then) { title = then[1]; about = then[2][0].toUpperCase() + then[2].slice(1); }
      if (title.length < 5 || title.length > 200 || (kindOf(title) !== 'service' && !new RegExp(SERVICE, 'i').test(title))) return;
      out.push({ title, start: x.start == null ? date : wall(x.start), end: x.stop == null ? null : wall(x.stop), allDay: x.start == null, ...(x.start == null && { noHour: true }), place, url: page, about, kind: 'service', source });
    });
  }
  return out;
}

/** The months from one day to another, as "2026-12". */
const monthsOf = (from, to) => { const l = []; for (let [y, m] = from.split('-').map(Number); `${y}-${pad(m)}` <= to.slice(0, 7) && l.length < 14; m++) { if (m > 12) { m = 1; y++; } l.push(`${y}-${pad(m)}`); } return l; };
/** The same for a program that stands in the page itself. Either every line writes its month, "THURSDAY 24 December", or the days follow a heading like "December 2026". */
export function pageEvents(html, { from, to, ...more }) {
  const t = clean(html.replace(/<!--[\s\S]*?-->|<(script|style|noscript|svg|template|nav)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<\/(?:table|ul|ol|section)>|<(?:footer|h[1-6])\b/gi, m => ` \u0002 ${m}`).replace(/<\/t[dh]>/gi, ' \u0003 '), 4e5).replace(/(\p{L}[)”’.]?)\s*\u0003\s*(?=\p{L})/gu, '$1 \u0004 ').replace(/\u0003/g, ' '), out = [];
  const heads = [...t.matchAll(new RegExp(`(?<!\\d(?:st|nd|rd|th)?,?\\s)(?<!\\p{L})(${ANY})\\s+(20\\d\\d)(?!\\d)`, 'giu'))];
  for (const month of monthsOf(from, to)) {
    const o = { ...more, from, to, month }, l = programEvents(t, { ...o, named: true });
    out.push(...(l.length ? l : heads.map((h, i) => (monthOf(h[0]) === month ? programEvents(t.slice(h.index + h[0].length, heads[i + 1]?.index), o) : [])).sort((a, b) => b.length - a.length)[0] || []));
  }
  return out;
}
