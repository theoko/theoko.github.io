// "Why did X fall", "how does X work": which sentences of whole Wikipedia pages answer a question. No DOM, and nothing is asked here: deep-card.js brings the pages.
import { fold, stem, tokens, words } from './text.js';
import { isGreek, root } from './greek.js';
import { claim, cut, worth } from './ties.js';

const EN = [
  ['why', /^how did .+ (?:die|start|begin|end|fall|collapse|happen)$/i],
  ['why', /^(?:why\b(?! not\b)|what (?:caused?|causes|led to|leads to|triggered|triggers|sparked)\b|(?:what (?:is|are|was|were) )?(?:the )?(?:main |primary |root )?(?:reasons?|causes?) (?:for|of|behind)\b|how come\b)/i],
  ['how', /^(?:how (?:do|does|did|is|are|was|were|has|have|can|could)\b(?! (?:i|you|we|one|old|much|many|far|long|tall|big|deep|high)\b)|how .+ works?$|explain\b)/i],
  ['effect', /^(?:what (?:is|are|was|were) )?(?:the )?(?:main |long.term )?(?:effects?|consequences?|impacts?|results?|aftermath|significance|importance|benefits?|dangers?|risks?|symptoms?|advantages|disadvantages) of\b/i],
  ['what', /^what (?:happened|happens|do|does|did)\b(?! (?:i|you|we)\b)|^what (?:is|are|was|were) .+ (?:made of|used for|known for|famous for)$/i],
  ['is', /^(?:is|are|was|were|does|do|did|can|could|has|have(?! an?\b))\b(?! (?:i|you|we|it|he|she|they|this|that|these|those|my|your|our|his|her|their|there (?:a|an|any)|here)\b)(?!.* (?:down|open|closed|hiring|online|today|tonight|tomorrow|now|yet)$)/i],
], EL = [
  ['why', /^(?:και )?γιατι |^τι (?:προκαλει|προκαλεσε|προκαλεσαν|οδηγησε|εφταιξε|εφερε) |^(?:ποι(?:α|οσ|εσ|οι|ο) (?:ειναι|ηταν) )?(?:το |η |οι |τα )?(?:αιτι(?:α|ο|εσ)|λογοι?) /],
  ['how', /^(?:και )?πωσ (?!λεγεται|λεγονται|λενε|ειναι ο καιροσ|εισαι|μπορω|να |θα |παω|γραφεται|λεω|με |σε |το λενε)/],
  ['effect', /^(?:ποι(?:α|εσ|οι) (?:ειναι|ηταν) )?(?:η |οι |τα )?(?:συνεπει(?:α|εσ)|επιπτωσ(?:η|εισ)|αποτελεσματα?|συμπτωματα|οφελη|κινδυνοι) /],
  ['what', /^τι (?:εγινε|συνεβη|εκανε|εκαναν|κανει|κανουν|τρωει|τρωνε) /],
  ['is', /^(?:ειναι|ηταν|μπορ(?:ει|ουν)|υπαρχ(?:ει|ουν)|κανει (?:κακο|καλο)|κανουν (?:κακο|καλο)|εχ(?:ει|ουν)) (?!εδω|αυτ|κατι|να |καιρο|ανοιχτ|κλειστ|αργια|(?:ο |η |το |οι |τα )?(?:καιρ|σουπερ|μαγαζι|καταστημα|φαρμακει|τραπεζ))(?!.* (?:σημερα|αυριο|τωρα|αποψε|ανοιχτ\p{L}+|κλειστ\p{L}+)$)/u],
];
/** What kind of explanation is asked for, and in which language: { kind, el }, or null when it is another question. */
export function asks(query) {
  const q = String(query).replace(/\s+/g, ' ').trim().replace(/[?;.!]+$/, '').trim(), f = fold(q); if (q.length > 200 || words(q).length < 3 && !/^(?:γιατι|why|explain) /.test(f)) return null;
  const el = /\p{Script=Greek}/u.test(q), m = (el ? EL : EN).find(([, r]) => r.test(el ? f : q)); return m && terms(q).length > (m[0] === 'is' ? 1 : 0) ? { kind: m[0], el } : null;
}

