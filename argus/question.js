// What a question is about: "does coffee affect sleep?" is about two things, and a text about them seldom says the question word for word. So Argus looks for texts that say both. No DOM here.
// The rules read a copy in small letters without accents that has the same length, so that every part keeps its own letters.
const rule = re => new RegExp(re.replace(/ς/g, 'σ'), 'ud');
const VERB = 'cause|cure|affect|prevent|reduce|increase|improve|treat|trigger|stop|damage|hurt|harm|kill|boost|lower|raise|change|replace|influence|worsen|ruin|break|block|strengthen|weaken|support|beat|fix|slow|lead to|contribute to|protect against|protect from|interfere with|help with|help against|help|work for|work against|work with|run on|eat|drink|survive|learn|feel|see|hear|need|use|make';
const DOES = 'causes|cures|affects|prevents|reduces|increases|improves|treats|triggers|damages|harms|boosts|lowers|replaces|influences|worsens|ruins|leads to|contributes to|protects against|protects from|interferes with';
const HOW = 'healthy|unhealthy|dangerous|harmful|toxic|poisonous|effective|legal|illegal|bad|good|safe|unsafe|addictive|sustainable|profitable|accurate|secure|vegan|expensive|cheap|possible|real|true|fake|dead|reliable|legit|popular|natural|contagious|useful|important|necessary|conscious|biased|ethical|dying|extinct|overrated|worth it|open source|free';
const SOMEONE = '(?:i|you|we|one|people|someone|somebody|anyone|anybody|everyone|everybody|kids|children)', THE = '(?:the |a |an |any |some )?';
const PLUS = 'effects?|impacts?|benefits?|dangers?|risks|consequences|side effects|advantages|disadvantages|pros and cons|symptoms|causes', PART = 'role|influence|history|origins?|future|importance|use|uses|ethics|economics';
const ART = '(?:ο |η |το |οι |τα |τον |την |τη |του |της |των |τους |τις |ενας |μια |ενα )', INTO = '(?:στο|στη|στην|στον|στα|στους|στις|σε|για|με|κατα)', KANEI = 'προκαλει|προκαλουν|βοηθαει|βοηθα|βοηθανε|βοηθουν|επηρεαζει|επηρεαζουν|μειωνει|μειωνουν|αυξανει|αυξανουν|θεραπευει|θεραπευουν|προλαμβανει|βλαπτει|βλαπτουν|βελτιωνει|βελτιωνουν|αντικαθιστα|θα αντικαταστησει|καταστρεφει|φερνει|ριχνει|ανεβαζει';
/** Each rule names the things with x, y and z, and a word worth a mention with w. `both`: the word is a thing to look for as well. `code`: GitHub is the place. `more`: a word that belongs to the search. */
const RULES = [
  [`^${THE}(?:(?<w>[\\p{L}-]+(?: [\\p{L}-]+)?) )?(?:alternatives?|substitutes?|replacements?|competitors?) (?:to|for|of) (?<x>.+?)(?: (?:for|on) (?<y>.+))?$`, { more: 'alternative' }], [`^(?:(?<w>open[ -]source|free|cheap|private|local) )?(?<x>.+?) alternatives?$`, { more: 'alternative' }], [`^(?:what (?:can|could|should|do) ${SOMEONE} use )?instead of (?<x>.+)$`, { more: 'alternative' }],
  [`^${THE}(?:(?:best|good|top|popular|new|open[ -]source|small|fast) )*(?:(?<x>[^ ]+) )?(?:libraries|library|packages?|frameworks?|sdks?|modules?|crates?|gems?) (?:for|to|that) (?:(?<w>(?!string|processing|testing|training|machine)\\p{L}+ing|read|write|parse|make|build|draw|convert|create|run|test|handle) )?(?<y>.+)$`, { code: true }],
  [`^(?:is there |are there |what (?:is|are) )?${THE}(?:strong |known |real |causal )?(?:link|links|relationship|relation|connection|correlation|association|interaction)s? between (?<x>.+?) and (?<y>.+)$`],
  [`^(?:what (?:is|are) )?${THE}(?:(?:long|short)[ -]term |health |possible |main |negative |positive )?(?<w>${PLUS}) of (?<x>.+?) (?:on|in|for|to|over|compared to) (?<y>.+)$`], [`^(?:what (?:is|are) )?${THE}(?:(?:long|short)[ -]term |health |possible |main |negative |positive )?(?<w>${PLUS}) of (?<x>.+)$`, { both: true }],
  [`^(?:what (?:is|are) )?${THE}(?:${PART}) of (?<x>.+?) (?:on|in|for) (?<y>.+)$`],
  [`^(?:what (?:is|are) )?${THE}(?:best|cheapest|fastest|safest|healthiest|easiest|right) (?:way|ways|time|place|places|method|methods|thing|things) to (?<w>\\p{L}+) (?<x>.+)$`, { verb: true }], [`^(?:what (?:is|are) )?${THE}(?<w>best|cheapest|safest) (?:time|place|places) for (?<x>.+)$`], [`^(?:what (?:is|are) )?${THE}(?<w>best|cheapest|fastest|safest|healthiest|good|top) (?!practices? )(?<x>.+?) (?:for|to|in) (?<y>.+)$`],
  [`^(?:(?:how|why|when|where) )?(?:do|does|did|can|could|will|would|should|is|are) (?!${SOMEONE} |there |it )(?<x>.+?)(?: really| actually| still| also| ever)? (?<w>${VERB}|replacing|causing|killing|changing|hurting|ruining|helping) (?<y>.+)$`],
  [`^(?:how |why |whether |if |that )?(?!what |which |who )(?<x>.+?) (?<w>${DOES}) (?<y>.+)$`],
  [`^is it (?:${HOW}|ok|okay|normal) (?:for (?:\\p{L}+ )+?)?to (?<w>\\p{L}+) (?<x>.+)$`, { verb: true }], [`^(?:(?:is|are|was|were) (?!there |it )|(?:whether|if|that|why|how) (?=.+ (?:is|are|was|were) ))(?<x>.+?) (?:(?:is|are|was|were) )?(?:really |still |actually |considered |that |so |too )?(?<w>${HOW})(?: (?:for|to|in|with|on|during) (?<y>.+))?$`], ['^(?:do|does) (?!it )(?<x>.+?) (?:really |actually |still )?(?<w>work|exist|matter|help|last|expire)$'],
  [`^what happens (?:if|when) ${SOMEONE} (?<w>\\p{L}+) (?<x>.+)$`, { verb: true }], [`^how (?<w>${HOW}) (?:is|are) (?<x>.+?)(?: (?:for|to|in|with|on|during) (?<y>.+))?$`],
  ['^who (?<w>invented|founded|created|discovered|wrote|started|owns|runs|built|designed|painted|composed|directed|made) (?<x>.+)$'], ['^(?:when|where|how|by whom) (?:was|were) (?<x>.+?) (?<w>\\p{L}+ed|born|built|found|made|written|begun)$'],
  ['^(?:is|are) (?<x>.+?) worth (?<w>\\p{L}+ing)(?: .+)?$'], ['^is it worth (?<w>\\p{L}+ing) (?<x>.+)$', { verb: true }],
  ['^(?:when|where|how) (?:did|does|do) (?<x>.+?) (?<w>start|begin|end|die|fail|collapse|happen|originate|fall|spread)$', { both: true }],
  ['^why (?:is|are|was|were|do|does|did) (?!(?:everyone|everybody|people|so many people) (?:talking about|using|leaving|love|hate|like) )(?<x>.+?)(?: so| such an?| too| very)? (?<w>\\p{L}+)(?: so much| a lot| so often)?$', { both: true }],
  [`^(?:how to|(?:how|where) (?:do|can|should|could) ${SOMEONE}|ways to|should ${SOMEONE}|(?:can|could|may) ${SOMEONE}) (?<w>\\p{L}+) (?<x>.+?)(?: fast| quickly| easily| safely| at home| online| for free| from scratch)?$`, { verb: true }],
  ['^how (?:much|many) (?<x>.+?) (?:is|are) (?:there )?in (?<y>.+)$'], ['^how much (?:do|does|did) (?<x>.+?) (?<w>cost|weigh|earn|sleep|eat|pay)$', { both: true }], [`^how (?:much|many) (?!do |does |did |is |are )(?<x>.+?) (?:do|does|should|can|is|are) (?:.+)$`], ['^what (?<w>causes|cures|prevents|triggers|treats|helps|reduces|lowers|improves) (?:with )?(?<x>.+)$', { both: true }], [`^(?:what|which) (?<x>.+?) (?:helps?|causes?|prevents?|treats?|works? for|(?:is|are) good for|reduces?|lowers?|improves?) (?:with )?(?<y>.+)$`],
  ['^(?:is|are) there (?:(?:a|an|any|some) )?(?<x>.+)$'],
  // What is left of the questions that a yes or a no answers: "is TikTok banned in Italy", "is Python slow", "should cities ban cars".
  [`^(?:is|are|was|were) (?!${SOMEONE} |there |it |this |that |these )(?<x>.+?) (?<w>\\p{L}+(?:ed|en|ing)) (?:in|by|for|on|from) (?<y>.+)$`], [`^(?:is|are) (?!${SOMEONE} |there |it |this |that |these )(?<x>[^ ]+(?: [^ ]+)?) (?<w>\\p{L}+)$`], [`^(?:should|do|does|did|can|could|will|would) (?!${SOMEONE} |there |it |this |that |these |the |a |an )(?<x>[^ ]+) (?<w>\\p{L}+) (?!of |in |on |for |with |to |from |by |at )(?<y>.+)$`],
  // «κάνει κακό ο καφές στον ύπνο;», «προκαλεί το κινητό πονοκέφαλο;», «ο καφές επηρεάζει τον ύπνο»
  [`^(?:κανει|κανουν|ειναι) (?:κακο|κακη|κακος|καλο|καλη|καλος|κακα|καλα|επικινδυν\\p{L}+|ασφαλ\\p{L}+|υγιειν\\p{L}+|βλαβερ\\p{L}+|αποτελεσματικ\\p{L}+) ${ART}?(?<x>.+?) ${INTO} (?<y>.+)$`], [`^ειναι ${ART}?(?<x>.+?) (?<w>επικινδυν\\p{L}+|ασφαλ\\p{L}+|υγιειν\\p{L}+|βλαβερ\\p{L}+|αποτελεσματικ\\p{L}+|νομιμ\\p{L}+|παρανομ\\p{L}+|εθιστικ\\p{L}+)(?: ${INTO} (?<y>.+))?$`], [`^(?:κανει|κανουν|ειναι) (?:κακο|καλο|κακα|καλα|επικινδυν\\p{L}+|ασφαλ\\p{L}+|υγιειν\\p{L}+|βλαβερ\\p{L}+|αποτελεσματικ\\p{L}+) (?<x>${ART}.+)$`],
  [`^(?:αν |πως |γιατι |οτι )?(?:${KANEI}) ${ART}(?<x>.+?) (?:${INTO}|τον|την|τη|το|τους|τις|τα) (?<y>.+)$`], [`^(?:αν |πως |γιατι |οτι )?(?:${KANEI}) ${ART}(?<x>[^ ]+) (?<y>.+)$`], [`^(?:αν |πως |γιατι |οτι |ποι\\p{L}+ )?${ART}?(?<x>.+?) (?:${KANEI}) (?:${INTO} )?(?<y>.+)$`],
  [`^(?:(?:ποια|ποιες|ποιοι|ποιος|τι) (?:ειναι |ειναι )?)?${ART}?(?:επιδρασ\\p{L}+|επιπτωσ\\p{L}+|οφελ\\p{L}+|κινδυν\\p{L}+|επιρρο\\p{L}+|συνεπει\\p{L}+|ρολο\\p{L}*|σημασια) (?:του |της |των |απο ${ART}?)(?<x>.+?) ${INTO} (?<y>.+)$`], [`^(?:(?:ποια|ποιες|ποιοι|ποιος|τι) (?:ειναι )?)?${ART}?(?<w>επιπτωσεις|οφελη|κινδυνοι|παρενεργειες|συνεπειες|συμπτωματα|αιτιες) (?:του |της |των |απο ${ART}?)(?<x>.+)$`, { both: true }],
  [`^(?:(?:ποια|υπαρχει) (?:ειναι )?)?${ART}?(?:σχεση|συνδεση|συσχετιση) (?:αναμεσα |μεταξυ )?(?:σε |στο |στη |στην |στον |του |της |των )?(?<x>.+?) (?:και|με) (?<y>.+)$`],
  [`^(?:(?<w>δωρεαν|φθην\\p{L}+) )?(?:εναλλακτικ\\p{L}+|αντικαταστατ\\p{L}+)(?: λυσ\\p{L}+)? (?:για|του|της|των|στο|σε) (?<x>.+)$`, { more: 'alternative' }], ['^(?:ποιος|ποιοι|ποια) (?<w>εφηυρε|ανακαλυψε|ιδρυσε|εγραψε|εφτιαξε|δημιουργησε|ζωγραφισε|συνεθεσε|σκηνοθετησε) (?<x>.+)$'],
  [`^(?:ποι\\p{L}+ ειναι )?${ART}?(?:καλυτερ\\p{L}+|φθηνοτερ\\p{L}+) (?<x>.+?) για (?<y>.+)$`], ['^πως (?:να|μπορω να|μπορουμε να|θα) (?<w>\\p{L}+) (?<x>.+?)(?: στο σπιτι| γρηγορα| ευκολα| δωρεαν| μονος μου| μονη μου)?$', { verb: true }], [`^γιατι (?<w>\\p{L}+) ${ART}(?<x>.+)$`, { both: true }], ['^(?:μπορω|μπορουμε|πρεπει|κανει|επιτρεπεται) να (?<w>\\p{L}+) (?<x>.+)$', { verb: true }],
].map(([re, o = {}]) => [rule(re), o]);

