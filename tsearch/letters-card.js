// The card with a text that is ready to send. letters.js has the texts and reads the question. What is written into the blanks stays in this page: it is not saved and not sent anywhere.
import { h, fill } from '../assets/lib/dom.js';
import { filled, letter, plain } from './letters.js'; import { tongue } from './tongue.js';

/** Some mail programs cut a link that is longer than this. Then only the subject goes in it and the text is copied. */
export const LONGEST = 1900;
/** The link that opens the visitor's own mail program: { href, whole }. whole: the text is in it too. */
export function mail(subject, text) {
  const head = `mailto:?subject=${encodeURIComponent(subject)}`, all = `${head}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`;
  return all.length > LONGEST ? { href: head, whole: false } : { href: all, whole: true };
}
export const lettersCard = ({ say, note }) => ({
  letter: (q, box, go) => {
    const { t } = tongue(q.el), said = {}, status = h('div', { class: 'in-say', role: 'status' }), title = h('div', { class: 'in-say' }), body = h('div', { class: 'in-letter', tabindex: '-1' }), blanks = h('div', { class: 'in-blanks' }), form = h('details', {}, h('summary', {}, t('Fill in the blanks', 'Συμπλήρωσε τα κενά')), blanks); let lang = q.lang, now;
    const show = pieces => pieces.map(x => (typeof x === 'string' ? x : h('mark', { onclick: () => { form.open = true; blanks.querySelector(`[name="${x.blank}"]`)?.focus(); } }, x.label)));
    const mark = () => { const r = document.createRange(); r.selectNodeContents(body); getSelection().removeAllRanges(); getSelection().addRange(r); fill(status, t('This browser did not copy it. The text is marked, so you can copy it yourself.', 'Ο browser δεν το αντέγραψε. Το κείμενο είναι επιλεγμένο για να το αντιγράψεις.')); };
    const copy = words => (navigator.clipboard ? navigator.clipboard.writeText(plain(now.text)).then(() => fill(status, words), mark) : mark());
    const post = h('a', { class: 'btn', onclick: () => { if (!mail(plain(now.subject), plain(now.text)).whole) copy(t('The text is copied. Paste it into the email.', 'Το κείμενο αντιγράφηκε. Κάνε επικόλληση στο email.')); } }, t('Open in email', 'Άνοιγμα στο email')), other = h('button', { class: 'btn', type: 'button', onclick: () => { lang = lang === 'el' ? 'en' : 'el'; fields(); draw(); } });
    const draw = () => { now = filled(q.id, lang, said, q.el); fill(title, t('Subject: ', 'Θέμα: '), h('span', { lang }, show(now.subject))); fill(body, show(now.text)); body.lang = lang; post.href = mail(plain(now.subject), plain(now.text)).href; fill(status); fill(other, lang === 'el' ? t('In English', 'Στα αγγλικά') : t('In Greek', 'Στα ελληνικά')); };
    const fields = () => fill(blanks, letter(q.id, lang, q.el).blanks.map(([id, label]) => h('label', {}, label, h('input', { name: id, value: said[id] || '', lang, autocomplete: 'off', enterkeyhint: 'next', oninput: e => { said[id] = e.target.value; draw(); }, onkeydown: e => { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); e.target.closest('label').nextElementSibling?.querySelector('input').focus(); } }))));
    fields(); draw(); const about = letter(q.id, lang, q.el);
    return [about.name, title, body, h('div', { class: 'acts' }, h('button', { class: 'btn primary', type: 'button', onclick: () => copy(t('Copied.', 'Αντιγράφηκε.')) }, t('Copy', 'Αντιγραφή')), navigator.share && h('button', { class: 'btn', type: 'button', onclick: () => navigator.share({ text: plain(now.text) }).catch(() => {}) }, t('Share', 'Κοινοποίηση')), post, other), status, form,
      about.warn && say(about.warn), about.go && say(h('a', { href: about.go.url }, about.go.name), `. ${about.go.text}.`), about.more && h('button', { class: 'linkish', type: 'button', onclick: () => go(about.more) }, about.more), note(t('Read it once more before you send it. What you write here stays on this page.', 'Διάβασέ το μία φορά ακόμη πριν το στείλεις. Ό,τι γράφεις εδώ μένει σε αυτή τη σελίδα.'))];
  },
});
