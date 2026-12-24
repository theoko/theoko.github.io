// How a purchase in a Form 4 came about, as far as the filing or the prospectus of the company says. The form has one code for "bought", and it
// covers a trade on the exchange as well as shares that the company itself sold. No DOM and no network here.

/** What `w` of a purchase means: [a word for a table, how a sentence goes on]. "m" is a trade on the market, "" says that the filing is silent. */
export const WAYS = {
  o: ['Offering', 'in an offering'],
  c: ['From the company', 'directly from the company'],
  e: ['Company plan', 'through a plan of the company'],
  n: ['From another holder', 'privately from another holder'],
  p: ['Another class of share', 'in another class of share'],
  u: ['No ticker', 'of a share without a ticker'],
};
const PLAN = /\b(employee (stock|share)s? (purchase|ownership)|ESPP|ESOP|dividend[- ]reinvestment|DRIP|directors?['’]?s?['’]? (fee|compensation)|fee program|deferred compensation|payroll)\b/i;
const NOT_MARKET = /\b(not|other than|rather than|instead of|outside)\b[^.;]{0,30}\bopen[- ]market/i;
const MARKET = /\bopen[- ]market|\b10b5-1\b|\b(multiple|several|separate|various|series of) ([\w-]+ )?(transactions|trades|purchases)\b|\bprices? (\w+ ){0,3}(ranging|ranged|within|between)\b|\b(range of prices|prices? range)\b/i;
const OFFERING = /\b(underwritten|registered direct|public offering|IPO|directed share|rights offering|follow-on offering|registered offering)\b/i;
const PRIVATE = /\b([Pp]rivate [Pp]lacement|[Pp]rivate ([\w-]+ )?[Oo]ffering|PIPE)\b/;
const COMPANY = /\b(from|by) the (issuer|company|registrant)\b|\b(transaction|agreement) with the (issuer|company|registrant)\b|\b(securities purchase|subscription|investment) agreement\b|\bcapital increase\b|\bpre-?emptive\b/i;
const HOLDER = /\bprivate(ly)?[- ](negotiated|transaction|sale|purchase)|\bsold [\d,]+ (\w+ ){0,3}shares\b[^.]{0,80}\bto\b|\bfrom (an?|another|certain|other|existing|unaffiliated)( [\w-]+){0,2} ?((stock|share|unit)?holders?|sellers?|investors?)\b|\bintra-?family\b|\bpromissory notes?\b|\bestate planning\b|\btender offer\b/i;
const first = (re, s) => { const at = s.search(re); return at < 0 ? Infinity : at; };

/** What one footnote says about the trade it stands at. */
export function saidBy(note) {
  const s = String(note || '').replace(/\s+/g, ' '); if (PLAN.test(s)) return 'e'; if (MARKET.test(s) && !NOT_MARKET.test(s)) return 'm';
  const o = first(OFFERING, s), c = first(PRIVATE, s); if (Math.min(o, c) < Infinity) return o < c ? 'o' : 'c'; return COMPANY.test(s) ? 'c' : HOLDER.test(s) ? 'n' : '';
}
/** One purchase: the footnotes at its title, date, code, number and price, the name of the security, and who holds it, such as "By ESPP". */
export function wayOf({ notes = [], security = '', held = '' }) {
  const said = notes.map(saidBy); if (/\b(ESPP|stock purchase plan|dividend reinvestment|deferred compensation)\b/i.test(held || '')) said.push('e');
  const way = ['e', 'm', 'o', 'c', 'n'].find(w => said.includes(w)) || '', other = /\b(preferred|preference|debentures?|notes?)\b/i.test(security || '') && !/\b(common|ordinary)\b/i.test(security);
  return other && (!way || way === 'm') ? 'p' : way;
}

