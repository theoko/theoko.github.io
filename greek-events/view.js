// What the page says by itself: the sentence with the city in it, the next celebration, the days of the list and what a search finds. No DOM here, so tests can import it.
import { unsure } from './terms.js';

const LEAD = {
  en: { events: 'What’s on', feasts: 'Feast days', food: 'Greek food', places: 'Greek places', calendar: 'Your calendar' },
  el: { events: 'Τι γίνεται', feasts: 'Γιορτές', food: 'Ελληνικό φαγητό', places: 'Ελληνικοί χώροι', calendar: 'Το ημερολόγιό σας' },
};
/** The article of each city in Greek: «στη Βοστώνη», «στην Ατλάντα», «στο Σικάγο». A place that is not here gets words that need none. */
export const THE = { 'new-york': 'τη', boston: 'τη', worcester: 'το', chicago: 'το', philadelphia: 'τη', 'baltimore-washington': 'τη', 'tampa-tarpon-springs': 'την', atlanta: 'την', detroit: 'το', houston: 'το', 'los-angeles': 'το', 'san-francisco': 'το', toronto: 'το', montreal: 'το', london: 'το', melbourne: 'τη', sydney: 'το',
  cleveland: 'το', pittsburgh: 'το', 'hartford-new-haven': 'το', charlotte: 'τη', miami: 'το', 'st-louis': 'το', dallas: 'το', denver: 'το', 'salt-lake-city': 'το', phoenix: 'το', 'san-diego': 'το', seattle: 'το' };
const TWO = { 'baltimore-washington': 'Βαλτιμόρη και την Ουάσιγκτον', 'tampa-tarpon-springs': 'Τάμπα και το Τάρπον Σπρινγκς', 'hartford-new-haven': 'Χάρτφορντ και το Νιου Χέιβεν', miami: 'Μαϊάμι και το Φορτ Λόντερντεϊλ', dallas: 'Ντάλας και το Φορτ Γουόρθ' };
/** The title of a page around the name of the city, which is also the control that changes it: { lead: 'What’s on in', name: 'New York' }. */
export function titleOf(page, c, lang) {
  const mine = page === 'calendar'; if (lang !== 'el') return { lead: `${LEAD.en[page]} ${mine ? 'for' : c.custom ? 'near' : 'in'}`, name: c.every ? 'all cities' : c.en || c.name };
  const the = c.every ? '' : THE[c.id] || 'την περιοχή'; return { lead: `${LEAD.el[page]} ${mine ? `για ${the}`.trim() : `σ${the || 'ε'}`}`, name: c.every ? 'όλες τις πόλεις' : TWO[c.id] || c.el || c.name };
}

/**
 * What stands large under the title, and the few lines beside it. `own` are the big events of the city, soonest first, `near` those of the cities around, `feast` the next feast day.
 * A city without a festival, dance or show of its own shows the feast. The feast is never left out, and the cities around get the more room the less is on here. What began on an earlier day is "on" and stands under today,
 * and an exhibition that has been open for days comes after what is still to begin. `begun` tells whether an event has begun: in a city to the west it can still be the evening before.
 * A great feast of today or tomorrow has the poster when it comes before the first of the events.
 * An event that its organizer has not settled yet stands large only where there is no other.
 */
const GREAT = new Set(['christmas', 'basil', 'theophany', 'annunciation', 'friday', 'pascha', 'dormition', 'ohi']);
export function front({ own, near, feast, today = '', begun = () => true }, rows = 6) {
  const at = event => { const day = event.start.slice(0, 10), on = day < today && begun(event); return { day: on ? today : day, on, event }; }, open = e => e.type === 'stage' && at(e).on, line = [...own].sort((a, b) => open(a) - open(b)), big = line.find(e => !unsure(e.title)) || line[0], rest = line.filter(e => e !== big), far = near.slice(0, Math.max(2, rows - 1 - rest.length)).map(x => ({ ...x, ...at(x.event) })), holy = { day: feast.date, feast }, first = !big || (GREAT.has(feast.id) && [0, 1].includes(daysTo(today, feast.date)) && feast.date < at(big).day);
  if (big && first) return { poster: holy, coming: line.slice(0, rows - far.length).map(at), far };
  return { poster: big ? at(big) : holy, coming: big ? [holy, ...rest.slice(0, rows - 1 - far.length).map(at)].sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0)) : [], far };
}
export const daysTo = (from, day) => Math.round((Date.parse(day.slice(0, 10)) - Date.parse(from.slice(0, 10))) / 864e5);
/** How much of the sun stands over the horizon, from 0 to 1: all of it today, and only a cap from two months on. */
export const risen = days => +Math.max(0.3, 1 - (0.7 * Math.max(0, days)) / 60).toFixed(3);

/** What a Greek may type for an event whose title is in English. */
const SAID = { march: 'παρέλαση παρελάσεις 25η Μαρτίου εθνική επέτειος', cross: 'Θεοφάνεια Φώτα κατάδυση αγιασμός', festival: 'φεστιβάλ πανηγύρια', dance: 'γλέντια χορός χοροί χοροεσπερίδα', music: 'μουσική συναυλία συναυλίες', stage: 'θέατρο παράσταση παραστάσεις σινεμά ταινία ταινίες έκθεση εκθέσεις' };
const RITES = [[/liturg/i, 'Θεία Λειτουργία'], [/paraklesis|supplication/i, 'παράκληση παρακλήσεις'], [/new year/i, 'Πρωτοχρονιάς Πρωτοχρονιάτικο'], [/\beve\b/i, 'παραμονή'], [/blessings? of (?:the )?(?:holy )?water/i, 'Μεγάλος Αγιασμός'], [/carol|kalanda/i, 'κάλαντα']];
/** What the search looks through besides the words on the page: the title without apostrophes and with “and” for &, and for a search in Greek the words above. `type` is the type of a big event, such as dance. The search itself is in find.js. */
export const alsoSaid = (title, type, typed) => [title.replace(/['’‘`´]/g, '').replace(/&/g, ' and '), ...(/\p{Script=Greek}/u.test(typed) ? [SAID[type], ...RITES.filter(([re]) => re.test(title)).map(r => r[1])] : [])].filter(Boolean).join(' ');

/** The list by month and day: [{ month, n, days: [{ day, events }] }]. What began earlier and is still on stands under today. */
export function byDay(list, today) {
  const months = new Map(); for (const e of list) { const s = e.start.slice(0, 10), day = s < today ? today : s, m = day.slice(0, 7); if (!months.has(m)) months.set(m, new Map()); const d = months.get(m); if (!d.has(day)) d.set(day, []); d.get(day).push(e); }
  return [...months].map(([month, d]) => ({ month, n: [...d.values()].flat().length, days: [...d].map(([day, events]) => ({ day, events })) }));
}
