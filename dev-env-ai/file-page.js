// Draws what file-tell.js says about a configuration file: what to put right, how to use it, and every line with its meaning.
import { h } from '../assets/lib/dom.js';
import { command } from './command-sign.js'; import { tellFile } from './file-tell.js';

/** A text of the explanation: what stands between ‹ and › was written in the file. */
const said = s => s.split(/‹([^›]*)›/).map((x, i) => (i % 2 ? h('code', {}, x) : x)), ends = s => s.replace(/[^.!?;:…]$/, '$&.');
const raw = s => h('pre', { class: 'lines' }, s.split('\n').map(l => h('span', { class: 'raw' }, l)));
/**
 * text: the file. facts: { name, lines, today, kind }. el: in Greek. copy(text, el) copies, explain(command) opens the page that explains one command, other() changes the language.
 * Returns { r, kids }: what was found, and the elements to show, or null for a text that is none of the three kinds.
 */
export function paper(text, facts, { el, copy, explain, other }) {
  const r = tellFile(text, facts); if (!r) return null; const I = el ? 1 : 0, L = (en, gr) => (el ? gr : en), lang = el ? 'el' : null, places = [];
  const btn = (label, onclick, look = ' sm', more) => h('button', { class: `btn${look}`, type: 'button', onclick, ...more }, label), copier = (s, what) => btn(L('Copy', 'Αντιγραφή'), () => copy(s, el), ' sm', { 'aria-label': `${L('Copy', 'Αντιγραφή')}: ${what.slice(0, 60)}` });
  const goTo = line => { const p = places.filter(x => x.from <= line).at(-1); if (!p) return; const b = p.box.closest('.body'); if (b && b.scrollHeight > b.clientHeight + 4) b.scrollTop += p.box.getBoundingClientRect().top - b.getBoundingClientRect().top - 8; else p.box.scrollIntoView({ block: 'start' }); p.box.querySelector('h2').focus({ preventScroll: true }); };
  const where = l => h('p', { class: 'small muted' }, l.length > 1 ? L('Lines ', 'Γραμμές ') : L('Line ', 'Γραμμή '), l.map((n, i) => [i ? ', ' : '', btn(String(n), () => goTo(n), ' link', { 'aria-label': L(`Go to line ${n}`, `Πήγαινε στη γραμμή ${n}`) })]));
  const point = w => h('div', { class: `note stack${w.level === 'stop' ? ' warn' : ''}` }, h('p', {}, said(ends(w.text[I]))), w.fix && h('div', { class: 'cmd' }, h('pre', {}, w.fix), copier(w.fix, w.fix.split('\n')[0])), where(w.lines || [w.line]));
  const stop = r.warns.filter(w => w.level === 'stop'), warn = r.warns.filter(w => w.level === 'warn'), tips = r.warns.filter(w => w.level === 'tip');
  const means = p => { const l = [...p.rows.map(x => ({ code: x.code, kids: said(ends(x.text[I])) })), ...(p.runs || []).map((c, i) => ({ code: c.code, kids: [i > 0 && c.join && `${c.join[I]}: `, said(ends(c.text[I])), word(c.code)] }))]; return l.length > 0 && h('dl', { class: 'means' }, l.map(x => [h('dt', {}, x.code), h('dd', {}, x.kids)])); };
  // A command with several words has an explanation of its own on the first page.
  const word = c => { const one = c.trim(); return one.length < 400 && !/\n/.test(one) && one.split(/\s+/).length > 2 && command(one)?.sure && [' ', btn(L('Word by word', 'Λέξη προς λέξη'), () => explain(one), ' link', { 'aria-label': `${L('Word by word', 'Λέξη προς λέξη')}: ${one.slice(0, 60)}` })]; };
  let group = ''; const parts = r.parts.map(p => {
    const head = p.head?.[I], label = p.label && !/^Runs$/.test(p.label[0]) ? p.label[I] : p.step ? L(`Step ${p.step}`, `Βήμα ${p.step}`) : ''; if (head) group = head; const box = h('section', { class: 'part', lang }, label && h('p', { class: 'small muted' }, p.step && group ? `${group}, ${label.toLowerCase()}` : label), h('header', {}, h('b', { 'aria-hidden': 'true' }, p.from), h('h2', { tabindex: '-1' }, head && [h('code', {}, head), ': '], said(p.title?.[I] || ''), p.cmd && word(p.cmd))), raw(p.code), means(p)); places.push({ from: p.from, box }); return box;
  });
  const some = (l, title) => l.length > 0 && h('article', {}, h('h2', {}, title), l.map(point)), n = r.warns.length;
  return { r, kids: [h('div', { class: 'words', lang }, h('h2', {}, said(r.title[I])), r.says.length > 0 && h('p', {}, said(r.says.map(s => s[I]).join(' '))), !n && r.parts.length > 0 && h('p', { class: 'muted' }, L('Nothing here looks wrong.', 'Τίποτα εδώ δεν φαίνεται λάθος.')), h('div', {}, btn(L('Στα ελληνικά', 'In English'), other, ' link', { lang: el ? 'en' : 'el' })),
    some(stop, L('Put this right first', 'Διόρθωσε πρώτα αυτά')), some(warn, L('Worth changing', 'Αξίζει να αλλάξουν')), tips.length > 0 && (stop.length + warn.length > 0 ? h('details', {}, h('summary', {}, L(`Smaller ideas: ${tips.length}`, `Μικρότερες ιδέες: ${tips.length}`)), h('div', { class: 'stack' }, tips.map(point))) : some(tips, L('Small ideas', 'Μικρές ιδέες'))),
    r.runs.length > 0 && h('article', {}, h('h2', {}, L('How to use it', 'Πώς το χρησιμοποιείς')), r.runs.map(x => [h('p', {}, said(ends(x.text[I]))), h('div', { class: 'cmd' }, h('pre', {}, x.code), copier(x.code, x.code.split('\n')[0]))])),
    r.parts.length > 0 && h('article', {}, h('h2', {}, L('Line by line', 'Γραμμή γραμμή')))),
    parts, h('p', { class: 'eg-of', lang }, L('The page goes by the words of the file and the manuals of Docker and GitHub. It builds and starts nothing, and it does not see the other files of the project.', 'Η σελίδα πηγαίνει με τις λέξεις του αρχείου και τα εγχειρίδια του Docker και του GitHub. Δεν χτίζει και δεν ξεκινά τίποτα, και δεν βλέπει τα άλλα αρχεία του project.'))] };
}