/** A follow-up with the thing it is about in the place of "it": "and why did it fall" after a search for the Roman Empire. */
export const meant = (query, topic) => { const q = String(query).trim().replace(/^(?:and|but|also|so|και|κι)\s+/i, ''); return topic ? q.replace(/(?<!\p{L})(?:it|he|she|him|they|them|this|that|αυτό|αυτή|αυτός)(?!\p{L})/iu, () => topic) : q; };

const ASKING = new Set('why how what explain cause caused reason lead led trigger work happen happened effect consequence impact result aftermath significance importance benefit danger risk symptom advantage disadvantage main come make made get become form γιατι πωσ τι ποια ποιοσ ποιεσ ποιοι ποιο ειναι ηταν αιτια αιτιο αιτιεσ λογοσ λογοι συνεπεια συνεπειεσ επιπτωση επιπτωσεισ αποτελεσμα αποτελεσματα συμπτωμα συμπτωματα οφελη κινδυνοι προκαλει προκαλεσε οδηγησε εγινε συνεβη λειτουργει ο η το οι τα του τησ των τον την τη τουσ τισ στον στην στη στο στα στισ στουσ σε με και για απο ενα ενασ μια μιασ ενοσ να θα δεν'.split(' ').flatMap(w => [w, stem(w)]));
/** The words of a question, without the verb that only opens a Greek one: "υπάρχει ζωή στον Άρη". */
const wordsOf = query => { const l = words(query); return /^(?:μπορ(?:ει|ουν)|υπαρχ(?:ει|ουν)|καν(?:ει|ουν)|εχ(?:ει|ουν))$/.test(l[0]) ? l.slice(1) : l; };
const term = w => (isGreek(w) ? root(w) : stem(w));
/** What the question is about, without the words that only ask. */
export const terms = query => [...new Set((/\p{Script=Greek}/u.test(query) ? wordsOf(query).filter(w => !ASKING.has(w)).map(term) : tokens(query).filter(w => !ASKING.has(w))))];

const VERB = /(?:ει|εισ|ου[νμ]ε?|[αοεω]με|α?νε|[αε]ται|νται|μαστε|ηκ(?:ε|αν)|[σξψ](?:ε|αν))$/;
/** The things in a question that no page has: "βασιλόπιτα" of "γιατί κόβουμε βασιλόπιτα". `odd` tells of a word whether no page has it. A Greek verb that no page has in this form ("πεθαίνουν") does not count as long as a page has another word of the question. */
export function unread(query, odd) { const l = words(query).filter(w => terms(w).length), out = l.filter(odd), things = out.filter(w => !isGreek(w) || !VERB.test(w)); return out.length === l.length ? things.length ? things : out : things; }

/** Pages say it with other words than a question does: Rome fell, and its page speaks of a collapse. */
const ALSO = Object.fromEntries([['fall', 'fell', 'collapse', 'decline', 'downfall', 'dissolution', 'breakup'], ['leave', 'left', 'withdrawal', 'withdraw', 'exit', 'brexit'], ['begin', 'began', 'start', 'origin', 'outbreak'], ['die', 'died', 'death', 'extinct', 'extinction'], ['sink', 'sank', 'sunk', 'sinking'], ['win', 'won', 'victory'], ['lose', 'lost', 'defeat'], ['build', 'built', 'construction', 'constructed'], ['kill', 'killed', 'assassination', 'murder'], ['britain', 'uk', 'british', 'kingdom'], ['america', 'us', 'american'], ['eat', 'feed', 'diet', 'food'],
  ['επεσε', 'πτωση', 'αλωση', 'καταρρευση'], ['πεθανε', 'θανατοσ', 'πεθαναν', 'πεθαινουν', 'πεθαινει', 'θνησιμοτητα'], ['αρχισε', 'ξεκινησε', 'εναρξη'], ['χτιστηκε', 'κατασκευαστηκε', 'οικοδομηθηκε', 'ανεγερση', 'κατασκευη'], ['καταστραφηκε', 'καταστροφη'], ['μπλε', 'γαλαζιο', 'γαλανοσ', 'γαλαζιοσ']].flatMap(l => l.map(w => [term(w), l])));
