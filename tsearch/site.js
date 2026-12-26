// Questions that the data of this site answers better than a page: what Greek communities do in a city, where to eat there, who owns a company and what its insiders did,
// what the United States pay for their debt, which version of a tool is the latest and how to install it.
// This file only reads the question. site-answers.js finds the answer in the files of /data and site-card.js shows it, and both load when a question needs them.
import { spare } from './phrase.js';
import { faultAsk } from './fault.js'; import { codeAsk } from './snippets.js';
import { fold, tokens } from './text.js';
import { TERMS } from '../stock-trends/curve.js';

/** Small letters without accents, the signs that part words as spaces, and a space at both ends. The points of "3.12" and "node.js" stay. */
const flat = q => ` ${fold(String(q)).replace(/[’']s\b/g, '').replace(/[^\p{L}\p{N}.+#]+/gu, ' ').replace(/\.(?=\s|$)/g, '').trim()} `;
const day = d => new Date(d + 'T00:00Z'), iso = d => d.toISOString().slice(0, 10), plus = (d, n) => iso(new Date(day(d).getTime() + n * 864e5));

// ---------- places ----------
/** What people call the cities that have a calendar. The Greek names stand in the cases that a sentence gives them. */
const NAMES = [
  ['new-york', 'new york city|new york|nyc|νεασ? υορκησ?'], ['boston', 'boston|βοστωνησ?'], ['worcester', 'worcester'], ['chicago', 'chicago|σικαγου?'], ['philadelphia', 'philadelphia|philly|(?<!νεασ? )φιλαδελφειασ?'],
  ['baltimore-washington', 'baltimore|washington dc|washington d.c|washington|βαλτιμορησ?|ουασιγκτον'], ['tampa-tarpon-springs', 'tampa|ταμπα'], ['atlanta', 'atlanta|ατλαντασ?'], ['detroit', 'detroit|ντιτροιτ'], ['houston', 'houston|χιουστον'],
  ['los-angeles', 'los angeles|λοσ αντζελεσ'], ['san-francisco', 'san francisco|bay area|σαν φρανσισκο'], ['toronto', 'toronto|τοροντο'], ['montreal', 'montreal|μοντρεαλ'], ['london', 'london|λονδινου?'], ['melbourne', 'melbourne|μελβουρνησ?'], ['sydney', 'sydney|σιδνευ|σιδνει'],
  ['cleveland', 'cleveland|κλιβελαντ'], ['pittsburgh', 'pittsburgh|πιτσμπουργκ'], ['hartford-new-haven', 'hartford|new haven|connecticut|χαρτφορντ|κονεκτικατ'], ['charlotte', 'charlotte|σαρλοτ'], ['miami', 'miami|fort lauderdale|μαιαμι'], ['st-louis', 'st.? louis|saint louis|σεντ λουισ'],
  ['dallas', 'dallas|fort worth|ντ?αλασ'], ['denver', 'denver|ντενβερ'], ['salt-lake-city', 'salt lake city|salt lake|σολτ λεικ(?: σιτι)?'], ['phoenix', 'phoenix|φοινιξ|φοινικα'], ['san-diego', 'san diego|σαν ντιεγκο'], ['seattle', 'seattle|σιατλ'],
];
/** Parts of those cities, and towns beside them, with a point in their middle: the list of places to eat starts from there. */
const QUARTERS = [
  ['new-york', 'Astoria', 'astoria|αστοριασ?', 40.7644, -73.9235], ['new-york', 'Manhattan', 'manhattan|μανχαταν', 40.776, -73.971], ['new-york', 'Brooklyn', 'brooklyn|μπρουκλιν', 40.65, -73.95], ['new-york', 'Bay Ridge', 'bay ridge', 40.634, -74.023], ['new-york', 'Queens', 'queens|κουινσ', 40.742, -73.86],
  ['new-york', 'Flushing', 'flushing', 40.765, -73.817], ['tampa-tarpon-springs', 'Tarpon Springs', 'tarpon springs|tarpon|ταρπον σπρινγκσ', 28.146, -82.757], ['tampa-tarpon-springs', 'Clearwater', 'clearwater', 27.966, -82.8], ['baltimore-washington', 'Baltimore', 'baltimore|βαλτιμορησ?', 39.29, -76.612],
  ['baltimore-washington', 'Washington', 'washington dc|washington d.c|washington|ουασιγκτον', 38.907, -77.037], ['chicago', 'Greektown, Chicago', 'greektown', 41.8787, -87.6473], ['detroit', 'Greektown, Detroit', 'greektown', 42.335, -83.042], ['toronto', 'the Danforth', 'greektown|danforth', 43.678, -79.349],
  ['san-francisco', 'Oakland', 'oakland', 37.804, -122.271], ['san-francisco', 'San Jose', 'san jose', 37.338, -121.886], ['los-angeles', 'Long Beach', 'long beach', 33.77, -118.19], ['melbourne', 'Oakleigh', 'oakleigh', -37.9, 145.088], ['sydney', 'Marrickville', 'marrickville', -33.911, 151.155], ['london', 'Palmers Green', 'palmers green', 51.618, -0.109],
  ['miami', 'Fort Lauderdale', 'fort lauderdale', 26.122, -80.137], ['dallas', 'Fort Worth', 'fort worth', 32.756, -97.331], ['hartford-new-haven', 'New Haven', 'new haven', 41.308, -72.928], ['hartford-new-haven', 'Hartford', 'hartford|χαρτφορντ', 41.764, -72.685],
];
const has = (s, re) => new RegExp(`(?<=\\s)(?:${re})(?=\\s)`).test(s);
/** The calendar that a question is about: { city, near } or null. "greektown" alone may be in three of them. */
export function placeIn(s) {
  const city = NAMES.find(([, re]) => has(s, re))?.[0], q = QUARTERS.filter(([id, , re]) => has(s, re) && (!city || id === city)); if (!city && (!q.length || new Set(q.map(x => x[0])).size > 1)) return null;
  const at = q[0]; return { city: city || at[0], ...(at && { near: { name: at[1], lat: at[3], lon: at[4] } }) };
}
/** A question without the names of the cities and their parts. */
export const withoutPlaces = s => [...NAMES.map(x => x[1]), ...QUARTERS.map(x => x[2])].reduce((t, re) => t.replace(new RegExp(`(?<=\\s)(?:${re})(?=\\s)`, 'g'), ' '), s);

