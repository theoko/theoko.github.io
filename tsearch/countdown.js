// "How long until midnight in Athens", "how many hours until New Year in Sydney", "πόση ώρα μένει μέχρι τα μεσάνυχτα στη Νέα Υόρκη": how long until a day or a year ends on the clock of another place. No DOM and no network.
import { fold } from './figures.js';
import { CITY } from './callhours.js'; import { inList, onClock } from './midnight.js';
import { dayIn, moment } from './zones.js';

const YEAR = "(?:the )?(?:new year(?:'?s)?(?: (?:day|eve))?|20\\d\\d)(?: (?:begins|starts|comes))?", NEO = '(?:(?:το|τον|τη|την|η|ο|τησ|του) )*(?:(?:νε(?:ο|οσ|α)|καινουρι(?:ο|οσ|α)|καινουργι(?:ο|οσ|α)) (?:ετοσ|χρονο(?:σ)?|χρονια)|πρωτοχρονιασ?|20\\d\\d|αλλαγη (?:του )?χρονου)';
const ASK = [
  [`(?:how (?:long|much time|many (?:hours|minutes))(?: (?:is (?:it|there|left)|are (?:there|left)|left|remaining|to go))*|countdown|time|hours|minutes) (?:until|till|til|to|before) (?:the )?midnight (?:(?:in|at) )?(?<p>.+)`, 'day'],
  [`(?:how (?:long|much time|many (?:days|hours|minutes))(?: (?:is (?:it|there|left)|are (?:there|left)|left|remaining|to go))*|countdown|time|days|hours|minutes) (?:until|till|til|to|before) ${YEAR} (?:(?:in|at) )?(?<p>.+)`, 'year'],
  ['(?:(?:σε )?ποσ(?:η ωρα|εσ ωρεσ|α λεπτα|ο)(?: (?:θελει|μενει|μενουν|απομενει|απομενουν|εχει|εχουμε|ειναι))? |αντιστροφη μετρηση )?(?:(?:μεχρι|ωσ|εωσ|για|ειναι) )?(?:να ειναι )?(?:τα )?μεσανυχτα (?:στη|στην|στο|στον|στα|στισ|σε) (?<p>.+)', 'day'],
  [`(?:σε )?(?:ποσ(?:η ωρα|εσ ωρεσ|εσ μερεσ|εσ ημερεσ|α λεπτα|ο)(?: (?:θελει|μενει|μενουν|απομενει|απομενουν|εχει|εχουμε))? (?:μεχρι|ωσ|εωσ|για)|αντιστροφη μετρηση (?:για|μεχρι)) (?:(?:να )?(?:μπει|αλλαξει|ερθει) )?${NEO} (?:στη|στην|στο|στον|στα|στισ|σε) (?<p>.+)`, 'year'],
].map(([re, kind]) => [new RegExp(`^${re}$`, 'u'), kind]);
const long = (ms, el) => { const m = Math.max(1, Math.round(ms / 6e4)), d = Math.floor(m / 1440), h = Math.floor(m / 60) % 24, r = m % 60, n = (v, one, many) => v > 0 && `${v} ${v === 1 ? one : many}`, l = (el ? [n(d, 'μέρα', 'μέρες'), n(h, 'ώρα', 'ώρες'), n(r, 'λεπτό', 'λεπτά')] : [n(d, 'day', 'days'), n(h, 'hour', 'hours'), n(r, 'minute', 'minutes')]).filter(Boolean); return l.length < 2 ? l[0] : `${l.slice(0, -1).join(', ')} ${el ? 'και' : 'and'} ${l.at(-1)}`; };

const town = p => { const c = CITY.find(x => x.slice(1).some(n => fold(n.normalize('NFD').replace(/\p{M}/gu, '')) === p)); return c ? { zone: c[0], en: c[1], el: c[2] } : inList(p); };

const by = el => (el ? 'Υπολογίστηκε στον browser σου, από το ρολόι και τις ζώνες ώρας που έχει.' : 'Worked out in your browser, from its clock and its time zones.');
/** The answer in the shape of basics.js, or null. `mine` is the clock of the visitor. */
export function countdown(query, now = Date.now(), mine = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC') {
  const s = fold(String(query).normalize('NFC')).replace(/[’`]/g, "'").replace(/[?!;.,\u037e]+/g, ' ').replace(/\s+/g, ' ').trim(); if (s.length < 15 || s.length > 90) return null;
  for (const [re, kind] of ASK) {
    const place = re.exec(s)?.groups.p, spot = place && town(place); if (!spot) continue; const el = /[α-ω]/.test(s), there = +dayIn(spot.zone, now).slice(0, 4), y = there + 1, asked = +/(?:^| )(20\d\d)(?= |$)/.exec(s)?.[1];
    // While the year still runs here it may have ended there.
    if (kind === 'year' && there > +dayIn(mine, now).slice(0, 4) && (!asked || asked === there)) { const at = moment(`${there}-01-01`, 0, spot.zone); return { el, label: el ? 'ΑΝΤΙΣΤΡΟΦΗ ΜΕΤΡΗΣΗ' : 'COUNTDOWN', ask: el ? `${spot.el}: μέχρι να μπει το ${there}` : `Until ${there} begins, ${spot.en}`, answer: el ? `Εκεί έχει ήδη ${there}` : `It is already ${there} there`, by: by(el), lines: [el ? `Στο ρολόι σου μπήκε: ${onClock(at, true, mine)}.` : `On your clock it began at ${onClock(at, false, mine)}.`] }; }
    if (kind === 'year' && asked && asked !== y) return null;
    const at = kind === 'year' ? moment(`${y}-01-01`, 0, spot.zone) : moment(dayIn(spot.zone, now), 1440, spot.zone), name = el ? spot.el : spot.en;
    return { el, label: el ? 'ΑΝΤΙΣΤΡΟΦΗ ΜΕΤΡΗΣΗ' : 'COUNTDOWN', ask: kind === 'year' ? (el ? `${name}: μέχρι να μπει το ${y}` : `Until ${y} begins, ${name}`) : el ? `${name}: μέχρι τα μεσάνυχτα` : `Until midnight, ${name}`, answer: long(at - now, el), small: long(at - now, el).length > 24, by: by(el), lines: [spot.zone !== mine && (el ? `Στο ρολόι σου: ${onClock(at, true, mine)}.` : `On your clock: ${onClock(at, false, mine)}.`)].filter(Boolean) };
  }
  return null;
}