// Only from the question's word to the page's.
for (const [w, ...l] of [['fly', 'flight', 'lift', 'aerodynamics'], ['plane', 'airplane', 'aircraft', 'aeroplane'], ['salty', 'salt', 'salinity', 'saline']]) ALSO[term(w)] = [w, ...l];
const kin = w => [w, ...(ALSO[w] || []).map(term)];
/** The question for Wikipedia's search: its own words without the ones that only ask, each with the words that pages use for it. bare: the things alone, without what happened to them. */
export function core(query, bare = false) { const l = wordsOf(query).filter(w => !ASKING.has(w) && !ASKING.has(stem(w)) && terms(w).length); return l.map(w => (bare && ALSO[term(w)] ? '' : ALSO[term(w)] ? `(${[w, ...ALSO[term(w)].filter(x => x !== w)].join(' OR ')})` : w)).filter(Boolean).join(' ').replace(/σ(?![\p{L}])/gu, 'ς'); }

const SAY = {
  why: [/\b(?:because|cause[sd]?|due to|owing to|as a result|result(?:ed|ing|s)? (?:in|from|of)|led to|leading to|reasons?|factors?|contribut\w+|since|therefore|consequence|attribut\w+|triggered|explain\w*|died (?:of|from)|killed by|cause of death)\b|επειδή|λόγω|εξαιτίας|αιτί\p{L}+|οφείλ\p{L}+|προκ[αά]λ\p{L}+|οδήγησ\p{L}+|αποτέλεσμα|γιατί/iu, /\b(?:cause|reason|why|factor|background|origin|explanation|theor|mechanism|function)|αίτι|λόγο|παράγοντ|υπόβαθρο/i],
  how: [/\b(?:by \w+ing|by means of|through|works? by|works|process(?:es)?|converts?|converted|causing|allows?|allowing|consists? of|based on|made (?:of|from)|was built|were built|absorb\w*|mechanism|cycle|turns? into|produced by)\b|χρησιμοποι\p{L}+|με τη|μέσω|λειτουργ\p{L}+|διαδικασί\p{L}+|κατασκευ\p{L}+|όταν|παράγ\p{L}+/iu, /\b(?:mechanism|process|operation|function|construction|principle|working|how|production|formation|stages?|overview|technical|explanation|cycle)|λειτουργί|κατασκευή|μηχανισμ|διαδικασία|αρχή|μέθοδο/i],
  effect: [/\b(?:effects?|affect\w*|caus\w+|result\w*|impact\w*|led to|increase\w*|reduc\w+|consequence\w*|damage\w*|changed|symptoms?|include)\b|επιπτώσ\p{L}+|συνέπει\p{L}+|προκ[αά]λ\p{L}+|αποτέλεσμα|οδήγησ\p{L}+/iu, /\b(?:effect|impact|consequence|aftermath|legacy|significance|importance|symptom|benefit|risk|result|health)|επιπτώσ|συνέπει|αποτέλεσμα|κληρονομιά|σημασία|συμπτώματα/i],
  what: [/\b(?:began|started|occurred|happened|when|after|on \d|exploded|destroyed|killed|used|eats?|feeds?|diet|consists?|made)\b|ξεκίνησ\p{L}+|συνέβ\p{L}+|όταν|μετά|κατά/iu, /\b(?:events?|timeline|accident|history|course|incident|diet|uses?|composition|summary|overview|background)|γεγονότ|ιστορικό|εξέλιξη|διατροφή|χρήση/i],
  is: [/\b(?:is|are|was|were)(?: \w+ly)? (?:not|also|an?|the|considered|classified|regarded|counted|known|called|one)\b|\b(?:consider(?:ed|s)?|classif\w+|regarded|counted|member|belongs?|type|kind|species|although|though|not|cannot|never|no|contrary|myth|misconception|toxic|poison\w*|safe|harmful|evidence|found that|suggests?|associated|able to)\b|είναι|θεωρ\p{L}+|ταξινομ\p{L}+|ανήκ\p{L}+|δεν|είδος|μπορ\p{L}+|τοξικ\p{L}+|επικίνδυν\p{L}+|βλαβερ\p{L}+|έρευν\p{L}+|μελέτ\p{L}+/iu, /\b(?:classification|taxonomy|definition|terminology|description|status|botany|characteristics|health|toxicity|safety|risks?|misconceptions?|debate|controvers\w+)|ταξινόμηση|ορισμός|περιγραφή|υγεία|χαρακτηριστικά/i],
};
/** "How does it work" is not answered by how it is made. */
const RUN = /\bworks?\b|λειτουργ|δουλευ/, MADE = /\b(?:production|manufactur|construction|history|development)|παραγωγή|κατασκευή|ιστορία/i;
/** Parts of a page that tell other things about it. */
const ASIDE = /\b(?:mytholog|folklore|in (?:popular )?culture|in fiction|in art|sports?|etymology|name|honou?rs|awards)|μυθολογία|λαογραφία|στην τέχνη|αθλητισμός|ετυμολογία|ονομασία/i;
/** Sentences about the discussion, not about the thing. */
const META = /\b(?:debate[ds]?|historiograph\w+|scholarly|historians? (?:writing|differ\w*|have|disagree)|extensively discussed|popular culture|prominent place|first to attempt|main article)\b|ιστοριογραφ|διχογνωμ/i;
const ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10, one: 1, two: 2, three: 3 }, number = w => (/^\d{1,2}$/.test(w) ? +w : ROMAN[w]);
/** World War 1 is not World War II: a test for texts that give the thing of the question another number, or null when it has none. */
export function other(query) { const l = words(query), i = l.findIndex((w, j) => j && number(w) && terms(l[j - 1]).length); if (i < 0) return null; const name = l[i - 1], n = number(l[i]); return text => { const t = words(text); let wrong = false; for (let j = 1; j < t.length; j++) if (t[j - 1] === name && number(t[j])) { if (number(t[j]) === n) return false; wrong = true; } return wrong; }; }
const EVENT = /\b(?:disaster|accident|battle|war|revolution|attack|massacre|crisis|siege|fire|earthquake|assassination|explosion|crash|sinking|eruption|flood|bombing|shooting|protests|uprising|revolt|riots|coup|great fire)\b|καταστροφ|ατυχημα|δυστυχημα|εκρηξη|ναυαγιο|πυρκαγια|δολοφονια|πλημμυρ|αλωση|μαχη|πολεμ|επανασταση|εξεγερσ|πολιορκια|σεισμ|σφαγη|κριση/;
/** Pages about a film, a book or a song that carries the name of the thing. */
export const work = text => /\b(?:is|was) (?:an?|the) [^.]{0,60}\b(?:film|documentary|treatise|book|novel|album|song|single|play|video game|board game|television series|TV series|miniseries|painting|podcast|magazine|band|fairy tale|folk tale|fable|opera|poem|musical)\b|είναι (?:ένα|μια|μία|ένας) [^.]{0,60}(?:ντοκιμαντέρ|βιβλίο|ταινία|μυθιστόρημα|τραγούδι|άλμπουμ|σειρά|συγκρότημα)/iu.test(String(text).slice(0, 260));
/** Does the title share no word with the question? Wikipedia's search still puts such a page first when it is the same thing under another name. */
export const apart = (query, title) => { const t = words(title).map(term); return !terms(query).some(w => kin(w).some(x => t.includes(x))); };
/** Is the whole page about what is asked: the causes of a war, the effects of a flood, the disaster itself? Then its opening is the answer, and what an event was stands in its first sentence. */
const tells = (kind, title) => ({ why: /^(?:causes|origins|reasons|αιτια) /, effect: /^(?:(?:health |environmental |economic )?(?:effects?|impacts?)|aftermath|consequences|legacy|symptoms|επιπτωσεισ|συνεπειεσ) /, what: EVENT }[kind]?.test(fold(title)) || false);
/** How likely it is that the page with this title answers: what of the question it names, less what it is about besides. */
export function fits(query, title) { if (other(query)?.(title) || /\((?:[^)]* )?(?:film|song|album|novel|book|band|TV series|series|video game|episode|play|magazine)\)$/i.test(title)) return -1; const isEvent = /^(?:what happen|τι (?:εγινε|συνεβη))/.test(fold(query)), want = terms(query), t = [...new Set(words(title.replace(/\s*\([^)]*\)$/, '')).map(term))].filter(w => !ASKING.has(w) && tokens(w).length), on = want.filter(w => kin(w).some(x => t.includes(x))).length; return on / Math.max(1, want.length) - 0.5 * t.filter(w => !want.some(x => kin(x).includes(w)) && !(isEvent && EVENT.test(w))).length / Math.max(1, t.length) - (/\(([^)]*)\)$/.test(title) && !words(/\(([^)]*)\)$/.exec(title)[1]).some(w => words(query).includes(w)) ? 0.25 : 0) - (words(title).some(w => { const q = words(query); return q.includes(w) || want.some(x => kin(x).length > 1 && kin(x).includes(term(w))); }) || /\p{Script=Greek}/u.test(query) ? 0 : 0.3) + (isEvent && EVENT.test(fold(title)) ? 0.6 : 0); }
/**
 * The passages that answer: one to three sentences that follow each other, word for word. pages: [{ title, url, text, sure }], the likeliest page first. `sure` is the page that Wikipedia's own search puts first, which is about the question even when it uses other words, as Brexit does.
 * `most` of them are the answer. Up to `spare` weaker ones follow from the opening and from headings that explain, marked `more`: a model may need them, and a reader can open them.
 * A sentence counts for the words of the question that it, its heading or its page's title has, for saying why or how, for standing in the opening or under a heading such as "Causes", and for its neighbours.
 */
