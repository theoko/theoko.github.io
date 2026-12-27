// The field above the results: "papers since 2020, the most cited first", "without GitHub", "free to read", in English and Greek. Reads what a line asks for, picks and orders the results, and says what it did. A word that means nothing here is looked for in the results, as before. No DOM.
import { has, plain as same } from '../assets/lib/alike.js';
import { dayOf } from '../assets/lib/day.js';
import { fold } from './engine.js';
import { MONTHS } from './question.js';

const plain = s => same(fold(s));
const B = '(?<![\\p{L}\\p{N}])', E = '(?![\\p{L}\\p{N}])', rx = (words, flags = 'u') => new RegExp(`${B}(?:${words.replace(/ς/g, 'σ')})${E}`, flags);
const PAPERS = ['openalex', 'crossref'], TALK = ['hackernews', 'bluesky'];
/** What a result can be, with the sources that bring it, and how the page says so in both languages. */
const KINDS = [
  [PAPERS, '(?:research |scientific |academic |journal )?(?:papers?|stud(?:y|ies)|articles? in journals?)|research|(?:επιστημονικ\\p{L}* )?(?:ερευν(?:α|ες|ων)|μελετ(?:η|ες|ων)|εργασι(?:α|ες|ων)|δημοσιευσεις|δημοσιευση)|επιστημονικα αρθρα', 'papers', 'έρευνες'],
  [['github'], '(?:open[ -]source )?(?:repos?|repositor(?:y|ies)|projects?)|(?:source )?code|github|κωδικας?|αποθετηρι\\p{L}*', 'code on GitHub', 'GitHub'],
  [['hackernews'], 'hacker ?news|hn', 'Hacker News', 'Hacker News'], [['gdelt'], 'news(?: articles?| stories| sites)?|headlines|gdelt|νεα|ειδησ(?:εις|η)', 'news', 'ειδήσεις'], [['stackoverflow'], '(?:stack ?overflow )?questions?(?: and answers)?|stack ?overflow|q&a|ερωτησεις', 'Stack Overflow', 'Stack Overflow'],
  [TALK, 'discussions?|threads?|(?:social )?posts?|social media|what people say|συζητησ(?:εις|η)|αναρτησ(?:εις|η)', 'discussions', 'συζητήσεις'], [['bluesky'], 'bluesky', 'Bluesky', 'Bluesky'], [['wikipedia'], 'wikipedia|encyclopa?edia|wiki|βικιπαιδεια', 'Wikipedia', 'Βικιπαίδεια'],
  [['federalregister'], '(?:us )?federal register|(?:us )?(?:government |federal )?(?:rules|regulations?)|κανονισμοι', 'US Federal Register', 'US Federal Register'], [['archive'], '(?:the )?internet archive|archive\\.org', 'Internet Archive', 'Internet Archive'], [['openalex'], 'openalex', 'OpenAlex', 'OpenAlex'], [['crossref'], 'crossref', 'Crossref', 'Crossref'], [['web'], 'web ?pages?|ιστοσελιδες', 'web pages', 'ιστοσελίδες'],
];
const KIND = KINDS.map(k => k[1]).join('|');
const note = (r, k) => (r.notes || []).find(n => n.k === k), from = (r, l) => r.sources.some(s => l.includes(s)), paper = r => from(r, PAPERS);
/** What a source tells about a result. The last entry of a row is what to know about it. */
const KNOWN = {
  free: ['free (?:to read|ones?|access|pdfs?|versions?)|free(?= papers?)|(?:that are |which are |are )?free|open access|(?:without|no) (?:a )?paywalls?|full texts?|pdfs?|(?:that )?i can read(?: for free)?|δωρεαν|ελευθερ(?:α|ες|ης προσβασης)|ανοιχτ(?:ης|η) προσβαση(?:ς)?|χωρις συνδρομη', r => note(r, 'free'), ['free to read', 'διαβάζονται δωρεάν', 'papers not known to be free', 'έρευνες που δεν είναι γνωστό ότι διαβάζονται δωρεάν'], ['Only OpenAlex says which papers are free.', 'Μόνο το OpenAlex λέει ποιες έρευνες είναι δωρεάν.']],
  preprint: ['preprints?|not (?:yet )?(?:peer[- ])?reviewed|unreviewed|προδημοσιευσ\\p{L}*', r => note(r, 'preprint'), ['preprints', 'προδημοσιεύσεις', 'without preprints', 'χωρίς προδημοσιεύσεις']],
  journal: ['(?:peer[- ]?)?reviewed|(?:published )?in (?:a |scientific )?journals?|(?<=(?:only|that are|are|the) )published(?= (?:,|$|ones|papers?|only))|published(?= (?:ones|papers|only))|^ ?published ?$|σε (?:επιστημονικο )?περιοδικ(?:ο|α)|δημοσιευμεν\\p{L}*', r => paper(r) && note(r, 'in') && !note(r, 'preprint'), ['in a journal', 'σε επιστημονικό περιοδικό', 'papers not known to be in a journal', 'έρευνες που δεν είναι γνωστό ότι βγήκαν σε περιοδικό']],
  retracted: ['retracted|withdrawn|retractions?|ανακληθ\\p{L}+|ανακλημεν\\p{L}+|αποσυρθ\\p{L}+', r => note(r, 'retracted') || note(r, 'notice'), ['retracted or with a notice', 'έχουν ανακληθεί ή έχουν προειδοποίηση', 'not retracted', 'δεν έχουν ανακληθεί']],
  archived: ['archived|abandoned|unmaintained|εγκαταλειμμεν\\p{L}*', r => note(r, 'archived'), ['archived by their owners', 'εγκαταλειμμένα', 'not archived', 'όχι εγκαταλειμμένα']],
  active: ['maintained|actively developed|active|still (?:alive|updated)|ενεργα', r => from(r, ['github']) && !note(r, 'archived') && r.date >= back(NOW(), 365), ['changed in the last year and not archived', 'με αλλαγές τον τελευταίο χρόνο', 'without code changed in the last year', 'χωρίς κώδικα με αλλαγές τον τελευταίο χρόνο']],
  licence: ['(?:with )?(?:an? )?(?:open )?licen[cs]ed?|με αδεια', r => note(r, 'licence'), ['with a licence', 'με άδεια χρήσης', 'without a licence', 'χωρίς άδεια χρήσης']],
  comments: ['open for (?:public )?comments?|ανοιχτ(?:α|ο) για σχολια', r => note(r, 'comments'), ['open for comments', 'ανοιχτά για σχόλια', 'not open for comments', 'όχι ανοιχτά για σχόλια']],
  unanswered: ['unanswered|without (?:an? )?answers?|αναπαντητ\\p{L}*', r => note(r, 'open'), ['without an accepted answer', 'χωρίς απάντηση που έγινε δεκτή', 'without unanswered questions', 'χωρίς αναπάντητες ερωτήσεις']], answered: ['answered|with (?:an? )?answers?|απαντημεν\\p{L}*', r => from(r, ['stackoverflow']) && !note(r, 'open'), ['with an accepted answer', 'με απάντηση που έγινε δεκτή', 'without answered questions', 'χωρίς απαντημένες ερωτήσεις']],
};
const VIEWS = { fresh: ['(?:only )?new ones|only new|what(?:\'| i)?s new|not seen(?: before| yet)?|unseen|τα καινουργι\\p{L}+|τι νεο(?: υπαρχει| βρηκε)?|οσα δεν εχω δει', ['new since the search before', 'καινούργια από την προηγούμενη αναζήτηση']], kept: ['(?:what |the ones |ones )?(?:did )?(?:i (?:have )?)?(?:kept|keep)|my (?:list|picks)|(?:οσα |αυτα που |τι )?(?:κρατησα|εχω κρατησει)|κρατημενα', ['that you kept', 'που κράτησες']], out: ['(?:what |the ones |ones )?(?:did )?(?:i )?(?:have )?(?:left|leave) out|(?:οσα |αυτα που |τι )?(?:αφησα|εβγαλα) (?:εξω|απεξω)', ['that you left out', 'που άφησες έξω']] };
const SORT = '(?:sort(?:ed)?|order(?:ed)?|rank(?:ed)?|ταξινομ\\p{L}*)? ?(?:by |with |κατα |με )?(?:the |τα |τις |οι |η |το |την )?', FIRST = '(?: ones?)?(?: first| on top| at the top| πρωτ(?:α|ες|η|ο))?';
/** An order: how it compares, for which results it holds, how it is said, and what to know. */
const ORDERS = {
  cited: [`(?:(?:most|highly|best|widely) )?cited|(?:(?:the )?number of |(?:the )?most )?citations?|most (?:influential|important)|(?:τις |τους )?(?:περισσοτερες|πιο πολλες) (?:αναφορες|παραπομπες)|(?:πιο )?(?:πολυ)?αναφερομεν\\p{L}+|αναφορες|παραπομπες|(?:πιο )σημαντικ\\p{L}+`, r => paper(r) && !TALK.includes(r.source) && r.weight, ['the most cited first', 'πρώτα όσες έχουν τις περισσότερες αναφορές']],
  stars: ['(?:the )?most stars?|most starred|stars?|starred|(?:τα )?(?:περισσοτερα|πιο πολλα) αστερια|αστερια', r => from(r, ['github']) && r.weight, ['the most stars first', 'πρώτα όσα έχουν τα περισσότερα αστέρια']],
  talked: ['(?:the )?most (?:discussed|comments|commented)|comments|(?:τα )?περισσοτερα σχολια|πιο πολυσυζητημεν\\p{L}+', r => +(/([\d,]+) comment/.exec(note(r, 'talk')?.text || '')?.[1] || '').replace(/,/g, ''), ['the most discussed first', 'πρώτα όσα έχουν τα περισσότερα σχόλια'], ['Only Hacker News counts comments.', 'Μόνο το Hacker News μετράει σχόλια.']],
  old: [`oldest|earliest|old(?= (?:first|${KIND}))|παλι(?:α|εσ|εσ)(?= (?:${KIND}))|πιο παλι\\p{L}+|παλι(?:οτερ|αιοτερ|οτατ)\\p{L}+|παλαιοτερ\\p{L}+`, null, ['the oldest first', 'πρώτα τα πιο παλιά']],
  fit: ['(?:best )?fit|scores?|relevance|(?:most )?relevant|(?:πιο )?σχετικ(?:α|ες|οτητα)', null, ['the best fit first', 'πρώτα όσα ταιριάζουν καλύτερα']],
  title: ['titles?|alphabet(?:ical(?:ly)?)?|a ?(?:-|to) ?z|αλφαβητικ\\p{L}*|τιτλο', null, ['by title', 'με τη σειρά του τίτλου']],
  liked: ['(?:most )?(?:popular|liked|upvoted|voted|viewed|downloaded)|popularity|(?:top|best)(?: rated)?|(?:πιο )?(?:δημοφιλ\\p{L}+|γνωστ\\p{L}+)|(?:τα )?καλυτερ\\p{L}+', null, ['the most popular first', 'πρώτα τα πιο δημοφιλή'], ['Each source counts by its own measure: citations, stars, points or likes.', 'Κάθε πηγή μετράει με τον δικό της τρόπο: αναφορές, αστέρια, βαθμούς ή «μου αρέσει».']],
  new: [`(?:most )?(?:recent|recently (?:published|updated))|newest|latest|newer(?= first)|new(?= first| (?:${KIND}))|dates?|time|years?|χρονολογια|ετοσ|(?:νε(?:α|εσ|ο)|καινουρ[γι]\\p{L}+)(?= (?:${KIND}))|(?:πιο )?(?:προσφατ\\p{L}+|καινουρι\\p{L}+)|(?:πιο )νε(?:α|ες|ο|η)|νεοτερ\\p{L}+|τελευται(?:α|ες)|ημερομηνια`, null, ['the newest first', 'πρώτα τα πιο νέα']],
};
/** Orders that are words of every other text need a word that asks for an order. */
const SHY = { title: 'titles?|τιτλο', new: 'dates?|time|years?|ημερομηνια|χρονολογια|ετοσ', fit: 'fit|scores?|relevance', stars: 'stars?', talked: 'comments', cited: 'αναφορες|παραπομπες' };
const NOT = '(?:(?:everything|all|anything|ολα) (?:but|εκτοσ)|without|no|not|except(?: for)?|hide|exclud(?:e|ing)|minus|remove|but not|leave out|other than|apart from|skip|χωρις|οχι|εκτος(?: απο)?|κρυψε|βγαλε|πλην|αλλα οχι)(?: (?:any|the|from|on|those|that are|which are|απο|το|τα|τις|τη|την|τον|τους|στο))*'.replace(/ς/g, 'σ');
const NUMBER = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twenty: 20, a: 1, an: 1, ενα: 1, μια: 1, δυο: 2, τρια: 3, τρεισ: 3, τεσσερα: 4, τεσσερισ: 4, πεντε: 5, εξι: 6, επτα: 7, εφτα: 7, οκτω: 8, οχτω: 8, εννεα: 9, δεκα: 10, εικοσι: 20 }, N = `\\d{1,3}|${Object.keys(NUMBER).join('|')}`, many = s => +s || NUMBER[s] || 1;
/** Questions that another part of the page answers. */
const PANELS = [
  ['taken', '(?:was|were|is|are|has|have) (?:anything|any(?: (?:papers?|of (?:it|them|these)))?|some|something) (?:been )?(?:retracted|withdrawn)|any retractions|εχει ανακληθει κατι|ανακληθηκε κατι'], ['trend', '(?:is|are) (?:it|this|they|interest) (?:still )?(?:growing|popular|trending|dying|dead|rising|falling|increasing)|how popular is (?:it|this)|growth|(?:over|through) (?:time|the years)|(?:per|by|each|every) year|(?:how many )?(?:results |papers )?(?:per|each|every) year|trends?|μεγαλωνει|αυξανεται|μειωνεται|ανα (?:ετος|χρονο)|καθε χρονο'],
  ['who', '(?:who(?:\'s| is| are|’s)?|which (?:authors?|researchers?|people|universit(?:y|ies)|institutions?)) (?:behind|writes?|wrote|works?|publish\\p{L}*|does|leads?|leading)(?: .*)?|(?:who are |which are |ποιοι ειναι )?(?:the )?(?:top|main|leading|best known|most active) (?:authors?|researchers?|people|experts?|universit(?:y|ies)|institutions?)|authors|experts|researchers|ποι(?:ος|οι|α|ες) (?:γραφ\\p{L}+|ειναι πισω|δημοσιευ\\p{L}+|ασχολ\\p{L}+|εχ\\p{L}+ γραψει)(?: .*)?|συγγραφεις|ερευνητες|ειδικοι'],
  ['roots', 'what (?:is|are) (?:it|this|they|these) (?:built|based) on|(?:the )?(?:classics?|foundations?|foundational|seminal|key)(?: (?:works?|papers?|texts?))?|where (?:do i|to|should i|can i) (?:start|begin)|(?:what|which(?: ones?| papers?)?) (?:should|do|can) i read(?: first)?|τι να διαβασω(?: πρωτα)?|σε τι βασιζεται|που στηριζεται|απο που (?:να )?ξεκιν\\p{L}+|κλασικ(?:α|ες)(?: (?:εργα|ερευνες|κειμενα))?'], ['deep', 'is (?:this|that|it) (?:everything|all|complete)|(?:find|load|show|get|search for)(?: me)? more(?: results)?|more results|are there (?:any )?more|(?:αυτα |μονο αυτα )?ειναι ολα|(?:υπαρχουν|εχει|βρες|δειξε)(?: μου)? (?:κι αλλα|περισσοτερα)|περισσοτερα αποτελεσματα'],
  ['missed', '(?:is )?(?:something|anything) missing|what(?:\'s| is|’s) missing|why (?:is|isn\'t|was|wasn\'t|are|can\'t i find|did it not find|didn\'t it find) .*(?:missing|not (?:here|found|in the list))|λειπει κατι|τι λειπει|γιατι δεν (?:βρηκε|ειναι εδω|εχει).*'], ['brings', '(?:grouped? |group )?by source|(?:which|what) sources?(?: .*)?|what does each source bring|(?:how many )?(?:results )?(?:per|by|from each) source|ποια πηγη(?: .*)?|ποιες πηγες(?: .*)?|ανα πηγη'],
].map(([id, words]) => [id, new RegExp(`^(?:and |και )?(?:${words.replace(/ς/g, 'σ')})$`, 'u')]);
/** Words that only hold a sentence together. */
const SMALL = new Set(plain(`only just show me give list find get see i i'm want need would like to a an the of that which who are is was were be been has have had one ones result results thing things entries items all any every everything please first and or also but with about regarding mention mentions mentioning mentioned contain contains containing say says saying sort sorted order ordered filter by published written posted made updated created released what what's how many much are there do does did it its them those these here found my us you can could in on at for from as some then now reset clear
  μονο δειξε μου δωσε φερε βρες θελω να δω τα τις τους το τη την τον των του της ο η οι ενα μια που ειναι ηταν εχει εχουν ολα ολες οσα οσες αυτα αυτες αποτελεσματα αποτελεσμα παρακαλω πρωτα και κι ή για με σχετικα αναφερουν αναφερει λενε λεει γραφουν ταξινομησε ταξινομηση κατα σειρα ποσα ποσες ποσοι τι ποια ποιες ποιο υπαρχουν υπαρχει σε στο στη στην στα στις απο ως δημοσιευτηκαν γραφτηκαν βγηκαν βρηκε βρηκεσ βρεθηκαν βρηκαν`).split(/\s+/));
