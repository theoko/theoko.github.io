// Reads a public project from its GitHub address, without downloading it: the list of its files, and then only those that say what it needs. The requests go from the visitor's browser to GitHub.
export const WANT = /(^|\/)(package\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|\.nvmrc|\.node-version|\.python-version|requirements\.txt|pyproject\.toml|uv\.lock|poetry\.lock|Pipfile|environment\.ya?ml|mix\.exs|build\.sbt|cpanfile|go\.mod|Cargo\.toml|pom\.xml|build\.gradle(\.kts)?|gradlew|composer\.json|Gemfile|pubspec\.yaml|CMakeLists\.txt|Chart\.yaml|Dockerfile[^/]*|(docker-)?compose[^/]*\.ya?ml|[^/]+\.(csproj|fsproj|sln|tf|ipynb))$/, NAME_ONLY = /(lock|lockb|gradlew|\.ipynb|\.sln|pnpm-lock\.yaml)$/;
/** Folders that hold somebody else's code or small samples, whose needs are not those of the project. */
export const ASIDE = /(^|\/)(node_modules|vendor|third[-_]party|\.git|examples?|samples?|fixtures?|testdata|test-data|__fixtures__|templates?|e2e|docs?)\//i;
const GUIDE = /^(docs\/|\.github\/)?(install(ation|ing)?|setup|getting[-_ ]?started|development|developing|hacking|contributing|readme)\.(md|markdown|rst|txt)$/i, BEST = ['development', 'developing', 'setup', 'getting', 'install', 'hacking', 'contributing', 'readme'];
/** A branch may have a % in its name, which is then no code for another sign. */
const plain = s => { try { return decodeURI(s); } catch { return s; } };
const NAME = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/, REPO = /^[A-Za-z0-9._-]{1,100}$/;

/** { owner, repo, ref } from an address or from "owner/repo". Null when the text is something else. */
export function address(text) {
  const t = String(text).trim().replace(/^git clone\s+/, ''); let m = /^(?:git@github\.com:|ssh:\/\/git@github\.com\/|(?:https?:\/\/)?(?:www\.)?github\.com\/)([^/\s]+)\/([^/\s?#]+)(?:\/(?:tree|blob)\/([^\s?#]+))?(?:[/?#]\S*)?$/i.exec(t) || /^([^/\s:@.]+)\/([^/\s]+)(?:\/tree\/([^\s?#]+))?$/.exec(t); if (!m) return null;
  const owner = m[1], repo = m[2].replace(/\.git$/, ''), ref = m[3] ? plain(m[3]).split('/')[0] : ''; return NAME.test(owner) && REPO.test(repo) && !/^\.+$/.test(repo) && !/["'`$\\;&|<>]/.test(ref) ? { owner, repo, ref } : null;
}
/** Which files to read: those that name tools, nearest to the top first, and the page that explains how to set the project up. paths: [{ path, size }]. */
export function wanted(paths, { most = 40 } = {}) {
  const deep = p => p.split('/').length, all = paths.filter(x => WANT.test(x.path) && !/(^|\/)(node_modules|vendor|\.git)\//.test(x.path)), own = all.filter(x => !ASIDE.test(x.path)), l = (own.length ? own : all).sort((a, b) => deep(a.path) - deep(b.path) || a.path.localeCompare(b.path));
  const guides = paths.filter(x => GUIDE.test(x.path) && x.size < 5e5), rank = p => BEST.findIndex(b => p.split('/').pop().toLowerCase().startsWith(b)); guides.sort((a, b) => rank(a.path) - rank(b.path) || deep(a.path) - deep(b.path));
  return { files: l.slice(0, most), left: Math.max(0, l.length - most), aside: own.length ? all.length - own.length : 0, guides: guides.map(x => x.path) };
}
const say = (r, a) => (r.status === 404 ? `GitHub has no public project at ${a.owner}/${a.repo}${a.ref ? `, branch ${a.ref}` : ''}. A private one can be opened as a folder.` : r.status === 403 || r.status === 429 ? 'GitHub answers 60 questions an hour to visitors who are not signed in, and those are used up. Try again later, or open the folder.' : r.status === 409 ? 'That project is still empty.' : `GitHub answered with an error (${r.status}). Try again later.`);
/** { name, files: [{ path, text }], there, guides, left, aside, cut, clone }. get: fetch, or a stand-in for the tests. */
export async function readRepo(a, get = fetch) {
  const base = `${a.owner}/${a.repo}`, ref = a.ref || 'HEAD', ask = async url => { try { return await get(url); } catch { throw Error('GitHub did not answer. Check your connection.'); } };
  const r = await ask(`https://api.github.com/repos/${base}/git/trees/${encodeURIComponent(ref)}?recursive=1`); if (!r.ok) throw Error(say(r, a)); const j = await r.json(), paths = (j.tree || []).filter(x => x.type === 'blob').map(x => ({ path: x.path, size: x.size || 0 })), w = wanted(paths), raw = p => `https://raw.githubusercontent.com/${base}/${encodeURIComponent(ref)}/${p.split('/').map(encodeURIComponent).join('/')}`;
  const text = async p => { const f = await ask(raw(p)); if (!f.ok) throw Error(`GitHub did not give ${p} (${f.status}). Try again later.`); return f.text(); };
  const files = await Promise.all(w.files.map(async x => ({ path: x.path, text: NAME_ONLY.test(x.path) || x.size > 2e6 ? '' : await text(x.path) })));
  return { name: base, files, there: new Set(paths.map(x => x.path)), guides: w.guides, left: w.left, aside: w.aside, cut: !!j.truncated, text, clone: clone(a) };
}
/** The commands that bring the project to a computer. */
export const clone = a => [`git clone ${a.ref ? `--branch ${a.ref} ` : ''}https://github.com/${a.owner}/${a.repo}.git`, `cd ${/^-/.test(a.repo) ? './' : ''}${a.repo}`];
