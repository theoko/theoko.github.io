// What somebody types in Greek, as the English that intent.js and the built-in help know. Rules only, like theirs. No network and no DOM.
import { plain } from './engine.js';

const CHANNEL = [['whatsapp', /whats ?app|(?:β|ου|γου)ατσ ?απ/], ['linkedin', /linked ?in|λινκεντιν|λινκντιν/], ['email', /(?:^|[^a-z])(?:e-?mails?|gmail|mail)(?![a-z])|(?:^|[^α-ω])(?:ι?μειλ|ηλεκτρονικ\S* ταχυδρομει\S*)/]];
const MESSAGES = /μηνυμα|εισερχομεν|inbox/, ANSWER = /απαντ|(?:^| )(?:δω|δες|δεσ|τσεκαρ\S*|ελεγξ\S*|διαβασ\S*|καθαρισ\S*|βοηθ\S*|γραψ\S*|προλαβ\S*)(?= |$)/;
const WORK = /^(?:(?:θελω|πρεπει|ελα|παμε|ασ|μπορουμε|μπορεισ|βοηθησε με)\s+(?:να\s+)?)?(?:να\s+)?(?:δουλεψ|δουλευ|συνεχι[σζ]|ασχοληθ|προχωρησ)[α-ω]*\s+(?:πανω\s+)?(?:(?:με|σε|στο|στη|στην|στον|στα|το|τη|την|τον|τα|στισ|στουσ)\s+)*(?:(?:project|προτζεκτ|φακελο|εργο)\s+)?(\S.*)$/;
/** What the open web answers better than a computer does: recipes, places nearby, orders. */
const FOOD = [['pizza', /πιτσ/], ['sushi', /σουσι/], ['coffee', /καφε/], ['beer', /μπ[υι]ρ/], ['taco', /τακο/], ['banana bread', /μπαναν/], ['chocolate cake', /κεικ|σοκολατ/], ['couscous', /κουσκουσ/], ['pasta', /μακαρον|ζυμαρικ|σπαγγετ/], ['ramen', /ραμεν/], ['frozen yogurt', /γιαουρτ/]];
const NEAR = /κοντα μου|εδω κοντα|(?:^| )γυρω μου/, RECIPE = /συνταγ|πωσ (?:να )?(?:φτιαχν|φτιαξ|κανω|μαγειρ|ψην)/, ORDER = /παραγγ|ντελιβερι|delivery|πακετο/, OPEN = /ανοιχτ\S* τωρα/;
/** Pages of the help that people ask for by a Greek word. */
const HELP = [['what is teddyOS', /^(?:τι ειναι|τι κανει)(?: το| αυτο το)? ?(?:teddy ?os|συστημα)?$/], ['privacy', /απορρητ|ιδιωτικ|προσωπικα δεδομενα/], ['permissions', /αδει(?:α|εσ)(?![α-ω])|δικαιωμα|επιτρεπ/], ['software updates', /ενημερωσ(?:η|εισ|εων)(?![α-ω])|αναβαθμισ/], ['dock apps', /εφαρμογ/], ['get help', /^βοηθεια$/]];

/** The English of a request in Greek, or nothing when it is not one that these rules know. */
export function inEnglish(text) {
  const own = text.normalize('NFC').trim(), low = plain(own).replace(/[;;.!…]+$/, ''); if (!/[α-ω]/.test(low)) return '';
  const l = CHANNEL.filter(([, re]) => re.test(low)).map(([c]) => c); if (l.length && (ANSWER.test(low) || MESSAGES.test(low))) return `reply to my ${l.join(' and ')} messages`; if (!l.length && MESSAGES.test(low) && ANSWER.test(low)) return 'reply to my messages';
  const work = WORK.exec(low); if (work) return `work on ${own.slice(low.length - work[1].length, low.length)}`;
  const food = FOOD.find(([, re]) => re.test(low))?.[0]; if (NEAR.test(low)) return `${food || 'food'} near me`; if (RECIPE.test(low) && (food || /συνταγ|μαγειρ|ψην/.test(low))) return food ? `${food} recipe` : 'recipe'; if (ORDER.test(low)) return `${food || 'food'} delivery`; if (OPEN.test(low)) return 'open now';
  return HELP.find(([, re]) => re.test(low))?.[0] || '';
}
