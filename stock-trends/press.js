// Which headlines of the press say something about the market. The GDELT index finds every page that has the words "stock market" somewhere, so tips, praise of one share and local news come along. No DOM.
/** The whole market or the economy. */
const WIDE = /\b(?:stocks|wall street|s ?& ?p 500|nasdaq|dow(?: jones)?|futures|the fed|fed(?:eral reserve)?|fomc|powell|warsh|inflation|cpi|pce|jobless|jobs report|unemployment|payrolls?|gdp|econom(?:y|ic|ists?)|recession|treasur(?:y|ies)|yields?|bonds?|(?:interest|mortgage) rates?|rate (?:cut|hike|increase)s?|crude|brent|oil|opec|gold|dollar|bitcoin|crypto|tariffs?|trade (?:war|deal|deficit)|consumer (?:confidence|spending|sentiment|prices)|(?:retail|holiday|home) sales|(?:holiday )?shoppers|ecb|central banks?)\b/i;
/** Something that happened to one company. */
const EVENT = /\b(?:earnings|quarterly|profits?|revenue|raises? (?:its )?(?:outlook|guidance|prices)|cuts? (?:its )?(?:outlook|guidance|dividend)|merger|to merge|acquir\w+|acquisition|buyout|takeover|go(?:es|ing)? private|ipo|goes public|bankrupt\w*|antitrust|layoffs?|lays? off|recall|shares (?:rise|fall|jump|drop|slump|surge|tumble|soar|sink)\w*|stock (?:jump|drop|fall|rise|sink|soar|surge|tumble|slump)\w*|weighs sale|stake|delist\w*|fined|settles?)\b/i;
/** Advice, lists, forecasts by one person and questions, whatever they are about. */
const TIP = /\btakeaways?\b|\bthings? to know\b|\breasons? (?:to|why|for)\b|\b(?:stocks?|shares|etfs?|funds?) (?:to|you|that could|for (?:the )?(?:next|long))\b|\b(?:a|still a|to|strong|screaming) buy\b|\bbuying opportunit|\bprediction:|\b(?:buffett|ackman|cathie wood|josh brown|munger|dalio|jim cramer|ramsey|kiyosaki|burry)\b|\bretire[ems]|\b401\b|\bgenerational\b|\byou(?:r|rself)?\b|\binvestors should\b|\bfor \d+ years\b|\bmillionaires?\b|\bbillionaire\b|\bmonthly dividend\b|^\W*here(?:'?s|’s)? |\bhere(?:'?s|’s)? (?:what|why|how|are|is)\b|\bwhat to (?:know|watch|expect)\b|\bhow to\b|\bunder.the.radar\b|\b(?:hedge funds?|gurus?) (?:love|like|are buying)|\baccording to hedge funds\b|\bpositioned to\b|\btailwinds?\b|\bflywheel\b|\bdetracted\b|\bmy (?:20\d\d|top|favou?rite)\b|\bwhy i\b|\?\W*$|\bwhy it matters\b|\bcelebrit|\bdied at\b|\bwhat gives\b/i;
const plain = s => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9.%$]+/g, ' ').trim(), SMALL = new Set('a an the and or of in on at to for as is are was were with by from after before its it this that u.s us says say amid over up down new more than year years 2026 2027'.split(' '));
const words = s => new Set(plain(s).split(' ').map(w => w.replace(/^[$.]+|[.%]+$/g, '').replace(/(?<=\w{3})(?:ing|ed|es|s)$/, '')).filter(w => w.length > 1 && !SMALL.has(w)));
export const wide = t => WIDE.test(t), fits = t => (WIDE.test(t) || EVENT.test(t)) && !TIP.test(t);
/** Two headlines about one thing: more than half of the words of the shorter one stand in the other, and at least three. */
export function alike(a, b) { const A = words(a), B = words(b), n = [...A].filter(w => B.has(w)).length; return n >= 3 && n > Math.min(A.size, B.size) / 2; }
/**
 * The headlines that belong here, the newest day first and on each day the whole market before single companies. One thing is told once, by whoever wrote it last, and no site has more than `each` of a day.
 */
export function press(list, each = 3) {
  const day = x => x.at.slice(0, 10), level = x => (wide(x.title) ? 0 : 1), out = [], from = new Map();
  for (const x of list.filter(x => fits(x.title)).sort((a, b) => (day(a) === day(b) ? level(a) - level(b) || (a.at < b.at ? 1 : a.at > b.at ? -1 : 0) : day(a) < day(b) ? 1 : -1))) {
    const k = x.from + day(x); if ((from.get(k) || 0) >= each || out.some(y => Math.abs(Date.parse(day(y)) - Date.parse(day(x))) <= 864e5 && alike(x.title, y.title))) continue; from.set(k, (from.get(k) || 0) + 1); out.push(x);
  }
  return out;
}
/** What the text of an announcement adds to its title. Some offices write the title again. */
export const adds = x => { const t = plain(x.text || ''), n = plain(x.title || ''); return !t || t === n || n.startsWith(t.replace(/ ?\.+$/, '')) ? '' : x.text; };
