// Whether the words in the search field are a question, such as "who bought Nvidia", or the name of a company. The field needs this from the start; question.js, which reads what is asked, comes only with the first question. No DOM and no network.
import { flat } from './names.js';

const START = /^(?:who|whos|whom|whose|what|whats|which|how|hows|when|where|why|is|are|was|were|do|does|did|has|have|can|could|should|will|would|show|list|give|tell|find|compare|any|anyone|explain|define)\b/;
const TOPIC = /\b(?:insiders?|congress|politicians?|senators?|hedge funds?|buy(?:s|ing|ers?)?|bought|sell(?:s|ing|ers?)?|sold|own(?:s|ed|ers?)?|holds?|holdings|holders|portfolio|trades|purchases|sales|stake|fear(?:ful)?|greed(?:y|iest|ier)?|sentiment|price|earnings|results|report(?:s|ed)?|filings?|lobby\w*|contracts?|news|treasury|yields?|interest rates?|inflation|cpi|unemployment|recession|vix|valuation|undervalued|overvalued|13f|10b5|vs|versus|compared?)\b/;
const ALONE = /^(?:insiders?|congress|politicians?|hedge funds?|fear|greed|fear (?:and )?greed(?: index)?|sentiment|earnings|lobbying|lobbyists?|contracts|vix|inflation|cpi|unemployment|recession|interest rates?|treasur(?:y|ies)|yields?|yield curve|buffett indicator|market|the market|form 4|13f|13d|13g|10b5 1|put to call ratio|sahm rule|wash sales?|cost basis|form 8949|(?:form )?1099 b|fifo|(?:trade|trading) (?:history|journal|log)|realized (?:gains?|loss(?:es)?)|my (?:trades?|trading|trade history|sales|gains?|loss(?:es)?|profits?|portfolio|account|positions|performance))$/;
/** Whether the first word is one that questions begin with, while somebody is still typing. */
export const begins = text => START.test(flat(text));
/** Words that ask for something by themselves. They come before a company whose name only begins with them. */
export const alone = text => ALONE.test(flat(text));
/** Does a text read as a question or a request? "Best Buy" does too, so the field looks for a company first. */
export const asks = text => { const n = flat(text); return /[?;]\s*$/.test(text) || ALONE.test(n) || (n.includes(' ') && (START.test(n) || TOPIC.test(n))); };
/**
 * What the field offers for the words `q`: a line { ask } for a question, and the companies { t, c, near } that suggest() found. A company that fits for sure comes before a question that only holds its words, such as "Best Buy".
 * A word that is a topic, such as "market", is a question, unless it is a ticker. known: the words name a person or a fund whose trades are here.
 */
export function lead(q, companies, known) {
  const sure = companies.length > 0 && !companies[0].near, ask = asks(q) ? !sure || (alone(q) && companies[0].t !== q.toUpperCase()) : !sure && known;
  return ask ? [{ ask: q }, ...companies.filter(x => !x.near)] : companies;
}