export function pick(query, kind, pages, most = 4, spare = 4) {
  const want = terms(query), [say, head] = SAY[kind], all = [], wrong = other(query), runs = kind === 'how' && RUN.test(fold(query)), happens = want.filter(w => kin(w).length > 1), least = kind === 'is' ? 0.9 : 0.6; if (!want.length) return []; // a sentence about tomatoes without the word fruit does not tell whether they are one
  const has = text => { const s = new Set(words(text).map(term)); return want.map(w => kin(w).some(x => s.has(x))); };
  pages.forEach((p, k) => { const title = has(p.title), fit = fits(query, p.title), list = cut(p.text), parts = new Map(); list.forEach((x, i) => { if (!parts.has(x.part)) parts.set(x.part, has(x.part)); all.push({ ...x, i, k, sure: p.sure, fit, whole: tells(kind, p.title) && fit > 0.3, page: { title: p.title, url: p.url }, in: has(x.s), under: parts.get(x.part), title }); }); });
  const whole = all.some(x => x.whole), best = Math.max(...all.filter(x => x.whole).map(x => x.fit)), n = all.length, idf = want.map((_, j) => Math.log(1 + n / (1 + all.filter(x => x.in[j]).length))), sum = idf.reduce((a, b) => a + b, 0) || 1, part = on => want.reduce((a, _, j) => a + (on(j) ? idf[j] : 0), 0) / sum;
  for (const x of all) { x.near = Math.max(x.whole ? 0.9 : x.sure && kind !== 'is' ? 0.65 : 0, part(j => x.in[j] || x.under[j] || x.title[j])); x.v = 1.3 * x.near + 0.6 * part(j => x.in[j]) + (say.test(x.s) ? 0.9 + (kind === 'why' && happens.some(w => x.in[want.indexOf(w)]) ? 0.35 : 0) : 0) + (kind === 'is' && want.every((_, j) => x.in[j]) ? 0.6 : 0) - (META.test(x.s) ? 0.8 : 0) - (wrong?.(x.s) ? 3 : 0) + (x.part ? (runs && MADE.test(x.part) ? -0.4 : head.test(x.part) ? 0.9 : ASIDE.test(x.part) ? -0.8 : 0) : 1.05 - 0.04 * Math.min(x.i, 12)) + 0.4 * (worth({ ...x, n: x.i }) - 1) + (whole ? (x.whole ? (kind === 'what' && !x.i ? 1.8 : 0.5) : -0.5) : 0) - (x.whole ? 1.5 * (best - x.fit) : 0.3 * x.k); }
  // Runs of sentences within one paragraph. A run is as good as its sentences are on average, and two or three together tell more than one.
  const list = []; all.forEach((x, i) => { for (let m = 1; m < 4; m++) { const l = all.slice(i, i + m), y = l.at(-1); if (l.length < m || y.k !== x.k || y.p !== x.p) break; if (l.reduce((a, z) => a + z.s.length, 0) > 620 && m > 1) break; const lost = /^(?:He|She|It|They|This|These|That|Those|His|Her|Its|Their|However|But|And|Also|Such|Another|The (?:latter|former))\b|^(?:Η τελευταία|Ο τελευταίος|Το τελευταίο|Οι τελευταί\p{L}+|Αυτ\p{L}+|(?:Ο|Η|Το|Οι|Τα) \p{L}+ αυτ\p{L}+|Έτσι|Όμως|Ωστόσο|Επίσης|Τότε|Εκεί|Επιπλέον|Επομένως)(?!\p{L})/u.test(x.s) ? 0.5 : 0; list.push({ i, m, k: x.k, p: x.p, near: Math.max(...l.map(z => z.near)), v: l.reduce((a, z) => a + z.v, 0) / m + 0.18 * (m - 1) - lost }); } });
  const out = []; for (const r of list.filter(r => r.near > least).sort((a, b) => b.v - a.v)) { if (out.length >= most + spare) break; if (!out.some(o => o.k === r.k && o.p === r.p)) out.push(r); } if (!out.length || out[0].v < (kind === 'is' ? 2.6 : 3.1)) return [];
  const top = out[0].v - (kind === 'what' && whole ? 1.2 : 0), main = out.slice(0, most).filter(r => r.v > top - 0.75).length; // what follows an event's first sentence is weighed without its head start
  return out.filter((r, j) => j < main || (r.v > top - 1.3 && (!all[r.i].part || head.test(all[r.i].part)))).map((r, j) => { const l = all.slice(r.i, r.i + r.m), s = l.map(x => x.s).join(' '); return { s, part: l[0].part, page: l[0].page, v: r.v, told: l.some(x => claim(x.s)), ...(j >= main && { more: true }) }; });
}

/** What a model in the browser is asked. It sees the sentences and nothing else. */
export const RULES = 'You answer a question. Use only the numbered sentences you are given. Do not add facts, dates or names that are not in them. Write two to four plain sentences in English, the direct answer first. Leave out every sentence that does not help to answer. After each statement write the number of its sentence in square brackets, such as [2]. If the sentences do not answer the question, write only: NO ANSWER. No headings, no lists.';
export const promptFor = (question, list) => `Question: ${question}\n\nSentences:\n${list.map((x, i) => !x.told && `[${i + 1}] (from the page “${x.page.title}”${x.part ? `, “${x.part}”` : ''}) ${x.s}`).filter(Boolean).join('\n')}\n\nAnswer:`;
