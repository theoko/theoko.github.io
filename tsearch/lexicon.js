// "Synonyms of happy", "the opposite of hot", "hello in Greek", «πώς λέγεται η θάλασσα στα γαλλικά»: which question it is, and what the pages of Wiktionary say to it. No DOM and no network here, so tests can import it.
import { fold, words } from './text.js';

/** Languages by the code that Wiktionary uses, with their names in English and the beginning of the Greek one. */
const LANGS = { el: ['Greek', 'ελληνικ', 'modern greek'], grc: ['Ancient Greek', 'αρχαια ελληνικ'], en: ['English', 'αγγλικ'], fr: ['French', 'γαλλικ'], es: ['Spanish', 'ισπανικ'], de: ['German', 'γερμανικ'], it: ['Italian', 'ιταλικ'], pt: ['Portuguese', 'πορτογαλικ'], nl: ['Dutch', 'ολλανδικ'], tr: ['Turkish', 'τουρκικ'], sq: ['Albanian', 'αλβανικ'], bg: ['Bulgarian', 'βουλγαρικ'], ro: ['Romanian', 'ρουμανικ'], ru: ['Russian', 'ρωσικ'], uk: ['Ukrainian', 'ουκρανικ'], pl: ['Polish', 'πολωνικ'], cs: ['Czech', 'τσεχικ'], hu: ['Hungarian', 'ουγγρικ'], sh: ['Serbo-Croatian', 'σερβικ', 'serbian', 'croatian', 'bosnian'],
  sv: ['Swedish', 'σουηδικ'], nb: ['Norwegian', 'νορβηγικ'], da: ['Danish', 'δανικ', 'δανεζικ'], fi: ['Finnish', 'φινλανδικ'], ar: ['Arabic', 'αραβικ'], he: ['Hebrew', 'εβραικ'], hy: ['Armenian', 'αρμενικ'], ka: ['Georgian', 'γεωργιανικ'], fa: ['Persian', 'περσικ', 'farsi'], hi: ['Hindi', 'ινδικ', 'χιντι'], cmn: ['Chinese', 'κινεζικ', 'κινεζ', 'mandarin'], ja: ['Japanese', 'ιαπωνικ', 'γιαπωνεζικ'], ko: ['Korean', 'κορεατικ'], la: ['Latin', 'λατινικ'], eo: ['Esperanto', 'εσπεραντο'] };
const names = Object.entries(LANGS).flatMap(([code, l]) => l.map(n => [code, n.toLowerCase()])).sort((a, b) => b[1].length - a[1].length), LANG = `(${names.map(([, n]) => (/[α-ω]/.test(n) ? `${n}(?:α|η)?` : n)).join('|')})`;
const codeOf = s => names.find(([, n]) => (/[α-ω]/.test(n) ? s.startsWith(n) : s === n))?.[0];
/** The name of a language for the card, in Greek as it stands after "στα": every one of them ends in -ά there. */
export const langName = (code, el) => (el && LANGS[code] ? LANGS_EL[code] || LANGS[code][0] : LANGS[code]?.[0] || code);
const LANGS_EL = { el: 'ελληνικά', grc: 'αρχαία ελληνικά', en: 'αγγλικά', fr: 'γαλλικά', es: 'ισπανικά', de: 'γερμανικά', it: 'ιταλικά', pt: 'πορτογαλικά', nl: 'ολλανδικά', tr: 'τουρκικά', sq: 'αλβανικά', bg: 'βουλγαρικά', ro: 'ρουμανικά', ru: 'ρωσικά', uk: 'ουκρανικά', pl: 'πολωνικά', cs: 'τσεχικά', hu: 'ουγγρικά', sh: 'σερβοκροατικά', sv: 'σουηδικά', nb: 'νορβηγικά', da: 'δανικά', fi: 'φινλανδικά', ar: 'αραβικά', he: 'εβραϊκά', hy: 'αρμενικά', ka: 'γεωργιανά', fa: 'περσικά', hi: 'χίντι', cmn: 'κινεζικά', ja: 'ιαπωνικά', ko: 'κορεατικά', la: 'λατινικά', eo: 'εσπεράντο' };

