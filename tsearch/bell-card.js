// The card with the hours of the New York Stock Exchange. bell.js reads the question and counts.
import { h, fill } from '../assets/lib/dom.js';
import { closures, coming, session } from './bell.js';
import { dayIn } from './zones.js';

const NY = 'America/New_York', day = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const at = (t, zone) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', ...(zone && { timeZone: zone }) }), here = t => new Date(t).toLocaleDateString('sv');
/** The same moment on the visitor's own clock, or nothing for a clock that shows New York's time. The day is named when it is another one there. */
const mine = (t, date) => (at(t) === at(t, NY) && here(t) === date ? '' : at(t) + (here(t) === date ? '' : ` on ${day(here(t)).split(',')[0]}`));
/** What the exchange does now: a heading and a line below it. */
export function state(now) {
  const s = coming(now), open = s.from <= now, date = dayIn(NY, now), today = session(date), t = open ? s.to : s.from, yours = mine(t, open || s.date === date ? s.date : ''), left = Math.ceil((t - now) / 6e4);
  const until = left < 60 ? `in ${left} minute${left === 1 ? '' : 's'}` : left < 600 ? `in ${Math.floor(left / 60)} h ${left % 60} min` : '', when = open || s.date === date ? '' : `${day(s.date).replace(/, \d{4}$/, '')}, at `;
  return { open, big: open ? 'Open now' : 'Closed now', text: `${open ? 'It closes at ' : 'It opens '}${when || (open ? '' : 'today at ')}${at(t, NY)} in New York${yours ? `, ${yours} on your clock` : ''}${until ? `, ${until}` : ''}.`, why: !open && today.why && today.why !== 'the weekend' ? `Closed today for ${today.why}.` : open && s.early ? `It closes early: ${s.early}.` : '' };
}

export function bellCard({ say, big, note, link }) {
  const from = q => note('The regular hours of the New York Stock Exchange and Nasdaq, worked out from the rules of the exchange. An extra closing, such as a day of mourning, is announced a week or two ahead: ', link('https://www.nyse.com/trade/hours-calendars', 'the calendar of the exchange'), '.', q.athens && [' The Athens exchange has ', link('https://athens.euronext.com/en/trade/trading-model/calendar', 'a calendar of its own'), '.']);
  return {
    bell: (q, box, go, live) => {
      const label = 'STOCK MARKET, NEW YORK';
      if (q.from) return [label, closures(q.from, q.to).map(x => say(h('b', {}, day(x.date)), `: ${x.early ? 'closes at 1:00 PM, ' : 'closed, '}${x.why}`)), from(q)];
      const now = h('div'), draw = () => { const s = state(Date.now()); fill(now, q.date ? say(`Now: ${s.big.replace(' now', '').toLowerCase()}. ${s.text}`) : [big(s.big), say(s.text), s.why && say(s.why)]); if (live()) setTimeout(draw, 6e4 - Date.now() % 6e4 + 50); }; draw(); if (!q.date) return [label, now, from(q)];
      const s = session(q.date), a = s.from && mine(s.from, s.date), b = s.from && mine(s.to, s.date);
      return [label, say(day(q.date), ':'), big(s.why ? 'Closed' : `${at(s.from, NY)} to ${at(s.to, NY)}`), s.why ? say(`For ${s.why}.`) : [a && say(`${a} to ${b} on your clock.`), s.early && say(`It closes early: ${s.early}.`)], q.date === dayIn(NY, Date.now()) && now, from(q)];
    },
  };
}
