// "Tax day 2027", "estimated tax due dates", "tax extension deadline": the days on which American income tax falls due, counted from the rule of the IRS. No DOM and no network.
import { fold } from './figures.js';

const pad = n => String(n).padStart(2, '0'), move = (d, n) => new Date(Date.parse(d + 'T00:00Z') + n * 864e5).toISOString().slice(0, 10), day = d => new Date(d + 'T00:00Z').getUTCDay();
/** The nth Monday of a month. */
const monday = (y, m, n) => `${y}-${pad(m)}-${pad(1 + (8 - day(`${y}-${pad(m)}-01`)) % 7 + (n - 1) * 7)}`;
/** A holiday with a fixed date is kept on the Friday before a Saturday and on the Monday after a Sunday. */
const kept = d => move(d, { 6: -1, 0: 1 }[day(d)] || 0);
/** The legal holidays of the District of Columbia that can touch the fifteenth of January, April, June, September or October. */
const holiday = d => { const y = +d.slice(0, 4); return [monday(y, 1, 3), kept(`${y}-04-16`), kept(`${y}-06-19`), monday(y, 9, 1), monday(y, 10, 2)].includes(d); };
/** The day itself, or the next one that is not a Saturday, a Sunday or a holiday. */
export function due(y, m, d = 15) { let x = `${y}-${pad(m)}-${pad(d)}`; while (day(x) % 6 === 0 || holiday(x)) x = move(x, 1); return x; }

const W = l => new RegExp(`(?<![a-zα-ω\\d])(?:${l})(?![a-zα-ω\\d])`), US = '(?:(?:us|usa|u\\.s\\.|american|federal|irs|income) )*';
const DATE = '(?:due(?: dates?)?|deadlines?|dates?|day|last day)';
const WHO = [
  ['quarters', W(`${US}(?:estimated|quarterly)(?: estimated| quarterly)? (?:tax(?:es)?|income tax(?:es)?)(?: payments?)?(?: ${DATE})?|1040[- ]?es(?: ${DATE})?`)],
  ['later', W(`${US}tax(?:es)?(?: filing| return)? extension(?: ${DATE})?|(?:extension|extended) (?:tax )?deadline|form 4868(?: ${DATE})?`)],
  ['day', W(`${US}tax(?:es)? day|${US}tax(?:es)?(?: filing| return| returns| payment)? (?:deadlines?|due(?: dates?)?)|${US}(?:taxes|tax returns?|1040)(?= (?:are |is )?(?:due|have to be filed))|irs deadlines?|deadline (?:for|to) (?:file |filing |pay |paying )?(?:my |your |the )?${US}(?:tax(?:es)?(?: returns?)?)|last day to (?:file|pay|do) (?:my |your |the )?${US}tax(?:es)?(?: returns?)?|file (?:my |your )?${US}taxes by|φορολογικη δηλωση (?:αμερικη|αμερικησ|ηπα)|δηλωση irs`)],
];
const SMALL = new Set('when is are the what day do does i we you have to be my your for in of on next this year a us usa u.s. american federal irs and due date dates deadline deadlines file filed filing pay paying paid by payment payments return returns tax taxes income individuals individual fall falls it all first second third fourth quarter q1 q2 q3 q4 1st 2nd 3rd 4th ποτε ειναι η το μεχρι στην στισ ηπα αμερικη τησ κατατιθεται υποβαλλεται προθεσμια για'.split(' '));

