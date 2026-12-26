// "Who made this site", "ποιος έφτιαξε αυτό το site", "projects on this site": what the home page says about itself. No DOM and no network.
import { PROJECTS } from './answers.js';
import { card, reading } from './rows.js';

const OWNER = 'Theodore Konstantopoulos', HOME = ['Home page of this site', 'https://theoko.github.io/', 'Αρχική σελίδα του site'], LABEL = ['THIS SITE', 'ΑΥΤΟ ΤΟ SITE'];
const SITE = '(?:this|the|your) (?:web ?site|site|page|web ?page|search(?: engine| site)?|app|thing)|t ?search|teddy ?search', EL = '(?:αυτου του |αυτησ τησ |αυτο το |αυτη τη |αυτην την |το |τη |την |αυτο εδω το )?(?:site|website|ιστοσελιδα(?:σ)?|σελιδα(?:σ)?|μηχανη αναζητησησ|αναζητηση|t ?search|εφαρμογη)', NAME = 'theodore(?:s)?(?: konstantopoulos)?|theoko|θεοδωροσ(?: κωνσταντοπουλοσ)?|(?:του )?θεοδωρου(?: κωνσταντοπουλου)?';
const MAKER = new RegExp(`^(?:who (?:made|built|created|wrote|owns|runs|designed|developed|is behind|is the (?:owner|author|creator|maker|developer) of) (?:${SITE})|whose (?:site|website|page|search engine) is this|(?:owner|author|creator|maker) of (?:${SITE})|who (?:is|s) (?:theodore konstantopoulos|theoko)|about (?:theodore konstantopoulos|this (?:site|website))|theodore konstantopoulos|(?:ποιοσ|ποια|ποιοι) (?:εφτιαξε|εφτιαξαν|εκανε|δημιουργησε|εγραψε|εχει|ειναι πισω απο|σχεδιασε) (?:${EL})|(?:ποιανου|τινοσ) ειναι (?:${EL})|(?:ποιοσ ειναι ο )?θεοδωροσ κωνσταντοπουλοσ)$`, 'u');
const WORK = new RegExp(`^(?:(?:what |which |all |list of )?(?:the )?projects (?:are |made |built )?(?:by|of|on|in|from|does|has) (?:${NAME}|${SITE})(?: (?:have|has|made|built|make))?|(?:${NAME}) (?:projects?|portfolio|work|apps)|(?:ποια |τι |ολα τα |τα )?(?:projects|εργα|εφαρμογεσ) (?:εχει |ειναι |υπαρχουν |εχουν )?(?:(?:ο |ο θεοδωροσ|του |σε |στο )?)(?:${NAME}|${EL}))$`, 'u');
/** The answer in the shape of basics.js, or null. */
export function owner(text) {
  const r = reading(text); if (!r) return null; const { s, el } = r, made = MAKER.test(s); if (!made && !WORK.test(s)) return null; const n = PROJECTS.length, go = PROJECTS.map(p => [p.name, `https://theoko.github.io/${p.id}/`]);
  return card({ ask: made ? ['Who made this site', 'Ποιος έφτιαξε αυτό το site'] : ['The projects on this site', 'Τα projects σε αυτό το site'], answer: made ? [OWNER, OWNER] : [`${n} projects, all open here`, `${n} projects, όλα ανοίγουν εδώ`], lines: made ? [[`It has ${n} projects that run in the browser.`, `Έχει ${n} projects που τρέχουν στον browser.`]] : [[`By ${OWNER}.`, `Από: ${OWNER}.`]], go, from: [HOME, ['GitHub', 'https://github.com/theoko']] }, el, LABEL);
}
