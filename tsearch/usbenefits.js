// "Social Security payment January 2027", "when is SSI paid in February", "social security payment schedule 2027": the days on which the United States pays its benefits.
// The rule is on the pages of Social Security, read on 26 December 2026, and its days for 2027 were checked against the list of Kiplinger. No DOM and no network.
import { fold } from './figures.js';
import { at, nth, plus } from './days.js';
import { holidays, weekend } from './lands.js';

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'], CUT = MONTHS.map(m => m.slice(0, 3));
const RULE = ['Social Security, how it pays', 'https://www.ssa.gov/kc/rp_paybenefits.htm'], LIST = ['its calendar for 2027', 'https://www.ssa.gov/pubs/EN-05-10031-2027.pdf'], KIP = ['Kiplinger, the days of 2027', 'https://www.kiplinger.com/retirement/social-security/social-security-payment-schedule-2027'];
const shut = d => weekend(d) || holidays('US', +d.slice(0, 4)).some(h => h.date === d && h.how !== 'custom'), back = d => { while (shut(d)) d = plus(d, -1); return d; };
/** The days of a month: { ssi, old, w: [born on the 1st to 10th, 11th to 20th, later] }. A payment that would fall on a weekend or a holiday comes before it. */
export const paydays = (y, m) => ({ ssi: back(at(y, m, 1)), old: back(at(y, m, 3)), w: [2, 3, 4].map(n => back(nth(y, m, 3, n))) });

const TOPIC = /(?<![a-z])(?:social security|ssi|ssdi|ssa|supplemental security income|disability)(?![a-z])/, PAY = /(?<![a-z])(?:payments?|paid|pays?|checks?|deposits?|deposited|benefits?|schedule|calendar|dates?|come|comes|arrive)(?![a-z])/;
const FILL = new Set('what whats when is are the a my will do does i we you get for in of on this next month year day days to be out come comes coming arrive arrives go goes direct deposit deposits deposited payment payments paid pay pays check checks benefit benefits schedule schedules calendar date dates social security ssi ssdi ssa supplemental income disability retirement us usa federal and people born early two list full'.split(' '));

/** The answer in the shape of basics.js, or null. */
export function usbenefits(query, today) {
  let s = fold(String(query)).replace(/[’'`]/g, '').replace(/[?!.,;:]+/g, ' ').replace(/\s+/g, ' ').trim(); if (s.length > 90 || !TOPIC.test(s)) return null;
  let y = 0, m = 0; s = s.replace(/(?<!\d)(20\d\d)(?!\d)/, (_, x) => { y = +x; return ' '; }); const w = s.split(' ').filter(Boolean), left = []; for (const x of w) { const k = MONTHS.indexOf(x) + 1 || (x !== 'may' && CUT.indexOf(x.replace(/^sept$/, 'sep')) + 1); if (k && !m) m = k; else if (!FILL.has(x)) left.push(x); }
  const when = /(?<![a-z])(?:when|schedule|calendar|dates?|day|days)(?![a-z])/.test(s); if (left.length || !(PAY.test(s) || (m && y)) || !(m || when)) return null;
  const ty = +today.slice(0, 4), tm = +today.slice(5, 7), said = (d, more) => new Date(d + 'T00:00Z').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', ...(more && { year: 'numeric' }), timeZone: 'UTC' }), ssi = /(?<![a-z])(?:ssi|supplemental)(?![a-z])/.test(s);
  if (/next month/.test(s) && !m) { m = tm % 12 + 1; y = y || ty + (tm === 12); } if (/this month/.test(s) && !m) m = tm;
  if (y && Math.abs(y - ty) > 2) return null; const out = (ask, answer, lines, more = {}) => ({ el: false, label: 'US BENEFITS', ask, answer, lines: lines.filter(Boolean), source: RULE, also: y === 2027 || (!y && ty === 2027) ? [LIST, KIP] : [], ...more });
  const name = k => MONTHS[k - 1][0].toUpperCase() + MONTHS[k - 1].slice(1), born = ['Born on the 1st to the 10th', 'Born on the 11th to the 20th', 'Born on the 21st to the 31st'], always = 'A day that is a weekend or a federal holiday moves the payment to the working day before.';
  // A whole year, or the next payment when neither a month nor a year is named.
  if (!m && y) { const short = d => `${name(+d.slice(5, 7)).slice(0, 3)} ${+d.slice(8)}`, all = MONTHS.map((_, i) => paydays(y, i + 1));
    return ssi ? out(`SSI payments of ${y}`, 'On the 1st of each month, or before it', [all.map(p => short(p.ssi)).join(', ') + '.', all[0].ssi < `${y}-01-01` && `The one of January comes on ${said(all[0].ssi, 1)}.`, always], { small: true }) : out(`Social Security payments of ${y}`, 'The second, third or fourth Wednesday, by the birthday', [...born.map((b, i) => `${b}: ${all.map(p => short(p.w[i])).join(', ')}.`), `Benefits since before May 1997, or together with SSI: ${all.map(p => short(p.old)).join(', ')}.`, `SSI alone: ${all.map(p => short(p.ssi)).join(', ')}.`, always], { small: true }); }
  if (!m) { m = tm; y = ty; const p = paydays(y, m), last = ssi ? p.ssi : p.w[2]; if (last < today) { m = m % 12 + 1; if (m === 1) y++; } } else if (!y) y = m < tm - 6 || (m < tm && paydays(ty, m).w[2] < today) ? ty + 1 : ty;
  const p = paydays(y, m), title = `${name(m)} ${y}`;
  if (ssi) { const n = paydays(m === 12 ? y + 1 : y, m % 12 + 1); return out(`SSI for ${title}`, said(p.ssi, p.ssi.slice(0, 4) !== String(y)), [p.ssi !== at(y, m, 1) && `The 1st ${weekend(at(y, m, 1)) ? 'falls on a weekend' : 'is a holiday'}, so the money comes earlier.`, `The one after it: ${said(n.ssi, 1)}.`, p.old === p.ssi ? 'Social Security for those who get both comes on the same day.' : `Social Security for those who get both: ${said(p.old)}.`]); }
  return out(`Social Security for ${title}`, `${name(m)} ${p.w.map(d => +d.slice(8)).join(', ').replace(/, (\d+)$/, ' or $1')}, by the birthday`, [...born.map((b, i) => `${b}: ${said(p.w[i])}.`), `Benefits since before May 1997, or together with SSI: ${said(p.old, p.old.slice(0, 4) !== String(y))}.`, `SSI: ${said(p.ssi, p.ssi.slice(0, 4) !== String(y))}.`, always], { small: true });
}
