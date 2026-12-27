// Which day is still free for something that somebody organizes: what the city and the towns around it have on each day, the seasons of the church, and the weekends on which many people are away. No DOM.
import { pascha } from './feasts.js'; import { forMembers, typeOf } from './big.js'; import { lastDay } from './mine.js';
import { easter, move, quiet } from '../argus/places/holidays.js'; import { meters } from '../argus/places/logic.js';
/** What somebody plans: [id, English, Greek]. A festival takes a whole weekend, and for a quiet evening Lent is no hindrance. */
export const PLANS = [['party', 'A dance or a party', 'Χορός ή γλέντι'], ['fest', 'A festival, Friday to Sunday', 'Φεστιβάλ, Παρασκευή ως Κυριακή'], ['calm', 'A talk, a concert or a sale', 'Ομιλία, συναυλία ή παζάρι']];
/** How far people drive for a dance, in meters. */
export const DRIVE = 160e3;
const weekday = d => new Date(d + 'T12:00Z').getUTCDay(), DAY = 864e5, days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY), pad = n => String(n).padStart(2, '0');
/** The nth weekday of a month, the last one for n = -1. */
const nth = (y, m, w, n) => { if (n < 0) { const end = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10); return move(end, -((weekday(end) - w + 7) % 7)); } const a = `${y}-${pad(m)}-01`; return move(a, ((w - weekday(a) + 7) % 7) + (n - 1) * 7); };
// Mondays off that make a long weekend: [countries, day of a year, English, Greek]. Only those that the whole country keeps, or in Australia both Sydney and Melbourne.
const LONG = [['US', y => move(nth(y, 11, 4, 4), 3), 'Thanksgiving', 'Ημέρα των Ευχαριστιών'], ['US', y => nth(y, 1, 1, 3), 'Martin Luther King Jr. Day', 'Ημέρα του Μάρτιν Λούθερ Κινγκ'], ['US', y => nth(y, 2, 1, 3), 'Presidents’ Day', 'Ημέρα των Προέδρων'], ['US', y => nth(y, 5, 1, -1), 'Memorial Day', 'Memorial Day'], ['US CA', y => nth(y, 9, 1, 1), 'Labor Day', 'Εργατική Πρωτομαγιά της Αμερικής'],
  ['CA', y => { const d = `${y}-05-24`; return move(d, -((weekday(d) + 6) % 7)); }, 'Victoria Day', 'Victoria Day'], ['CA', y => nth(y, 10, 1, 2), 'Thanksgiving', 'Ημέρα των Ευχαριστιών'], ['GB', y => nth(y, 5, 1, 1), 'the May bank holiday', 'αργία του Μαΐου'], ['GB', y => nth(y, 5, 1, -1), 'the spring bank holiday', 'ανοιξιάτικη αργία'], ['GB', y => nth(y, 8, 1, -1), 'the August bank holiday', 'αργία του Αυγούστου'], ['GB CA AU', y => move(easter(y), 1), 'Western Easter', 'Πάσχα των Καθολικών και των Προτεσταντών'], ['AU', y => nth(y, 6, 1, 2), 'the King’s Birthday', 'γενέθλια του Βασιλιά']];
/** What keeps people at home or away on a day: [English, Greek], or null. */
export function busy(d, country = '') {
  const y = +d.slice(0, 4), w = weekday(d), is = (k, f) => k.split(' ').includes(country) && f(y) === d;
  if (is('US', x => nth(x, 2, 0, 2))) return ['The Super Bowl is usually on this Sunday', 'Αυτή την Κυριακή είναι συνήθως το Super Bowl']; if (is('US CA AU GR CY', x => nth(x, 5, 0, 2)) || is('GB', x => move(easter(x), -21))) return ['It is Mother’s Day there', 'Είναι η Γιορτή της Μητέρας εκεί'];
  for (const [who, f, en, el] of LONG) { const m = f(y); if (who.split(' ').includes(country) && days(d, m) >= 0 && days(d, m) <= 3 && [5, 6, 0, 1].includes(w)) return [`It is the long weekend of ${en}, and many people are away`, `Είναι τριήμερο (${el}) και πολλοί λείπουν`]; }
  if (country === 'US' && d === easter(y)) return ['It is Easter for Catholics and Protestants', 'Είναι το Πάσχα των Καθολικών και των Προτεσταντών']; if (country === 'US' && /-07-0[2-6]$/.test(d) && Math.abs(days(d, `${y}-07-04`)) <= 2) return ['It is the weekend of the Fourth of July', 'Είναι το σαββατοκύριακο της 4ης Ιουλίου']; return null;
}
const real = e => (!e.kind || e.kind === 'event') && !forMembers(e.title), on = (e, a, b) => e.start.slice(0, 10) <= b && (e.end && (e.allDay || lastDay(e) > move(e.start.slice(0, 10), 1)) ? lastDay(e) : e.start.slice(0, 10)) >= a;
/**
 * The days from `from` to `to` on the weekdays `week` (0 is Sunday), each with what speaks against it. events: the calendar of the city. wide: the big events of every city, each with `city`.
 * Gives [{ day, last, level, why, hint, here, away }]. hint: what is good to know about a day that is free, in a word or two. level 0: nothing is known on that day. 1: something is, look at it. 2: better another day. why: [[English, Greek]]. away: [{ city, event }], the nearest first.
 */
