// "Minimum wage in Spain", "κατώτατος μισθός", "χώρα με τον υψηλότερο βασικό μισθό": the lowest pay that the law allows, in the countries that Eurostat compares. Which country a search asks for, and what the answer of Eurostat says. No DOM and no network here.
import { fold } from './figures.js'; import { CLUBS, codeOf, nameOf } from './clubs.js';

/** The numbers of the last two years: two in every year, for the first of January and the first of July, in euros and in the money of the country. */
export const WAGE_URL = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/earn_mw_cur?format=JSON&lang=EN&currency=EUR&currency=NAC&lastTimePeriod=3';
/** Countries without a lowest pay for the whole country, https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Minimum_wage_statistics */
export const NONE = ['DK', 'IT', 'AT', 'FI', 'SE', 'NO', 'IS', 'CH'];
/** Three countries pay fourteen times a year. Eurostat spreads that over twelve months, so what people know as the wage there is 12/14 of its number. */
export const FOURTEEN = ['GR', 'ES', 'PT'];
const MONEY = { CZ: 'CZK', HU: 'HUF', PL: 'PLN', RO: 'RON', US: 'USD', AL: 'ALL', RS: 'RSD', TR: 'TRY', UA: 'UAH', MD: 'MDL', MK: 'MKD' }, KNOWN = new Set(['GR', ...'BE BG CZ DE EE IE ES FR HR CY LV LT LU HU MT NL PL PT RO SI SK ME MD MK AL RS TR UA US'.split(' '), ...NONE]);
const WAGE = '(?:(?:national |legal |statutory |monthly )*minimum (?:wages?|salary|pay)|lowest (?:legal )?wage)', MISTHOS = '(?:(?:νεο[συ]? )?(?:κατωτατ|κατωτερ|βασικ)(?:οσ|ου|ο|οι) (?:μηνιαι(?:οσ|ου|ο) )?μισθ(?:οσ|ου|ο|οι))', TIDY = /(?:^| )(?:today|now|currently|right now|this year|per month|monthly|a month|σημερα|τωρα|φετοσ|τον μηνα|το μηνα|μικτα|μεικτα)(?= |$)/g, TOP = /^(?:(?:which |what )?countr(?:y|ies) (?:with|has|have) the highest|highest|χωρ(?:α|εσ) με τον (?:υψηλοτερο|μεγαλυτερο)|(?:ο )?(?:υψηλοτεροσ|μεγαλυτεροσ)) W(?: (?:in|in the|στην|τησ) (?:europe|eu|european union|ευρωπη|ευρωπησ|εε))?$|^W (?:by country|(?:in|in the) (?:europe|eu|european union)|στην (?:ευρωπη|εε)|ανα χωρα)$/;
/** { code, el, home } for one country, { rank: true, el } for the list, or null. home: a question in Greek that names no country is about Greece. Another year than the present one is not in the answer of Eurostat. */
export function wage(query, today = '') {
  const old = / ?(?:in |το |του )?\b(20\d\d)\b/.exec(String(query)); if (old && old[1] !== today.slice(0, 4)) return null;
  let s = fold(String(query)).replace(/(?:^| )(?:(?:in|for|το|του|για το) )?20\d\d(?= |$)/, ' ').replace(/[?;!.,]+/g, ' ').replace(TIDY, ' ').replace(/\s+/g, ' ').trim(); if (s.length > 80) return null; const el = /[α-ω]/.test(s), m = new RegExp(`(?<![\\p{L}])(?:${el ? MISTHOS : WAGE})(?![\\p{L}])`, 'u').exec(s); if (!m) return null;
  s = `${s.slice(0, m.index)}W${s.slice(m.index + m[0].length)}`.trim(); if (TOP.test(s)) return { rank: true, el };
  s = s.replace(el ? /^(?:(?:ποιοσ|ποσοσ|ποσο|τι|ποσα|ποσα ευρω) )?(?:(?:ειναι|εχει) )?(?:ο |τον )?(?=W)/ : /^(?:(?:what(?:['’]?s| is)?|how much|how high)(?: is)? )?(?:the )?(?:current )?/, ''); if (s === 'W') return el ? { code: 'GR', el, home: true } : null;
  const place = s.replace(/^W | W$/, '').replace(el ? /^(?:εχει |ειναι |ισχυει )?(?:στην?|στον?|στα|στισ|στουσ|τησ|του|των|σε|η|ο|το|οι|για την|για) / : /^(?:in|of|for|is|across) (?:the )?|^the /, '').trim(); if (/W/.test(place)) return null; const code = codeOf(place); return KNOWN.has(code) ? { code, el, home: false } : null;
}
/** { periods: ['2025-S2', …], of: { GR: [{ eur, own }, …] } } from the answer of Eurostat. */
export function wagesIn(json) {
  const d = json?.dimension, [, C, G, T] = json?.size || [], geo = Object.keys(d?.geo?.category?.index || {}), periods = Object.keys(d?.time?.category?.index || {}), cur = Object.keys(d?.currency?.category?.index || {}); if (json?.id?.join() !== 'freq,currency,geo,time' || C !== 2 || cur.join() !== 'EUR,NAC' || geo.length !== G || periods.length !== T) throw new Error('no answer');
  return { periods, of: Object.fromEntries(geo.map((g, i) => [g === 'EL' ? 'GR' : g === 'UK' ? 'GB' : g, periods.map((_, k) => ({ eur: json.value?.[i * T + k] ?? null, own: json.value?.[(G + i) * T + k] ?? null }))]).filter(([, l]) => l.some(x => x.eur > 0))) };
}
const when = (p, el) => { const [y, s] = p.split('-S'), d = new Date(Date.UTC(+y, s === '2' ? 6 : 0, 1, 12)); return d.toLocaleDateString(el ? 'el-GR' : 'en-US', { timeZone: 'UTC', month: 'long', year: 'numeric' }); };
/** { ask, answer, lines } for one country, or null when there is no number of it. */
export function answerWage({ code, el }, { periods, of }) {
  const t = (en, gr) => (el ? gr : en), n = v => Math.round(v).toLocaleString(el ? 'el-GR' : 'en-US'), eur = v => (el ? `${n(v)} €` : `€${n(v)}`), name = nameOf(code, el), ask = t(`Minimum wage, ${name}`, `Κατώτατος μισθός, ${name}`);
  if (NONE.includes(code) && !of[code]) return { ask, answer: t('No single minimum wage', 'Δεν υπάρχει ενιαίος'), lines: [t('The law sets none for the whole country. In most trades the agreements of the unions say what the lowest pay is.', 'Ο νόμος δεν ορίζει έναν για όλη τη χώρα. Στους περισσότερους κλάδους τον χαμηλότερο μισθό τον λένε οι συλλογικές συμβάσεις.')] };
  const l = of[code] || [], i = l.findLastIndex(x => x.eur > 0); if (i < 0) return null; const x = l[i], many = FOURTEEN.includes(code), pay = v => (many ? v * 12 / 14 : v), own = MONEY[code], before = l[i - 2], lines = [];
  lines.push(many ? t(`Gross, before tax and insurance, fourteen times a year. Spread over twelve months it is ${eur(x.eur)} a month, and with that number Eurostat compares the countries.`, `Μικτά, πριν από φόρο και ασφάλιση, δεκατέσσερις φορές τον χρόνο. Μοιρασμένος σε δώδεκα μήνες είναι ${eur(x.eur)} τον μήνα, και με αυτόν τον αριθμό συγκρίνει τις χώρες η Eurostat.`) : t('Gross, before tax and insurance, for one month of full-time work.', 'Μικτά, πριν από φόρο και ασφάλιση, για έναν μήνα πλήρους απασχόλησης.'));
  if (own && x.own > 0) lines.push(t(`In the money of the country: ${n(x.own)} ${own}.`, `Στο νόμισμα της χώρας: ${n(x.own)} ${own}.`));
  if (before?.eur > 0) lines.push(Math.round(pay(before.eur)) === Math.round(pay(x.eur)) ? t('It was the same a year before.', 'Ήταν ο ίδιος και έναν χρόνο πριν.') : t(`A year before: ${eur(pay(before.eur))}.`, `Έναν χρόνο πριν: ${eur(pay(before.eur))}.`));
  const eu = CLUBS.eu.all.filter(c => of[c]?.[i]?.eur > 0).sort((a, b) => of[b][i].eur - of[a][i].eur), at = eu.indexOf(code) + 1; if (at) lines.push(t(`Place ${at} of the ${eu.length} countries of the European Union that have one, from the highest.`, `Θέση ${at} από τις ${eu.length} χώρες της Ευρωπαϊκής Ένωσης που έχουν κατώτατο μισθό, από τον υψηλότερο.`));
  return { ask, answer: `${many ? t('about ', 'περίπου ') : ''}${eur(pay(x.eur))}`, when: when(periods[i], el), lines };
}
/** The countries of the European Union from the highest: { list: [{ name, text }], when }. */
export function rankWage({ el }, { periods, of }) { const i = periods.length - 1, l = CLUBS.eu.all.filter(c => of[c]?.[i]?.eur > 0).sort((a, b) => of[b][i].eur - of[a][i].eur); return { list: l.map(code => ({ code, name: nameOf(code, el), text: `${of[code][i].eur.toLocaleString(el ? 'el-GR' : 'en-US')} €` })), when: when(periods[i], el) }; }
