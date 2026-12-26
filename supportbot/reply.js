// The words of a document that answer a question, for the first look: a figure (facts.js), a cell of a table, a code or a number, and where a question asks for none of these the sentence that speaks of it. Always word for word. No DOM and no network.
import { IT, daysOf, direct, fold, heading, said, told, wanted } from './facts.js';
import { WORD, asks, words } from './find.js';

/** Words of a question that only ask, and say nothing about the subject. */
const ASKING = new Set('not no δεν mean means need needs have has must allowed permitted allow required possible many much happen happens long count counts apply applies matter something anything option options accept δέχεστε πρέπει μπορώ επιτρέπεται χρειάζομαι χρειάζεται συμβαίνει γίνεται ισχύει'.split(' ').flatMap(w => words(w)));
/** In how many sentences a word stands. A letter is one section, so its sections say nothing about which word is rare. */
const seen = new WeakMap(), rarity = finder => { let x = seen.get(finder); if (!x) { x = { n: 0, df: new Map() }; for (const s of finder.sections) for (const has of [heading(s.heading), ...told(s).flat().map(y => y.has)]) { x.n++; for (const w of has) x.df.set(w, (x.df.get(w) || 0) + 1); } seen.set(finder, x); } return x; };
/** What a question speaks of in this document: how much of it a set of words has, 0 to 1 for each word, and what each word weighs. */
function subject(question, finder) {
  const at = rarity(finder), idf = t => Math.log(1 + (at.n - (at.df.get(t) || 0) + 0.5) / ((at.df.get(t) || 0) + 0.5)), own = asks(said(question, finder)), some = own.filter(w => !ASKING.has(w)), l = some.length ? some : own, known = l.map(t => new Map([...finder.same(t).map(o => [o, 0.75]), [t, 1]])), rare = known.map(m => Math.max(0, ...[...m.keys()].filter(o => at.df.has(o)).map(idf))), most = Math.max(0, ...rare);
  // What comes after "if" is what the question is about.
  const cause = new Set(asks(/(?<!\p{L})(?:if|when|αν|εάν|όταν)(?!\p{L})(.*)$/iu.exec(question)?.[1] || ''));
  // A word that the document does not have tells less when one after it stands there only once or twice, as the uniform in "do I have to buy a uniform": that is what it is about.
  const seldom = j => /^(?:can|may|do|does|should|must|μπορω|πρεπει|χρειαζεται|να) /.test(fold(question)) && known.some((m, i) => i > j && rare[i] && !finder.light.has(l[i]) && [...m.keys()].some(o => at.df.has(o)) && [...m.keys()].every(o => (at.df.get(o) || 0) < 3));
  const weights = l.map((t, i) => (finder.light.has(t) ? (rare[i] ? 0.6 : 0) : cause.has(t) ? 1.25 : 1) * (rare[i] || most * (seldom(i) ? 0.7 : 1))), all = weights.reduce((a, b) => a + b, 0);
  return { l, all, light: l.map(t => finder.light.has(t)), share: has => known.map(m => { let best = 0; for (const [o, v] of m) if (v > best && has.has(o)) best = v; return best; }), sum: got => (all ? got.reduce((n, g, i) => n + g * weights[i], 0) / all : 0) };
}
const more = (a, b) => a.map((x, i) => Math.max(x, b[i])), of = text => new Set(words(text));

/** The rows of a table have their cells with this between them (docs.js). */
const BETWEEN = ' · ', cells = b => (b?.kind === 'li' ? b.text.split(BETWEEN).length : 0);
/** Whether a block is the first row of a table, which only names its columns. */
const names = (blocks, i) => cells(blocks[i]) > 1 && cells(blocks[i - 1]) !== cells(blocks[i]) && cells(blocks[i + 1]) === cells(blocks[i]) && !/\d/.test(blocks[i].text);
/** The cell where the column and the row of the question meet: "How many classes with Plus?" under "Classes included", beside "Plus". */
function cell(about, finder) {
  let best = null; for (const section of finder.sections) {
    let head = null, before = 0; for (const b of section.blocks) {
      const row = b.kind === 'li' ? b.text.split(BETWEEN) : []; if (row.length < 2) { head = null; before = 0; continue; } if (row.length !== before) { head = row.some(c => /\d/.test(c)) ? null : row; before = row.length; continue; } if (!head) continue;
      const side = about.share(of(row[0])), all = [...of(row[0])]; if (!side.some((x, i) => x > 0 && !about.light[i]) && !(all.length && all.every(w => about.l.includes(w)))) continue;
      for (let i = 1; i < row.length; i++) { const top = about.share(of(head[i])), part = about.sum(more(side, top)); if (!top.some((x, j) => x > 0 && !side[j]) || part < 0.75 || (best && part <= best.part)) continue; best = { part, value: row[i], text: b.text, section }; }
    }
  }
  return best && [{ value: best.value, kind: 'cell', text: best.text, section: best.section, missing: [] }];
}

