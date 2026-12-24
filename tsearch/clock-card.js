// The cards for two clocks: how many hours lie between two places, and what an hour here is over there. zones.js counts, the page finds the places.
import { h, fill } from '../assets/lib/dom.js'; import { tongue } from './tongue.js';
import { ahead, clock, cuts, dayIn, hours, moment, otherwise, timesOf } from './zones.js';

const DATE = { month: 'long', day: 'numeric', year: 'numeric' };
const cap = s => s[0].toUpperCase() + s.slice(1), span = (o, { t, utc }) => (!o.to ? t(`${utc(o.from, DATE)} on`, `${utc(o.from, DATE)} και μετά`) : `${utc(o.from, o.from.slice(0, 4) === o.to.slice(0, 4) ? { month: 'long', day: 'numeric' } : DATE)} ${t('to', 'έως')} ${utc(o.to, DATE)}`);
const mine = () => ({ name: 'your place', timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, here: true });
const hour = (min, el) => (el ? clock(min).replace('AM', 'π.μ.').replace('PM', 'μ.μ.') : clock(min)), at = (zone, now, el) => hour((((Math.floor(now / 6e4) + ahead(zone, now)) % 1440) + 1440) % 1440, el);
/** 450 -> "7 ώρες και 30 λεπτά" */
const lasts = (min, { el, count }) => (el ? [Math.abs(min) >= 60 && count(Math.floor(Math.abs(min) / 60), 'hour'), Math.abs(min) % 60 && count(Math.abs(min) % 60, 'minute')].filter(Boolean).join(' και ') || 'Καμία διαφορά' : hours(min));
/** What a reader has to know about how a place was read. */
const how = (p, t) => [p.said && t(`${p.said.toUpperCase()} is read as the clock of ${p.name}, in summer and in winter.`, `Το ${p.said.toUpperCase()} διαβάστηκε ως το ρολόι της πόλης ${p.name}, καλοκαίρι και χειμώνα.`), p.many && new Set(p.many.map(c => ahead(c.timezone, Date.now()))).size > 1 && t(`More than one time: this is the one of ${p.many[0].name}.`, `Έχει περισσότερες από μία ώρες: αυτή είναι της πόλης ${p.many[0].name}.`)].filter(Boolean);
/** The lines for a country with several times, the earliest clock first. */
export const manyTimes = (cities, now = Date.now(), el = false) => timesOf(cities, now).map(x => h('div', { class: 'in-say' }, h('b', {}, at(x.timezone, now, el)), ` ${x.names.join(', ')}`));

