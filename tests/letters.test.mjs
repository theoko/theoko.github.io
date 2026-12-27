// The ready texts for emails and messages: every blank has a label, both languages stand, the questions find the right one, and the link for the mail program.
import test from 'node:test'; import assert from 'node:assert/strict';
import { LETTERS, filled, letter, letters, plain } from '../tsearch/letters.js'; import { LONGEST, mail } from '../tsearch/letters-card.js'; import { instant } from '../tsearch/instant.js';

test('every letter is whole in both languages', () => {
  assert.equal(new Set(LETTERS.map(l => l[0])).size, LETTERS.length); assert.ok(LETTERS.length >= 32);
  for (const [id] of LETTERS) for (const lang of ['en', 'el']) for (const el of [true, false]) {
    const l = letter(id, lang, el), now = filled(id, lang, {}, el), text = plain(now.text), title = plain(now.subject); assert.ok(l.name && l.blanks.length, id); assert.ok(l.blanks.every(([k, label]) => k && label && /[α-ωά-ώ]/i.test(label) === el), `${id} ${lang} ${el}`);
    for (const t of [text, title]) assert.ok(t && !/undefined|\{|\}|—/.test(t), `${id} ${lang}: ${t}`); assert.equal(/[α-ω]/.test(text.replace(/\[[^\]]*\]/g, '')), lang === 'el', `${id} ${lang}`);
    // With all of its blanks filled nothing in brackets is left, and what was written stands in it.
    const full = filled(id, lang, Object.fromEntries(l.blanks.map(([k]) => [k, `<${k}>`])), el), whole = plain(full.subject) + plain(full.text); assert.ok(l.blanks.every(([k]) => whole.includes(`<${k}>`)) && !/\[/.test(whole), id);
  }
});
test('a question finds its letter', () => {
  const asks = { interview: ['thank you email after interview', 'how do i write a thank you email after an interview', 'ευχαριστήριο email μετά από συνέντευξη'], again: ['follow up email after no response', 'email υπενθύμισης'], sick: ['sick day email', 'email to boss that i am sick', 'μήνυμα ότι είμαι άρρωστος'], away: ['out of office message', 'αυτόματη απάντηση'], leave: ['leave request email', 'αίτηση άδειας', 'πώς γράφω αίτηση άδειας'], raise: ['salary increase email', 'email για αύξηση'],
    'no-job': ['how to decline a job offer', 'άρνηση προσφοράς εργασίας'], 'no-party': ['how to politely decline an invitation'], meeting: ['meeting request email', 'email για ραντεβού'], unpaid: ['payment reminder email', 'μήνυμα για υπενθύμιση πληρωμής'], refund: ['refund request email', 'email για επιστροφή χρημάτων'], repair: ['letter to landlord about repairs', 'γράμμα στον ιδιοκτήτη για επισκευή'], cancel: ['gym membership cancellation letter', 'αίτηση διακοπής συνδρομής'],
    professor: ['email to professor', 'email στον καθηγητή'], extension: ['extension request email', 'email για παράταση εργασίας'], absence: ['absence note for school', 'σημείωμα για απουσία από το σχολείο'] };
  for (const [id, l] of Object.entries(asks)) for (const q of l) { const v = letters(q); assert.equal(v?.id, id, q); assert.equal(v.el, /[α-ω]/.test(q), q); assert.equal(instant(q, '2026-12-27')?.kind, 'letter', q); }
  assert.equal(letters('sick day email in greek').lang, 'el'); assert.equal(letters('αίτηση άδειας στα αγγλικά').lang, 'en');
  for (const q of ['thank you', 'email', 'letter', 'ευχαριστώ', 'gmail login', 'sick', 'invitation', 'the scarlet letter', 'letters from iwo jima', 'άδεια', 'άδεια οδήγησης', 'email marketing', 'interview with the vampire', 'complaint', 'reference letter meaning in physics', 'notice']) assert.equal(letters(q), null, q);
  // The letter for leaving a job has its own answer, with the days of notice.
  assert.notEqual(instant('resignation letter', '2026-12-27')?.kind, 'letter');
});
test('the link for the mail program', () => {
  const a = mail('Λείπω & πίσω', 'One\nTwo?'), u = new URL(a.href); assert.ok(a.whole); assert.equal(u.protocol, 'mailto:'); assert.equal(u.pathname, ''); assert.equal(u.searchParams.get('subject'), 'Λείπω & πίσω'); assert.equal(u.searchParams.get('body'), 'One\r\nTwo?');
  const b = mail('Subject', 'κ'.repeat(LONGEST)); assert.equal(b.whole, false); assert.ok(b.href.length < LONGEST && !/body=/.test(b.href));
});
