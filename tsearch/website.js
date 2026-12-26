// "nike website", "eurobank login", "site της Εθνικής Τράπεζας": somebody who wants to go to a website and not to read about it. What is left without those words is the name to look for. No DOM and no network here.
import { words, tokens } from './text.js';

const PAGE = '(?:(?:official|main|company) )?(?:web ?sites?|sites?|home ?pages?|web ?pages?|web ?address|url)(?: (?:url|link|address))?|official(?: page)?', BANK = '(?:e|web|online|internet|mobile) ?banking', IN = `(?:log ?ins?|sign ?ins?|log ?on|sign ?up|${BANK})(?: page)?`, LEAD = '(?:(?:what(?: is| s)?|whats|where is|show(?: me)?|open|go to|find(?: me)?|visit|take me to|give me) )?(?:the )?';
const SITE = '(?:(?:επισημ(?:ο|η|οσ)|κεντρικ(?:ο|η)) )?(?:site|σαιτ|web ?site|ιστοσελιδα|ιστοτοπο[συ]?|σελιδα στο (?:internet|ιντερνετ|διαδικτυο))', OF = '(?:(?:του|τησ|των|τη|την|το|τον|για|στο|στη|στην|στον|στα|σε|η|ο) )*', ENTER = `(?:(?:(?:συνδεση|εισοδοσ|log ?in|sign ?in|εγγραφη)(?: ${OF}${BANK})?)|${BANK})`, SHOW = '(?:(?:ποι(?:ο|α|οσ) ειναι|που ειναι|βρεσ(?: μου)?|δειξε(?: μου)?|ανοιξε(?: μου)?|θελω) )?(?:(?:το|η|ο|τη|την) )?';
const FORMS = [`${LEAD}(?:${PAGE}) (?:of|for) (?:the )?(?<n>.+)`, `${LEAD}(?<n>.+?)(?: s)? (?:${PAGE})(?: (?<i>${IN}))?`, `(?<n>.+?) (?:online )?(?:account )?(?<i>${IN})(?: site| online| log ?in)?`, `(?<i>${IN}) (?:to |into |on |at )?(?:my )?(?<n>.+?)(?: account)?`,
  `${SHOW}${SITE} ${OF}(?<n>.+)`, `${SHOW}${OF}(?<n>.+) ${SITE}`, `(?<i>${ENTER}) ${OF}(?<n>.+)`, `${OF}(?<n>.+) (?<i>${ENTER})`].map(f => new RegExp(`^${f}$`));
/** Words of somebody who wants to make a website, to choose one or to know something about it. "Σύνδεση … με …" asks how two things are connected. */
const NOT = new Set('how why when who which what is are does do can make making made create creating build building design designing develop host hosting start starting free best top good cheap new my own your a an any every fake scam safe secure traffic cost price builder about on in to with without like similar πωσ γιατι ποτε ποιοσ ποιοι ποιεσ τι φτιαχνω φτιαξω φτιαξιμο κατασκευη δημιουργια δωρεαν καλυτερα καλυτερο καλυτεροσ καλυτερη νεο δικο μου ενα μια με χωρισ και σαν προβλημα'.split(' '));
/** { name, enter }: whose website is wanted, and whether to sign in there. Null for every other search. */
export function door(q) {
  const s = words(q).join(' '); if (s.length > 80) return null;
  for (const f of FORMS) { const { n, i } = f.exec(s)?.groups || {}; if (!n) continue; const l = n.split(' '); if (l.length <= 7 && tokens(n).length && !NOT.has(l[0]) && !NOT.has(l.at(-1)) && !l.some(w => /^(?:how|πωσ|με|make|create|build|φτιαχνω|φτιαξω|web|site|sites|website|websites|login)$/.test(w))) return { name: n, enter: !!i }; }
  return null;
}
/** Is that what the website is called? "nbg" is nbg.gr, and "aegean air" is aegeanair.com. Only its front page is: apple.com/iphone is not Apple's, and oldnavy.gap.com is not Gap's. */
export const calls = (site, name) => { const s = words(name).join(''), [, host, path] = /^https?:\/\/([^/?#]+)(.*)$/.exec(site || '') || []; return s.length > 1 && !!host && /^(?:\/(?:index\.\w+|home|[a-z]{2}(?:[-_][a-z]{2})?)?\/?)?$/i.test(path) && host.split('.').slice(0, -1).find((l, n, all) => n === all.length - 1 || !/^(?:www\d?|[a-z]{2})$/.test(l))?.replaceAll('-', '') === s; };
/** An address as people write it: "nbg.gr". */
export const plainly = a => a.replace(/^https?:\/\/(?:www\d?\.)?/, '').replace(/\/$/, '');