/** The columns of the SEC's table of trades that name footnotes. Those about what is left and who holds it say nothing about the trade. */
export const NOTED = ['SECURITY_TITLE_FN', 'TRANS_DATE_FN', 'EQUITY_SWAP_TRANS_CD_FN', 'TRANS_SHARES_FN', 'TRANS_PRICEPERSHARE_FN'];
/** Adds `way` to the purchases of a quarter. `footnotes` are the rows of the table of the same name, and only those that a purchase points at are kept. */
export function tellWays(trades, footnotes) {
  const bought = trades.filter(t => t.TRANS_CODE === 'P'), idsOf = t => [...new Set(NOTED.flatMap(k => (t[k] || '').toUpperCase().match(/F\d+/g) || []))], text = new Map();
  for (const t of bought) for (const id of idsOf(t)) text.set(t.ACCESSION_NUMBER + id, ''); for (const n of footnotes) { const k = n.ACCESSION_NUMBER + n.FOOTNOTE_ID.toUpperCase().trim(); if (text.has(k)) text.set(k, n.FOOTNOTE_TXT); }
  for (const t of bought) t.way = wayOf({ notes: idsOf(t).map(id => text.get(t.ACCESSION_NUMBER + id)), security: t.SECURITY_TITLE, held: t.NATURE_OF_OWNERSHIP }); return trades;
}

/**
 * A purchase of this many dollars at a single price, in a filing that does not say how it came about, has the code "b". Trades on an exchange come at many
 * prices, and the form asks for a footnote that says so. One price for all of it usually means one deal with one seller. The filing does not say that, so it stays among the purchases and only names the block.
 */
export const BLOCK = 5e6, BUYS_VERSION = 2;
export const blockOr = (way, prices, value) => (way === '' && prices.size === 1 && value >= BLOCK ? 'b' : way);
/** Whether the filing leaves open how the trade came about. A prospectus may still tell. */
export const silent = r => r.w === '' || r.w === 'b';

/** Why a purchase says nothing about what somebody would pay on the market: a key of WAYS, or "". Rows that nobody has looked at yet have no `w`. */
export const outside = r => (!r.b || r.w == null || r.w === 'm' ? '' : (r.w === 'b' ? '' : r.w) || (r.t ? '' : 'u'));
/** How the purchases of one company came about, the largest amount first. */
export function howBought(rows) {
  const by = new Map(); for (const r of rows) { const w = outside(r); if (w) by.set(w, (by.get(w) || 0) + r.v); }
  const l = [...by].sort((a, b) => b[1] - a[1]).map(([w]) => WAYS[w][1]); return l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0] || '';
}

const PRICE = /\b(?<!\bassumed (?:[\w-]+ ){0,2})(offering price|price to (the )?public|purchase price|subscription price|at a price of|price per (share|unit|ADS))\b/gi, LAST = /\b(last (reported|quoted)|reported (sales?|closing)|closing (sales? )?(price|bid)|assum\w+|exercise price|net tangible|par value)\b/gi;
const lastAt = (re, s) => { let at = -1; for (const m of s.matchAll(re)) at = m.index; return at; };
/** The prices at which a prospectus sells shares. Its first pages also name the last price on the exchange, and that one must not count. */
export function offered(doc) {
  const text = String(doc || '').slice(0, 9e5).replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/&#0*(36);/g, '$').replace(/&(nbsp|#160|#xa0|#8194|#8195|#8201);/gi, ' ').replace(/\s+/g, ' ').slice(0, 6e4), out = new Set();
  for (const m of text.matchAll(/\$ ?(\d{1,3}(?:,\d{3})*(?:\.\d{1,4})?|\d+(?:\.\d{1,4})?)(?![\d,.]*\d)/g)) { const before = text.slice(Math.max(0, m.index - 170), m.index), at = lastAt(PRICE, before); if (at >= 0 && at > lastAt(LAST, before)) out.add(+m[1].replace(/,/g, '')); }
  return [...out];
}
/** Whether somebody paid the price of the offering, to the cent. */
export const samePrice = (p, prices) => prices.some(x => Math.abs(x - p) < 0.0051);
