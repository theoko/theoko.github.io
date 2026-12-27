// Questions about a document as a whole: what it is about, all its dates, prices or telephone numbers, what was decided, what has to be done. The answer is a list of its own sentences. No DOM and no network.
import { facts, fold, sentences, told, values } from './facts.js';

/** What may stand around the thing that is asked for: "can you give me a list of all the … in this document, please". */
const BEFORE = '(?:(?:please|can you|could you|give me|show me|tell me|list|find|what are|whats|what s|what is|which are|which|what|are there(?: any)?|is there(?: any)?|a list of|an overview of|all|every|any|the|me|my|important|main|other|παρακαλω|μπορεισ να|δωσε μου|δειξε μου|πεσ μου|βρεσ|ποι(?:εσ|α|οι) ειναι|ποι(?:εσ|α|οι)|τι|υπαρχουν|μια λιστα με|ολ(?:εσ|α|οι|ουσ)|οι|τα|τισ|τουσ|η|το|σημαντικ\\S+) )*';
const AFTER = '(?: (?:are|is|there|here|in|of|from|it|this|the|that|does it (?:have|name|mention|say)|(?:do|should|must) i (?:need to |have to )?(?:know|remember|keep in mind)|μου|πηραν|mentioned|listed|named|document|file|text|paper|letter|contract|pdf|page|please|υπαρχουν|εχει|αναφερει|λεει|αναφερονται|στο|του|σε|αυτο|κειμενο|εγγραφο|αρχειο|χαρτι|συμβολαιο|παρακαλω))*';
const all = things => new RegExp(`^ ${BEFORE}(?:${things})${AFTER} $`, 'u');
const IT = '(?:this|it|that|(?:this|the|my) (?:document|file|text|paper|letter|pdf|page|contract|email|mail|note|notes))', AUTO = '(?:αυτο|(?:αυτο )?(?:το|η|ο) (?:εγγραφο|αρχειο|κειμενο|χαρτι|γραμμα|συμβολαιο|συμβαση|επιστολη|pdf))';
const ABOUT = new RegExp(`^ (?:(?:please|can you|could you|παρακαλω|μπορεισ να) )*(?:(?:so )?whats? (?:is |s )?(?:${IT}|all this|all that)(?: all)?(?: about)?|what (?:is|does|do) ${IT} (?:about|say|says|tell me|cover|contain|mean)|what does ${IT} (?:say|contain)|what is in ${IT}|(?:summari[sz]e|sum up|explain|break down)(?: ${IT})?(?: (?:for|to) me)?|sum it up|break it down(?: for me)?|in short|in a nutshell|what (?:do i need to|should i|must i) know(?: about ${IT})?|what is (?:most )?important(?: in ${IT})?|(?:(?:give me|write|make|i need|i want) )?(?:a |an |the )?(?:short |quick |brief )?(?:summary|overview|gist|tldr|tl dr|main points|key points|main facts|key facts|essentials|important points|most important points)(?: (?:of|from|in) ${IT})?|what are (?:the )?(?:main|key|most important|important) (?:points|facts|things)(?: (?:of|from|in) ${IT})?|(?:τι ειναι|τι λεει|τι γραφει|τι περιεχει|για τι μιλαει|για ποιο πραγμα μιλαει|περι τινοσ προκειται)(?: ${AUTO})?|(?:δωσε μου |κανε μου |θελω |φτιαξε )?(?:μια |την |μου )*(?:συντομη )?(?:περιληψη|συνοψη)(?: (?:του|τησ|απο|για) \\S+(?: \\S+)?)?|(?:ποια ειναι )?τα (?:βασικα|κυρια|σημαντικα|κυριοτερα|σημαντικοτερα)(?: σημεια)?|με λιγα λογια|τι (?:πρεπει|χρειαζεται|αξιζει) να ξερω|(?:να |μπορεισ να )?(?:μου το εξηγησεισ|εξηγησε μου το|εξηγησε μου ${AUTO})) $`, 'u');
/** Things of which a document may have many: [what a question calls them, the kinds of facts.js]. */
const LISTS = [
  ['dates', all('dates?(?: and deadlines)?|deadlines(?: and dates)?|appointments|ημερομηνιεσ|προθεσμιεσ|ραντεβου'), ['date']],
  ['money', new RegExp(`^ (?:what (?:does (?:everything|it all|all of it) cost|(?:do|will|must) i have to pay)|${BEFORE}(?:prices|price list|costs|amounts(?: of money)?|sums|fees|charges|τιμεσ|ποσα|χρεωσεισ|εξοδα|κοστη)${AFTER}) $`, 'u'), ['money']],
  ['times', all('times(?: of day)?'), ['clock']],
  ['contacts', all('(?:phone|telephone|contact) numbers|phones|telephones|contacts|contact details|(?:e ?mail )?addresses|emails|τηλεφωνα|επαφεσ|στοιχεια επικοινωνιασ|διευθυνσεισ'), ['phone', 'mail', 'web']],
  ['not', new RegExp(`^ (?:${BEFORE}(?:prohibitions|bans|donts|απαγορευσεισ)|what (?:is|am i|are we|are you|must i|may i|can i|should i|must we|can we)(?: not| never)(?: allowed| permitted)?(?: to)?(?: do)?|what (?:is|are) (?:forbidden|prohibited|banned)|what (?:cant|can t|mustnt|mustn t|shouldnt|shouldn t|cannot) (?:i|we|you) do|τι (?:απαγορευεται|δεν επιτρεπεται|δεν μπορω να κανω|δεν πρεπει να κανω))${AFTER} $`, 'u'), ['not']],
  ['do', new RegExp(`^ (?:${BEFORE}(?:duties|obligations|requirements|rules|υποχρεωσεισ|κανονεσ|απαιτησεισ)|what (?:do|must|should) (?:i|we) (?:have to |need to )?(?:do|prepare|take care of|think of)|what (?:has|needs) to be done|what is (?:required|expected)(?: of me| from me)?|τι (?:πρεπει|χρειαζεται|εχω|οφειλω) να (?:κανω|κανουμε|γινει))${AFTER} $`, 'u'), ['do', 'not']],
];
const DECISIONS = new RegExp(`^ (?:${BEFORE}(?:decisions|resolutions|αποφασεισ)|what (?:was|has been|is|did (?:they|we|you)|have (?:they|we)) (?:decided?|agreed?|resolved|been decided)(?: on)?|τι (?:αποφασιστηκε|αποφασισαν|αποφασισε(?: η συνελευση)?|συμφωνηθηκε))${AFTER} $`, 'u'), DECIDED = /(?<!\b(?:must|can|may|shall|will|should|to) be )\b(?:decided|decides|agreed|resolved|approved|chose|voted|decision)\b|(?<!\p{L})(?:αποφασι\p{L}+|συμφων\p{L}+|εγκριθ\p{L}+|εγκριν\p{L}+|επιλεχθ\p{L}+|ψηφι\p{L}+)/u, DECISION = /^(?:decisions?|decided|resolutions|agreed|αποφασ\p{L}+)\b|^αποφασ/u;
const TASKS = new RegExp(`^ (?:${BEFORE}(?:to ?dos?|to do list|tasks|action items|actions|next steps|open (?:points|tasks|items)|εκκρεμοτητεσ|εργασιεσ|επομενα βηματα)|who (?:does|has to do|must do|will do|is doing) what|what (?:do|must|should) (?:i|we) (?:have to |need to )?do|what (?:has|needs) to be done|what is (?:left|there) to do|τι (?:πρεπει|εχει μεινει|μενει) να (?:γινει|κανουμε)|ποιοσ κανει τι)${AFTER} $`, 'u'), TASK = /^(?:to[ -]?dos?|tasks?|actions?|action items|next steps|εκκρεμοτητεσ|ενεργειεσ|εργασιεσ|επομενα βηματα)\b|^(?:εκκρεμοτητεσ|ενεργειεσ|επομενα βηματα)/u;

