// The page for whoever was sent a message: what speaks against it, whose its links are, what to do now, and where to look for it. Nothing that is pasted leaves the browser or is kept in it.
if (!document.querySelector('.site-bar')) throw new Error('module script: this page is older than its files');
import { $, $$, h, fill, toast } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { HANDED } from './checking.js';
import { ranked } from './logic.js';
import { MARKS, SENDERS, addresses, answer, judge, late, query, searches, steps, verdict } from './message.js';

const T = {
  en: { tAll: 'All news sites', tTell: 'Tell the papers', tMarks: 'What it looks for', pages: 'Pages', elsewhere: 'Elsewhere', projects: 'All projects', back: 'The news sites of Greece', foot: 'What you paste stays in this browser. A search button takes along only the words above it.', title: 'Check a message · Greece news sites', h1: 'Check a message', h2: 'before you believe it.', sub: 'Paste what somebody sent you. You see what speaks against it, whose its links are, and where to ask. It stays in this browser.', label: 'The message', check: 'Check it', sample: 'Try an example', clear: 'Clear',
    hint: 'A text from the bank, the post or a number that you do not know, or a story that goes round', empty: 'Paste the text of the message first.', made: 'This is a made-up example.', noticed: 'What speaks against it', where: 'Where it leads', now: 'What to do now', late: 'I already opened it, or gave something', reply: 'An answer for whoever sent it to you', copy: 'Copy the answer', copied: 'Copied.', noCopy: 'The browser did not let the page copy. Mark the text and copy it.', whole: 'The message', look: 'Look for it elsewhere', words: 'What to search for', go: 'The words go to Google only when you press a button.',
    scam: 'Marks of a scam', rumour: 'Marks of a rumour', limits: 'This page compares words and addresses. It does not understand the story, it cannot read a picture, and it opens no link. Many real messages have one of these marks, and a careful fake has none.', known: n => `Whose addresses it knows (${n})`, failed: e => `The list of news sites did not load (${e}), so a link to one of them is not named here.`, example: 'ELTA: Your parcel could not be delivered. Pay 1.99 € for storage within 24 hours or it will be returned: https://elta-parcel.example/pay' },
  el: { tAll: 'Όλα τα sites', tTell: 'Στείλε το νέο σου', tMarks: 'Τι κοιτάζει', pages: 'Σελίδες', elsewhere: 'Αλλού', projects: 'Όλα τα projects', back: 'Τα ειδησεογραφικά sites της Ελλάδας', foot: 'Ό,τι κολλάς μένει σε αυτόν τον browser. Ένα κουμπί αναζήτησης παίρνει μαζί μόνο τις λέξεις που βλέπεις από πάνω του.', title: 'Έλεγξε ένα μήνυμα · Greece news sites', h1: 'Έλεγξε ένα μήνυμα', h2: 'πριν το πιστέψεις.', sub: 'Κόλλησε αυτό που σου έστειλαν. Βλέπεις τι δεν πάει καλά, ποιανού είναι τα links και πού να ρωτήσεις. Μένει σε αυτόν τον browser.', label: 'Το μήνυμα', check: 'Έλεγχος', sample: 'Δείξε μου παράδειγμα', clear: 'Καθάρισμα',
    hint: 'Ένα SMS από την τράπεζα, το ταχυδρομείο ή έναν άγνωστο αριθμό, ή μια ιστορία που γυρίζει', empty: 'Κόλλησε πρώτα το κείμενο του μηνύματος.', made: 'Είναι φτιαχτό παράδειγμα.', noticed: 'Τι δεν πάει καλά', where: 'Πού οδηγεί', now: 'Τι να κάνεις τώρα', late: 'Το άνοιξα ήδη ή έδωσα κάτι', reply: 'Απάντηση για όποιον στο έστειλε', copy: 'Αντιγραφή απάντησης', copied: 'Αντιγράφηκε.', noCopy: 'Ο browser δεν άφησε τη σελίδα να αντιγράψει. Σημείωσε το κείμενο και αντίγραψέ το.', whole: 'Το μήνυμα', look: 'Ψάξε το και αλλού', words: 'Τι να ψάξεις', go: 'Οι λέξεις πάνε στο Google μόνο όταν πατήσεις κάποιο κουμπί.',
    scam: 'Σημάδια απάτης', rumour: 'Σημάδια φήμης', limits: 'Η σελίδα συγκρίνει λέξεις και διευθύνσεις. Δεν καταλαβαίνει την ιστορία, δεν διαβάζει εικόνες και δεν ανοίγει κανένα link. Πολλά αληθινά μηνύματα έχουν ένα από αυτά τα σημάδια, και ένα προσεγμένο ψέμα δεν έχει κανένα.', known: n => `Ποιανού τις διευθύνσεις ξέρει (${n})`, failed: e => `Η λίστα με τα sites δεν φορτώθηκε (${e}), οπότε ένα link προς κάποιο από αυτά δεν θα έχει το όνομά του εδώ.`, example: 'ΕΛΤΑ: Το δέμα σας δεν παραδόθηκε. Πληρώστε 1,99 € για έξοδα αποθήκευσης εντός 24 ωρών, αλλιώς θα επιστραφεί: https://elta-parcel.example/pay' },
};
const KEY = 'greece-news-sites:lang', from = (s, k) => { try { return s().getItem(k); } catch { return null; } };
let lang = 'en', rows = [], failed = '', shown = null, own = ''; try { lang = JSON.parse(from(() => localStorage, KEY)); } catch { /* another program wrote there */ } if (!T[lang]) lang = /^el\b/i.test(navigator.language || '') ? 'el' : 'en';
const t = k => T[lang][k], el = () => lang === 'el', up = s => s.charAt(0).toUpperCase() + s.slice(1), quoted = s => (el() ? `«${s}»` : `“${s}”`), examples = () => Object.values(T).map(x => x.example), out = (name, href, look = 'btn') => h('a', { class: look, href, target: '_blank', rel: 'noopener' }, name);
const copy = async s => { try { await navigator.clipboard.writeText(s); toast(t('copied')); } catch { toast(t('noCopy'), 6000); } };

