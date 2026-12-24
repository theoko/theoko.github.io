// How a sale in a Form 4 came about, as far as the filing or a prospectus says. The form has one code for "sold": it covers a choice of that day, a plan fixed
// months before, shares that had to go for taxes, and a fund that hands its shares to an affiliate. No DOM and no network here.
import { howBought, NOTED } from './deals.js';

/** What `w` of a sale means: [a word for a table, how a sentence goes on]. "m" is a trade on the market, "" says that the filing is silent. */
export const SOLD = {
  d: ['10b5-1 plan', 'on a plan set earlier'],
  t: ['For taxes', 'to pay taxes on shares received'],
  o: ['Offering', 'in an offering'],
  c: ['To the company', 'to the company itself'],
  n: ['To another holder', 'privately to another holder'],
  g: ['Takeover', 'for cash in a takeover of the company'],
  e: ['Options or grant', 'of shares received the same day, from options or a grant'],
};
/** Raise it when `soldBy` changes, so that the collector reads the footnotes of older sales again. */
export const SALES_VERSION = 3;
/** Sales that say nothing about what somebody thinks of the price on that day. An offering is a choice too, and so is the day on which options are exercised, so they are not among them. */
const FORCED = new Set(['d', 't', 'c', 'n', 'g']);
export const chosen = r => !r.b && (r.w == null ? !r.x : !FORCED.has(r.w));

