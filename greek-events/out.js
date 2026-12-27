// Where a visitor takes an event: into a calendar, onto a map. No DOM here.
import { GUESS } from './extract.js';

/** The page of Google Calendar with the event filled in. The clock is that of the city `tz`. Without an end it gets two hours, and `guess` says so in its text. */
export function gcal(e, tz, guess = '') {
  const s = x => x.replace(/[-:]/g, '').slice(0, 15), at = x => (e.allDay ? x.slice(0, 10).replace(/-/g, '') : s(x.length === 16 ? x + ':00' : x)), plus = x => (e.allDay ? new Date(Date.parse(x.slice(0, 10) + 'T12:00Z') + 864e5).toISOString() : new Date(Date.parse(x + 'Z') + GUESS).toISOString().slice(0, 16)), open = !(e.end > e.start), u = new URL('https://calendar.google.com/calendar/render');
  u.search = new URLSearchParams({ action: 'TEMPLATE', text: e.title, dates: `${at(e.start)}/${at(open ? plus(e.start) : e.end)}`, ctz: tz, location: e.place || '', details: [e.source, open && !e.allDay && guess, e.url].filter(Boolean).join('\n') }); return u.href;
}
export const onMap = place => 'https://www.openstreetmap.org/search?' + new URLSearchParams({ query: place });
