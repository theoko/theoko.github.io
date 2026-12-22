// A made-up night to learn the desk on. The page keeps it apart from the venue's real coats and drops it when the tab closes. No DOM here.
import { fresh, newId, active } from './store.js';

const NAMES = { en: ['Alex', 'Sam', 'Maria', 'Nick', 'Joan', 'Chris', 'Anna', 'Leo', 'Rita', 'Tom', 'Ivy', 'Max'], el: ['Άλκης', 'Μαρία', 'Νίκος', 'Ελένη', 'Χρήστος', 'Άννα', 'Λεωνίδας', 'Ρίτα', 'Θωμάς', 'Ίρις', 'Μάξιμος', 'Δάφνη'] };
const NOTES = { en: ['Black, long', 'Grey parka', 'Red scarf inside', 'Denim jacket', 'Coat and umbrella', 'Beige trench', 'Leather jacket', 'Blue, small', 'Helmet and jacket', 'Green, wool'], el: ['Μαύρο, μακρύ', 'Γκρι παρκά', 'Κόκκινο κασκόλ μέσα', 'Τζιν μπουφάν', 'Παλτό και ομπρέλα', 'Μπεζ καπαρντίνα', 'Δερμάτινο', 'Μπλε, μικρό', 'Κράνος και μπουφάν', 'Πράσινο, μάλλινο'] };
/** What there is to try, in the order of a real night. */
export const TASKS = ['take', 'scan', 'find', 'remind', 'close'];
/** +999 belongs to no country, so a number from here can never reach anyone. */
export const fakePhone = rnd => '+999' + String(Math.floor(rnd() * 1e8)).padStart(8, '0');
const HOUR = 36e5, SHARE = [0.22, 0.4, 0.26, 0.12], pick = (l, rnd) => l[Math.floor(rnd() * l.length)];

/** Four hours into a night: 56 coats came, some guests have left, a few have not paid. */
export function sampleNight(now = Date.now(), lang = 'en', rnd = Math.random) {
  const s = fresh(), start = now - 4 * HOUR - 12 * 6e4, total = 56, times = []; SHARE.forEach((x, h) => { for (let i = 0; i < Math.round(total * x); i++) times.push(start + 6e5 + (h + rnd()) * HOUR); }); times.sort((a, b) => a - b);
  const items = times.map((at, n) => { const early = n < total * 0.6, out = early && rnd() < 0.35 ? Math.min(now - 6e4, at + (1 + rnd() * 2) * HOUR) : null; return { id: newId(), hanger: n + 1, phone: rnd() < 0.8 ? fakePhone(rnd) : '', name: rnd() < 0.5 ? pick(NAMES[lang] || NAMES.en, rnd) : '', note: rnd() < 0.45 ? pick(NOTES[lang] || NOTES.en, rnd) : '', pieces: rnd() < 0.12 ? 2 : 1, paid: rnd() < 0.93, price: 3, in: Math.round(at), out: out && Math.round(out), status: out ? 'collected' : 'active' }; });
  const night = (days, count, left) => ({ from: start - days * 24 * HOUR, to: start - days * 24 * HOUR + 7 * HOUR, total: count, returned: count - left, left, paid: (count - 2) * 3, items: [] });
  return { ...s, settings: { ...s.settings, venue: lang === 'el' ? 'Μαγαζί για εξάσκηση' : 'Practice venue', hangers: 80, country: '999', pickup: '11:00 - 15:00' }, night: { started: start }, items, past: [night(7, 71, 2), night(14, 48, 0)], practice: { done: [] } };
}
/** Guests who walk up to the desk. `back` holds a ticket, `lost` only remembers the end of a number, `new` scanned the poster. */
export function guest(st, kind, lang = 'en', rnd = Math.random) {
  if (kind === 'new') return { kind, phone: fakePhone(rnd), name: pick(NAMES[lang] || NAMES.en, rnd) };
  const l = active(st).filter(i => kind !== 'lost' || i.phone); if (!l.length) return null; const it = pick(l, rnd); return kind === 'lost' ? { kind, id: it.id, digits: it.phone.slice(-4) } : { kind, id: it.id };
}
export const tick = (st, task) => (!st.practice || st.practice.done.includes(task) || !TASKS.includes(task) ? st : { ...st, practice: { ...st.practice, done: [...st.practice.done, task] } });