// ---------- the days that a question means ----------
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'], WEEKEND = 'weekend|σαββατοκυριακο';
const monthIn = s => MONTHS.findIndex(m => has(s, m === 'may' ? '(?:in|this|next) may' : m));
/** From a day to the day after the last one, both as YYYY-MM-DD. Without a word about time, two weeks, or a year for a festival or a concert. A weekend that has begun starts today. */
export function daysIn(s, today, rare = false) {
  const at = (day(today).getUTCDay() + 6) % 7, month = monthIn(s), first = (m, y) => iso(new Date(Date.UTC(y, m, 1))), y = +today.slice(0, 4), now = +today.slice(5, 7) - 1;
  if (has(s, 'today|tonight|σημερα|αποψε')) return { from: today, to: plus(today, 1), name: 'today' };
  if (has(s, 'tomorrow|αυριο')) return { from: plus(today, 1), to: plus(today, 2), name: 'tomorrow' };
  if (has(s, `next (?:${WEEKEND})|επομενο (?:${WEEKEND})`)) return { from: plus(today, 12 - at), to: plus(today, 14 - at), name: 'the weekend after this one' };
  if (has(s, WEEKEND)) return { from: plus(today, Math.max(0, 5 - at)), to: plus(today, 7 - at), name: 'this weekend' };
  if (has(s, 'next week|επομενη εβδομαδα')) return { from: plus(today, 7 - at), to: plus(today, 14 - at), name: 'next week' };
  if (has(s, 'this week|αυτη (?:την )?εβδομαδα')) return { from: today, to: plus(today, 7 - at), name: 'this week' };
  if (has(s, 'next month|επομενο μηνα')) return { from: first(now + 1, y), to: first(now + 2, y), name: 'next month' };
  if (has(s, 'this month|αυτο το μηνα|αυτον τον μηνα')) return { from: today, to: first(now + 1, y), name: 'this month' };
  if (month >= 0) { const of = month < now ? y + 1 : y; return { from: month === now ? today : first(month, of), to: first(month + 1, of), name: `in ${MONTHS[month][0].toUpperCase()}${MONTHS[month].slice(1)}` }; }
  return rare ? { from: today, to: plus(today, 365), name: 'ahead', open: true } : { from: today, to: plus(today, 14), name: 'in the next two weeks' };
}