// Who gets details on request is no word about who got the shares. A point between two digits ends no sentence.
const ASIDE = /\b(information|breakdown|details?)\b(?:[^.;]|\.(?=\d))*\b(request(ed)?|available|provided|furnished|supplied)\b(?:[^.;]|\.(?=\d))*|\b(undertakes?|agrees?|will|shall)\b[^.;]{0,60}\bto (provide|furnish|supply|make available)\b[^.;]*|\b(will|shall) (provide|furnish|supply|make available)\b[^.;]*/gi;
const TAX = /\b(to|for|which|that) (cover|satisfy|satisfying|pay|paying|fund|funding|meet|settle|satisfies|covers|(the )?(payment|satisfaction) of)\b[^.;]{0,120}\b(tax|taxes|withholdings?)\b|\bsell[- ]to[- ]cover\b|\bcover(ing)? (the )?(statutory |required |applicable |related |associated )?(tax|taxes|withholding)\b/i;
const PLAN = /\b10b-?5-?1\b/i, NO_PLAN = /\b(not|nor|no|outside)\b[^.;]{0,60}\b10b-?5-?1\b/i;
const COMPANY = /\b(sold|sale|transferred|disposed of|tendered|surrendered)\b[^.;]{0,80}\b(back )?to the (issuer|company|registrant)\b(?!['’]s)|\brepurchased?\b[^.;]{0,60}\b(by|with|from) the (issuer|company|registrant)\b|\bthe (issuer|company|registrant)( has| have)? repurchased\b|\b(issuer|company)['’]s (share |stock )?(repurchase|buy-?back|tender offer)\b|\b(share|stock) repurchase agreement\b/i;
/** The company took a part of the shares, and the banks of an offering had the others. */
const PART = /\b(portion|part|some|certain) of (the|these|such)\b|\bincludes?\b|\bfollowing shares\b|\bfrom the underwriters?\b|\band (an?|the) (concurrent )?(issuer|company|share|stock) repurchase\b/i;
const TAKEOVER = /\bconverted (automatically )?into (and became )?the right to receive\b(?:[^.;]|\.(?=\d)){0,160}(\$|\bcash\b|\bmerger consideration\b)/i, TENDERED = /\b(tendered|accepted for (payment|purchase))\b.{0,200}?\b(tender offer|offer to purchase|the offer)\b/i;
const AFFILIATE = /\bsold\b.{0,240}?\bto (an? |its |certain |[A-Z][\w&.,'’() -]{2,90}?,? (an? |its ))affiliate/;
const PRIVATE = /\bprivate(ly)?[- ](negotiated|transactions?|sales?)\b/i;
const OFFERING = /\b(underwritten|underwriters?|underwriting (discount|agreement)\w*|registered (direct|offering)|public offering|secondary offering|follow-on offering|initial public offering|IPO)\b/i;
const MARKET = /\bopen[- ]market|\b(multiple|several|separate|various|series of) ([\w-]+ )?(transactions|trades|sales)\b|\bprices? (\w+ ){0,3}(ranging|ranged|within|between)\b|\b(range of prices|prices? range|block trades?|Rule 144|ordinary brokerage)\b/i;

/** What the footnotes at one sale say, the reason that weighs most first: a tax sale can also follow a plan. */
export function soldBy(notes = []) {
  const said = notes.map(n => String(n || '').replace(/\s+/g, ' ').replace(ASIDE, ' ')), one = (re, not) => said.some(s => re.test(s) && !(not && not.test(s)));
  return one(TAKEOVER) ? 'g' : one(TAX) ? 't' : one(PLAN, NO_PLAN) ? 'd' : one(COMPANY, PART) ? 'c' : one(COMPANY) ? (one(OFFERING) ? 'o' : '') : one(TENDERED) ? 'g' : one(AFFILIATE) || one(PRIVATE) ? 'n' : one(OFFERING) ? 'o' : one(MARKET) ? 'm' : '';
}
/** The box on the form says that a plan was behind the filing, and not behind which sale. When no footnote names the sale, it holds for all of them. */
export function withPlan(ways, plan) { return plan && !ways.includes('d') ? ways.map(w => (w === '' || w === 'm' ? 'd' : w)) : ways; }

/**
 * Sales of shares that came in on the same day, from options that were exercised or units that were paid out. No footnote has to say so: the same form lists both.
 * sales: { way, d, n }, got: { d, n }, where shares that the company kept for taxes count below zero. Only sales without another reason, and only days on which not more was sold than came in, so that no share from before is among them.
 */
export function justReceived(sales, got) {
  const on = (l, d) => l.reduce((a, x) => a + (x.d === d ? x.n : 0), 0), open = sales.filter(s => s.way === '' || s.way === 'm'), in_ = d => on(got, d), whole = new Set([...new Set(open.map(s => s.d))].filter(d => d && in_(d) > 0 && on(sales, d) <= in_(d) * 1.001)); return sales.map(s => (open.includes(s) && whole.has(s.d) ? 'e' : s.way));
}
/**
 * The same for the sales of a quarter from the SEC's tables: adds `way` to each. `planned` holds the filings with the box for a plan, `footnotes` the rows of the table of the same name.
 */
export function tellSold(trades, footnotes, planned = new Set()) {
  const by = new Map(), text = new Map(), idsOf = t => [...new Set(NOTED.flatMap(k => (t[k] || '').toUpperCase().match(/F\d+/g) || []))]; for (const t of trades) if (t.TRANS_CODE === 'S') { const l = by.get(t.ACCESSION_NUMBER); if (l) l.push(t); else by.set(t.ACCESSION_NUMBER, [t]); for (const id of idsOf(t)) text.set(t.ACCESSION_NUMBER + id, ''); }
  for (const n of footnotes) { const k = n.ACCESSION_NUMBER + n.FOOTNOTE_ID.toUpperCase().trim(); if (text.has(k)) text.set(k, n.FOOTNOTE_TXT); }
  for (const [id, l] of by) withPlan(l.map(t => soldBy(idsOf(t).map(n => text.get(id + n)))), planned.has(id)).forEach((w, i) => { l[i].way = w; }); return trades;
}

/** What the seller got for a share in an offering: the price to the public less what the banks keep, as the first pages of the prospectus print it. */
export function proceeds(doc) {
  const text = String(doc || '').slice(0, 9e5).replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/&#0*36;/g, '$').replace(/&(nbsp|#160|#xa0|#8194|#8195|#8201);/gi, ' ').replace(/\s+/g, ' ').slice(0, 6e4), out = new Set();
  for (const m of text.matchAll(/\bproceeds\b[^$]{0,110}\$ ?(\d{1,4}(?:\.\d{1,4})?)(?![\d,.]*\d)(?! ?(million|billion))/gi)) out.add(+m[1]); return [...out];
}

/** How the sales of one company or person came about, the largest amount first. */
export function howSold(rows) {
  const by = new Map(); for (const r of rows) { const w = r.w == null && r.x ? 'd' : r.w; if (SOLD[w]) by.set(w, (by.get(w) || 0) + r.v); }
  const l = [...by].sort((a, b) => b[1] - a[1]).map(([w]) => SOLD[w][1]); return l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0] || '';
}
/** The same for trades on one side, whichever it is. */
export const howMade = rows => (rows[0]?.b ? howBought(rows) : howSold(rows));
/** The amounts of a list of sales by how they came about: { d, t, o, c, n, g, e, rest }. */
export function shares(rows) { const out = { d: 0, t: 0, o: 0, c: 0, n: 0, g: 0, e: 0, rest: 0 }; for (const r of rows) { const w = r.w == null && r.x ? 'd' : r.w; out[SOLD[w] ? w : 'rest'] += r.v; } return out; }