export function freeDays({ from, to, week = [6], plan = 'party', events = [], wide = [], city, cities = [], country = city?.country || '' }) {
  const fest = plan === 'fest', near = cities.filter(c => c.id !== city?.id && city?.lat != null && meters(city, c) <= DRIVE).sort((a, b) => meters(city, a) - meters(city, b)), out = [], mine = events.filter(real);
  for (let d = from; d <= to; d = move(d, 1)) {
    if (!(fest ? [5] : week).includes(weekday(d))) continue; const last = fest ? move(d, 2) : d, all = fest ? [d, move(d, 1), last] : [d], n = days(pascha(+d.slice(0, 4)), d), why = []; let level = 0, hint = null; const say = (l, x) => { level = Math.max(level, l); why.push(x); };
    const p = days(pascha(+last.slice(0, 4)), last); if (p === 0) say(2, fest ? ['It is the weekend of Easter', 'Είναι το Σαββατοκύριακο του Πάσχα'] : ['It is Easter Sunday', 'Είναι Κυριακή του Πάσχα']); else if (n < 0 && p >= -6) say(2, ['It is Holy Week', 'Είναι Μεγάλη Εβδομάδα']); else if (p >= -48 && n < -6 && plan !== 'calm') say(2, ['It falls in Great Lent, when many parishes hold no dances', 'Πέφτει στη Σαρακοστή, και πολλές ενορίες δεν κάνουν τότε χορούς']);
    const shut = all.map(x => quiet(x, country)).find(Boolean); if (shut) say(2, shut); else { const b = all.map(x => busy(x, country)).find(Boolean); if (b) say(1, b); }
    if (n >= -69 && n < -48) hint = ['Apokries', 'Αποκριές']; else if (d.slice(5) >= '11-15' && d.slice(5) <= '12-24' && plan === 'party') hint = ['fast before Christmas', 'νηστεία των Χριστουγέννων']; else if (d.slice(5) >= '08-01' && d.slice(5) <= '08-14' && plan === 'party') hint = ['fast of August', 'νηστεία του Δεκαπενταύγουστου'];
    const here = mine.filter(e => on(e, d, last)).sort((a, b) => Boolean(typeOf(b)) - Boolean(typeOf(a)) || a.start.localeCompare(b.start)), away = near.flatMap(c => wide.filter(e => e.city === c.id && (e.type || typeOf(e)) !== 'cross' && on(e, d, last)).map(event => ({ city: c, event })));
    if (here.some(e => !['', 'cross'].includes(typeOf(e)))) level = 2; else if (here.length || away.length) level = Math.max(level, 1); out.push({ day: d, last, level, why, hint, here, away });
  }
  return out;
}
/** What people organize, in English and, without accents, in Greek. */
const OURS = '(?:danc|part(?:y|ies)|glendi|fest|gala|event|dinner|lunch|brunch|bazaar|bake sale|sale|talk|lecture|concert|recital|film|movie|night|vasilopita|program|fund ?rais|picnic|meeting|baptism|wedding|celebration|parade|banquet|tournament|taverna)', OURS_EL = '(?:χορ|γλεντ|φεστιβαλ|παρτι|πανηγυρ|εκδηλωσ|παζαρ|συναυλι|ομιλι|διαλεξ|προβολ|τραπεζι|γευμα|δειπν|βασιλοπιτ|γιορτ|εορτ|παρελασ|τουρνουα|γαμο|βαφτισ|καν(?:ω|ουμε)(?!\\p{L})|οργανω|διοργαν|βαλ(?:ω|ουμε)(?!\\p{L}))', DAYS = '(?:day|date|weekend|saturday|sunday|friday|night|january|february|march|april|may|june|july|august|september|october|november|december)s?';
/**
 * “which saturday is free for our dance”, «πότε να κάνουμε τον χορό μας;»: a question of somebody who looks for a day. Gives { plan, week, sure, text }, or null.
 * sure: the question names its day, as in “is february 6 free for our dance”. text: the question for the reader of days; without the day of the week when any of them will do.
 */