// ---------- reading the question ----------
const GREEK = /(?<=\s)(?:greek|hellenic|ελλην\p{L}*)(?=\s)/u, HAPPENS = /(?<=\s)(?:events?|festivals?|glendi|concerts?|dances?|things to do|whats on|what is on|happening|calendar|parties|party|εκδηλωσ\p{L}*|φεστιβαλ|συναυλι\p{L}*|πανηγυρι\p{L}*|γλεντι\p{L}*|χοροεσπεριδ\p{L}*)(?=\s)/u;
const LITURGY = /(?<=\s)(?:(?:greek |orthodox )*(?:church services?|mass|divine liturg(?:y|ies)|liturg(?:y|ies))|(?:θει\p{L}{1,2} )?λειτουργι(?:α|ασ|εσ|ων))(?=\s)/u, LITURGIES = /(?<=\s)(?:liturg(?:y|ies)|vespers|orthros)(?=\s)/, CHURCH = /(?<=\s)(?:church(?:es)?|parish(?:es)?|services?|mass|vespers|orthros|εκκλησι\p{L}*|ναοσ|ναοι|ακολουθι\p{L}*|εσπεριν\p{L}*|ορθροσ?)(?=\s)/u, NEAR = /(?<=\s)(?:near(?:by| me)?|closest|nearest|κοντα)(?=\s)/;
/** The feasts whose days feast-days.js knows, and those of them that Greeks keep on days or under names of their own. */
export const FEAST = /(?<=\s)(?:christmas|xmas|new years?|theophany|epiphany|blessing of (?:the )?waters?|clean monday|palm sunday|holy week|(?:holy|great|good) (?:thursday|friday|saturday)|easter|pascha|independence day|25(?:th)? (?:of )?march|march 25(?:th)?|o[hx]i day|χριστουγενν\p{L}*|πρωτοχρονια\p{L}*|θεοφαν\p{L}*|φωτα|φωτων|καθαρα\p{L}? δευτερα\p{L}?|κυριακη των βαιων|μεγαλ\p{L}+ (?:[εο]βδομαδα|πεμπτη|παρασκευη|σαββατο)\p{L}?|πασχα\p{L}*|25η? μαρτιου|28η? οκτωβριου)(?=\s)/u;
const OURS = /(?<=\s)(?:orthodox|theophany|pascha|blessing of (?:the )?waters?|clean monday|o[hx]i day|vasilopita|apokries|tsiknopempti|loukoumades|tarpon(?: springs)?|ορθοδοξ\p{L}*)(?=\s)/u, OTHERS = /(?<=\s)(?:jew(?:s|ish)?|synagogues?|russian|coptic|ethiopian|eritrean|serbian|ukrainian|romanian|bulgarian|syrian|armenian|antiochian|catholic)(?=\s)/u, CUSTOM = /(?<=\s)(?:κοπη (?:τησ )?)?(vasilopita|βασιλοπιτ|apokries|αποκρι|tsiknopempti|τσικνοπεμπτ|parade|παρελασ|fish fry|bake sale|loukoumades (?=sales?\s)|λουκουμαδ(?=\p{L}* πωλησ)|cross div(?=e|ing)|div(?:e|ing) for the cross|καταδυση (?=του σταυρου))\p{L}*(?: (?:cuttings?|sales?|του σταυρου))?(?=\s)/u, SHARED = /^(?:parade|παρελασ|fish|bake)/, ASKS = /^ (?:where|when|πουo?|ποτε) |(?<=\s)near(?:by| me)?(?=\s)|(?<=\s)κοντα(?=\s)/;
const EATS = /(?<=\s)(?:restaurants?|taverna?s?|food|places to eat|where to eat|eat|dinner|lunch|brunch|diners?|εστιατορι\p{L}*|φαγητο|φαω|ταβερν\p{L}*)(?=\s)/u, DISH = /(?<=\s)(?:gyros?|souvlaki|souvlakia|spanakopita|moussaka|tavernas?|σουβλακι\p{L}*|γυρο\p{L}?|ταβερν\p{L}*)(?=\s)/u;
const SWEET = /(?<=\s)(?:cafes?|coffee(?: shops?)?|bakery|bakeries|pastry|pastries|baklava|dessert|καφε\p{L}*|ζαχαροπλαστ\p{L}*|φουρν\p{L}*)(?=\s)/u, SHOP = /(?<=\s)(?:grocery|groceries|grocer|markets?|supermarkets?|deli|delis|shops?|stores?|παντοπωλει\p{L}*|μπακαλικ\p{L}*)(?=\s)/u;
/** A question about how something is made or what it is wants a page, not a list. */
const DEFINES = /^ (?:(?:what|who) (?:is|are|was|were) (?:an? )?(?!on )|why |how (?:do|does|did|is|are|was) |history of |recipe |define |meaning of )/;

