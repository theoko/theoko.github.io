// The great feasts are often missing in a parish's calendar and stand on its front page instead: "Thursday, December 24: Christmas Eve Service, 7:30 pm". No DOM.
import { kindOf } from './extract.js';
const day = e => e.start.slice(0, 10), OFF = /(?<!\p{L})(?:no (?:divine |evening |morning |weekday |church )?(?:liturgy|services?|orthros|vespers|matins)|cancel\S*|postponed)(?!\p{L})/iu;
const FEAST = /christmas|nativity|theophany|epiphany|easter|pascha|holy (?:week|friday|saturday|thursday)|χριστούγενν|θεοφάνε|πάσχα|ανάσταση/i;
/**
 * The services from the text of a church's pages (`written`) for the days on which its calendar has none with an hour. A day of the calendar that names a service with its hour stays as it is, and so does one that says there is no service.
 * What two pages say about one hour of a day is taken once.
 */
export function gaps(events, written) {
  const had = new Set(events.filter(e => (!e.allDay && (e.kind === 'service' || kindOf(e.title) === 'service' || FEAST.test(e.title))) || OFF.test(e.title)).map(day)), seen = new Set();
  return written.filter(e => { if (e.allDay || had.has(day(e)) || seen.has(e.start)) return false; seen.add(e.start); return true; });
}