/** The message as it was pasted, with what was noticed marked in it. */
function marked(j) {
  const bad = addresses(j, false).filter(a => a.bad), at = [...j.marks.flatMap(m => m.at), ...bad.map(a => { const i = j.text.indexOf(a.said); return [i, i + a.said.length]; }).filter(x => x[0] >= 0)].sort((a, b) => a[0] - b[0] || b[1] - a[1]), l = []; let end = 0;
  for (const [a, b] of at) { if (b <= end) continue; const i = Math.max(a, end); l.push(j.text.slice(end, i), h('mark', {}, j.text.slice(i, b))); end = b; } return h('p', { class: 'said' }, l, j.text.slice(end));
}
function draw(jump = false) {
  const text = $('#text').value, j = judge(text, rows), box = $('#result'); $('#clear').hidden = !text; $('#sample').hidden = Boolean(text.trim()); shown = j.kind ? text : null; box.hidden = $('#search').hidden = !j.kind; if (!j.kind) return;
  const [lead, note] = verdict(j, el()), to = addresses(j, el()), todo = steps(j, el()), back = answer(j, el());
  fill(box, h('h2', { tabindex: -1 }, lead), examples().includes(text.trim()) && h('p', { class: 'small' }, t('made')), h('p', { class: 'lead' }, note), h('div', { class: 'seen' }, h('div', { class: 'stack' },
    j.marks.length > 0 && h('div', {}, h('h3', {}, t('noticed')), h('ul', { class: 'found' }, j.marks.map(m => h('li', {}, h('b', {}, m.said.map(quoted).join(', ')), ' ', MARKS[m.id].why[el() ? 1 : 0])))),
    to.length > 0 && h('div', {}, h('h3', {}, t('where')), h('ul', { class: 'found' }, to.map(a => h('li', {}, h('b', {}, a.said.length > 70 ? `${a.said.slice(0, 68)}…` : a.said), ' ', a.line))), failed && h('p', { class: 'small' }, t('failed')(failed))),
    todo.length > 0 && h('div', {}, h('h3', {}, t('now')), h(todo.length > 1 ? 'ol' : 'ul', { class: todo.length > 1 ? null : 'found' }, todo.map(([say, name, href]) => h('li', {}, say, href && [' ', out(name, href, '')])))),
    ['trap', 'odd'].includes(j.kind) && h('details', {}, h('summary', {}, t('late')), h('ul', {}, late(el()).map(x => h('li', {}, x))))),
  h('div', { class: 'stack' }, h('div', { class: 'panel' }, h('h3', {}, t('whole')), marked(j)), back && h('div', { class: 'panel' }, h('h3', {}, t('reply')), h('p', { class: 'said' }, back), h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => copy(back) }, t('copy')))))));
  const ask = own || query(j); look(ask, !ask); if (jump) { box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); $('h2', box).focus({ preventScroll: true }); }
}
/** The words to search for, which somebody may change, and the places to search. */
function look(words, not) {
  $('#search').hidden = not; const go = h('div', { class: 'row' }), links = w => fill(go, searches(w, el()).map(([name, href]) => out(name, href)));
  fill($('#search'), h('h2', {}, t('look')), h('div', { class: 'stack' }, h('label', { class: 'f' }, t('words'), h('input', { type: 'text', value: words, maxlength: 160, autocomplete: 'off', oninput: e => { own = e.target.value; links(own); } })), go, h('p', { class: 'small' }, t('go')))); links(words);
}
function words() {
  document.documentElement.lang = lang; for (const n of $$('[data-t]')) n.textContent = t(n.dataset.t); for (const n of $$('[data-aria]')) n.setAttribute('aria-label', t(n.dataset.aria)); $('#lang').textContent = el() ? 'English' : 'Ελληνικά'; $('#lang').lang = el() ? 'en' : 'el'; $('#text').placeholder = t('hint'); document.title = t('title');
  const list = news => h('ul', {}, Object.values(MARKS).filter(m => Boolean(m.news) === news).map(m => h('li', {}, up(m.brief[el() ? 1 : 0]))));
  fill($('#marks'), h('h2', {}, t('tMarks')), h('p', {}, t('limits')), h('div', { class: 'both' }, h('div', {}, h('h3', {}, t('scam')), list(false)), h('div', {}, h('h3', {}, t('rumour')), list(true))), h('details', {}, h('summary', {}, t('known')(SENDERS.length)), h('ul', { class: 'own' }, SENDERS.map(s => h('li', {}, `${up(s.name[el() ? 1 : 0])}: ${s.own.join(', ')}`)))));
  if (shown !== null) draw();
}
$('#lang').addEventListener('click', () => { const was = T[lang].example; lang = el() ? 'en' : 'el'; try { localStorage.setItem(KEY, JSON.stringify(lang)); } catch { /* only this visit */ } if ($('#text').value === was) { $('#text').value = t('example'); own = ''; } words(); });
$('#form').addEventListener('submit', e => { e.preventDefault(); own = ''; if (!$('#text').value.trim()) { toast(t('empty')); return $('#text').focus(); } draw(true); $('#text').blur(); });
$('#text').addEventListener('input', () => { own = ''; $('#clear').hidden = !$('#text').value; $('#sample').hidden = Boolean($('#text').value.trim()); });
$('#text').addEventListener('paste', () => setTimeout(() => { own = ''; draw(); }));
$('#sample').addEventListener('click', () => { $('#text').value = t('example'); own = ''; draw(true); });
$('#clear').addEventListener('click', () => { $('#text').value = ''; own = ''; draw(); $('#text').focus(); });
// A message that was pasted on the first page comes along in this tab only, once.
const handed = from(() => sessionStorage, HANDED); if (handed) { $('#text').value = handed.slice(0, 8000); try { sessionStorage.removeItem(HANDED); } catch { /* it stays until the tab closes */ } }
words(); if (handed) draw(true);
try { rows = ranked(await loadData('greek-news/index.json')); } catch (e) { failed = e.message; } if (shown !== null) draw();
