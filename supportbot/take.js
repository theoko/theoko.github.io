// A documentation with the bot that answers from it, as one file: a page that works without a server and without a network. No DOM and no network here.

/** The modules of the saved page, each after those that it needs. */
export const PARTS = ['dom.js', 'answer.js', 'alike.js', 'everyday.js', 'find.js', 'facts.js', 'reply.js', 'whole.js', 'greek.js', 'bot.js'];
const IMPORT = /^import \{([^}]*)\} from '[^']*?([\w-]+\.js)';[ \t]*$/gm, NAMES = s => s.split(',').map(x => x.trim()).filter(Boolean).map(x => x.split(/\s+as\s+/)), room = file => '$' + file.replace(/\W/g, '_');
/**
 * Modules as one script. `files` is a list of [name, text], in an order in which every module comes after those that it imports; the last one is the page itself.
 * Each stands in a room of its own, because two of them may use one name for different things. Only named imports are understood.
 */
export function bundle(files) {
  const wanted = new Map(files.map(([f]) => [f, new Set()])), out = [];
  for (const [f, code] of files) { for (const [, names, from] of code.matchAll(IMPORT)) { if (!wanted.has(from)) throw new Error(`${f} needs ${from}`); for (const [n] of NAMES(names)) wanted.get(from).add(n); } if (/^import\b/m.test(code.replace(IMPORT, ''))) throw new Error(`${f} has an import that is not understood`); }
  files.forEach(([f, code], i) => { const body = code.replace(IMPORT, (m, names, from) => `const { ${NAMES(names).map(([a, b]) => (b ? `${a}: ${b}` : a)).join(', ')} } = ${room(from)};`).replace(/^export /gm, ''); out.push(i === files.length - 1 ? `{\n${body}\n}` : `const ${room(f)} = (() => {\n${body}\nreturn { ${[...wanted.get(f)].join(', ')} };\n})();`); }); return out.join('\n');
}
/** Sections as the page keeps them: what is needed to search and to show, with the address of each. */
export const slim = (sections, link = () => '') => sections.map(s => { const url = link(s); return { path: s.path, title: s.title, heading: s.heading, ...(url && !/^blob:/.test(url) ? { url } : {}), ...(s.page ? { page: s.page, named: s.named } : {}), ...(s.group ? { group: s.group } : {}), blocks: s.blocks.map(b => (b.lang ? [b.kind, b.text, b.lang] : [b.kind, b.text])) }; });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** The one rule of the page: nothing may be loaded or sent, only what stands in the file runs. */
const CLOSED = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'";
/** The file. `data` is { name, lang, about, note, contact, questions, everyday, sections }, `code` the script from bundle(), `css` the style, `legal` the licence of the text, which is kept in the file. */
export function pack(data, { code, css, legal = '' }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, c => (c === '\u2028' ? '\\u2028' : '\\u2029'));
  return `<!DOCTYPE html>\n${legal && `<!--\nThe text of the documentation in this file is under this licence:\n\n${legal.replace(/--+>?/g, '-').trim()}\n-->\n`}<html lang="${data.lang === 'el' ? 'el' : 'en'}">\n<head>\n<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${CLOSED}">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="robots" content="noindex">\n<title>${esc(data.name)}</title>\n<style>${css.replace(/<\/(?=style)/gi, '<\\/')}\nmain.bot{max-width:760px;padding-block:20px;display:flex;flex-direction:column;gap:16px}main.bot h1{font-size:clamp(28px,6vw,40px)}</style>\n</head>\n<body>\n<main class="wrap bot"></main>\n<script type="application/json" id="docs">${json}</script>\n<script type="module">\n${code.replace(/<\/(?=script)/gi, '<\\/').replace(/<!--/g, '<\\!--')}\n</script>\n</body>\n</html>\n`;
}
/** A name for the file, in letters that every server can serve. */
export const fileName = name => `${name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'ask'}-bot.html`;
/** What to write into another page: the bot as a part of it, or behind a button in the corner. Neither needs a script. */
export const inPage = (file, name) => `<iframe src="${esc(file)}" title="${esc(name)}" loading="lazy" style="width:100%;height:600px;border:0"></iframe>`;
export const inCorner = (file, name, lang) => `<details style="position:fixed;right:20px;bottom:20px;z-index:99">\n  <summary style="list-style:none;cursor:pointer;margin-left:auto;width:max-content;padding:12px 20px;border-radius:99px;background:#111;color:#fff;font:500 16px system-ui">${lang === 'el' ? 'Ρωτήστε μας' : 'Ask us'}</summary>\n  <iframe src="${esc(file)}" title="${esc(name)}" loading="lazy" style="width:min(400px,90vw);height:min(560px,70vh);margin-top:10px;border:0;border-radius:14px;box-shadow:0 8px 40px #0006"></iframe>\n</details>`;
