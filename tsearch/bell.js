// "Is the stock market open today", "when does Wall Street close on Christmas Eve", "stock market holidays 2027": the hours of the New York Stock Exchange and Nasdaq. No DOM.
import { half, holiday } from '../0dte/calendar.js';
import { fold } from './figures.js';
import { dayIn, moment } from './zones.js';

const NY = 'America/New_York', plus = (d, n) => new Date(Date.parse(d + 'T00:00Z') + n * 864e5).toISOString().slice(0, 10), weekend = d => new Date(d + 'T00:00Z').getUTCDay() % 6 === 0;
const word = l => new RegExp(`(?<![a-zα-ω])(?:${l})(?![a-zα-ω])`, 'g');
const MARKET = word('(?:us |u\\.s\\. |american |new york )?stock (?:markets?|exchange)(?: in new york)?|nyse|nasdaq|wall ?street|(?:us|american) markets?|(?:αμερικανικ(?:ο|α|ου) |νεα(?:σ)? υορκη(?:σ)? )?χρηματιστηρι(?:ο|α|ου)(?: (?:τησ )?(?:νεασ υορκησ|αμερικησ))?|γουολ στριτ');
const HOURS = word('open(?:s|ing|ed)?|close[sd]?|closing|closures?|hours?|trading|trades?|holidays?|half[ -]days?|early|schedule|bell|ανοιχτ(?:ο|α)|ανοιγ(?:ει|ουν)|κλειν(?:ει|ουν)|κλειστ(?:ο|α)|ωρεσ|ωραριο|αργιεσ|αργια|λειτουργ(?:ει|ουν)|συνεδρια(?:σ(?:η|εισ))?');
// "Nasdaq trading" alone is a subject, not a question about hours.
const TALK = /^(?:trad(?:ing|es?)|bell|schedule)$/;
const LISTS = word('holidays?|half[ -]days?|early clos(?:e|es|ing|ings|ures?)|schedule|closures?|αργιεσ|αργια');
const SMALL = word('is|are|will|the|be|it|does|do|what|when|time|times|at|on|for|of|in|to|and|or|an?|now|right|still|which|days?|list|if|can|i|has|have|there|τι|ωρα|ποτε|ειναι|το|τα|η|ο|οι|στισ|στην?|στο|στα|την?|τησ|του|ποιεσ|ποια|για|αυτη|στιγμη|τωρα|θα|μερεσ|και|αν');
const LEAD = /^(?:(?:is|are|will|does|do|when|what|time|the|be|it|on|at|for|τι|ωρα|ποτε|ειναι|το|στισ|στην?|στο|στα|θα)\s+)+/, tidy = s => s.replace(/\s+/g, ' ').trim();
/** "Market hours" and "is the market open" without the word stock. The word before it must be a small one, so that a farmers market or a Christmas market is not the exchange. */
const PLAIN = /^(?:(?:is|are|when|what|time|does|do|the|will|us|today|todays) )*(markets?)(?= (?:hours|holidays?|open|opens|opening|closed?|closes|closing|early|be)(?![a-z]))/;
/** Other exchanges, and questions about the past or about why, are not for this card. */
const ELSE = /^(?:why|how|who|did|was|were|γιατι|πωσ|ποιοσ)(?![a-zα-ω])|(?<![a-zα-ω])(?:did|crash\w*|crypto\w*|athens|athex|london|tokyo|hong kong|shanghai|toronto|india\w*|canad\w*|german\w*|european|αθηνων|αθηνασ|λονδινου)(?![a-zα-ω])/;

/** The hours of one day in New York: { date, from, to, early } with the times as instants, or { date, why } when there is no trading. */
export function session(date) { const why = weekend(date) ? 'the weekend' : holiday(date), early = half(date); return why ? { date, why } : { date, from: moment(date, 570, NY), to: moment(date, early ? 780 : 960, NY), early }; }
/** The first day with trading that has not ended yet. */
export function coming(now) { for (let d = dayIn(NY, now), k = 0; k < 12; k++, d = plus(d, 1)) { const s = session(d); if (s.to > now) return s; } return null; }
/** The weekdays from one day to another on which the exchange is closed or closes early: [{ date, why, early }]. */
export function closures(from, to) { const l = []; for (let d = from; d <= to; d = plus(d, 1)) { const why = holiday(d), early = half(d); if (why || early) l.push({ date: d, why: why || early, early: !why }); } return l; }

/** What a question about the hours of the market asks: { kind: 'bell' } for now, with a `date` for one day, or with `from` and `to` for the days it is closed. `day` reads a day in words and gives { date }. null when it is about anything else, such as "why did the stock market close in 1929". */
export function bell(text, today, day) {
  const s = fold(text).replace(/[’']s(?![a-z])/g, '').replace(/[\s?;!.]+$/, ''), m = s.match(MARKET) || PLAIN.exec(s)?.slice(1), hours = s.match(HOURS); if (!m || !hours || ELSE.test(s)) return null;
  const q = { kind: 'bell', ...(/^(?:το )?χρηματιστηρι/.test(m[0]) && !/υορκ|αμερικ/.test(m[0]) && { athens: true }) }, clean = tidy(s.replace(m[0], ' ').replace(HOURS, ' ')), rest = tidy(clean.replace(SMALL, ' ')), y = +today.slice(0, 4);
  if (s.match(LISTS)) {
    if (!rest || rest === 'next') return { ...q, from: today, to: `${y + 1}-12-31` };
    const n = /^(?:this year|φετοσ|φετινεσ)$/.test(rest) ? y : /^(?:next year|του χρονου|χρονου)$/.test(rest) ? y + 1 : /^20\d\d$/.test(rest) ? +rest : 0; if (n) return n >= 2015 && n <= y + 10 ? { ...q, from: `${n}-01-01`, to: `${n}-12-31` } : null;
  }
  if (!rest) return hours.every(x => TALK.test(x)) && clean === '' ? null : q; if (/(?:day|friday) after thanksgiving/.test(clean)) { const d = day('black friday'); return d && { ...q, date: d.date }; }
  // The small words can belong to the name of a day, as in "fourth of july", so the question is read with them and without.
  const d = [clean.replace(LEAD, ''), rest].map(x => x && day(x)).find(Boolean); return d ? { ...q, date: d.date } : null;
}
