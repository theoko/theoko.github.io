// Hours as people write them: "7 pm", "6.15pm", "19:00", "6-8pm", "10:30 to 1 pm", "7:30 μ.μ.", "11 am till noon". No DOM.
const HOUR = '(\\d{1,2})(?:[:.]([0-5]\\d))?', FREE = '(?<![\\d:]|\\d\\.)', TO = '\\s*(?:[-–—]|to|until|till|(?:έ|ε)ως|μ(?:έ|ε)χρι)\\s*';
const TWO = new RegExp(`${FREE}${HOUR}\\s*(?:([ap])\\.?\\s?m\\b\\.?)?${TO}${HOUR}\\s*([ap])\\.?\\s?m\\b`, 'i'), ONE = new RegExp(`${FREE}${HOUR}\\s*([ap])\\.?\\s?m\\b`, 'i'), DAY = '([01]?\\d|2[0-3]):([0-5]\\d)(?![\\d:])', FULL = new RegExp(`${FREE}${DAY}(?:${TO}${DAY})?`, 'i');
const plain = text => String(text).replace(/(?<!\p{L})(?:12(?:[:.]00)?\s*)?(?:noon|midday)(?!\p{L})/giu, '12:00 pm').replace(/((?:[-–—]|\bto|\buntil|\btill)\s*)(?:12(?:[:.]00)?\s*)?midnight\b/gi, '$112:00 am').replace(/([πμ])\.?\s?μ(?!\p{L})\.?/giu, (m, a) => (/π/i.test(a) ? 'am' : 'pm'));
const minutes = (h, m, half) => (half ? (h % 12) + (/p/i.test(half) ? 12 : 0) : +h) * 60 + +(m || 0), fits = h => +h > 0 && +h < 13;
/**
 * The first hour of a text and the one where it ends: { start, end } in minutes after midnight, or null. `end` is null where the text does not say it.
 * In "6-8pm" both hours are in the evening, in "10-1pm" the first one is in the morning. What ends after midnight has an end above 1440.
 */
export function spanOf(text) {
  const t = plain(text), two = t.match(TWO), one = t.match(ONE), after = (start, end) => (end > start ? end : start >= 1080 && end <= 240 ? end + 1440 : null);
  if (two && fits(two[1]) && fits(two[4]) && (!one || two.index <= one.index)) { const start = minutes(two[1], two[2], two[3] || (+two[1] % 12 > +two[4] % 12 ? (/p/i.test(two[6]) ? 'a' : 'p') : two[6])); return { start, end: after(start, minutes(two[4], two[5], two[6])) }; }
  if (one) return fits(one[1]) ? { start: minutes(one[1], one[2], one[3]), end: null } : null;
  const full = t.match(FULL); if (!full) return null; const start = minutes(full[1], full[2]); return { start, end: full[3] ? after(start, minutes(full[3], full[4])) : null };
}
/** The first hour alone. */
export const clock = text => spanOf(text)?.start ?? null;
/** "Friday 5 & Saturday 6 March" names days and nothing to go to. */
export const onlyDays = title => !/\p{L}|\p{N}/u.test(title.replace(/(?<!\p{L})(?:(?:mon|tues|wednes|thurs|fri|satur|sun)days?|(?:mon|tues?|wed|thur?s?|fri|sat|sun)|jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|and|to|from|until|till|\d{1,2}(?:st|nd|rd|th)?|20\d\d)(?!\p{L})/giu, ' '));
