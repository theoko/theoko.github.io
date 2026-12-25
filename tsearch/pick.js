// Things decided by lot: "pick a random name from Anna, Nikos, Maria", "split 12 people into 3 teams", "secret santa", "κλήρωση ονομάτων". Reading the question and the draw itself. No DOM and no network here.
import { fold } from './figures.js';
import { draw } from './handy.js';

/** At most so many names on a list. */
export const MOST = 200;
const LIST = '(?<list>.+)', N = '(?<n>\\d{1,3}|two|three|four|five|six|δυο|τρεισ|τρια|τεσσερισ|τεσσερα|πεντε|εξι)', WORDS = { two: 2, three: 3, four: 4, five: 5, six: 6, 'δυο': 2, 'τρεισ': 3, 'τρια': 3, 'τεσσερισ': 4, 'τεσσερα': 4, 'πεντε': 5, 'εξι': 6 };
const PICK = '(?:pick|choose|draw|select)(?: me)?', WHO = '(?:names?|winners?|persons?|people|one|items?|things?|options?|students?|players?)', FROM = '(?: (?:from(?: the list)?|of|among|between|out of))?', TEAM = '(?:teams?|groups?)', TEAM_EL = '(?:ομαδεσ|ομαδα|ομαδων)';
const TAKE = '(?:διαλεξε|επιλεξε|κληρωσε|τραβα)(?: μου)?', WHO_EL = '(?:ενα(?:ν)?|μια|καποιον|ονομα(?:τα)?|νικητ(?:η|εσ)|τυχερο(?:υσ)?|ατομ(?:ο|α))', FROM_EL = '(?: (?:απο(?: τουσ| τισ| τα| τη λιστα)?|αναμεσα σε|μεταξυ))?', SANTA = '(?:secret santa|kris kringle)', SANTA_EL = '(?:μυστικ(?:οσ|ου|ο) (?:αη|αγι(?:οσ|ου|ο)) ?βασιλ(?:ησ|η|ειοσ))', TOOL = '(?: (?:generator|picker|maker|creator|selector|chooser|tool|online|app|draw|drawer|name generator|names|organi[sz]er))*';
/** [what is asked, the words, what must stand between the names]. With `list` the names stand in the question, without it the card asks for them. "and" is enough after "pick one of"; "who pays for food and drinks" is another question, so there it takes a comma. */
const FORMS = [
  ['santa', `${SANTA}${TOOL}(?: (?:for|with|between|among|from))? ${LIST}`, ','], ['santa', `${SANTA_EL}(?: (?:κληρωση|για|με|μεταξυ|αναμεσα σε))* ${LIST}`, ','], ['santa', `(?:κληρωση (?:για )?(?:τον )?)?(?:${SANTA_EL}|secret santa)(?: κληρωση)?`], ['santa', `(?:a )?${SANTA}${TOOL}`],
  ['teams', `(?:split|divide|put|sort) ${LIST} (?:in(?:to)?|to) ${N}(?: random| equal| even)? ${TEAM}(?: randomly)?`], ['teams', `(?:make|create|form|draw|pick)(?: me)? ${N}(?: random| equal| even)? ${TEAM}(?: (?:from|of|with|out of))? ${LIST}`], ['size', `(?:make |create |form )?(?:random )?${TEAM} of ${N} (?:from|with|out of) ${LIST}`], ['teams', `${N} random ${TEAM}(?: (?:from|of|with))? ${LIST}`], ['teams', `(?:make |create )?random ${TEAM}(?: (?:from|of|with))? ${LIST}`, ','],
  ['teams', `(?:χωρισε|μοιρασε|χωρισμοσ)(?: τουσ| τισ| τα| των)? ${LIST} σε ${N} ${TEAM_EL}(?: τυχαια)?`], ['teams', `(?:φτιαξε |κανε )?${N} (?:τυχαιεσ )?${TEAM_EL} (?:απο|με)(?: τουσ| τισ| τα)? ${LIST}`], ['size', `(?:φτιαξε |κανε )?${TEAM_EL} των ${N} (?:απο|με)(?: τουσ| τισ| τα)? ${LIST}`], ['teams', `(?:φτιαξε |κανε )?τυχαιεσ ${TEAM_EL}(?: (?:απο|με))? ${LIST}`, ','],
  ['teams', `(?:random )?(?:team|group)s?(?: (?:generator|maker|picker|creator|randomi[sz]er|splitter))+(?: online)?|(?:make |create )?random (?:teams|groups)`], ['teams', `(?:τυχαιεσ ομαδεσ|χωρισμοσ σε ομαδεσ|(?:κληρωση|γεννητρια) ομαδων)`],
  ['order', `(?:shuffle|randomi[sz]e)(?: (?:the |this )?(?:list|names|order))?(?: of)? ${LIST}`, ','], ['order', `(?:random order|who (?:goes|plays|starts) first)(?: (?:of|for|from))? ${LIST}`, ','], ['order', `(?:ανακατεψε|τυχαια σειρα|ποιοσ (?:παιζει|ξεκιναει|ξεκινα|παει) πρωτοσ)(?: (?:τη λιστα|για|απο|με))? ${LIST}`, ','], ['order', '(?:list|name)s? (?:randomi[sz]er|shuffler)|shuffle (?:a )?(?:list|names)|random order generator|(?:τυχαια σειρα|ανακατεμα λιστασ)'],
  ['one', `${PICK} (?:${N} )?(?:a |an |the |some )?(?:random )?(?:${WHO} )(?:(?:at random|randomly|for me) ?)?${FROM.replace('(?: ', '(?:').replace(')?', ' )?')}${LIST}`], ['one', `(?:randomly ${PICK}|${PICK} (?:randomly|at random|for me))(?: (?<n2>\\d{1,3}))?(?: ${WHO})?${FROM} ${LIST}`], ['one', `(?:a )?random ${WHO}(?: (?:picker|generator|selector|chooser))*${FROM} ${LIST}`, ','], ['one', `(?:who pays|who is it|spin the wheel|wheel of names|draw (?:lots|straws))(?: (?:for|from|with|between|among))? ${LIST}`, ','],
  ['one', `${TAKE} (?:τυχαια )?(?:${N} )?(?:${WHO_EL} )+(?:τυχαια )?${FROM_EL.replace('(?: ', '(?:').replace(/\)\?$/, ' )?')}${LIST}`], ['one', `(?:κληρωση|τυχαι(?:ο|α|οσ) (?:ονομα(?:τα)?|νικητησ|επιλογη))(?: ονοματων)?(?: (?:απο|μεταξυ|αναμεσα σε|με|για))? ${LIST}`, ','], ['one', `(?:ποιοσ πληρωνει|ποιοσ κερναει)(?: (?:απο|αναμεσα σε))? ${LIST}`, ','],
  ['one', `(?:${PICK} )?(?:a )?random (?:winner|student|person)(?: (?:picker|generator|selector|chooser|draw))*(?: online)?|(?:random )?(?:name|winner|raffle|giveaway)(?: (?:picker|selector|chooser|draw))+(?: online)?|${PICK} a (?:random )?(?:name|winner)|wheel of names|spin the wheel|draw (?:lots|straws)`], ['one', '(?:κληρωση(?: ονοματων| online)?|τυχαιο ονομα|τυχαιοσ νικητησ|κληρωση (?:για )?(?:διαγωνισμο|δωρο)|κανε (?:μου )?(?:μια )?κληρωση)'],
].map(([ask, re, comma]) => [ask, new RegExp(`^(?:${re})$`, 'du'), comma]);

