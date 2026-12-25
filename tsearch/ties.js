// "How does the Gaza war link to World War II?": what Wikipedia's pages say about each other, and which page joins two that say nothing. No DOM, and nothing is asked here: ties-card.js brings the pages.
import { between, relation } from './answers.js';
import { declined, isGreek } from './declined.js';
import { sentences } from './engine.js';
import { fold, tidy, tokens, words } from './text.js';

/** Questions about how two things are related, with the two names in them. The names stand as they were typed. */
const NAME = '(.{2,80}?)', ENDS = '\\s*[?;.!]*\\s*$', VERB = '(?:link(?:ed)?|relate[ds]?|connect(?:ed|s)?|tie[ds]?|lead|led|contribute[ds]?)', DO = '(?:affect|influence|impact|shape|change|cause|help|inspire|trigger)(?:e?d|s)?';
const ASKS = [
  `^how (?:did|does|do|is|are|was|were|has|have|can|could) ${NAME} (?:(?:be|been|get|got) )?(?:closely |directly |historically )?${VERB} (?:to|with|into) ${NAME}${ENDS}`, `^how (?:did|does|do|has|have|can|could) ${NAME} ${DO} ${NAME}${ENDS}`,
  `^how (?:are|were|do|did|is) ${NAME} and ${NAME} (?:${VERB}|linked together|connected to each other|related to each other)${ENDS}`,
  `^(?:what(?:'?s|’s| is| was| are| were)? |is there (?:a |any )?|explain )?(?:the |a |any )?(?:link|connection|relation|relationship|tie)s? (?:between|of) ${NAME} (?:and|with|to) ${NAME}${ENDS}`,
  `^(?:what(?:'?s|’s| is| was)? |explain )?(?:the )?(?:role|impact|effect|influence|part|importance)s? (?:of|that) ${NAME} (?:on|in|upon|for|had on|played in) ${NAME}${ENDS}`, `^what (?:does|did|do|has|have) ${NAME} (?:have |got )?to do with ${NAME}${ENDS}`, `^(?:is|are|was|were) ${NAME} (?:${VERB}) (?:to|with) ${NAME}${ENDS}`, `^did ${NAME} (?:cause|lead to|influence|affect|start|trigger) ${NAME}${ENDS}`,
].map(s => new RegExp(s, 'i'));
const THE = '(?:ο|η|το|οι|τα|τον|την|τη|τουσ|τισ|του|τησ|των|στον|στην|στη|στο|στουσ|στισ|στα)', GREEK = [`^πωσ (?:συνδεεται|συνδεονται|σχετιζεται|σχετιζονται|δενει|συνδεοταν|συνδεθηκε|συνδεθηκαν) ${NAME} (?:με|και) ${NAME}${ENDS}`, `^πωσ (?:επηρεασε|επηρεασαν|επηρεαζει|επηρεαζουν|αλλαξε|αλλαξαν|οδηγησε|οδηγησαν) ${NAME} (?:σε|(?=(?:στον|στην|στη|στο|στουσ|στισ|στα|τον|την|τουσ|τισ) )) ?${NAME}${ENDS}`, `^(?:ποια|τι) (?:ειναι |ηταν )?(?:η )?(?:σχεση|συνδεση) (?:εχει |εχουν |ειχε |ειχαν )?(?:μεταξυ |αναμεσα σε )?${NAME} (?:με|και) ${NAME}${ENDS}`, `^(?:η )?(?:σχεση|συνδεση) (?:μεταξυ )?${NAME} (?:με|και) ${NAME}${ENDS}`].map(s => new RegExp(s, 'i'));
// "How do you change a tire" is about a tire alone.
const NOBODY = /^(?:i|you|we|they|he|she|it|this|that|these|those|one|someone|my|your|our|their|his|her|its|each other|αυτο|αυτα|αυτοσ|αυτη|εγω|εσυ|μου|σου)\b/i;
const bareName = s => s.trim().replace(/^(?:the|a|an)\s+/i, '').replace(/^["“«]|["”»]$/g, '').trim(), bareGreek = s => s.trim().replace(new RegExp(`^${THE}\\s+`), '').trim();
/** ["Gaza war", "world war 2"], or null when it is another question. */
export function asked(query) {
  const q = String(query).replace(/\s+/g, ' ').trim(); if (q.length > 200) return null; for (const r of ASKS) { const m = r.exec(q); if (m) { const l = [bareName(m[1]), bareName(m[2])]; return l.every(x => words(x).length && words(x).length < 9 && !NOBODY.test(x)) && words(l[0]).join() !== words(l[1]).join() ? l : null; } }
  // Greek is matched without accents, and the names are taken from the same place in what was typed.
  const plain = [...q].map(c => { const f = fold(c); return f.length === 1 ? f : c; }).join('').replace(/ς/g, 'σ'); for (const r of GREEK) { const m = new RegExp(r.source, 'id').exec(plain); if (m) { const l = [1, 2].map(i => { const s = plain.slice(...m.indices[i]), b = bareGreek(s), at = m.indices[i][0] + s.length - s.trimStart().length + (s.trim().length - b.length); return q.slice(at, at + b.length); }); return l.every(x => x.length > 1 && !NOBODY.test(fold(x))) ? l : null; } } return null;
}

