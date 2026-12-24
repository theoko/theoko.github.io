// The first screen of a city: its next celebration as a poster, and beside it what follows and what the nearest cities have. What belongs there is decided in view.js.
import { h } from '../assets/lib/dom.js'; import { daysTo, risen } from './view.js';
const WORDS = {
  en: { coming: 'Coming up', all: n => `See all ${n}`, near: 'Farther away', now: 'On now', see: 'See the details', hours: 'See the hours', feast: 'Feast day', none: 'No festival, dance or show has been announced here yet.', note: 'Festivals, parades, dances and shows are picked by the words in their titles. Distances are in a straight line.' },
  el: { coming: 'Τι ακολουθεί', all: n => `Δείτε και τα ${n}`, near: 'Πιο μακριά', now: 'Τώρα', see: 'Δείτε λεπτομέρειες', hours: 'Δείτε τις ώρες', feast: 'Γιορτή', none: 'Δεν έχει ανακοινωθεί ακόμα φεστιβάλ, γλέντι ή παράσταση εδώ.', note: 'Τα φεστιβάλ, τις παρελάσεις, τα γλέντια και τα θεάματα τα ξεχωρίζουμε από τις λέξεις του τίτλου. Οι αποστάσεις είναι σε ευθεία γραμμή.' },
};
export const tripWords = lang => WORDS[lang] || WORDS.en;
/** “tomorrow”, “in 9 days”, “in 3 weeks”, “in 2 months”. */
export function wait(from, day, locale) {
  const d = daysTo(from, day), say = (n, unit) => new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(n, unit);
  return d < 14 ? say(d, 'day') : d < 60 ? say(Math.round(d / 7), 'week') : say(Math.round(d / 30.4), 'month');
}
/** “Tomorrow: Christmas. Services in 14 churches” for a feast of today or tomorrow, and '' on every other day. */
export function feastLine(feast, today, lang, services = '') { const s = daysTo(today, feast.date) < 2 && wait(today, feast.date, lang === 'el' ? 'el-GR' : 'en-US'); return s ? `${s[0].toUpperCase()}${s.slice(1)}: ${[feast.title[lang], services].filter(Boolean).join('. ')}` : ''; }
/**
 * parts come from front(), total is the number of big events here, or null where nobody collects them or they did not load. date, hour, tag, where, services, names and far say things in the
 * page's language; open, go, see and all take the visitor to an event of this city, to a city around it, to a feast day and to the list of big events.
 */
export function frontBox({ lang, today, parts, total, date, hour, tag, where, services, names, far, open, go, see, all }) {
  const w = tripWords(lang), locale = lang === 'el' ? 'el-GR' : 'en-US', left = x => (x.on ? w.now : wait([today, x.day].sort()[0], x.day, locale)), { poster: p, coming, far: near } = parts, e = p.event, name = e ? e.title : p.feast.title[lang], hours = !e && services(p.feast), at = e && !p.on && hour(e);
  const line = (day, title, about, press) => h('li', {}, h('p', { class: 'cal' }, h('b', {}, date(day, { day: 'numeric' })), ' ', date(day, { month: 'short' })), h('div', {}, h('h3', {}, h('button', { type: 'button', onclick: press }, title)), h('p', {}, about.filter(Boolean).join(' · '))));
  // «31 Δεκεμβρίου» and not «Δεκέμβριος»: the month takes the form that it has after a number.
  const month = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', timeZone: 'UTC' }).formatToParts(new Date(p.day + 'T12:00Z')).find(x => x.type === 'month').value;
  return [h('div', { class: 'poster rise', style: `--i:2;--up:${risen(daysTo(today, p.day))}` }, h('p', { class: 'date' }, h('b', {}, date(p.day, { day: 'numeric' }))), h('p', { class: 'when' }, h('b', {}, month), ' ', h('span', {}, date(p.day, { weekday: 'long' }), at && [', ', at])),
    h('div', { class: 'say' }, h('p', { class: 'kind' }, e ? tag(e) : w.feast), h('h2', { class: name.length > 46 ? 'long' : null }, h('button', { type: 'button', onclick: () => (e ? open(e) : see(p.feast)) }, name)), h('p', { class: 'where' }, e ? where(e) : hours || names(p.feast)), h('p', { class: 'row' }, h('span', { class: 'left' }, left(p)), h('span', { class: 'btn primary', 'aria-hidden': 'true' }, !e && hours ? w.hours : w.see)))),
    h('aside', { class: 'coming rise', style: '--i:3', 'aria-label': w.coming }, total != null && [h('div', { class: 'row between' }, h('h2', {}, w.coming), total > 4 && h('button', { class: 'quiet', type: 'button', onclick: all }, w.all(total))),
      coming.length ? h('ul', {}, coming.map(x => (x.event ? line(x.day, x.event.title, [tag(x.event), left(x), where(x.event)], () => open(x.event)) : line(x.day, x.feast.title[lang], [w.feast, left(x), services(x.feast) || names(x.feast)], () => see(x.feast))))) : h('p', { class: 'muted' }, w.none)],
      near.length > 0 && [h('h2', {}, w.near), h('ul', {}, near.map(x => line(x.day, x.event.title, [`${x.city[lang]}, ${far(x.meters)}`, left(x)], () => go(x))))], (total != null || near.length > 0) && h('p', { class: 'note1' }, w.note))];
}