/** Words that show that somebody talks to the page and does not type a word of a text. */
const TELLING = rx(`only|just|sort|sorted|show|which|that|since|between|before|after|without|except|hide|exclude|excluding|first|ones|how many|about|mention(?:s|ing)?|μονο|δειξε|που|χωρις|εκτος|πρωτα|ποσα|ποσες|για|απο το|πριν|μετα|μεταξυ|κρυψε`);
const NOW = () => clock ?? Date.now(); let clock = null;
const iso = ms => new Date(ms).toISOString().slice(0, 10), back = (now, days) => dayOf(now - days * 864e5), year = now => +dayOf(now).slice(0, 4), pad = n => String(n).padStart(2, '0'), last = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const Y = '(?:19|20)\\d\\d', MONTH = `(?:jan(?:uary)?|feb(?:ruary)?|march|april|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|(?:${MONTHS.map(m => m[1]).join('|')})\\p{L}*)`, AT = `(?:(${MONTH})(?: (?:of |του )?(${Y}))?|(${Y}))`, monthOf = w => MONTHS.findIndex(([en, el]) => w.startsWith(en) || new RegExp(`^(?:${el})`, 'u').test(w)) + 1;
/** The first and the last day of a month or a year. A month without a year is the last one that has begun. */
function span([month, year, alone], now) { const [Y0, M0] = dayOf(now).split('-').map(Number); if (alone) return [`${alone}-01-01`, `${alone}-12-31`]; const m = monthOf(month), y = +year || (m <= M0 ? Y0 : Y0 - 1); return [`${y}-${pad(m)}-01`, `${y}-${pad(m)}-${pad(last(y, m))}`]; }
const UNIT = [['day|ημερ|μερ', 1], ['week|εβδομαδ|βδομαδ', 7], ['month|μην', 30.44], ['year|χρον|ετ', 365.25], ['decade|δεκαετ', 3652.5]], unit = w => UNIT.find(([u]) => new RegExp(`^(?:${u})`, 'u').test(w))[1], UNITS = '(days?|weeks?|months?|years?|decades?|(?:ημερ|μερ|εβδομαδ|βδομαδ|μην|χρον|ετ|δεκαετ)\\p{L}*)', ARTICLE = '(?:(?:το|τον|την|τη|τα|τις|τους|στο|στα|στις|στην|the) )?';
/** Times, the most exact first. Each gives [from, until], where either can be missing. */
const TIMES = [
  [`(?:between|from|απο|μεταξυ) ${ARTICLE}${AT} (?:and|to|until|till|through|και|εως|ως|μεχρι) ${ARTICLE}${AT}`, (m, now) => [span(m.slice(0, 3), now)[0], span(m.slice(3, 6), now)[1]]], [`(${Y}) ?[-–] ?(${Y})`, m => [`${m[0]}-01-01`, `${m[1]}-12-31`]],
  [`(?:after|μετα)(?: απο)? ${ARTICLE}${AT}`, (m, now) => [iso(Date.parse(span(m, now)[1]) + 864e5), null]],
  [`(?:until|till|up to|through|εως|ως|μεχρι) ${ARTICLE}${AT}|${AT} (?:or|and) (?:earlier|older|before)`, (m, now) => [null, span(m[0] || m[2] ? m.slice(0, 3) : m.slice(3, 6), now)[1]]], [`(?:before|older than|earlier than|prior to|πριν(?: απο)?|παλιοτερα απο) ${ARTICLE}${AT}`, (m, now) => [null, iso(Date.parse(span(m, now)[0]) - 864e5)]],
  [`(?:since|starting(?: in| from)?|newer than|later than|απο) ${ARTICLE}${AT}(?: (?:on|onwards?|and (?:on|later|after|newer)|και (?:μετα|επειτα|υστερα)|κι επειτα))?|(?:from|in|published in)? ?${AT} (?:on|onwards?|and (?:on|later|after|newer)|or (?:later|newer)|και (?:μετα|επειτα|υστερα)|κι επειτα)`, (m, now) => [span(m[0] || m[2] ? m.slice(0, 3) : m.slice(3, 6), now)[0], null]],
  [`(?:older than|more than|πριν απο|παλιοτερα απο) (${N}) ${UNITS}(?: (?:old|ago))?`, (m, now) => [null, back(now, Math.round(many(m[0]) * unit(m[1])))]], [`(?:(?:from|in|of|over|within|during|since|newer than|less than|not older than) )?(?:the )?(?:(?:last|past|previous) )?(${N}) ${UNITS}(?: (?:old|ago|back))?|${ARTICLE}τελευται\\p{L}+ (${N}) ${UNITS}`, (m, now) => [back(now, Math.round(many(m[0] || m[2]) * unit(m[1] || m[3]))), null]],
  ['(?:(?:from|in|during|published) )?last year|περσι(?:ν\\p{L}+)?|(?:του |τον |απο τον )?(?:προηγουμενο(?:υ)?|περασμενο(?:υ)?) χρονο(?:υ)?', (m, now) => { const y = year(now) - 1; return [`${y}-01-01`, `${y}-12-31`]; }], ['(?:(?:from|in|during|published) )?this year|(?:το )?φετ(?:ος|ιν\\p{L}+)|αυτο(?:ν)? το(?:ν)? χρονο', (m, now) => [`${year(now)}-01-01`, null]],
  [`(?:(?:from|in|during|over|of) )?(?:the )?(?:last|past|this) ${UNITS}|${ARTICLE}(?:τελευται|περασμεν|προηγουμεν)\\p{L}+ ${UNITS}|αυτ(?:η|ο|ον|ες) ${ARTICLE}${UNITS}`, (m, now) => [back(now, Math.round(unit(m.find(Boolean)))), null]], ['(?:from )?today|σημερ(?:α|ιν\\p{L}+)', (m, now) => [back(now, 0), null]], ['(?:from |since )?yesterday|χθες|χτες', (m, now) => [back(now, 1), null]],
  [`(?:(?:published |written |made |posted )?(?:in|from|of|during)|στο|στον|στη|στην|το|του|τον|για το) ${AT}|(${Y})`, (m, now) => (m[3] ? [`${m[3]}-01-01`, `${m[3]}-12-31`] : span(m, now))],
].map(([words, f]) => [rx(words), f]);

