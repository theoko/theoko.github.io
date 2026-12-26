// Who wrote it and when: "papers by Yann LeCun from 2015 to 2018". Takes both out of a sentence, reads the days of a manifest, and tells whether a name is the one that was asked for. No DOM.
import { plain } from '../assets/lib/alike.js'; import { dayOf as theDay } from '../assets/lib/day.js';
import { EL, EN, MONTHS, NAMES, naming } from './question.js';

const rule = re => new RegExp(re.replace(/ς/g, 'σ'), 'ud'), pad = n => String(n).padStart(2, '0'), DAY = 864e5;
const first = (y, m) => `${y}-${pad(m || 1)}-01`, final = (y, m) => new Date(Date.UTC(y, m || 12, 0)).toISOString().slice(0, 10);
/** A day of a manifest as YYYY-MM-DD: "2015" is the first day of that year, or its last one when `end` is set. Null when it is no day from 1900 to 2099. */
export function dayOf(v, end = false) {
  const m = /^((?:19|20)\d\d)(?:-(\d\d)(?:-(\d\d))?)?$/.exec(String(v ?? '').trim()); if (!m) return null; const [, y, mo, d] = m; if (mo && (+mo < 1 || +mo > 12)) return null; if (!d) return end ? final(+y, +mo) : first(+y, +mo);
  const s = `${y}-${mo}-${d}`, t = new Date(s + 'T00:00Z'); return !Number.isNaN(+t) && t.toISOString().slice(0, 10) === s ? s : null;
}
/** Days from the first one until now, as many as a search has to go back. */
export const back = (day, now = Date.now()) => Math.max(1, Math.ceil((now - Date.parse(day + 'T00:00Z')) / DAY));
/** Whether a date lies outside the days that were asked for. A source that knows only the year is taken at its word. */
export const outside = (date, { from, until } = {}) => { if (!date) return false; const n = date.length; return (!!from && date < from.slice(0, n)) || (!!until && date.slice(0, 10) > until.slice(0, n)); };

// ---------- what a sentence asks for ----------
const ASK = '(?:(?:please|hey|hi|ok|and|so) )*(?:(?:can|could|would) you )?(?:please )?(?:i(?: a|’|\')?m (?:looking|searching) for |i (?:want|need|would like)(?: to (?:know|see|read|find))? |(?:show|find|get|give|search|look)(?: (?:me|us|up|out|for))* )?(?:(?:the|any|some|all|every|latest|newest|recent|new|best|good|top|most|cited|famous|other|first|early) )*', GR = '(?:(?:θελω|βρες|δειξε|ψαξε|φερε|δωσε)(?: μου)? )?(?:(?:τις|τα|τους|οι|ολες|ολα|τελευταιες|τελευταια|προσφατες|προσφατα|νεες|νεα|καλυτερες|καλυτερα) )*';
const PLACE = '(?:(?<p>github|hacker ?news|hn|bluesky) )?', KIND = '(?<k>papers?|publications?|preprints?|studies|research|(?:scientific |research )?articles?|works?|writings?|books?|essays?|talks?|lectures?|posts?|stories|threads?|submissions|repos|repository|repositories|(?:open[ -]source )?projects?|code|software)', ELKIND = '(?<k>εργασιες|δημοσιευσεις|μελετες|ερευνες|αρθρα|βιβλια|ομιλιες|αναρτησεις|αποθετηρια)', DID = '(?: (?:that (?:are|were) |which (?:are|were) )?(?:written|published|made|posted|created|released|authored))?', ON = '(?: (?:about|on|regarding|concerning) (?<x>.+))?', LATIN = "@?[a-z][a-z0-9 .'’&_-]*?";
/** Words that ask for something with a date: at the start ("papers on sleep"), or at the end ("nvidia news"). */
const DATED = [`^${ASK}${PLACE}(?:${KIND.replace('?<k>', '?:')}|news|headlines|(?:news |press |media )?coverage|questions|discussions|comments|reports|reviews)(?= (?:about|on|of|by|from|for|with|regarding|concerning|that|which|published|written)(?: |$)|$)`, `^${GR}(?:${ELKIND.replace('?<k>', '?:')}|νεα|ειδησεις|συζητησεις|ερωτησεις)(?= |$)`, ' (?:papers|studies|research|publications|articles|preprints|news|headlines|posts|repos|repositories)$'].map(rule), asks = f => DATED.some(re => re.test(f));