/** Little words that name nothing by themselves. */
const SMALL = new Set("a an the of in on for with and or to by at from as is are was were be been being it its this that these those my your our their his her i you we they me us them one some any all more most very so too not no do does did can will would should how what when where why who which up out about than then into people everyone everybody someone over there here have has had get got good best new like much many just also still really among during against after ο η το οι τα τον την τη του τησ των τουσ τισ ενασ μια ενα και κι ή με σε για απο προσ στο στη στην στον στα στουσ στισ να θα δεν μην που πωσ τι ποιοσ ποια ποιο ειναι ηταν μου σου μασ σασ αυτο αυτη αυτοσ κατα μετα πολυ πιο".split(' '));
const bare = w => w.replace(/[^\p{L}\p{N}]+/gu, '');
/** The words of a text that name something. */
export const naming = flat => flat.split(/\s+/).filter(w => bare(w) && !SMALL.has(bare(w)));
const HEAD = rule("^(?:(?:the|a|an|my|your|our|their|his|her|its|some|any|more|too|so|very|much|many|lots? of|you|me|us|people|ο|η|το|οι|τα|τον|την|τη|του|της|των|τους|τις|εναν?|ενας|μια|στο|στη|στην|στον|στα|στους|στις|σε|για|to|with|be) )+"), FOOT = rule(' (?:working|living|based|used|made|fast|quickly|every day|per day|a day|at night|καθε μερα|μου|σου|μας|σας)$'), CUT = rule(' (?:in|for|with|on|among|during|against|after|before|from|and|over|outside|inside|near|via|using|στο|στη|στην|στον|στα|στους|στις|σε|για|με|κατα|απο|μετα|του|της|των|και) ');
/** The things in a text that prepositions hold together, at most three: "microplastics in drinking water" is about microplastics and about drinking water. */
export function pieces(s, flat) {
  const out = []; for (let t = s; t && out.length < 3;) {
    const m = CUT.exec(flat(t)), last = !m || out.length === 2; let p = last ? t : t.slice(0, m.index); t = last ? '' : t.slice(m.index + m[0].length);
    for (let x; (x = HEAD.exec(flat(p)));) p = p.slice(x[0].length); p = p.replace(/^[\s,]+|[\s,]+$/g, ''); const f = FOOT.exec(flat(p)); if (f) p = p.slice(0, f.index); if (naming(flat(p)).length && !out.some(x => flat(x) === flat(p))) out.push(p);
  }
  return out;
}
/** What a question asks about: { parts, prefer, sources }, or null when no rule knows it. */
export function question(s, flat) {
  const f = flat(s); for (const [re, o] of RULES) {
    const m = re.exec(f); if (!m) continue; const g = k => (m.indices.groups?.[k] ? s.slice(...m.indices.groups[k]) : ''), w = g('w'), said = w && (!SMALL.has(flat(w)) || flat(w) === 'best') ? w : '';
    let parts = ['x', 'y'].flatMap(k => pieces(g(k), flat)); if (o.code) parts = parts.map((p, i) => (i && !/(?:kubernetes|postgres|pandas|jenkins|rails|[iu]s)$/i.test(p) ? p.replace(/([a-z]{2,}[^s\W])s$/i, '$1') : p)); if (!parts.length && !(o.both && said)) continue;
    const prefer = []; if (o.more) { parts = [...parts.slice(0, 1), o.more]; if (g('y')) prefer.push(g('y')); }
    if (said) { if (o.both || (o.verb && parts.length < 2 && naming(flat(parts[0])).length < 2)) parts = o.verb ? [said, ...parts] : [...parts, said]; else if (!/^(?:help|make|use|need|get|have|worth it|the|any|some|other|good|real|true)$/.test(flat(said))) prefer.push(said); }
    return { parts: [...new Set(parts)].slice(0, 3), prefer, sources: o.code ? ['github'] : null };
  } return null;
}
/** What the search should leave out, said at the end: "but not Tesla", ", except Tesla", "-tesla", «εκτός από την Tesla». Returns { rest, exclude }. */
const NOT = rule('(?:(?:,|,? but|,? αλλα) (?:not|no|οχι)|,? (?:except(?: for)?|excluding|other than|apart from|not including|εκτος απο|εκτος|πλην|εξαιρωντας)) (?<n>.+)$');
export function without(s, flat) {
  const exclude = []; let rest = s; const m = NOT.exec(flat(rest)); if (m && m.index > 0) { exclude.push(...rest.slice(...m.indices.groups.n).split(/,| or | and | nor | και | ή | ούτε /i)); rest = rest.slice(0, m.index); }
  rest = rest.replace(/ -(\p{L}[\p{L}\p{N}]+)(?= |$)/gu, (_, x) => { exclude.push(x); return ''; }).trim(); if (!rest) return { rest: s, exclude: [] };
  return { rest, exclude: exclude.map(x => { let p = x.trim(); for (let h; (h = HEAD.exec(flat(p)));) p = p.slice(h[0].length); return p; }).filter(Boolean).slice(0, 20) };
}

