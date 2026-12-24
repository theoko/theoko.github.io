// Several days in words: "next week", "τον Ιανουάριο", "the next 10 days", "το Σαββατοκύριακο". Folded text in, { from, to } out. No DOM.
const DAY = 864e5, plus = (d, n) => new Date(Date.parse(d + 'T00:00Z') + n * DAY).toISOString().slice(0, 10), pad = n => String(n).padStart(2, '0');
const month = (y, m) => ({ from: `${y}-${pad(m)}-01`, to: new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10) });
// A month in any form: Ιανουάριος, τον Ιανουάριο, του Ιανουαρίου, τον Γενάρη.
export const MONTHS = ['jan(?:uary)?|ιανουαρι(?:οσ?|ου)|γεναρησ?', 'feb(?:ruary)?|φεβρουαρι(?:οσ?|ου)|φλεβαρησ?', 'mar(?:ch)?|μαρτι(?:οσ?|ου)|μαρτησ?', 'apr(?:il)?|απριλι(?:οσ?|ου)|απριλησ?', 'may|μαι(?:οσ?|ου)|μαησ?', 'june?|ιουνι(?:οσ?|ου)|ιουνησ?', 'july?|ιουλι(?:οσ?|ου)|ιουλησ?', 'aug(?:ust)?|αυγουστ(?:οσ?|ου)', 'sept?(?:ember)?|σεπτεμβρι(?:οσ?|ου)|σεπτεμβρησ?', 'oct(?:ober)?|οκτωβρι(?:οσ?|ου)|οκτωβρησ?', 'nov(?:ember)?|νοεμβρι(?:οσ?|ου)|νοεμβρησ?', 'dec(?:ember)?|δεκεμβρι(?:οσ?|ου)|δεκεμβρησ?'].map(re => new RegExp(`^(?:${re})$`));
const SMALL = /^(?:(?:for|on|in|during|over|of|the|month|στον|στη|στην|στο|στισ|για|τον|του|την|τη|τησ|το|τισ|μεσα|μηνα) )+/, NEXT = '(?:next|coming|επομεν(?:οσ|η|ο|ου|ησ|εσ)|ερχομεν(?:οσ|η|ο|ου|ησ|εσ)|αλλ(?:οσ|η|ο|ου|ησ))', THIS = '(?:this|αυτ(?:οσ|η|ο|ον|ην|ου|ησ)(?: (?:τον?|τη[νσ]?|του))?)';
const re = s => new RegExp(`^${s}$`), WEEK = 'ε?βδομαδα[σ]?|week', MOON = 'month|μηνα[σ]?', END = 'weekend|σαββατοκυριακ(?:ο|ου)';
const IS = { week: re(`(?:${THIS} )?(?:${WEEK})`), nextWeek: re(`${NEXT} (?:${WEEK})`), month: re(`(?:${THIS} )?(?:${MOON})`), nextMonth: re(`${NEXT} (?:${MOON})`), end: re(`(?:(?:${THIS}|coming|ερχομενο) )?(?:${END})`), nextEnd: re(`${NEXT} (?:${END})`), days: re(`${NEXT} (\\d{1,2}) (days?|weeks?|μερεσ|ημερεσ|ε?βδομαδεσ)`) };

/** The first and the last day that the words name, or null. A week is the seven days from `today`, "next week" the one from Monday to Sunday that comes, and a month without a year the one that is running or comes next. At most 62 days. */
export function period(words, today) {
  const s = String(words).trim().replace(SMALL, ''), [y, m] = today.split('-').map(Number), dow = (new Date(today + 'T00:00Z').getUTCDay() + 6) % 7, monday = plus(today, 7 - dow); let x;
  if (IS.week.test(s)) return { from: today, to: plus(today, 6) };
  if (IS.nextWeek.test(s)) return { from: monday, to: plus(monday, 6) };
  if (IS.month.test(s)) return month(y, m); if (IS.nextMonth.test(s)) return m === 12 ? month(y + 1, 1) : month(y, m + 1);
  // On a Sunday the weekend is what is left of it. “Next weekend” is the one after this one, and “the coming one” is this one.
  if (IS.end.test(s)) return { from: dow === 6 ? today : plus(today, 5 - dow), to: plus(today, 6 - dow) }; if (IS.nextEnd.test(s)) return { from: plus(monday, 5), to: plus(monday, 6) };
  if ((x = IS.days.exec(s))) { const n = +x[1] * (/^(?:week|ε?βδομ)/.test(x[2]) ? 7 : 1); return n > 0 && n <= 62 ? { from: today, to: plus(today, n - 1) } : null; }
  if (!(x = /^(\S+?),?(?: (?:of |του )?(\d{4}))?$/.exec(s))) return null; const k = MONTHS.findIndex(r => r.test(x[1])) + 1, year = x[2] ? +x[2] : k < m ? y + 1 : y; return k && year > 1899 && year < 2200 ? month(year, k) : null;
}
