// The section "Ask from Claude" of Argus: how to connect the program in mcp.mjs, what Claude can ask, and the exact text that it gets.
import { h, fill } from '../assets/lib/dom.js';
import { AskError } from '../assets/lib/tools.js';
import { TOOLS, asker } from './ask.js';

/** A command with a button that copies it. Where copying is not allowed, the text gets selected instead. */
function command(s) {
  const code = h('pre', { tabindex: 0 }, s), b = h('button', { class: 'btn sm', type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(s); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren(code); b.textContent = 'Selected'; } setTimeout(() => { b.textContent = 'Copy'; }, 1600); } }, 'Copy');
  return h('div', { class: 'stack' }, code, h('div', { class: 'row' }, b));
}
const DESKTOP = JSON.stringify({ mcpServers: { argus: { command: 'node', args: ['/the/folder/theoko.github.io/argus/mcp.mjs'] } } }, null, 2);
/** subject() gives the manifest that is in the form at that moment. */
export function claudePage(box, subject) {
  const ask = asker(), out = h('div', { 'aria-live': 'polite' }), go = h('button', { class: 'btn', type: 'button', onclick: async () => {
    go.disabled = true; fill(out, h('div', { class: 'row' }, h('span', { class: 'spin' }), 'Asking the sources')); let text; try { text = await ask.run('run_manifest', { manifest: subject() }); } catch (e) { text = e.message; if (!(e instanceof AskError)) console.error(e); } finally { go.disabled = false; } fill(out, h('pre', { tabindex: 0, style: 'white-space:pre-wrap;overflow-wrap:anywhere' }, text));
  } }, 'Show what Claude gets');
  fill(box, h('p', { class: 'muted' }, 'Claude can search with Argus by itself. It asks the same sources, gets the same order, reads the texts and tells you what matters.'),
    h('div', { class: 'panel stack' }, h('h2', {}, 'Connect it'), h('p', {}, 'You need ', h('a', { href: 'https://nodejs.org/', target: '_blank', rel: 'noopener noreferrer' }, 'Node.js'), ' 22.7 or newer and git. There is no account and no key.'),
      h('h3', {}, '1. Download the code'), command('git clone --depth 1 https://github.com/theoko/theoko.github.io'), h('h3', {}, '2. Tell Claude Code about it, from the same folder'), command('claude mcp add --scope user argus -- node "$PWD/theoko.github.io/argus/mcp.mjs"'),
      h('details', {}, h('summary', {}, 'In Claude Desktop instead'), h('p', { class: 'small muted' }, 'Open Settings, Developer, Edit Config, and add this with the full path of the folder. Then start Claude again.'), command(DESKTOP)),
      h('h3', {}, '3. Ask as usual'), h('ul', {}, ['What is new about vector databases this month? Use Argus.', 'Is anyone still working on federated learning, and who? Use Argus.', 'Find open source tools for reading PDF tables with Argus, and compare the best three.'].map(x => h('li', {}, x))),
      h('p', { class: 'small muted' }, 'The program runs on your computer, opens no port and writes nothing. It sends the phrases straight to the sources and never opens the pages that it finds. Claude sees the results.')),
    h('div', { class: 'panel stack' }, h('h2', {}, 'What Claude can ask'), h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Tool'), h('th', {}, 'What it does'))), h('tbody', {}, TOOLS.map(t => h('tr', {}, h('td', { class: 'mono small' }, t.name), h('td', {}, t.description))))))),
    h('div', { class: 'panel stack' }, h('h2', {}, 'Try it here'), h('p', { class: 'muted' }, 'This runs the tool run_manifest in your browser for the subject that is in the form.'), h('div', { class: 'row' }, go), out));
}
