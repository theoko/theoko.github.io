// What the page answers to a question, between the field and the names, and what it says when no site fits.
import { h } from '../assets/lib/dom.js';
import { dataTable } from '../assets/lib/table.js';
import { hostOf } from './logic.js';

const button = (text, onclick, look = 'btn') => h('button', { class: look, type: 'button', onclick }, text);
/** r is what say() of ask.js gives. `show(list)` opens the page of one site or puts several next to each other, `write(text)` writes in the field, `lookup(address)` looks an address up in the whole report. */
export function answerBox(r, { el, show, write, lookup }) {
  const t = (en, gr) => (el ? gr : en), [lead, ...more] = r.lines;
  return [h('p', { class: 'lead' }, lead), more.length > 0 && h('p', {}, more.join(' ')), r.table && dataTable(r.table.head.map((name, i) => ({ h: name || t('Which', 'Ποιο'), v: x => x[i], c: x => (typeof x[i] === 'number' ? x[i].toLocaleString(el ? 'el-GR' : 'en-US') : x[i]), r: typeof r.table.list[0][i] === 'number' })), r.table.list), (r.picks.length > 0 || r.changed || r.counted || r.saved || r.look || r.links || r.wider.length > 0) && h('div', { class: 'row' },
    r.picks.length > 0 && button(r.picks.length > 1 ? t('See them next to each other', 'Δες τα δίπλα δίπλα') : t('See its two years', 'Δες τα δύο χρόνια του'), () => show(r.picks)), r.changed && h('a', { class: 'btn', href: '#changed' }, t('See by how much', 'Δες πόσο')), r.counted && h('a', { class: 'btn', href: '#counted' }, t('How it is counted', 'Πώς μετριέται')),
    r.look && button(t(`Look up ${r.look}`, `Ψάξε το ${r.look}`), () => lookup(r.look)), r.saved && h('a', { class: 'btn', href: '#list' }, t('To the list', 'Στη λίστα')),
    r.links?.map(([name, at]) => h('a', { class: 'btn', href: at, rel: 'noopener' }, name)), r.wider.map(([name, n]) => button(`${name}, ${t('all', 'όλα')} (${n})`, () => write(name))))];
}
/** No site fits: names close to what was written, and the whole report for an address. */
export function nothing(text, near, { el, write, lookup }) {
  const t = (en, gr) => (el ? gr : en), site = /\.[a-z]{2,}$/i.test(text.trim()) && hostOf(text);
  return h('div', { class: 'empty', lang: el ? 'el' : null }, h('p', {}, t('No site fits.', 'Κανένα site δεν ταιριάζει.'), ' ', near.length ? t('Did you mean one of these?', 'Μήπως εννοείς κάποιο από αυτά;') : site ? t('The list has news sites only. The whole report has the others too, if enough people in Greece opened them.', 'Η λίστα έχει μόνο ειδησεογραφικά sites. Η πλήρης έκθεση έχει και τα άλλα, αν τα άνοιξαν αρκετοί στην Ελλάδα.') : t('Write the name of a site, a place or one of the subjects, or look an address up in the whole report.', 'Γράψε το όνομα ενός site, μια περιοχή ή ένα από τα θέματα, ή ψάξε μια διεύθυνση στην πλήρη έκθεση.')),
    h('div', { class: 'row' }, near.map(r => button(r.name, () => write(r.name))), site ? button(t(`Look up ${site}`, `Ψάξε το ${site}`), () => lookup(site)) : h('a', { class: 'btn', href: '#lookup' }, t('Look up any site', 'Ψάξε όποιο site θέλεις'))));
}
