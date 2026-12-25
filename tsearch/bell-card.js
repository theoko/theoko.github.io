// The card with the hours of the New York Stock Exchange. bell.js reads the question and counts.
import { h, fill } from '../assets/lib/dom.js';
import { closures, coming, session } from './bell.js';
import { dayIn } from './zones.js'; import { tongue } from './tongue.js';

const NY = 'America/New_York', here = t => new Date(t).toLocaleDateString('sv');
/** Why it is closed, in Greek by the English words of the calendar of the desk. */
const WHY = { 'the weekend': 'το Σαββατοκύριακο', 'New Year’s Day': 'την Πρωτοχρονιά', 'Martin Luther King Jr. Day': 'την ημέρα του Μάρτιν Λούθερ Κινγκ', 'Washington’s Birthday': 'τα γενέθλια του Ουάσινγκτον', 'Good Friday': 'τη Μεγάλη Παρασκευή των Δυτικών', 'Memorial Day': 'τη Memorial Day', Juneteenth: 'τη Juneteenth', 'Independence Day': 'την ημέρα της Ανεξαρτησίας', 'Labor Day': 'την Εργατική Πρωτομαγιά των ΗΠΑ', Thanksgiving: 'την ημέρα των Ευχαριστιών', Christmas: 'τα Χριστούγεννα', 'the day before Independence Day': 'την παραμονή της ημέρας της Ανεξαρτησίας', 'the day after Thanksgiving': 'την επομένη των Ευχαριστιών', 'Christmas Eve': 'την παραμονή Χριστουγέννων' };
const reason = (why, el) => (el ? WHY[why] || why : why);
/** The same moment on the visitor's own clock, or nothing for a clock that shows New York's time. The day is named when it is another one there. */
const mine = (t, date, { clock, utc, t: say }) => (clock(t) === clock(t, NY) && here(t) === date ? '' : clock(t) + (here(t) === date ? '' : say(` on ${utc(here(t), { weekday: 'long' })}`, `, ${utc(here(t), { weekday: 'long' })}`)));
/** What the exchange does now: a heading and a line below it. */
export function state(now, el = false) {
  const T = tongue(el), { clock: at, bare: day } = T;
  const s = coming(now), open = s.from <= now, date = dayIn(NY, now), today = session(date), t = open ? s.to : s.from, yours = mine(t, open || s.date === date ? s.date : '', T), left = Math.ceil((t - now) / 6e4);
  const until = left < 60 ? `in ${left} minute${left === 1 ? '' : 's'}` : left < 600 ? `in ${Math.floor(left / 60)} h ${left % 60} min` : '', when = open || s.date === date ? '' : `${day(s.date)}, at `;
  if (el) { const gap = left < 60 ? T.count(left, 'minute') : left < 600 ? `${T.count(Math.floor(left / 60), 'hour')} και ${T.count(left % 60, 'minute')}` : ''; return { open, big: open ? 'Ανοιχτό τώρα' : 'Κλειστό τώρα', text: `${open ? 'Κλείνει' : 'Ανοίγει'} ${open ? '' : s.date === date ? 'σήμερα ' : `${day(s.date)}, `}${T.at(at(t, NY))} ώρα Νέας Υόρκης${yours ? `, ${yours} στο ρολόι σου` : ''}${gap ? `, σε ${gap}` : ''}.`, why: !open && today.why && today.why !== 'the weekend' ? `Κλειστό σήμερα για ${reason(today.why, true)}.` : open && s.early ? `Κλείνει νωρίτερα για ${reason(s.early, true)}.` : '' }; }
  return { open, big: open ? 'Open now' : 'Closed now', text: `${open ? 'It closes at ' : 'It opens '}${when || (open ? '' : 'today at ')}${at(t, NY)} in New York${yours ? `, ${yours} on your clock` : ''}${until ? `, ${until}` : ''}.`, why: !open && today.why && today.why !== 'the weekend' ? `Closed today for ${today.why}.` : open && s.early ? `It closes early: ${s.early}.` : '' };
}

export function bellCard({ say, big, note, link }) {
  const from = (q, go) => { const { t } = tongue(q.el); return note(t('The regular hours of the New York Stock Exchange and Nasdaq, worked out from the rules of the exchange. An extra closing, such as a day of mourning, is announced a week or two ahead: ', 'Το κανονικό ωράριο του χρηματιστηρίου της Νέας Υόρκης και του Nasdaq, υπολογισμένο από τους κανόνες του. Ένα έκτακτο κλείσιμο, όπως μια ημέρα πένθους, ανακοινώνεται μία ή δύο εβδομάδες πριν: '), link('https://www.nyse.com/trade/hours-calendars', t('the calendar of the exchange', 'το ημερολόγιο του χρηματιστηρίου')), '.', q.athens && [t(' The Athens exchange has hours of its own: ', ' Το Χρηματιστήριο Αθηνών έχει δικό του ωράριο: '), h('button', { class: 'linkish', type: 'button', onclick: () => go(t('Athens stock exchange hours', 'ώρες Χρηματιστηρίου Αθηνών')) }, t('see them', 'δες το')), '.']); };
  return {
    bell: (q, box, go, live) => {
      const T = tongue(q.el), { el, t, long: day, clock: at } = T, label = t('STOCK MARKET, NEW YORK', 'ΧΡΗΜΑΤΙΣΤΗΡΙΟ ΝΕΑΣ ΥΟΡΚΗΣ');
      if (q.from) return [label, closures(q.from, q.to).map(x => say(h('b', {}, day(x.date)), t(`: ${x.early ? 'closes at 1:00 PM, ' : 'closed, '}${x.why}`, `: ${x.early ? 'κλείνει στη 1:00 μ.μ.' : 'κλειστό'} για ${reason(x.why, true)}`))), from(q, go)];
      const now = h('div'), draw = () => { const s = state(Date.now(), el); fill(now, q.date ? say(`${t('Now', 'Τώρα')}: ${s.big.replace(/ (?:now|τώρα)$/, '').toLowerCase()}. ${s.text}`) : [big(s.big), say(s.text), s.why && say(s.why)]); if (live()) setTimeout(draw, 6e4 - Date.now() % 6e4 + 50); }; draw(); if (!q.date) return [label, now, from(q, go)];
      const s = session(q.date), a = s.from && mine(s.from, s.date, T), b = s.from && mine(s.to, s.date, T);
      return [label, say(day(q.date), ':'), big(s.why ? t('Closed', 'Κλειστό') : `${at(s.from, NY)} ${t('to', 'έως')} ${at(s.to, NY)}`), s.why ? say(t(`For ${s.why}.`, `Για ${reason(s.why, true)}.`)) : [a && say(t(`${a} to ${b} on your clock.`, `${a} έως ${b} στο ρολόι σου.`)), s.early && say(t(`It closes early: ${s.early}.`, `Κλείνει νωρίτερα για ${reason(s.early, true)}.`))], q.date === dayIn(NY, Date.now()) && now, from(q, go)];
    },
  };
}
