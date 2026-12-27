// "Ask from Claude": how to connect the program in mcp.mjs, what Claude can ask, and the exact text that it gets.
import { h, fill } from '../assets/lib/dom.js';
import { command } from '../assets/lib/command.js';
import { asker } from './ask.js';

const RUN = 'node "$PWD/theoko.github.io/supportbot/mcp.mjs"', away = { target: '_blank', rel: 'noopener noreferrer' };
const DESKTOP = JSON.stringify({ mcpServers: { supportbot: { command: 'node', args: ['/the/folder/theoko.github.io/supportbot/mcp.mjs'] } } }, null, 2);
/** first() gives the documentation of FastAPI, question() what stands in the form at that moment. */
export function claudePage(box, first, question) {
  const ask = asker({ first }), out = h('div', { 'aria-live': 'polite' }), about = h('input', { value: question(), maxlength: 300, 'aria-label': 'Question', autocomplete: 'off', enterkeyhint: 'search' }), try_ = async e => { e.preventDefault(); let t; try { t = await ask.run('ask_the_docs', { question: about.value.trim() }); } catch (x) { t = x.message; } fill(out, h('pre', { tabindex: 0 }, t)); };
  const band = (title, about, ...kids) => h('section', { class: 'band' }, h('div', {}, h('h2', {}, title), h('p', {}, about)), ...kids);
  fill(box, h('header', { class: 'hello' }, h('h1', { tabindex: -1 }, 'Ask from ', h('i', {}, 'Claude.')), h('p', { class: 'sub' }, 'Claude can ask supportbot by itself while it works. It gets the parts of the documentation that you see here, word for word, with the links to name them by.')),
    band('Connect it', ['You need ', h('a', { href: 'https://nodejs.org/', ...away }, 'Node.js'), ' 22.7 or newer and git. There is no account and no key.'], h('ol', { class: 'steps' },
      h('li', {}, h('p', {}, 'Download the code.'), command('git clone --depth 1 https://github.com/theoko/theoko.github.io')),
      h('li', {}, h('p', {}, 'Tell Claude Code about it, from the same folder.'), command(`claude mcp add --scope user supportbot -- ${RUN}`),
        h('details', {}, h('summary', {}, 'With the documents of your own project'), h('div', { class: 'stack' }, h('p', { class: 'small muted' }, 'Write one or more folders behind it, with their full path. Markdown, reStructuredText, AsciiDoc, Jupyter, PDF, Word, PowerPoint, Excel, OpenDocument, EPUB and web pages are read, and Claude can name the page of a PDF. Only these are read, and they are not sent anywhere but to Claude, as far as they answer.'), command(`claude mcp add --scope user supportbot -- ${RUN} "$HOME/work/my-project/docs"`))),
        h('details', {}, h('summary', {}, 'In Claude Desktop instead'), h('div', { class: 'stack' }, h('p', { class: 'small muted' }, 'Open Settings, Developer, Edit Config, and add this with the full path of the folder. Then start Claude again.'), command(DESKTOP)))),
      h('li', {}, h('p', {}, 'Ask as usual. For example:'), h('ul', {}, ['How do I limit the size of uploads in FastAPI? Ask supportbot and name the page.', 'Read the docs of pallets/flask/docs with supportbot and tell me how to register a blueprint.', 'Does our documentation say how to restore a backup? Ask supportbot.', 'How long is the guarantee? Look in the manuals with supportbot and name the page.', 'List all deadlines and amounts in this contract with supportbot, with the page of each.', 'I am about to sign the lease in this folder. Look it over with supportbot and tell me what to ask.'].map(x => h('li', {}, x))),
        h('p', { class: 'small muted' }, 'The program runs on your computer, opens no port and writes nothing. FastAPI’s documentation comes with it. Another repository is downloaded from GitHub when Claude asks for it, which GitHub allows about 60 times an hour, and is kept for an hour.')))),
    band('Try it here', 'The tool ask_the_docs, running in this page. What you see is the exact text that Claude gets.', h('div', {}, h('form', { class: 'ask1', onsubmit: try_ }, about, h('button', { class: 'btn primary' }, 'Show it')), out)),
    band('What Claude can ask', 'Five tools. Claude chooses between them by these descriptions.', h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Tool'), h('th', {}, 'What it does'))), h('tbody', {}, ask.tools.map(t => h('tr', {}, h('td', { class: 'mono small' }, t.name), h('td', {}, t.description))))))));
}
