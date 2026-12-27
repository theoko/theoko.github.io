// A question about the visitor's own trades, such as "how did my trades do" or "did I beat the market". The filings know nothing about them: the two pages that read a broker's file do. No DOM here.
import { flat } from './names.js';

const LEAD = '(?:(?:please|can you|could you|i want to|i would like to|how do i|how can i|how to|where (?:is|are|do i|can i)|what (?:is|are|was|were|did|do|does)|whats|hows?|how (?:is|are|was|were|did|do|does|much did)|show|see|open|check|track|review|analy[sz]e|look at|import|upload|add|load|count|calculate|tell|me|of|about|the|all|own) )*', TAIL = '(?: (?:do|did|doing|done|perform|performing|going|bring|brought|earn|look|looking|so far|overall|today|this year|last year|in 20\\d\\d|page|file|files|here|worth))*';
const WHAT = '(?:trad(?:es?|ing)(?: history| journal| log| performance| results)?|sales|sold (?:shares|stocks|options)|transactions?|(?:realized |capital |trading |stock |option )?(?:gains?|loss(?:es)?|profits?|p l|pnl)(?: (?:and|or) loss(?:es)?)?|win rate|wash sales?|(?:trading |broker )?history|performance|returns?|1099 b?|options trades)', HOLD = '(?:portfolio|(?:broker(?:age)? )?account|holdings|positions)';
const TRADES = new RegExp(`^(?:${LEAD}my (?:own )?${WHAT}${TAIL}|(?:trade|trading) (?:history|journal|log)|realized (?:gains?|loss(?:es)?|p l|pnl)|(?:did|do|have|am) i (?:beat|beaten|beating|outperform(?:ed|ing)?|(?:do|doing|done) better than) (?:the )?(?:market|s p(?: 500)?|sp500|index|spy)|how (?:much (?:money )?)?(?:did|have|am) i (?:make|made|making|lose|lost|losing|earn|earned|gain|gained|do|doing|done|trade|traded|trading)(?: (?:with |on |from )?(?:my )?(?:trades?|trading|stocks?|shares|options|money|by selling|so far|this year|last year|well|badly|in 20\\d\\d))*|(?:am|was) i (?:a )?good (?:trader|at trading)|tax loss harvest(?:ing)?|(?:what|which) (?:of my )?loss(?:es)? (?:count|do not count|can i deduct))$`), ACCOUNT = new RegExp(`^${LEAD}my (?:own )?${HOLD}${TAIL}$`);
const BOTH = [['#portfolio=trades', 'Your trades'], ['#portfolio=account', 'Your account']];

/** The answer to a question about one's own trades or account, in the form of ask.js, or null when it asks for something else. */
export function ownDoor(text) {
  const n = flat(text);
  if (TRADES.test(n)) return { say: 'What your own trades brought is on the page “Your trades”. Open the history that your broker lets you download, and it shows the gain of every sale, what the same money would have brought in the S&P 500, and which losses do not count for a US tax return. The file stays on your device.', parts: [], links: BOTH };
  if (ACCOUNT.test(n)) return { say: 'Your own shares and options are on the page “Your account”. Open the positions file of your broker, and it shows what was filed about each share, when its results come, and what your options can oblige you to. The file stays on your device.', parts: [], links: [BOTH[1], BOTH[0]] };
  return null;
}
