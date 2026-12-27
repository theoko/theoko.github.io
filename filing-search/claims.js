// Holds a text about a company, such as an article, a post or what an AI wrote, against its report: every number in it, and every "sales fell". No DOM and no network.
// It looks for the line that a sentence talks about, and compares. What it cannot match it says, and it never calls a number wrong without showing what the report has.
import { ALL, GREEK, at, coin, fold, linesOf, named, scale, source, take, texts, title, value } from './ask.js';
import { moved } from './figures.js';
import { sentences } from './search.js';

/** Small letters without accents, letter for letter, so that a place in it is the same place in the text. */
const flat = s => [...String(s)].map(c => { const x = c.normalize('NFD')[0].toLowerCase(); return c.length === 1 && x.length === 1 ? (x === 'ς' ? 'σ' : /[’‘]/.test(x) ? "'" : /[\u00a0\u202f\u2009]/.test(x) ? ' ' : /[−–]/.test(x) ? '-' : x) : c; }).join('');
const NUM = '\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d{1,3}(?:\\.\\d{3})+,\\d+|\\d+(?:[.,]\\d+)?', SIZES = [['trillion|trn|tn|τρισ(?:εκατομμυρι[α-ω]*|\\.)?', 1e12], ['billions?|bln|bn|b|δισ(?:εκατομμυρι[α-ω]*|\\.)?', 1e9], ['millions?|mln|mn|mm|m|εκατ(?:ομμυρι[α-ω]*|\\.)?', 1e6], ['thousand|k|χιλ(?:ιαδ[α-ω]*|\\.)?', 1e3]], NAMED = { 1e6: ['million', 'εκατ.'], 1e9: ['billion', 'δισ.'], 1e12: ['trillion', 'τρισ.'] }, SIZE = SIZES.map(x => x[0]).join('|'), END = '(?![\\p{L}\\d])';
const FOUND = new RegExp(`(?<![\\p{L}\\d.,$€£/-])(?:(?:us|u\\.s\\. ?)?([$€£]) ?(${NUM})(?:[ -]?(${SIZE})${END})?|(${NUM})(?:[ -]?(${SIZE})${END})?(?: ?(%)| (?:(per ?cent|pct|τοισ εκατο)|(basis points?|bps|μοναδεσ βασησ)|(percentage points?|points?|ποσοστιαι[α-ω]* μοναδ[α-ω]*|μοναδεσ)|(cents?|λεπτα)|((?:u\\.?s\\.? )?dollars?|euros?|pounds?|usd|eur|gbp|δολαρι[α-ω]*|ευρω|λιρ[α-ω]*))${END})?)`, 'gu');
const SIGNED = { $: '$', '€': '€', '£': '£' }, signOf = w => (/^(?:e|ευ)/.test(w) ? '€' : /^(?:p|g|λ)/.test(w) ? '£' : '$');
/** "94.9" and "94,9": [the number, how much one step of its last digit is]. */
function worth(s, greek) {
  const both = s.includes(',') && s.includes('.'), last = Math.max(s.lastIndexOf(','), s.lastIndexOf('.')), tail = last < 0 ? 0 : s.length - last - 1, parts = last >= 0 && (both || !(tail === 3 && (s[last] === ',') !== greek) || (greek && s[last] === ',')) && !(tail === 3 && !both && s[last] === (greek ? '.' : ',')); if (!parts) return [+s.replace(/[.,]/g, ''), 1];
  return [+`${s.slice(0, last).replace(/[.,]/g, '')}.${s.slice(last + 1)}`, 10 ** -tail];
}
/** The numbers of a sentence that say how much something is: [{ at, end, raw, v, step, kind: 'money' | 'pct' | 'bps' | 'pts' | 'size' | 'count', sign }]. Years, days, quarters and names of forms are none. */
export function numbers(s) {
  const low = flat(s), greek = /[α-ω]{3}/.test(low), out = []; for (const m of low.matchAll(FOUND)) {
    const raw = m[2] || m[4], big = m[3] || m[5], [n, step] = worth(raw, greek), by = big ? SIZES.find(([w]) => new RegExp(`^(?:${w})$`, 'u').test(big))[1] : 1, end = m.index + m[0].length, kind = m[1] || m[11] ? 'money' : m[6] || m[7] ? 'pct' : m[8] ? 'bps' : m[9] ? 'pts' : m[10] ? 'cents' : big ? 'size' : 'count';
    if (kind === 'count' && (!/^\d{1,3}(?:[.,]\d{3})+$/.test(raw) && !(raw.length > 1 && !/^(?:19|20)\d\d$/.test(raw) && /^ (?:new |more )?(?:stores|shops|employees|people|workers|restaurants|locations|clubs|customers|members|καταστηματα|υπαλληλ|εργαζομεν|ανθρωπ)/.test(low.slice(end))))) continue;
    if (kind === 'pct' && /^ (?:(?:senior |convertible |fixed |unsecured )*notes?|bonds?|debentures)\b/.test(low.slice(end))) continue;
    out.push({ at: m.index, end, raw: s.slice(m.index, end).trim(), v: kind === 'cents' ? n / 100 : n * by, step: kind === 'cents' ? step / 100 : step * by, by, kind: kind === 'cents' ? 'money' : kind, sign: SIGNED[m[1]] || (m[11] ? signOf(m[11]) : ''), cents: kind === 'cents' });
  } return out;
}