/** A password, a code or the number of a policy: [what a question calls it, how the text writes it]. */
const CODES = [
  [/\b(?:password|passcode|passphrase)\b|συνθηματικο|(?:wi-?fi|ιντερνετ|δικτυου?).*κωδικ|κωδικ.*(?:wi-?fi|ιντερνετ|δικτυου?)/, /\b(?:password|passcode|passphrase|key)\b|συνθηματικο|κωδικ(?:οσ|ο)/g, false],
  [/\b(?:code|pin)\b|(?<!\p{L})κωδικ(?:οσ|ο)(?!\p{L})/u, /\b(?:code|pin)\b|κωδικ(?:οσ|ο)(?!\p{L})/gu, true],
  [/\b(?:policy|contract|account|order|customer|member(?:ship)?|booking|reservation|reference|invoice|tracking|case|flight|serial|model|registration|tax|vat) (?:number|no|code)\b|\biban\b|αριθμο\S* (?:συμβολαιου|συμβασησ|λογαριασμου|παραγγελιασ|πελατη|κρατησησ|τιμολογιου|αποστολησ|πτησησ|μητρωου|κυκλοφοριασ)|(?<!\p{L})αφμ(?!\p{L})/u, null, true],
];
/** What may stand between the name of a code and the code: "is", ":", "number", "no.", or what it is for, as in "the code of the key box is 4471". */
const LINK = /^(?:\s(?:of|for|to|on|at|για|τησ|του|των|στ\p{L}+)\s[^.:;!?\d]{1,60}?(?=:|\s(?:is|are|ειναι)\s))?(?:\s*(?:\([^)]*\)|(?:number|no\.?|nr\.?|is|are|ειναι|=)(?![\p{L}])))*\s*[:=]?\s*["“«']?/u, TOKEN = /^[\p{L}\d][\p{L}\d]*(?:[-_./#@!*+][\p{L}\d]+)*[!*#]?/u;
function code(question, about, finder) {
  const q = fold(question), [ask, label, digits] = CODES.find(([r]) => r.test(q)) || []; if (!ask) return null; const name = label || new RegExp(ask.exec(q)[0].replace(/ (?:number|no|code)$/, '(?: (?:number|no\\.?|code))?').replace(/^αριθμο\S*/, 'αριθμο\\S*'), 'g'), found = [];
  for (const section of finder.sections) { const title = about.share(of(section.heading)).map(x => x * 0.5); for (const block of told(section)) { let was = title; for (const { text, has } of block) { const here = about.share(has); for (const m of fold(text).matchAll(name)) {
    const from = m.index + m[0].length, at = from + LINK.exec(fold(text.slice(from)))[0].length, value = (/iban/.test(m[0]) ? /^[A-Z]{2}\d{2}(?: ?[\dA-Z]{1,4}){3,8}/ : TOKEN).exec(text.slice(at))?.[0]; if (!value || at === from || (digits ? !/\d/.test(value) : value.length < 4 || (!/[\d\p{Lu}_-]/u.test(value) && !/(?:is|ειναι|:)\s*["“«']?$/.test(fold(text.slice(from, at)))))) continue;
    found.push({ score: about.sum(more(here, more(title, was.map(x => x * 0.5)))), value, text, section });
  } was = here; } } }
  if (!found.length) return null; const top = Math.max(...found.map(x => x.score)); return found.filter((x, i) => x.score > 0.85 * top && found.findIndex(y => y.value === x.value) === i).slice(0, 3).map(({ value, text, section }) => ({ value, kind: 'code', text, section, missing: [] }));
}

const NO = /(?<!\p{L})(?:no|not|never|cannot|\p{L}+n['’]t|δεν|μην?|χωρισ)(?!\p{L})/u, THERE = /^ (?:(?:is|are) there|do you have|have you got|does (?:it|the \S+) have|(?:υπαρχ\S+|εχει|εχετε|διαθετ\S+)) /, HAS = /\b(?:there (?:is|are)|(?:we|it|you) (?:have|has|offer)|available|included|comes with)\b|(?<!\p{L})(?:υπαρχ\p{L}+|εχ(?:ει|ουμε|ετε)|διαθετ\p{L}+|περιλαμβαν\p{L}+)/u, WHEN = /\b(?:after|before|when|whenever|once|every|as soon as|until|during|from|always)\b|(?<!\p{L})(?:μετα|πριν|οταν|καθε|μολισ|αφου|μεχρι|επομεν\p{L}+|πασχα|χριστουγεννα|(?:ιανουαρ|φεβρουαρ|μαρτ|απριλ|μα[ιϊ]|ιουν|ιουλ|αυγουστ|σεπτεμβρ|οκτωβρ|νοεμβρ|δεκεμβρ)ιο|παντα|συνεχεια)(?!\p{L})/u, ADDRESS = /\b\d{1,4}[a-z]? (?:\p{Lu}[\p{L}.]* ){1,3}(?:Street|St|Road|Rd|Lane|Avenue|Ave|Square|Way|Drive)\b|(?<!\p{L})(?:οδός|οδού|λεωφόρ\p{L}+) \p{Lu}|(?:in|at) (?:\p{Lu}[\p{L}.]* ){1,3}(?:Street|Road|Lane|Avenue|Square)\b/u;
const NEED = / (?:what|which) .*(?:need|bring|pack|required?) | τι .*(?:χρειαζ\S+|φερ\S+|παρω|παρουμε|εχω μαζι) /, NEEDS = /\b(?:bring|need|needs|required|carry|take)\b|(?<!\p{L})(?:φερ\p{L}+|χρειαζ\p{L}+|απαιτ\p{L}+|(?:εχετε|παρτε) μαζι)/u, HOW = / how (?:do|can|does) | πωσ /, DO = /^(?:to [^,]+, |yes\. |if [^,]+, |για να [^,]+, )?(?:please )?(?:open|press|choose|click|go|turn|select|type|send|call|use|put|remove|hold|empty|clean|write|ask|tell|settings|sign|bring|return|take|pull|push|switch|enter|download|ανοιξτε|πατηστε|επιλεξτε|στειλτε|καλεστε|βαλτε|βγαλτε|γυριστε|γραψτε|κλεινετε|παρτε|αφηστε|κρατηστε|αναβ\p{L}+)(?!\p{L})/u, ELSE = /^(?:otherwise|if not|or else|διαφορετικα|αλλιωσ|ειδαλλωσ)(?!\p{L})/u;
const WHERE = /(?:^| )(?:where|που) /, PLACE = /\b(?:at|in|on|next to|near|behind|opposite|under|inside|room|street|floor|corner|gate)\b|(?<!\p{L})(?:σε|στ(?:ο|η|ην|ον|ουσ|ισ|α)|διπλα|κοντα|απεναντι|πισω|οδοσ|οδου|οροφ\S+|αιθουσα)(?!\p{L})/u, IF = /(?:^| )(?:if|αν|εαν) /, CASE = /(?<!\p{L})(?:if|αν|εαν|in case|σε περιπτωση|otherwise|διαφορετικα|αλλιωσ|late|penalty|καθυστερ\S+)(?!\p{L})/u;
/** "Empty it after every load" tells when, and "21 days before the event" does not tell when the event is. */
const tells = (text, about, finder) => [...text.matchAll(new RegExp(WHEN.source, 'gu'))].some(m => { const next = words(/^ (?:(?:the|a|an|your|my|την?|το|τον|τα|τισ) )?(\p{L}+)/u.exec(text.slice(m.index + m[0].length))?.[1] || '')[0]; return !about.l.some(w => w === next || finder.same(w).includes(next)); });
/** The sentences that speak of the question, the best first: [{ score, part, nth, text, section }]. */
function speaking(question, about, finder, hits) {
  const q = ` ${fold(question).replace(/[^\p{L}\p{N}'’]+/gu, ' ').trim()} `, found = [], first = new Map(hits.map((x, i) => [x.section, i])), faint = about.light.every(Boolean), where = WHERE.test(q), cause = IF.test(q), no = NO.test(q), there = THERE.test(q), need = NEED.test(q), how = HOW.test(q), days = daysOf(q); const way = /\b(?:turn|switch)\w* .*\b(on|off)\b/.exec(q)?.[1], other = t => Boolean(way) && !new RegExp(`\\b${way}\\b`).test(t) && /\b(?:turn|switch)\w*\b.*\b(?:on|off)\b/.test(t); let nth = 0;
  if (!about.all) { if (where) for (const section of finder.sections) for (const { text } of told(section).flat()) if (ADDRESS.test(text)) found.push({ score: 1, part: 1, nth: nth++, text, section }); return found; }
  for (const section of finder.sections) {
    const full = about.share(heading(section.heading)), title = full.map(x => x * 0.5), whole = about.sum(full) >= 0.85, rows = section.blocks.filter(b => b.kind !== 'code'); let top = true;
    for (const [i, block] of told(section).entries()) {
      if (names(rows, i)) continue; let was = about.l.map(() => 0); for (const [n, { text, has }] of block.entries()) {
        const here = about.share(has), t = fold(text), does = how && DO.test(t), day = days.size > 0 && [...days].every(d => daysOf(t).has(d)), it = IT.test(text), takes = need && NEEDS.test(t), part = Math.max(about.sum(more(here, more(title, was.map(x => x * (takes ? 0.8 : it ? 0.7 : 0.45))))), whole && (top || does) ? 0.8 : 0), long = (text.match(WORD) || []).length > 2; const had = was; was = it ? more(here, was.map(x => x * 0.8)) : here; nth++; if (!long || other(t)) continue; const opens = whole && (top || does); top = false;
        if (part < (cause && CASE.test(t) ? 0.45 : day || (takes && had.some((x, i) => x > 0.7 && !about.light[i])) ? 0.3 : (where && PLACE.test(t)) || (there && HAS.test(t)) || does ? 0.48 : 0.55) || !(opens || ((it || does || takes) && had.some((x, i) => x > 0.7 && !about.light[i])) || here.some((x, i) => (about.light[i] ? x > 0.7 && (faint || takes || title.some((y, j) => y > 0 && !about.light[j])) : x > 0)))) continue;
        found.push({ nth, part, day, score: part * (where && PLACE.test(t) ? 1.2 : 1) * (cause && CASE.test(t) ? 1.3 : 1) * (no && NO.test(t) ? 1.2 : 1) * (there && HAS.test(t) ? 1.2 : 1) * (takes ? 1.5 : 1) * (does ? 1.3 : 1) * (day ? 1.5 : 1) * (first.has(section) ? 1.1 - 0.02 * first.get(section) : 1), text: ELSE.test(fold(block[n + 1]?.text || '')) ? `${text} ${block[n + 1].text}` : text, section });
      }
    }
  }
  return found.sort((a, b) => b.score - a.score || a.nth - b.nth);
}

/**
 * What answers a question at the first look: [{ value, kind, text, section, missing }], the best first, as direct() of facts.js gives it. `value` is empty when the sentence itself is the answer.
 * A question for a figure that the document does not give gets nothing: a sentence with other figures would only look like an answer. So does one about something that the document never names.
 */
export function reply(question, finder, hits = [], asked = question) {
  const about = subject(asked, finder), found = code(question, about, finder) || cell(about, finder) || direct(question, finder, hits, asked); if (found.length && found[0].kind !== 'rule') return found;
  const q = fold(question), kinds = /(?<!\p{L})(?:not|n['’]t|no|δεν)(?!\p{L})/u.test(q) && /^(?:phone|mail|web)$/.test(wanted(question)[0]) && !/[?;]/.test(question) ? [] : wanted(question), closed = kinds[0] === 'clock' && /(?:mon|tues|wednes|thurs|fri|satur|sun)day|weekend|holiday|δευτερα|τριτη|τεταρτη|πεμπτη|παρασκευη|σαββατ|κυριακη|αργι/.test(q), rules = /^(?:phone|mail|web)$/.test(kinds[0]) && /^\s*(?:can|may|could|must|should|is|are|do)\b|^\s*(?:μπορω|επιτρεπεται|πρεπει)/.test(q), time = /^(?:date|often|span)$/.test(kinds[0]), given = time || kinds[0] === 'count' || (kinds[0] === 'money' && IF.test(` ${q}`));
  const l = !kinds.length || closed || rules || given ? speaking(question, about, finder, hits).filter(x => !given || (time ? tells(fold(x.text), about, finder) : CASE.test(fold(x.text)))) : [], c = finder.covers(said(asked, finder), hits), lost = !c.sure && c.missing.some(w => !finder.light.has(w) && !ASKING.has(w)), verb = lost && c.missing.includes(about.l.find((_, i) => !about.light[i]));
  const part = found.length ? about.sum(more(about.share(new Set(words(found[0].text))), about.share(heading(found[0].section.heading)).map(x => x * 0.5))) : 0, twin = found.length ? l.find(x => x.text === found[0].text)?.part || 0 : 0; if (found.length && !(l.length && l[0].part > 1.3 * Math.max(part, twin))) return verb && part <= 0.5 ? [] : found;
  return l.filter((x, i) => (!lost || x.day || x.part >= (WHERE.test(` ${q} `) ? 0.48 : 0.5)) && x.score > 0.93 * l[0].score && l.findIndex(y => y.text === x.text) === i).slice(0, 2).map(({ text, section }) => ({ value: '', kind: 'text', text, section, missing: lost ? c.missing.filter(w => !finder.light.has(w) && !ASKING.has(w)) : [] }));
}
