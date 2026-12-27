// “Can you tell me what the capital of Australia is, please?” asks “what is the capital of Australia”. Whoever writes to a search as to a person wraps the question, and in English the wrapping also turns the order of the words. This finds the question inside, before anything else reads it. No DOM and no network.
import { fold } from './figures.js';

/** Small letters without accents, letter by letter, so that a place in it is the same place in the text. */
const flat = s => [...s].map(c => fold(c) || c).join(''), count = s => s.split(' ').filter(Boolean).length;
const any = (...l) => l.join('|'), END = '(?=$|[\\s,.!?;:…])';

// ---------- what goes around a question ----------
const WHO = '(?: there| all| everyone| guys| folks| tsearch| teddy| google| claude| siri| alexa| assistant)?';
const HELLO = any(`(?:hi|hello|hey|hiya|good (?:morning|afternoon|evening|day))${WHO}`, 'ok(?:ay)?(?: google| claude| tsearch)?', 'so', 'well', 'um+', 'uh+', 'hm+', 'alright', 'excuse me', 'sorry', 'just', 'actually', 'and', 'but', '(?:please|pls|plz|kindly)', 'γεια(?: σου| σασ| χαρα)?', 'καλημερα(?: σου| σασ)?', 'καλησπερα(?: σου| σασ)?', 'χαιρετε', 'λοιπον', 'ρε(?: συ| φιλε| παιδια)?', 'φιλε', 'συγγνωμη', 'να σου πω', 'ακου', '(?:σε |σασ )?παρακαλω', 'απλα', 'και', 'αλλα');
const YOU = '(?:(?:can|could|would|will) (?:you|someone|somebody|anyone|anybody)(?: please| kindly| maybe| perhaps| possibly)? )?(?:please )?';
const TELL = any(`${YOU}(?:tell (?:me|us)|show (?:me|us)|explain(?: to (?:me|us))?|remind me|let (?:me|us) know|(?:help me|help us)(?: to)? (?:know|understand|find out|figure out|see|learn)|teach me|find out|look up)`, '(?:can|could|would|will) (?:you|someone|we)(?: please)? (?:check|see|say|figure out)', `${YOU}(?:search|google|look)(?: online)? for`, '(?:(?:would|do) you )?mind (?:telling|showing) (?:me|us)', 'who can tell (?:me|us)', '(?:i |we )?need (?:some )?help (?:with|understanding|finding(?: out)?)', '(?:may|can|could) (?:i|we) ask(?: you)?',
  '(?:(?:μηπωσ )?(?:θα )?(?:μπορεισ|μπορειτε|μπορουσεσ|μπορουσατε|μπορει (?:καποιοσ|κανεισ))(?: (?:σε |σασ )?παρακαλω)? να (?:μου|μασ) (?:πεισ|πειτε|πει|εξηγησεισ|εξηγησετε|εξηγησει|δειξεισ|δειξετε|βρεισ|βρειτε|θυμισεισ))', '(?:για )?(?:πεσ|πειτε|δειξε|δειξτε|εξηγησε|εξηγηστε|θυμισε|βρεσ) (?:μου|μασ)', 'βοηθησε με να (?:βρω|μαθω|καταλαβω|δω)', 'ψαξε(?: μου)?(?: για)?');
