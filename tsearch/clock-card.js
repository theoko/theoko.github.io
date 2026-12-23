// The cards for two clocks: how many hours lie between two places, and what an hour here is over there. zones.js counts, the page finds the places.
import { h, fill } from '../assets/lib/dom.js';
import { ahead, clock, cuts, dayIn, hours, moment, otherwise, timesOf } from './zones.js';

const said = (day, o = { weekday: 'long', month: 'long', day: 'numeric' }) => new Date(day + 'T12:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', ...o }), DATE = { month: 'long', day: 'numeric', year: 'numeric' };
const cap = s => s[0].toUpperCase() + s.slice(1), list = l => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`), span = o => (!o.to ? `${said(o.from, DATE)} on` : `${said(o.from, o.from.slice(0, 4) === o.to.slice(0, 4) ? { month: 'long', day: 'numeric' } : DATE)} to ${said(o.to, DATE)}`);
const mine = () => ({ name: 'your place', timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, here: true });
const at = (zone, now) => clock((((Math.floor(now / 6e4) + ahead(zone, now)) % 1440) + 1440) % 1440);
/** What a reader has to know about how a place was read. */
const how = p => [p.said && `${p.said.toUpperCase()} is read as the clock of ${p.name}, in summer and in winter.`, p.many && new Set(p.many.map(c => ahead(c.timezone, Date.now()))).size > 1 && `More than one time: this is the one of ${p.many[0].name}.`].filter(Boolean);
/** The lines for a country with several times, the earliest clock first. */
export const manyTimes = (cities, now = Date.now()) => timesOf(cities, now).map(x => h('div', { class: 'in-say' }, h('b', {}, at(x.timezone, now)), ` ${x.names.join(', ')}`));

/** The cards by the kind of the question. `find` looks a place up, `parts` are the pieces that the other cards are made of. */
export function clockCards({ find, gone, called, say, big, note, source }) {
  const the = s => (/^(?:United |Netherlands|Philippines|Bahamas|Maldives|Dominican R|Czech R)/.test(s) ? 'the ' + s : s), name = p => (p.here ? 'your place' : the(called(p))), short = p => the(p.name);
  /** Looks both places up and draws, or takes the card away when one of them is no place. */
  const both = (q, box, draw) => {
    const body = h('div'); box.hidden = true; const get = (place, loose) => (place ? find({ place, loose }) : Promise.resolve(mine()));
    (async () => {
      let [a, b] = await Promise.all([get(q.a, q.kind === 'shift'), get(q.b, q.kind === 'shift')]); if (!a && !q.b && q.kind === 'apart') for (const [x, y] of cuts(q.a)) { [a, b] = await Promise.all([get(x, true), get(y, true)]); if (a && b) break; }
      if (!a || !b) return gone(box); fill(body, draw(a, b)); box.hidden = false; box.classList.add('sure');
    })().catch(() => { box.hidden = false; fill(body, say('The place service did not answer. Search again in a moment.')); }); return body;
  };
  return {
    apart: (q, box) => ['TIME DIFFERENCE', both(q, box, (a, b) => {
      const now = Date.now(), gap = ahead(a.timezone, now) - ahead(b.timezone, now), other = otherwise(a.timezone, b.timezone, now), first = gap < 0 ? b : a, [x, y] = [dayIn(a.timezone, now), dayIn(b.timezone, now)], on = x === y ? ['', ''] : [x, y].map(d => ` on ${said(d, { weekday: 'long' })}`);
      return [say(cap(name(a)), ' and ', name(b), ':'), big(hours(gap)), gap !== 0 && say(first.here ? 'You are ahead.' : `${cap(short(first))} ${first.name === 'United States' ? 'are' : 'is'} ahead.`), say(`It is ${at(a.timezone, now)}${on[0]} ${a.here ? 'where you are' : `in ${short(a)}`} and ${at(b.timezone, now)}${on[1]} ${b.here ? 'where you are' : `in ${short(b)}`}.`),
        other.length > 0 && note('This changes with the clocks: ', list(other.slice(0, 3).map(o => `${hours(o.min).toLowerCase()} from ${span(o)}`)), '.'), note([...how(a), ...how(b)].map(t => t + ' '), source)];
    })],
    shift: (q, box) => ['TIME', both(q, box, (a, b) => {
      const day = dayIn(a.timezone, Date.now()), t = moment(day, q.min, a.timezone), there = dayIn(b.timezone, t), days = Math.round((Date.parse(there) - Date.parse(day)) / 864e5);
      return [say(`${clock(q.min)} ${a.name === 'UTC' ? 'UTC' : `in ${name(a)}`} is`), big(at(b.timezone, t)), say(`${b.here ? 'where you are' : `in ${name(b)}`}, ${days ? `the ${days > 0 ? 'next' : 'previous'} day` : 'on the same day'}.`), note(`Counted for ${said(day)}. `, [...how(a), ...how(b)].map(x => x + ' '), source)];
    })],
  };
}
