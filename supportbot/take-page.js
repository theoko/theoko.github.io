// "Take it with you": the form that saves a documentation and its bot as one file, a look at the result, and the lines for another page.
import { $, download, fill, h, toast } from '../assets/lib/dom.js';
import { command } from '../assets/lib/command.js';
import { PARTS, bundle, fileName, inCorner, inPage, pack, slim } from './take.js';

const read = async address => { const r = await fetch(address, { signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(`the server answered ${r.status}`); return r.text(); };
const FROM = { 'dom.js': import.meta.resolve('../assets/lib/dom.js'), 'answer.js': import.meta.resolve('./answer.js'), 'alike.js': import.meta.resolve('../assets/lib/alike.js'), 'everyday.js': import.meta.resolve('./everyday.js'), 'find.js': import.meta.resolve('./find.js'), 'greek.js': import.meta.resolve('./greek.js'), 'bot.js': import.meta.resolve('./bot.js') };
let parts = null; const load = () => (parts ||= Promise.all([Promise.all(PARTS.map(async p => [p, await read(FROM[p])])), read($('link[rel=stylesheet][href*="app.css"]').href)]).then(([files, css]) => ({ code: bundle(files), css: [css, ...[...document.querySelectorAll('style:not([data-fonts])')].map(s => s.textContent)].join('\n') })).catch(e => { parts = null; throw e; }));
const size = n => (n < 1e6 ? `${Math.max(1, Math.round(n / 1000))} KB` : `${(n / 1e6).toFixed(1)} MB`);

/** `d` is the documentation on the page: { name, about, all, link, greek, everyday, repo, licence: { note, file }, questions }. */
export function takePage(box, d) {
  const name = h('input', { value: `Ask ${d.name}`.slice(0, 80), maxlength: 80 }), contact = h('input', { placeholder: 'help@example.com', maxlength: 200, autocapitalize: 'off', spellcheck: 'false' }), asked = h('textarea', { rows: 3, maxlength: 600, value: d.questions.join('\n') }), out = h('div', { class: 'stack', 'aria-live': 'polite' }), lang = d.greek ? 'el' : 'en'; if (d.greek) name.value = d.name;
  const make = async () => { const p = await load(), title = name.value.trim() || d.name, html = pack({ name: title, lang, about: d.about, note: d.licence?.note || '', contact: contact.value.trim(), questions: asked.value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 6), everyday: d.everyday, sections: slim(d.all, d.link) }, { ...p, legal: d.licence ? await read(d.licence.file) : '' }); return { title, html, file: fileName(title) }; };
  const show = async () => {
    const { title, html, file } = await make(), frame = h('iframe', { title: `${title}, as it will look`, sandbox: 'allow-scripts allow-popups', style: 'width:100%;height:620px;border:1px solid var(--line2);border-radius:14px;background:var(--bg)' }); frame.srcdoc = html;
    fill(out, h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: () => download(file, html, 'text/html') }, `Save ${file}`), h('span', { class: 'muted small' }, size(new Blob([html]).size))), frame,
      h('h3', {}, 'Put it into a page of yours'), h('p', { class: 'small muted' }, 'Upload the file next to the page, then write one of these into it.'), h('p', { class: 'small' }, 'As a part of the page:'), command(inPage(file, title)), h('p', { class: 'small' }, 'Behind a button in the corner:'), command(inCorner(file, title, lang)));
  };
  fill(box, h('h2', {}, 'Take it with you'), h('p', { class: 'muted' }, `${d.name} and the bot that answers from it, saved as one file. It opens with a double click, works without internet, and can stand on any site. It has no server, no key and no cost, and what people ask stays on their device.`),
    h('form', { class: 'panel fields', onsubmit: e => { e.preventDefault(); show().catch(x => { fill(out, h('div', { class: 'note bad' }, `The file was not made: ${x.message}.`)); }); } }, h('label', { class: 'f' }, 'Name', name), h('label', { class: 'f' }, 'Where a person answers when the docs do not: an e-mail, a telephone number or a page. Leave it empty for none.', contact), h('label', { class: 'f' }, 'Questions to begin with, one a line', asked), h('button', { class: 'btn primary' }, 'Make it')),
    h('div', { class: 'note' }, 'The whole text is inside the file, so whoever gets the file can read all of it. ', d.licence ? 'The licence of the text is written below the answers.' : d.repo ? 'The text belongs to its authors: look at the licence of the repository before you publish it.' : 'Look for private things in your documents before you publish it.'), out);
  load().catch(() => {});
}