const KNOW = any("(?:i |we )?(?:just |really |also |only )?(?:want(?:ed)?|need(?:ed)?|would like|['’]?d like|would love|['’]?d love|wish) to (?:know|find out|ask(?: you)?|understand|see|learn|figure out|check)", "i(?:['’]d| would) (?:like|love) to (?:know|find out|ask(?: you)?|understand|see|learn|figure out|check)", "(?:i(?:['’]m| am| was)(?: just)? )?(?:just )?(?:wondering|curious)", "i(?:['’]m| am)(?: just)? (?:trying to (?:know|find out|understand|figure out|see|learn)|not sure|unsure)", 'i wonder(?:ed)?', 'i(?: have|[\'’]ve)? (?:forgot(?:ten)?|forget)', '(?:do|does) (?:you|anyone|anybody|someone|somebody)(?: guys)?(?: happen to| perhaps)? (?:know|remember|understand)', '(?:do you )?have (?:any|an) idea', "(?:i|we) (?:do not|don['’]?t|can(?:not|['’]?t)) (?:know|understand|remember|find(?: out)?|figure out)", 'any (?:idea|clue)', "(?:i have |i['’]ve got |here is |here['’]s )?(?:a |one |another |my )?(?:quick |small |simple |stupid |dumb |silly |short |weird )?question(?: is| for you)?", 'where can (?:i|we) (?:find out|check|see|learn|read)', 'what (?:i|we) (?:want|need) to know is',
  '(?:θα )?(?:θελω|ηθελα|θελουμε|θελαμε)(?: απλα| μονο)? να (?:μαθω|ξερω|(?:σε |σασ )?ρωτησω(?: κατι)?|δω|καταλαβω|βρω|μαθουμε|ξερουμε|δουμε)', '(?:μηπωσ )?(?:ξερεισ|ξερετε|γνωριζεισ|γνωριζετε|θυμασαι|εχεισ ιδεα|εχετε ιδεα)', '(?:μηπωσ )?(?:ξερει|γνωριζει|θυμαται) (?:κανεισ|καποιοσ|κανενασ)', 'αναρωτιεμαι|απορω', '(?:εχω )?(?:μια |αλλη μια )?(?:γρηγορη |μικρη |απλη )?(?:ερωτηση|απορια)', '(?:μπορω )?να (?:σε |σασ )?ρωτησω(?: κατι)?', 'δεν (?:ξερω|θυμαμαι|καταλαβαινω|βρισκω)', 'που μπορω να (?:δω|μαθω|βρω)');
