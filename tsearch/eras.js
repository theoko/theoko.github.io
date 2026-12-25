// "What year is it in the Hebrew calendar", "hijri date today", "what year is it in Ethiopia", "σήμερα με το παλιό ημερολόγιο": a day of ours in the calendars of others. The browser knows them, only the Julian one is counted here. No DOM and no network.
import { fold } from './figures.js';
import { named } from './calendar.js';

const DAY = 864e5, iso = t => new Date(t).toISOString().slice(0, 10), at = d => Date.parse(d + 'T00:00Z');
const HIJRI = ['Μουχάραμ', 'Σαφάρ', 'Ραμπί Α΄', 'Ραμπί Β΄', 'Τζουμάντα Α΄', 'Τζουμάντα Β΄', 'Ρατζάμπ', 'Σαμπάν', 'Ραμαζάνι', 'Σαουάλ', 'Ντου αλ-Κάντα', 'Ντου αλ-Χίτζα'];
/** How a browser calls it, the name, how people write it, the country that lives by it, a remark. */
const ALL = [
  { id: 'hebrew', name: ['Hebrew calendar', 'Εβραϊκό ημερολόγιο'], en: 'hebrew|jewish', el: 'εβραικ(?:ο|η|οσ)|ιουδαικ(?:ο|η)', land: 'israel', landEl: 'ισραηλ|εβραιοι', more: ['Its day begins at sunset of the evening before.', 'Η ημέρα του αρχίζει με τη δύση του ήλιου το προηγούμενο βράδυ.'] },
  { id: 'islamic-umalqura', name: ['Islamic calendar', 'Ισλαμικό ημερολόγιο'], en: 'islamic|hijri|hijra|muslim|arabic', el: 'ισλαμικ(?:ο|η)|μουσουλμανικ(?:ο|η)|αραβικ(?:ο|η)', land: 'saudi arabia', landEl: 'σαουδικη αραβια|μουσουλμανοι|αραβεσ', more: ['By the calendar of Saudi Arabia. Where people wait to see the new moon it can be a day earlier or later. The day begins at sunset.', 'Με το ημερολόγιο της Σαουδικής Αραβίας. Όπου περιμένουν να δουν τη νέα σελήνη, μπορεί να διαφέρει κατά μία ημέρα. Η ημέρα αρχίζει με τη δύση του ήλιου.'] },
  { id: 'ethiopic', name: ['Ethiopian calendar', 'Αιθιοπικό ημερολόγιο'], en: 'ethiopian|ethiopic|amharic', el: 'αιθιοπικ(?:ο|η)', land: 'ethiopia', landEl: 'αιθιοπια|αιθιοπεσ', more: ['It has 13 months: twelve of 30 days and one of 5 or 6.', 'Έχει 13 μήνες: δώδεκα των 30 ημερών και έναν με 5 ή 6.'] },
  { id: 'persian', name: ['Persian calendar', 'Περσικό ημερολόγιο'], en: 'persian|iranian|solar hijri|jalali|shamsi', el: 'περσικ(?:ο|η)|ιρανικ(?:ο|η)', land: 'iran|persia', landEl: 'ιραν|περσια', more: ['Its year begins with spring.', 'Το έτος του αρχίζει με την άνοιξη.'] },
  { id: 'buddhist', name: ['Buddhist calendar of Thailand', 'Βουδιστικό ημερολόγιο της Ταϊλάνδης'], en: 'buddhist|thai', el: 'βουδιστικ(?:ο|η)|ταιλανδεζικ(?:ο|η)', land: 'thailand', landEl: 'ταιλανδη', more: ['The months and days are ours, only the year is 543 ahead.', 'Οι μήνες και οι ημέρες είναι οι δικοί μας, μόνο το έτος είναι 543 χρόνια μπροστά.'] },
  { id: 'japanese', name: ['Japanese era', 'Ιαπωνική εποχή'], en: 'japanese|reiwa', el: 'ιαπωνικ(?:ο|η)', land: 'japan', landEl: 'ιαπωνια', more: ['The years are counted from the start of each emperor. Reiwa began on May 1, 2019.', 'Τα χρόνια μετριούνται από την αρχή κάθε αυτοκράτορα. Η Ρέιβα άρχισε την 1η Μαΐου 2019.'] },
  { id: 'coptic', name: ['Coptic calendar', 'Κοπτικό ημερολόγιο'], en: 'coptic', el: 'κοπτικ(?:ο|η)', land: '', landEl: 'κοπτεσ' },
  { id: 'julian', name: ['Julian calendar, the old one', 'Παλιό (Ιουλιανό) ημερολόγιο'], en: 'julian|old|old style|orthodox old', el: 'παλ(?:ι|αι)ο|ιουλιανο', land: '', landEl: 'παλαιοημερολογιτεσ', more: ['It runs 13 days behind ours until the end of February 2100. Mount Athos, Serbia and others keep their feasts by it.', 'Πάει 13 ημέρες πίσω από το δικό μας, ως το τέλος Φεβρουαρίου του 2100. Με αυτό γιορτάζουν το Άγιον Όρος, η Σερβία και άλλοι.'] },
];
/** How many days the Julian calendar is behind on a day of ours. */
export function behind(d) { let y = +d.slice(0, 4); if (d.slice(5) < '03-01') y--; return Math.floor(y / 100) - Math.floor(y / 400) - 2; }
const made = new Map(), format = (id, lang) => { const k = `${lang} ${id}`; if (!made.has(k)) { let f = null; try { f = new Intl.DateTimeFormat(`${lang}-u-ca-${id}-nu-latn`, { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' }); if (f.resolvedOptions().calendar !== id) f = null; } catch { f = null; } made.set(k, f); } return made.get(k); };
const NUMBER = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', month: 'numeric' });
/** A day of ours in one of the calendars: { day, month, year, era }, or null where the browser does not know it. */
export function inEra(id, d, el = false) {
  if (id === 'julian') { const x = iso(at(d) - behind(d) * DAY); return { day: +x.slice(8), month: new Date(at(x)).toLocaleDateString(el ? 'el-GR' : 'en-US', { timeZone: 'UTC', month: 'long', day: 'numeric' }).replace(/[\d\s]/g, ''), year: +x.slice(0, 4) }; }
  const f = format(id, el ? 'el' : 'en'); if (!f) return null; const p = {}; for (const x of f.formatToParts(at(d))) p[x.type] ??= x.value; const year = +(p.year || p.relatedYear); if (!year) return null;
  return { day: +p.day, month: el && id === 'islamic-umalqura' ? HIJRI[+NUMBER.format(at(d)) - 1] : p.month, year, era: p.era };
}
/** The first day of its next year, looked for day by day. */
export function nextYear(id, d) { const now = inEra(id, d).year; for (let i = 1; i < 400; i++) { const x = iso(at(d) + i * DAY), y = inEra(id, x).year; if (y !== now) return { date: x, year: y }; } return null; }

const names = (k, l = ALL) => l.map(x => x[k]).filter(Boolean).join('|'), re = l => new RegExp(`^(?:${l})$`, 'u');
const NOW = '(?: (?:now|today|right now|currently|this year))*', EN = [
  `(?:what (?:year|date|day) is (?:it|today)|what is (?:the |today'?s? )?(?:year|date|day)|(?:the )?(?:current )?(?:year|date)|today'?s? date|today)(?: (?:today|now))? (?:in|on|by|according to) (?:the )?(?<c>${names('en')})(?: (?:calendar|era|year|date))?${NOW}`,
  `(?:what (?:is|was) )?(?:the |today'?s? |current )*(?<c>${names('en')}) (?:calendar )?(?:year|date|era|calendar)(?: (?:year|date))?(?: is it)?${NOW}`, `what (?<c>${names('en')}) (?:year|date|day|month) is (?:it|today)${NOW}`, `(?:what year is it|what is the year|current year|year) in (?<l>${names('land')})${NOW}`,
  `(?<d>.+) (?:in|on) (?:the )?(?<c>${names('en')}) calendar`, `(?<c>${names('en')}) (?:calendar )?date (?:for|of|on) (?<d>.+)`],
  EL = [`(?:(?:τι|ποιο|ποια|ποση|ποσο) )?(?:ημερομηνια|ετοσ|χρονια|μερα|ημερα|εχουμε|ειναι|σημερα|εχει ο μηνασ|το|η|με|στο|κατα|συμφωνα| )* ?(?<c>${names('el')})(?: (?:ημερολογιο|ετοσ|ημερομηνια|χρονια|εχουμε|ειναι|σημερα|τωρα|φετοσ|τι|ποιο))*`, `(?:τι|ποιο|ποια|σε ποιο|σε ποια) (?:ετοσ|χρονια|χρονο|ημερομηνια|μερα) (?:εχουν|ειναι|εχει|ζουν|βρισκονται)(?: (?:στην|στο|στη|οι|η|το|τωρα|σημερα))* (?<l>${names('landEl')})(?: (?:τωρα|σημερα|φετοσ))*`, `(?<d>.+) (?:με|στο|κατα)(?: το)? (?<c>${names('el')}) ημερολογιο`];
const ASK = [EN.map(re), EL.map(re)], OTHERS = re('what year is it in (?:other|different|all) (?:calendars|cultures|countries|religions)|(?:the )?year in other calendars|other calendars(?: (?:year|today))?|(?:what )?countries (?:with|that (?:have|use)) (?:a )?different (?:years?|calendars?)|(?:τι|ποιο) (?:ετοσ|χρονια) (?:ειναι|εχουν)(?: σε| στα)? αλλ(?:α|εσ) (?:ημερολογια|χωρεσ|θρησκειεσ)|αλλα ημερολογια');
const BARE = re('(?:the )?(?:hebrew|jewish|islamic|hijri|muslim|persian|ethiopian|buddhist|thai|japanese|coptic|julian|old|arabic|iranian) calendar|(?:το )?\\S+ ημερολογιο|(?:the )?(?:old|japanese|arabic|persian|thai|julian) (?:year|date|era)|julian date');

/** { label, ask, answer, lines, note } for the card of a sum, or null. */
export function eras(text, today) {
  const s = fold(String(text).normalize('NFC')).replace(/[’`´]/g, "'").replace(/[?!;,\u037e]+/g, ' ').replace(/\s+/g, ' ').trim(), el = /[α-ω]/.test(s), i = +el; if (s.length < 8 || s.length > 90) return null;
  const long = d => new Date(at(d)).toLocaleDateString(el ? 'el-GR' : 'en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }), day = d => new Date(at(d)).toLocaleDateString(el ? 'el-GR' : 'en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' });
  const label = el ? 'ΑΛΛΑ ΗΜΕΡΟΛΟΓΙΑ' : 'OTHER CALENDARS', note = el ? 'Υπολογίζεται στη συσκευή σου, με τα ημερολόγια που ξέρει ο browser.' : 'Worked out on your device, with the calendars that the browser knows.', whole = (x, id) => (id === 'japanese' ? `${x.era} ${x.year}` : `${x.day} ${x.month} ${x.year}`), only = (x, id) => (id === 'japanese' ? `${x.era} ${x.year}` : String(x.year));
  if (OTHERS.test(s)) { const l = ALL.filter(x => x.id !== 'julian').map(x => [x, inEra(x.id, today, el)]).filter(([, y]) => y); return l.length < 3 ? null : { kind: 'handy', label, el, ask: el ? `Το έτος σε άλλα ημερολόγια, ${day(today)}` : `The year in other calendars, ${day(today)}`, answer: el ? `${today.slice(0, 4)} εδώ, ${only(l[0][1], l[0][0].id)} στο εβραϊκό` : `${today.slice(0, 4)} here, ${only(l[0][1], l[0][0].id)} in the Hebrew one`, lines: l.map(([x, y]) => `${x.name[i]}: ${only(y, x.id)}.`), note }; }
  if (BARE.test(s)) return null; let g; for (const r of ASK[i]) if ((g = r.exec(s)?.groups)) break; if (!g) return null;
  const x = ALL.find(x => (g.c ? re(x[el ? 'el' : 'en']).test(g.c) : x[el ? 'landEl' : 'land'] && re(x[el ? 'landEl' : 'land']).test(g.l))); if (!x) return null;
  let d = today; if (g.d) { const w = g.d.replace(/^(?:what (?:is|was) |what's |τι ειναι |ποσο ειναι )/, '').trim(); if (/^(?:today|now|σημερα|τωρα)$/.test(w)) d = today; else { const n = named(w, { today, el }); if (!n?.date || n.name) return null; d = n.date; } }
  const v = inEra(x.id, d, el); if (!v) return null; const year = !g.d && /(?:year|ετοσ|χρονια|χρονο|era)/.test(s) && x.id !== 'julian', next = x.id === 'julian' || x.id === 'buddhist' || x.id === 'japanese' ? null : nextYear(x.id, d);
  return { kind: 'handy', label, el, ask: `${x.name[i]}, ${d === today ? (el ? 'σήμερα' : 'today') : long(d)}`, answer: year ? only(v, x.id) : whole(v, x.id), lines: [d === today && (year ? (x.id === 'japanese' ? '' : `${el ? 'Σήμερα' : 'Today'}: ${whole(v, x.id)}.`) : (el ? `Με το δικό μας: ${long(d)}.` : `In ours: ${long(d)}.`)), next && (el ? `Το ${next.year} αρχίζει στις ${day(next.date)}.` : `The year ${next.year} begins on ${day(next.date)}.`), x.more?.[i]].filter(Boolean), note };
}
