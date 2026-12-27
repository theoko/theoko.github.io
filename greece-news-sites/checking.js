// The way from the first page to the one that looks at a message: which text is a message, which question asks for that page, and how the text gets there. No DOM.
import { fold } from '../tsearch/figures.js';
import { linksOf } from './links.js';

/** Under this name a text waits in the tab for the other page, which takes it away. */
export const HANDED = 'greece-news-sites:message';
/** Gives a text to the page that looks at messages. Without storage that page opens empty. */
export function hand(text) { try { sessionStorage.setItem(HANDED, String(text).slice(0, 8000)); return true; } catch { return false; } }
/** Is this text a message rather than a search? Several words besides a link, or many without one. */
export const isMessage = (text, least) => { const l = linksOf(text); let s = String(text || ''); for (const x of l) s = s.split(x.raw).join(' '); return (s.match(/\p{L}{2,}/gu)?.length || 0) >= (least || (l.length ? 4 : 12)); };

const SEVERAL = /\p{L}[.!…;?]+\s+\p{L}/u, QUESTION = /^(?:which|what|who|whose|where|when|why|how|is|are|does|do|did|can|ποι[α-ω]+|τι|που|ποτε|πωσ|γιατι|ποσ[α-ω]+) /;
/** The same for a text that is no link and was read as a question: `f` is what fits() of ask.js gives. One sentence that asks something stays a question, and a loose hit on a word such as "phone" in several sentences is none. */
export const unread = (text, f) => isMessage(text, 12) && (SEVERAL.test(text) ? !f.rows.length || Boolean(f.q?.big?.more) : !f.rows.length && !QUESTION.test(fold(text).trim()));

const THING = 'messages?|texts?|text messages?|sms|e ?mails?|dms?|chain (?:letters?|messages?)|stor(?:y|ies)|rumou?rs?|news|claims?|posts?|(?:this|it|something)', PRAGMA = 'μηνυμα(?:τα|τοσ)?|sms|e ?mail|ειδηση|ειδησεισ|νεα|φημη|φημεσ|ιστορια|αναρτηση|κατι|αυτο|(?:αυτη )?(?:την? )?πληροφορια';
const ASKS = new RegExp(`^(?:${[
  `(?:how (?:do i|can i|to) |can you |please |i want to )?(?:check|verify|fact.?check|examine|debunk) (?:if |whether )?(?:an? |the |this |my |some )?(?:\\S+ ){0,2}?(?:${THING})(?: .*)?`, `(?:is|are|was) (?:this|that|it|these) (?:\\S+ )?(?:${THING} )?(?:really )?(?:true|fake|real|a scam|scam|a hoax|hoax|legit|spam|fake news)`, `(?:how (?:do i|can i|to) )(?:know|tell|see|find out) (?:if|whether|that) (?:.* )?(?:true|fake|real|scam|hoax|legit)`, '(?:fake news|scam|phishing|rumou?r)(?: (?:check|checker|test|greece|in greece|message|messages|text|sms))?', '(?:somebody|someone|they) sent me (?:.*)',
  `(?:πωσ (?:να |μπορω να |θα )?|θελω να |μπορεισ να )?(?:ελεγξ\\S+|ελεγχ\\S+|τσεκαρ\\S+|διασταυρωσ\\S+|επαληθευσ\\S+) (?:αν )?(?:ενα |μια |το |τη |την |αυτο το |αυτη την |καποιο )?(?:${PRAGMA})(?: .*)?`, `(?:ειναι|ηταν) (?:αυτο(?: το (?:μηνυμα|sms))?|αυτη η (?:ειδηση|ιστορια)|το μηνυμα|η ειδηση|αληθεια|αληθινο|απατη|ψευτικο|ψεμα)(?: .*)?`, `(?:πωσ|που) (?:.* )?(?:αν|οτι) (?:.* )?(?:αληθεια|αληθιν\\S+|απατη|ψευτικ\\S+|ψεμα|φημη)(?: .*)?`, '(?:απατη|φημη|φημεσ|fake news|ψευτικεσ ειδησεισ|ψευδεισ ειδησεισ)(?: (?:ελλαδα|στην ελλαδα|μηνυμα|sms|με sms))?', '(?:μου (?:εστειλαν|ηρθε|εστειλε)|ελαβα|πηρα) (?:.* )?(?:μηνυμα|sms|email|link|ειδηση)(?: .*)?',
].join('|')})$`);
/** What a question about checking a message gets: { el, lines, links }, or null. */
export function checking(text) {
  const s = fold(String(text || '')).replace(/[?;!.,«»"“”\u037e]+/g, ' ').replace(/\s+/g, ' ').trim(); if (s.length < 4 || linksOf(text).length || !ASKS.test(s)) return null; const el = /[α-ω]/.test(s), t = (en, gr) => (el ? gr : en);
  return { el, lines: [t('Paste the message on a page of its own and you see what speaks against it, whose its links are and where to ask.', 'Κόλλησε το μήνυμα στη δική του σελίδα και βλέπεις τι δεν πάει καλά, ποιανού είναι τα links και πού να ρωτήσεις.'), t('It stays in your browser.', 'Μένει στον browser σου.')], links: [[t('Check a message', 'Έλεγξε ένα μήνυμα'), 'message.html']] };
}