const STOPS = '[\\s,.!?;:…-]*', first = l => new RegExp(`^(?:${l})(?=$|[\\s,.!?;:…-])${STOPS}`);
const hello = first(HELLO), tell = first(TELL), know = first(KNOW);
/** An order that the page can carry out itself: what comes before it is only courtesy. */
const ORDER = new RegExp(`^(?:(?:can|could|would|will) you(?: please| kindly)?|(?:(?:can|could|would|will) you(?: please)? )?help (?:me|us)(?: to)?) (?=(?:convert|calculate|compute|translate|solve|define|generate|recommend|suggest|(?:flip|toss) a coin|roll |set (?:a|an|the) |give me|find me|make me|write me|pick (?:a|an|one|me)|choose (?:a|an|one|for))${END})`);
const ASK = '(?:what|who|whom|whose|when|where|why|how|which|whats|whos|wheres|hows|if|whether|at what|in what|in which|on what|to what|from what|τι|ποι(?:οσ|α|ο|οι|εσ|ουσ|ον|αν|ου|ων|ασ)|ποσ(?:ο|οσ|η|α|οι|εσ|ουσ|ων|ην|ον)|ποτε|που|πωσ|γιατι|αν|εαν|(?:απο|σε|με|για|μεχρι|καθε|στισ) (?:τι|που|ποτε|ποσ[α-ω]+|ποι[α-ω]+))', asks = new RegExp(`^${ASK}(?:['’]s)?${END}`), SELF = '(?:is|are|was|were|do|does|did|can|could|should|will|would|has|have|am|must|may)', direct = new RegExp(`^${SELF} `);
/** What comes before a thing with “the”, and is only courtesy there: “I need the population of Cyprus”. */
const WANT = /^(?:i(?:['’]d| would) like|(?:i |we )?need|(?:find|get) me|(?:θα )?(?:θελω|ηθελα)|χρειαζομαι) (?=(?:(?:the|τον|την|τη|το|τουσ|τισ|τα) \S+ |(?:(?:μερικεσ |περισσοτερεσ )?πληροφοριεσ|(?:some |more )?(?:info|information)) (?:about|on|για) ))/;
/** The words that people talk with. Whatever stands before a question and has no other word is talk: “I was hoping you could tell me when …”. It has to ask for something, or “I know why the caged bird sings” would lose its beginning. */
const TALK = new Set(`i i'm i'd i'll we you u ya me us it be am is are was were been do does did can could would will may might must should shall have has had got a an any the one another my your this that here there to of by for with in on at if able chance hope hoping hoped want wanted need needed like love wish please pls plz kindly tell say show explain ask asking help know knows find out figure understand see check learn remember remind let wonder wondering curious question questions quick simple small silly dumb stupid thing something someone somebody anyone anybody everyone guys folks friend mate hi hello hey hiya yo ok okay so well now oh um uh hmm basically actually really just also only maybe perhaps possibly today and but or not don't dont didn't cannot can't cant no idea clue sure happen happens trying looking wanna gonna mind telling moment second minute sorry excuse thanks google tsearch claude siri alexa sir madam dear
γεια σου σασ μου μασ με σε να θα για και αλλα μα η ο το τα τι ενα μια κατι λιγο λιγα λογια απλα πολυ αλλο αλλη τωρα σημερα θελω ηθελα θελουμε θελαμε μπορεισ μπορειτε μπορω μπορουσεσ μπορουσατε μπορουμε μπορει πεισ πειτε πει πεσ πω λεσ λετε λεει δωσεισ δωσετε δειξεισ δειξετε δειξε δειξτε εξηγησεισ εξηγησετε εξηγησε εξηγηστε βρεισ βρειτε βρεσ βρω βοηθησεισ βοηθησετε βοηθησε βοηθηστε ξερεισ ξερετε ξερω ξερει ξερουμε γνωριζεισ γνωριζετε γνωριζει θυμαμαι θυμασαι θυμισε θυμισεισ μαθω μαθουμε ρωτησω ρωταω ρωτουσα δω δουμε καταλαβω καταλαβαινω δεν μηπωσ ισωσ αραγε τελικα βασικα λοιπον ρε συ φιλε παιδια κυριε κυρια εχω εχεισ εχετε ιδεα ερωτηση απορια γρηγορη μικρη απλη αναρωτιεμαι απορω κανεισ κανενασ καποιοσ ακου συγγνωμη παρακαλω καλημερα καλησπερα χαιρετε χαρα ευκολο γινεται ενδιαφερει`.split(/\s+/));
const WISH = /(?:^| )(?:tell|say|show|explain|ask|asking|help|find out|figure out|wonder|wondering|curious|question|questions|please|pls|plz|kindly|remind|hi|hello|hey|hiya|yo|ok|okay|so|well|(?:you|u|to|anyone|anybody|someone|somebody|not|don't|dont|didn't|cannot|can't) (?:know|remember|understand|see|learn)|idea|clue|hoping|chance|quick|λογια|πεισ|πειτε|πει|πεσ|πω|λεσ|λετε|εξηγησ\S+|δειξ\S+|βρεισ|βρειτε|βρεσ|να βρω|να μαθω|να μαθουμε|να ξερω|να δω|να δουμε|να καταλαβω|ρωτησω|ξερεισ|ξερετε|ξερει|γνωριζ\S+|θυμασαι|θυμισ\S+|δεν (?:ξερω|θυμαμαι|καταλαβαινω)|αναρωτιεμαι|απορω|απορια|ερωτηση|ιδεα|λοιπον|βασικα|απλα|ρε|φιλε|γεια|καλημερα|καλησπερα|συγγνωμη|παρακαλω|ενδιαφερει)(?= |$)/;
/** How many letters of talk stand before the question, or 0. */
function talk(f) {
  let n = 0; const said = []; for (const m of f.matchAll(/[^\s,.!?;:…]+[\s,.!?;:…]*/g)) { const w = m[0].replace(/[\s,.!?;:…]+$/, '').replace(/’/g, "'"), rest = f.slice(m.index); if (said.length && asks.test(rest) && !/^(?:if|αν|για|που|τι) *$/.test(rest)) { n = m.index; break; } if (!TALK.has(w) || said.length > 14) return 0; said.push(w); }
  return n && WISH.test(said.join(' ')) ? n : 0;
}
const ABOUT = /^(?:(?:something|anything|more|all|some|a bit|everything|(?:some |more )?(?:info|information|facts|details)|κατι|λιγα (?:λογια|πραγματα)|(?:μερικεσ |περισσοτερεσ )?πληροφοριεσ|τα παντα) )?(?:about|of|for|για) (?=.)/, THE = /^(?:τον|την|τη|το|τουσ|τισ|τα|the) (?=.)/;

// ---------- what follows it ----------
const THANKS = any('please', 'pls', 'plz', '(?:many )?thanks(?: a lot| so much| in advance)?', 'thank you(?: (?:very|so) much| in advance)?', 'thx', 'cheers', "if you (?:can|know|don['’]?t mind)", 'if possible', '(?:σε |σασ )?παρακαλω(?: πολυ)?', 'ευχαριστω(?: πολυ| εκ των προτερων)?', 'ρε(?: συ| φιλε| παιδια)?', 'αν (?:μπορεισ|ξερεισ|γινεται|ξερετε|μπορειτε)');
const PLAINLY = any("in (?:very )?(?:simple|plain|easy|layman['’]?s?) (?:terms|words|english|language)", 'simply explained', 'explained simply', 'in short', 'in brief', "like i['’]?m (?:5|five)", "like i am (?:5|five)", 'eli5', 'με (?:πολυ )?απλα λογια', 'με λιγα λογια', 'εν συντομια', 'συντομα');
const tail = l => new RegExp(`([\\s,.!?;:…]+)(?:${l})[\\s.!?;…]*$`), thanks = tail(THANKS), plainer = tail(PLAINLY);
/** After these words the courtesy is what is asked: “how do you say thank you”. */
const NAMES = /(?:^| )(?:say|says|said|saying|word|words|write|spell|pronounce|means?|translate|translation|for|of|to|and|or|a|an|the|than|with|from|sign|about|called|between|λεγεται|λεγονται|λενε|λεμε|λεω|λεσ|γραφεται|γραφω|γραφουν|σημαινει|λεξη|το|και|η|πει|πω|πουμε|μεταφραση|ετυμολογια|στο|για|του)$/;

// ---------- the order of the words ----------
const BE = '(?:is|are|was|were)', MODAL = '(?:can|could|should|will|would|must|may|might)', I = '(?:i|you|we|they)', IT = '(?:it|he|she|this|that)', DET = '(?:the|an?|my|your|our|his|her|its|their|this|that|these|those|one)';
const HOW = 'how (?:old|tall|long|far|big|deep|high|fast|heavy|wide|large|hot|cold|often|late|early|strong|expensive|safe|good|bad|soon|rich|close|dangerous|healthy|thick|short|small)', WHEN = `(?:${HOW}|(?:at |on )?what (?:day of the (?:week|month|year)|time|day|date|year|month|age)|since when|until when|when|where|why|how(?! (?:many|much) ))`, ANY = '(?:(?:at |in |on |from |to )?(?:what|which|how|who|whom|when|where|why)(?: (?!(?:is|are|was|were|am|do|does|did|can|will) )[\\p{L}\\d]+){0,4}?)';
/** Verbs that end a wrapped question: “how long cats live”. */
const DOES = 'live|last|take|stay|keep|cost|weigh|work|mean|start|begin|end|finish|open|close|happen|come|leave|arrive|depart|run|go|play|set|rise|fall|grow|sleep|eat|drink|make|need|earn|pay|sell|get|look|sound|fly|turn|change|cry|yawn|purr|bark|sneeze|snore|migrate|hibernate|sing|drop|return|move|spin|float|sink|freeze|melt|boil|burn|smell|taste|sting|bite|swim|shed|hurt|form|occur|expire|celebrate|speak|use|produce|exist';
const PAST = { ended: 'end', started: 'start', began: 'begin', died: 'die', happened: 'happen', opened: 'open', closed: 'close', came: 'come', left: 'leave', fell: 'fall', became: 'become', landed: 'land', sank: 'sink', won: 'win', got: 'get', went: 'go', made: 'make', finished: 'finish', joined: 'join', broke: 'break', disappeared: 'disappear', erupted: 'erupt', arrived: 'arrive', moved: 'move', existed: 'exist', took: 'take', built: 'build', wrote: 'write', invented: 'invent', discovered: 'discover', painted: 'paint' };
const base = v => (v === 'has' ? 'have' : /(?:ch|sh|ss|x|o)es$/.test(v) ? v.slice(0, -2) : /[^aeiou]ies$/.test(v) ? v.slice(0, -3) + 'y' : v.replace(/s$/, ''));
const re = s => new RegExp(`^${s}$`, 'u');
/** Each one: what the wrapped question looks like, and in which order its parts go. A part that is a word is new. */
const TURNS = [
  [re(`(?:if|whether) (${I}) ((?:have to|need|want|get|pay|owe) ?.*)`), () => ['do', 1, 2]],
  [re(`(?:if|whether) (.+?) (${BE}|${MODAL}|am|has|have)( .+)?`), () => [2, 1, 3]],
  [re(`(?:if|whether) (.+)`), () => [1]],
  [re(`(${ANY}) (there|${I}|${IT}|these|those) (${BE}|am|${MODAL}|has|have(?! to\\b))( .+)?`), () => [1, 3, 2, 4]],
  [re(`(${ANY}) (${I}) (\\p{L}+)( .+)?`), m => (PAST[m[3]] ? [1, 'did', 2, PAST[m[3]], 4] : [1, 'do', 2, 3, 4])],
  [re(`(${ANY}) (it|he|she) (\\p{L}+)( .+)?`), m => (PAST[m[3]] ? [1, 'did', 2, PAST[m[3]], 4] : [1, 'does', 2, base(m[3]), 4])],
  [re(`(${WHEN}|what|who|whom|how much) (.+) (${BE})`), () => [1, 3, 2]],
  [re(`(${WHEN}) (.+?) (${BE}|${MODAL}) (.+)`), () => [1, 3, 2, 4]],
  [re(`(what|who|whom|how much) (${DET} .+?) (${BE}|${MODAL}) (.+)`), () => [1, 3, 2, 4]],
  [re(`(how (?:much|many)(?: \\p{L}+){1,2}?) (${DET} .+?|\\p{L}+) (has|have|${DOES}|(?:${DOES})e?s)( .+)?`), m => [1, /s$/.test(m[3]) && m[3] !== 'pass' ? 'does' : 'do', 2, base(m[3]), 4]],
  [re(`(how much|${WHEN}|what) (${DET} .+?|.+?) (${DOES}|(?:${DOES})e?s)( .+)?`), m => (m[1] === 'what' && m[4] ? null : [1, /[^s]s$/.test(m[3]) ? 'does' : 'do', 2, base(m[3]), 4])],
  [re(`(${WHEN}) (.+?) (${Object.keys(PAST).join('|')})( .+)?`), m => [1, 'did', 2, PAST[m[3]], 4]],
];
/** “What the capital of Australia is”, as it stands inside another sentence, in the order of a question of its own. */
export function straight(text) {
  const f = flat(text); if (f.length !== text.length || /^how to |^(?:αν|εαν) /.test(f)) return /^(?:αν|εαν) /.test(f) ? text.replace(/^\S+ /, '') : text; if (new RegExp(`^(?:(?:at )?what(?: \\p{L}+)?|who|whom|which(?: \\p{L}+)?|when|where|why|how(?: (?!(?:it|there|${I}) )\\p{L}+){0,2}) ${SELF} `, 'u').test(f) && !/^(?:when|where|why) (?:will|may) \S+ (?:is|was) /.test(f)) return text;
  for (const [form, order] of TURNS) { const m = form.exec(f), o = m && order(m); if (!o) continue; let at = f.indexOf(m[1]); const parts = [, ...m.slice(1).map(p => { if (!p) return ''; const i = f.indexOf(p, at); at = i + p.length; return text.slice(i, at).trim(); })]; return o.map(p => (typeof p === 'number' ? parts[p] : p)).filter(Boolean).join(' '); }
  return text;
}

/** The question inside a sentence, as it would be written alone. A text without courtesy comes back as it is. */
export function plainly(text) {
  const all = String(text).normalize('NFC').replace(/\s+/g, ' ').trim(); let q = all, inside = false, polite = false, named = false, f = flat(q); if (f.length !== q.length || count(q) < 3) return all;
  const cut = n => { q = q.slice(n); f = f.slice(n); }, ends = n => { q = q.slice(0, n); f = f.slice(0, n); };
  const said = asks.test(f) ? 0 : talk(f); if (said) { cut(said); inside = true; }
  for (let i = 0; i < 6 && !said; i++) {
    let m = ORDER.exec(f) || WANT.exec(f); if (m) { cut(m[0].length); polite = true; const a = ABOUT.exec(f), the = THE.exec(f.slice(a?.[0].length || 0)); if (a) { named = true; cut(a[0].length + (the?.[0].length || 0)); } else if (the && /[α-ω]/.test(the[0])) cut(the[0].length); continue; }
    if ((m = hello.exec(f))) { const rest = f.slice(m[0].length); if (rest && (asks.test(rest) || direct.test(rest) || tell.test(rest) || know.test(rest) || ORDER.test(rest) || hello.test(rest) || ((polite || inside || /[,.!?;:…]/.test(m[0])) && count(rest) > 1))) { cut(m[0].length); polite = true; continue; } }
    const told = tell.exec(f), knew = !told && know.exec(f); m = told || knew; if (!m) break; const rest = f.slice(m[0].length); if (!rest) break;
    if (asks.test(rest) || tell.test(rest) || know.test(rest) || hello.test(rest)) { cut(m[0].length); inside = true; continue; }
    // “Tell me about the Parthenon”, “I want to know the capital of Peru”, and what comes after a full stop or a comma: “I have a question: 5 miles in km”.
    if (count(rest) > (ABOUT.test(rest) ? 1 : 0) && (ABOUT.test(rest) || (THE.test(rest) && count(rest) > 2) || /[,.!?;:…]/.test(m[0]) || direct.test(rest) || /(?:for|explain|για|ψαξε)$/.test(m[0].trim()) || (/up$/.test(m[0].trim()) && count(rest) > 1))) { named = true; cut(m[0].length); const a = ABOUT.exec(f); if (a) cut(a[0].length); const the = THE.exec(f); if (the && (a || /[α-ω]/.test(the[0]))) cut(the[0].length); polite = true; continue; }
    break;
  }
  for (let i = 0; i < 3; i++) { const m = thanks.exec(f) || (asks.test(f) && plainer.exec(f)) || (polite && / for me[\s.!?]*$/.exec(f)); if (!m) break; const left = f.slice(0, m.index), sure = /[,.!?;:…]/.test(m[1] || ''); if (count(left) < 2 || (!sure && NAMES.test(left)) || (!sure && /thank|ευχαριστω/.test(m[0]) && !asks.test(left) && !direct.test(left) && !polite)) break; ends(m.index); }
  const the = inside && THE.exec(f); if (the && /[α-ω]/.test(the[0]) && count(f) > 2) cut(the[0].length); // «τον καιρό στην Αθήνα» asks for «καιρό στην Αθήνα»
  if (inside) q = straight(q.replace(/[\s?;!.]+$/, '')); f = flat(q);
  let m = /^((?:what|how|why|who|when|where|τι|πωσ|που|ποτε|γιατι|ποσο|ποι[α-ω]+)) (?:exactly|really|actually|basically|ακριβωσ|τελικα|βασικα|αραγε)(?= \S)/.exec(f); if (m) q = q.slice(0, m[1].length) + q.slice(m[0].length); else if ((m = /^(?:in )?(?:what|which) year (?=(?:did|was|were) )/.exec(f))) q = 'when ' + q.slice(m[0].length); else if ((m = /^(?:σε )?(?:ποιο ετοσ|ποια χρονια|τι χρονια) (?=\S)/.exec(f))) q = 'πότε ' + q.slice(m[0].length);
  return !named && (count(q) < 2 || (count(q) < 3 && !asks.test(flat(q)) && !/[,.!?;:…]/.test(all.slice(0, -1)))) ? all : q; // “please please me” and “show me the way” have no question inside
}

// ---------- other ways to say the same ----------
const YOUR = '(?:(?:can|could|would|will) you (?:please )?)?', ARTICLES = '(?:(?:για|μια|ενα|εναν|τον|την|τη|το|τα|τισ|τουσ|καποιο|καποια) )*';
/** How a question begins, and the usual words for that. Looked for in the text without accents, one after the other. */
const WAYS = [
  [/^(?:so|hi|hello|hey|well|ok|okay|please|γεια σου|γεια|λοιπον|(?:(?:σε |σασ )?παρακαλω)) (?=.{3})/, ''],
  [/^(what|who|where|when|how|that|it)(?:['’]s|s) (?=.)/, m => `${m[1]} is `],
  [/^how (?:do|does|can|could|should|would) (?:i|you|we|one|people|someone) (?:best |properly |quickly |easily )?(?=.)/, 'how to '], [/^(?:what is )?the (?:best|easiest|right|correct|fastest|quickest|simplest|proper) way (?:to|of) (?=.)/, 'how to '], [new RegExp(`^${YOUR}help me (?:to )?(?=(?:write|make|cook|get|remove|clean|fix|sleep|stop|quit) )`), 'how to '],
  [/^(.*?\S) (?:exactly|actually|really|basically|ακριβωσ|αραγε|τελικα|βασικα)(?= |$)/, m => m[1]], [/^is there (?:any|a) way to (?=.)/, 'how to '], [/^υπαρχει (?:καποιοσ )?τροποσ να (?=.)/, 'πώς να '],
  [/^((?:γιορταζ(?:ει|ουν)|ανοιγ(?:ει|ουν)|κλειν(?:ει|ουν)|αρχιζ(?:ει|ουν)|ξεκιν(?:αει|α|ουν|ανε)|τελειων(?:ει|ουν)) .+) ποτε$/, m => `πότε ${m[1]}`],
  [/^(.{3,}?) ποτε(?: (?:ειναι|πεφτει|θα ειναι|εχουμε|γιορταζει|γιορταζουν|γιορταζουμε|γιορταζεται))?$/, m => `πότε είναι ${m[1]}`],
  [/^(how many .+?) (?:are|is) (?:there|left) (?=.)/, m => `${m[1]} `], [/^how much (?:would|will|does) (.+?) (?:be|make) in (?=.)/, m => `${m[1]} in `], [/^what (?:do|should|must|can) (?:i|you|we) do (?=if|when|for|about|in)/, 'what to do '],
  [/^τι (?:πρεπει|μπορω) να καν(?:ω|ουμε) (?=.)/, 'τι κάνω '], [/^πωσ (?:γινεται|μπορει|μπορουμε) να (?=.)/, 'πώς να '], [/^(?:ποιοσ ειναι )?ο (?:καλυτεροσ|σωστοσ|ευκολοτεροσ|γρηγοροτεροσ|πιο ευκολοσ|πιο γρηγοροσ) τροποσ (?:για )?να (?=.)/, 'πώς να '], [/^βοηθησε με να (?=.)/, 'πώς να '], [/^ποσο (?:κανει|κανουν) (?=.{3})/, ''],
  [/^(?:(?:θελω|μπορεισ|μπορειτε) να )?(?:μεταφρασ(?:ε|ω|εισ|ετε)|μετατρεψ(?:ε|ω|εισ|ετε)|υπολογισ(?:ε|ω|εισ|ετε))(?: μου)? (?:(?:το|τη|την|τα) )?(?=.{3})/, ''], [new RegExp(`^(?:i |we )?(?:need (?:help )?|want )?(?:to )?${YOUR}(?:help me )?(?:convert(?:ing)?|calculat(?:e|ing)) (?=.{3})`), ''],
  [/^when (?:do|does|will) (?:the )?(.+?) (?:start|begin|open|come|arrive|take place|happen|fall)(?= \d{4}$| this year$| next year$|$)/, m => `when is ${m[1]}`], [/^ποτε (?:ανοιγει|αρχιζει|ξεκιναει|ξεκινα|ερχεται|πεφτει|αρχιζουν|ξεκινουν|ξεκινανε|ερχονται|πεφτουν|γιορταζουμε|γιορταζεται) (?=.{3})/, 'πότε είναι '],
  [/^((?:winter|summer|spring|autumn|fall|vernal|autumnal|june|december|march|september) (?:solstice|equinox)|(?:το )?τριωδιο|(?:χειμερινο|θερινο|καλοκαιρινο) ηλιοστασιο|(?:εαρινη|φθινοπωρινη) ισημερια)(?=$| \d{4}$)/, m => (/[α-ω]/.test(m[1]) ? `πότε είναι ${m[1]}` : `when is ${m[1]}`)],
  [/^(?:what (?:is|are|was|were)|which (?:is|are)) (?:the )?(?=.{3})/, ''], [/^(?:ποι(?:οσ|α|ο|οι|εσ) ειναι|τι ειναι) (?:ο |η |το |οι |τα |τισ )?(?=.{3})/, ''],
  [new RegExp(`^(?:${YOUR}(?:give|get|find|show|tell|make|bring|write|send) me|(?:i |we )?(?:want|need|have a question|would like|am looking for)|i['’](?:d like|m looking for)|is there|are there|have you got|do you have) (?:(?:a|an|the|some|any) )?(?=.{3})`), ''],
  [/^(?:can|could|would|will) you (?:please )?(?=.{3})/, ''], [/^(?:the|ο|η|το|τον|την|τη|τα|οι|τουσ|τισ) (?=.{3})/, ''],
  [new RegExp(`^(?:(?:θα )?(?:θελω|ηθελα)(?: να (?:μαθω|ξερω|βρω|δω))?|χρειαζομαι|ψαχνω|πεσ μου|δεσ|(?:δωσε|βρεσ|δειξε|φτιαξε|γραψε|κανε) μου|(?:μπορεισ|μπορειτε) να μου (?:δωσ|βρ|δειξ|φτιαξ|γραψ)(?:εισ|ειτε|ετε)|υπαρχει|εχεισ) ${ARTICLES}(?=.{3})`), ''],
];
/** The same question in the other words that are usual for it, for when nothing answers it as it is written: “what's” in full, “how do I” as “how to”, a thing without “what is the”, “give me a”. */
export function ways(text) {
  if (/^(?:what (?:is|s) )?the meaning of life$|^(?:ποιο ειναι )?το νοημα τησ ζωησ$/.test(flat(text).replace(/[\s.,!?;…]+$/, ''))) return []; // a film, a book and a question for the pages, not for a dictionary
  const all = new Set(), add = q => { if (q !== text && all.size < 6 && (count(q) > 1 || count(text) > 3)) all.add(q); }; let q = plainly(text); add(q); add(q = q.replace(/[\s.,!?;…]+$/, ''));
  for (let i = 0; i < 3; i++) { const f = flat(q), m = f.length === q.length && (tell.exec(f) || know.exec(f)), end = !m && thanks.exec(f); if (m && f.length > m[0].length + 2) q = q.slice(m[0].length); else if (end && end.index > 2) q = q.slice(0, end.index); else break; } add(q);
  for (const [form, to] of WAYS) { const f = flat(q), m = f.length === q.length && form.exec(f); if (m) add(q = (typeof to === 'string' ? to : to(m)) + q.slice(m[0].length)); } return [...all];
}