// ---------- when ----------
const MONTH = n => `(?:(?<m${n}>${EN}|(?:${EL})\\p{L}*)(?: of| του)?,? )`, YEAR = n => `(?<y${n}>(?:19|20)\\d\\d)`, WHEN = n => `(?:the )?(?:year |(?:το|τον|τη|την|του|τησ) )?(?:ετοσ )?(?:early |late |mid )?${MONTH(n)}?${YEAR(n)}`;
const MADE = '(?:,? (?:that (?:were|was) |which (?:were|was) )?(?<made>published|written|made|posted|released|created|dated)| που (?:δημοσιευτηκαν|γραφτηκαν|βγηκαν|εγιναν)| (?<gr>δημοσιευμενεσ|δημοσιευμενα|γραμμενεσ|γραμμενα))?', END = '(?=$| (?:about|on|regarding|concerning|by|for|για|σχετικα με|πανω σε|γυρω απο) )';
const TIMES = [
  ['range', `${MADE},? (?:from|since|between|απο|μεταξυ|αναμεσα σε|αναμεσα)(?: στο| στον| στη)? ${WHEN(1)} ?(?:to|and|until|till|through|up to|-|–|εωσ|μεχρι|ωσ|και|στο)(?: και)? ?${WHEN(2)}${END}`],
  ['range', `${MADE},? (?:from|between|απο|μεταξυ)(?: τον| τη)? (?<m1>${EN}|(?:${EL})\\p{L}*) (?:to|and|until|till|through|εωσ|μεχρι|ωσ|και) (?:τον |τη )?${MONTH(2)}${YEAR(2)}${END}`],
  ['bare', `${MADE},? \\(?${YEAR(1)} ?[-–] ?${YEAR(2)}\\)?${END}`],
  ['decade', `${MADE},? (?:in|from|during|of) the (?:(?:early|late|mid)[- ])?(?<t>(?:19|20)?\\d0)(?:'|’)?s${END}`], ['decade', `${MADE},? (?:απο )?(?:τη |την |στη |στην |τησ )?δεκαετια (?:του )?['’]?(?<t>(?:19|20)?\\d0)${END}`],
  ['before', `${MADE},? (?:before|prior to|πριν(?: απο)?) ${WHEN(1)}${END}`], ['until', `${MADE},? (?:until|till|up to|no later than|by the end of|μεχρι(?: και)?|εωσ(?: και)?|ωσ(?: και)?)(?: το τελοσ του)? ${WHEN(1)}${END}`],
  ['in', `${MADE},? (?:in|during|of|for|σε|το|τον|του|στο|στα)(?: το)? ${WHEN(1)}${END}`],
].map(([k, re]) => [k, rule(re)]);
const monthOf = m => (m ? MONTHS.findIndex(([en, el]) => m.startsWith(en) || new RegExp(`^(?:${el})`, 'u').test(m)) + 1 : 0), named = (y, m) => (m ? `${NAMES[m - 1]} ${y}` : String(y));
/**
 * Between which days: "from 2015 to 2018", "before 2016", "published in 2020", «από το 2010 έως το 2015». Returns { rest, days, start, until, said }, or null.
 * A year alone says when something came out only behind words such as “papers”, because "elections in 2019" can be about that year.
 */
