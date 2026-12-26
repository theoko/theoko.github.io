// The questions about the public holidays of a country: the days of a year, the next one, whether a day is one, and the long weekends. The rules are in lands.js. No DOM and no network.
import { pascha } from '../greek-events/feasts.js';
import { named } from './calendar.js';
import { at, plus } from './days.js';
import { fold } from './figures.js';
import { LANDS, holidays, landOf, weekday, weekend } from './lands.js';
export { LANDS, holidays, landOf };

/** The next holidays from a day, that day included. */
export const ahead = (land, from, n) => { const y = +from.slice(0, 4); return [y, y + 1].flatMap(y => holidays(land, y)).filter(r => r.date >= from).slice(0, n); };

/** The long weekends of a year: { from, to, days, rows }, with `leave` when one working day has to be taken off to join a holiday to the weekend. */
export function weekends(land, y) {
  const all = new Map([y - 1, y, y + 1].flatMap(y => holidays(land, y)).map(r => [r.date, r])), off = d => weekend(d) || all.has(d), out = [], end = (d, step) => { while (off(plus(d, step))) d = plus(d, step); return d; };
  const run = (from, to, leave) => { const rows = [], days = (Date.parse(to) - Date.parse(from)) / 864e5 + 1; for (let d = from; d <= to; d = plus(d, 1)) if (all.has(d) && !weekend(d)) rows.push(all.get(d)); if (rows.length && days > (leave ? 3 : 2) && rows.some(r => +r.date.slice(0, 4) === y) && !out.some(x => x.from === from && x.to === to)) out.push({ from, to, days, rows, ...(leave ? { leave } : {}) }); };
  for (let d = at(y, 1, 1); d <= at(y, 12, 31); d = plus(d, 1)) if (off(d)) run(end(d, -1), end(d, 1)); else if (off(plus(d, -1)) && off(plus(d, 1))) run(end(plus(d, -1), -1), end(plus(d, 1), 1), d);
  return out.sort((a, b) => a.from.localeCompare(b.from) || a.days - b.days);
}
/** May Day in Greece on a Sunday or between Palm Sunday and Easter Monday: the ministry of labour can move the day off. */
export const mayMoves = y => { const e = pascha(y), d = at(y, 5, 1); return weekday(d) === 0 || (d >= plus(e, -6) && d <= plus(e, 1)); };

