// "Ask from Claude": how to connect the program in mcp.mjs, what Claude can ask, and the exact text that it gets.
import { h, fill } from '../assets/lib/dom.js';
import { command } from '../assets/lib/command.js';
import { asker } from './ask.js';

const RUN = 'node "$PWD/theoko.github.io/supportbot/mcp.mjs"', away = { target: '_blank', rel: 'noopener noreferrer' };
const DESKTOP = JSON.stringify({ mcpServers: { supportbot: { command: 'node', args: ['/the/folder/theoko.github.io/supportbot/mcp.mjs'] } } }, null, 2);
/** first() gives the documentation of FastAPI, question() what stands in the form at that moment. */
export function claudePage(box, first, question) {
  const ask = asker({ first }), out = h('div', { 'aria-live': 'polite' }), try_ = async () => { const q = question(); let t; try { t = await ask.run('ask_the_docs', { question: q }); } catch (e) { t = e.message; } fill(out, h('p', { class: 'muted small' }, `For “${q}”:`), h('pre', { tabindex: 0, style: 'white-space:pre-wrap;overflow-wrap:anywhere' }, t)); };
  fill(box, h('h2', {}, 'Ask from Claude'), h('p', { class: 'muted' }, 'Claude can ask supportbot by itself while it writes code. It gets the parts of the documentation that you see here, word for word, with the links to name them by.'),
    h('div', { class: 'panel stack' }, h('h3', {}, 'Connect it'), h('p', {}, 'You need ', h('a', { href: 'https://nodejs.org/', ...away }, 'Node.js'), ' 22.7 or newer and git. There is no account and no key.'),
      h('p', {}, h('b', {}, '1. Download the code')), command('git clone --depth 1 https://github.com/theoko/theoko.github.io'), h('p', {}, h('b', {}, '2. Tell Claude Code about it, from the same folder')), command(`claude mcp add --scope user supportbot -- ${RUN}`),
      h('details', {}, h('summary', {}, 'With the docs of your own project'), h('p', { class: 'small muted' }, 'Write one or more folders behind it, with their full path. Markdown, PDF, Word, PowerPoint, Excel, OpenDocument, EPUB and web pages are read, and Claude can name the page of a PDF. Only these are read, and they are not sent anywhere but to Claude, as far as they answer.'), command(`claude mcp add --scope user supportbot -- ${RUN} "$HOME/work/my-project/docs"`)),
      h('details', {}, h('summary', {}, 'In Claude Desktop instead'), h('p', { class: 'small muted' }, 'Open Settings, Developer, Edit Config, and add this with the full path of the folder. Then start Claude again.'), command(DESKTOP)),
      h('p', {}, h('b', {}, '3. Ask as usual')), h('ul', {}, ['How do I limit the size of uploads in FastAPI? Ask supportbot and name the page.', 'Read the docs of pallets/flask/docs with supportbot and tell me how to register a blueprint.', 'Does our documentation say how to restore a backup? Ask supportbot.', 'How long is the guarantee? Look in the manuals with supportbot and name the page.'].map(x => h('li', {}, x))),
      h('p', { class: 'small muted' }, 'The program runs on your computer, opens no port and writes nothing. FastAPI’s documentation comes with it. Another repository is downloaded from GitHub when Claude asks for it, which GitHub allows about 60 times an hour, and is kept for an hour.')),
    h('div', { class: 'panel stack' }, h('h3', {}, 'What Claude can ask'), h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Tool'), h('th', {}, 'What it does'))), h('tbody', {}, ask.tools.map(t => h('tr', {}, h('td', { class: 'mono small' }, t.name), h('td', {}, t.description))))))),
    h('div', { class: 'panel stack' }, h('h3', {}, 'Try it here'), h('p', { class: 'muted' }, 'This runs the tool ask_the_docs in your browser for the question in the form.'), h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: try_ }, 'Show what Claude gets')), out));
}
