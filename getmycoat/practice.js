// A made-up night to learn the desk on. The page keeps it apart from the venue's real coats and drops it when the tab closes. No DOM here.
import { fresh, newId, active, partyOf, checkIn, giveBack, nextHanger, shown } from './store.js';
import { nightOf } from './nights.js';

const NAMES = { en: ['Alex', 'Sam', 'Maria', 'Nick', 'Joan', 'Chris', 'Anna', 'Leo', 'Rita', 'Tom', 'Ivy', 'Max'], el: ['Άλκης', 'Μαρία', 'Νίκος', 'Ελένη', 'Χρήστος', 'Άννα', 'Λεωνίδας', 'Ρίτα', 'Θωμάς', 'Ίρις', 'Μάξιμος', 'Δάφνη'] };
const NOTES = { en: ['Black, long', 'Grey parka', 'Red scarf inside', 'Denim jacket', 'Coat and umbrella', 'Beige trench', 'Leather jacket', 'Blue, small', 'Helmet and jacket', 'Green, wool'], el: ['Μαύρο, μακρύ', 'Γκρι παρκά', 'Κόκκινο κασκόλ μέσα', 'Τζιν μπουφάν', 'Παλτό και ομπρέλα', 'Μπεζ καπαρντίνα', 'Δερμάτινο', 'Μπλε, μικρό', 'Κράνος και μπουφάν', 'Πράσινο, μάλλινο'] };
/** What there is to try, in the order of a real night. */
export const TASKS = ['take', 'scan', 'find', 'fetch', 'remind', 'close'];
/** What shows each step: a guest who walks up to the desk, or the page where it is done. */
export const GUIDE = { take: 'new', scan: 'back', find: 'lost', fetch: 'rush', remind: '#night', close: '#night' };
/** The first step that was not tried yet. Nothing when all were. */
export const step = st => TASKS.find(k => !st.practice?.done.includes(k));
/** +999 belongs to no country, so a number from here can never reach anyone. */
export const fakePhone = rnd => '+999' + String(Math.floor(rnd() * 1e8)).padStart(8, '0');
const HOUR = 36e5, SHARE = [0.22, 0.4, 0.26, 0.12], pick = (l, rnd) => l[Math.floor(rnd() * l.length)];

