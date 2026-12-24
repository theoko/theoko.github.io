// Two questions about days that an assistant gets wrong when it works from memory: who has a name day, and when the stock market in New York is open. No DOM and no network, the rules are the ones of the page.
import { closures, coming, session } from './bell.js';
import { fold } from './figures.js';
import { nameDays, namesOn } from './namedays.js';
import { AskError, day, text, tool, whole } from '../assets/lib/tools.js';

export const DAY_TOOLS = [
  tool('greek_name_days', 'Greek name days and feasts', 'Who has a name day in Greece on a day, and the Orthodox feasts of that day by the new calendar. With a name: the next days on which it celebrates. Dates that move with Easter are worked out for the year.', { from: day('First day as YYYY-MM-DD. Leave it out for today in Athens'), days: whole('How many days', 1, 62, 1), name: text('A first name, such as Γιώργος or Maria, to get its next name days instead') }),
  tool('market_hours', 'Hours of the US stock market', 'Whether the New York Stock Exchange and Nasdaq are open now, when they open or close next, and the holidays and half days ahead. Regular hours only, by the rules that the exchange publishes. A closing for an unforeseen reason is not known here.', { date: day('A day as YYYY-MM-DD, to get its hours instead'), days: whole('How many days ahead to list holidays for', 1, 800, 120) }),
];

const plus = (d, n) => new Date(Date.parse(d + 'T00:00Z') + n * 864e5).toISOString().slice(0, 10), NY = 'America/New_York';
const named = d => new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' }).format(new Date(d + 'T00:00Z')), at = (t, tz) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(t), day2 = d => `${named(d)} ${d}`;
const both = x => [x.names.en, x.names.el].filter(Boolean).join(' / '), line = x => `- ${x.date}: ${[x.title?.en, both(x) && `names: ${both(x)}`].filter(Boolean).join('. ')}`;

/** What the two tools do. `clock` gives the time now, and `todayIn(zone, now)` the day in a zone. */
export function dayTools(clock, todayIn) {
  const hours = s => (s.why ? `closed, ${s.why}` : `09:30 to ${at(s.to, NY)} in New York${s.early ? ', a half day' : ''}, which is ${at(s.from, 'Europe/Athens')} to ${at(s.to, 'Europe/Athens')} in Athens and ${at(s.from, 'UTC')} to ${at(s.to, 'UTC')} UTC`);
  return {
    async greek_name_days({ from, days, name }) {
      const today = from || todayIn('Europe/Athens', clock()), foot = 'The best known days only: smaller places keep others, and parishes on the old calendar are 13 days later.';
      if (name) { const l = nameDays(fold(name).trim(), '', today); if (!l.length) throw new AskError(`No name day is known here for "${name}". Try the full Greek form, such as Γεώργιος for Γιώργος. Some names have none and celebrate on All Saints' Day.`); return [`Name days of ${name} in the year from ${today}:`, ...l.map(x => `- ${day2(x.date)}${x.title ? `: ${x.title.en}` : ''}`), foot].join('\n'); }
      const to = plus(today, days - 1), l = namesOn(today, to, true); if (l.length) return [`Greek name days and feasts, ${today}${days > 1 ? ` to ${to}` : ''}:`, ...l.map(line), foot].join('\n');
      const next = namesOn(plus(to, 1), plus(to, 40))[0]; return [`Nobody has a well known name day ${days > 1 ? `from ${today} to ${to}` : `on ${day2(today)}`}.`, next && `The next one is on ${day2(next.date)}: ${both(next)}.`, foot].filter(Boolean).join('\n');
    },
    async market_hours({ date, days }) {
      if (date) return `${day2(date)}: ${hours(session(date))}.`;
      const now = clock(), s = coming(now), open = s.from <= now, here = todayIn(NY, now), l = closures(here, plus(here, days));
      return [`The New York Stock Exchange and Nasdaq are ${open ? 'open' : 'closed'} now, ${day2(here)} ${at(now, NY)} in New York.`, `${open ? 'Today' : s.date === here ? 'They open today' : 'The next session is'}${open || s.date === here ? '' : ` on ${day2(s.date)}`}: ${hours(s)}.`, l.length ? `Holidays and half days in the next ${days} days:` : `No holiday in the next ${days} days.`, ...l.map(x => `- ${day2(x.date)}: ${x.early ? `closes at 13:00, ${x.why}` : x.why}`)].join('\n');
    },
  };
}
