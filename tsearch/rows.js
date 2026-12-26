// The way a question like "what to do if you lose your passport" and "έχασα το διαβατήριό μου τι κάνω" is taken apart: the words that only ask, and the case itself. Used by mishaps.js, abroad.js, career.js, pcs.js, house.js and body.js. No DOM and no network.
import { fold } from './figures.js';

const LEAD = /^(?:(?:what|who|where) (?:to|do|does|should|can|must|would|could) (?:(?:i|we|you|one) )?(?:need to |have to )?(?:do|call|say|go)|what happens|what now|what if|help|steps|first steps|how (?:to|do i|do you|should i|can i|do we) (?:act|react|behave|respond|deal with|handle|protect yourself|protect myself|stay safe|stay cool|survive|escape|report|cancel|replace|block|freeze))(?: (?:to|of|if|when|after|with|about|for|during|on|because|in case|in case of|in the event of|in|at the time of))?(?= |$)/u;
const TAIL = / (?:what (?:to|do|should|can|must) (?:(?:i|we|you) )?do|what now|what happens|help|steps|who (?:to|do i|should i) call|who to contact|instructions|safety(?: tips| rules)?|checklist)$/u;
const LEAD_EL = /^(?:(?:και )?τι (?:να |θα |πρεπει να |μπορω να |οφειλω να )?(?:κανω|κανουμε|κανεισ|κανει κανεισ|κανετε|γινεται|πρεπει να κανω|πρεπει να κανουμε)|που (?:να )?(?:απευθυνομαι|απευθυνθω|παω|τηλεφωνω|παιρνω)|ποιον (?:να )?(?:παιρνω|καλω|παρω)|πωσ (?:να )?(?:αντιδρω|αντιδρασω|αντιμετωπιζω|προστατευομαι|προστατευομαστε|προστατευτω|δηλωνω|δηλωσω|ακυρωνω|ακυρωσω|μπλοκαρω|αντικαθιστω)|βηματα|οδηγιεσ|μετρα(?: προστασιασ)?|βοηθεια)(?: (?:αν|εαν|οταν|αφου|μετα απο|μετα|σε περιπτωση|σε|στο|στη|στην|στον|με|για|κατα τη διαρκεια|την ωρα|απο))?(?= |$)/u;
const TAIL_EL = / (?:(?:και )?τι (?:να |θα |πρεπει να |μπορω να )?(?:κανω|κανουμε|κανεισ|γινεται)|που (?:να )?(?:απευθυνομαι|απευθυνθω|παω|τηλεφωνω)|ποιον (?:να )?(?:παιρνω|καλω|παρω)|βηματα|οδηγιεσ|βοηθεια|μετρα(?: προστασιασ)?|τηλεφωνο)$/u;

/** { s, core, asked, el }: the whole question, the case in it, and whether it asks what to do. Null when the text is too short or too long. */
export function reading(text, longest = 110) {
  const s = fold(String(text).normalize('NFC')).replace(/['’`´]/g, '').replace(/[?!;:.,()"“”«»\u037e]+/gu, ' ').replace(/\s+/g, ' ').trim(); if (s.length < 3 || s.length > longest) return null;
  const el = /[α-ω]/.test(s), lead = el ? LEAD_EL : LEAD, tail = el ? TAIL_EL : TAIL; let core = s.replace(lead, '').trim(), asked = core !== s; const cut = core.replace(tail, ''); if (cut !== core) { core = cut; asked = true; }
  return { s, core, asked, el };
}
/** The rest of a question once each of `needs` was found in it, or null when one is missing. A need is the text of a pattern for whole words; what it found cannot be found again. */
export function without(s, needs) { let left = ` ${s} `; for (const n of needs) { const next = left.replace(new RegExp(` (?:${n})(?= )`, 'u'), ' ·'); if (next === left) return null; left = next; } return left.split(' ').filter(w => w && w !== '·'); }
/** Whether a question holds all of `needs` and beside them only words that match `may`. */
export const fits = (s, needs, may) => { const rest = without(s, needs); return !!rest && rest.every(w => may.test(w)); };
/** A pattern for a whole case. */
export const whole = (...list) => new RegExp(`^(?:${list.join('|')})$`, 'u');
/** The answer in the shape of basics.js. `x`: { ask, answer | steps, lines, from, dial, go }, every text [English, Greek], every source [English name, address, Greek name]. */
export function card(x, el, label) {
  const t = p => p && p[el ? 1 : 0], from = l => l.map(([en, url, gr]) => [el && gr ? gr : en, url]), [source, ...also] = from(x.from), steps = (x.steps || []).map((p, i) => `${i + 1}. ${t(p)}`);
  return { el, label: t(label), ask: t(x.ask), answer: x.answer ? t(x.answer) : steps[0], ...(!x.answer && { small: true }), lines: [...(x.answer ? steps : steps.slice(1)), ...(x.lines || []).map(t)].filter(Boolean), ...(x.dial && { dial: x.dial.map(([number, who]) => who ? [number, `(${t(who)})`] : [number]) }), ...(x.go && { go: from(x.go) }), source, ...(also.length && { also }) };
}