export function between(s, flat, now) {
  const f = flat(s), today = theDay(now); for (const [kind, re] of TIMES) {
    const m = re.exec(f); if (!m || !m.index) continue; const G = m.groups, before = s.slice(0, m.index).trim(), after = s.slice(m.index + m[0].length).trim(), lead = asks(flat(before)); if (after && !lead) continue; const rest = `${before} ${after}`.trim(), made = !!(G.made || G.gr || / που /.test(m[0])); if (!naming(flat(rest)).length) continue;
    let y1 = +G.y1 || 0, y2 = +G.y2 || 0; const m1 = monthOf(G.m1), m2 = monthOf(G.m2); let start = null, until = null, said = '';
    if (kind === 'range' || kind === 'bare') { if (!y1) y1 = m1 > m2 ? y2 - 1 : y2; if (kind === 'bare' && !made && (y1 < 1990 || (!lead && (y2 - y1 < 2 || naming(flat(rest)).length < 2)))) continue; start = first(y1, m1); until = final(y2, m2); if (start > until) { if (m1 || m2) continue; [y1, y2] = [y2, y1]; start = first(y1); until = final(y2); } said = `from ${named(y1, m1)} to ${named(y2, m2)}`; }
    else if (kind === 'decade') { if (!lead && !made) continue; const t = +G.t, y = t > 99 ? t : t > 20 ? 1900 + t : 2000 + t; start = first(y); until = final(y + 9); said = `from the ${y}s`; }
    else if (kind === 'before') { until = new Date(Date.parse(first(y1, m1) + 'T00:00Z') - DAY).toISOString().slice(0, 10); said = `from before ${named(y1, m1)}`; } else if (kind === 'until') { until = final(y1, m1); said = `until ${named(y1, m1)}`; }
    else { if ((!lead && !made) || / (?:απο|μετα|since|from|after|εωσ|μεχρι|πριν)$/.test(flat(before))) continue; start = first(y1, m1); until = final(y1, m1); said = `published in ${named(y1, m1)}`; }
    // What people write about a time long ago is mostly about that time. Only papers and books come from it.
    if (!lead && !made && (y1 || y2) < 1990) continue; if (start && start > today) continue; if (until >= today) { if (!start) continue; until = null; said = `since ${named(y1, m1)}`; if (kind === 'in') continue; }
    return { rest, days: start ? back(start, now) : 20000, ...(start && { start }), ...(until && { until }), said };
  } return null;
}