const KIND = '(?:public|bank|national|federal|official|statutory|legal|state)(?: (?:and|or) (?:public|bank|national))?', LIST = new RegExp(`^(?:(?:what|which|when) are |list of |all |show )*(?:the |all )*(?:${KIND} holidays?|days off)(?: (?:dates?|list|calendar))?$|^(?:ποιεσ (?:ειναι )?|ποτε (?:ειναι |εχουμε |πεφτουν )?|ολεσ )*(?:οι |τισ )?(?:(?:επισημεσ|εθνικεσ|δημοσιεσ|υποχρεωτικεσ|τραπεζικεσ|κρατικεσ) )*αργιεσ$`);
const NEXT_ONE = new RegExp(`^(?:when(?: is|'s) |what(?: is|'s) |which is )?(?:the |our |my )?(?:next|upcoming) (?:${KIND} )?(?:holidays?|day off)$|^(?:ποτε (?:ειναι |εχουμε |πεφτει )?|ποια (?:ειναι )?)?(?:η |την )?επομενη (?:(?:επισημη|εθνικη|δημοσια|τραπεζικη) )?αργια$|^ποτε (?:ειναι|εχουμε|εχει) αργια$`);
const MANY = new RegExp(`^how many (?:${KIND} holidays?|days off)(?: (?:are there|(?:does|do) (?:we |you |people )?(?:have|get)|has|have))?(?: (?:a|per|every) year)?$|^ποσεσ (?:(?:επισημεσ|δημοσιεσ|υποχρεωτικεσ) )?αργιεσ (?:εχει|εχουμε|υπαρχουν|εχουν)(?: τον χρονο)?$`);
const LONG = /^(?:(?:when|what) are |list of )?(?:the |all )*(?:long|three.day|3.day|bank holiday) weekends?$|^(?:public holidays and long weekends|(?:οι )?αργιεσ(?: και)?(?: τα)? τριημερα|τριημερα(?: και)? αργιεσ|(?:public )?holidays(?: and)? long weekends)$|^(?:ποτε (?:ειναι |εχουμε |πεφτουν )?|ποια (?:ειναι )?)?(?:τα )?(?:τριημερα|τετραημερα)$/, LONG_NEXT = /^(?:when(?: is|'s) )?(?:the )?next (?:long|three.day|3.day|bank holiday) weekend$|^(?:ποτε (?:ειναι |εχουμε )?)?(?:το )?επομενο (?:τριημερο|τετραημερο)$/;
const IS = [new RegExp(`^(?:is|was) (.+?) (?:an? )?(?:${KIND} )?(?:holiday|day off)$`), new RegExp(`^is (?:it|there) an? (?:${KIND} )?holiday (?:on )?(.+)$`), /^(?:(?:ειναι|εχουμε|εχει) )?(?:(?:επισημη|εθνικη|δημοσια) )?αργια (?:(?:ειναι|εχουμε|εχει) )?(.+)$/, /^(?:ειναι )?(.+?) (?:ειναι |εχουμε |εχει )?(?:(?:επισημη|εθνικη|δημοσια) )?αργια$/];
const plain = s => fold(s).replace(/[’']/g, '').replace(/labour/g, 'labor').replace(/^(?:the|η|το|τα|την|τησ|του) /, '').replace(/^saint /, 'st ').replace(/ day$/, '');
/** The country of a visitor, from the clock of the browser. */
export const here = () => { let zone = ''; try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* an old browser */ } return Object.keys(LANDS).find(k => LANDS[k].zone?.test(zone)) || ''; };

/**
 * The question behind a search, or null: { ask, land, year, el } with ask = `list`, `next`, `long` or `is`, which has the day in `date`. `home` is the country to take when none is named.
 * A question in Greek without a country is about Greece, or about Cyprus for somebody there.
 */
export function dayoff(text, today, home = here()) {
  let s = fold(text).replace(/’/g, "'").replace(/[\s?;!.\u037e]+$/, '').replace(/,/g, ' ').replace(/\s+/g, ' ').trim(); if (s.length > 90 || !/holiday|days? off|weekend|αργι|ημερ[οα]$|ημερα? /.test(s)) return null;
  const el = /[α-ω]/.test(s), this_ = +today.slice(0, 4); let land = '', year = 0, m;
  for (const [k, { words }] of [...Object.entries(LANDS)].sort((a, b) => b[1].words.length - a[1].words.length).sort((a, b) => (b[0] === 'NI') - (a[0] === 'NI'))) { const re = new RegExp(`(^| )(?:(?:in|of|for|στην|στη|στον|στο|στισ|τησ|του|των|για) )?(?:the |την |τη |η |οι )?(?:${words})(?:'s)?(?= |$)`); if (re.test(s)) { land = k; s = s.replace(re, '$1').replace(/\s+/g, ' ').trim(); break; } }
  if (!land) land = /federal/.test(s) ? 'US' : el ? (home === 'CY' ? 'CY' : 'GR') : home || (/bank/.test(s) ? 'GB' : ''); if (!land) return null;
  const made = (ask, more) => ({ ask, land, el, ...more });
  if (NEXT_ONE.test(s)) return made('next'); if (LONG_NEXT.test(s)) return made('long', { year: 0 });
  // Is a day one? The days of the country go by their own names first: Labour Day is in May, and in the United States in September.
  for (const re of IS) if ((m = re.exec(s))) {
    const words = m[1].replace(/^(?:the|on|η|την|το|τα|στισ|στην|στη|στο) /, ''), y = /\b(20\d\d)$/.exec(words), bare = plain(y ? words.slice(0, y.index).trim() : words), own = (y ? holidays(land, +y[1]) : ahead(land, today, 40)).find(r => [r.en, r.el, ...r.en.split(/ and |, /), ...r.el.split(', ')].some(n => plain(n) === bare));
    const date = own?.date || named(words, { today, el: Boolean(LANDS[land].east) })?.date; if (date && Math.abs(+date.slice(0, 4) - this_) <= 10 && +date.slice(0, 4) >= this_ - 1) return made('is', { date });
  }
  s = s.replace(/(?:^| )(?:(?:in|for|of|το|του|για) )?(?:the year )?(20\d\d|this year|next year|φετοσ|φετινεσ|του χρονου)(?= |$)/, (all, y) => { year = /^2/.test(y) ? +y : /next|χρονου/.test(y) ? this_ + 1 : this_; return ''; }).trim();
  if (year && (year < this_ - 1 || year > this_ + 10)) return null;
  if (LONG.test(s)) return made('long', { year: year || (today.slice(5) > '10-15' ? this_ + 1 : this_) });
  // At the end of a year people ask about the next one.
  return LIST.test(s) || MANY.test(s) || (/^holidays$/.test(s) && year) ? made('list', { year: year || (today.slice(5) > '12-15' ? this_ + 1 : this_), ...(MANY.test(s) ? { many: true } : {}) }) : null;
}