/* What a sentence talks about */
/** Lines that a question can ask for and an article does not give as one number, or that go by words which say something else there. */
const ASKED = new Set(['runway', 'due', 'room', 'loanrate', 'float', 'leftbuy', 'newshares', 'adverts', 'rent']), NAMES = ALL.filter(l => !ASKED.has(l.id)), ANY = (re, s) => [...s.matchAll(new RegExp(re.source, 'gu'))];
/** An article says "costs" and "earned" in ways that no question does. */
const TIGHT = { opex: /operating (?:expenses|costs)|\bsg ?& ?a\b|selling,? general|administrative expenses|λειτουργικα εξοδα|εξοδα λειτουργι[α-ω]*/, revenue: /revenues?\b|(?:net )?\bsales\b|turnover|top line|εσοδ[α-ω]*|πωλησ[α-ω]*|τζιρ[α-ω]*|κυκλο[σ]? εργασιων/, netinc: /net (?:income|profits?|loss(?:es)?|earnings)|\bprofits?\b|\bearnings\b(?! call| report| season)|bottom line|\bearned\b|\bmade\b(?= (?:about |around |nearly |almost |over |more than |just )?(?:us)?[$€£]\d[\d.,]*(?: ?(?:trillion|tn|billion|bn|b|million|mln|mn|m))?(?:$|[.,;)]| (?:a year|last|this|per share|from|compared|versus|vs|against|and|but|while|as|during|in (?:the|its|that|20\d\d))\b))|\blost\b|\b(?:a|its|the) loss(?:es)?\b|(?:καθαρ[α-ω]* )?(?:κερδ[α-ω]*|ζημι[α-ω]*)/, cash: /\bcash(?: and (?:cash )?equivalents(?: and [a-z ]*securities)?| pile| on hand| balance)?\b(?! flow| from| dividend)|μετρητ[α-ω]*|ταμειακ[α-ω]* διαθεσιμ[α-ω]*/, eps: /\beps\b|(?:earnings |income |profits? |loss )?(?:per|a) (?:diluted )?share\b|(?:κερδ[α-ω]* )?ανα μετοχη/, divper: /dividends? (?:of|per|for)\b|μερισμα[α-ω]*/, tax: /income tax(?:es)?|tax (?:expense|bill|provision)|φορο[α-ω]* εισοδηματοσ/, shares: /diluted shares|shares outstanding|outstanding shares|share count/, equity: /(?:share|stock)holders'? equity|\bequity\b|ιδι[α-ω]* κεφαλαι[α-ω]*/, staff: /\bemployees\b|\bworkforce\b|\bheadcount\b|υπαλληλ[α-ω]*|εργαζομεν[α-ω]*/, interest: /interest (?:expense|costs?)|τοκ(?:οι|ουσ|ων)/, rd: /\br ?& ?d\b|\br and d\b|research (?:and|&) development|ερευν[α-ω]* (?:και|&|κι) αναπτυξ[α-ω]*/, capex: /cap ?ex\b|capital (?:expenditures?|spending|investments?)|κεφαλαιουχικ[α-ω]* δαπαν[α-ω]*/, assets: /total assets|συνολο (?:του )?ενεργητικου/, netm: /net (?:profit )?margins?|\ba margin of|καθαρ[α-ω]* περιθωρι[α-ω]*/, debt: /\bdebts?\b|\bborrowings\b|χρε(?:οσ|η|ουσ)(?![α-ω])|δανεισμ[α-ω]*/ };
/** "As a percentage of sales" names no sales. */
const SHARE_OF = /(?:as a |% |percent )(?:percentage |percent |share )?of (?:the |its |total |net |our )*(?:sales|revenues?)\b|(?:ωσ ποσοστο|%) (?:επι )?των (?:καθαρων |συνολικων )?(?:πωλησεων|εσοδων)/, AS_A = /as a (?:percentage |percent |share )?of|ωσ ποσοστο/;
/** Where a sentence names a line: [{ at, end, id, line }], none inside another. */
function mentions(low) { const out = []; for (const m of ANY(SHARE_OF, low)) out.push({ at: m.index, end: m.index + m[0].length, id: '' }); for (const l of NAMES) for (const re of TIGHT[l.id] ? [TIGHT[l.id]] : [l.en, l.el]) for (const m of re ? ANY(re, low) : []) { const at = m.index + (/^ /.test(m[0]) ? 1 : 0), end = m.index + m[0].trimEnd().length; if (end - at > 1 && end - at < 60 && !out.some(x => at < x.end && end > x.at)) out.push({ at, end, id: l.id, line: l }); } return out.filter(m => m.id).sort((a, b) => a.at - b.at); }
const UPS = /\b(?:rose|rises?|rising|risen|gr[eo]w(?:s|n|ing)?|growth|increas(?:e|es|ed|ing)|(?<!ma[dk]e |makes |making )up|higher|jump(?:s|ed)?|climb(?:s|ed)?|surg(?:e|es|ed|ing)|soar(?:s|ed)?|gain(?:s|ed)?|expand(?:s|ed)?|expansion|improv(?:es|ed|ement)|widen(?:s|ed)?|rall(?:y|ied)|edged up|ticked up|advanced|doubled|more)\b|αυξ[α-ω]*|ανεβηκ[α-ω]*|ανοδ[α-ω]*|μεγαλωσ[α-ω]*|πανω|περισσοτερ[α-ω]*|υψηλοτερ[α-ω]*/u, DOWNS = /\b(?:f[ae]ll(?:s|en|ing)?|drop(?:s|ped)?|declin(?:e|es|ed|ing)|decreas(?:e|es|ed|ing)|down|lower|shr[aiu]nk|slump(?:s|ed)?|slid|slip(?:s|ped)?|eased?|retreated|weakened|plung(?:e|ed)|sank|tumbl(?:e|ed)|contract(?:ed|ion)|less|narrow(?:s|ed))\b|μειω[α-ω]*|επεσ[α-ω]*|υποχωρησ[α-ω]*|πτωσ[α-ω]*|κατω|λιγοτερ[α-ω]*|χαμηλοτερ[α-ω]*/u;
const FLAT = /\b(?:flat|unchanged|little changed|steady|stable|held level)\b|σταθερ[α-ω]*|αμεταβλητ[α-ω]*/u, TIMES = [[2, /doubled|διπλασια[α-ω]*/], [3, /tripled|τριπλασια[α-ω]*/], [4, /quadrupled|τετραπλασια[α-ω]*/], [0.5, /halved|μισα/]];
const STOCK = /(?:\b(?:shares|stock(?: price)?)\b(?: of [\p{L}' ]+)?|(?:η |την )?μετοχη[ σ])[^.;]{0,20}(?:rose|fell|jump|drop|gain|climb|surg|slid|sank|tumbl|were|traded|closed|ανεβ|επεσ|κερδισ|εχασ|εκλεισ)/u;
const EXPECTED = /^,? (?:(?:that |which )?(?:analysts?|wall street|experts)|(?:was |were |had been |is )?(?:expected|forecast|estimated|projected)|που (?:περιμεν|προβλεπ)|next (?:quarter|year)|(?:analyst |street )?(?:consensus|estimates?|forecasts?|guidance|target)\b)/u, YEARLY = /^[ ,)]*(?:yoy|y\/y|year[- ]over[- ]year|from a year|σε ετησια)/u, CHANGE = /growth|change|μεταβολ|αλλαγ/u, OF_SALES = /^ of (?:the |its |total |net |our )*(?:sales|revenues?)\b|^ (?:των|επι των) (?:καθαρων |συνολικων )?(?:πωλησεων|εσοδων)/u, CURRENCY = { $: ['dollars', 'δολάρια'], '€': ['euros', 'ευρώ'], '£': ['pounds', 'λίρες'] };
const PILE = /^[^.;]{0,50}(?:securities|investments|χρεογραφα|επενδυσεισ)/u, PAPERS = /^(?:(?:total|current|non current|short term|long term) )*(?:marketable (?:debt |equity )?securities|investment securities|investments?|securities available for sale)(?: (?:current|non current|short term|long term))?$/;
/** Words after which an amount is something else than the line before it: "sales rose despite a $25 million charge". */
const BESIDE = /(?:includ(?:es?|ed|ing)|plus|despite|after|before|excluding|net of|due to|because of|thanks to|offset by|hurt by|helped by|driven by|boosted by|acquired|approved|borrowed|παρα|λογω|εξαιτιασ|μαζι με|χαρη σε)(?: [\p{L}'-]+){0,3} ?$/u, LINK = /^(?:in|of|for|from|at|on|as|and|or|with|by|while|compared|versus|vs|than|during|per|to|after|before|because|thanks|despite|through|between|since|until|both|each|against|σε|απο|για|ωσ|μεχρι|κατα|λογω|στισ|το|την|τον|ανα|εναντι|επι)$/u;
const APART = /\b(?:as|while|and|but|because|when|whereas)\b|;|(?:^| )(?:και|ενω|αλλα|οταν|γιατι) /u, HELPED = /(?:led|helped|driven|boosted|lifted|hurt) by (?:the |its |strong |weak )*$|(?:thanks to|despite|besides|except|excluding|χαρη στ[α-ω]*|παρα) (?:the |its |τ[α-ω]+ )?$/u;
const LOST = /\bloss(?:es)?\b|\blost\b|negative|deficit|in the red|ζημι|αρνητικ/, FROM = /(?:\bfrom|\bversus|\bvs\.?|\bagainst|compared (?:with|to)|\bthan(?: the)?|\bαπο|εναντι|σε σχεση με(?: τα)?|σε συγκριση με(?: τα)?)(?: (?:a (?:loss|profit) of|about|around|just|τα|των|το))? ?$/u, BEFORE = /^(?![^.;]{0,12}\b(?:from|than|versus|vs|against|compared|on)\b)[^.;]{0,12}(?:a year (?:ago|earlier|before)|(?:in )?(?:the )?(?:same|prior|previous|year-ago) (?:quarter|period|year)|last year|(?:εναν |ενα )?χρονο (?:πριν|νωριτερα)|περσι|περυσι)/u, BY = /\bby(?: (?:about|around|almost|nearly))? ?$|\bκατα ?$/u, LAST = /^[^.;]{0,12}(?:in |for |of )?(?:the |its )?last (?:fiscal )?year|^[^.;]{0,12}(?:περσι|περυσι)/u;
const LOOSE = /(?:about|around|roughly|nearly|almost|approximately|some|close to|περιπου|σχεδον|γυρω στα) (?:us)?[$€£]?$/u, OVER = /(?:over|more than|above|at least|topped|exceeded|πανω απο|περισσοτερα απο|ξεπερασ[α-ω]*(?: τα)?) (?:us)?[$€£]?$/u, UNDER = /(?:under|less than|below|just shy of|κατω απο|λιγοτερα απο) (?:us)?[$€£]?$/u, OWN_RULES = /\badjusted\b|non-?gaap|\bcore\b|constant[- ]currency|excluding|\borganic|προσαρμοσμεν|αναπροσαρμοσμεν/u, SEQUENCE = /sequential|from the (?:previous|prior|second|first|third|fourth) quarter(?! (?:of )?(?:last|a year))|quarter[- ]over[- ]quarter|\bqoq\b|απο το προηγουμενο τριμηνο/u, AHEAD = /\b(?:expects?|expected|forecasts?|guidance|outlook|analysts?|estimates?|consensus|will|target|projected|next (?:quarter|year))\b|αναμεν[α-ω]*|προβλεπ[α-ω]*|αναλυτ[α-ω]*|εκτιμησ[α-ω]*/u;
const MONTHS = [[9, /nine[- ]months?|thirty-nine weeks|(?:first )?three quarters|εννεαμην/], [6, /six[- ]months?|first half|half[- ]year|twenty-six weeks|εξαμην/], [12, /full[- ]year|fiscal year|for the year|annual|twelve months|in all of|ολο το|ετησι|χρησ[ηε]/], [3, /quarter|three months|thirteen weeks|τριμην/]];
/** Words that go with any line and name no part of a business. */
const GENERAL = new Set(`the a an its their our his her this that these those total net gross operating record quarterly annual yearly strong weak solid reported company company's group overall consolidated diluted basic adjusted non gaap non-gaap and or but while with as at by to of in on for from is was were are be been has had have said says reported reports posted posting generated delivered brought saw recorded showed totaled came reached hit rose grew fell increased decreased declined dropped jumped up down year quarter first second third fourth last same period fiscal months month weeks nine six three thirteen ended ending also effective meanwhile however overall both all more less than over under about around nearly almost some new it they he she we which who whose where when only just very much many most cost costs expense expenses spending january february march april may june july august september october november december end start middle beginning today tuesday monday wednesday thursday friday year-over-year yoy million billion trillion thousand percent per share shares sheet
  ιανουαριο φεβρουαριο μαρτιο απριλιο μαιο ιουνιο ιουλιο αυγουστο σεπτεμβριο οκτωβριο νοεμβριο δεκεμβριο πρωτο δευτερο τριτο τεταρτο περσι περυσι ο η το οι τα τον την τη του τησ των τουσ τισ και με σε απο για στο στη στην στον στα στισ στουσ που ηταν ειναι εχει ειχε συνολικα συνολικεσ καθαρα καθαρεσ λειτουργικα τριμηνο ετοσ χρονοσ εταιρεια εταιρειασ η αυξηθηκαν μειωθηκαν ανεβηκαν επεσαν εφτασαν εκατ δισ δολαρια ευρω ρεκορ ενω`.split(/\s+/));
const WORD = /[\p{L}][\p{L}\d&'-]*/gu, words = low => [...low.matchAll(WORD)].map(m => ({ w: m[0].replace(/'s$/, ''), at: m.index, end: m.index + m[0].length }));

/** Words beside a mention that may name a part of the business: "iPhone" of "iPhone sales", "Europe" of "sales in Europe". */
function parts(s, low, m, own) {
  const all = words(low), near = [], back = all.filter(x => x.end <= m.at), run = []; for (let i = back.length - 1; i >= 0 && run.length < 4; i--) { const x = back[i], next = run[0]?.at ?? m.at; if (!/^(?: |'s |-| & )$/.test(low.slice(x.end, next)) || GENERAL.has(x.w)) break; run.unshift(x); } if (run.length) near.push(run);
  const lead = /^ (?:of|from|in|for|at|σε|απο|στην?|στισ?|στα|τησ|των|του)(?: (?:the|its|την?|τισ?|τα|τουσ))? /u.exec(low.slice(m.end)); if (lead) { const run = []; for (const x of all.filter(x => x.at >= m.end + lead[0].length)) { if (run.length > 3 || !/^(?: | & )?$/.test(low.slice(run.at(-1)?.end ?? m.end + lead[0].length, x.at)) || GENERAL.has(x.w)) break; run.push(x); } if (run.length) near.push(run); }
  return near.map(r => r.filter(x => !own.includes(x.w))).filter(r => r.length).map(r => ({ words: r.map(x => s.slice(x.at, x.end).replace(/['’]s$/, '')), first: r[0].at === 0 }));
}
const proper = p => p.words.some((w, i) => /^\p{Lu}/u.test(w) && !(p.first && i === 0)) || (p.first && /\p{Ll}\p{Lu}|^\p{Lu}{2,}$/u.test(p.words[0]));

/** Every cell of a line as a whole number: [{ v, cell, span, was }]. The unit of a table that says none is '' and `v` then as it stands there. */
function cellsOf(x) {
  const own = x.l.per || x.l.times || x.l.days || (x.l.count && !x.mark), by = own ? { thousands: 1e3, millions: 1e6, '000s': 1e3 }[/\((?:in )?(thousands|millions|000s)\)/i.exec(x.label || '')?.[1].toLowerCase()] || 1 : scale(x.unit);
  return x.spans.flatMap(p => [[p.now, false], [p.was, true]].filter(([c]) => c).map(([c, was]) => ({ v: c.pct ? c.v : c.v * by, cell: c, span: p, was })));
}
/** Is `v` the number of the text? As exact as the text writes it, rounded or cut off, and with "about", "more than" and "less than" taken at their word. */
function close(v, n, how = '') {
  const at = Math.abs(v), off = Math.abs(at - n.v); if (off <= n.step * 0.5 * (1 + 1e-6) + 1e-9 || Math.floor(at / n.step + 1e-6) === Math.round(n.v / n.step)) return true;
  return how === 'about' ? off <= Math.max(n.step, n.v * 0.02) : how === 'over' ? at >= n.v && at < n.v * 1.1 : how === 'under' && at <= n.v && at > n.v * 0.9;
}
const same = (x, v, n, how) => ((!x.unit || x.l.count) && !x.l.per && !x.l.times && !x.mark ? [1, 1e3, 1e6, 1e9].some(k => close(v * k, n, how)) : close(v, n, how));
/** 1 when these words say "more", -1 when "less", 0 when neither or both. */
function turn(s) { const up = UPS.test(s), down = DOWNS.test(s); return up === down ? 0 : up ? 1 : -1; }
/** How far a percentage can be off because the table rounds its numbers: from 9.0 to 8.2 is anything between 7.9% and 9.9% less. */
const blur = p => { const u = Math.max(...[p.now, p.was].map(c => 10 ** -(/\.(\d+)/.exec(c.s || '')?.[1].length || 0))); return (50 * u * (Math.abs(p.now.v) + Math.abs(p.was.v))) / p.was.v ** 2; };
/** Three digits that are no round number. Only then does the same number at another place mean something. */
const exact = n => String(Math.round(n.v / n.step)).replace(/0+$/, '').length > 2;

const kept = new WeakMap();
/** The sentences of a report that have numbers, and the cells of its tables. Read once. */
function store(doc) {
  if (!kept.has(doc)) kept.set(doc, { said: texts(doc).map(x => ({ ...x, n: numbers(x.s), low: ` ${fold(x.s)} ` })).filter(x => x.n.length), cells: linesOf(doc).flatMap(r => r.cells.map(c => ({ r, c, v: c.pct ? c.v : c.v * scale(r.unit) }))) });
  return kept.get(doc);
}
/** The text without the company's own name, letter for letter as long: the "Target" of "Target sales rose" is no aim. */
const nameless = (s, low, own) => words(low).reduce((a, x) => (own.includes(x.w) && /^\p{Lu}/u.test(s.slice(x.at)) ? a.slice(0, x.at) + '_'.repeat(x.end - x.at) + a.slice(x.end) : a), low);
const stem = w => fold(w).replace(/(?:'s|ings?|ed|es|s)$/, '');
const split = text => String(text).split(/\n+/).flatMap(p => sentences(p.replace(/\s+/g, ' ').replace(/\*\*|__|`/g, '').replace(/^[\s•*#>-]+/, '').trim())).filter(Boolean);

/**
 * What a report says to each number of a text: { list: [{ s, marks: [{ at, end, raw, how, say, from, quote }] }], count: { ok, off, else, none }, el }.
 * how: 'ok' the report has it so, 'off' the report has something else there, 'else' the number stands in the report, at another line or without a word of this sentence, 'none' the page did not find it.
 */
export function check(text, doc) {
  const el = /[α-ω]{3}/.test(flat(text)), t = (en, gr) => (el ? gr : en), coins = coin(doc), own = words(flat(doc.company || '')).map(x => x.w).filter(w => w.length > 1), list = [], count = { ok: 0, off: 0, else: 0, none: 0 };
  let last = null;
  for (const s of split(text)) {
    const low = flat(s), rest = nameless(s, low, own), nums = numbers(s), names = mentions(low), found = new Map(), used = new Set(), marks = []; let carry = null; const add = (at, end, r) => { count[r.how]++; marks.push({ at, end, raw: s.slice(at, end), ...r }); };
    /** Where the number before this one ends, or the sentence begins. */
    const since = n => nums.filter(y => y.end <= n.at).at(-1)?.end || 0;
    for (const n of nums) add(n.at, n.end, verdict(n));
    for (const [i, m] of names.entries()) if (!used.has(m)) { const stop = Math.min(names[i + 1]?.at ?? low.length, nums.find(n => n.at >= m.end)?.at ?? low.length, m.end + 40), r = drift(m, low.slice(m.end, stop)); if (r) add(m.at, m.end + r.end, r); }
    if (marks.length) list.push({ s, marks: marks.sort((a, b) => a.at - b.at) });

    /** The line that a name means: { x, lost, maybe }. `lost` is the name of a part that the report does not have, `maybe` a word that could be one. */
    function lineOf(m) {
      if (found.has(m)) return found.get(m);
      const q = asks(m.line, m.id); let out = null, lost = '', maybe = '';
      for (const p of parts(s, low, m, own)) { const x = part(p.words, q) || (p.words.length > 1 && (part(p.words.slice(1), q) || part(p.words.slice(0, -1), q))); if (x) { out = { x }; break; } maybe ||= p.words.join(' '); if (proper(p)) lost ||= p.words.join(' '); }
      if (!out) { const x = lost ? null : take(m.id, doc); out = { x: x?.spans.length ? x : null, lost, maybe }; }
      found.set(m, out); return out;
    }
    function asks(line, id) { return { line, id, text: low, el, words: [] }; }
    function part(l, q) { const x = named(l.map(w => GREEK.find(([re]) => re.test(flat(w)))?.[1] || w), q, doc); return x?.spans.length ? x : null; }
    /** The name that a number belongs to: the one before it, or one that follows at once, as in "$1.2 billion in sales". */
    function nameOf(n) {
      const before = names.filter(m => m.end <= n.at).at(-1), after = names.find(m => m.at >= n.end && m.at - n.end < 45), gap = after ? low.slice(n.end, after.at) : '';
      if (shareOf(n)) return before || null; const joined = after && /^(?:,? ?(?:or )?|(?: ?(?:in|of|for|σε|απο))?(?: [\p{L}\d&'-]+){0,3} )$/u.test(gap) && !/ (?:and|while|but|to|from|και|ενω) /.test(gap);
      if (joined && (!before || after.id === 'eps' || /^ (?:in|of|σε) /.test(gap) || /[,;]/.test(low.slice(before.end, n.at)))) return after;
      return before || names[0] || null;
    }
    /** What a number belongs to by the words right after it: { x } the part in "a 17.8% jump in services", { other } the thing in "a $25 million charge" or "a 12% jump in online orders". */
    function thingAfter(n) {
      const tail = low.slice(n.end), next = /^ ([\p{L}][\p{L}'-]*)/u.exec(tail)?.[1] || '', lead = /^(?: ([\p{L}'-]+))? (?:in|of|for|σε|στ[α-ω]+) (?:the |its |their |τ[α-ω]+ )?/u.exec(tail); if (!next || shareOf(n) || names.some(m => m.at >= n.end && m.at - n.end < 2)) return {};
      if (lead && (!lead[1] || turn(lead[1]))) { const from = n.end + lead[0].length, run = []; for (const x of words(low).filter(x => x.at >= from)) { if (run.length > 2 || GENERAL.has(x.w) || names.some(m => x.at < m.end && x.end > m.at) || !/^ ?$/.test(low.slice(run.at(-1)?.end ?? from, x.at))) break; run.push(x); } const m = names.find(y => y.at >= from && y.at <= (run.at(-1)?.end ?? from) + 1); if (m) return {}; for (let k = run.length; k; k--) { const x = part(run.slice(0, k).map(y => s.slice(y.at, y.end)), asks(null, '')); if (x) return { x }; } return { other: lead[1] && run.length ? run.map(y => s.slice(y.at, y.end)).join(' ') : '' }; }
      return { other: GENERAL.has(next) || LINK.test(next) || turn(next) || /(?:ing|ed|ly)$/.test(next) ? '' : s.slice(n.end + 1, n.end + 1 + next.length) };
    }
    /** Is the amount something else than the line that the sentence names? Then a difference says nothing. */
    function beside(n, m, after) { const from = since(n), mine = low.slice(Math.max(from, m && m.end <= n.at ? m.end : 0), n.at), of = /([\p{L}-]+) of (?:(?:about|over|nearly|around|almost) )?(?:us)?$/u.exec(mine)?.[1]; return Boolean(after.other) || BESIDE.test(mine) || (of && !GENERAL.has(of) && !turn(of)) || (m && m.at >= n.end && !adjoins(n, m)); }
    function adjoins(n, m) { return m.at - n.end < 45 && !/[,;]| (?:which|that|and|but) /.test(low.slice(n.end, m.at)); }
    /** The parts of the business that a sentence names before a number, the nearest first, and only up to the number before it. */
    function* partsBefore(n) {
      const from = since(n), run = words(low).filter(x => x.at >= from && x.end <= n.at && !GENERAL.has(x.w) && !own.includes(x.w) && !turn(x.w) && !names.some(m => x.at < m.end && x.end > m.at));
      const m = names.filter(y => y.end <= n.at).at(-1), q = asks(m?.line || null, m?.id || '');
      for (let i = run.length - 1; i >= 0; i--) for (let k = Math.min(3, i + 1); k; k--) { const l = run.slice(i - k + 1, i + 1).map(x => s.slice(x.at, x.end)), x = part(l, q); if (x) { yield { x, at: run[i - k + 1].at, end: run[i].end }; i -= k - 1; break; } if (k === 1 && /^\p{Lu}/u.test(l[0]) && run[i].at > 0) yield { x: null, lost: l[0] }; }
    }
    /** "Kitchen was the fastest growing part, with sales up 4%": the part that the sales belong to, though it does not stand beside them. */
    function subject(m, near) { const { x, lost, maybe } = lineOf(m); return !x || x.part || lost || maybe ? null : near.find(y => y.x?.part && y.end <= m.at && !APART.test(low.slice(y.end, m.at)) && !HELPED.test(low.slice(0, y.at))); }
    function verdict(n) {
      const m = nameOf(n), it = !m && !carry && /^(?:that|it|this|αυτ)/.test(low) && last; if (m) last = m; const no = aside(n); if (no) { if (m) used.add(m); return no; }
      const near = [...partsBefore(n)], after = thingAfter(n), loose = beside(n, m, after), whose = after.x ? after : m && subject(m, near); if (m && !loose) used.add(m);
      /* "South sales rose 5.9% to $402.9 million": the second number belongs to the part of the first, unless a new name stands between them. */
      const same = m && carry?.m === m && !near.length && carry.got.x?.part && !lineOf(m).x?.part, got = whose ? { x: whose.x } : same ? carry.got : m ? lineOf(m) : near[0] || carry?.got || { x: it ? take(it.id, doc) : null };
      const settled = ofSales(n, got.x) || pile(n, m); if (settled) { carry = { m, got }; return settled; }
      /* The line that its name means comes first. Then the parts that stand before the number, and the other names of its half of the sentence. */
      const tries = [[m, got.x], ...(same ? [[m, lineOf(m).x]] : []), ...near.map(y => [m, y.x]), ...names.filter(y => !whose && y !== m && y.at >= since(n) && y.end <= n.at).map(y => [y, lineOf(y).x])].filter(([, x]) => x?.spans.length); let r = null;
      for (const [y, x] of tries) { const z = judge(n, y, x); if (z?.how === 'ok') { carry = { m, got: { x } }; return z; } r ||= z; } carry = { m, got };
      const said = quoted(n, m); if (said && said.how !== 'else') return said;
      if (r && !got.maybe && !loose) return exact(n) && !r.known ? { ...r, say: [r.say, elsewhere(n)?.say].filter(Boolean).join(' ') } : r;
      return elsewhere(n) || said || { how: 'none', say: got.lost || got.maybe ? t(`The page found no line called “${got.lost || got.maybe}”, and not this number in the report.`, `Η σελίδα δεν βρήκε γραμμή που να λέγεται «${got.lost || got.maybe}», ούτε αυτόν τον αριθμό στην έκθεση.`) : t('The page did not find this number in the report.', 'Η σελίδα δεν βρήκε αυτόν τον αριθμό στην έκθεση.') };
    }
    /** What no report can settle: what somebody expected, the price of the share, another currency, another year. */
    function aside(n) {
      const mine = rest.slice(since(n), n.at), tail = rest.slice(n.end), none = say => ({ how: 'none', say });
      if (AHEAD.test(mine) || EXPECTED.test(tail)) return none(t('This is what somebody expected. A report has what happened.', 'Αυτό είναι το τι περίμενε κάποιος. Μια έκθεση έχει τι έγινε.'));
      if (n.sign && CURRENCY[coins] && n.sign !== coins) return none(t(`The text counts in ${CURRENCY[n.sign][0]} and the report in ${CURRENCY[coins][0]}.`, `Το κείμενο μετράει σε ${CURRENCY[n.sign][1]} και η έκθεση σε ${CURRENCY[coins][1]}.`));
      if (n.kind === 'pct' && STOCK.test(mine.slice(-60))) return none(t('A report does not say how the price of the share moved.', 'Μια έκθεση δεν λέει πώς κινήθηκε η τιμή της μετοχής.'));
      if (n.kind === 'pct' && SEQUENCE.test(low)) return none(t('A report holds a quarter against the same one a year before, not against the last one.', 'Μια έκθεση συγκρίνει ένα τρίμηνο με το ίδιο τρίμηνο του προηγούμενου χρόνου, όχι με το αμέσως προηγούμενο.'));
      const years = [...low.matchAll(/(?<![\d.,$€£])20\d\d(?![\d,.]\d|\d)/g)].map(y => +y[0]), have = store(doc).cells.map(y => y.c.col.year).filter(Boolean); if (years.length && have.length && years.every(y => y < Math.min(...have) - 1 || y > Math.max(...have) + 1)) return none(t(`The text speaks of ${years[0]}, and the report has ${[...new Set(have)].sort().join(', ')}.`, `Το κείμενο μιλάει για το ${years[0]}, και η έκθεση έχει ${[...new Set(have)].sort().join(', ')}.`));
      return null;
    }
    /** A number of the text against one line of the report, or null when the two are not of one kind. */
    function judge(n, m, x) {
      const want = MONTHS.find(([, re]) => re.test(low))?.[0] || 0, spans = [...x.spans].sort((a, b) => (b.months === want) - (a.months === want)), p = spans[0], pct = Boolean(p.now.pct), how = LOOSE.test(low.slice(0, n.at + 1)) ? 'about' : OVER.test(low.slice(0, n.at + 1)) ? 'over' : UNDER.test(low.slice(0, n.at + 1)) ? 'under' : '';
      const near = low.slice(Math.max(m ? Math.min(m.at, n.at) : 0, n.at - 70), n.end + 28), lately = turn(low.slice(since(n), n.at)), adjusted = OWN_RULES.test(low.slice(Math.max(0, Math.min(m?.at ?? n.at, n.at) - 25), n.end + 25)), out = (good, say, span = p, known = true) => ({ how: good ? 'ok' : adjusted ? 'none' : 'off', say: good || !adjusted ? say : `${t('The text speaks of an adjusted number, and those follow the company’s own rules.', 'Το κείμενο μιλάει για προσαρμοσμένο αριθμό, και αυτοί ακολουθούν κανόνες της ίδιας της εταιρείας.')} ${say.replace(/^(?:The report has another number|Η έκθεση έχει άλλον αριθμό)\. /, '')}`, from: source(x, span, el), known });
      if (n.kind === 'pct' && !pct) return growth();
      if (n.kind === 'bps' || n.kind === 'pts') { if (!pct || !p.was) return null; const by = moved(p.now, p.was).by, k = n.kind === 'bps' ? 0.01 : 1; return out(Math.abs(Math.abs(by) - n.v * k) <= Math.max(n.step * k, 0.06) && by * (lately || turn(near)) >= 0, went(x, p)); }
      if ((n.kind === 'pct') !== pct || (n.kind === 'count' && !x.l.count) || (n.kind === 'money' && x.l.count)) return null;
      const head = low.slice(0, n.at), all = cellsOf({ ...x, spans }), say = worded(x, n), kilo = y => { const k = x.l.count && !x.mark && n.by >= 1e6 ? [1e3, 1e6].find(k => close(y.v * k, n, how)) : 0; return k ? (k === 1e3 ? t(' thousand', ' χιλιάδες') : t(' million', ' εκατομμύρια')) : ''; }, tell = y => `${title(x, el)}: ${say(y.cell)}${kilo(y)} ${at(y.cell.col, el)}.`;
      if (BY.test(head) && turn(near) && p.was) { const by = all[0].v - all[1].v; return out(same(x, by, n, how) && by * turn(near) > 0, went(x, p)); }
      const old = FROM.test(head) || BEFORE.test(low.slice(n.end)), fits = all.filter(y => same(x, y.v, n, how)), hit = fits.find(y => y.was === old) || fits[0], either = old && !FROM.test(head) && hit?.cell.col.months === 12 && LAST.test(low.slice(n.end));
      const lost = LOST.test(near), none = lost && all[0].v > 0 && ['netinc', 'opinc', 'eps'].includes(x.l.id); if (!hit) return out(false, `${none ? t('The report has no loss there.', 'Η έκθεση δεν έχει ζημιά εκεί.') : t('The report has another number.', 'Η έκθεση έχει άλλον αριθμό.')} ${tell(all.find(y => y.was === old) || all[0])}`, p, false);
      if (x.l.gain && hit.v < 0 && !lost) return out(false, `${t('It is a loss.', 'Είναι ζημιά.')} ${tell(hit)}`, hit.span); if (none && hit.v > 0) return out(false, `${t('It is no loss.', 'Δεν είναι ζημιά.')} ${tell(hit)}`, hit.span);
      if (hit.was !== old && !either) return out(false, `${old ? t('That is the number of now.', 'Αυτός είναι ο τωρινός αριθμός.') : t('That is the number of the time before.', 'Αυτός είναι ο αριθμός της προηγούμενης περιόδου.')} ${both(x, hit.span, say)}`, hit.span);
      if (want && hit.span.months && hit.span.months !== want && all.some(y => y.span.months === want)) return out(false, `${t('It is the number of another length of time.', 'Είναι ο αριθμός άλλου διαστήματος.')} ${tell(hit)}`, hit.span);
      const way = old || !m || lost ? 0 : turn(low.slice(Math.max(m.end, since(n)), n.at).replace(/fell short/, '')); if (way && hit.span.was && moved(hit.span.now, hit.span.was).by * way < 0) return out(false, `${t('The number is right, the direction is not.', 'Ο αριθμός είναι σωστός, η κατεύθυνση όχι.')} ${went(x, hit.span, n)}`, hit.span);
      return out(true, tell(hit), hit.span);

      function growth() {
        const sign = /[+-]$/.exec(low.slice(0, n.at))?.[0], way = lately || turn(near) || (sign === '+' ? 1 : sign === '-' ? -1 : 0); if (!way && !CHANGE.test(near) && !YEARLY.test(low.slice(n.end))) return null;
        const l = spans.filter(y => y.was).map(y => ({ p: y, by: moved(y.now, y.was) })).filter(y => y.by.share != null); if (!l.length) return null;
        const size = y => close(y.by.share * 100, n, how) || Math.abs(Math.abs(y.by.share * 100) - n.v) <= n.step / 2 + blur(y.p), hit = l.find(size) || l[0]; return out(size(hit) && (!way || hit.by.by * way > 0), went(x, hit.p), hit.p, size(hit));
      }
    }
    /** "29.5% of sales", and the numbers that go on from there: "Products made up 72% of revenue and Services 28%". */
    function shareOf(n) { return n.kind === 'pct' && (OF_SALES.test(low.slice(n.end)) || (SHARE_OF.test(low.slice(0, n.at)) && (AS_A.test(low.slice(0, n.at)) || !turn(low.slice(since(n), n.at))))); }
    function ofSales(n, x) {
      if (!x || x.l.id === 'revenue' || x.spans[0].now.pct || !shareOf(n)) return null; const all = take('revenue', doc); if (!all?.spans.length) return null;
      const l = x.spans.flatMap(p => { const y = all.spans.find(z => z.months === p.months); return y ? [[p, y, 'now'], ...(p.was && y.was ? [[p, y, 'was']] : [])] : []; }).map(([p, y, k]) => ({ p, k, a: p[k], b: y[k], v: Math.abs((p[k].v * scale(x.unit)) / (y[k].v * scale(all.unit))) * 100 })), hit = l.find(y => close(y.v, n)) || l[0]; if (!hit) return null;
      const good = close(hit.v, n), num = v => v.toLocaleString(el ? 'el-GR' : 'en-US', { maximumFractionDigits: 1 }), a = value(x, coins, el)(hit.a), b = value(all, coins, el)(hit.b); return { how: good ? 'ok' : 'off', say: t(`${title(x, el)}: ${num(hit.v)}% of the sales, which is ${a} of ${b}, ${at(hit.a.col, el)}.`, `${title(x, el)}: ${num(hit.v)}% των πωλήσεων, δηλαδή ${a} στα ${b}, ${at(hit.a.col, el)}.`), from: source(x, hit.p, el) };
    }
    /** "$1.3 billion in cash and marketable securities": two or more lines of the balance sheet together. */
    function pile(n, m) {
      if (m?.id !== 'cash' || n.kind === 'pct' || !PILE.test(low.slice(m.at, m.end + 60))) return null; const x = take('cash', doc), p = x?.spans[0]; if (!p) return null; const lead = value(x, coins, el), one = p.now.v * scale(x.unit);
      const rows = linesOf(doc).filter(r => r.kind === 'balance' && PAPERS.test(r.name)).map(r => ({ r, c: r.cells.find(c => c.col.end === p.now.col.end && c.col.year === p.now.col.year) })).filter(y => y.c), sums = [rows.slice(0, 1), rows].map(l => ({ l, v: one + l.reduce((a, y) => a + y.c.v * scale(y.r.unit), 0) })); if (!rows.length) return null;
      const hit = sums.find(y => close(y.v, n, LOOSE.test(low.slice(0, n.at + 1)) ? 'about' : OVER.test(low.slice(0, n.at + 1)) ? 'over' : '')), y = hit || sums[1], put = v => lead({ v: v / scale(x.unit), pct: false }); return { how: hit ? 'ok' : 'off', say: `${title(x, el)} ${lead(p.now)}, ${y.l.map(z => `${el ? `«${z.r.label}»` : `“${z.r.label}”`} ${put(z.c.v * scale(z.r.unit))}`).join(', ')}. ${t('Together', 'Μαζί')} ${put(y.v)}, ${at(p.now.col, el)}.` };
    }
    /** "Sales fell", "sales were flat, "sales more than doubled": a claim without a number. */
    function drift(m, after) {
      if (AHEAD.test(rest)) return null; const up = UPS.exec(after), down = DOWNS.exec(after), flat = FLAT.exec(after), times = TIMES.map(([k, re]) => [k, re.exec(after)]).find(y => y[1]), first = [times?.[1], flat, up, down].filter(Boolean).sort((a, b) => a.index - b.index)[0]; if (!first) return null;
      const { x, maybe, lost } = lineOf(m), p = x?.spans[0]; if (!p?.was || maybe || lost) return null; const { by, share } = moved(p.now, p.was), k = times?.[1] && p.was.v ? p.now.v / p.was.v : 0; if ((times || flat) && share == null) return null;
      const good = times ? (times[0] < 1 ? k > 0 && k < 0.55 : k >= times[0] * 0.95) : first === flat ? Math.abs(share) < 0.015 : by * (first === up ? 1 : -1) > 0; return { how: good ? 'ok' : 'off', say: went(x, p), from: source(x, p, el), end: (times?.[1] || first).index + (times?.[1] || first)[0].length };
    }
    /** A sentence of the report with the same number. It settles the matter only when the two share a word beside the name of the line. */
    function quoted(n, m) {
      const kind = y => (y.kind === 'size' || y.kind === 'count' ? 'money' : y.kind), l = store(doc).said.filter(x => x.n.some(y => kind(y) === kind(n) && close(y.v, n) && y.step <= n.step * 1.001)); if (!l.length) return null;
      const line = m && n.kind !== 'count' ? words(low.slice(m.at, m.end)).map(x => stem(x.w)) : [], about = words(low).map(x => x.w).filter(w => w.length > 3 && !GENERAL.has(w)).map(stem).filter(w => w.length > 2 && !line.includes(w)), best = l.map(x => ({ x, hits: about.filter(w => x.low.includes(` ${w}`)).length })).sort((a, b) => b.hits - a.hits)[0]; if (!best.hits && !exact(n)) return null;
      const mine = turn(low.slice(Math.max(0, n.at - 40), n.end)), its = turn(flat(best.x.s)); if (best.hits && n.kind === 'pct' && mine * its < 0) return { how: 'off', say: t('A sentence of the report has the number with the other direction.', 'Μια πρόταση της έκθεσης έχει τον αριθμό με την αντίθετη κατεύθυνση.'), quote: { s: best.x.s, head: best.x.head } };
      return { how: best.hits ? 'ok' : 'else', say: best.hits ? t('A sentence of the report has it.', 'Το λέει μια πρόταση της έκθεσης.') : t('A sentence of the report has this number. Compare what it is about.', 'Μια πρόταση της έκθεσης έχει αυτόν τον αριθμό. Σύγκρινε για τι μιλάει.'), quote: { s: best.x.s, head: best.x.head } };
    }
    function elsewhere(n) { if (!exact(n) || !/^(?:money|size|pct|count)$/.test(n.kind)) return null; const y = store(doc).cells.find(z => Boolean(z.c.pct) === (n.kind === 'pct') && close(z.v, n)); return y ? { how: 'else', say: t(`The report has this number at “${y.r.label}”, ${at(y.c.col, false)}.`, `Η έκθεση έχει αυτόν τον αριθμό στη γραμμή «${y.r.label}», ${at(y.c.col, true)}.`) } : null; }
  }
  return { list, count, el };

  function both(x, p, say) { return `${title(x, el)}: ${say(p.now)} ${at(p.now.col, el)}${p.was ? `${t(', and', ', και')} ${say(p.was)} ${at(p.was.col, el)}` : ''}.`; }
  /** The number of the report, written as exactly as the text writes its own: "$1,204.6 million" beside "$1,204.9 million", where "$1.2 billion" would hide the difference. */
  function worded(x, n) {
    const say = value(x, coins, el), digits = n && Math.max(0, Math.round(-Math.log10(n.step / n.by))), word = n && NAMED[n.by]?.[el ? 1 : 0]; if (!word || !scale(x.unit) || x.l.count || x.l.per || digits < 1) return say;
    return cell => { const v = Math.abs(cell.v * scale(x.unit)); return cell.pct || cell.v < 0 || v < 1e9 || v < n.by || (n.by > 1e6 && digits < 3) ? say(cell) : `${el ? '' : coins}${(v / n.by).toLocaleString(el ? 'el-GR' : 'en-US', { maximumFractionDigits: digits })} ${word}${el && CURRENCY[coins] ? ` ${CURRENCY[coins][1]}` : ''}`; };
  }
  function went(x, p, like) {
    const say = worded(x, like), { by, share } = moved(p.now, p.was), n = (v, d) => Math.abs(v).toLocaleString(el ? 'el-GR' : 'en-US', { maximumFractionDigits: d }), much = p.now.pct ? `${n(by, 2)} ${t('points', 'μονάδες')}` : share == null ? '' : `${n(share * 100, 1)}%`;
    return `${title(x, el)}: ${t(`from ${say(p.was)} to ${say(p.now)}`, `από ${say(p.was)} σε ${say(p.now)}`)}${much && by ? `, ${much} ${by > 0 ? t('more', 'πάνω') : t('less', 'κάτω')}` : ''}, ${at(p.now.col, el)}.`;
  }
}
/** Is this a text to check, and no phrase or question? It has a number that says how much, beside the name of a line, or it is long. */
export function isClaim(text) {
  const s = String(text).trim(), low = flat(s), n = numbers(s).length; if (!n || /[?;]$/.test(s) || /^(?:how|what|which|when|why|who|did|does|do|is|are|was|were|ποσ|τι |ποι|ποτε|γιατι|πωσ )/.test(low)) return false;
  return n > 2 || s.length > 200 || (low.split(/\s+/).length > 3 && mentions(low).length > 0);
}