// ---------- who ----------
const BY = [
  ['by', `^${ASK}${PLACE}${KIND}${DID} by (?<by>.+?)${ON}$`], ['from', `^${ASK}(?<k>papers?|publications?|preprints?|studies|research|repos|repositories) (?:from|at) (?<by>.+?)${ON}$`], ['of', `^${ASK}${PLACE}${KIND} (?:about|on|of|regarding|concerning|for) (?<x>.+)${DID} by (?<by>.+)$`],
  ['own', `^${ASK}(?<by>.+?)(?:'|’)s ${PLACE}(?:(?:latest|newest|recent|new|best|most cited|early) )*${KIND}${ON}$`], ['alone', '^by (?<by>.+)$'],
  ['by', `^${GR}${ELKIND} (?:του|της|των|απο(?: τον| την| το| τη)?) (?<by>${LATIN})(?: (?:για|πανω σε|σχετικα με|γυρω απο) (?<x>.+))?$`], ['of', `^${GR}${ELKIND} (?:για|πανω σε|σχετικα με|γυρω απο) (?<x>.+) (?:του|της|των|απο(?: τον| την| το| τη)?) (?<by>${LATIN})$`],
].map(([k, re]) => [k, rule(re)]);
const PAPERS = ['openalex', 'crossref'], CODE = /^(?:repo|(?:open[ -]source )?project|code|software|αποθετ)/, STUDY = /^(?:paper|publication|preprint|stud|research|scientific|εργασ|δημοσ|μελετ|ερευν)/, POST = /^(?:post|stor|thread|submission|αναρτ)/, AT = { github: ['github'], bluesky: ['bluesky'] };
/** Words that say what kind of people wrote something, and no name. */
const KINDS = new Set('women men woman man people someone somebody anyone everyone students student kids children child teenagers doctors nurses teachers professors scientists researchers engineers programmers developers authors author writers journalists experts economists poets philosophers psychologists critics users members companies startups robots machines agents ai bots humans animals topic topics year years date country field subject name title journal hand heart mail email phone night day default design law nature region state me you us them him her'.split(' ')), PARTICLE = /^(?:of|the|de|del|della|di|da|dos|du|la|le|van|von|der|den|ter|bin|ibn|al|el|and|for|at|y|i|e|&)$/;
/** Whether these words are a name. Written in capitals they are, and also two or three words in small letters behind "papers by". */
function isName(by, kind) {
  if (!by || by.length > 80 || /[\d"“”«»()?!:;,|\\/]/.test(by)) return /^@[\w.-]{1,80}$/.test(by); if (/^@/.test(by)) return /^@[\w.-]{1,80}$/.test(by); const w = by.split(/\s+/); if (w.length > 7) return false; const tell = w.filter(x => !PARTICLE.test(x)), high = tell.length > 0 && tell.every(x => /\p{Lu}/u.test(x));
  if (high) return kind === 'by' || tell.length > 1 || (kind === 'from' && by.length > 2); if (kind === 'from' && institution(by)) return true; if (kind !== 'by' || /\p{Lu}/u.test(tell.slice(1).join(''))) return false; return tell.length <= 3 && !w.some(x => KINDS.has(plain(x))) && !/^(?:the|a|an|my|your|our|their|his|her|its|young|old|other|many|two|three)$/.test(w[0]) && tell.length === w.filter(x => !/^(?:the|and|for|at|of)$/.test(x)).length;
}
/** Who wrote it: { rest, by, sources }, where `rest` is the subject and can be empty. An account has a sign before it: "repos by torvalds" is @torvalds on GitHub. `place` is where the sentence says to look. */
export function byline(s, flat, place = '') {
  const f = flat(s); for (const [kind, re] of BY) {
    const m = re.exec(f); if (!m) continue; const at = m.indices.groups, cut = r => (r ? s.slice(...r).trim() : ''), k = m.groups.k || '', p = (m.groups.p || place).replace(/^h.*/, 'hackernews'), rest = cut(at.x); let by = cut(at.by).replace(/[.,]+$/, '');
    if (!isName(by, kind)) continue; const one = !/\s/.test(by), post = POST.test(k), code = CODE.test(k); let sources = p ? AT[p] || [p] : code ? ['github'] : STUDY.test(k) ? PAPERS : null;
    if (code || p || post) { if (!one || /['’&]/.test(by)) continue; if (post && !p && by[0] !== '@') continue; by = by[0] === '@' ? by : `@${by}`; } else if (by[0] === '@') sources = null; else if (one && !STUDY.test(k) && !/\p{Lu}/u.test(by)) continue;
    return { rest, by, sources };
  } return null;
}
const words = s => plain(String(s).toLowerCase()).replace(/[‐‑‒–-]/g, ' ').replace(/[^\p{L}\p{N}& ]+/gu, ' ').trim().split(/\s+/).filter(Boolean), account = s => String(s).toLowerCase().replace(/^@/, '').replace(/\.bsky\.social$/, '');
/** The name out of a list that is the one asked for, or ''. "Y. LeCun" and "LeCun, Yann" are Yann LeCun, and "Yves LeCun" is not. An institution is found by its words side by side. */
export function nameIn(list, by) {
  if (!by) return ''; if (by[0] === '@') return (list || []).find(x => account(x) === account(by)) || ''; const want = words(by), last = want.at(-1); if (!want.length) return '';
  return (list || []).find(x => { const w = words(x); if (` ${w.join(' ')} `.includes(` ${want.join(' ')} `)) return true; if (w.length > 6 || want.length < 2 || !w.includes(last)) return false; const left = w.filter(y => y !== last); return want.slice(0, -1).every((t, i) => left.some(y => y === t || (y.length === 1 && y === t[0]) || (t.length === 1 && y[0] === t)) || (i > 0 && t.length > 0 && left.length <= i)); }) || '';
}
/** Whether a name says by itself that it is a place where people work. */
export const institution = by => /\b(?:universit\p{L}*|institut\p{L}*|college|school|academy|hospital|clinic|laborator\p{L}*|labs?|centre|center|bank|ministry|agency|council|foundation|corporation|inc|gmbh|ltd|polytechnic|cnrs|nasa|cern|mit|ibm)\b/iu.test(plain(String(by).toLowerCase()));