/** The names that people give the tools of the list of versions, the longest first. */
const TOOL = { node: 'node\\.?js|node', python: 'python', java: 'java|jdk|openjdk', go: 'golang|go', php: 'php', ruby: 'ruby', dotnet: 'dotnet|\\.net(?: core)?', postgres: 'postgres(?:ql)?', mysql: 'mysql', mongodb: 'mongo(?:db)?', redis: 'redis', nginx: 'nginx', kubectl: 'kubernetes|kubectl|k8s', terraform: 'terraform', docker: 'docker(?: engine)?', gradle: 'gradle', maven: '(?:apache )?maven', composer: 'composer', kotlin: 'kotlin', deno: 'deno', bun: 'bun', elixir: 'elixir', perl: 'perl', tomcat: '(?:apache )?tomcat' };
const NEWEST = '(?:latest|newest|current|most recent|recent|stable|τελευταια|νεοτερη)', ENDS = /(?<=\s)(?:end of life|eol|end of support|lts|(?:still |un)?supported|support|deprecated|security (?:fixes|updates|support)|υποστηριζεται|υποστηριξη)(?=\s)/;
function versionAsk(s) {
  const asked = new RegExp(`(?<=\\s)${NEWEST}(?: stable)?(?: lts)? (?:version|release|εκδοση|\\S+ (?:version|release))(?=\\s)|(?<=\\s)(?:latest|newest|τελευταια) (?:stable |lts )?(?:\\S+ )?\\S+(?= $)|(?<=\\s)(?:version|εκδοση)(?=\\s)`).test(s), ends = ENDS.test(s); if (!asked && !ends) return null; const left = s.replace(new RegExp(ENDS.source, 'g'), ' ');
  for (const [id, re] of Object.entries(TOOL)) {
    const m = new RegExp(`(?<=\\s)(?:${re})(?: ?(?:v|version )?(\\d+(?:\\.\\d+)*))?(?=\\s)`).exec(left); if (!m) continue; const rest = left.replace(m[0], ' ').replace(new RegExp(`(?<=\\s)(?:${NEWEST}|version|versions|release|εκδοση|what|whats|which|is|the|of|for|a|an|in|to|do|does|i|when|will|be|reach|have|has|still|get|getting|it|now|today|are|should|use|and|date|dates|year|η|τησ|του|ποια|ειναι|stable|lts|\\d{4})(?=\\s)`, 'g'), ' ').trim();
    return rest ? null : { kind: 'version', tool: id, version: m[1] || '', ends };
  } return null;
}
function installAsk(s) { const m = /^ (?:(?:how|where) (?:do i|to|can i|do you) )?(?:install|set up|setup|download|get)(?:ing)? (.+) $/.exec(s) || /^ (?:πωσ )?(?:να )?(?:εγκαθιστω|εγκαταστησω|εγκατασταση|κατεβαζω|κατεβασω) (.+) $/.exec(s), get = /^ (?:(?:how|where) (?:do i|to|can i|do you) )?(?:download|get) /.test(s); return m && !(get && !/(?<=\s)(?:mac|macos|windows|linux|ubuntu|fedora|debian|arch|pc|laptop|computer)(?=\s)/.test(s)) ? { kind: 'install', what: m[1] } : null; }
/** "How do I make a website": what somebody wants to build. site-card.js looks whether Dev Env AI knows ways for it. */
function makeAsk(s) { const m = /^ (?:how (?:do i|do you|do we|to|can i|can we|should i) |i (?:want|need|would like) to |(?:πωσ|θελω|μπορω) (?:μπορω |θελω )?(?:να )?)(?:make|build|create|develop|program|code|start|set up|φτιαξω|φτιαχνω|φτιαξουμε|δημιουργησω|αναπτυξω|προγραμματισω|κανω|στησω|ξεκινησω) (.+) $/.exec(s) || /^ (?:how (?:do i|do you|to|can i|should i) |i want to |(?:πωσ|θελω) (?:μπορω )?(?:να )?)((?:learn|μαθω) .+) $/.exec(s); return m ? { kind: 'make', what: m[1] } : null; }
const RATE = /(?<=\s)(?:treasury|treasuries|t bills?|tbills?|yield curve|(?:us |american )?government bonds?|αμερικανικ\p{L}* ομολογ\p{L}*|ομολογ\p{L}* (?:των )?ηπα)(?=\s)/u, TERM = /(?<=\s)(\d\d?) ?(year|yr|y|month|mo)s?(?=\s)/;
function rateAsk(s) {
  const t = TERM.exec(s), of = t ? TERMS.indexOf(`${t[1]} ${/^y/.test(t[2]) ? 'Yr' : 'Mo'}`) : -1, about = RATE.test(s), rate = /(?<=\s)(?:yields?|rates?|curve|today|now|inverted|επιτοκι\p{L}*|αποδοσ\p{L}*)(?=\s)/u.test(s); if (!rate || /(?<=\s)(?:mortgage|greece|greek|german|germany|uk|japan|italy|corporate|secretary)(?=\s)/.test(s)) return null;
  return about || (of >= 0 && /(?<=\s)(?:bond|note|treasury|yields?)(?=\s)/.test(s)) ? { kind: 'rates', term: of, curve: /curve|inverted/.test(s) } : null;
}
const DID = 'buying|selling|buys?|sells?|bought|sold|trades?|trading|transactions?|activity|purchases?|sales?|filings?', SHARES = 'stocks?|shares?|equity', HOLDERS = 'share ?holders?|stock ?holders?|share ?owners?|holders|investors|institutional (?:holders|investors|ownership)|ownership|hedge funds';
/** The company of a question about its owners or its insiders. Who a name belongs to is looked up later, in the list of the SEC. */
function firmAsk(s) {
  const clean = x => x.replace(new RegExp(`(?<=^|\\s)(?:the|a|of|in|its|own|most|company|${SHARES})(?=\\s|$)`, 'g'), ' ').replace(/\s+/g, ' ').trim(), give = (kind, name) => (name && name.split(' ').length < 5 ? { kind, name } : null); let m;
  if ((m = new RegExp(`^ (?:who (?:owns?|holds?)|(?:which|what) (?:(?:hedge )?funds?|investors) (?:own|hold|have)s?)(?: the)?(?: most| shares (?:of|in)| stock (?:of|in))? (.+?)(?: (?:${SHARES}))? $`).exec(s))) return give('owners', clean(m[1]));
  if ((m = new RegExp(`^ (?:who (?:is|are) )?(?:the )?(?:(?:largest|biggest|top|major|main|institutional) )*(?:${HOLDERS}|owners?) (?:of|in) (.+) $`).exec(s))) return give('owners', clean(m[1]));
  if ((m = new RegExp(`^ (.+?) (?:(?:largest|biggest|top|major|main) )*(?:${HOLDERS}) $`).exec(s))) return give('owners', clean(m[1]));
  if ((m = /^ (?:ποιοσ|ποιοι) (?:εχει|εχουν|κατεχει|ειναι οι μετοχοι) (?:την |τησ |μετοχεσ (?:τησ )?)?(.+) $/.exec(s))) return give('owners', clean(m[1]));
  if (!/(?<=\s)(?:insiders?|form 4)(?=\s)/.test(s) || DEFINES.test(s)) return null;
  return give('insiders', clean(s.replace(new RegExp(`(?<=\\s)(?:insiders?|form 4|${DID}|are|is|did|do|have|has|been|latest|recent|today|at|by|who|which|what|and|or|now)(?=\\s)`, 'g'), ' ')));
}

