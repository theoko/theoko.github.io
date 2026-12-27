// The report on one page, on the sheet where the lifted sentences lie otherwise. brief.js says what stands in it.
import { h, toast } from '../assets/lib/dom.js';
import { grid } from './ask-box.js';
import { overviewOf } from './subjects-box.js';
import { brief } from './brief.js';
import { marks } from './subjects.js';
import { marked } from './search.js';

const made = new WeakMap(), nf = (n, el) => n.toLocaleString(el ? 'el-GR' : 'en-US');
/** Worked out once for each report, for each language and for each report that it is held against. */
function worksOut(doc, el, old, fresh) { const k = `${el}`, all = made.get(doc) || new Map(), was = all.get(k); if (was && was.old === (old?.doc || null)) return was.b; const b = brief(doc, { el, old: old?.doc || null, fresh: old ? fresh() : [], known: overviewOf(doc, old?.doc || null) }); all.set(k, { b, old: old?.doc || null }); made.set(doc, all); return b; }

/** The page as text, for a mail or a note. `name` is the company with its period. */
export function asText(b, name) {
  const t = (en, gr) => (b.el ? gr : en), out = [name, '', ...b.tale]; if (b.parts) out.push(b.parts); if (b.rows) out.push('', ...b.rows.list.map(([line, now, was, by]) => `${line}: ${now}${was ? ` (${t('before', 'πριν')} ${was}${by ? `, ${by}` : ''})` : ''}`));
  if (b.what) out.push('', t('What it does', 'Τι κάνει'), `“${b.what.s}”`); for (const g of b.groups) out.push('', g.title, ...g.list.map(x => `- ${x.name ? `${x.name}: ` : ''}“${x.s}”${x.head ? ` (${x.head.split(' › ').at(-1)})` : ''}`));
  if (b.none.length) out.push('', `${t('It says there is none, or that all is well', 'Γράφει ότι δεν υπάρχει, ή ότι όλα είναι καλά')}: ${b.none.join('; ')}.`); if (b.silent.length) out.push('', `${t('No sentence was found about', 'Δεν βρέθηκε πρόταση για')}: ${b.silent.join('; ')}.`); return out.join('\n');
}

/** `old` is { doc, period } of the report before, `fresh` gives its new sentences, `open` opens a subject further down and `turn` draws the page in the other language. */
export function briefBox(doc, { name, el, own, old, fresh, open, turn }) {
  const b = worksOut(doc, el, old, fresh), t = (en, gr) => (el ? gr : en), said = x => h('p', { lang: 'en' }, (x.id ? marks(x.id, x.s) : marked(x.s, []).map(([s, k]) => [s, k && 'mark'])).map(([s, k]) => (k ? h(k === 'mark' ? 'mark' : 'u', {}, s) : s)));
  const item = x => h('div', { class: 'gone' }, x.name && h('h4', {}, x.name), said(x), h('small', {}, x.head.split(' › ').at(-1), x.more > 0 && h('span', { class: 'more' }, ' · ', h('button', { class: 'quiet', type: 'button', onclick: () => open(x.id) }, t(`${nf(x.more)} more about it`, `${nf(x.more, true)} ακόμα γι’ αυτό`))))), plain = b.tale.length || b.rows || b.groups.length;
  return h('div', { class: 'brief', lang: el ? 'el' : 'en' }, !own && h('p', { class: 'made-up' }, t('This filing is made up, and so is every number in it.', 'Αυτή η έκθεση είναι φτιαχτή, και κάθε αριθμός της.')),
    h('p', { class: 'whose' }, name), h('div', { class: 'over' }, h('h2', {}, t('The report on one page', 'Η έκθεση σε μία σελίδα')), h('button', { class: 'quiet', type: 'button', lang: el ? 'en' : 'el', onclick: turn }, el ? 'In English' : 'Στα ελληνικά')),
    !plain && h('p', {}, t('The page found no main lines in this text. Ask it something, or write a word that you look for.', 'Η σελίδα δεν βρήκε βασικές γραμμές σε αυτό το κείμενο. Ρώτα κάτι, ή γράψε μια λέξη που ψάχνεις.')),
    b.tale.map(s => h('p', { class: 'tale' }, s)), b.parts && h('p', { class: 'tale' }, b.parts), b.rows && [grid(b.rows.head, b.rows.list, t('Line', 'Γραμμή')), h('small', {}, b.from)], b.what && [h('h3', {}, t('What it does', 'Τι κάνει')), item({ ...b.what, id: '' })],
    b.groups.map(g => [h('h3', {}, g.title), g.list.map(item), g.of > g.list.length && h('p', {}, h('a', { href: '#since' }, t(`All ${nf(g.of)} new sentences`, `Και οι ${nf(g.of, true)} νέες προτάσεις`)))]),
    plain && (b.none.length || b.silent.length) ? [h('h3', {}, t('What was not found', 'Τι δεν βρέθηκε')), b.none.length > 0 && h('p', {}, `${t('It says there is none, or that all is well', 'Γράφει ότι δεν υπάρχει, ή ότι όλα είναι καλά')}: ${b.none.join('; ')}.`), b.silent.length > 0 && h('p', {}, `${t('No sentence about', 'Καμία πρόταση για')}: ${b.silent.join('; ')}.`)] : null,
    plain && h('p', { class: 'note' }, t('The page wrote the lines about numbers itself, from the tables. All else are sentences of the report, chosen by their words. It does not know what matters most, and it misses what is told in other words. Not advice.', 'Τις γραμμές με τους αριθμούς τις έγραψε η σελίδα, από τους πίνακες. Όλα τα άλλα είναι προτάσεις της έκθεσης, στα αγγλικά όπως γράφτηκαν, διαλεγμένες από τις λέξεις τους. Δεν ξέρει τι έχει τη μεγαλύτερη σημασία, και χάνει ό,τι λέγεται με άλλα λόγια. Δεν είναι συμβουλή.')),
    plain && h('p', { class: 'row noprint' }, h('button', { class: 'btn', type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(asText(b, name)); toast(t('Copied.', 'Αντιγράφηκε.')); } catch { toast(t('The browser did not let the page copy.', 'Ο browser δεν άφησε τη σελίδα να αντιγράψει.')); } } }, t('Copy as text', 'Αντιγραφή ως κείμενο')), h('button', { class: 'btn', type: 'button', onclick: () => print() }, t('Print', 'Εκτύπωση'))));
}