const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix'];
/** The page of the index that a whole name stands for, or null. A number at the end may be written the Roman way there. */
export function whole(engine, name) {
  const w = words(name), n = w.at(-1), f = engine.names?.find(name)?.find(x => x.from === 0 && x.to === w.length); return engine.titles.get(w.join(' ')) ?? f?.i ?? (/^[1-9]$/.test(n) && w.length > 1 ? engine.titles.get([...w.slice(0, -1), ROMAN[n - 1]].join(' ')) : null) ?? null;
}
/** What the card needs for a question, or null: x and y, each with the name that was typed or the title of its page here, and `rel`, how the index joins the two when it has both. */
export function tied(engine, query) {
  if (engine.titles.get(words(query).join(' ')) != null) return null; const l = asked(query), own = i => engine.docs[i]; let rel = null;
  // The names of a question have to be the page's whole name: "world war 2" is not the page War.
  if (l) { const [a, b] = l.map(n => whole(engine, n)); if (a != null && b != null && a !== b) rel = between(engine, a, b, sentences); } else rel = relation(engine, query, sentences); if (!rel && !l) return null;
  const [x, y] = [0, 1].map(k => { const d = rel && own(rel[k ? 'b' : 'a']); return { ...(l && { name: l[k] }), ...(d && !d.note && !d.own && { title: d.t }), ...(d && !l && { name: d.t }) }; }); return { x, y, rel };
}