const OPEN = new RegExp(`^ (?:what is (?:still )?(?:open|unresolved|undecided|unclear)|${BEFORE}open (?:questions|issues|points)|τι (?:μενει|ειναι|εμεινε) (?:ακομα |ακομη )?(?:ανοιχτο|αλυτο))${AFTER} $`, 'u'), PENDING = /^(?:open (?:questions|issues|points)|unresolved|still open|ανοιχτα (?:θεματα|ζητηματα))/;

/** How many lines of a kind are shown, and how many parts of a document. Of the kinds in SURE it can be said that a document has none. */
const MOST = 14, PARTS = 9, SURE = ['dates', 'money', 'times', 'contacts', 'not'];
const GREETING = /^(?:dear|hello|hi|αγαπητ\p{L}+|γεια|καλησπερα|καλημερα)(?!\p{L})[^.!?]{0,40}[,!]?$|^(?:yours (?:faithfully|sincerely|truly)|(?:(?:kind|best|warm) )?regards|sincerely|best wishes|με εκτιμηση|με (?:φιλικουσ )?χαιρετισμουσ)(?!\p{L})/u, long = t => t.split(' ').length > 3;
const FRONT = /^(?:(?:(?:item|point|topic|agenda item|θεμα|αρθρο|σημειο) )?\(?\d{1,2}(?:\.\d{1,2})*[.):]?\s+)?(\p{L}[\p{L}’'-]*(?: [\p{L}’'&-]+){0,3})[.:]\s+(?=\S+ \S+ \S+)/u;
/** The first words of every part: the paragraphs of a document without headings, else its sections. */
function parts(sections) {
  const out = [], many = sections.length > 2; let above = '';
  for (const section of sections) { const blocks = section.blocks.filter(b => b.kind !== 'code'); let taken = false; for (const [i, b] of blocks.entries()) {
    const text = b.text.replace(/`/g, ''); if (text.split(' · ').length > 4) continue; if (b.kind !== 'li' && blocks[i + 1]?.kind === 'li' && !/[.!?]$/.test(text) && text.length < 60) { above = text.replace(/:$/, ''); continue; } const f = FRONT.exec(fold(text)), m = f && (f[0].trim().endsWith(':') || b.kind === 'li' || /^\S*\d/.test(f[0]) || f[1].split(' ').length < 3) ? f : null; if (b.kind === 'li' && !above && !m && text.length < 90) continue;
    const own = m ? text.slice(m.index + m[0].indexOf(m[1]), m[0].indexOf(m[1]) + m[1].length) : '', l = sentences(m ? text.slice(m[0].length) : text).filter(s => m || (long(s) && !GREETING.test(fold(s)))); if (!l.length || (many && taken)) continue;
    taken = true; out.push({ value: (b.kind === 'li' && above) || own || (many && section.heading !== section.title ? section.heading.replace(/`/g, '') : ''), own: !!own, text: l[0].length < 60 && l[1] && l[1].length < 200 ? `${l[0]} ${l[1]}` : l[0], section }); above = '';
  } } return out;
}
/** The points of the lists under a title such as "Decisions" or "To do", and the paragraphs of a section with such a heading. */
const under = (sections, title) => sections.flatMap(section => { const blocks = section.blocks.filter(b => b.kind !== 'code'), here = title.test(fold(section.heading)); let on = false; return blocks.flatMap((b, i) => { if (b.kind !== 'li') { on = blocks[i + 1]?.kind === 'li' && title.test(fold(b.text)); if (on || !here) return []; } return on || here ? [{ value: '', text: b.text.replace(/`/g, ''), section }] : []; }); });

/** What stands over such a list, in the two languages of a saved bot, and what is true of it. */
export const TITLES = {
  en: { about: 'What it is about', dates: 'Its dates', money: 'Its amounts of money', times: 'Its times of day', contacts: 'Its telephone numbers and addresses', not: 'What is not allowed', do: 'What has to be done', decisions: 'What was decided', tasks: 'What is to do', open: 'What is still open' },
  el: { about: 'Τι λέει', dates: 'Οι ημερομηνίες του', money: 'Τα ποσά του', times: 'Οι ώρες του', contacts: 'Τα τηλέφωνα και οι διευθύνσεις του', not: 'Τι δεν επιτρέπεται', do: 'Τι πρέπει να γίνει', decisions: 'Τι αποφασίστηκε', tasks: 'Τι μένει να γίνει', open: 'Τι μένει ανοιχτό' },
};
export const NOTES = {
  en: { first: 'The first words of each part, word for word. Nothing here writes a summary.', form: 'Found by their form, so look at the document before you rely on it.', none: 'Nothing of the kind was found in the document.', more: n => `${n} more are in the document.` },
  el: { first: 'Οι πρώτες προτάσεις από κάθε μέρος, λέξη προς λέξη. Περίληψη δεν γράφεται εδώ.', form: 'Βρέθηκαν από τη μορφή τους, γι’ αυτό δείτε και το ίδιο το έγγραφο πριν βασιστείτε σε αυτά.', none: 'Δεν βρέθηκε κάτι τέτοιο στο έγγραφο.', more: n => `Άλλα ${n} σημεία είναι στο έγγραφο.` },
};

/**
 * The answer to a question about all of a document, or null: { of, total, items: [{ value, kind: 'whole', text, section, missing: [] }] }. `of` says what the list has: 'about', 'dates', 'money', 'times', 'contacts', 'not', 'do', 'decisions', 'tasks' or 'open'.
 * Everything in it is word for word. For "what is this about" these are the first words of each part, because nothing here can write a summary.
 */
export function whole(question, sections) {
  const q = ` ${fold(question).replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `, give = (of, l, most = MOST) => (l.length || SURE.includes(of) ? { of, total: l.length, items: l.slice(0, most).map(({ value = '', values = [], text, section }) => ({ value: value || values.join(', '), kind: 'whole', text, section, missing: [] })) } : null);
  if (ABOUT.test(q)) { const files = [...new Set(sections.map(s => s.path))]; return give('about', files.length > 2 ? files.flatMap(p => { const l = sections.filter(s => s.path === p), x = parts(l)[0]; return x ? [{ ...x, value: l[0].title.replace(/`/g, ''), text: x.value && x.own ? `${x.value}: ${x.text}` : x.text }] : []; }) : parts(sections), files.length > 2 ? MOST : PARTS); }
  if (TASKS.test(q)) { const l = give('tasks', under(sections, TASK)); if (l) return l; }
  if (OPEN.test(q)) return give('open', under(sections, PENDING));
  if (DECISIONS.test(q)) return give('decisions', [...new Set(sections.map(s => s.path))].flatMap(p => { const own = sections.filter(s => s.path === p), l = under(own, DECISION); return l.length ? l : own.flatMap(section => told(section).flat().filter(x => DECIDED.test(fold(x.text))).map(x => ({ text: x.text, section }))); }));
  const want = LISTS.find(([, r]) => r.test(q)); if (!want) return null; const found = facts(sections);
  // "Thursday 11 March" over a part of a programme is one of its dates.
  const over = want[0] === 'dates' ? sections.flatMap((section, i) => { const text = section.heading.replace(/`/g, ''), l = i && text === sections[i - 1].heading ? [] : values(text).filter(v => v.kind === 'date'); return l.length ? [{ values: l.map(v => v.value), text, section }] : []; }) : [], place = x => sections.indexOf(x.section);
  return give(want[0], [...over, ...want[2].flatMap(k => found.find(x => x.kind === k)?.items || [])].sort((a, b) => (want[0] === 'dates' ? place(a) - place(b) : 0)));
}
