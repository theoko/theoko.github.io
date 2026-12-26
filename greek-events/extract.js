// Finds events in web pages (schema.org JSON-LD) and calendar feeds (iCalendar), and writes them back out as one calendar.
// An event: { title, start, end, allDay, place, url, about, kind, source }. start and end are local wall time in the city, "2026-12-25T09:00" or "2026-12-25".
import { BUSINESS, CHURCH, GROUPS, OUTING, WEEKLY, atItsHour, bookings, isSaintsDay, unglued, withoutHelpers, LESSON, VIGIL } from './kinds.js'; import { CLUBS, EMPTY, GOSPEL, NAME_DAY, OWN, forGuests } from './routine.js';
const pad = n => String(n).padStart(2, '0');
const fmts = new Map();
const fmt = tz => { if (!fmts.has(tz)) fmts.set(tz, new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })); return fmts.get(tz); };
const validTz = tz => { try { fmt(tz); return true; } catch { return false; } };
export function toLocal(ms, tz) { const p = {}; for (const x of fmt(tz).formatToParts(new Date(ms))) p[x.type] = x.value; return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`; }
/** Wall time in a zone -> UTC ms. Two passes settle daylight-saving changes. */
export function toUtc(wall, tz) { const t = Date.parse(wall.slice(0, 16) + ':00Z'); let g = t; for (let i = 0; i < 2; i++) g = t - (Date.parse(toLocal(g, tz) + ':00Z') - g); return g; }
const NAMED = { nbsp: ' ', quot: '"', apos: '’', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', hellip: '…', bull: '•', middot: '·', eacute: 'é', egrave: 'è', agrave: 'à', ccedil: 'ç', deg: '°', shy: '', laquo: '«', raquo: '»', times: '×', sup2: '²' }, point = n => { try { return String.fromCodePoint(n); } catch { return ''; } };
// Older pages write Greek letter by letter: &Kappa;&upsilon;&rho;…
'alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi omicron pi rho sigmaf sigma tau upsilon phi chi psi omega'.split(' ').forEach((k, i) => { NAMED[k] = String.fromCharCode(0x3b1 + i); if (k !== 'sigmaf') NAMED[k[0].toUpperCase() + k.slice(1)] = String.fromCharCode(0x391 + i); });
// A text that was escaped twice, "&amp;lt;p&amp;gt;RSVP&amp;lt;/p&amp;gt;\n", is read twice.
const twice = s => (/&[lg]t;/i.test(s) ? s.replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/<\/?[a-z][^<>]*>/gi, ' ') : s).replace(/\\[nrt](?![a-z])/g, ' ');
export const clean = (s, n = 400) => twice(String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;|&#8217;/g, '’').replace(/&#x([\da-f]+);/gi, (m, d) => point(parseInt(d, 16))).replace(/&#(\d+);/g, (m, d) => point(+d)).replace(/&([a-z]+);/gi, (m, k) => NAMED[k] ?? NAMED[k.toLowerCase()] ?? m)).replace(/\s+/g, ' ').trim().slice(0, n);

// What a date is, from its title: something to go to ("event"), a church service or feast ("service"), or the parish's own routine ("regular": classes, practices, meetings, office hours).
// Titles are compared without accents, so the Greek patterns have none.
const plain = t => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const CANCELLED = /^\W*cancel|\bcancel+ed\b|ακυρω/;
/** Family occasions name private people and are not open to everyone, so they are never kept. */
const FAMILY = /\b(baptisms?|christening|chrismation|weddings?|bridal|funerals?|wakes?|viewing|visitation|trisagion|burial|birthdays?|showers?|engagement|memorial( services?)? (for|of)|\d+.?days? memorial|(40|forty)[\s-]*days? (blessing|churching)|makaria|churching|graveside (prayers?|services?)|baby \p{L}+, (son|daughter)|prayers? for (fr|father|pres|presvytera|deacon|dn)|memorial \d+ (years?|yrs?)|\d+ ?yrs?\b.*memorial)\b|βαπτισ|γαμο[ςυσ]|κηδει|μνημοσυν|σαραντισμ|^\W*chrismations\b/u;
/** Lower case without accents, letter for letter, so that a place in it is the same place in the original. */
const even = s => [...s].map(c => { const b = plain(c); return b.length === c.length ? b : c; }).join('');
// Memorials and offerings say for whom. What stands before them stays, "Great Vespers", and the names go.
const FOR_WHOM = /[\s,;:–—(&+/|-]*(?:(?<!\p{L})(?:and|with|w\/|και)\s+)?(?<!\p{L})(?:(?:sponsored|offered|donated) by|in (?:loving )?memory of|repose of the souls?\b|(?:\d+.?(?:day|month|year)s?\s+)?(?:memorials?|μνημοσυν\p{L}*)(?:\s+(?:services?|prayers?|liturgy|anniversary))?(?:\s*[:–—-]|\s+(?!day|weekend|saturday|hall|park|cent(?:er|re)|library|auditorium|building|church|scholarship|fund|golf|tournament|lecture|concert|run\b|race|walk|picnic|dinner|field|stadium|coliseum|drive|road|allowed|(?:and|&|\+)\s)\p{L}|\s+anniversary|\s+(?:services?|prayers?)\s+(?:for|of))|(?:arto[ck]las[iy]as?|αρτοκλασι\p{L}*)\s*(?:\(|:|for\b|of\b|by\b|offered|sponsored|given|υπερ|απο|του\b|τη[ςσν]?\s|των\b)|(?:the\s+)?[\p{L}’'-]+ family (?:will|is) (?:offer|host|sponsor)\p{L}*)[\s\S]*$/u;
const HOSTS = /((?:coffee|fellowship) hour)\s*[:–—-]\s*(?:hosted by )?(?:the )?[\p{L}’'.-]+(?:\s*(?:&|and)\s*[\p{L}’'.-]+)*\s+famil(?:y|ies)\b(?!\s+(?:ministr|night|fun|day))/giu;
// Who baked the bread for the altar: "Prosforo: Maria and Nikos P." A class or a sale after the colon is not a person.
const BAKED = /(?<!\p{L})(pros(?:f|ph)[oe]r(?:on|[oa])s?|πρ[οό]σφορ[οα])\s*(?:[:(–—-]+\s*|\s(?:offered |baked |donated )?(?:by|from)\s+)(?!(?:[\p{L}’'-]+\s+){0,3}(?:bak(?:e|ing)|work|class|mak|sale|lesson|demo|prep|kitchen))\p{Lu}[^.!?•|\n]*/giu;
// "Papadakis coffee hour" says which family pays for it. A word that names a group or a day stays.
const COFFEE = /^\W*(\p{Lu}[\p{L}’'-]+(?:\s+(?:(?:and|&)\s+)?\p{Lu}[\p{L}’'-]+){0,3})\s+(coffee hour)(?!\p{L})/iu;
const GROUP = /(?<!\p{L})(communi\w*|parish|church|sunday|fellowship|social|youth|monthly|weekly|parents?|family|families|father'?s?|mother'?s?|men|women|ladies|goya|joy|hope|yal|ya|pt[ao]|ahepa|daughters|dop|philopto\w*|philo|seniors?|young|adults?|college|student|greek|hellenic|school|academy|easter|christmas|lent|lenten|pascha|palm|new|year|welcome|after|before|morning|virtual|zoom|no|special|first|last|golden|age|center|holiday|thanksgiving|go|red|council|choir|stewardship|the|saints?|st|sts|ministry|bible|book|club|and|with|post|liturgy|bilingual|english|scouts?|dance|summer|winter|spring|fall)(?!\p{L})/iu;
/** A title or a text without the people that a memorial or an offering is for. Empty when nothing else was in it. */
export function withoutNames(text, sentences = false) {
  text = text.replace(HOSTS, '$1').replace(/(meals on wheels)\s*[:.–—-]\s*\p{Lu}[^!?•|\n]*/giu, '$1').replace(/(office\b.{0,20}\bclosed)\s*\([^)]*\b(?:off|out|away|sick|vacation)\)/giu, '$1').replace(/^(\W*(?:coffee|fellowship) hour)\s*[:–—-]\s*(\p{Lu}.*)$/iu, (m, hour, who) => (GROUP.test(who) || known(who) || /\d/.test(who) ? m : hour)); const bread = text.replace(BAKED, '$1'); if (bread !== text && !sentences && /^\W*\p{L}+\W*$/u.test(bread)) return ''; text = bread; if (!sentences) text = text.replace(COFFEE, (m, who, what) => (/^\p{Lu}/u.test(who) && !GROUP.test(who) ? what[0].toUpperCase() + what.slice(1) : m));
  const f = even(text); if (/^\W*no\b|\bno memorials?\b/.test(f) && !sentences) return text; const m = f.match(FOR_WHOM); if (!m) return text; let head = text.slice(0, m.index); if (sentences) head = head.slice(0, Math.max(0, ...['. ', '! ', '? ', ' • ', ' | '].map(x => (head + ' ').lastIndexOf(x) + 1)));
  head = head.replace(/[\s,;:–—(&+/|-]+$/, ''); return sentences || (head.match(/\p{L}/gu) || []).length > 3 && !/^\W*(fr|father|mr|mrs|dr|the late)\b/i.test(head) && !(/anniversary/.test(m[0]) && !SERVICE.test(even(head))) ? head : '';
}
// "Chrismation of Ann & Ben" under a Liturgy names private people, so that sentence goes. The baptism of Christ is a feast.
const OF_SOMEONE = /(?<!\p{L})(?:baptisms?|christenings?|chrismations?|weddings?|funerals?|burials?|trisagion|engagement|birthday|(?:bridal|baby) shower|churching|βαπτισ\p{L}*|γαμο\p{L}*|κηδει\p{L}*)(?:\s+services?)?\s*(?:(?:of|for|του|τη[ςσν]|των)\s+|[:–—-]\s*)(?:(?:baby|infant|little|μικρ\p{L}+)\s+)?(?!(?:the|our|christ|jesus|κυριου|χριστου|ιησου)(?!\p{L}))\p{L}/u;
/** A description without the sentences that name a family occasion of somebody. */
export const withoutFamilies = text => text.split(/(?<=[.!?•|])\s+/).filter(s => { const m = even(s).match(OF_SOMEONE); return !m || !/\p{Lu}/u.test(s[m.index + m[0].length - 1]); }).join(' ');
/** A hall that somebody rented is closed to others, and its title often says who. */
const RENTED = /\bbooking:? ?#|\brentals?\b|\brented\b|\bprivate\b.{0,30}\b(events?|hall|party|function|meeting|appointment|use)\b|\bhall (is )?(in use|reserved)\b|^\W*reserved\b|\bclient events?\b|\bcatered even(t|ts)?\b|^\W*reception\W*$/;
/** Who serves on a day, and where a priest is, are lists of people and nothing to go to: “Readers: Ann P., Ben K.”, “Sunday Duty Team 1 Ann, Ben”. */
const ROSTER = /^\W*(readers?|ushers?|greeters?|acolytes|altar (servers|boys)|(coffee|fellowship) hour hosts?|parish council( on)? duty)\s*[:–—-]|\bduty team\b|\b(fr|father)\.? \p{L}+ (departs?|returns?|away|out of (town|office)|on vacation|vacation|travels?|leaves)\b/u;
/** “+ Sample” is a memorial for somebody. Some parishes put the same cross before a feast or a service. */
const CROSS = /^\s*[+†✝✞]\s*(?=[\p{L}\d])/u, departed = e => { if (!CROSS.test(e.title)) return false; const t = plain(e.title.replace(CROSS, '')); return ![SERVICE, FEAST, WORSHIP, SPECIAL, REGULAR, HOLIDAY].some(r => r.test(t)); }, HOLIDAY = /\b(christmas|easter|pascha|lent|palm sunday|good friday|holy (?:week|friday|thursday)|hierarchs|liturgy|vespers|orthros|matins|blessing|paraklesis|akathist|epiphany|theophany|nativity)\b/;
const GIVEN = 'nikos?|nick|nicholas|george|giorgos|yiann?i|yiannis|john|johnny|kostas?|costas?|constantine|dean|dino|pete|peter|panos|jimm?y?|james|dimitris?|demetri|demetrios|maria|mary|eleni|helen|elaine|christina|katerina|alexandra|alexander|alex|michael|mike|stavros|steve|steven|spiros?|tasos|gus|andreas|andrew|theo|zoe|stella|angela|evan|effie|vasili|vasilios|bill|william|tom|thomas|paul|chris|christos|anthony|tony|mark|david|daniel|matthew|joseph|elizabeth|irene|sophie|despina|voula|toula|sotiri|manoli|emmanuel|leo|lucas|jason|jack';
/** The name of a person alone, with an hour, in the calendar of a church: a christening or a wedding that does not say so. */
const isPerson = e => !e.allDay && /church|cathedral|parish/i.test(e.source) && new RegExp(`^(?:${GIVEN}) (?!the\\b|of\\b)[\\p{L}’'-]{3,}$`, 'iu').test(e.title.trim()) && kindOf(e.title) === 'event' && !isSpecial(e.title);
const NOTHING = /^[^\p{L}\d]*(busy|tentative|private( (event|appointment|meeting))?|no title|untitled|tb[ad]|test|(20\d\d\W+(20)?\d\d\W+)?events? program(me)?s?)[^\p{L}\d]*$/u;
const ROUTINE = /\bno services?\b|\b(gym|hall) use\b|\bclosing (early|at)\b|\b(prep|preparation|set.?up|clean.?up|planning|committee|rehearsals?|practices?|meetings?(?! (?:\([^)]*\) )?of (?:our|the) lord)|office|closed|deadline|sign.?ups?|due|rentals?|private|parking|training|hold|unavailable|in use|half.?term|inset day|bank holiday|dress.?(down|up) day|opens for instruction)\b|^\W*no\b|\bno (greek )?(school|class|classes)\b|^(fwd?|re):/;
const SPECIAL = /festiv|\bfest\b|dinner|lunch|brunch|breakfast|\bgala\b|glendi|\bparty|parties|concert|parade|picnic|\bbbq|barbecue|tournament|\bgolf|lecture|exhibit|\bfairs?\b|bazaar|\bsale\b|fundrais|auction|retreat|\bnight\b|\btrip\b|\btour\b|celebrat(?!ed (?:by|at|on|in)\b)|vasilopit|santa\b|program\b|pageant|\bshow\b|\bfilm|movie|\btea\b|tasting|cook-?off|cooking|workshop|conference|performance|recital|reception|gathering|get.?together|open house|\bcamp\b|bowling|bake|market|dive for the cross|\bevent\b|εκδηλωσ|εορταστ|γιορτ|χορο|γλεντι|πανηγυρι(?!κ)|παρελασ|συναυλ|διαλεξ|βασιλοπιτ|γευμα|(?<!απο)δειπνο|εκθεσ/;
const SERVICE = /^\W*(festal |all.?night )?vigil\b|^\W*artoklasia\W*$|^\W*royals hours\b|\binfants\b.*\bslain\b|^\W*(epistle|gospel)( reading)?s?\s*:|^\W*great feast\b|\bvesperal\b|life.?giving (spring|fount)|finding (of )?(the )?(\w+ )?head of|saturday of la[sz][ae]r[ua]s|\bmeeting (?:\([^)]*\) )?of (?:our|the) lord\b|\bo ?(&|and|\+) ?dl\b|γεννησ[ιε]|περιτομ|προεορτ|συναξ|αποδοσ|κοιμησ|ευαγγελισμ|θεοφανει|επιφανει|repose of|popes? of|the leper\b|liturg|ort?h?ros\b|orthos\b|matins|vespers|esperinos|parakl[ei]+sis|supplication|akathist|salutations|compline|apodeipno|unction|memorials?\b|presanctified|(royal|great|holy) hours|^\W*good friday\W*$|veneration of|apokathilosis|blessing of (the )?waters?|confession|\bservices?\b|triodion|pentecostarion|forefeast|afterfeast|apodosis|leave.?taking|lent begins|clean monday|(great and )?holy (week|monday|tuesday|wednesday|thursday|friday|saturday)|bright (week|monday|tuesday|wednesday|thursday|friday|saturday)|palm sunday|lazarus saturday|saturday of( the)? souls|sunday (of|after|before) |forgiveness sunday|of the cross\b|twelve gospels|fast(ing)? (day|free)|strict fast|feast (day|of)|the prophet\b|martyrs?\b|(arch)?bishops? of|patriarchs? of|nun of|deaconess of|righteous father|the (younger|cenobiarch|god-bearer|tyro)\W*$|saturday of lent|lazarus?\W*$|(thomas|judgment|judgement|meatfare|cheesefare) sunday|holy pascha|akathyst|holy innocents|hierarchs\W*$|of our lord|theotokos|λειτουργ|ορθρος|εσπεριν|παρακλησ|χαιρετισμ|αποδειπν|αγιασμ|θεοφαν|κυριακη (των|της|του|προ|μετα)|παραμονη|εορτη|του μεγαλου|αποστολου|προφητου|μαρτυρ|χριστουγεννα|πασχα|^\W*αγι[οα][ςυσ]?\s/;
const FEAST = /^\W*([a-z]{2,3} ?[-–:] ?)?(the |eve of (the )?|\d+(st|nd|rd|th) )?(sts?|ss|saints?|holy|venerable|apostles?|righteous|synaxis|conception|beheading|circumcision|nativity|presentation|commemoration|elevation|exaltation|dormition|annunciation|transfiguration|entrance|ascension|pentecost|epiphany|theophany|pascha|easter|christmas|three hierarchs)\b/;
const REGULAR = /^\W*ann?oun?cements?\W*$|\b(meals on wheels|school|class(es)?|lessons?|study|studies|catechism|basketball|volleyball|soccer|softball|b.?ball|scouts?|choir|dance|dancers?|preschool|daycare|day care|yoga|zumba|exercise|council|board|staff|bingo|collection|tray|philoptochos|goya|hope (and|&) joy|new year'?s (eve|day)|valentine'?s day|presidents'? day|labor day|memorial day|daylight sav\w*)\b|κατηχητ|σχολει|μαθημα/;
/** Matters of the pupils of a day school. A parish puts the calendar of its school among its own. */
const PUPILS = /\b(report cards?|progress reports?|out of uniform|early (release|dismissal)|parent.?teacher|picture day|end of (the )?\d+ weeks|house activity|iowas|finals ?\(|(\d(st|nd|rd|th)|pre.?k|kindergarten|grade)\b.{0,12}\b(field trip|sleepaway camp|last day))\b|\bassembly \((\d|pre|kinder)/;
/** True when the title itself names something to go to, like a dinner, a sale or a concert. */
export const isSpecial = title => SPECIAL.test(plain(title)); export const isFamily = title => FAMILY.test(plain(title));
// An hour right behind the name of a service: "Christmas Day - Orthros 8:30am - facilities closed after". Something that comes after a Liturgy does not write the hour of the Liturgy.
const HELD = /(?<!\b(?:no|after|before|following|post) (?:the )?(?:divine )?)\b(?:orthros|matins|liturgy|vespers|ορθρος|λειτουργια|εσπερινος)\s*(?:at |@ ?|[-–:] ?)?\d{1,2}[:.]\d\d/;
const WORSHIP = /^\W*(divine lit|orthros|((solemn|great|festal|festive|hierarch\w+) )*(vespers?\b|liturgy)|matins|liturgy|royal )|\b(circumcision|commemoration|incarnation) of\b|^\W*(the )?feast of\b.*\bcelebrated (on|at)\b|^\W*(the )?(removal|translation|recovery|return|finding|deposition) of (the )?(holy |sacred |precious )?(relics?|head)\b/, MEAL = /dinner|lunch|brunch|breakfast|vasilopit|reception|party/;
const isOuting = t => SPECIAL.test(t) || OUTING.test(t), known = w => { const t = plain(w); return isOuting(t) || [SERVICE, CHURCH, REGULAR, WEEKLY, FEAST, ROUTINE].some(r => r.test(t)) || GROUP.test(w); };
export function kindOf(title) {
  // "Fundraiser Glendi (no classes)" is the glendi. What a bracket calls off is something else.
  const t = plain(title), own = t.replace(/\((?:no|regular) [^)]*\)/g, ' '), busy = x => (ROUTINE.test(x) || BUSINESS.test(x) || OWN.test(x)) && !HELD.test(x);
  if (LESSON.test(t)) return 'regular'; if (VIGIL.test(t) || (WORSHIP.test(t) && !MEAL.test(t))) return 'service'; if (PUPILS.test(t)) return 'regular'; if (busy(own !== t && isOuting(own) ? own : t)) return 'regular'; if (isOuting(t)) return 'event';
  return /\b(labor|memorial) day\b/.test(t) || GROUPS.test(t) ? 'regular' : SERVICE.test(t) || CHURCH.test(t) || GOSPEL.test(t) ? 'service' : REGULAR.test(t) || WEEKLY.test(t) || CLUBS.test(t) ? 'regular' : FEAST.test(t) ? 'service' : 'event';
}
/** Phone numbers, meeting codes and e-mail addresses in a description belong to volunteers. The link leads to the organizer's own page. */
// A filled-in booking form pasted into a calendar says who booked the hall, so its text is left out.
const FORM = /full name|name\s*\*|(date|type) of event|contact (person|name)/i;
const MEETING = /(?:https?:\/\/)?(?:[\w-]+\.)*(?:meet\.google\.com|zoom\.us|teams\.microsoft\.com|teams\.live\.com)\/\S*/gi, isMeeting = u => String(u || '').search(MEETING) >= 0;
// The block that calendar programs add for an online meeting: links, numbers and codes until the end.
const DIAL_IN = /(join with google meet|join (the )?zoom meeting|join zoom|[^.!?\n]{0,80}is inviting you to a scheduled zoom meeting|microsoft teams meeting)[\s\S]*$/i;
export const withoutContacts = t => t.replace(MEETING, '…').replace(/\b(pass ?code|password|pwd|p\/w|meeting id)\b[\s:#.=-]*(\d[\d ]{6,}\d|[^\s,;]+)/gi, '…').replace(/(?:mailto:\s*)?[\w.+-]+@ ?[\w-]+\.[\w.-]+/g, '…').replace(/\(?(?:\+?\d[\s.()-]*){9,}/g, '… ').replace(/(?:…\s*){2,}/g, '… ').trim();
/** Site builders put their own name behind every title: "Vespers — St. George Chicago". It goes when most of its words are the organizer's. */
const saint = s => norm(s || '').replace(/\bsts?\b/g, 'saint').split(' ');
export function withoutSite(title, source) { const m = title.match(/^(.{4,}) — ([^—]+)$/); if (!m) return title; const own = new Set(saint(source)), w = saint(m[2]), n = w.filter(x => own.has(x)).length; return n > 1 && n > w.length / 2 ? m[1].trim() : title; }
/** "Basil, Vasilis, Vasiliki": who celebrates that day. A calendar full of these is a list of name days and not of events. */
const NAMES = /^\p{Lu}[\p{L}’'-]+(, ?\p{Lu}[\p{L}’'-]+)*$/u;
/** Drops cancelled dates, family occasions and rented halls, and lists of name days, takes out contact details, and moves whatever one organizer repeats four times or more out of the events. */
/** Church calendars put the saint of the day on the whole day: “Basil the Confessor”, “Prophet Isaiah”. That is a service, not an outing. */
const SAINTLY = /(?<!\p{L})(?:the \p{Lu}|of ?\p{Lu}|(?:Ven|Mm|Pat|Bp|Abp|Abshp)\b|(?:Enlightener|Prophetess|Apostles?|Martyrs?|Woman)(?!\p{L}))|slain by|\bfinding (?:of )?|^\p{Lu}\p{L}+(?:, \p{Lu}\p{L}+)*,? & \p{Lu}\p{L}+$/u;
const isDayOf = e => isSaintsDay(e) || e.allDay && !e.place && /\b(?:the|and|&) (?:\w+ ){0,3}(?:confessor|wonderworker|righteous|theologian|evangelist|zealot|apostle|prophet)\b|^\W*prophet \p{L}+$/iu.test(e.title) && !/fest|dinner|lunch|brunch|breakfast|meeting|school|party|picnic|dance|gala|trip|visit|\bsales?\b|class|retreat|camp|parish|church/i.test(e.title);
/** What a calendar's own shorthand means: “--NO-- Greek Dance” is no dance, “Luncheon--gym” is in the gym, and the letters of a room, “Party--HR”, say nothing to a guest. */
export const plainly = title => title.replace(/^\s*-+\s*NO\s*-+\s*/, 'No ').replace(/\s*--+\s*(gym|hall)\s*$/i, (m, room) => `, ${room.toLowerCase()}`).replace(/\s*--+\s*[A-Z]{2,3}\s*$/, '').replace(/\s*--+\s*$/, '').replace(/\s*--+\s*/g, ' – ');
/** A title in capitals, or one that begins with a line of them, in normal letters. Short names of groups stay as they are, and so do Greek capitals, which carry no accents to give back. */
const SHORT = /^(GOYA|YAL|AHEPA|OYAA|TGIS|PT[AO]|TB[AD]|OCF|USA|UK|DOP|AGM|HALC|GOA|GOMA|YAC|YA|AI|AA|II+|IV|VI+|IX)$/, SMALL = /^(a|an|and|as|at|by|for|from|in|into|of|on|or|the|to|with)$/, TITLES = /^(STS?|SS|FR|DR|MRS?|MS|TH|ND|RD)$/;
export function calm(title) {
  const lead = title.match(/^(?:[^\p{Ll}\s]+\s+)+[^\p{Ll}\s]+(?=\s+\p{Lu}\p{Ll})/u)?.[0]; if (lead) return calm(lead) + title.slice(lead.length);
  const l = title.replace(/\d+(?:st|nd|rd|th)(?!\p{L})|(?<!\p{L})(?:Sts?|Fr|Dr|Mrs?)(?=[\s.])/gu, '').replace(/[^\p{L}]/gu, ''); if (l.length < 10 || l !== l.toUpperCase() || /[^\p{Script=Latin}]/u.test(l)) return title;
  return title.replace(/\p{L}[\p{L}’']*/gu, (w, i) => { const low = w.toLowerCase(), before = title.slice(0, i); return SHORT.test(w) || (w.length > 1 && !/[AEIOUYÀ-Ý]/.test(w) && !TITLES.test(w)) ? w : /\d$/.test(before) || (SMALL.test(low) && /[\p{L}\d]/u.test(before) && !/[:–—|(]\s*$/.test(before)) ? low : w[0] + low.slice(1); });
}
export function classify(list) {
  const key = e => e.source + '|' + norm(e.title).replace(/\d+/g, ''), tally = l => { const n = new Map(); for (const e of l) n.set(key(e), (n.get(key(e)) || 0) + 1); return e => n.get(key(e)) > 3; }, often = tally(list);
  const names = new Map(), isName = e => e.allDay && !e.place && NAMES.test(e.title); for (const e of list) if (isName(e)) names.set(e.source, (names.get(e.source) || 0) + 1); const taken = bookings(list, known);
  // Where a calendar has the saint of nearly every day, “Brigid of Ireland” on a whole day is one of them.
  const saints = new Map(); for (const e of list) if (e.allDay && !e.place && (e.kind === 'service' || isDayOf(e))) saints.set(e.source, (saints.get(e.source) || 0) + 1); const oneMore = e => e.allDay && !e.place && saints.get(e.source) > 19 && SAINTLY.test(e.title) && !isOuting(plain(e.title)) && ![REGULAR, WEEKLY, ROUTINE, BUSINESS, GROUPS].some(r => r.test(plain(e.title)));
  const clear = list.filter(e => !taken.has(e)).map(e => ({ ...e, was: e.title, title: withoutHelpers(withoutNames(e.title)) })).filter(e => { const t = plain(e.title); return t && !NOTHING.test(t) && !EMPTY.test(t) && !NAME_DAY.test(t) && !RENTED.test(t) && !ROSTER.test(t) && !departed(e) && !isPerson(e) && !CANCELLED.test(t) && !FAMILY.test(t) && !(isName(e) && names.get(e.source) > 9); }).map(e => ({ ...e, title: calm(plainly(unglued(withoutContacts(e.title) || e.title))), about: FORM.test(e.about) ? '' : withoutFamilies(withoutHelpers(withoutNames(withoutContacts(e.about.replace(DIAL_IN, '')), true))), place: isMeeting(e.place) ? 'Online' : forGuests(e.place), kind: e.kind === 'event' && (isDayOf(e) || oneMore(e)) ? 'service' : e.kind === 'event' && often(e) ? 'regular' : e.kind }))
    // "The Descent from the Cross3:00 p.m." is known as a service only when its title is clean.
    .map(({ was, ...e }) => atItsHour(e.kind === 'event' && was !== e.title && kindOf(e.title) === 'service' ? { ...e, kind: 'service' } : e));
  // Titles that a name had kept apart, "Sample group, Ann" and "Sample group, Ben", are one and the same now.
  const again = tally(clear); return clear.map(e => (e.kind === 'event' && again(e) ? { ...e, kind: 'regular' } : e));
}
/** Events that an earlier night wrote down, sorted by the rules of today. */
export const sortAgain = list => list.map(e => (e.kind === 'day' ? { ...e, kind: 'service' } : e)).map(e => (e.kind === 'event' ? { ...e, kind: kindOf(e.title) } : e));

// ---------- iCalendar ----------
const unesc = s => s.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1');
function icsDate(prop, tz) { // -> { local, allDay }
  const v = prop.value.trim(), m = v.match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?$/); if (!m) return null;
  if (!m[4]) return { local: `${m[1]}-${m[2]}-${m[3]}`, allDay: true };
  const wall = `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}`; if (m[7]) return { local: toLocal(Date.parse(wall + ':00Z'), tz), allDay: false };
  const own = prop.params.TZID; return { local: own && own !== tz && validTz(own) ? toLocal(toUtc(wall, own), tz) : wall, allDay: false };
}
export function parseIcs(text, tz) {
  const lines = text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/), out = []; let ev = null, depth = 0;
  for (const line of lines) {
    if (/^BEGIN:VEVENT/i.test(line)) { ev = { ex: [] }; depth = 0; continue; }
    if (!ev) continue;
    if (/^BEGIN:/i.test(line)) { depth++; continue; } if (/^END:VEVENT/i.test(line)) { if (ev.start) out.push(ev); ev = null; continue; } if (/^END:/i.test(line)) { depth--; continue; } if (depth) continue;
    const m = line.match(/^([A-Z0-9-]+)((?:;[^:;=]+=(?:"[^"]*"|[^:;]*))*):(.*)$/i); if (!m) continue;
    const params = Object.fromEntries([...m[2].matchAll(/;([^=]+)=("[^"]*"|[^;]*)/g)].map(p => [p[1].toUpperCase(), p[2].replace(/"/g, '')])), prop = { params, value: m[3] };
    switch (m[1].toUpperCase()) {
      case 'SUMMARY': ev.title = clean(unesc(m[3]), 200); break; case 'LOCATION': ev.place = clean(unesc(m[3]), 200); break; case 'DESCRIPTION': ev.about = clean(unesc(m[3])); break;
      case 'URL': ev.url = m[3].trim(); break; case 'UID': ev.uid = m[3].trim(); break; case 'RRULE': ev.rrule = m[3].trim(); break; case 'STATUS': ev.status = m[3].trim().toUpperCase(); break;
      case 'DTSTART': { const d = icsDate(prop, tz); if (d) { ev.start = d.local; ev.allDay = d.allDay; } break; } case 'DTEND': { const d = icsDate(prop, tz); if (d) ev.end = d.local; break; }
      case 'EXDATE': for (const v of m[3].split(',')) { const d = icsDate({ params, value: v }, tz); if (d) ev.ex.push(d.local); } break;
      case 'RECURRENCE-ID': { const d = icsDate(prop, tz); if (d) ev.recur = d.local; break; }
    }
  }
  return out;
}
const DAY = 864e5, ymd = ms => new Date(ms).toISOString().slice(0, 10), WD = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
/** Occurrence dates of a repeating event inside [from, to]. Handles the rules calendars really use: daily, weekly, monthly, yearly, with INTERVAL, COUNT, UNTIL, BYDAY and BYMONTHDAY. */
export function occurrences(start, rrule, from, to) {
  const R = Object.fromEntries(rrule.split(';').map(x => x.split('='))), every = Math.max(1, +R.INTERVAL || 1), max = R.COUNT ? +R.COUNT : Infinity, until = R.UNTIL ? `${R.UNTIL.slice(0, 4)}-${R.UNTIL.slice(4, 6)}-${R.UNTIL.slice(6, 8)}` : '9999';
  const s0 = Date.parse(start.slice(0, 10) + 'T00:00Z'), by = (R.BYDAY || '').split(',').filter(Boolean), out = []; let n = 0;
  const end = until < to ? until : to, hit = d => { if (d < start.slice(0, 10) || d > end || n >= max) return; n++; if (d >= from) out.push(d); };
  if (R.FREQ === 'DAILY') for (let t = s0; ymd(t) <= end && n < max; t += every * DAY) { if (!by.length || by.includes(WD[new Date(t).getUTCDay()])) hit(ymd(t)); }
  else if (R.FREQ === 'WEEKLY') { const days = (by.length ? by : [WD[new Date(s0).getUTCDay()]]).map(x => (WD.indexOf(x.slice(-2)) + 6) % 7).filter(x => x >= 0).sort(), mon = s0 - ((new Date(s0).getUTCDay() + 6) % 7) * DAY; for (let w = mon; ymd(w) <= end && n < max; w += every * 7 * DAY) for (const d of days) hit(ymd(w + d * DAY)); }
  else if (R.FREQ === 'MONTHLY' || R.FREQ === 'YEARLY') {
    const s = new Date(s0); for (let i = 0; i < 1200 && n < max; i += every) {
      const y = s.getUTCFullYear() + (R.FREQ === 'YEARLY' ? i : 0), mo = s.getUTCMonth() + (R.FREQ === 'MONTHLY' ? i : 0), first = Date.UTC(y, mo, 1), len = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate(); if (ymd(first) > end) break;
      const list = []; if (by.length && R.FREQ === 'MONTHLY') for (const b of by) { const m = b.match(/^([+-]?\d+)?(\w\w)$/); if (!m) continue; const all = []; for (let d = 1; d <= len; d++) if (WD[new Date(first + (d - 1) * DAY).getUTCDay()] === m[2]) all.push(d); const pos = m[1] ? [+m[1]] : R.BYSETPOS ? [+R.BYSETPOS] : null; list.push(...(pos ? pos.map(p => (p > 0 ? all[p - 1] : all[all.length + p])).filter(Boolean) : all)); }
      else for (const d of (R.BYMONTHDAY || String(s.getUTCDate())).split(',').map(Number)) { const x = d < 0 ? len + d + 1 : d; if (x >= 1 && x <= len) list.push(x); }
      for (const d of [...new Set(list)].sort((a, b) => a - b)) hit(ymd(first + (d - 1) * DAY));
    }
  }
  return out;
}
/** Everything in a feed that starts between two dates, repeats included, moved and cancelled dates respected. */
export function icsEvents(text, { tz, from, to, source, page }) {
  const raw = parseIcs(text, tz), moved = new Map(); for (const e of raw) if (e.recur) { if (!moved.has(e.uid)) moved.set(e.uid, new Set()); moved.get(e.uid).add(e.recur.slice(0, 10)); }
  const out = [];
  for (const e of raw) {
    if (!e.title || e.status === 'CANCELLED') continue;
    const dates = e.rrule && !e.recur ? occurrences(e.start, e.rrule, from, to).filter(d => !moved.get(e.uid)?.has(d) && !e.ex.some(x => x.slice(0, 10) === d)) : [e.start.slice(0, 10)];
    const span = e.end ? Date.parse(e.end.slice(0, 10) + 'T00:00Z') - Date.parse(e.start.slice(0, 10) + 'T00:00Z') : 0;
    for (const d of dates) { if (d < from || d > to) continue; const time = e.start.slice(10), endD = ymd(Date.parse(d + 'T00:00Z') + span); out.push({ title: e.title, start: d + time, end: e.end ? endD + e.end.slice(10) : null, allDay: !!e.allDay, place: e.place || '', url: /^https?:/.test(e.url || '') && !isMeeting(e.url) ? e.url : page, about: e.about || '', kind: kindOf(e.title), source }); }
  }
  return out;
}

// ---------- schema.org ----------
const isEvent = t => [t].flat().some(x => /(^|\/|:)(\w*Event|Festival)$/.test(String(x || '')));
export function jsonLdEvents(html, { tz, from, to, source, page }) {
  const out = [], seen = new Set();
  const when = v => { const s = String(v || '').trim(); let m = s.match(/^(\d{4}-\d\d-\d\d)$/); if (m) return m[1]; m = s.match(/^(\d{4}-\d\d-\d\d)[T ](\d\d:\d\d)(?::\d\d(?:\.\d+)?)?\s*(Z|[+-]\d\d:?\d\d)?/); if (!m) return null; if (!m[3]) return `${m[1]}T${m[2]}`; const t = Date.parse(`${m[1]}T${m[2]}:00${m[3].replace(/^([+-]\d\d)(\d\d)$/, '$1:$2')}`); return Number.isNaN(t) ? null : toLocal(t, tz); };
  // iCalendar's all-day end is the morning after; schema.org's is the last day itself. Keep the iCalendar meaning everywhere.
  const lastDay = (e, st) => (e && st.length === 10 ? ymd(Date.parse(e.slice(0, 10) + 'T00:00Z') + DAY) : e);
  // Some site builders put 00:00 behind plain dates: "2027-02-05T00:00" to "2027-02-07T00:00" is a festival of three days. One night apart is a single day, unless it is a festival that begins on a Saturday.
  const plainDays = (st, en, title) => { if (!/T00:00$/.test(st) || !/T00:00$/.test(en || '')) return false; const n = Math.round((Date.parse(en + 'Z') - Date.parse(st + 'Z')) / DAY); return n > 1 || (n === 1 && /fest|πανηγ|φεστιβ/i.test(title) && new Date(st + 'Z').getUTCDay() === 6); };
  const place = l => { l = [l].flat()[0]; if (!l) return ''; if (typeof l === 'string') return clean(l, 200); const a = l.address, addr = typeof a === 'string' ? a : a ? [a.streetAddress, a.addressLocality, a.addressRegion].filter(Boolean).join(', ') : ''; return clean([l.name, addr].filter(Boolean).join(', ') || (l.url && 'Online') || '', 200); };
  const walk = (n, d = 0) => {
    if (!n || typeof n !== 'object' || d > 12) return; if (Array.isArray(n)) return n.forEach(x => walk(x, d + 1));
    if (isEvent(n['@type']) && n.name && n.startDate) {
      let start = when([n.startDate].flat()[0]); const key = clean(n.name, 200) + start, end = when([n.endDate].flat()[0]); if (start && plainDays(start, end, n.name)) start = start.slice(0, 10);
      if (start && start.slice(0, 10) >= from && start.slice(0, 10) <= to && !seen.has(key) && !/Cancelled/i.test(n.eventStatus || '')) { seen.add(key); const t = clean(n.name, 200), u = [n.url].flat()[0]; let url = page; try { if (u && !isMeeting(u)) url = new URL(u, page).href; } catch { /* keep the page */ } out.push({ title: t, start, end: lastDay(end, start), allDay: start.length === 10, place: place(n.location), url, about: clean(n.description), kind: kindOf(t), source }); }
    }
    for (const k in n) if (k !== '@context') walk(n[k], d + 1);
  };
  for (const m of html.matchAll(/<script[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi)) { const s = m[1].replace(/^\s*(?:<!--|\/\*<!\[CDATA\[\*\/)|(?:-->|\/\*\]\]>\*\/)\s*$/g, ''); try { walk(JSON.parse(s)); } catch { try { walk(JSON.parse(s.replace(/[\u0000-\u001f]+/g, ' '))); } catch { /* broken markup on their side */ } } }
  return out;
}

// ---------- where a site keeps its events ----------
const LOOKS = /event|calendar|festival|whats-?on|agenda|program|εκδηλ|ημερολ|φεστιβ|πρόγραμμα/i, HOURS = /(?:service|liturg|worship|mass)\w*[-_\s]*(?:schedule|times|hours)|schedule[-_\s]*(?:of[-_\s]*)?(?:service|worship|liturg)|(?:divine|church|holy|upcoming|special|holiday|christmas|nativity|feast)[-_\s]*(?:day[-_\s]*)?(?:services|schedule)|christmas|holy-?\s?week|ακολουθ|λειτουργ/i;
/** { feeds, pages }: calendar feeds the page links or embeds, and same-site pages that look like event listings. */
/** Some hosts answer an automated visitor with an empty shell or a puzzle and call it a success. Such a page has no links, and it says nothing about the calendar behind it. */
export const isShell = html => /\/\.well-known\/sgcaptcha|_Incapsula_Resource/i.test(html) || !/<a\s[^>]*href/i.test(html);
/** What a page without readable dates uses to show them. For the log only, to see which reader is missing. */
export const calendarHints = html => ['fullcalendar', 'tockify', 'teamup', 'elfsight', 'churchcenter', 'breezechms', 'parishsoft', 'trumba', 'time.ly', 'localist', 'boomte.ch', 'eventbrite', 'calendarwiz', 'wixstatic', 'squarespace', 'office365', 'facebook.com/plugins', 'embedsocial', 'eventscalendar.co', 'googleCalendarId', 'calendar.google', 'sociablekit', 'ticketleap', 'zeffy', 'givebutter', 'mec-', 'eventon'].filter(k => html.toLowerCase().includes(k.toLowerCase())).join(' ');
export function discover(html, page) {
  // Pages write addresses with entities, and scripts write them with \u0026 and \/. What stands in a comment was taken off the page by its owner, so it is not read.
  html = html.replace(/<!--(?!\[if)[\s\S]*?-->/g, ' ').replace(/\\u0026(?:amp;)?/gi, '&').replace(/\\u003[ce]|\\"/gi, ' ').replace(/\\\//g, '/');
  const base = new URL(page), feeds = new Set(), pages = new Map(), dec = s => s.replace(/&#x([\da-f]{2,4});/gi, (m, d) => String.fromCharCode(parseInt(d, 16))).replace(/&#0?38;|&amp;/g, '&').replace(/&#(\d{2,4});/g, (m, d) => String.fromCharCode(+d));
  const gcal = src => { let id = src; try { id = decodeURIComponent(src); } catch { /* already plain */ } if (!id.includes('@')) { try { const d = atob(id.replace(/-/g, '+').replace(/_/g, '/')); if (/^[\w.%+#-]+@[\w.-]+$/.test(d)) id = d; } catch { /* not base64 */ } } if (/^[^\s@/]+@[\w.-]+$/.test(id) && !/holiday@|#holiday/.test(id)) feeds.add(`https://calendar.google.com/calendar/ical/${encodeURIComponent(id)}/public/basic.ics`); };
  for (const m of html.matchAll(/(?:calendar|www)\.google\.com\/calendar\/(?:u\/\d+\/)?(?:b\/\d+\/)?(?:embed|r|render)?\?([^"'\s<>]+)/gi)) for (const s of dec(m[1]).matchAll(/(?:^|&)(?:src|cid)=([^&]+)/g)) gcal(s[1]);
  // Calendars that their owners published on Outlook, Teamup and Tockify, with the feed that each service offers next to the page.
  for (const m of html.matchAll(/(https:\/\/outlook\.(?:office365|office|live)\.com\/owa\/calendar\/[\w@.%-]+\/[\w-]+\/(?:[\w-]+\/)*)calendar\.(?:html|ics)/gi)) feeds.add(m[1] + 'calendar.ics');
  // The newer address of the page, "outlook.cloud.microsoft/calendar/published/…". The feed stays where it was.
  for (const m of html.matchAll(/https:\/\/outlook\.(?:(office365|office|live)\.com|cloud\.microsoft)\/calendar\/published\/([\w@.%-]+\/[\w-]+\/(?:[\w-]+\/)*)(?:calendar|index)\.(?:html|ics)/gi)) feeds.add(`https://outlook.${m[1] === 'live' ? 'live' : 'office365'}.com/owa/calendar/${m[2]}calendar.ics`);
  for (const m of html.matchAll(/\/\/teamup\.com\/(ks\w{12,24})\b/g)) feeds.add(`https://ics.teamup.com/feed/${m[1]}/0.ics`);
  for (const m of html.matchAll(/data-tockify-calendar\s*=\s*["']([\w.-]+)["']|https:\/\/tockify\.com\/([\w.-]+)\/(?:agenda|monthly|pinboard|detail)/gi)) feeds.add(`https://tockify.com/api/feeds/ics/${m[1] || m[2]}`);
  // The calendar widget of the Archdiocese's parish sites, and others built on FullCalendar, name a public Google calendar in the page.
  for (const m of html.matchAll(/["']?googleCalendarId["']?\s*:\s*["']([^"'\s]+@[\w.-]+)["']/g)) gcal(m[1]);
  for (const m of html.matchAll(/<(?:a|link|iframe)\b[^>]*?(?:href|src)\s*=\s*["']([^"']+)["'][^>]*>([\s\S]{0,120}?)(?=<\/a>|<)/gi)) {
    let u; try { u = new URL(dec(m[1]).replace(/^webcal:/i, 'https:'), page); } catch { continue; } if (!/^https?:$/.test(u.protocol)) continue; u.hash = '';
    if (/\.ics($|\?)|[?&]ical=1|outlook-ical|\/ical\/|ai1ec_exporter_controller.*export_events/i.test(u.href)) { if (!/\/private-/.test(u.pathname)) feeds.add(u.href); continue; }
    if (u.hostname.replace(/^www\./, '') !== base.hostname.replace(/^www\./, '') || /\.(pdf|jpe?g|png|gif|zip|docx?|mp[34]|webp|svg|css|js)$/i.test(u.pathname)) continue;
    const hay = decodeURI2(u.pathname) + ' ' + clean(m[2], 80); if (LOOKS.test(hay) || HOURS.test(hay)) pages.set(u.href, (pages.get(u.href) || 0) + (/calendar|events?\b|εκδηλ|ημερολ/i.test(hay) ? 2 : 1) - u.pathname.split('/').length * 0.2);
  }
  // A calendar script that asks its own site for the dates.
  const json = []; if (/fullcalendar/i.test(html)) for (const m of html.matchAll(/\bevents\s*:\s*(?:\{\s*url\s*:\s*)?["']([^"'\s]+)["']/g)) try { const u = new URL(m[1], page); if (u.host === base.host && /^https?:$/.test(u.protocol) && !json.includes(u.href)) json.push(u.href); } catch { /* not an address */ }
  // A calendar comes before the file of a single event, which many lists put next to each title.
  const one = u => (/\/events?\/.*\d.*\.ics|format=ical|[?&](?:event|instance)_?id=|cat_ids=/i.test(u) ? 1 : 0); return { json: json.slice(0, 2), feeds: [...feeds].sort((a, b) => one(a) - one(b)).slice(0, 6), pages: [...pages].sort((a, b) => b[1] - a[1]).map(x => x[0]) };
}
const decodeURI2 = s => { try { return decodeURIComponent(s); } catch { return s; } };

/** Allow or refuse a path under robots.txt; the longest matching rule wins and Allow wins ties. */
export function robotsAllows(txt, agent, path) {
  const groups = []; let g = null, open = false;
  for (const raw of (txt || '').split(/\r?\n/)) { const m = raw.replace(/#.*/, '').match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/); if (!m) continue; const k = m[1].toLowerCase(), v = m[2]; if (k === 'user-agent') { if (!open) { g = { ua: [], rules: [] }; groups.push(g); open = true; } g.ua.push(v.toLowerCase()); } else { open = false; if (g && (k === 'allow' || k === 'disallow')) g.rules.push([k === 'allow', v]); } }
  const own = groups.filter(x => x.ua.some(u => u !== '*' && agent.toLowerCase().includes(u))), use = own.length ? own : groups.filter(x => x.ua.includes('*'));
  let best = [true, -1]; for (const x of use) for (const [ok, rule] of x.rules) { if (!rule) continue; const re = new RegExp('^' + rule.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\?\$$/, '$')); if (re.test(path) && (rule.length > best[1] || (rule.length === best[1] && ok))) best = [ok, rule.length]; }
  return best[0];
}

// ---------- merging and export ----------
export const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/** "[FREE] 39th Antipodes Festival" and "Antipodes Festival" on one day are the same event. */
const core = title => norm(title.replace(/^\s*(?:[[(]\s*(?:free|new|sold out)\s*[\])]|sold out\s*[|:–-])\s*/i, '').replace(/\b\d+(?:st|nd|rd|th)\b|\bannual\b|\bthe\b/gi, ' ')) || norm(title);
const long = e => e.allDay && e.end && Date.parse(e.end.slice(0, 10)) - Date.parse(e.start.slice(0, 10)) > DAY;
/** One entry for each event. The one that says more stays, and one that names all the days of a festival goes before one that names an hour of the first. */
export function dedupe(list) {
  const m = new Map(), full = e => e.about.length + e.place.length;
  for (const x of list) {
    const title = withoutSite(x.title, x.source), e = title === x.title ? x : { ...x, title }, k = (e.kind === 'event' ? core(e.title) : norm(e.title)) + '|' + e.start.slice(0, 10) + '|' + (e.kind === 'event' ? '' : e.source), o = m.get(k);
    if (!o) { m.set(k, e); continue; } const better = long(e) !== long(o) && (long(e) || long(o)) ? long(e) : e.start.length > o.start.length || (full(e) > full(o) && e.start.length >= o.start.length), [a, b] = better ? [e, o] : [o, e];
    m.set(k, long(a) && !long(b) ? { ...a, about: a.about || b.about, place: a.place || b.place } : a);
  }
  return [...m.values()].sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : a.title.localeCompare(b.title)));
}
/** Whether a text names the street of an address, however it writes it: "30 Forge Road" and "30 E Forge Rd" are one. */
export function hasStreet(text, address) { const [, number, street] = address.match(/^\s*(\d+)\S*\s+(?:[NSEW]\.?\s+|North |South |East |West )?([\p{L}\d]+)/iu) || []; return !!number && new RegExp(`\\b${number}\\b[^<]{0,12}\\b${street}`, 'i').test(text); }
/**
 * A church with two calendars names the same service twice at the same hour: "Orthros" and "Orthros & Divine Liturgy", or "Divine Liturgy" and "Divine Liturgy, St. Stephen".
 * The fuller title stays, with the place and the end that only the other one had. "No - Book Club" next to "Book Club" at the same hour calls it off.
 */
export function oncePerHour(list) {
  const LITTLE = new Set(['and', 'the', 'of', 'at', 'και', 'divine']), words = t => new Set(norm(t).split(' ').filter(w => w && !LITTLE.has(w))), at = new Map(), out = new Map(), gone = new Set();
  for (const e of list) if (e.start.length > 10) { const k = e.source + '|' + e.start; (at.get(k) || at.set(k, []).get(k)).push(e); }
  for (const l of at.values()) if (l.length > 1) for (const e of l) {
    const w = words(e.title); if (!w.size) continue; if (l.some(x => x !== e && /^\W*no\b/i.test(x.title) && norm(x.title).replace(/^no /, '') === norm(e.title))) { gone.add(e); continue; } if (e.kind !== 'service') continue;
    const fuller = l.find(x => { if (x === e || x.kind !== 'service' || gone.has(x) || (x.place && e.place && x.place !== e.place)) return false; const y = words(x.title); return [...w].every(q => y.has(q)) && (y.size > w.size || l.indexOf(x) < l.indexOf(e)); }); if (!fuller) continue;
    const was = out.get(fuller) || fuller; gone.add(e); out.set(fuller, { ...was, place: was.place || e.place, end: was.end || e.end, about: was.about || e.about });
  }
  return list.filter(e => !gone.has(e)).map(e => out.get(e) || e);
}
/** Titles that name a last day for papers and not something to go to. */
const PAPERS = /^(?:(?:vendor|stall|dance|sponsor)\w*\s+)?(?:applications?|registrations?|submissions?|entries|nominations?)\s+(?:close[sd]?|due|end|open)\b|^(?:last day|deadline)\b/i, VENUE = /^[\p{L}\d'’. &-]*\b(?:park|hall|cent(?:re|er)|street|st|avenue|ave|road|square|reserve)\s*,\s*[\p{L}\d'’. ,-]+$/iu;
/** Reading mistakes that show only when the dates of a site stand side by side: a last day for papers, an hour that nobody wrote, and the heading of the venue taken for a second event. */
export function plausible(list) {
  const key = e => [e.source, e.url, e.start].join('|'), at = new Map(); for (const e of list) (at.get(key(e)) || at.set(key(e), []).get(key(e))).push(e);
  return list.filter(e => !(e.kind === 'event' && PAPERS.test(e.title)) && !(VENUE.test(e.title) && at.get(key(e)).some(x => !VENUE.test(x.title)))).map(e => {
    if (e.end && e.end === e.start) e = { ...e, end: null };   // an hour without an end, written twice
    const venue = !e.place && !VENUE.test(e.title) && at.get(key(e)).find(x => VENUE.test(x.title)), x = venue ? { ...e, place: venue.title } : e;
    // From 00:00 to 23:59 is a whole day. It is mostly the feast itself, with its hours in entries of their own.
    if (x.kind !== 'event' && /T00:00/.test(x.start) && x.end && x.end.slice(0, 10) === x.start.slice(0, 10) && /T23:59/.test(x.end)) return { ...x, start: x.start.slice(0, 10), end: null, allDay: true };
    // Calendars write 00:00 when nobody filled in the hour. Only the Resurrection and New Year's Eve really start at midnight.
    if (x.kind !== 'event' || !/T00:00/.test(x.start) || (x.end && !/T(?:00:00|23:59)/.test(x.end)) || /midnight|resurrection|anastasi|pascha|new year|μεσάνυχτα|ανάσταση|πάσχα|πρωτοχρον/i.test(x.title)) return x;
    const start = x.start.slice(0, 10), last = x.end && ymd(Date.parse(x.end.slice(0, 10) + 'T00:00Z') + (/T23:59/.test(x.end) ? DAY : 0)), end = last > start && Date.parse(last) - Date.parse(start) > DAY ? last : null; return { ...x, start, end, allDay: true, ...(!end && { noHour: true }) };
  });
}
const icsText = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const fold = line => { const enc = new TextEncoder(), out = []; let cur = '', n = 0; for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 74) { out.push(cur); cur = ' '; n = 1; } cur += ch; n += b; } out.push(cur); return out.join('\r\n'); };
/** How long an event stands in a calendar when the organizer gives no end. The entry says that this is a guess. */
export const GUESS = 72e5, NO_END = 'The organizer gave no end time. The two hours are a guess.';
export function toIcs(events, { name, tz, stamp = new Date().toISOString(), by = 'Greek Community Events', noEnd = NO_END }) {
  const z = ms => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, ''), hash = s => { let a = 0x811c9dc5; for (const c of s) { a ^= c.codePointAt(0); a = Math.imul(a, 0x01000193); } return (a >>> 0).toString(36); }, L = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${by}//EN`, 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:' + icsText(name), 'X-WR-TIMEZONE:' + tz, 'REFRESH-INTERVAL;VALUE=DURATION:P1D'];
  for (const e of events) {
    let open = false; L.push('BEGIN:VEVENT', `UID:${hash(e.title + e.start)}-${hash(e.source + e.start)}@${by.toLowerCase().replace(/ /g, '-')}`, 'DTSTAMP:' + z(Date.parse(stamp)));
    if (e.start.length === 10) { const last = e.end && e.end.slice(0, 10) > e.start ? e.end.slice(0, 10) : ymd(Date.parse(e.start + 'T00:00Z') + DAY); L.push('DTSTART;VALUE=DATE:' + e.start.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + last.replace(/-/g, '')); }
    else { const at = e.tz || tz, s = toUtc(e.start, at), en = e.end && e.end.length > 10 ? toUtc(e.end, at) : 0; open = !(en > s); L.push('DTSTART:' + z(s), 'DTEND:' + z(open ? s + GUESS : en)); }
    L.push('SUMMARY:' + icsText(e.title)); if (e.place) L.push('LOCATION:' + icsText(e.place)); const says = [e.about, e.source, open && noEnd].filter(Boolean); if (says.length) L.push('DESCRIPTION:' + icsText(says.join('\n'))); if (e.url) L.push('URL:' + e.url); L.push('END:VEVENT');
  }
  return [...L, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