/** The cards by the kind of the question. `find` looks a place up, `parts` are the pieces that the other cards are made of. */
export function clockCards({ find, gone, called, say, big, note, source }) {
  const the = s => (/^(?:United |Netherlands|Philippines|Bahamas|Maldives|Dominican R|Czech R)/.test(s) ? 'the ' + s : s), name = p => (p.here ? 'your place' : the(called(p))), short = p => the(p.name);
  /** Looks both places up and draws, or takes the card away when one of them is no place. */
  const both = (q, box, draw) => {
    const body = h('div'); box.hidden = true; const get = (place, loose) => (place ? find({ place, loose }) : Promise.resolve(mine()));
    (async () => {
      let [a, b] = await Promise.all([get(q.a, q.kind === 'shift'), get(q.b, q.kind === 'shift')]); if (!a && !q.b && q.kind === 'apart') for (const [x, y] of cuts(q.a)) { [a, b] = await Promise.all([get(x, true), get(y, true)]); if (a && b) break; }
      if (!a || !b) return gone(box); fill(body, draw(a, b)); box.hidden = false; box.classList.add('sure');
    })().catch(() => { box.hidden = false; fill(body, say(tongue(q.el).t('The place service did not answer. Search again in a moment.', 'Η υπηρεσία των τόπων δεν απάντησε. Δοκίμασε ξανά σε λίγο.'))); }); return body;
  };
  return {
    apart: (q, box) => [q.el ? 'ΔΙΑΦΟΡΑ ΩΡΑΣ' : 'TIME DIFFERENCE', both(q, box, (a, b) => { const T = tongue(q.el), { el, t, utc } = T;
      const now = Date.now(), gap = ahead(a.timezone, now) - ahead(b.timezone, now), other = otherwise(a.timezone, b.timezone, now), first = gap < 0 ? b : a, [x, y] = [dayIn(a.timezone, now), dayIn(b.timezone, now)], on = x === y ? ['', ''] : [x, y].map(d => t(` on ${utc(d, { weekday: 'long' })}`, `, ${utc(d, { weekday: 'long' })},`)), place = (p, x) => (p.here ? t('where you are', 'σε εσένα') : t(`in ${short(p)}`, `στον τόπο ${p.name}`));
      if (el) return [say(a.here ? 'Εσύ' : called(a), ' · ', b.here ? 'εσύ' : called(b)), big(lasts(gap, T)), gap !== 0 && say(first.here ? 'Εσύ είσαι μπροστά.' : `Μπροστά: ${first.name}.`), say(h('b', {}, at(a.timezone, now, el)), ` ${place(a)}${on[0].replace(/,$/, '')}`), say(h('b', {}, at(b.timezone, now, el)), ` ${place(b)}${on[1].replace(/,$/, '')}`),
        other.length > 0 && note('Αλλάζει με τα ρολόγια: ', T.or(other.slice(0, 3).map(o => `${lasts(o.min, T)} από ${span(o, T)}`)), '.'), note([...how(a, t), ...how(b, t)].map(x => x + ' '), source(t))];
      return [say(cap(name(a)), ' and ', name(b), ':'), big(hours(gap)), gap !== 0 && say(first.here ? 'You are ahead.' : `${cap(short(first))} ${first.name === 'United States' ? 'are' : 'is'} ahead.`), say(`It is ${at(a.timezone, now)}${on[0]} ${a.here ? 'where you are' : `in ${short(a)}`} and ${at(b.timezone, now)}${on[1]} ${b.here ? 'where you are' : `in ${short(b)}`}.`),
        other.length > 0 && note('This changes with the clocks: ', T.or(other.slice(0, 3).map(o => `${hours(o.min).toLowerCase()} from ${span(o, T)}`)), '.'), note([...how(a, t), ...how(b, t)].map(x => x + ' '), source(t))];
    })],
    shift: (q, box) => [q.el ? 'ΩΡΑ' : 'TIME', both(q, box, (a, b) => { const { el, t: say2, bare } = tongue(q.el);
      const day = dayIn(a.timezone, Date.now()), t = moment(day, q.min, a.timezone), there = dayIn(b.timezone, t), days = Math.round((Date.parse(there) - Date.parse(day)) / 864e5);
      if (el) return [say(`${hour(q.min, el)}, ${a.here ? 'σε εσένα' : a.name === 'UTC' ? 'UTC' : called(a)}, είναι`), big(at(b.timezone, t, el)), say(`${b.here ? 'σε εσένα' : called(b)}, ${days ? `την ${days > 0 ? 'επόμενη' : 'προηγούμενη'} ημέρα` : 'την ίδια ημέρα'}.`), note(`Μετρημένο για: ${bare(day)}. `, [...how(a, say2), ...how(b, say2)].map(x => x + ' '), source(say2))];
      return [say(`${clock(q.min)} ${a.name === 'UTC' ? 'UTC' : `in ${name(a)}`} is`), big(at(b.timezone, t)), say(`${b.here ? 'where you are' : `in ${name(b)}`}, ${days ? `the ${days > 0 ? 'next' : 'previous'} day` : 'on the same day'}.`), note(`Counted for ${bare(day)}. `, [...how(a, say2), ...how(b, say2)].map(x => x + ' '), source(say2))];
    })],
  };
}
