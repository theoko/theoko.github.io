// Greek names in a running text: "Σωκράτης" stands there as "Σωκράτη" or "Σωκράτους", and the accent moves too. No DOM.
import { fold, words } from './text.js';

const LETTERS = { α: 'αά', ε: 'εέ', η: 'ηή', ι: 'ιίϊΐ', ο: 'οό', υ: 'υύϋΰ', ω: 'ωώ', σ: 'σς' }, MARKS = /[΄´'’ʹ`]/;
/** What a word may end in, by how it ends in the name. The longer endings stand first, and the first one that fits counts. */
const ENDINGS = [
  ['μα', 'μα ματοσ ματα ματων'], ['ουσ', 'ουσ ου ουν'], ['εισ', 'εισ εων εσ'], ['ευσ', 'ευσ εα εωσ ευ εισ'], ['ων', 'ων ωνα ωνασ ωνοσ ωνεσ ωνων ον οντα οντασ οντοσ οντεσ οντων ωντα ωντασ ωντοσ'], ['οσ', 'οσ ου ο ον οι ουσ ων ε η'], ['ησ', 'ησ η ην ου ουσ εισ εσ ων'], ['ασ', 'ασ α αν εσ ων οσ αδεσ αδων'],
  ['εσ', 'εσ ων ασ α ε εδεσ εδων'], ['ισ', 'ισ ι ιν εωσ εισ εων ιδοσ ιδα ιδασ'], ['υσ', 'υσ υ υν εωσ εα'], ['οι', 'οι ων ουσ'], ['ο', 'ο ου ον α ων'], ['η', 'η ησ ην εσ ων εισ εωσ εων'], ['α', 'α ασ αν εσ ων ησ'], ['ι', 'ι ιου ια ιων'],
].map(([end, all]) => [end, all.split(' ')]);
const SMALL = new Set('ο η το οι τα του τησ των τον την τη τουσ τισ στο στη στην στον στα στουσ στισ και με για σε απο ωσ κατα'.split(' ')); // these stay as they are
const loose = s => [...s].map(c => (LETTERS[c] ? `[${LETTERS[c]}]` : MARKS.test(c) ? '[΄´\'’ʹ`]' : /[-–—]/.test(c) ? '[-–—]' : c.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'))).join('');
const upper = s => [...s].map(c => c + c.toUpperCase()).join('');
/** One word of a name with all its endings. `big`: only with a capital letter. */
function word(w, big) {
  const f = fold(w), at = f.length > 3 && !SMALL.has(f) && ENDINGS.find(([e]) => f.endsWith(e) && f.length - e.length > 1), stem = at ? f.slice(0, -at[0].length) : f, first = LETTERS[stem[0]] || stem[0], cap = upper(first);
  return `[${big ? [...cap].filter(c => c !== c.toLowerCase()).join('') : cap.replace(/[\]\\^-]/g, '\\$&')}]${loose(stem.slice(1))}${at ? `(?:${at[1].map(loose).join('|')})` : ''}`;
}
/** Whether a name has Greek letters, so that its endings change. */
export const isGreek = s => /\p{Script=Greek}/u.test(s);
/** Whether a text writes a word only with a capital letter. Then it is a proper name: "Πλάτων" is not the "πλάτη" of a chair. */
const proper = (w, text) => words(w).length === 1 && /^\p{Lu}/u.test(w) && Boolean(text) && !new RegExp(`(?<![\\p{L}\\p{N}])${word(w).replace(/^\[([^\]]*)\]/, (m, c) => `[${[...c].filter(x => x === x.toLowerCase()).join('')}]`)}(?![\\p{L}\\p{N}])`, 'u').test(text);
/** The surname of a person whose page opens with a birth, or "". "Μάχη της Γαλλίας" and "Παγκόσμιος Πόλεμος" have dates too, but no surname. */
export const surname = (title, text) => { const l = title.trim().split(/\s+/), born = /^(?:Ο|Η) /.test(text) && /\d{1,2}(?:η|ης)? \p{L}+ \d{3,4}(?:\s*π\.\s?Χ\.)?\s*[-–—]|γενν[ήη]θηκε|γεν(?:ν|νημέν\p{L}+)?\./u.test(text.slice(0, 400)); return born && l.length > 1 && !l.some(w => SMALL.has(fold(w))) && proper(l.at(-1), text) ? l.at(-1) : ''; };
/** A pattern for a Greek name, without the brackets around it. */
export function declined(name, text = '') {
  const l = String(name).trim().split(/\s+/).filter(Boolean), one = l.length === 1 && proper(l[0], text);
  return l.map(w => word(w, one)).join('\\s+');
}
/**
 * What the page about a typed name may be called: "Πλάτωνα" is "Πλάτωνας" or "Πλάτων" there, "Σωκράτους" is "Σωκράτης". The likeliest first, each with a capital.
 * man: the name stood after "ο", "του", "τον" or "στον", so that "τον καφέ" means the coffee and not the brown colour. The accent stays where it was typed.
 */
export function titles(name, man = false) {
  const l = String(name).trim().split(/\s+/).filter(Boolean), each = f => l.map(w => (SMALL.has(fold(w)) ? w : f(w))).join(' '), last = f => [...l.slice(0, -1), f(l.at(-1) || '')].join(' ');
  const his = each(w => w.replace(/([οόαάηήέ])$/, '$1ς').replace(/ου$/, 'ος').replace(/ού$/, 'ός')), all = [name, his, last(w => w.replace(/ων(?:ας|α|ος)$/, 'ων').replace(/οντ(?:ας|α|ος)$/, 'ων').replace(/[ώω]ντ(?:ας|α|ος)$/, 'ών').replace(/ους$/, 'ης')), each(w => (man ? w : w.replace(/([αάηή])ς$/, '$1')).replace(/ου$/, 'ο').replace(/ού$/, 'ό'))];
  if (man) all.unshift(his); return [...new Set(all.map(s => s.trim()).filter(Boolean).map(s => s[0].toUpperCase() + s.slice(1)))];
}
/** Whether a name stands in a Greek question as "ο …", "του …", "τον …" or "στον …". */
export const afterHim = (question, name) => { const q = fold(question).replace(/\s+/g, ' '), i = q.indexOf(fold(name).trim()); return i > 0 && /(?:^|\s)(?:ο|του|τον|στον)\s$/.test(q.slice(0, i)); };