const JOIN = /\s+(?:and|or|vs\.?|και|ή|&|\+)\s+/iu;
/** The names of a list as they were typed: between commas, semicolons or line breaks, and the last two between "and" or "or". */
export function names(text) {
  const tidy = l => l.map(x => x.replace(/^[\s\-*•·:"“”«»()]+|[\s:"“”«»().?!]+$/gu, '').replace(/^(?:and|or|και|ή)\s+(?=\S)/iu, '').replace(/\s+/g, ' ')).filter(Boolean);
  if (!/[,;\n|]/.test(text)) return tidy(text.split(JOIN)).slice(0, MOST); const l = tidy(text.split(/[,;\n|]+/)), last = /\n/.test(text) ? null : l.pop()?.split(JOIN); return tidy([...l, ...(last ?? [])]).slice(0, MOST);
}
/** The same name twice gets a number, so that everybody on the list is somebody. */
export const apart = l => { const seen = new Map(); return l.map(x => { const k = fold(x), n = (seen.get(k) || 0) + 1; seen.set(k, n); return n > 1 ? `${x} ${n}` : x; }); };

/** The question behind a search: { ask: 'one' | 'order' | 'teams' | 'santa', names, n, size }, or null. Without names the list is empty and the card has a field for them. */
export function pick(query) {
  const raw = String(query).normalize('NFC').replace(/[\s?;!.\u037e]+$/u, '').trim(); if (raw.length < 4 || raw.length > 4000) return null;
  // One letter for one letter, so that a place in the folded text is the same place in what was typed.
  let f = '', at = []; for (let i = 0; i < raw.length; i++) { const c = /\s/.test(raw[i]) ? ' ' : fold(raw[i]) || raw[i]; if (c === ' ' && f.endsWith(' ')) continue; for (const x of c) { f += x; at.push(i); } } at.push(raw.length);
  // A colon after the request, as in "pick one: a, b", stands for a space.
  const colon = f.replace(/ ?: ?/, x => ' '.repeat(x.length)), s = colon.replace(/ {2,}/g, ' '), map = []; for (let i = 0; i < colon.length; i++) if (!(colon[i] === ' ' && colon[i - 1] === ' ')) map.push(at[i]); map.push(raw.length);
  for (const [ask, re, comma] of FORMS) {
    const m = re.exec(s); if (!m) continue; const g = m.groups || {}, span = m.indices.groups?.list, typed = span ? raw.slice(map[span[0]], map[span[1]]).trim() : '', many = +(WORDS[g.n ?? g.n2] ?? g.n ?? g.n2 ?? 0);
    if (!typed) return { ask, names: [], n: ask === 'teams' ? many || 2 : 1 };
    const crowd = /^(\d{1,3}) (?:people|persons|players|students|kids|children|friends|ατομα|παιδια|παικτεσ|μαθητεσ|φιλουσ)$/.exec(fold(typed)); let l;
    if (crowd && (ask === 'teams' || ask === 'size')) l = +crowd[1] <= MOST ? Array.from({ length: +crowd[1] }, (_, i) => String(i + 1)) : [];
    // "pick a name from anna nikos maria": single names may stand without commas, "a name from the Bible" is no list.
    else if (/[,;\n|]/.test(typed) || (!comma && JOIN.test(typed))) l = apart(names(typed)); else l = /(?:names?|winners?|ονομα(?:τα)?|νικητ(?:η|εσ)) /.test(s.slice(0, span[0])) && !/(?:^| )(?:the|a|an|my|this|that|our|in|of|for|from|to|το|τη|την|τον|τα|τουσ|τισ|στο|στη|στην|απο|για) /.test(s.slice(span[0])) && / .+ /.test(typed) ? apart(typed.split(/\s+/)) : [];
    if (l.length < (ask === 'santa' ? 3 : 2)) continue;
    if (ask === 'teams' || ask === 'size') { const n = ask === 'size' ? Math.max(2, Math.round(l.length / Math.max(1, many))) : many || 2; if (n < 2 || n > l.length) continue; return { ask: 'teams', names: l, n }; }
    if (ask === 'one' && many >= l.length) continue; return { ask, names: l, n: ask === 'one' ? many || 1 : 1 };
  }
  return null;
}

/** A list in an order by chance, every order as likely as the others. */
export function shuffled(l, toss = draw) { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = toss(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** n teams by chance, whose sizes differ by one at most. */
export function teams(l, n, toss = draw) { const out = Array.from({ length: n }, () => []); shuffled(l, toss).forEach((x, i) => out[i % n].push(x)); return out; }
/** Who gives a present to whom: [giver, receiver], nobody to themselves, every such draw as likely as the others. Null for fewer than three. */
export function santa(l, toss = draw) { if (l.length < 3) return null; for (;;) { const to = shuffled(l.map((_, i) => i), toss); if (to.every((x, i) => x !== i)) return l.map((x, i) => [x, l[to[i]]]); } }
