// The place where a text about a company is held against its report, and what comes of it: first what differs, last what agrees.
import { h, fill, toast } from '../assets/lib/dom.js';
import { check } from './claims.js';

/** A text about the made-up report, with two numbers that are not right. */
export const EXAMPLE = 'Paper Lantern sales rose 3.6% to $1.2 billion in the quarter. Operating income jumped 35% to $101.1 million, and gross margin widened to 38.4% from 35.9%. Kitchen was the fastest growing part, with sales up 4% to $398.2 million. The company ended the quarter with $176.4 million in cash. Analysts had expected sales of $1.18 billion.';
const GROUPS = [['off', 'Different in the report', 'Διαφορετικά στην έκθεση'], ['else', 'At another place in the report', 'Σε άλλο σημείο της έκθεσης'], ['none', 'Could not be checked', 'Δεν ελέγχθηκαν'], ['ok', 'The same in the report', 'Ίδια στην έκθεση']];
const inked = (s, marks) => { const out = []; let at = 0; for (const m of marks) { if (m.at < at) continue; out.push(s.slice(at, m.at), h('u', {}, s.slice(m.at, m.end))); at = m.end; } return [...out, s.slice(at)]; };
/** "Of 7 claims, 4 agree with the report, 2 differ and 1 could not be checked." */
export function summary({ count: c, el }) {
  const all = c.ok + c.off + c.else + c.none, parts = (el ? [[c.ok, c.ok === 1 ? 'συμφωνεί με την έκθεση' : 'συμφωνούν με την έκθεση'], [c.off, c.off === 1 ? 'διαφέρει' : 'διαφέρουν'], [c.else, 'σε άλλο σημείο της'], [c.none, c.none === 1 ? 'δεν ελέγχθηκε' : 'δεν ελέγχθηκαν']] : [[c.ok, c.ok === 1 ? 'agrees with the report' : 'agree with the report'], [c.off, c.off === 1 ? 'differs' : 'differ'], [c.else, c.else === 1 ? 'stands at another place' : 'stand at another place'], [c.none, 'could not be checked']]).filter(([n]) => n).map(([n, t]) => `${n} ${t}`);
  if (!all) return el ? 'Το κείμενο δεν έχει αριθμό που να ελέγχεται με την έκθεση.' : 'The text has no number that a report could settle.'; const list = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} ${el ? 'και' : 'and'} ${parts.at(-1)}` : parts[0]; return el ? `Από ${all === 1 ? 'το 1 στοιχείο' : `τα ${all} στοιχεία`} του κειμένου, ${list}.` : `Of ${all} ${all === 1 ? 'claim' : 'claims'} in the text, ${list}.`;
}
/** The same as plain text, to send to somebody. */
export function plainly(r) { return [summary(r), ...GROUPS.filter(([k]) => r.count[k]).flatMap(([k, en, el]) => ['', r.el ? el : en, ...r.list.flatMap(x => x.marks.filter(m => m.how === k).map(m => `- ${m.raw}: ${m.say}${m.quote ? ` “${m.quote.s}”` : ''}${m.from && k !== 'ok' ? ` ${m.from}` : ''}`))])].join('\n'); }
/** What a report says to a text. `name` is the company and the period of the report. */
export function claimsBox(text, doc, name = '') {
  const r = check(text, doc), t = (en, el) => (r.el ? el : en), many = r.list.reduce((n, x) => n + x.marks.length, 0);
  const item = (x, k) => { const marks = x.marks.filter(m => m.how === k); return h('div', { class: 'gone' }, h('p', {}, inked(x.s, marks)), marks.map((m, i) => [h('p', {}, marks.length > 1 && h('b', {}, `${m.raw}: `), m.say), m.quote && h('blockquote', { lang: 'en' }, m.quote.s, m.quote.head && h('small', {}, m.quote.head)), m.from && m.from !== marks[i + 1]?.from && h('small', {}, m.from)])); };
  const copy = h('button', { class: 'btn', type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(`${name ? `${name}\n` : ''}${plainly(r)}`); toast(t('Copied.', 'Αντιγράφηκε.')); } catch { toast(t('The browser did not let the page copy.', 'Ο browser δεν άφησε τη σελίδα να αντιγράψει.')); } } }, t('Copy the result', 'Αντιγραφή'));
  return h('div', { class: 'claims', lang: r.el ? 'el' : 'en' }, h('p', { class: 'lead' }, summary(r)), many > 0 && h('div', { class: 'folds' }, GROUPS.filter(([k]) => r.count[k]).map(([k, en, el], i) => h('details', { open: k === 'off' || i === 0 || many < 4 }, h('summary', {}, `${t(en, el)} (${r.count[k]})`), h('div', {}, r.list.filter(x => x.marks.some(m => m.how === k)).map(x => item(x, k)))))),
    many > 0 && h('p', {}, t('The page matches names and numbers, it does not understand the text. An article can also quote a press release or another report. Read what differs before you call it wrong.', 'Η σελίδα ταιριάζει ονόματα και αριθμούς, δεν καταλαβαίνει το κείμενο. Ένα άρθρο μπορεί να μιλάει και για ένα δελτίο τύπου ή για άλλη έκθεση. Διάβασε ό,τι διαφέρει πριν το πεις λάθος.')), many > 0 && copy);
}
/** The form that takes the text. `now` gives the report that stands open: { doc, name, own }. */
export function claimsForm(box, now) {
  const area = box.querySelector('textarea'), out = box.querySelector('.checked'), example = box.querySelector('.quiet'), put = () => { const f = now(), s = area.value.trim(); fill(out, s && claimsBox(s, f.doc, f.name)); };
  box.querySelector('form').addEventListener('submit', e => { e.preventDefault(); if (!area.value.trim()) return toast('Paste a text first.'); put(); }); example.addEventListener('click', () => { area.value = EXAMPLE; put(); });
  /** Another report is open now: the example belongs to the made-up one, and an answer that stands there is worked out again. */
  return () => { const f = now(); example.hidden = f.own; if (f.own && area.value === EXAMPLE) area.value = ''; if (out.childNodes.length) put(); };
}