export function asksDay(query) {
  const s = query.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); if (s.length > 160 || /entrance|admission|(?<!\p{L})εισοδ/u.test(s)) return null;
  const goal = `\\b(?:for (?:\\S+ ){0,3}?${OURS}|for us\\b|to (?:hold|have|host|do|organi[sz]e|throw|plan|run)\\b)`, any = re => new RegExp(re).test(s), greek = re => new RegExp(re, 'u').test(s);
  const en = any(`\\b(?:which|what|when|any|find|is|are|next)\\b.*\\b${DAYS}\\b.*\\b(?:free|open|empty|not taken|clear|available)\\b.*${goal}`) || any(`\\b(?:free|open|empty|clear|available|good|best) (?:day|date|saturday|sunday|friday|weekend|night)s?\\b.*${goal}`) || any('\\bwhen (?:should|can|could|do|shall) (?:we|i) (?:hold|have|host|do|organi[sz]e|throw|plan|run|schedule|put on)\\b') || any(`\\b(?:which|what) ${DAYS} (?:should|can|could|do|shall) (?:we|i) (?:hold|have|host|do|organi[sz]e|throw|plan|run|schedule|put on)\\b`) || any(`\\b(?:pick|choose|find|suggest) (?:me |us )?(?:a|the) (?:good |free |best )?(?:day|date|weekend|saturday|sunday|friday) (?:for|to)\\b`) || any(`\\b(?:our|my) (?:\\S+ )?${OURS}.*\\b(?:clash|conflict)|\\b(?:clash|conflict).*\\b(?:our|my) (?:\\S+ )?${OURS}`);
  const el = greek(`(?<!\\p{L})ποτε (?:να|θα|μπορουμε να|μπορω να) (?:καν|οργανω|διοργαν|βαλ|στησ)`) || greek(`(?<!\\p{L})(?:ελευθερ\\p{L}*|αδει\\p{L}*|κεν(?:ο|η|εσ|α)|καλη)(?!\\p{L}).*(?<!\\p{L})(?:για|να)(?!\\p{L}) (?:\\S+ ){0,3}?${OURS_EL}`);
  if (!en && !el) return null; const names = /\b(?:fridays?|saturdays?|sundays?|weekends?)\b|(?<!\p{L})(?:παρασκευ|σαββατ|κυριακ)\p{L}*/gu, week = [[5, /\bfridays?\b|παρασκευ/], [6, /\bsaturdays?\b|σαββατ(?!οκυρ)/], [0, /\bsundays?\b|(?<!σαββατο)κυριακ/]].filter(x => x[1].test(s)).map(x => x[0]);
  const sure = /^(?:is|are|does|do|will|would) (?!there)|^(?:ειναι|πεφτει|εχει κατι)(?!\p{L})/u.test(s); return { plan: /festival|\bfest\b|φεστιβαλ|πανηγυρ/.test(s) ? 'fest' : /\btalk|lecture|concert|bazaar|sale\b|recital|film|movie|ομιλι|διαλεξ|συναυλι|παζαρ|προβολ/.test(s) ? 'calm' : 'party', week: week.length ? week : /weekend|σαββατοκυριακ/.test(s) ? [5, 6, 0] : [6], sure, text: sure ? query : s.replace(names, ' ').replace(/ +/g, ' ').trim() };
}
/** How many events a calendar knows in each month from `from` to `to`: [['2027-01', 11], …]. It shows how far ahead a calendar can be trusted. */
export function knownBy(events, from, to) {
  const out = []; for (let m = from.slice(0, 7); m <= to.slice(0, 7); m = m.slice(5) === '12' ? `${+m.slice(0, 4) + 1}-01` : `${m.slice(0, 5)}${pad(+m.slice(5) + 1)}`) out.push([m, events.filter(e => real(e) && e.start.startsWith(m)).length]); return out;
}
/** The last month of which a calendar knows enough to say that a day is free: one with a quarter of the events of its fullest month. months as knownBy() gives them. */
export const edge = months => { const top = Math.max(0, ...months.map(m => m[1])); return months.filter(m => m[1] > 0 && m[1] * 4 >= top).at(-1)?.[0] || ''; };
/** The days to look through: the month that somebody chose, or the next half year, a whole year for a festival. Nobody prepares anything within two weeks, so these are left out unless the month itself is asked for. */
export function reach(today, plan, month = '') {
  if (month) { const end = move(`${month.slice(5) === '12' ? `${+month.slice(0, 4) + 1}-01` : `${month.slice(0, 5)}${pad(+month.slice(5) + 1)}`}-01`, -1); return { from: today >= `${month}-01` ? move(today, 1) : `${month}-01`, to: end }; }
  return { from: move(today, 14), to: move(today, plan === 'fest' ? 366 : 183) };
}