/** A question about what is on without the name of a city has to be about nothing else: "Greek political parties" are no parties, and "λειτουργία" is a working before it is a liturgy. */
const TOLD = [GREEK, HAPPENS, LITURGY, LITURGIES, CHURCH, NEAR, FEAST, OURS, CUSTOM].map(re => new RegExp(re.source, 'gu')), WORKING = /(?<=\s)λειτουργι/u, IN_CHURCH = /(?<=\s)(?:θει\p{L}{1,2}|αγι\p{L}{1,2}|εκκλησι\p{L}*|ναο\p{L}*|ορθοδοξ\p{L}*)(?=\s)/u;
const about = (s, at) => (at && !(WORKING.test(s) && !IN_CHURCH.test(s)) ? [] : spare(TOLD.reduce((t, re) => t.replace(re, ' '), withoutPlaces(s)), w => !tokens(w).length));
/** What a search asks this site for, or null. */
export function siteAsk(query) {
  const wrong = faultAsk(query); if (wrong?.sure) return wrong; const code = codeAsk(query), bad = wrong ? { ...wrong, code } : code;
  const s = flat(query); if (s.length < 6 || s.length > 90) return bad; const local = /[α-ω]/.test(s), greek = GREEK.test(s) || /(?<=\s)glendi(?=\s)/.test(s), at = placeIn(s);
  const go = versionAsk(s) || installAsk(s) || makeAsk(s) || rateAsk(s); if (go) return go;
  if (!DEFINES.test(s) && !OTHERS.test(s)) {
    const ours = greek || OURS.test(s), feast = FEAST.test(s), custom = CUSTOM.exec(s)?.[1] || '', held = (LITURGY.test(s) && (ours || local)) || (LITURGIES.test(s) && (at || feast)) || (CHURCH.test(s) && (ours || local) && (at || feast || (ours && NEAR.test(s))));
    const wants = (held && 'service') || (HAPPENS.test(s) && (ours || (local && at)) && 'event') || (custom && (at || (ASKS.test(s) && !SHARED.test(custom))) && (ours || local || !SHARED.test(custom)) && 'event') || (feast && at && (ours || local) && !EATS.test(s) && !DISH.test(s) && 'both');
    if (wants && (at || ours || held) && !about(s, at).length) return { kind: 'events', ...at, wants, only: /(?<=\s)(?:festivals?|φεστιβαλ|πανηγυρι\p{L}*)(?=\s)/u.test(s) ? 'festival' : /(?<=\s)(?:glendi|dances?|γλεντι\p{L}*|χοροεσπεριδ\p{L}*)(?=\s)/u.test(s) ? 'dance' : /(?<=\s)(?:concerts?|συναυλι\p{L}*)(?=\s)/u.test(s) ? 'music' : '', ...(wants === 'event' && custom && { custom }), s };
    const eats = (greek || (local && at) || (DISH.test(s) && at)) && ((SWEET.test(s) && 'cafe') || (SHOP.test(s) && 'shop') || ((EATS.test(s) || DISH.test(s)) && 'eat'));
    if (eats && (at || (greek && /(?<=\s)near(?:by)?(?=\s)|κοντα/.test(s)))) return { kind: 'food', ...at, wants: eats, best: /(?<=\s)(?:best|top|good|καλυτερ\p{L}*|καλ\p{L}{1,2})(?=\s)/u.test(s) };
  }
  return firmAsk(s) || bad;
}