/** Four hours into a night: 56 coats came, some guests have left, a few have not paid. */
export function sampleNight(now = Date.now(), lang = 'en', rnd = Math.random) {
  const s = fresh(), start = now - 4 * HOUR - 12 * 6e4, total = 56, times = []; SHARE.forEach((x, h) => { for (let i = 0; i < Math.round(total * x); i++) times.push(start + 6e5 + (h + rnd()) * HOUR); }); times.sort((a, b) => a - b);
  const items = times.map((at, n) => { const early = n < total * 0.6, out = early && rnd() < 0.35 ? Math.min(now - 6e4, at + (1 + rnd() * 2) * HOUR) : null; return { id: newId(), hanger: n + 1, phone: rnd() < 0.8 ? fakePhone(rnd) : '', name: rnd() < 0.5 ? pick(NAMES[lang] || NAMES.en, rnd) : '', note: rnd() < 0.45 ? pick(NOTES[lang] || NOTES.en, rnd) : '', pieces: rnd() < 0.12 ? 2 : 1, paid: rnd() < 0.93, price: 3, in: Math.round(at), out: out && Math.round(out), status: out ? 'collected' : 'active' }; });
  // Three friends on one ticket, and a couple on another. They are still inside, and the first coat of each carries the phone.
  const late = items.filter(i => i.status === 'active'); for (const [at, size] of [[4, 3], [12, 2]]) { const l = late.slice(at, at + size); l[0].phone ||= fakePhone(rnd); for (const i of l.slice(1)) Object.assign(i, { party: l[0].id, phone: l[0].phone, name: l[0].name, in: l[0].in + 1 }); }
  // The nights before it: the same weekday and the day before it, four weeks back. A coat that was left is picked up two days later.
  const eve = back => { const d = new Date(nightOf(start) + 'T21:30'); d.setDate(d.getDate() - back); return +d; };
  const night = (back, count, left) => { const from = eve(back), list = Array.from({ length: count }, (_, n) => { let r = rnd(), hr = 0; while (hr < 3 && r > SHARE[hr]) r -= SHARE[hr++]; const at = Math.round(from + (hr + rnd()) * HOUR), out = n < left ? at + 40 * HOUR : Math.round(Math.min(from + 6.5 * HOUR, at + (1 + rnd() * 3.5) * HOUR)); return { id: newId(), hanger: n + 1, phone: '', name: '', note: '', pieces: rnd() < 0.12 ? 2 : 1, paid: rnd() < 0.95, price: 3, in: at, out, status: 'collected' }; }); return { from, to: from + 7 * HOUR, total: count, returned: count - left, left, paid: list.filter(i => i.paid).length * 3, items: list }; };
  // What the cleaning found on the two evenings before, and somebody who asked for something else.
  const el = lang === 'el', found = [[el ? 'Κασκόλ, μαύρο, μάλλινο' : 'Scarf, black, wool', 1, el ? 'Μπαρ' : 'Bar'], [el ? 'Κλειδιά με κόκκινο μπρελόκ' : 'Keys with a red tag', 1, ''], [el ? 'Ομπρέλα, μπλε' : 'Umbrella, blue', 8, el ? 'Είσοδος' : 'Entrance']].map(([what, back, where], k) => ({ id: newId(), n: k + 1, what, where, kept: '', day: nightOf(eve(back)), at: eve(back) + 14 * HOUR, u: eve(back) + 14 * HOUR, out: null, end: '' })), sought = [{ id: newId(), what: el ? 'Σκουλαρίκι, ασημί' : 'Earring, silver', day: nightOf(eve(7)), at: eve(6), u: eve(6), out: null, name: (NAMES[lang] || NAMES.en)[2], phone: '', lang: '', no: [] }];
  return { ...s, finds: found, asks: sought, settings: { ...s.settings, venue: lang === 'el' ? 'Μαγαζί για εξάσκηση' : 'Practice venue', hangers: 80, country: '999', pickup: '11:00 - 15:00' }, night: { started: start }, items, past: [[1, 34, 1], [7, 71, 2], [8, 29, 0], [14, 64, 1], [15, 41, 0], [21, 52, 3], [22, 37, 1], [28, 60, 0]].map(x => night(...x)), practice: { done: [] } };
}
/** Everybody leaves at once: the tickets of `n` different guests. */
export function rush(st, n = 4, rnd = Math.random) { const l = active(st).filter(i => !i.want), keys = [...new Set(l.map(partyOf))], out = []; while (keys.length && out.length < n) out.push(...keys.splice(Math.floor(rnd() * keys.length), 1)); return l.filter(i => out.includes(partyOf(i))).map(i => i.id); }
/** Guests who walk up to the desk. `back` holds a ticket, `lost` only remembers the end of a number, or what the coat looks like and about when it came, `new` scanned the poster. */
export function guest(st, kind, lang = 'en', rnd = Math.random) {
  if (kind === 'new') return { kind, phone: fakePhone(rnd), name: pick(NAMES[lang] || NAMES.en, rnd) };
  const l = active(st).filter(i => kind !== 'lost' || i.phone); if (!l.length) return null; const it = pick(l, rnd); return kind === 'lost' ? { kind, id: it.id, digits: it.phone.slice(-4), ...(it.note && rnd() < 0.6 && { note: it.note, at: Math.round(it.in / (HOUR / 2)) * HOUR / 2 }) } : { kind, id: it.id };
}
export const tick = (st, task) => (!st.practice || st.practice.done.includes(task) || !TASKS.includes(task) ? st : { ...st, practice: { ...st.practice, done: [...st.practice.done, task] } });
/** One press of the button on the front page, on a night that nobody has saved: a ticket is ready, then its coat hangs, then it went home, then the next ticket is ready. */
export function turn({ at, st, item, hung }, now = Date.now()) {
  if (at === 'ready') return { at: 'out', st: tick(hung, 'take'), item }; if (at === 'out') return { at: 'home', st: tick(giveBack(shown(st, [item.id]).state, item.id, now).state, 'scan'), item };
  const r = checkIn(st, { hanger: nextHanger(st), paid: true }, now); return { at: 'ready', st, item: r.item, hung: r.state };
}
