// Churches that print their services for one month as a PDF: "24 THURSDAY CHRISTMAS EVE VESPERAL DIVINE LITURGY 6:30 – 8:30 p.m." The text of the PDF comes from tsearch/pdf.js. No DOM.
import { calm, clean, kindOf } from './extract.js';
const pad = n => String(n).padStart(2, '0'), MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'], ANY = MONTHS.map(m => (m.length > 4 ? `${m}|${m.slice(0, 3)}` : m)).join('|');
const WEEK = '(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?', dayOf = w => ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(w.slice(0, 3).toLowerCase());
const GREEK = /(?:δευτέρα|τρίτη|τετάρτη|πέμπτη|παρασκευή|σάββατο|κυριακή|δευτερα|τριτη|τεταρτη|πεμπτη|παρασκευη|σαββατο|κυριακη)/giu;

/** The month that a link or a file name is about, as "2026-12", or null: "December 2026", "Dates-Jan2027.pdf", "202701 January.pdf". */
export function monthOf(text) { const t = text.replace(/[_\-.+]|%20/g, ' '), n = t.match(/(?<!\d)(20\d\d)(0[1-9]|1[0-2])(?!\d)/), m = t.match(new RegExp(`(?<!\\p{L})(${ANY})\\s*(20\\d\\d)(?!\\d)`, 'iu')); return m ? `${m[2]}-${pad(MONTHS.findIndex(x => x.startsWith(m[1].slice(0, 3).toLowerCase())) + 1)}` : n ? `${n[1]}-${n[2]}` : null; }
/** The links of a page that are about one month from `from` to `to`: { pdfs, pages }, each [address, month], newest month last. */
export function programLinks(html, page, { from, to }) {
  const pdfs = new Map(), pages = new Map(), host = new URL(page).hostname.replace(/^www\./, '');
  for (const m of html.matchAll(/<a\s[^>]*?href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    let u; try { u = new URL(m[1].replace(/&amp;/g, '&'), page); } catch { continue; } if (!/^https?:$/.test(u.protocol)) continue; let name = u.pathname.split('/').pop(); try { name = decodeURIComponent(name); } catch { /* as it stands */ }
    const month = monthOf(clean(m[2], 200)) || monthOf(name); if (!month || month < from.slice(0, 7) || month > to.slice(0, 7)) continue; u.hash = '';
    if (/\.pdf$/i.test(u.pathname)) pdfs.set(u.href, month); else if (u.hostname.replace(/^www\./, '') === host) pages.set(u.href, month);
  }
  const list = m => [...m].sort((a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0)); return { pdfs: list(pdfs), pages: list(pages) };
}

const HOUR = '(\\d{1,2})(?:[:.](\\d\\d))?\\s*(?:([ap])\\.?\\s?m\\b\\.?|(noon))?', SPAN = new RegExp(`(?<![\\d:.])${HOUR}(?:\\s*(?:[-–—]|to|until)\\s*${HOUR})?(?![\\d:])`, 'gi');
/** "8:45 – 11:30 a.m." and "10:00 – 1:00 p.m.": the first hour takes the half of the day that puts it before the second. */
function hours(m) {
  const min = (h, mm, half, noon) => (noon ? 720 : (+h % 12) * 60 + +(mm || 0) + (half?.toLowerCase() === 'p' ? 720 : 0)); if (+m[1] > 12 || +m[1] < 1 || +(m[2] || 0) > 59) return null;
  if (!m[5]) return m[3] || m[4] ? { start: min(m[1], m[2], m[3], m[4]), stop: null } : null; if (!m[7] && !m[8]) return null; if (+m[5] > 12 || +(m[6] || 0) > 59) return null;
  const stop = min(m[5], m[6], m[7], m[8]); let start = min(m[1], m[2], m[3] || m[7] || 'p', m[4]); if (!m[3] && !m[4] && start >= stop) start -= 720; return start >= 0 && stop > start ? { start, stop } : null;
}
/** "Vespers 4.30": some programs write hours with a dot and leave the half of the day to the reader. Before 7 it is the afternoon, and so it is for a service of the evening. */
const BARE = /(?<![\d:.])(\d{1,2})[:.](\d\d)(?![\d:]|\.\d)/g, EVENING = /vespers|compline|paraklesis|supplication|salutations|akathist|bridegroom|presanctified/i;
const bare = (m, title) => { const h = +m[1]; return h > 23 || h < 1 || +m[2] > 59 ? null : { start: (h < 7 || (h < 11 && EVENING.test(title)) ? h + 12 : h) * 60 + +m[2], stop: null }; };
const SERVICE = '(?:(?:first|second|hierarchical|vesperal|(?<!\\bthe\\s)great|festal|archieratical)\\s+)*(?:matins|orth?ros|orthos|divine\\s+liturgy|vespers|royal\\s+hours|great\\s+hours|paraklesis|supplication)';
/** A title as a person would write it: in normal letters, with a comma between the feast and the service. */
function titled(raw, sunday) {
  let t = clean(raw, 300).replace(/^[\s,;:.–—"“”″-]+|[\s,;:–—-]+$|(?<=\p{Ll}{4})\.\s*$/gu, '').replace(/^evening\s*[–—:-]+\s*/i, '').replace(/\bO\.?\s?&\s?D\.?\s?L\.?(?=\W|$)/g, 'Orthros & Divine Liturgy').replace(/\borthos\b/gi, 'Orthros').replace(/\s*[–—]\s*/g, ', ');
  // "20 SUNDAY BEFORE THE NATIVITY OF CHRIST Matins": the day belongs to the name of the feast, and the feast is in capitals while the service is not.
  if (sunday && /^(?:before|after|of)\b/i.test(t)) t = 'Sunday ' + t; const m = t.match(new RegExp(`(?<=[\\p{L})’'])\\s+(?=${SERVICE}\\b)`, 'iu')), feast = m && t.slice(0, m.index), join = m && !/(?:\b(?:and|the|of|with|to|for)|&)$|^(?:first|second|hierarchical|vesperal|great|festal|archieratical)$/i.test(feast), low = s => s.replace(/^Sunday (?=\p{Lu}{2})/u, 'SUNDAY ');
  return join ? `${calm(low(feast))}, ${calm(t.slice(m.index).trim())}` : calm(low(t));
}
/**
 * The services in the text of a program for one month ("2026-12"). A line counts only when its day of the week is right for its date, and a program only when most of its lines are, so a text that was read in the wrong order gives nothing.
 * Returns events the way the other readers do.
 */
export function programEvents(text, { month, from, to, source, place = '', page }) {
  const t = text.replace(/[\u00a0\s]+/g, ' '), [y, mo] = month.split('-').map(Number), last = new Date(Date.UTC(y, mo, 0)).getUTCDate(), right = (w, d) => d >= 1 && d <= last && new Date(Date.UTC(y, mo - 1, d)).getUTCDay() === dayOf(w);
  const own = `${MONTHS[mo - 1]}|${MONTHS[mo - 1].slice(0, 3)}`, ways = [
    { re: new RegExp(`(?<![\\p{L}\\d:.])(?:(?:${own})\\.?\\s+)?(\\d{1,2})(?:st|nd|rd|th)?[,.\\s–-]{1,3}(${WEEK})(?!\\p{L})[:.,]?`, 'giu'), d: 1, w: 2 },
    { re: new RegExp(`(?<!\\p{L})(${WEEK})[.,\\s]{1,3}(?:(?:${own})\\.?\\s+)?(\\d{1,2})(?:st|nd|rd|th)?(?!\\d|[:.]\\d|\\s*[ap]\\.?\\s?m\\b)(?:\\s+(?:of\\s+)?(?:${own})(?!\\p{L}))?[:.,]?`, 'giu'), d: 2, w: 1 },
    // "Saturday 19.12.26", as in London.
    { re: new RegExp(`(?<!\\p{L})(${WEEK})[.,\\s]{1,3}(\\d{1,2})[./](?:0?${mo})[./](?:20)?${String(y).slice(2)}(?!\\d)`, 'giu'), d: 2, w: 1 },
  ].map(x => { const all = [...t.matchAll(x.re)].map(m => ({ i: m.index, end: m.index + m[0].length, d: +m[x.d], w: m[x.w] })); return { all, good: all.filter(h => right(h.w, h.d)) }; }).sort((a, b) => b.good.length - a.good.length);
  const { all, good } = ways[0]; if (good.length < 3 || good.length < 0.7 * all.length) return []; const halves = /\d\s?[ap]\.?\s?m\b/i.test(t), stops = [...t.matchAll(GREEK)].map(m => m.index), out = [];
  good.forEach((h, n) => {
    const to1 = Math.min(good[n + 1]?.i ?? t.length, stops.find(i => i > h.end) ?? t.length), part = t.slice(h.end, to1), date = `${month}-${pad(h.d)}`, at = [...part.matchAll(halves ? SPAN : BARE)].map((m, k, l) => ({ i: m.index, end: m.index + m[0].length, ...(halves ? hours(m) : bare(m, part.slice(k ? l[k - 1].index : 0, m.index))) })).filter(x => x.start != null), wall = v => `${date}T${pad(Math.floor(v / 60))}:${pad(v % 60)}`, sunday = dayOf(h.w) === 0; if (!at.length || date < from || date > to) return;
    const first = !/\p{L}/u.test(part.slice(0, at[0].i));   // the hour stands before its service
    at.forEach((x, k) => {
      const title = titled(first ? part.slice(x.end, at[k + 1]?.i ?? part.length) : part.slice(k ? at[k - 1].end : 0, x.i), sunday); if (title.length < 5 || title.length > 200 || kindOf(title) !== 'service') return;
      out.push({ title, start: wall(x.start), end: x.stop == null ? null : wall(x.stop), allDay: false, place, url: page, about: '', kind: 'service', source });
    });
  });
  return out;
}