const AND = '(?:,|,? and|,? or|,? και|,? η|,? ουτε|,? nor)';
const LISTS = [[rx(`${NOT} (?:${KIND})(?:${AND} (?:${NOT} )?(?:${KIND}))*`), true], [rx(`(?:(?:only |just |μονο )?(?:from |on |in |απο |στο |στη |στα )?(?:the |το |τη |την |τα |τις )?)(?:${KIND})(?:${AND} (?:from |on |απο |στο |the |το |τη |τα |τις )*(?:${KIND}))*(?: only)?`), false]], EACH = KINDS.map(([ids, words]) => [ids, rx(words, 'gu')]);

/**
 * What a line asks for, or null when it is empty: { el, words, raw, on, off, notes, from, until, order, most, view, inTitle, not, site, lang, panel, told }.
 * `on` and `off` are sources, `notes` pairs of a name in KNOWN and whether it has to hold. `words` are looked for in the results. `told` is false for words alone, and `odd` marks a line that may just as well be words of a text.
 */
export function wanted(text, { now = Date.now() } = {}) {
  const raw = plain(text).replace(/[’‘]/g, "'").replace(/[;?!«»“”"()]/g, ' ').replace(/\.(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim(); if (!raw) return null;
  const w = { el: /[α-ω]/.test(raw), raw, typed: new Map(String(text).split(/\s+/).map(x => x.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')).map(x => [plain(x), x])), words: [], on: [], off: [], notes: [], from: null, until: null, order: null, most: null, view: null, inTitle: [], not: [], either: null, site: null, lang: null, panel: null };
  for (const [id, re] of PANELS) if (re.test(raw)) return { ...w, panel: id, told: true, odd: false };
  let s = ` ${raw} `; const cut = (re, f) => { const m = re.exec(s); if (!m) return false; if (f(m) === false) return false; s = `${s.slice(0, m.index)} , ${s.slice(m.index + m[0].length)}`; return true; };
  // The words of a title first, since they can be anything.
  cut(/ (?:with |that (?:have|has|say) )?(?:the )?(?:words? )?(\S+(?: \S+){0,4}?) (?:in|στον|στο) (?:the |their |its )?(?:title|heading|τιτλο)s?(?= )/u, m => { w.inTitle = m[1].split(' ').filter(x => !SMALL.has(x)); return w.inTitle.length > 0; }) || cut(/ (?:title|titles|τιτλοσ|τιτλο) (?:has|have|contains?|says?|with|που λεει|με|εχει|περιεχει) (\S+(?: \S+)?)(?= )/u, m => { w.inTitle = m[1].split(' '); });
  for (const [k, [words]] of Object.entries(VIEWS)) if (!w.view) cut(rx(words), () => { w.view = k; });
  for (const [re, f] of TIMES) if (!w.from && !w.until) cut(re, m => { [w.from, w.until] = f(m.slice(1), now); });
  // "The five most cited" and "top 10" end the list. An order comes before the kinds, so that "most cited papers" and "best answers" are read whole.
  cut(rx(`(?:the |τα |τις |οι )?(?:top|first|πρωτ(?:α|ες|οι)|καλυτερ(?:α|ες)) (${N})`), m => { w.most = many(m[1]); if (/^(?:the )?top|καλυτερ/.test(m[0]) && !/first/.test(m[0])) w.order = 'liked'; }) || cut(rx(`(?:the |τα |τις |οι )?(${N})(?= (?:πιο |τα |most |best |newest|latest|oldest|highly |top|results|πρωτα|αποτελεσματα|νεοτερ|παλιοτερ|τελευται))`), m => { w.most = many(m[1]); }) || cut(rx(`(\\d{1,2})(?= (?:${KIND})${E})`), m => { w.most = +m[1]; }) || cut(rx(`(?<=(?:newest|latest|oldest|most recent|top|best) )(${N})`), m => { w.most = many(m[1]); });
  const said = {}; for (const [k, [words]] of Object.entries(ORDERS)) { if (w.order && w.order !== 'liked') break; if (w.order === 'liked' && k === 'liked') break; cut(rx(`(${SORT})(${words})(${FIRST})`), m => { if (SHY[k] && new RegExp(`^(?:${SHY[k].replace(/ς/g, 'σ')})$`, 'u').test(m[2]) && !/sort|order|rank|ταξινομ|(?:by|κατα) $/.test(m[1])) return false; if (k === 'liked' && /^(?:top|best)$/.test(m[2])) said.weak = true; w.order = k; }); }
  // What is known about a result, turned round by a "not" before it.
  for (const [k, [words]] of Object.entries(KNOWN)) cut(rx(`(${NOT} )?(?:${words})`), m => { w.notes.push([k, !m[1]]); });
  for (const [re, no] of LISTS) while (cut(re, m => { let left = m[0]; for (const [ids, one] of EACH) left = left.replace(one, () => { w[no ? 'off' : 'on'].push(...ids); return '|'; }); }));
  w.on = [...new Set(w.on)].filter(x => !w.off.includes(x)); w.off = [...new Set(w.off)]; if (w.notes.some(([k, yes]) => k === 'preprint' && yes)) w.on = w.on.filter(x => !PAPERS.includes(x));
  cut(rx(`(?:${NOT} )?(?:(?:only )?(?:written )?in (?:greek|english)|only (?:greek|english)|(?:greek|english) only|(?:μονο )?στα (?:ελληνικα|αγγλικα))`), m => { const x = /greek|ελλην/.test(m[0]); w.lang = x === !new RegExp(`^${NOT} `, 'u').test(m[0]) ? 'el' : 'en'; });
  // What is left names a place, words to leave out, or words to look for.
  for (let more = true; more;) more = cut(/ -(\p{L}[^\s,]*)(?= )/u, m => { w.not.push(m[1]); });
  cut(new RegExp(` ${NOT} ([^,]+?)(?= (?:,|$)|$)`, 'u'), m => { const l = m[1].split(/ (?:and|or|nor|και|η|ουτε) /).map(x => x.split(' ').filter(y => !SMALL.has(y)).join(' ')).filter(Boolean); w.not.push(...l); return l.length > 0; });
  cut(/ ([^\s,]+) or ([^\s,]+)(?: or ([^\s,]+))?(?= )/u, m => { w.either = m.slice(1).filter(Boolean); });
  cut(/ (?:from|on|at|via|απο(?: (?:το|την|τη|τον|τα|τισ))?) ([^\s,]+(?: [^\s,]+){0,2})(?= (?:,|$)|$)/u, m => { const l = m[1].split(' ').filter(x => !SMALL.has(x)); if (!l.length) return false; w.site = l.join(' '); });
  const rest = s.replace(/[,:]/g, ' ').split(/\s+/).filter(Boolean); w.words = rest.filter(x => !SMALL.has(x));
  w.told = !!(w.on.length || w.off.length || w.notes.length || w.from || w.until || w.order || w.most || w.view || w.inTitle.length || w.not.length || w.either || w.site || w.lang); w.odd = w.told && (w.words.length > 0 || !!w.either) && !TELLING.test(raw); return w;
}

/** Greek words change their endings, and English ones take an "s": "παιδια" also finds "παιδιων", and "reviews" finds "review". */
const stem = x => (/^[α-ω]{5,}$/.test(x) ? x.replace(/(?<=^.{4,})(?:ουσ|εων|εισ|[αεηοι]σ|ου|ων|[αεηιουω])$/u, '') : x.length > 4 && /[^s]s$/.test(x) ? x.replace(/(?:ie)?s$/, '') : x);
/** Does a result have every one of the words, each at the start of a word, so that "mit" is not found in "limited"? */
const all = words => { const l = words.map(x => new RegExp(`${B}${stem(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'u')); return r => { const t = plain([r.title, r.about, r.full, ...(r.notes || []).map(n => n.text)].join(' ')); return l.every(x => x.test(t)); }; }, host = r => { try { return new URL(r.url).hostname.replace(/^www\./, ''); } catch { return ''; } };
const at = (r, site) => { const flat = site.replace(/[^\p{L}\p{N}.]/gu, ''); return host(r).includes(flat) || plain(note(r, 'in')?.text).includes(site) || (r.sources.includes('gdelt') && plain(r.about).includes(site)); };
/** A day, a month or a year that lies at least partly in the time. */
const within = (d, a, b) => (!a || d + '-12-31'.slice(d.length - 4) >= a) && (!b || d + '-01-01'.slice(d.length - 4) <= b);
/** A place in its own source from 0, the best, to 1, so that stars and citations can stand in one list. */
function ranks(rows) { const by = new Map(), out = new Map(); for (const r of rows) { const k = r.source || r.sources[0]; by.set(k, [...(by.get(k) || []), r]); } for (const [k, l] of by) { const s = [...l].sort((a, b) => (b.weight || 0) - (a.weight || 0)); s.forEach((r, i) => out.set(r, k === 'wikipedia' || !r.weight ? 1 : i / s.length)); } return out; }
const newest = (a, b) => (b.date || '').localeCompare(a.date || '') || b.score - a.score;

/** The results that a line asks for, in its order: { rows, undated, missing, words }. `where` gives the line under a title, which the plain words may stand in too. */
export function through(rows, w, { where = () => '', now = Date.now() } = {}) {
  if (!w || w.panel) return { rows, undated: 0 };
  const loose = r => has(plain([r.title, r.about, where(r), ...(r.notes || []).map(n => n.text)].join(' ')), w.raw);
  if (!w.told) { const l = rows.filter(loose); return { rows: l.length ? l : w.words.length ? rows.filter(all(w.words)) : rows, undated: 0 }; }
  if (w.odd) { const l = rows.filter(all(w.raw.split(' '))); if (l.length) return { rows: l, undated: 0, plainly: true }; }
  clock = now; let site = w.site, words = w.words; if (site && !rows.some(r => at(r, site))) { words = [...words, ...site.split(' ')]; site = null; }
  const has1 = all(words), without = w.not.map(x => all(x.split(' '))), either = w.either?.map(x => all([x])), fits = r => (!w.on.length || from(r, w.on)) && !(w.off.length && r.sources.every(s => w.off.includes(s))) && w.notes.every(([k, yes]) => !!KNOWN[k][1](r) === yes && (yes || !['free', 'journal'].includes(k) || paper(r))) && (!w.lang || /\p{sc=Greek}/u.test(r.title) === (w.lang === 'el')) && (!site || at(r, site)) && w.inTitle.every(x => plain(r.title).includes(x)) && !without.some(x => x(r)) && (!either || either.some(x => x(r))) && has1(r);
  let l = rows.filter(fits), undated = 0; if (w.from || w.until) { const dated = l.filter(r => r.date); undated = l.length - dated.length; l = dated.filter(r => within(r.date, w.from, w.until)); }
  const only = ORDERS[w.order]?.[1]; if (only) l = l.filter(only);
  if (w.order === 'new' || w.order === 'old') { l = l.filter(r => r.date).sort(newest); if (w.order === 'old') l.reverse(); } else if (only) l = [...l].sort((a, b) => only(b) - only(a)); else if (w.order === 'title') l = [...l].sort((a, b) => a.title.localeCompare(b.title)); else if (w.order === 'fit') l = [...l].sort((a, b) => b.score - a.score); else if (w.order === 'liked') { const rank = ranks(rows); l = [...l].sort((a, b) => rank.get(a) - rank.get(b) || b.score - a.score); }
  clock = null; return !l.length && w.odd ? { rows: rows.filter(loose), undated: 0, plainly: true } : { rows: l.slice(0, w.most || undefined), undated, site, words };
}

/** What a source counts by. A list in the order of a number shows the number. */
const CITED = (n, s) => `cited ${n} time${s}`, COUNTS = { openalex: CITED, crossref: CITED, github: (n, s) => `${n} star${s}`, hackernews: (n, s) => `${n} point${s}`, stackoverflow: (n, s) => `${n} vote${s}`, bluesky: n => `${n} likes and reposts`, archive: (n, s) => `${n} download${s}` };
export function measure(r, w) {
  if (!w?.told || !['cited', 'stars', 'liked'].includes(w.order) || !r.weight) return ''; const n = r.weight.toLocaleString('en-US'), id = COUNTS[r.source] ? r.source : r.sources.find(s => COUNTS[s]); if (!id || (r.about || '').includes(`${n} ${id === 'github' ? 'star' : id === 'hackernews' ? 'point' : 'vote'}`)) return '';
  return COUNTS[id](n, r.weight === 1 ? '' : 's');
}
const day = (d, el) => new Date(d + 'T12:00Z').toLocaleDateString(el ? 'el-GR' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }), whole = (a, b) => a?.endsWith('-01-01') && b?.endsWith('-12-31');
/** What was made of a line, in its own language: { said, know }. `got` is what `through` gave. */
export function told(w, got = {}) {
  const L = (en, el) => (w.el ? el : en), i = +w.el, l = []; if (!w.told || w.panel || got.plainly) return { said: '', know: '' }; const quote = x => { const t = x.split(' ').map(y => w.typed.get(y) || y).join(' '); return w.el ? `«${t}»` : `“${t}”`; }, names = ids => { const left = new Set(ids), out = []; for (const k of [...KINDS].sort((a, b) => b[0].length - a[0].length)) if (k[0].every(x => left.has(x))) { out.push(k[2 + i]); for (const x of k[0]) left.delete(x); } return out.join(L(' and ', ' και ')); };
  if (w.view) l.push(VIEWS[w.view][1][i]); if (w.on.length) l.push(names(w.on)); if (w.off.length) l.push(`${L('without', 'χωρίς')} ${names(w.off)}`); for (const [k, yes] of w.notes) l.push(KNOWN[k][2][yes ? i : 2 + i]);
  if (got.site) l.push(L(`from ${got.site}`, `από ${got.site}`)); if (w.lang) l.push(w.lang === 'el' ? L('with a title in Greek letters', 'με τίτλο σε ελληνικά γράμματα') : L('with a title in Latin letters', 'με τίτλο σε λατινικά γράμματα'));
  const { from: a, until: b } = w; if (a || b) l.push(whole(a, b) ? (a.slice(0, 4) === b.slice(0, 4) ? L(`from ${a.slice(0, 4)}`, `του ${a.slice(0, 4)}`) : L(`from ${a.slice(0, 4)} to ${b.slice(0, 4)}`, `από το ${a.slice(0, 4)} έως το ${b.slice(0, 4)}`)) : a && b ? L(`from ${day(a)} to ${day(b)}`, `από ${day(a, 1)} έως ${day(b, 1)}`) : a ? (a.endsWith('-01-01') ? L(`since ${a.slice(0, 4)}`, `από το ${a.slice(0, 4)}`) : L(`since ${day(a)}`, `από ${day(a, 1)}`)) : b.endsWith('-12-31') ? L(`until the end of ${b.slice(0, 4)}`, `έως το τέλος του ${b.slice(0, 4)}`) : L(`until ${day(b)}`, `έως ${day(b, 1)}`));
  const words = got.words || w.words; if (w.inTitle.length) l.push(L(`with ${quote(w.inTitle.join(' '))} in the title`, `με ${quote(w.inTitle.join(' '))} στον τίτλο`)); if (words.length) l.push(`${L('with', 'με')} ${words.map(quote).join(L(' and ', ' και '))}`); if (w.either) l.push(`${L('with', 'με')} ${w.either.map(quote).join(L(' or ', ' ή '))}`); if (w.not.length) l.push(`${L('without', 'χωρίς')} ${w.not.map(quote).join(L(' and ', ' και '))}`); if (w.order) l.push(ORDERS[w.order][2][i]); if (w.most) l.push(L(`at most ${w.most}`, `το πολύ ${w.most}`));
  const know = [...w.notes.map(([k]) => KNOWN[k][3]?.[i]), ORDERS[w.order]?.[3]?.[i], got.undated > 0 && L(`${got.undated} without a date ${got.undated === 1 ? 'is' : 'are'} not shown.`, `${got.undated} χωρίς ημερομηνία δεν ${got.undated === 1 ? 'φαίνεται' : 'φαίνονται'}.`)].filter(Boolean).join(' ');
  return { said: l.join(', '), know };
}

/** Words of a question about results that lie open. With any other word in it, the line names something. */
const ASKED = new Set(plain(`who whos is are was were be been has have any anything something it this that these they them there behind writes write wrote works work publishes about on by for in of the a an most retracted withdrawn retractions growing popular trending dying dead rising falling increasing still interest how what what's which built based where do does did i should can to start begin read first everything all complete more find load show get search me results papers paper found source sources bring brings each per year years time over through not here missing why list top main leading best known active authors author researchers people experts universities institutions
  ποιος ποιοι ποια ποιες γραφουν γραφει γι' για αυτο αυτα αυτη ειναι πισω απο δημοσιευουν ασχολουνται με ασχολειται εχει εχουν κατι ανακληθει ανακληθηκε μεγαλωνει αυξανεται μειωνεται σε τι βασιζεται που στηριζεται να ξεκινησω ξεκιναω ολα μονο υπαρχουν κι αλλα περισσοτερα αποτελεσματα βρες δειξε μου λειπει τι γιατι δεν βρηκε εδω πηγη πηγες βρηκαν τα οι πιο πολλα διαβασω πρωτα`).split(/\s+/));
const CHOOSING = rx('only|just|without|no|not|except|hide|exclud(?:e|ing)|how many|which (?:ones?|are)|μονο|χωρισ|εκτοσ|οχι|ποσ(?:α|εσ|οι)|κρυψε');
/** Does a line for a new search only ask about results, such as "only papers" or "is it growing", and name nothing to look for? Gives what it was read as, or null. "Social media" and "open access" can be subjects, so they do not count. */
export function refines(text) {
  const w = wanted(text), all = w ? w.raw.split(' ') : []; if (!w?.told || all.length < 2) return null; if (w.panel) return all.every(x => ASKED.has(x)) ? w : null;
  if (w.words.length || w.inTitle.length || w.not.length || w.either || w.site) return null; const time = w.from || w.until;
  return time || w.order || w.view || CHOOSING.test(w.raw) || [w.on.length + w.off.length, w.notes.length, w.lang, w.most].filter(Boolean).length > 1 ? w : null;
}
