// The names of companies as people write them. The SEC has “JPMORGAN CHASE & CO”, “UNITED THERAPEUTICS Corp” and “DEERE & CO /DE/”. No DOM here.

/** Words that a capital letter in front does not get right. */
const SPELLED = Object.fromEntries('Amazon.com AT&T iShares UnitedHealth JPMorgan NextEra MercadoLibre ConocoPhillips McDonalds McKesson McCormick McLennan McMoRan MasTec FedEx PepsiCo L3Harris AutoZone ONEOK ExxonMobil PayPal eBay AbbVie AstraZeneca BlackRock VanEck ProShares WisdomTree FirstEnergy CenterPoint CoStar PulteGroup MetLife DaVita NetApp GoDaddy DocuSign CrowdStrike MongoDB ResMed OneMain IQVIA AMETEK IDEXX ASML AES AMC AEP AMD BASF CBOE CBRE CME CNA DTE EOG EQT HCA HSBC IBM IDEX ITT KLA MSCI NOV PSEG SAP SBA SEI UBS UDR UGI WEC USA US UK EU AI ETF ETN QQQ ADR REIT LLC LLP LP DC II III IV VI VII NV SA AG SE AB NA GE plc'.split(' ').map(w => [w.toLowerCase(), w]));
SPELLED['amazon com'] = 'Amazon.com';
/** Short words without a vowel that are no initials: titles, and what the SEC shortens. */
const SHORT = /^(?:ltd|fds?|shs|mfg|mtge?|grp|hldgs?|svcs?|pfd|mgmt|bldg|mrs?|tr|strs|jr|sr|st|dr|bd|ng|mt|ft|rd|cl|dept|prtnrs?|ptnrs?|sprngs|wtr|mkts?|bk|sch|hldrs|th|nd|vt)$/, SMALL = /^(?:of|and|the|for|in|on|de|del|van|von)$/;
const word = (w, first, last) => { const l = w.toLowerCase(); if (Object.hasOwn(SPELLED, l)) return SPELLED[l]; return !first && !last && SMALL.test(l) ? l : /^\d+[a-z]$/.test(l) || (/^[b-df-hj-np-tv-xz]{2,4}$/.test(l) && !SHORT.test(l)) ? w : l[0].toUpperCase() + l.slice(1); };
/** The kind of company at the end, which the SEC sometimes writes in small letters after a name in capitals. */
const KIND = /(?:[\s,]+(?:Corp(?:oration)?|Company|Co|Inc|Ltd|Limited|plc|Trust|Group|Holdings?|N\.?V|S\.?A|L\.?P)\.?)+$/;
/** “/DE/” names the state where a company was founded, and “/NEW” one that took the place of another. Neither belongs to the name. */
const PLACE = /\s*[/\\]\s*(?:[A-Z]{2}|[A-Z][a-z]|NEW|New|CAN|ADR)\s*[/\\]?\s*$|\s*[/\\]\s*$/;
const loud = s => s === s.toUpperCase() && /[A-Z]/.test(s);
/**
 * A name in capitals comes back in small letters, and a name that has both stays as it is.
 * The SEC's own “DOVER Corp” has no comma and no full stop. “NIKE, Inc.” is what the company wrote, so one word before those stays in capitals.
 */
export function title(name) {
  const s = String(name ?? '').replace(/\s+-\s+(class [a-z] )?(common|ordinary|capital).*$/i, '').replace(PLACE, '').trim(), stem = s.replace(KIND, ''), all = loud(s) ? s : loud(stem) && (/[A-Z]{2,}\W+[A-Z]{3,}/.test(stem) || /^[A-Z']{5,} [A-Za-z]+$/.test(s)) ? stem : ''; if (!all) return s.replace(/ (CORP|INC|CO|LTD)$/, m => m.slice(0, 2) + m.slice(2).toLowerCase());
  return all.replace(/\b(?:AMAZON[ .]COM|AT&T|[A-Z0-9]+(?:'S)?)\b/g, (w, at) => word(w, at === 0, at + w.length === all.length)) + s.slice(all.length);
}
