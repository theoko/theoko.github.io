// The cards with a table to look at: the calendar of a month or a year, and the multiplication table. month.js and maths.js read the question, this file draws.
import { h } from '../assets/lib/dom.js';
import { LANDS, mayMoves } from './dayoff.js';
import { firstDay, free, weeks } from './month.js';
import { tongue } from './tongue.js';

const say = (d, el, how) => new Date(d + 'T12:00Z').toLocaleDateString(el ? 'el-GR' : 'en-US', { timeZone: 'UTC', ...how }), NAMES = ['January February March April May June July August September October November December', 'Ιανουάριος Φεβρουάριος Μάρτιος Απρίλιος Μάιος Ιούνιος Ιούλιος Αύγουστος Σεπτέμβριος Οκτώβριος Νοέμβριος Δεκέμβριος'].map(l => l.split(' '));
/** "January 2027", "Ιανουάριος 2027". The browser would give the Greek name as a date has it, "Ιανουαρίου". */
const title = (y, m, el, year = true) => NAMES[el ? 1 : 0][m - 1] + (year ? ` ${y}` : '');
const table = (q, m, today, off, small) => {
  const first = firstDay(q.land), days = Array.from({ length: 7 }, (_, i) => `2027-08-0${1 + ((first + i) % 7)}`); // 1 August 2027 is a Sunday
  return h('table', { class: 'cal', 'aria-label': small ? null : title(q.year, m, q.el) }, small && h('caption', {}, title(q.year, m, q.el, false)), h('thead', {}, h('tr', {}, days.map(d => h('th', { scope: 'col', 'aria-label': say(d, q.el, { weekday: 'long' }) }, small ? say(d, q.el, { weekday: 'narrow' }) : say(d, q.el, { weekday: 'short' }))))),
    h('tbody', {}, weeks(q.year, m, first).map(w => h('tr', {}, w.map(d => { const r = off.find(r => r.date === d), n = d && String(+d.slice(8)); return h('td', { class: d && [0, 6].includes(new Date(d + 'T12:00Z').getUTCDay()) ? 'end' : null, 'aria-current': d === today ? 'date' : null, title: r && (q.el ? r.el : r.en) }, r ? h('b', {}, n) : n); })))));
};

export const monthCard = ({ say: line, big, note, link }) => ({
  month: (q, box, go) => {
    const { t } = tongue(q.el), off = free(q), L = LANDS[q.land], today = new Date().toLocaleDateString('sv'), chip = (y, m) => h('button', { class: 'kg-chip', type: 'button', onclick: () => go(t(`calendar ${m ? title(y, m) : y}`, `ημερολόγιο ${m ? title(y, m, true) : y}`)) }, m ? title(y, m, q.el) : String(y)), step = n => { const k = q.year * 12 + q.month - 1 + n; return chip(Math.floor(k / 12), k % 12 + 1); };
    const rows = off.map(r => line(h('b', {}, say(r.date, q.el, { weekday: 'long', day: 'numeric', month: 'long' })), `: ${q.el ? r.el : r.en}`));
    return [t('CALENDAR', 'ΗΜΕΡΟΛΟΓΙΟ'), big(q.month ? title(q.year, q.month, q.el) : String(q.year)), q.month ? table(q, q.month, today, off) : h('div', { class: 'cals' }, Array.from({ length: 12 }, (_, i) => table(q, i + 1, today, off, true))),
      q.month ? rows : rows.length > 0 && h('details', {}, h('summary', {}, t(`Public holidays in ${L.en}`, `Αργίες ${L.el}`)), rows), q.month > 0 && L && !off.length && line(t(`No public holiday in ${L.en} this month.`, `Αυτόν τον μήνα δεν υπάρχει αργία ${L.el}.`)),
      h('div', { class: 'acts' }, q.month ? [step(-1), step(1), chip(q.year, 0)] : [chip(q.year - 1, 0), chip(q.year + 1, 0)]),
      L && note(t(`In bold: public holidays in ${L.en}, worked out from the rules of the country. Source: `, `Με έντονα γράμματα οι αργίες ${L.el}, υπολογισμένες από τους κανόνες της χώρας. Πηγή: `), link(L.source[1], t(L.source[0], L.source[2])), '.', q.land === 'GR' && mayMoves(q.year) && (!q.month || q.month === 5) && t(` The ministry of labour can move the day off for May Day in ${q.year}.`, ` Η αργία της Πρωτομαγιάς του ${q.year} μπορεί να μεταφερθεί με απόφαση του υπουργείου Εργασίας.`))];
  },
  times: q => {
    const { t } = tongue(q.el), l = Array.from({ length: q.to }, (_, i) => i + 1);
    return [t('TIMES TABLE', 'ΠΡΟΠΑΙΔΕΙΑ'), h('div', { class: q.to > 10 ? 'tw' : null }, h('table', { class: `cal times${q.to > 12 ? ' wide' : q.to > 10 ? ' some' : ''}` }, h('caption', {}, t(`From 1 × 1 to ${q.to} × ${q.to}`, `Από 1 × 1 έως ${q.to} × ${q.to}`)), h('thead', {}, h('tr', {}, h('th', {}, '×'), l.map(n => h('th', { scope: 'col' }, String(n))))), h('tbody', {}, l.map(a => h('tr', {}, h('th', { scope: 'row' }, String(a)), l.map(b => h('td', {}, a === b ? h('b', {}, String(a * b)) : String(a * b))))))))];
  },
});
