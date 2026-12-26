// "ECB interest rate", "επιτόκιο Fed", "interest rates today": which central bank a search means, and what the answers of the two say. When a bank decides next is in releases.js. No DOM and no network here.
import { fold } from './figures.js';

const DEPOSIT = /(?:^| )(?:deposit facility|main refinancing|marginal lending)(?= |$)/, RATE = /(?:^| )(?:(?:interest|key|policy|base|benchmark|deposit|refinancing|lending|funds?) )*rates?(?= |$)|(?:^| )(?:(?:βασικ|παρεμβατικ)\S+ )?επιτοκι(?:ο|α|ου|ων)(?= |$)/, FED = /(?:^| )(?:fed'?s?|federal funds?|federal reserve|fomc|φεντ|ομοσπονδιακησ? τραπεζασ?|(?:us|u s|usa|american|america|united states)|(?:των |στισ )?ηπα|(?:τησ |στην )?αμερικησ?|αμερικανικ\S+)(?= |$)/, ECB = /(?:^| )(?:ecb'?s?|european central bank|εκτ|ευρωπαικησ? κεντρικησ? τραπεζασ?|euro ?(?:zone|area)|(?:τησ |στην )?ευρωζωνησ?|euro|eur|ευρω)(?= |$)/;
const BANK = /(?:^| )(?:fed|fed's|feds|federal|fomc|φεντ|ecb|ecb's|european central bank|εκτ)(?= |$)/;
// Every other word has to be one of these, so that "fed rate cut", "mortgage rates" and "επιτόκια στεγαστικών" stay searches.
const FILL = new Set('what is are the of at in now today current currently latest right how high much and funds fund deposit facility target range effective central bank banks level ποιο ποσο ειναι τα το οι η ο του τησ των τωρα σημερα τρεχον τρεχοντα σημερινο σημερινα καταθεσεων αναχρηματοδοτησησ και κεντρικων κεντρικησ τραπεζων τραπεζασ τι υψοσ στα στη στην'.split(' '));
/** { who: ['ecb'], ['fed'] or both } for a search about the rate that a central bank has set, or null. */
export function interest(query) {
  const f = fold(String(query)).replace(/[?;!,.\u037e]+/g, ' ').replace(/’/g, "'").replace(/\s+/g, ' ').trim(); if (f.length > 70 || !/(?:^| )rates?(?= |$)|επιτοκι/.test(f) || /^(?:interest rate|επιτοκιο)$/.test(f)) return null; const fed = FED.test(f), ecb = ECB.test(f) || DEPOSIT.test(f); let s = f;
  for (const re of [FED, ECB, RATE]) while (re.test(s)) s = s.replace(re, ' '); if (s.split(' ').some(w => w && !FILL.has(w))) return null;
  // "Rates" alone, or the rate of a currency, can be anything. "Interest rates" cannot, and neither can the rate of a central bank.
  if (!/interest|επιτοκι/.test(f) && !BANK.test(f) && !DEPOSIT.test(f)) return null; return { who: fed && !ecb ? ['fed'] : ecb && !fed ? ['ecb'] : ['ecb', 'fed'] };
}

/** The three rates of the ECB, only the days on which they changed. */
export const ECB_URL = 'https://data-api.ecb.europa.eu/service/data/FM/B.U2.EUR.4F.KR.DFR+MRR_FR+MLFR.LEV?lastNObservations=3&format=jsondata';
/** The last 400 days of the Federal funds rate, with the range that the Fed aimed at. */
export const FED_URL = 'https://markets.newyorkfed.org/api/rates/unsecured/effr/last/400.json';
/** { DFR: { now, since, before, soon }, MRR_FR, MLFR } on a day, from the answer of the ECB, or null. soon: [rate, day] when a change is announced and not yet in force. */
export function ecbIn(json, today) {
  const s = json?.structure?.dimensions, at = s?.series?.findIndex(d => d.id === 'PROVIDER_FM_ID'), days = s?.observation?.[0]?.values?.map(v => v.id); if (!(at >= 0) || !days) return null; const out = {};
  for (const [key, x] of Object.entries(json.dataSets?.[0]?.series || {})) { const l = Object.entries(x.observations || {}).map(([i, o]) => [days[+i], o[0]]).filter(([d, v]) => /^\d{4}-\d\d-\d\d$/.test(d || '') && Number.isFinite(v)).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)), past = l.filter(x => x[0] <= today), last = past.at(-1); if (last) out[s.series[at].values[+key.split(':')[at]]?.id] = { now: last[1], since: last[0], before: past.at(-2)?.[1] ?? null, soon: l[past.length] ? [l[past.length][1], l[past.length][0]] : null }; }
  return out.DFR ? out : null;
}
/** { from, to, since, before: [from, to], rate, day } from the answer of the New York Fed, or null. `since` is empty when the range is older than the list. */
export function fedIn(json) {
  const l = (json?.refRates || []).filter(x => x.type === 'EFFR' && Number.isFinite(x.targetRateFrom) && Number.isFinite(x.targetRateTo) && /^\d{4}-\d\d-\d\d$/.test(x.effectiveDate || '')).sort((a, b) => (a.effectiveDate < b.effectiveDate ? 1 : -1)), top = l[0]; if (!top) return null;
  const i = l.findIndex(x => x.targetRateFrom !== top.targetRateFrom || x.targetRateTo !== top.targetRateTo); return { from: top.targetRateFrom, to: top.targetRateTo, since: i > 0 ? l[i - 1].effectiveDate : '', before: i > 0 ? [l[i].targetRateFrom, l[i].targetRateTo] : null, rate: Number.isFinite(top.percentRate) ? top.percentRate : null, day: top.effectiveDate };
}
