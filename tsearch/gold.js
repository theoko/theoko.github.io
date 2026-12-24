// "gold price", "τιμή χρυσού ανά γραμμάριο", "πόσο κάνει η χρυσή λίρα": how much gold a search asks about, in grams of pure gold. gold-card.js asks what gold costs now. No DOM and no network here.
import { fold } from './figures.js';

/** Grams in a troy ounce, the ounce that gold is sold by. */
export const OUNCE = 31.1034768;
/** The gold in a British sovereign, the "χρυσή λίρα": 7.98805 grams of 22 karat gold (Coinage Act 1971). */
export const SOVEREIGN = 7.98805 * 22 / 24;
const NUM = '(\\d+(?:[.,]\\d+)?|an?|one|1|ενα|μια|μιασ)', GOLD = '(?:gold|χρυσοσ?|χρυσου|χρυσαφι(?:ου)?)', KARAT = '(?:(\\d\\d?) ?-?(?:k|kt|ct|karats?|carats?|καρατιων|καρατια|καρ))', UNIT = '(troy ounces?|ounces?|oz|grams?|gr?|kilos?|kilograms?|kg|ουγ[γκ]ι(?:α|ασ|εσ|ων)|γραμμαρι(?:ο|α|ου|ων)|γρ|κιλ(?:ο|α|ου)|κιλων)', COIN = '(gold sovereigns?|(?:british )?sovereigns? gold|sovereign coins?|χρυσ(?:η|ησ|εσ|ων) λιρ(?:α|ασ|εσ|ων)(?: αγγλιασ)?|λιρ(?:α|ασ|εσ|ων) χρυσ(?:η|ησ|εσ|ων))';
const MONEY = '(?:in|per|to|σε)? ?(usd|\\$|(?:us )?dollars?|δολαρια|eur|€|euros?|ευρω)', PRICE = '(?:(?:spot |current |live |latest |today\'?s )*(?:price|value|worth|cost|rate)s?|τιμ(?:η|εσ)|αξια|αξιζει|κανει|κοστιζει|εχει)', LEAD = new RegExp(`^(?:(?:what(?:'?s| is| are)?|how much|ποσο|ποια|τι|ειναι|is|are|does|the|a|an|η|το|ο|του|τησ|των|for|of|current|live|spot|today'?s|σημερινη|τρεχουσα)(?: |$))+`), NOW = /(?:^| )(?:today|now|right now|live|currently|σημερα|τωρα|spot|chart|online)(?= |$)/g;
const grams = u => (/^(?:troy|ounce|oz|ουγ)/.test(u) ? OUNCE : /^(?:k|κιλ)/.test(u) ? 1000 : 1), number = s => (/^\d/.test(s || '') ? +s.replace(',', '.') : 1);
/** { kind: 'gold' | 'sovereign', v, unit, karat, grams, to } for a search about the price of gold, or null. grams: the pure gold in all of it. to: EUR or USD, or empty when the search does not say. */
export function gold(query) {
  let s = fold(String(query)).replace(/[’´]/g, "'").replace(/[?;!]+/g, ' ').replace(/[.,](?!\d)/g, ' ').replace(NOW, ' ').replace(/\s+/g, ' ').trim(); if (s.length > 70) return null; let to = '', price = false;
  const take = (re, use) => { const m = new RegExp(`(?:^| )${re}(?= |$)`).exec(s); if (!m) return false; use(m); s = (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim(); return true; };
  if (take(MONEY, m => { to = /^(?:eu|€|ευ)/.test(m[1]) ? 'EUR' : 'USD'; })) price = true; if (/^(?:how much|ποσο)(?= )/.test(s)) price = true; if (take(PRICE, () => {})) price = true; while (LEAD.test(s)) s = s.replace(LEAD, '').trim();
  let v = 1, m;
  if ((m = new RegExp(`^(?:${NUM} )?${COIN}$`).exec(s))) { v = number(m[1]); return price && v > 0 ? { kind: 'sovereign', v, unit: 'coin', karat: 22, grams: v * SOVEREIGN, to } : null; }
  let karat = 24, unit = 'ounce'; take(KARAT, x => { karat = +x[1]; }); const per = take(`(?:per|a|an|the|ανα|το|τησ?|του|η)? ?${NUM}? ?${UNIT}(?: (?:of|του|τησ))?`, x => { v = number(x[1]); unit = grams(x[2]) === OUNCE ? 'ounce' : grams(x[2]) === 1000 ? 'kilo' : 'gram'; });
  s = s.replace(/^(?:of|per|το|του|ο|the|ανα) | (?:per|ανα|το|η|of|is|ειναι)$/g, '').trim(); if (!new RegExp(`^${GOLD}$`).test(s) || !(karat >= 8 && karat <= 24) || !(v > 0) || !(price || (per && /\d/.test(query)))) return null;
  if (!per && karat < 24) unit = 'gram'; return { kind: 'gold', v, unit, karat, grams: v * (unit === 'ounce' ? OUNCE : unit === 'kilo' ? 1000 : 1) * karat / 24, to };
}
