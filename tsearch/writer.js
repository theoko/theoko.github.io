// The language model that Chrome keeps on the device writes one answer from numbered sentences. Nothing leaves the browser for it. Other browsers show the sentences alone.
import { h, fill, safeUrl } from '../assets/lib/dom.js';
import { cited, sound } from './ties.js';

const ext = { target: '_blank', rel: 'noopener' }, EN = { expectedInputs: [{ type: 'text', languages: ['en'] }], expectedOutputs: [{ type: 'text', languages: ['en'] }] };
/** A link to the place of a sentence: { part, page: { title, url } }. */
export const place = (s, text) => h('a', { href: safeUrl(s.page.url + (s.part ? '#' + encodeURIComponent(s.part.replace(/ /g, '_')) : '')), title: s.page.title, class: 'ov-cite', ...ext }, text);
/** A sentence with its number on the list. */
export const quoted = (s, list) => h('p', {}, s.s, place(s, list.findIndex(e => e.s === s.s) + 1));
/** 'available', 'downloadable', 'downloading' or '' where there is none. */
export const model = async () => { try { const a = await globalThis.LanguageModel?.availability(EN); return a && a !== 'unavailable' ? a : ''; } catch { return ''; } };
/** Lets the model write. `down` hears how much of it is downloaded, 0 to 1, and `most` is where it is stopped. */
export async function write(rules, prompt, down = () => {}, most = 1600) {
  const s = await LanguageModel.create({ initialPrompts: [{ role: 'system', content: rules }], ...EN, monitor: m => m.addEventListener('downloadprogress', e => down(e.loaded)) });
  try { let text = ''; for await (const x of s.promptStreaming(prompt)) { text = x.startsWith(text) && text ? x : text + x; if (text.length > most) break; } return text.trim(); } finally { s.destroy(); }
}
/** A place that stays empty until there is an answer. list: the numbered sentences, where `told` marks the ones that pass on a claim. more: words that the answer may use without a source, such as the question. */
export function writer({ rules, prompt, list, more = '', live = () => true, el = false }) {
  const say = (en, gr) => (el ? gr : en);
  const box = h('div', { class: 'ov-part', hidden: true }), text = h('p', { 'aria-live': 'polite' }), note = h('p', { class: 'ov-note', lang: el ? 'el' : null });
  const run = async loads => {
    box.hidden = false; fill(box, text, note); fill(note, say('The model in your browser is writing…', 'Γράφει το μοντέλο που έχει ο browser σου…'));
    try {
      const s = await write(rules, prompt, p => live() && loads && fill(note, say(`Chrome is downloading its model: ${Math.round(p * 100)}%`, `Το Chrome κατεβάζει το μοντέλο του: ${Math.round(p * 100)}%`))); if (!live()) return; if (/\bNO ANSWER\b/.test(s) || !sound(s, list, more)) throw new Error('not from the sentences');
      fill(text, cited(s, list.length).map(c => (typeof c === 'number' ? place(list[c - 1], c) : c))); fill(note, say('Written by the language model in your browser, from the numbered sentences below and nothing else', 'Το έγραψε στα αγγλικά το γλωσσικό μοντέλο του browser σου, μόνο από τις αριθμημένες προτάσεις πιο κάτω'), list.some(x => x.told) && say(', without the ones that pass on what somebody claims', ', χωρίς όσες μεταφέρουν τα λόγια κάποιου'), say('. It can be wrong, so check the sources.', '. Μπορεί να κάνει λάθος, γι’ αυτό δες τις πηγές.'));
    } catch { fill(box); box.hidden = true; }
  };
  model().then(kind => { if (!live() || !kind) return; if (kind === 'available') return run(false); box.hidden = false; fill(box, h('button', { class: 'linkish', type: 'button', onclick: () => run(true) }, say('Write it as one answer', 'Γράψ’ το σε μία απάντηση')), h('span', { class: 'ov-note' }, say(' with Chrome’s own model. Chrome downloads it once, a few gigabytes, and runs it on this device.', ' στα αγγλικά, με το μοντέλο του Chrome. Το Chrome το κατεβάζει μία φορά, λίγα gigabyte, και το τρέχει σε αυτή τη συσκευή.'))); });
  return box;
}
