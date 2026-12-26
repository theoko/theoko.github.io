// The page "Ask from Claude" of Argus: how to connect the program in mcp.mjs, what Claude can ask, and the exact text that it gets.
import { h, fill } from '../assets/lib/dom.js';
import { command } from '../assets/lib/command.js';
import { AskError } from '../assets/lib/tools.js';
import { TOOLS, asker } from './ask.js';
import { read } from './manifest.js';

const ask = asker(), DESKTOP = JSON.stringify({ mcpServers: { argus: { command: 'node', args: ['/the/folder/theoko.github.io/argus/mcp.mjs'] } } }, null, 2);
/** manifest: the text of the subject to try it with. */
export function claudePage(box, manifest) {
  const part = (name, ...kids) => h('section', { class: 'qa' }, h('h2', {}, name), h('div', {}, kids)), out = h('pre', { class: 'said', hidden: true }), told = h('p', { class: 'row small muted', role: 'status' }), go = h('button', { class: 'btn', type: 'button', onclick: async () => {
    go.disabled = true; fill(told, h('span', { class: 'spin' }), 'Asking the sources'); let text; try { text = await ask.run('run_manifest', { manifest }); } catch (e) { text = e.message; if (!(e instanceof AskError)) console.error(e); }
    go.disabled = false; fill(told, `Claude gets these ${text.length.toLocaleString('en-US')} characters:`); out.textContent = text; out.hidden = false;
  } }, 'Show what Claude gets');
  fill(box, part('Connect it', h('p', {}, 'You need ', h('a', { href: 'https://nodejs.org/', target: '_blank', rel: 'noopener noreferrer' }, 'Node.js'), ' 22.7 or newer and git. There is no account and no key.'),
    h('h3', {}, '1. Download the code'), command('git clone --depth 1 https://github.com/theoko/theoko.github.io'),
    h('h3', {}, '2. Tell Claude Code about it, from the same folder'), command('claude mcp add --scope user argus -- node "$PWD/theoko.github.io/argus/mcp.mjs"'),
    h('details', {}, h('summary', {}, 'In Claude Desktop instead'), h('div', { class: 'stack' }, h('p', {}, 'Open Settings, Developer, Edit Config, and add this with the full path of the folder. Then start Claude again.'), command(DESKTOP))),
    h('h3', {}, '3. Ask as usual'), h('ul', { class: 'news' }, ['What is new about vector databases this month? Use Argus.', 'Is anyone still working on federated learning, and who? Use Argus.', 'Find open source tools for reading PDF tables with Argus, and compare the best three.', 'What did Geoffrey Hinton write from 2010 to 2015? Use Argus.'].map(x => h('li', {}, x))),
    h('p', { class: 'small muted' }, 'The program runs on your computer, opens no port and writes nothing. It sends the phrases straight to the sources and never opens the pages that it finds. Claude sees the results.')),
  part('What Claude can ask', h('dl', { class: 'sources' }, TOOLS.map(t => h('div', {}, h('dt', {}, t.title, h('code', { class: 'mono small' }, t.name)), h('dd', {}, t.description))))),
  part('Try it here', h('p', {}, `Search for “${read(manifest).manifest.name}” in your browser, and read exactly what Claude gets.`), h('div', { class: 'row' }, go), told, out));
}