/** { who, year, part, el } of the question, or null. `part`: 1 to 4 when one quarter is asked for. */
export function ustax(text) {
  const s = fold(String(text)).replace(/[?!;,]+/g, ' ').replace(/(\p{L})['’]s /gu, '$1 ').replace(/\s+/g, ' ').trim(); if (s.length < 7 || s.length > 90) return null;
  const hit = WHO.map(([who, re]) => [who, re.exec(s)]).find(x => x[1]); if (!hit) return null;
  const left = `${s.slice(0, hit[1].index)} ${s.slice(hit[1].index + hit[1][0].length)}`.trim(), year = +(/(?:^| )(20\d\d)(?= |$)/.exec(left)?.[1] || 0);
  if (left.split(/\s+/).some(w => w && !SMALL.has(w) && w !== String(year))) return null;
  const q = /(?:^| )(?:q([1-4])|(first|1st|second|2nd|third|3rd|fourth|4th))(?= |$)/.exec(left), part = hit[0] === 'quarters' && q ? +q[1] || { fir: 1, '1st': 1, sec: 2, '2nd': 2, thi: 3, '3rd': 3, fou: 4, '4th': 4 }[q[2].slice(0, 3)] : 0;
  return { who: hit[0], year, part, el: /[α-ω]/.test(s) };
}

const RULE = ['Publication 509 of the IRS', 'https://www.irs.gov/publications/p509'], PAID = ['When to pay estimated tax, IRS', 'https://www.irs.gov/faqs/estimated-tax/individuals/individuals-2'], MORE = ['Topic 304 of the IRS, extensions', 'https://www.irs.gov/taxtopics/tc304'];
const FROM = 2022, TO = 2035;
/** { kind: 'basic' } fields for a question about American tax days, or null. The years before 2022 are left out, because in two of them the day was moved. */
export function taxday(text, today) {
  const a = ustax(text); if (!a) return null; const { who, part, el } = a, now = +today.slice(0, 4), t = (en, gr) => (el ? gr : en); if (a.year && (a.year < FROM || a.year > TO)) return null;
  const full = d => new Date(d + 'T00:00Z').toLocaleDateString(el ? 'el-GR' : 'en-US', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), far = d => { const n = Math.round((Date.parse(d) - Date.parse(today)) / 864e5); return n < 0 ? '' : n ? t(n === 1 ? 'That is tomorrow.' : `In ${n} days.`, n === 1 ? 'Είναι αύριο.' : `Σε ${n} ημέρες.`) : t('That is today.', 'Είναι σήμερα.'); };
  const label = t('US TAX DAYS', 'ΦΟΡΟΛΟΓΙΚΕΣ ΗΜΕΡΟΜΗΝΙΕΣ ΗΠΑ'), rule = t('The rule is the fifteenth of the month. When that is a Saturday, a Sunday or a holiday in the District of Columbia, it is the next working day. The IRS can move it after a disaster.', 'Ο κανόνας είναι η δέκατη πέμπτη του μήνα. Αν πέφτει Σάββατο, Κυριακή ή αργία στην Περιφέρεια της Κολούμπια, είναι η επόμενη εργάσιμη. Μετά από καταστροφή η IRS μπορεί να τη μεταθέσει.');
  const y = a.year || (due(now, who === 'later' ? 10 : 4) >= today ? now : now + 1), later = due(y, 10), first = due(y, 4);
  if (who === 'quarters') {
    const parts = z => [due(z, 4), due(z, 6), due(z, 9), due(z + 1, 1)], names = t(['January to March', 'April and May', 'June to August', 'September to December'], ['Ιανουάριος ως Μάρτιος', 'Απρίλιος και Μάιος', 'Ιούνιος ως Αύγουστος', 'Σεπτέμβριος ως Δεκέμβριος']);
    const skip = t('The January payment is not needed by whoever files the return by the end of January and pays all of it then.', 'Τη δόση του Ιανουαρίου δεν τη χρειάζεται όποιος καταθέσει τη δήλωση ως το τέλος Ιανουαρίου και τα πληρώσει όλα τότε.');
    if (a.year || part) { const z = a.year || (parts(now)[part - 1] >= today ? now : now + 1), l = parts(z); return part ? { el, label, ask: t(`Estimated tax, payment ${part} of 4 for ${z}`, `Προκαταβολή φόρου, δόση ${part} από 4 για το ${z}`), answer: full(l[part - 1]), lines: [far(l[part - 1]), t(`It is for the income of ${names[part - 1]}.`, `Αφορά το εισόδημα: ${names[part - 1]}.`), part === 4 && skip, rule], source: PAID, also: [RULE] }
      : { el, label, ask: t(`Estimated tax for ${z}`, `Προκαταβολή φόρου για το ${z}`), answer: t('4 payments', '4 δόσεις'), small: false, lines: [...l.map((d, i) => `${full(d)}: ${names[i]}`), skip, rule], source: PAID, also: [RULE] }; }
    const all = [now - 1, now, now + 1].flatMap(z => parts(z).map((d, i) => ({ d, i, z }))).filter(x => x.d >= today), n = all[0];
    return { el, label, ask: t('The next payment of estimated tax', 'Η επόμενη δόση προκαταβολής φόρου'), answer: full(n.d), lines: [far(n.d), t(`It is payment ${n.i + 1} of 4 for ${n.z}: ${names[n.i]}.`, `Είναι η δόση ${n.i + 1} από 4 για το ${n.z}: ${names[n.i]}.`), t(`After it: ${all.slice(1, 4).map(x => full(x.d)).join('; ')}.`, `Μετά: ${all.slice(1, 4).map(x => full(x.d)).join(', ')}.`), n.i === 3 && skip, rule], source: PAID, also: [RULE] };
  }
  const pay = t('An extension gives more time to file, not to pay: the tax itself is due on the first of the two days.', 'Η παράταση δίνει χρόνο για την κατάθεση, όχι για την πληρωμή: ο ίδιος ο φόρος πληρώνεται ως την πρώτη από τις δύο ημερομηνίες.');
  const abroad = t(`Citizens and residents of the United States who live abroad have until ${full(due(y, 6))} without asking, with interest on what is paid after ${full(first)}.`, `Όσοι είναι πολίτες ή κάτοικοι των ΗΠΑ και ζουν στο εξωτερικό έχουν χρόνο ως την ${full(due(y, 6))} χωρίς να τον ζητήσουν, με τόκο για ό,τι πληρωθεί μετά την ${full(first)}.`);
  if (who === 'later') return { el, label, ask: t(`Returns for ${y - 1}, with an extension`, `Δηλώσεις για το ${y - 1}, με παράταση`), answer: full(later), lines: [far(later), t(`The extension itself has to be asked for by ${full(first)}.`, `Η ίδια η παράταση ζητιέται ως την ${full(first)}.`), pay, abroad, rule], source: MORE, also: [RULE] };
  return { el, label, ask: t(`Federal income tax returns for ${y - 1}`, `Ομοσπονδιακές δηλώσεις εισοδήματος για το ${y - 1}`), answer: full(first), lines: [far(first), t(`With an extension: ${full(later)}.`, `Με παράταση: ${full(later)}.`), pay, abroad, rule], source: RULE, also: [MORE] };
}
