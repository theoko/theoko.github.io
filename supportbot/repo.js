// Reads the documentation of a public repository on GitHub: Markdown, reStructuredText, AsciiDoc and Jupyter notebooks. No DOM.
import { asMarkdown } from './markup.js';
const NAME = /^[\w.-]+$/, MOST = 400, BYTES = 6e6;
/** "owner/name", also with a folder behind it, or an address on github.com. Null when it is none. */
export function repoOf(text) {
  const t = String(text).trim().replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\//i, '').replace(/[?#].*$/, '').replace(/^\/+|\/+$/g, ''), [owner, name, kind, ...rest] = t.split('/'), repo = name?.replace(/\.git$/, ''); if (!owner || !repo || !NAME.test(owner) || !NAME.test(repo) || /^\.+$/.test(repo)) return null;
  if (kind === 'tree' || kind === 'blob') { const [ref = 'HEAD', ...dir] = rest; return { owner, repo, ref, folder: dir.join('/') }; } return { owner, repo, ref: 'HEAD', folder: [kind, ...rest].filter(Boolean).join('/') };
}
/** What the address asks for after Back or Forward, on a page that stands at `at` and answers from `repo`: { q } to answer, { load } for another document, null when there is nothing new. A link to another part of the page changes nothing before the #, so it asks for nothing. */
export function asksFor(search, at, repo = '', start = '') {
  if (search === at) return null; const s = new URLSearchParams(search), q = (s.get('q') || '').slice(0, 300).trim();
  return (s.get('repo') || '') !== repo ? { load: true } : q ? { q } : repo ? null : { q: start, example: true };
}
const SKIP = /(?:^|\/)(?:\.[^/]+|node_modules|vendor|third[_-]party|tests?|__tests__|fixtures|translations|i18n|locales?|archived?|versioned_docs|newsfragments|news\.d|changelog\.d|_build)\//i, NOT = /(?:^|\/)(?:change-?log|license|licence|code[_-]of[_-]conduct|security|history|releases?|release[_-]notes|pull_request_template|issue_template|maintainers|authors)[^/]*$|(?:^|\/)(?:changes|news)\.\w+$/i, LANG = /^(?:[a-z]{2}|[a-z]{2}[-_][a-z]{2,4})$/i;
/** The files that are read as text with headings. */
export const PAGE = /\.(?:mdx?|markdown|rst|adoc|asciidoc|ipynb)$/i;
const depth = p => p.split('/').length, late = p => /\.ipynb$/i.test(p);
/** Some projects, Django among them, write reStructuredText in files that end with .txt. Those are the ones beside or below the settings of Sphinx, conf.py. */
const sphinx = tree => { const at = tree.filter(f => /(?:^|\/)conf\.py$/.test(f.path)).map(f => f.path.slice(0, -7)); return p => /\.txt$/i.test(p) && !/(?:^|\/)(?:requirements[^/]*|robots|cmakelists|spelling[^/]*)\.txt$/i.test(p) && at.some(d => p.startsWith(d)); };
/** A page of `choose` as Markdown. */
export const pageOf = (path, text) => [path, asMarkdown(path.replace(/\.txt$/i, '.rst'), text)];
/** Which files of a repository are its documentation, without change logs, tests and translations; of several languages only English. Notebooks are large, so they come last. */
export function choose(tree, folder = '') {
  const inside = folder ? folder.replace(/\/+$/, '') + '/' : '', plain = sphinx(tree); let l = tree.filter(f => f.type === 'blob' && (PAGE.test(f.path) || plain(f.path)) && f.path.startsWith(inside) && !SKIP.test('/' + f.path.slice(inside.length)) && !NOT.test(f.path));
  const dirs = new Map(); for (const f of l) f.path.split('/').slice(0, -1).forEach((d, i, a) => { const up = a.slice(0, i).join('/'); if (LANG.test(d)) dirs.set(up, (dirs.get(up) || new Set()).add(d)); }); for (const [up, langs] of dirs) if (langs.has('en') && langs.size > 2) { const at = up ? up + '/' : ''; l = l.filter(f => !f.path.startsWith(at) || !langs.has(f.path.slice(at.length).split('/')[0]) || f.path.startsWith(at + 'en/')); }
  l.sort((a, b) => late(a.path) - late(b.path) || depth(a.path) - depth(b.path) || (a.path < b.path ? -1 : a.path > b.path ? 1 : 0)); const files = []; let bytes = 0; for (const f of l) if (files.length < MOST && bytes + (f.size || 0) <= BYTES) { files.push(f.path); bytes += f.size || 0; } return { files, bytes, left: l.length - files.length };
}
const esc = p => p.split('/').map(encodeURIComponent).join('/');
/** The pages of a repository: { pages: [[path, text]], left, failed, partial }. `get` is fetch, `said` hears how many files are read. */
export async function load(r, { get = fetch, said = () => {}, signal } = {}) {
  const a = await get(`https://api.github.com/repos/${r.owner}/${r.repo}/git/trees/${encodeURIComponent(r.ref)}?recursive=1`, { signal, headers: { accept: 'application/vnd.github+json' } });
  if (!a.ok) throw new Error(a.status === 404 ? 'GitHub has no public repository or branch with this name' : a.status === 403 || a.status === 429 ? 'GitHub allows 60 of these requests an hour without an account, and they are used up' : a.status === 409 ? 'the repository is empty' : `GitHub answered ${a.status}`);
  const { tree = [], truncated } = await a.json(), { files, left } = choose(tree, r.folder); if (!files.length) throw new Error(`there are no files with documentation (Markdown, reStructuredText, AsciiDoc or Jupyter) ${r.folder ? `in the folder “${r.folder}”` : 'in it'}`);
  const pages = new Array(files.length); let next = 0, done = 0, failed = 0; said(0, files.length);
  const one = async () => { while (next < files.length) { const i = next++; try { const f = await get(`https://raw.githubusercontent.com/${r.owner}/${r.repo}/${encodeURIComponent(r.ref)}/${esc(files[i])}`, { signal }); if (!f.ok) throw new Error(f.status); pages[i] = pageOf(files[i], await f.text()); } catch (e) { if (signal?.aborted) throw e; failed++; } said(++done, files.length); } };
  await Promise.all(Array.from({ length: 8 }, one)); const got = pages.filter(Boolean); if (!got.length) throw new Error('none of its files could be read'); return { pages: got, left, failed, partial: Boolean(truncated) };
}
