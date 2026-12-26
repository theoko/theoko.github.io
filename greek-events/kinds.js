// What parish calendars write besides outings, read off the titles that one word had put in the wrong list: saints of the day, days counted from Easter, games, groups, halls kept for somebody.
// The patterns are for titles in lower case without accents, except where a name must begin with a capital.

/** The parish's own business, also when the title names a meal or a trip: "Philoptochos Board Mtg", "Garage Sale Drop Off", "WYR Departure", who serves that day, "Acolytes Serving", the baking before a sale, or the streets where the priest blesses houses that day. */
export const BUSINESS = /\bmtgs?\b|\bgeneral assembl|\bclergy.?laity\b|\bclergy (?:retreat|christmas)|\bearly dismissal\b|\bdrop.?off\b|\block.?down\b|\b(?:municipal|primary|general|council|board) elections?\b|\b(?:spring|winter|summer|school|christmas|easter) break\W*$|\bregistration\b.*\b(?:begins|opens?)\b|\bdeparture\W*$|\bbaking\b.{0,40}\bfor (?:the )?festival|\bfestival baking\b|\bvasilopita baking\b|\bpass(?:ing)? (?:the |of the )?tray\b|^\W*[\w ]+ serving\W*$|\b(?:house|home) blessings?\b|\((?:north|south|east|west) of [^)]*\b(?:rd|road|st|street)\b/;
/** Things to go to that no other word gives away: "Ss Raphael & Irene Presents …", "GOYA Christmas Dance", "Philoptochos Speaker". */
export const OUTING = /\bpresents\b|(?<!\b(?:basket|volley|soft|base|foot|dodge|b)[ .-]?)\bball\b(?! (?:game|field|practice|team))|\bbanquet|\bcr?abaret\b|\b(?:christmas|valentine'?s?|new year'?s?(?: eve)?|easter|halloween|spring|winter|summer|annual|father.?daughter)(?: day)? dance\b(?! (?:practice|class|lesson|group|troupe|rehears|program))|\bshort course\b|^\W*presentation:|\bspeaker\b|\bscavenger\b|\begg (?:hunt|dyeing|dying|decorating)|\bskating\b|\bski\b|\bexcursion\b|\bbuffet\b|["”’']\s*presentation\b|\S.*(?<!\bthe )\bpresentation\W*$/;
/** The great services of Holy Week and Easter, also where a dinner follows them. */
export const VIGIL = /^\W*(?:the )?(?:vigil for the holy|resurrection vigil|holy passion of|honou?rable,? (?:and )?glorious)\b/;
/** Groups and games that carry the name of a saint, and classes about the services: "St. Sample B1 vs St. Other B1", "St. Sample Support Group", "Orthodoxy 101". */
export const GROUPS = /\b[a-z]{0,2}\d?vs\b|\b(?:boys|girls) v\.? |\b(?:support|service|study|men'?s|women'?s|ladies|prayer) group\b|\bsts?\.? \p{L}+ fellowship\W*$|\bgym league\b|^\W*orthodoxy (?:lived|101|study)\b|^\W*orthodox life\b|^\W*ss(?::|\s+\d)|\bsts?\.? \p{L}+(?:'?s)? (?:kitchen|table)\b|\bholy smokes\b|^(?!.*(?:akathist|blessing|vespers|liturg|para[ck]l).*\bbible).*\bbible (?:study|sessions?)\b/u;
/** Lessons about a service are lessons: "Class: The Divine Liturgy", "Greek School - Greek of the Liturgy for Beginners". */
export const LESSON = /^\W*(?:class|course|seminar)\s*[:–—-]|^\W*greek school\W+greek of\b|\bbook study\b|^\W*liturgical (?:sunday|church) school\W*$/;
/** Services and days of the church year in the words that parishes use for them, misspelled ones too. */
export const CHURCH = new RegExp([
  /(?:after|of|before) (?:holy |great |orthodox )?pascha\b|\brenewal (?:mon|tues|wednes|thurs|fri|satur)day|\b(?:cheese|meat) ?fare\b|\bpure monday\b|\btriodi[ao]n\b/,
  /day of (?:the .{1,14} of )?(?:great )?lent\b|\bweek of (?:great )?lent\b|^\W*(?:beginning of |start of )?(?:great (?:and holy )?)?lent\b[\W\d]*$|\bsunday (?:the )?\d+\w* of\b|^\W*(?:orthodox |greek )?(?:easter|pascha)(?:\W+pascha)?\W*$/,
  /[yi]papant[ie]|^\W*ephiphany\W*$|\bsaturday of laz[ae]?r|\bst[au]+r?day of (?:the )?souls|\bsalutations?\b|\bpre-?communion\b|\bpre-?sanctified\b|\bdoxology\b|\blamentations\b|\blitourg|\bagiasmo/,
  /^\W*(?:the )?(?:(?:1st|3rd|6th|9th|first|third|sixth|ninth) )?hours?\W*(?:$|[-–&]|followed)|\bgreat canon\b|^\W*(?:the )?canon\b(?: of\b|\W*$)|\bvigil (?:of|for) (?:the )?(?:holy|nativity|pascha|resurrection|feast)|\b(?:holy|resurrection|all.?night|nativity) vigil\b|\bvigil before the cross|\bcan+on of the resurrection\b|^\W*come,? receive the light\b/,
  /\bpassion (?:gospels?|of (?:our|the|christ))|\b(?:12|twelve) (?:passion )?gospels?\b|\bapokath[ie]l|\bdescent from the\b|\btaking down from\b|\bprocession of the (?:holy |precious )?cross|\bsanctification of the|\bholy anointing\b|\bevening prayers?\b/,
  /\btranslation of (?:the )?relics|\buncovering of relics|\bfinding (?:of )?(?:the )?.{0,16}\bhead\b|\bremoval (?:to|of) (?:the )?relics|^\W*(?:leave.?taking|leave|apodosis) of (?:the )?(?:epiphany|theophany|christmas|nativity|pascha|annunciation|dormition|transfiguration|ascension|pentecost|cross|exaltation)|^\W*before (?:the )?(?:epiphany|theophany|christmas|nativity)\W*$|\bfeast ?day (?:of|:)|\bholy fathers\b/,
  /^\W*agi(?:os|as|a|oi|on) [a-z]+(?: [a-z]+)?\W*$|\bprocession of (?:the )?(?:holy )?icons?\b|\bsaturday of la[sz][aeu]?r[aou]s|\bholy communion for\b|^\W*sacraments\W*$/,
  /νηστει|υπαπαντ|ψυχοσαββ|μεγαλ(?:η|ο|ου|ης) (?:δευτερ|τριτη|τεταρτ|πεμπτ|παρασκ|σαββατ)|μεγαν? σαββ|^\W*(?:κυριακη )?[α-ω]{1,3}\W{0,2} (?:λουκα|ματθαιου|ιωαννου|μαρκου)|λαζαρου|ζωοδοχ|πατρ\.|αρχιεπισκ|του θωμα|μυροφορ|μαρτυς|τριωδι|ακαθιστ|κυριακη .{1,4} (?:των|του)/,
].map(r => r.source).join('|'));
/** The parish's week in words that no other list has: "TGIS", "Little Angels", "Coffee Hour". "Western Easter" and "Happy New Year" only fill a day. */
export const WEEKLY = /\bbook ?club\b|\bcourses?\b|\bintro(?:duction)? to orthodox|\borthodoxy 101\b|\bascending in orthodoxy\b|^\W*(?:rec\W+|jr\.?\W+)?(?:hope|joy|goyo)\b|\blittle (?:angels|lambs)\b|\btoddler|\bplaygroup\b|^\W*(?:hall\W+)?tgis\b|\b(?:coffee|fellowship) hour\b|\bcoffee (?:social|fellowship|connection)\b|\bfellowship\W*$|\bfeed the hungry\b|\bfood (?:pantry|drive|distribution)\b|^\W*happy new year\W*$|^\W*(?:mother|father)[’']?s[’']? day\W*$|^\W*mlk\b|^\W*(?:western|catholic) easter\b|\bteen talk\b/;

const OTHER = /fest|dinner|lunch|brunch|breakfast|meeting|school|party|picnic|dance|gala|trip|visit|\bsales?\b|class|retreat|camp|parish|church|tournament|concert|show|tour|live|glendi|luncheon|parade|night|race|fair/i;
// The names that open a line of the church calendar. Behind them stands who the saint was: "Conon the Gardener", "Leo, Bp. of Catania", "Gregory Palamas".
const NAME = '(?:sts?\\.? |saints? )?(?:agath[ao]|alexis|andrew|ant[h]?on(?:y|ios)|aristarchus|athanas(?:ius|ios)|basil|bas+ianos|charalambos|haralambos|clement|conon|constantine|cyril|cyrus|dionysi[ou]s|eleutherius|ephraim|euth[iy]mi[ou]s|eutychius|eugenia|evfrosyn\\w+|gerasim[ou]s|gregory|herodion|ignatius|irene|isaac|isidore|jason|john|joseph|leo|luke|macarius|makarios|malachi|mark|martinian|mary|matthew|maxim[ou]s|melania|meletius|methodius|nicetas|nicholas|onesimus|pachomius|parthenius|paul|peter|philemon|photi[ou]s|polycarp|porphyrius|proclus|sa[bv]+as|simeon|symeon|sophronius|stephen|tarasius|tatiana|theod(?:ore|osius|ora)|theophanes|thomas|timothy|titus|tryphon?|xeni[ao]|xenophon|zosimas)';
const SAINT = new RegExp(`^\\W*${NAME}(?:(?:,| (?:and|&)) [^,]+)?(?:,? (?:the|of|(?:arch)?bishop|patriarch|(?:arch)?b(?:isho)?p\\.?|abp\\.?|pat\\.?|abbot)\\b|,? (?:palamas|climac[ou]s|trichinas|chrysostom|damascene|planas|maximovitch|cassian)\\b| (?:and|&) (?:his|her|their) )`, 'i');
const RANK = /\b(?:abp|archbp|bp|pat|abbot|abbess)\.? of\b|\bof the (?:70|seventy)\b|\bequals?.{1,4}(?:to|of).{1,4}the apostles\b|\bthe unmercenar|^\W*our (?:holy|righteous|venerable) (?:father|mother)\b|^\W*evangelist \p{L}+\W*$/iu, ICON = /^\s*(?:☦|🍇|🧀|🐟)/u;
// How the calendar of the archdiocese opens the text of a day, whatever the title says and in whichever language.
const READINGS = /^\W*(?:Saints, Feasts,? (?:and|&) Readings|Ἅγιοι, ἑορταί)/u;
/** A whole day that only says whose day it is. The signs ☦ 🍇 🧀 🐟 come from the calendar of fasts that parishes subscribe to. */
export const isSaintsDay = e => e.allDay && !e.place && (ICON.test(e.title) || READINGS.test(e.about || '') || ((SAINT.test(e.title) || RANK.test(e.title)) && !OTHER.test(e.title)));

/** Kept for a family or by a volunteer: "Save for Sam", then "Sam - KT" on another day, "Sample (Hall/Kitchen)", or no more than somebody's name at an hour. None of them is open to others, and each names a private person. */
export function bookings(list, known) {
  const plainWord = w => !known(w), times = new Map(), key = e => e.source + '|' + e.title, kept = new Set(), gone = new Set();
  for (const e of list) times.set(key(e), (times.get(key(e)) || 0) + 1);
  for (const e of list) { const m = e.title.match(/^\W*(?:save|hold|reserved?|blocked?)\s+(?:for|by)\s+(\p{Lu}[\p{L}’'-]+)\W*$/iu); if (m && plainWord(m[1])) { kept.add(e.source + '|' + m[1].toLowerCase()); gone.add(e); } }
  for (const e of list) {
    const one = e.title.match(/^\W*(\p{Lu}[\p{L}’'-]+)\s*(?:[-–—]\s*\p{Lu}{1,3})?\W*$/u); if (one && kept.has(e.source + '|' + one[1].toLowerCase())) gone.add(e);
    const room = e.title.match(/^\W*(\p{Lu}[\p{L}’'-]+)\s*\([^)]*\b(?:hall|kitchen|gym)\b[^)]*\)/iu); if (room && plainWord(room[1])) gone.add(e);
    if (times.get(key(e)) === 1 && !e.allDay && !e.place && !e.about && /^\p{Lu}\p{Ll}+ \p{Lu}\p{Ll}+(?:[aio]s|ou|akis|oglou)$/u.test(e.title) && e.title.split(' ').every(plainWord)) gone.add(e);
  }
  return gone;
}
/** "Contact Sam Sample" in a title or a text names a volunteer. Priests and offices stay, they are the parish's own address. */
const ASK = /((?:\b[Cc]ontact|\bCONTACT|\b[Cc]all|\bCALL|\b[Ee]-?mail|\b[Tt]ext|\bRSVP(?: to| with)?|\b[Ss]ee|\b[Ss]peak (?:to|with)|\b[Rr]each out to)\s*:?\s+)(?:(?!(?:Us|The|Our|Your|Church|Parish|Office|Saints?|Sts?|Ss|Fr|Father|Pres|Presvytera|Deacon|Dn|Rev|Philoptochos|Greek|Hellenic|Sunday|Community|Orthodox|Annunciation|Holy|Assumption|Book|Event|Events|More|Page|Flyer|Website|Facebook|Museum|Center|Centre|Cathedral|School|Youth|Festival|Ticket|Tickets|Box|Metropolis|Archdiocese|By|Here|Now|Today|Before|At|For|On|Online|Via|This|All|To|With|Below|Attached|Above|You|If|In|And|Or|January|February|March|April|May|June|July|August|September|October|November|December|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\b)\p{Lu}[\p{L}’'-]+\s+(?:\p{Lu}\.?\s+)?\p{Lu}[\p{L}’'-]+(?:\s*(?:,|&|\/|\band\b|\bor\b)\s*(?=\p{Lu}))?)+/gu;
export const withoutHelpers = text => text.replace(ASK, '$1…').replace(/[\s,;:–—(-]*\bcontact\W*…\W*$/i, '').trim();
/** "The Descent from the Cross3:00 p.m." is written without a space in some calendars. */
export const unglued = title => title.replace(/(\p{L})(?=\d{1,2}[:.]\d\d ?[ap]\.?m\b)/giu, '$1, ');
/** A whole day whose title says the hour, "Orthros 9am Divine Liturgy 10am", begins at that hour. The hours of an office are no event. */
export function atItsHour(e) {
  const day = e.start.slice(0, 10), m = e.allDay && (!e.end || Date.parse(e.end.slice(0, 10)) - Date.parse(day) <= 864e5) && !/office|clos|hours|deadline|\bby \d/i.test(e.title) && e.title.match(/(?<![\d:.])(1[0-2]|0?[1-9])(?:[:.]([0-5]\d))? ?([ap])\.? ?m\b/i); if (!m) return e;
  return { ...e, start: `${day}T${String((+m[1] % 12) + (/p/i.test(m[3]) ? 12 : 0)).padStart(2, '0')}:${m[2] || '00'}`, end: null, allDay: false };
}