const A = '(?:the |an? |some )?', IS = '(?:(?:what|which) (?:is|are) |what[\'’]?s |give me |find |tell me )?', X = '(.{1,40}?)', THE = '(?:ο |η |το |οι |τα |τη |την |τον |του |τησ |μια |ενασ |ενα |τησ λεξησ |τη λεξη |η λεξη )?', IN = '(?:στα |στη |στην |σε )', SAY = '(?:λεγεται|λεγονται|λενε|λεμε|λεω|να πω|θα πω|θα ελεγα|γραφεται|γραφουν|γραφω|ειναι)';
const RULES = [
  ['synonyms', `${IS}${A}(?:synonyms?|(?:an)?other words?|similar words?|different words?|words? (?:similar to|like|that means?)) (?:for |of |to |with )?${X}`], ['synonyms', `${IS}${A}${X} synonyms?`], ['synonyms', `(?:what is |what[\'’]?s )?another way (?:to say|of saying) ${X}`], ['synonyms', `(?:ποιο ειναι |βρεσ |δωσε μου )?(?:το |τα |ενα )?συνωνυμ(?:α|ο) (?:για |με |τησ λεξησ )?${THE}${X}`],
  ['opposite', `${IS}${A}(?:(?:opposites?|antonyms?) (?:word )?(?:of |for |to )|antonyms? )${A}${X}`], ['opposite', `${IS}${A}${X} (?:antonyms?|opposite)`], ['opposite', `(?:ποιο ειναι |βρεσ )?(?:το |τα )?(?:αντιθετ(?:α|ο)|αντωνυμ(?:α|ο)) (?:για |με |τησ λεξησ )?${THE}${X}`],
  ['say', `(?:please )?(?:translate|translation (?:of|for)) ${X} (?:to|into|in) ${LANG}`], ['say', `(?:how (?:do|would|can|could|should) (?:you|i|we|they|one) (?:say|write|call|translate)|how to (?:say|write)|how is) ${X} (?:said |written |called )?in ${LANG}`], ['say', `(?:what[\'’]?s|what is|what does) (?:the word (?:for )?|the )?${X} (?:mean )?(?:called )?in ${LANG}`], ['yas', `(?:what is |what[\'’]?s )?(?:the )?${LANG} (?:word|name|translation|term) (?:for|of) ${A}${X}`], ['say', `${X} in ${LANG}(?: language)?`], ['say', `${X} (?:translation )?${LANG} translation`],
  ['say', `(?:και )?πωσ ${SAY} ${THE}${X} ${IN}${LANG}`], ['say', `(?:μεταφρασε(?: μου)?|μεταφραση) ${THE}${X} ${IN}${LANG}`], ['say', `(?:τι ειναι |τι σημαινει |τι θα πει )?${THE}${X} ${IN}${LANG}`],
].map(([kind, s]) => [kind, new RegExp(`^${s}$`, 'd')]);
/** "Thank you in all languages", "how do you say hello in different languages", «καλή χρονιά σε όλες τις γλώσσες». */
const EVERY = [`(?:please )?(?:(?:how (?:do|would|can) (?:you|i|we) (?:say|write)|how to (?:say|write)|translate|ways to say|saying) )?(?:the word )?${X} (?:in|into) (?:(?:all|every|each|many|different|other|various|several|multiple|more|the|of|world|\\d+|five|ten|twenty|fifty|hundred|a|100) )+languages?(?: (?:of|in|around) the world)?`, `(?:(?:και )?πωσ ${SAY} |μεταφρασε |μεταφραση )?${THE}${X} σε (?:(?:ολεσ|ολων|τισ|πολλεσ|αλλεσ|διαφορεσ|διαφορετικεσ|περισσοτερεσ|καθε|\\d+|πεντε|δεκα|εικοσι) )+γλωσσ(?:εσ|α)(?: του κοσμου)?`].map(s => new RegExp(`^${s}$`, 'd'));
const quoted = s => s.replace(/^["“”«'‘]+|["“”»'’]+$/g, '').trim();

/** { ask, word, code, sure } for a search about a word, or null. `ask` is synonyms, opposite, or say for a translation into the language `code`. A Greek or foreign word that is asked for in English gets { ask: 'means' }, and a Greek one that is asked for in another language { ask: 'over' }: it goes over English. Not sure is “X in Greek”, which can also be about something else. */
export function lexicon(query) {
  const q = String(query).normalize('NFC').trim().replace(/\s+/g, ' ').replace(/[?;!.\s]+$/u, ''), f = fold(q); if (q.length > 90 || f.length !== q.length) return null;
  for (const re of EVERY) { const m = re.exec(f); if (!m) continue; const word = quoted(q.slice(...m.indices[1])); if (word.split(' ').length > 4 || /\d/.test(word) || !/\p{L}/u.test(word) || /^(?:a|an|the|it|this|that|word|words|movies?|films?|books?|songs?|lyrics|bible|news|subtitles|wikipedia|people|best|what|which|who|αυτο|λεξη|λεξεισ|ταινιεσ|βιβλια|τραγουδια)(?: |$)/.test(fold(word))) return null; return { ask: 'every', word, code: '', sure: /^(?:please |και )?(?:how|translate|ways|saying|πωσ|μεταφρασ)/.test(f) || word.includes(' ') }; }
  for (const [kind, re] of RULES) {
    const m = re.exec(f); if (!m) continue; const say = kind === 'say' || kind === 'yas', at = m.indices[kind === 'yas' ? 2 : 1], word = quoted(q.slice(...at)), code = say ? codeOf(m[kind === 'yas' ? 1 : 2]) : ''; if (!/\p{L}/u.test(word) || word.split(' ').length > (say ? 5 : 3) || /^(?:it|this|that|these|a|an|the|my|its|his|her|no|exact|word|words|the word|list|αυτο|λεξη)$/i.test(fold(word)) || (say && !code)) return null;
    const plain = say && re.source.startsWith(`^${X} in `), greek = /\p{Script=Greek}/u.test(word); if (plain && (/\d/.test(word) || word.split(' ').length > 3 || /^(?:how|what|who|where|when|why|is|are|was|do|does|can|best|top|learn|speak|write|read|songs?|movies?|films?|books?|news|lyrics|subtitles|numbers|alphabet|made|born|live|living|things|places|life|used|believe|interested)\b/i.test(word))) return null;
    if (say && code === 'en') return { ask: 'means', word, code, sure: !plain }; if (say && greek) return code === 'el' ? null : { ask: 'over', word, code, sure: /^τι /.test(f) || !re.source.startsWith('^(?:τι ειναι ') }; return { ask: kind === 'yas' ? 'say' : kind, word, code, sure: !plain };
  }
  return null;
}

const up = s => s[0].toUpperCase() + s.slice(1);
/** How a page can be spelled: Wiktionary tells capitals from small letters, and has “happy New Year”, “merry Christmas”, “I love you” and “Greece”. */
export const spellings = word => { const l = word.toLowerCase(), w = l.split(' ').filter(Boolean).map(x => (x === 'i' ? 'I' : x)); return [...new Set([word, l, w.join(' '), ...(w.length < 5 ? [[w[0], ...w.slice(1).map(up)].join(' '), w.map(up).join(' '), up(w.join(' '))] : [])])]; };
/** The pages of Wiktionary to read, in one question: the word, its translations when they have a page of their own, and its thesaurus. */
export const pagesFor = (word, ask) => { const l = ask === 'say' || ask === 'every' ? spellings(word) : [...new Set([word, word.toLowerCase()])]; return l.flatMap(w => [w, ask === 'say' || ask === 'every' ? `${w}/translations` : `Thesaurus:${w}`]); };

const plain = s => s.replace(/<!--[\s\S]*?-->/g, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/'{2,}/g, '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const bare = s => { let t = s, u; do { u = t; t = t.replace(/\{\{[^{}]*\}\}/g, ''); } while (t !== u); return plain(t).replace(/^[\s:;,–-]+|[\s:;,–-]+$/g, ''); };
/** The part of a page about one language: from “==English==” to the next heading of that size. */
export function part(text, lang) { const m = new RegExp(`^==\\s*${lang}\\s*==\\s*$`, 'm').exec(text || ''); if (!m) return ''; const rest = text.slice(m.index + m[0].length), end = /^==[^=].*==\s*$/m.exec(rest); return end ? rest.slice(0, end.index) : rest; }
/** What a page has in the language `code`, by meaning: [{ gloss, words: [{ w, tr }] }]. A translation that Wiktionary itself marks as unchecked is left out. With `all` the meanings without one stay, so that two languages can be laid side by side. */
export function translations(text, code, all = false) {
  const out = []; let now = null; for (const line of String(text || '').split('\n')) {
    const top = /\{\{(?:trans-top(?:-also|-see)?|checktrans-top)(?:\|(.*?))?\}\}(?:\{\{multitrans\|data=)?\s*$/.exec(line.trim()); if (top) { now = /checktrans/.test(line) ? null : { gloss: bare(top[1] || '').split('|').filter(x => !/^(?:id|column-width|\d)=/.test(x)).at(/trans-top-see/.test(line) ? 0 : -1)?.trim() || '', words: [] }; if (now) out.push(now); continue; } if (/\{\{trans-bottom/.test(line)) { now = null; continue; } if (!now || !/^\*/.test(line)) continue;
    for (const m of line.matchAll(/\{\{(?:t|t\+|tt|tt\+)\|([a-z-]+)\|((?:[^{}]|\{\{[^{}]*\}\})*)\}\}/g)) { if (m[1] !== code) continue; const l = m[2].split('|'), w = plain(l.find(x => !/^[\w-]+=/.test(x)) || ''), tr = plain((l.find(x => /^tr=/.test(x)) || '').slice(3)); if (w && !now.words.some(x => x.w === w)) now.words.push({ w, tr: tr === '-' ? '' : tr }); }
  } return all ? out : out.filter(x => x.words.length);
}
/** A Greek word in another language. The pages of Wiktionary have the translations of English words only, by meaning, and the Greek word stands among them: so it is the English words that the Greek page names, and in their tables the lines that have this Greek word. */
export const forms = word => { const l = [word, word.toLowerCase(), word[0].toUpperCase() + word.slice(1)]; return [...new Set([...l, ...(/[οόαάηήιίεέ]$/.test(word) ? [l[1] + 'ς'] : [])])]; };
/** { word, english } from the pages by their names, or { more } with the word that a page says it is a form of. */
export function overEnglish(names, pages) {
  let more = ''; for (const word of names) {
    const own = part(pages.get(word), 'Greek'), english = []; if (!own) continue; for (const line of own.split('\n')) { if (!/^#+ /.test(line)) continue; const form = /\{\{(?:[a-z -]+ of)\|el\|([^|{}]+)/.exec(line); if (form) { more ||= plain(form[1]); continue; } for (const m of line.replace(/\{\{(?:gloss|gl|qf|q|qualifier|lb|taxfmt|ngd|n-g|non-gloss)\|(?:[^{}]|\{\{[^{}]*\}\})*\}\}/g, '').matchAll(/\[\[([^\]|#:]+)[^\]]*\]\]|\{\{(?:l|link|m)\|en\|([^|{}]+)/g)) { const w = (m[1] || m[2]).trim(); if (!/^(?:to|of|the|an?|or|and|in|on|for|with|be|one|something|someone)$/i.test(w) && !english.includes(w)) english.push(w); } }
    if (english.length) return { word, english: english.slice(0, 8) };
  } return more ? { more } : null;
}
export const englishPages = l => l.flatMap(w => [w, `${w}/translations`]);
/** { word, meanings } with the lines of the tables that have the Greek word, each with the English word in front, or null. */
export function acrossEnglish({ word, english }, pages, code) {
  const same = fold(word), meanings = []; for (const w of english) for (const name of [w, `${w}/translations`]) { const text = pages.get(name), greek = translations(text, 'el', true), to = translations(text, code, true); greek.forEach((g, i) => { if (to[i]?.words.length && g.words.some(x => fold(x.w) === same) && !meanings.some(m => m.words.map(x => x.w).join() === to[i].words.map(x => x.w).join())) meanings.push({ gloss: g.gloss && fold(g.gloss) !== fold(w) ? `${w}: ${g.gloss}` : w, words: to[i].words }); }); }
  return meanings.length ? { word, meanings } : null;
}
/** A word in every language of the list: { word, gloss, rows: [[code, words]] }, or null. Of the meanings on the pages the one that most languages have counts, so that all lines say the same thing. `greek` is the Greek word when the question had one: then only its meanings count. */
export function everywhere(word, english, pages, greek = '') {
  const same = greek && fold(greek); let best = null;
  for (const w of english) for (const name of [w, `${w}/translations`]) {
    const text = pages.get(name); if (!text) continue; const own = translations(text, 'el', true), by = Object.keys(LANGS).filter(c => c !== 'en' && (!greek || c !== 'el')).map(code => [code, translations(text, code, true)]);
    own.forEach((g, i) => { if (same && !g.words.some(x => fold(x.w) === same)) return; const rows = by.map(([code, l]) => [code, (l[i]?.words || []).slice(0, 2)]).filter(x => x[1].length); if (rows.length > (best?.rows.length || 1)) best = { word, english: w, gloss: g.gloss, rows: greek ? [['en', [{ w, tr: '' }]], ...rows] : rows }; });
  }
  return best;
}
/** The words that a page and its thesaurus name as synonyms, or as opposites: those next to a meaning first, then those under a heading. */
export function related(text, more, ask, lang = 'English') {
  const code = lang === 'Greek' ? 'el' : 'en', own = part(text, lang), out = [], add = s => { const w = plain(s.replace(/<[^>]*>/g, '')).replace(/^Thesaurus:.*/i, ''); if (w && w.length < 40 && !/[{}|=]/.test(w) && !out.includes(w)) out.push(w); }, [names, head] = ask === 'opposite' ? ['ant|antonyms', 'Antonyms'] : ['syn|synonyms', 'Synonyms'];
  for (const m of own.matchAll(new RegExp(`\\{\\{(?:${names})\\|${code}\\|((?:[^{}]|\\{\\{[^{}]*\\}\\})*)\\}\\}`, 'g'))) for (const x of m[1].split('|')) if (!/^[\w-]+=/.test(x) && x !== ';') x.split(/,(?=\S)/).forEach(add);
  const under = (t, re) => { for (const h of t.matchAll(new RegExp(`^(=+)\\s*${head}\\s*\\1\\s*$`, 'gm'))) { const rest = t.slice(h.index + h[0].length), end = /^=+[^=].*=+\s*$/m.exec(rest); for (const m of (end ? rest.slice(0, end.index) : rest).matchAll(re)) add(m[1]); } };
  under(own, new RegExp(`\\{\\{(?:l|link|m|mention)\\|${code}\\|([^|{}]+)`, 'g')); under(part(more, lang) || String(more || ''), new RegExp(`\\{\\{ws\\|(?:${code}\\|)?([^|{}]+)`, 'g')); return out;
}
/** The answer from the pages by their names, or null: { word, meanings } for a translation, { word, list } for the others. */
export function found(q, pages) {
  const greek = /\p{Script=Greek}/u.test(q.word), lang = greek ? 'Greek' : 'English'; for (const word of q.ask === 'say' ? spellings(q.word) : [...new Set([q.word, q.word.toLowerCase()])]) {
    if (q.ask === 'say') { const meanings = [...translations(pages.get(word), q.code), ...translations(pages.get(`${word}/translations`), q.code)]; if (meanings.length) return { word, meanings }; continue; }
    const same = words(word).join(' '), list = related(pages.get(word), pages.get(`Thesaurus:${word}`), q.ask, lang).filter(w => words(w).join(' ') !== same); if (list.length) return { word, list };
  } return null;
}
