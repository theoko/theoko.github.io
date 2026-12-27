// What somebody asks in the search field: "who bought Nvidia last week", "what does Buffett own", "is the market greedy". This only reads the words. ask.js looks for the answer. No DOM and no network.
import { flat } from './names.js';

const has = (n, re) => re.test(n);
/** The words that say who, and what they did. */
const SIDES = {
  buy: /\b(?:buy|buys|buying|bought|buyers?|purchas\w+|accumulat\w+|new (?:positions?|holdings?|stakes?|names)|pay|pays|paid|paying|add|adds|added|adding|scoop\w*|pick(?:ed|ing) up|load(?:ed|ing) up|put money in(?:to)?|invest(?:ed|ing)? in)\b/,
  sell: /\b(?:sell|sells|selling|sold|sellers?|sales?|dump(?:s|ed|ing)?|unload\w*|offload\w*|get(?:ting)? out|got out|exit(?:s|ed|ing)?|trim(?:s|med|ming)?|reduc\w+|cash(?:ed|ing) out)\b/,
  own: /\b(?:own|owns|owned|owners?|owning|hold|holds|held|holding|holdings|holders?|portfolios?|positions?|stakes?|shareholders?|invested in)\b/,
};
const GROUPS = {
  insiders: /\b(?:insiders?|officers?|directors?|executives?|execs?|ceos?|cfos?|coos?|management|presidents?|chairm[ae]n|chair|bosses|boss|form 4s?)\b/,
  house: /\b(?:congress\w*|politicians?|house|representatives?|lawmakers?|senat\w+|democrats?|republicans?|capitol hill)\b/,
  funds: /\b(?:funds?|hedge funds?|managers?|institutions?|institutional|whales?|13fs?|smart money|wall street|gurus?|billionaires?|(?:big|large|famous|super|great) investors?|stock pickers?)\b/,
};
/** The offices that a question can single out, by what the filings call them. */
const ROLES = [[/\b(?:ceos?|chief executives?|boss|bosses)\b/, /\bceo\b|chief exec|principal exec/i, 'chief executive'], [/\b(?:cfos?|chief financial officers?)\b/, /\bcfo\b|chief fin|principal fin/i, 'chief financial officer'], [/\bpresidents?\b/, /(?<!vice[ -])\bpresident\b/i, 'president'], [/\bdirectors?\b/, /\bdirector\b/i, 'director'], [/\b(?:chairm[ae]n|chair)\b/, /\bchair/i, 'chair']];

/** Words that are never the name of a company here. What is left of a question without them is who or what it is about. */
const COMMON = new Set(`a an the of in on at by for from to with about into as and or but if than then so not no any some all both each every other others another same such
who whom whose what whats which whichever how hows when where why whether is are was were be been being am do does did done doing has have had having can could should would will shall may might must
i me my we us our you your he him his she her hers they them their theirs it its this that these those there here one ones anyone anybody someone somebody everyone everybody people person guys folks
buy buys buying bought buyer buyers purchase purchases purchased purchasing sell sells selling sold seller sellers sale sales trade trades traded trading trader traders transaction transactions own owns owned owner owners owning hold holds held holding holdings holder holders invest invests invested investing investor investors investment investments position positions stake stakes portfolio portfolios add adds added adding dump dumps dumped dumping exit exited trim trimmed cut cutting accumulate accumulating
stock stocks share shares shareholder shareholders company companies ticker tickers equity equities firm firms security securities
insider insiders officer officers director directors executive executives exec execs ceo ceos cfo cfos coo coos management president presidents chairman chairmen chair boss bosses employee employees
congress congressional congressman congresswoman congressmen house representative representatives politician politicians member members senator senators senate lawmaker lawmakers democrat democrats republican republicans
fund funds hedge manager managers institution institutions institutional whale whales guru gurus billionaire billionaires famous smart picker pickers wall street
popular favorite favorites favourite favourites cluster clusters among around only own ever never often again soon later early earlier before after because against behind above below over under off out down up away far time times
pay pays paid paying follow follows following followed copy copying copied beat beats beating outperform
latest recent recently lately last new newest now currently current right today todays yesterday tonight tomorrow day days week weeks month months quarter quarters year years ago since past next this during between until yet ever still already always
most more much many lot lots few fewest least less biggest bigger big largest larger large top best highest higher lowest lower greatest smallest small huge number numbers amount total count list several multiple together
fear fearful fears greed greedy scared afraid panic euphoria euphoric sentiment mood greediest scariest index score rating extreme extremely neutral overbought oversold
price prices priced overvalued undervalued expensive cheap cost costs worth value values high highs low lows near going go goes gone rise rising rose fall falling fell drop dropped dropping crash crashed crashing perform performed performing performance return returns gain gains gained loss losses
earnings result results report reports reported reporting quarterly filing filings filed file files form disclose disclosed disclosure disclosures announce announced announcement news headlines happen happened happening
show give tell find see look looking know want need please get got make made let think say says said mean means just also really actually only even too very well good bad
compare compared comparing comparison vs versus better worse
money something anything everything nothing know knows known made make makes making went gainer gainers loser losers winner winners performer performers open opened close closed started start stop stopped nyse exchange hours holiday holidays forecast forecasts predict prediction predictions recommend recommended recommendation analyst analysts 10k 10q 8k annual revenue revenues dividend dividends profit profits eps margin margins debt cap ratio pe cash flow site page app data free work works
usd dollar dollars million millions billion billions percent like likely ok hey hi hello
market markets economy futures sp500 spx fed
lobby lobbies lobbied lobbying lobbyist lobbyists spend spends spent spending contract contracts government federal
january february march april may june july august september october november december jan feb mar apr jun jul aug sep sept oct nov dec monday tuesday wednesday thursday friday saturday sunday`.split(/\s+/));
export const common = w => COMMON.has(w) || /^\d+(?:st|nd|rd|th)?$/.test(w);

