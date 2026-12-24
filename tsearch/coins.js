// "bitcoin price", "0.5 btc in euros", "τιμή ethereum": reads which coin a search asks the price of. No DOM and no network here, so tests can import it.
import { fold } from './text.js';

/** The coins with a price at Deribit: its name for the index, what people call the coin, and whether the short form is a word of its own that needs more around it. */
export const COINS = { BTC: ['btc_usd', 'Bitcoin', 'bitcoins?|btc|μπιτκοιν'], ETH: ['eth_usd', 'Ether', 'ethereum|ether|eth|εθεριουμ'], SOL: ['sol_usdc', 'Solana', 'solana|sol'], XRP: ['xrp_usdc', 'XRP', 'xrp|ripple'], DOGE: ['doge_usdc', 'Dogecoin', 'dogecoin|doge'], ADA: ['ada_usdc', 'Cardano', 'cardano'], LTC: ['ltc_usdc', 'Litecoin', 'litecoin|ltc'], BNB: ['bnb_usdc', 'BNB', 'bnb'], AVAX: ['avax_usdc', 'Avalanche', 'avax'], TRX: ['trx_usdc', 'Tron', 'trx'], DOT: ['dot_usdc', 'Polkadot', 'polkadot'], LINK: ['link_usdc', 'Chainlink', 'chainlink'] };
const C = `(${Object.values(COINS).map(c => c[2]).join('|')})`, M = '(usd|\\$|(?:us )?dollars?|δολαρια|δολαριο|eur|€|euros?|ευρω)', P = '(?:price|rate|value|worth|quote|exchange rate|τιμη|αξια|ισοτιμια)', NOW = '(?: (?:today|now|right now|live|currently|σημερα|τωρα))*', N = '(?:(\\d+(?:[.,]\\d+)?|an?|one|ενα|1) ?)?';
const RULES = [`(?:what(?:[\'’]?s| is) )?(?:the )?(?:current |live |latest )?${P} (?:of |του |σε )?${N}${C}(?: (?:in|to|σε) ${M})?${NOW}`, `${N}(?:the )?(?:current |live )?${C} ${P}(?: (?:in|to|σε)? ?${M})?${NOW}`, `how much (?:is|does|are) (?:the )?${N}${C}(?: (?:worth|cost))?(?: (?:in|σε) ${M})?${NOW}`, `(?:ποσο|τι) (?:κανει|κοστιζει|εχει|ειναι|αξιζει|παει|τιμη εχει) (?:το |τωρα το )?${N}${C}(?: σε ${M})?${NOW}`, `${N}${C} ?(?:in|to|/|=|σε|-| ) ?${M}${NOW}`, `()(btc|eth|sol|xrp|doge|ltc|bnb|avax|trx)(usd|eur)`].map(s => new RegExp(`^${s}$`));
/** { coin, v, to } for a search about the price of a coin, or null. */
export function coins(query) {
  const f = fold(String(query)).trim().replace(/\s+/g, ' ').replace(/[?;.!\s]+$/u, ''); if (f.length > 70) return null;
  for (const re of RULES) { const m = re.exec(f); if (!m) continue; const [, n, name, money] = m, v = /^\d/.test(n || '') ? +n.replace(',', '.') : 1; return v > 0 ? { coin: Object.keys(COINS).find(k => new RegExp(`^(?:${COINS[k][2]})$`).test(name)), v, to: /^(?:eu|€|ευ)/.test(money || '') ? 'EUR' : 'USD' } : null; } return null;
}