const SKIP = /^(?:see also|references|notes?|further reading|external links|bibliography|sources|citations|footnotes|works cited|gallery|filmography|discography|explanatory notes|in popular culture|literature|παραπομπεσ|δειτε επισησ|πηγεσ|εξωτερικοι συνδεσμοι|βιβλιογραφια|περαιτερω αναγνωση|δειτε ακομ[αη]|επεξηγηματικεσ σημειωσεισ|σημειωσεισ|υποσημειωσεισ|αναφορεσ)$/i;
/** The text of a page, as Wikipedia gives it with its headings, cut into sentences: { s, part, n, p }. `part` is the heading above it, "" in the opening, and p the number of its paragraph. */
export function cut(text) {
  const out = []; let part = '', skip = 9, p = 0; for (const line of String(text).split(/\n+/)) {
    const m = /^(=+)\s*(.*?)\s*=+$/.exec(line.trim()); if (m) { const deep = m[1].length; if (deep <= skip) skip = SKIP.test(fold(m[2])) ? deep : 9; part = m[2]; continue; } if (skip < 9) continue; p++;
    for (const s of sentences(tidy(line))) if (s.length > 24) out.push({ s, part, n: out.length, p });
  } return out;
}

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[-–—]/g, '[-–—]').replace(/['’]/g, '[’\']'), bare = t => t.replace(/\s*\([^)]*\)$/, '');
/**
 * Everything a page is called: its title, and the other names that lead to it. `others` are Wikipedia's redirects, and many of them are misspellings or point to one part of the page.
 * One small word, such as "war", is no name. `person` adds the surname, which is how a text goes on after the first time. `text` is the page's own: it shows whether a Greek name is always written with a capital letter.
 */
export function namer(title, others = [], person = false, text = '') {
  const t = bare(title), l = new Set([t]); for (const o of others) { const x = bare(o); if (/^(?:[A-Z][A-Z\d]+|(?:[A-Z]\.){2,})$/.test(x)) l.add(x); else if (x.length > 3 && x.length < 60 && !/^[a-z]/.test(x) && (words(x).length > 1 || /\d/.test(x) || (/^\p{Lu}/u.test(x) && words(t).length === 1))) l.add(x); }
  const w = t.split(' '); if (person && w.length > 1 && w.at(-1).length > 3) l.add(w.at(-1));
  const one = x => { if (isGreek(x)) return declined(x, text); const first = x[0], rest = esc(x.slice(1)), many = /[a-z]$/.test(x) ? '(?:e?s)?' : ''; return `(?:${first.toLowerCase() === first.toUpperCase() ? esc(first) : `[${first.toUpperCase()}${first.toLowerCase()}]`}${rest}${many})`; };
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${[...l].sort((a, b) => b.length - a.length).slice(0, 400).map(one).join('|')})(?![\\p{L}\\p{N}])`, 'u');
}

const BECAUSE = /\b(?:because|after|since|during|led|leading|result(?:ed|ing|s)?|cause[ds]?|following|aftermath|founded|created|established|formed|origin(?:s|ated)?|inspired|influenced?|based on|invented|developed|introduced|compared|comparable|similar|unlike|worst|largest|deadliest|first|part of|ended|began|response|legacy|role|helped|made|used|known)\b/i, LOST_GREEK = /^(?:(?:Αυτ|Εκείν|Τέτοι|Άλλ)\p{L}+|(?:Ο|Η|Το|Οι|Τα) ίδι\p{L}+|Όμως|Ωστόσο|Επίσης|Επιπλέον|Επιπρόσθετα|Εκεί|Εδώ|Έτσι|Αλλά|Και|Τότε|Στη συνέχεια|Έκτοτε|Τελικά|Συνεπώς|Επομένως|Ακόμη|Ακόμα|Παράλληλα)(?!\p{L})/u, BECAUSE_GREEK = /(?<!\p{L})(?:επειδή|λόγω|μετά|κατά τη διάρκεια|οδήγησ\p{L}*|αποτέλεσμα|προκάλεσ\p{L}*|ίδρυσ\p{L}*|ιδρύ\p{L}+|δημιού?ργ\p{L}+|προέρχ\p{L}+|επηρ[εέ]\p{L}+|επίδραση|βασί\p{L}+|εμπνε\p{L}+|εφηύρ\p{L}+|ανέπτυξ\p{L}*|εισήγαγ\p{L}*|σε σύγκριση|παρόμοι\p{L}+|σε αντίθεση|μεγαλύτερ\p{L}+|πρώτ\p{L}+|μέρος|άρχισ\p{L}*|έληξ\p{L}*|απάντηση|κληρονομιά|ρόλο|μαθητ\p{L}+|δάσκαλ\p{L}+|βοήθησ\p{L}*|γνωστ\p{L}+)(?!\p{L})/iu, LOST = /^(?:He|She|It|They|This|These|That|Those|His|Her|Its|Their|However|But|And|Also|In addition|Another|Such|Here|There|Both|The latter|The former|As such|Thus|Therefore)\b/;
/** How much a sentence tells by itself: a long list, a half sentence or one that starts with "He" tells less. */
export function worth({ s, part, n }) {
  let v = 1; if (BECAUSE.test(s) || BECAUSE_GREEK.test(s)) v += 0.6; if (LOST.test(s) || LOST_GREEK.test(s)) v -= 0.5; if (s.length > 420) v -= 0.8; else if (s.length > 300) v -= 0.3; else if (s.length < 60) v -= 0.4; if (!part) v += 0.7; else v += 0.25 / (1 + n / 40); if ((s.match(/,/g) || []).length > 6) v -= 0.5; if (/^["“]|:$/.test(s)) v -= 0.4; if ((s.match(/["“”]/g) || []).length % 2) v -= 0.5; if (!/[.!?]["”’)]?$/.test(s)) v -= 0.6; return v;
}
/** The sentences of a page that name something, the most telling first. One that names the page itself too (`self`) needs less guessing. */
export const naming = (list, re, self) => list.filter(x => re.test(x.s)).map(x => ({ ...x, v: worth(x) + (self?.test(x.s) ? 0.35 : 0) })).sort((a, b) => b.v - a.v || a.n - b.n);

/** A film or a novel in which both of them come up tells less about them than their lives, unless one of the two pages is about such a work or about somebody who makes them. */
const STAGED = /\b(?:films?|movies?|biopic|sitcom|(?:TV|television) series|novels|novel(?= (?:by|about|set|in which)|[.,])|starring|portray(?:s|ed|al)|played by|video ?games?|musical)\b|(?<!\p{L})(?:ταινί\p{L}+|τηλεοπτικ\p{L}+ σειρ\p{L}+|μυθιστ[οό]ρ[ηή]μα\p{L}*|στον? ρόλο|υποδύ\p{L}+|μιούζικαλ|βιντεοπαιχνίδι\p{L}*)(?!\p{L})/iu;
const MAKERS = /\b(?:actor|actress|film\w*|movies?|novel\w*|writer|author|director|screenwriter|playwright|character|fictional|series|games?|book|singer|composer|studio|comics?)\b|(?<!\p{L})(?:ηθοποι|συγγραφ|σκηνοθ|ταινί|μυθιστόρ|λογοτέχν|χαρακτήρ|φανταστικ|σειρά|παιχνίδ|βιβλίο|τραγουδ|συνθέτ|θεατρ)/iu;

/**
 * The answer out of the pages. a, b: { title, url, text, names (a RegExp) }. between: the same for pages that the opening of one of them names and that name the other, with `from`: 'a' or 'b', the side that names it.
 * Returns { a, b, direct: [{ s, part, page }], through: [{ page, first: { s, part, page }, then: { s, part, page } }] }. Every sentence is there word for word.
 */
export function tie(a, b, between = []) {
  const side = p => ({ title: p.title, greek: p.greek, en: p.en, url: p.url }), A = { ...a, list: cut(a.text) }, B = { ...b, list: cut(b.text) }, of = (P, x) => ({ s: x.s, part: x.part, v: x.v, page: { title: P.title, url: P.url } }), used = new Set(), fresh = x => !used.has(x.s) && used.add(x.s);
  const plain = ![A, B].some(p => MAKERS.test(p.list[0]?.s || '')), told = l => (plain ? l.map(x => (STAGED.test(x.s) ? { ...x, v: x.v - 1.2 } : x)).sort((x, y) => y.v - x.v || x.n - y.n) : l);
  const l = [[A, B], [B, A]].map(([p, o]) => told(naming(p.list, o.names, p.names)).slice(0, 3).map(x => of(p, x))), best = (x, y) => y.v - x.v;
  // Each side speaks once, if it has something to say. The rest go by what they tell.
  const direct = [...l.map(x => x[0]).filter(Boolean).sort(best), ...l.flatMap(x => x.slice(1)).sort(best)].filter(fresh).slice(0, 3);
  // Two pages that speak of each other need no way round: what a third page says is then beside the question. With one such sentence there is one way round, with none there are two.
  // A page between is a step of the way only where one end names it without naming the other end: in "Acme's system Zed" the maker is a word about Zed and leads nowhere. Its own sentence has to name it together with the far end, or it is news about that end alone. Where the two pages say nothing of each other, any sentence about the far end will do.
  const through = between.map(c => { const [near, far] = c.from === 'b' ? [B, A] : [A, B], first = naming(near.list, c.names).find(x => !far.names.test(x.s)), said = naming(cut(c.text), far.names, c.own), then = said.find(x => c.own?.test(x.s) || c.names.test(x.s)) || (!direct.length && said[0]); return first && then && { page: { title: c.title, url: c.url, greek: c.greek }, first: of(near, first), then: of(c, then), v: then.v + 0.5 * first.v + (naming(near.list, c.names).length > 4 ? 0.4 : 0) }; }).filter(Boolean).sort((x, y) => y.v - x.v).filter(x => !used.has(x.then.s)).slice(0, 2 - Math.min(2, direct.length));
  return { a: { ...side(a), lead: A.list[0]?.s || '' }, b: { ...side(b), lead: B.list[0]?.s || '' }, direct, through };
}
const CLAIM_GREEK = /(?<!\p{L})(?:αν[αε]κοίνωσ\p{L}*|ισχυρί[ζσ]\p{L}*|υποστηρίζ\p{L}*|υποστήριξ\p{L}*|είπ(?:ε|αν)|δήλωσ(?:ε|αν)|έγραψ(?:ε|αν)|γράφ(?:ει|ουν)|σύμφωνα με|αναφέρ(?:ει|ουν)|ανέφερ(?:ε|αν)|πρότειν\p{L}*|κατηγόρησ\p{L}*|φέρ(?:εται|ονται) (?:να|ότι)|λέ(?:γεται|νε) (?:ότι|πως)|εικασ\p{L}+|αμφισβητ\p{L}+|πιστεύ\p{L}*|πίστευ\p{L}*|θεωρ(?:εί|ούν) (?:ότι|πως)|εκτιμ(?:ά|ούν) (?:ότι|πως))(?!\p{L})/iu;
/** A sentence that passes on what somebody says, announced or proposed. The card quotes it whole. The model does not get it, because in its words the claim turns into a fact. */
export const claim = s => CLAIM_GREEK.test(s) || /\b(?:announce(?:s|d|ments?)?|credit(?:s|ed|ing)|report(?:s|ed|edly)|propos(?:e|es|ed|al|als)|purport\w*|hypothes\w+|conjectur(?:es|ed)|preprints?|unpublished|unverified|disput\w+|contested|rumou?r\w*|supposed(?:ly)?|wrote|writes|written by|said|says|stated|claim(?:s|ed|ing)?|alleg\w+|accus\w+|argu(?:e|es|ed|ing)|according to|conclud(?:e|es|ed)|believ(?:e|es|ed)|denounc\w+|condemn\w+|critici[sz]\w+|critics|suggest(?:s|ed)?|speculated|commented|insist(?:s|ed)?)\b/i.test(s);
/** All its sentences in one numbered list, each once: what the answer may cite. `told` marks the claims. The openings of the two pages come last, because the card does not show them. */
export function evidence({ a, b, direct, through, more = [] }) { const l = [], add = x => { if (x.s && !l.some(y => y.s === x.s)) l.push({ ...x, told: claim(x.s) }); }; for (const p of [a, b]) direct.filter(x => x.page.title === p.title).forEach(add); for (const t of through) { add(t.first); add(t.then); } more.forEach(add); add({ s: a.lead, part: '', page: a }); add({ s: b.lead, part: '', page: b }); return l; }

/** What a model in the browser is asked. It sees the sentences and nothing else. */
export const RULES = 'You explain how two things are related. Use only the numbered sentences you are given. Do not add facts, dates or names that are not in them. Write two to four plain sentences in English, the direct answer first. Leave out every sentence that does not help to answer, and what concerns only one of the two. Keep words such as may, about or probably, and never say a thing more surely than its sentence does. After each statement write the number of its sentence in square brackets, such as [2]. Do not take sides. No headings, no lists.';
export const promptFor = (question, a, b, list, direct = true) => `Question: ${question}\nThe two things: ${a} and ${b}.${direct ? '' : ' No sentence names both, so say that the link is indirect.'}\n\nSentences:\n${list.map((x, i) => !x.told && `[${i + 1}] (from the page “${x.page.title}”) ${x.s}`).filter(Boolean).join('\n')}\n\nAnswer:`;
/** The words of the model cut into text and the numbers of its sources: ['It began ', 2, '.']. A number that is not on the list is left out, and so is a list of all numbers after the last sentence. */
export function cited(text, n) { return String(text).trim().replace(/\*\*|__|^#+ /gm, '').replace(/(\[[\d\s,–-]+\]\s*[.!?])\s*(?:\[[\d\s,–-]+\][,.\s]*)+$/, '$1').split(/(\[\d+(?:\s*[,–-]\s*\d+)*\])/).flatMap(x => { const m = /^\[(.*)\]$/.exec(x); return m ? m[1].split(/\s*[,–-]\s*/).map(Number).filter(i => i > 0 && i <= n) : x ? [x] : []; }); }
/** The share of the words of each statement that stand in the sentences it gives as its source, the lowest of all. The question's own words count as well. What follows the last number is held against all sentences. */
export function backed(text, list, more = '') {
  const has = l => new Set(tokens(l.map(x => x.s + ' ' + x.page.title + ' ' + (x.part || '')).join(' ') + ' ' + more)), out = []; let said = '', from = [];
  const close = l => { const w = tokens(said).filter(x => !/^\d$/.test(x)), s = has(l); if (w.length > 2) out.push(w.filter(x => s.has(x)).length / w.length); said = ''; from = []; };
  for (const x of cited(text, list.length)) { if (typeof x === 'number') from.push(list[x - 1]); else { if (from.length && /\p{L}/u.test(x)) close(from); said += x; } } if (/\p{L}/u.test(said)) close(from.length ? from : list); return out.length ? Math.min(...out) : 1;
}
const DOUBT = /\b(?:may|might|could|possibl[ey]|probabl[ey]|perhaps|likely|unlikely|apparently|seem(?:s|ed)?|appear(?:s|ed)? to|thought to|believed|considered|assumed|presumed|suspected|estimated|not (?:certain|clear|known|proven)|un(?:certain|clear|known|proven))\b/i;
/** Whether a statement says as certain what all the sentences behind it leave open. */
export function surer(text, list) {
  let said = '', from = [], bad = false; const close = () => { if (from.length && from.every(x => DOUBT.test(x.s)) && !DOUBT.test(said)) bad = true; said = ''; from = []; };
  for (const x of cited(text, list.length)) { if (typeof x === 'number') from.push(list[x - 1]); else { if (from.length && /\p{L}/u.test(x)) close(); said += x; } } close(); return bad;
}
/**
 * Whether what the model wrote can be shown: long enough, with a source, without a number or a name that is in none of the sentences, and with its words in the sentences that it cites. A name may have another ending, as Greek has for Greece.
 * This finds what was made up out of nothing. It cannot find a wrong reading of a right sentence, so the card says that the text can be wrong.
 */
export function sound(text, list, more = '') {
  const all = list.filter(x => !x.told).map(x => x.s + ' ' + x.page.title).join(' ') + ' ' + more, plain = String(text).replace(/\[[^\]]*\]/g, ' '), names = all.match(/\p{Lu}[\p{L}]*/gu) || [], digits = new Set(all.match(/\d+/g));
  const from = cited(text, list.length).filter(x => typeof x === 'number'); if (surer(text, list)) return false;
  return plain.trim().length > 60 && from.length > 0 && backed(text, list, more) >= 0.4 && from.every(n => !list[n - 1].told) && (plain.match(/\d+/g) || []).every(n => digits.has(n)) && [...plain.matchAll(/(?<=[\p{L}\p{N},;)’'"”] )["“(]?(\p{Lu}\p{L}{2,})/gu)].every(([, w]) => names.some(n => n.startsWith(w.slice(0, Math.max(3, w.length - 3)))));
}
