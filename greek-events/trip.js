// The panel over a city's list: what is worth going out for, and what the nearest cities have. Which events belong here is in big.js.
import { h } from '../assets/lib/dom.js';
const WORDS = {
  en: { title: 'Worth going out for', all: n => `See all ${n}`, near: 'Not far from here', now: 'On now', none: 'No festival, dance or show has been announced here yet.', note: 'Festivals, parades, dances, music and shows, chosen by the words in their titles. Distances are in a straight line.' },
  el: { title: 'Αξίζουν τη βόλτα', all: n => `Δείτε και τα ${n}`, near: 'Όχι μακριά από εδώ', now: 'Τώρα', none: 'Δεν έχει ανακοινωθεί ακόμα φεστιβάλ, γλέντι ή παράσταση εδώ.', note: 'Φεστιβάλ, παρελάσεις, γλέντια, μουσική και θεάματα, διαλεγμένα από τις λέξεις του τίτλου. Οι αποστάσεις είναι σε ευθεία γραμμή.' },
};
export const tripWords = lang => WORDS[lang] || WORDS.en;
/** “tomorrow”, “in 9 days”, “in 3 weeks”, “in 2 months”. */
export function wait(from, day, locale) {
  const d = Math.round((Date.parse(day.slice(0, 10)) - Date.parse(from.slice(0, 10))) / 864e5), say = (n, unit) => new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(n, unit);
  return d < 14 ? say(d, 'day') : d < 60 ? say(Math.round(d / 7), 'week') : say(Math.round(d / 30.4), 'month');
}
/** own and near come from ahead() and around(). tag, date and far say things in the page's language, and open and go take the visitor to an event of this city and to a city. */
export function tripBox({ lang, name, today, own, near, total, tag, date, far, open, go, all }) {
  const w = tripWords(lang), locale = lang === 'el' ? 'el-GR' : 'en-US', when = e => (e.start.slice(0, 10) < today ? w.now : wait(today, e.start, locale));
  const card = (e, press, where) => h('li', { class: 'trip t-' + e.type }, h('div', { class: 'cal', 'aria-hidden': 'true' }, h('b', {}, date(e, { day: 'numeric' })), h('span', {}, date(e, { month: 'short' }))), h('div', {}, h('p', { class: 'kick' }, h('span', { class: 'tag' }, tag(e)), ' ', h('span', { class: 'in' }, when(e))), h('h3', {}, h('button', { type: 'button', onclick: press }, e.title)), h('p', { class: 'small muted' }, h('span', {}, date(e, { weekday: 'long', day: 'numeric', month: 'long' })), where && [', ', where])));
  const few = own.length < 2 && near.length > 0;
  return h('section', { class: `trips${few ? ' few' : ''}`, 'aria-labelledby': 'tripT' }, h('div', { class: 'triph' }, h('h2', { id: 'tripT' }, w.title), total > 4 && h('button', { class: 'btn sm', type: 'button', onclick: all }, w.all(total))),
    h('div', { class: 'groups' }, h('div', {}, few && h('h3', { class: 'nearh' }, name), own.length ? h('ul', { class: 'own' }, own.map(e => card(e, () => open(e), e.source))) : h('p', { class: 'muted' }, w.none)),
      near.length > 0 && h('div', {}, h('h3', { class: 'nearh' }, w.near), h('ul', {}, near.map(x => card(x.event, () => go(x), `${x.city[lang]}, ${far(x.meters)}`))))), h('p', { class: 'small muted note1' }, w.note));
}