export const MONTHS = [['jan', 'ιανουαρ|γεναρ'], ['feb', 'φεβρουαρ|φλεβαρ'], ['mar', 'μαρτ'], ['apr', 'απριλ'], ['may', 'μαι'], ['jun', 'ιουν'], ['jul', 'ιουλ'], ['aug', 'αυγουστ'], ['sep', 'σεπτεμβρ'], ['oct', 'οκτωβρ'], ['nov', 'νοεμβρ'], ['dec', 'δεκεμβρ']], EN = 'jan(?:uary)?|feb(?:ruary)?|march|april|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?', EL = MONTHS.map(m => m[1]).join('|');
export const SEASONS = [['winter|χειμων', 12], ['spring|ανοιξ', 3], ['summer|καλοκαιρ', 6], ['autumn|fall|φθινοπωρ', 9]], LATER = '(?: onwards?| on| and later| and after| and newer| to (?:now|today|date)| και μετα| κι επειτα| και επειτα| εως σημερα| μεχρι σημερα)?', NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEK = ['sun|κυριακ', 'mon|δευτερ', 'tue|τριτ', 'wed|τεταρτ', 'thu|πεμπτ', 'fri|παρασκευ', 'sat|σαββατ'], DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const SINCE = [
  '(?:,? )(?:since|from|απο)(?: last| on)?(?: την| τη| το)? (?<d>(?:sun|mon|tues|wednes|thurs|fri|satur)day|(?:κυριακ|δευτερ|τριτ|τεταρτ|πεμπτ|παρασκευ|σαββατ)\\p{L}*)$',
  `(?:,? )(?<how>since|from|after|in|of|during|απο|μετα|για)(?: early| late| mid)?(?: the year)?(?: το| τον| την)? (?:(?<m>${EN}|(?:${EL})\\p{L}*)(?: of| του)? )?(?<y>(?:19|20)\\d\\d)${LATER}$`, `(?:,? )(?<how>το) (?<y>(?:19|20)\\d\\d)$`,
  `(?:,? )(?:since|from|after|απο|μετα)(?: last| early| late)?(?: τον| το)? (?<m>${EN}|(?:${EL})\\p{L}*)${LATER}$`, `(?:,? )(?:(?:since|from|in|during|over) )?(?:this|last|the past) (?<s>winter|spring|summer|autumn|fall)$`, `(?:,? )(?:(?:φετος|αυτο|αυτον|αυτη|περσι|απο)(?: το| τον| την)?|το φετινο|τον φετινο|τη φετινη|την φετινη) (?<s>(?:χειμων|ανοιξ|καλοκαιρ|φθινοπωρ)\\p{L}*)$`,
  `(?<how> )(?<y>20\\d\\d)$`,
].map(rule);
/** Since when: "since 2020", "from October", "this summer", «από το 2020». Returns { rest, days, from, year }, or null. A year alone at the end is a time only behind three words that name something, because "Euro 2024" is a name. */
export function since(s, flat, now) {
  const f = flat(s), Y = now.getUTCFullYear(), M = now.getUTCMonth() + 1; for (const [i, re] of SINCE.entries()) {
    const m = re.exec(f); if (!m || !m.index) continue; const { m: month, y: year, s: season, d, how } = m.groups, rest = s.slice(0, m.index).trim(); if (d) { const at = WEEK.findIndex(w => new RegExp(`^(?:${w})`, 'u').test(d)); return naming(flat(rest)).length ? { rest, days: (now.getUTCDay() - at + 7) % 7 || 7, from: DAY[at], year: null } : null; } let y = +year || 0, mo = 1; if (i === SINCE.length - 1 && naming(flat(rest)).length < 3) continue; if (how === 'of' && !month) continue;
    if (month) { mo = MONTHS.findIndex(([en, el]) => month.startsWith(en) || new RegExp(`^(?:${el})`, 'u').test(month)) + 1; y ||= mo <= M ? Y : Y - 1; } if (season) { mo = SEASONS.find(([re]) => new RegExp(`^(?:${re})`, 'u').test(season))[1]; y = mo <= M ? Y : Y - 1; } if (/^(?:after|μετα)$/.test(how) && !month) y++;
    const days = Math.ceil((now - Date.UTC(y, mo - 1, 1)) / 864e5); if (days < 1 || days > 20000 || !naming(flat(rest)).length) continue; return { rest, days, from: month || season ? `${NAMES[mo - 1]} ${y}` : String(y), year: year && /^(?:in|of|το| )$/.test(how) ? year : null };
  } return null;
}