// ---------- when ----------
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'], WEEK = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const MONTH = `(${MONTHS.map(m => (m === 'may' ? m : m === 'september' ? 'sept?(?:ember)?' : `${m.slice(0, 3)}(?:${m.slice(3)})?`)).join('|')})`, month = s => MONTHS.findIndex(m => m.startsWith(s.slice(0, 3)));
const at = d => Date.parse(d + 'T00:00Z'), day = t => new Date(t).toISOString().slice(0, 10), DAY = 864e5, two = n => String(n).padStart(2, '0'), NUMBERS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], number = s => (/^\d+$/.test(s) ? +s : Math.max(1, NUMBERS.indexOf(s)));
/** The days that a question speaks of, first and last, in words that follow "reported": { from, to, words, one }. today: YYYY-MM-DD. null when it names none. */
export function period(n, today) {
  const now = at(today), of = (from, to, words) => ({ from, to, words, one: from === to }), dow = new Date(now).getUTCDay(), monday = now - ((dow + 6) % 7) * DAY, year = +today.slice(0, 4); let m;
  if ((m = n.match(/\b(20\d\d) (\d\d) (\d\d)\b/)) && +m[2] < 13) return of(m.slice(1).join('-'), m.slice(1).join('-'), 'on that day');
  if ((m = n.match(new RegExp(`\\b${MONTH} (\\d{1,2})(?:st|nd|rd|th)?\\b(?: (20\\d\\d))?`))) || (m = n.match(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?(?: of)? ${MONTH}\\b(?: (20\\d\\d))?`)))) {
    const first = /^\d/.test(m[1]), mm = month(first ? m[2] : m[1]), dd = +(first ? m[1] : m[2]); if (dd < 1 || dd > 31) return null; let d = `${m[3] || year}-${two(mm + 1)}-${two(dd)}`; if (!m[3] && d > today) d = `${year - 1}${d.slice(4)}`;
    if (day(at(d)) !== d) return null; return new RegExp(`\\bsince (?:the )?${m[0]}`).test(n) ? of(d, today, 'since then') : of(d, d, 'on that day');
  }
  if (/\btomorrow\b/.test(n)) return of(day(now + DAY), day(now + DAY), 'tomorrow'); if (/\byesterday\b/.test(n)) return of(day(now - DAY), day(now - DAY), 'yesterday'); if (/\b(?:today|todays|tonight|right now)\b/.test(n)) return of(today, today, 'today');
  if (/\bthis week\b/.test(n)) return of(day(monday), today, 'this week'); if (/\blast week\b/.test(n)) return of(day(monday - 7 * DAY), day(monday - DAY), 'last week');
  if (/\bthis month\b/.test(n)) return of(today.slice(0, 8) + '01', today, 'this month'); if (/\blast month\b/.test(n)) { const end = day(at(today.slice(0, 8) + '01') - DAY); return of(end.slice(0, 8) + '01', end, 'last month'); }
  if ((m = n.match(/\b(?:past|last|previous|in|within) (?:the (?:past|last) )?(?:(\d+|one|two|three|four|five|six|seven|eight|nine|ten) )?(days?|weeks?|months?)\b/)) && (m[1] || /past/.test(m[0]))) {
    const k = m[1] ? number(m[1]) : 1, unit = m[2][0], back = k * (unit === 'd' ? 1 : unit === 'w' ? 7 : 30); return of(day(now - back * DAY), today, `in the last ${k === 1 ? '' : k + ' '}${{ d: 'day', w: 'week', m: 'month' }[unit]}${k === 1 ? '' : 's'}`);
  }
  if ((m = n.match(new RegExp(`\\b(?:on|last|this|since) (${WEEK.join('|')})\\b`)))) { const back = (dow - WEEK.indexOf(m[1]) + 7) % 7, d = day(now - back * DAY); return /^since/.test(m[0]) ? of(d, today, `since ${m[1][0].toUpperCase()}${m[1].slice(1)}`) : of(d, d, `on ${m[1][0].toUpperCase()}${m[1].slice(1)}`); }
  if ((m = n.match(new RegExp(`\\b(?:in|during|since|of|all) ${MONTH}\\b(?: (20\\d\\d))?`)))) {
    const mm = month(m[1]), y = m[2] ? +m[2] : mm + 1 > +today.slice(5, 7) ? year - 1 : year, from = `${y}-${two(mm + 1)}-01`, name = MONTHS[mm][0].toUpperCase() + MONTHS[mm].slice(1), end = day(Date.UTC(y, mm + 1, 0)); return /^since/.test(m[0]) ? of(from, today, `since ${name}`) : of(from, end > today ? today : end, `in ${name}`);
  }
  if ((m = n.match(/\b(?:this year|in (20\d\d)|year to date|ytd)\b/))) { const y = m[1] || year; return of(`${y}-01-01`, +y < year ? `${y}-12-31` : today, m[1] ? `in ${y}` : 'this year'); }
  return null;
}

// ---------- what about ----------
/** The words of a question that name somebody or something, in runs: "did Pelosi buy Taiwan Semiconductor" has two. ends(word): whether it stands there with a possessive s, which is no part of the name and ends it. */
export function runs(n, taken = [], ends = () => false) {
  const out = []; let run = []; const end = () => { if (run.length) out.push(run.join(' ')); run = []; }, w = n.split(' '); let i = 0;
  while (i < w.length) { const whole = taken.find(t => t.at === i); if (whole) { end(); out.push(whole.text); i += whole.size; continue; } if (common(w[i])) end(); else if (ends(w[i])) { run.push(w[i].slice(0, -1)); end(); } else run.push(w[i]); i++; } end(); return out;
}

const KINDS = [
  ['hours', /\b(?:market|exchange|nyse|nasdaq|trading)\b.*\b(?:open|opens|opening|close|closes|closed|closing|hours|holidays?)\b|\b(?:open|closed)\b.*\b(?:market|exchange|nyse|nasdaq)\b/],
  ['agree', /\b(?:where (?:do|did) they(?: all)? agree|both (?:the )?(?:insiders?|congress|funds?|politicians)\b|(?:insiders?|congress|politicians|house members|funds?) (?:and|as well as) (?:the )?(?:insiders?|congress|politicians|house members|hedge funds?|funds?)|everyone (?:is )?(?:buying|agrees?))\b/],
  ['pays', /\b(?:does it pay|do(?:es)? (?:following|copying|buying)|(?:should|can) i (?:follow|copy)|(?:follow|copy|copying|following) (?:the )?(?:insiders?|congress|politicians|house members)|(?:insiders?|congress|politicians|house members|funds?|stock pickers|hedge funds) (?:beat|outperform|do better)|beat(?:s|ing)? the market|backtest\w*)\b/],
  ['results', /\b(?:earnings|results|(?:next|quarterly) report|(?:who|which companies|what companies|which stocks) (?:reports?|is reporting|are reporting)|when (?:does|do|will|is|did)(?: .+)? report(?:s|ing|ed)?)\b/],
  ['report', /\b(?:10k|10q|annual reports?|market cap\w*|p ?e(?: ratio)?|dividends?|revenues?|profits?|eps|net income|(?:profit |gross |net )?margins?|debt|balance sheet|cash flow|who is the (?:ceo|cfo|president|chairman|chair|boss))\b/],
  ['lobbying', /\blobb(?:y|ies|ied|ying|yists?)\b/], ['contracts', /\b(?:(?:government|federal|defense|pentagon|army|navy|nasa) )?contracts?\b|\b(?:from|by) the (?:us |federal )?government\b|\bgovernment (?:pays?|money|spending)\b/],
  ['puts', /\b(?:sell(?:ing)? puts?|puts? to sell|cash secured|sell(?:ing)? options)\b/], ['options', /\boptions?(?: calculator| trading| price| pricing)?\b|\b(?:covered calls?|iron condor|straddle|call spread|put spread)\b/],
  ['why', /^why (?:is|are|did|does|do|has|was|were)\b/], ['news', /\b(?:news|headlines?|announcements?|new with|happen(?:ed|ing) (?:with|at|to))\b/],
  ['mood', /\b(?:fear\w*|greed\w*|scared|afraid|panic\w*|euphori\w*|sentiment|mood|overbought|oversold)\b/],
  ['advice', /\b(?:should (?:i|we)|(?:good|bad|right|best) (?:time|stocks?|shares?|buy|investments?)|worth (?:buying|it|investing)|(?:will|going to|gonna) .*\b(?:go up|go down|rise|fall|crash|moon|recover|drop)|price targets?|predict\w*|forecast\w*|recommend\w*|what to buy|which stocks? to buy|buy or sell|(?:under|over)valued|too expensive|too late)\b/],
  ['price', /\b(?:price|prices|cost|costs|how much is|trading at|quote|52 week|(?:year|all time) (?:high|low)|highs?|lows?|(?:how|hows) (?:is|has|did|are|was) .+ (?:doing|done|do|performed|performing|perform)|performance|year to date|ytd|up or down|gainers?|losers?|winners?|performers?|(?:best|worst) performing|(?:went|gone|go|goes|going) (?:up|down)|(?:rose|fell|gained|lost|dropped) (?:the )?most)\b/],
];
/** The numbers of the whole market. Each name is one that ask.js can answer. */
const MARKET = [
  ['vix', /\b(?:vix|volatility(?: index)?)\b/], ['curve', /\b(?:yield curve|inverted|2 ?s ?10 ?s|10 year minus)\b/], ['ten', /\b(?:treasur(?:y|ies)|(?:10|ten|2|two|30) year (?:yield|note|bond|rate)s?|bond yields?|yields?)\b/], ['fed', /\b(?:fed funds?(?: rate)?|fed rate|federal reserve|(?:the )?fed\b|interest rates?|policy rate)\b/],
  ['jobs', /\b(?:unemployment|jobless|jobs report)\b/], ['cpi', /\b(?:inflation|cpi|consumer prices)\b/], ['recession', /\b(?:recession|sahm)\b/], ['worth', /\b(?:buffett indicator|market cap to gdp|(?:market|stocks|sp500) (?:is |are )?(?:too )?(?:expensive|cheap|overvalued|undervalued)|(?:expensive|cheap|overvalued|undervalued) (?:is |are )?(?:the )?(?:market|stocks|sp500)|shiller|cape ratio)\b/],
  ['spread', /\b(?:junk bonds?|credit spreads?|high yield)\b/], ['breadth', /\bbreadth\b/], ['putcall', /\bput (?:to )?call(?: ratio)?\b/], ['futures', /\b(?:futures|cot report|commitments? of traders)\b/], ['sp', /\b(?:sp500|sp 500|spx|the market|^market$|stock market|markets|stocks today|wall street)\b/],
];
/** Branches of business. The filings do not say which one a company belongs to. */
const BRANCH = /^(?:(?:the )?(?:energy|banks?|banking|financials?|tech|technology|big tech|health ?care|biotechs?|pharma\w*|oil|oil gas|gas|retail(?:ers)?|semiconductors?|semis|chips?|chipmakers?|ai|crypto|airlines?|utilit(?:y|ies)|real estate|reits?|mining|miners|gold miners|defen[cs]e|autos?|software|insurance|insurers|homebuilders|small caps?|large caps?|penny)(?: (?:sector|industry|names))?)$/;
const TOPS = /\b(?:most|biggest|largest|top|highest|greatest|best|least|lowest|fewest|smallest|popular|favou?rites?|several|multiple|more than one|cluster|a lot of|many)\b/;

/** "over $1 million" is 1000000, and 0 when no smallest amount is named. */
const least = text => { const m = text.replace(/(\d),(?=\d{3})/g, '$1').match(/\b(?:over|above|more than|at least|worth|bigger than|larger than)\s+(?:\$\s*)?(\d+(?:\.\d+)?)\s*(k|thousand|m|mm|mn|mio|million|b|bn|billion)?\b(?!\s*%| percent)/i); return m && (m[2] || +m[1] >= 1000) ? +m[1] * ({ k: 1e3, t: 1e3, m: 1e6, b: 1e9 }[(m[2] || '')[0]?.toLowerCase()] || 1) : 0; };
/**
 * What a question asks: { kind, side, by, role, when, top, least, several, n, min, latest, branch, names, flat, text }. kind is one of KINDS, one of MARKET with "market:" in front, "compare", "day" or "trades".
 * min: the smallest amount in dollars. latest: only the newest ones. branch: a branch of business such as "energy", which is no name.
 * side: "buy", "sell", "own" or "". by: "insiders", "house", "funds" or "". whole(words): whether some words next to each other are the full name of a company, so that "Trade Desk" does not fall apart.
 */
export function read(text, today, whole = () => false) {
  // "Nvidia's insiders" speaks of Nvidia, and "what's" is "what is". Names such as McDonald's keep their letter: they are looked for with it first.
  const n = flat(text.replace(/\b(who|what|how|where|when|that|it|here|there)[’'`]?s\b/gi, '$1 is')).replace(/\bfed(?:eral)? funds? (?:interest )?rates?\b/g, 'fed rate').replace(/\bs (?:and |n )?p(?: 500| ?index)?\b(?! global)/g, 'sp500').replace(/\b(10|8) ([kq])\b/g, '$1$2').replace(/\b(?:target price|price target)s?\b/g, 'forecast'), w = n.split(' '), taken = [], theirs = new Set([...text.matchAll(/([\p{L}\p{N}]+)[’'`]s\b/gu)].map(m => flat(m[1]) + 's'));
  for (let size = Math.min(5, w.length); size > 1; size--) for (let i = 0; i + size <= w.length; i++) { const words = w.slice(i, i + size); if (taken.some(t => i < t.at + t.size && t.at < i + size) || (words.every(common) && words.join(' ') !== 'best buy') || common(words[0]) && /^(?:the|a|of|and|in|on|at|by|to|for|is|are|does|did|do|who|what)$/.test(words[0]) || /^(?:and|of|the|in|or)$/.test(words.at(-1))) continue; if (whole(words.join(' '))) taken.push({ at: i, size, text: words.join(' ') }); }
  const names = runs(n, taken, x => theirs.has(x) && !whole(x)), bare = taken.reduce((s, t) => s.replace(` ${t.text} `, ' '), ` ${n} `).replace(/\binsider trading\b/g, 'insider trades').trim(), role = ROLES.find(([re]) => re.test(bare)), group = Object.keys(GROUPS).filter(k => GROUPS[k].test(bare)), when = period(bare, today);
  const side = SIDES.buy.test(bare) && SIDES.sell.test(bare) ? '' : SIDES.buy.test(bare) ? 'buy' : SIDES.sell.test(bare) ? 'sell' : SIDES.own.test(bare) || (/\b(?:popular|favou?rites?)\b/.test(bare) && /\bfunds?|managers?|stock pickers?\b/.test(bare)) ? 'own' : '';
  const out = { side, by: group.length === 1 ? group[0] : '', role: role && { is: role[1], name: role[2] }, when, top: TOPS.test(bare), least: /\b(?:least|lowest|fewest|smallest)\b/.test(bare), several: /\b(?:several|multiple|more than one|cluster|the most (?:insiders?|buyers|people|members|politicians))\b/.test(bare), n: +(bare.match(/\btop (\d{1,2})\b/)?.[1] || 0), min: least(text), latest: /\b(?:latest|newest|most recent|just)\b/.test(bare), branch: names.find(x => BRANCH.test(x)) || '', names: names.filter(x => !BRANCH.test(x)), flat: n, text: text.trim() };
  if (names.length > 1 && (/\b(?:vs|versus|compar\w+|better)\b/.test(n) || (/\bor\b/.test(n) && !side))) return { ...out, kind: 'compare' };
  let kind = KINDS.find(([, re]) => re.test(bare))?.[0]; if (kind === 'why' && names.length && /\b(?:fear\w*|greed\w*)\b/.test(bare)) kind = 'mood'; const market = MARKET.find(([, re]) => has(bare, re))?.[0];
  if (kind === 'mood' && !names.length && !out.top && !/\b(?:stocks|shares|companies|which)\b/.test(bare)) return { ...out, kind: 'market:mood' };
  if (kind && !(kind === 'price' && ['buy', 'sell'].includes(side)) && !(market && ['price', 'why'].includes(kind) && !names.length) && !(kind === 'advice' && market === 'worth') && !(['options', 'price', 'advice'].includes(kind) && market && market !== 'sp')) return { ...out, kind };
  if (market && (!out.by || market === 'futures') && !(market === 'sp' && side)) return { ...out, kind: 'market:' + market };
  if (when?.one && !side && !names.length) return { ...out, kind: 'day' };
  return { ...out, kind: 'trades' };
}
