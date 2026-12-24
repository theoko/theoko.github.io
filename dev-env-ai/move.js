// The tools of this computer for another one, also when that one runs another system. Pure functions, no DOM.
import { TOOLS } from './registry.js'; import { OS } from './planner.js';

/** What a system brings itself. Nobody chose it, so it is not part of the move. The Ruby of macOS has been 2.6 for years. */
const BROUGHT = { mac: { perl: '', sqlite: '', ruby: '2.6.' }, win: {}, linux: { perl: '' }, fedora: { perl: '' }, arch: { perl: '' } };
/** { tools, why, notes } for a plan, from what readProbe() found. Null when nothing is left to move. */
export function same({ os, have }) {
  const here = TOOLS.filter(t => have.has(t.id)), own = here.filter(t => { const v = BROUGHT[os][t.id], h = have.get(t.id); return h.own || (v != null && h.version.startsWith(v)); }), tools = here.filter(t => !own.includes(t)); if (!tools.length) return null;
  const names = own.map(t => t.name).join(', ').replace(/, (?=[^,]*$)/, ' and '), one = own.length === 1; return { tools: tools.map(t => t.id), why: new Map(tools.map(t => [t.id, `The other computer has ${have.get(t.id).version}`])), notes: ['The plan installs the current versions. They can be newer than those of the other computer.', ...(own.length ? [`${names} came with ${OS[os]} there, so ${one ? 'it is' : 'they are'} left out. “Add a tool” below brings ${one ? 'it' : 'them'} back.`] : [])] };
}
/** The package manager can also copy all that it has installed, to a computer with the same system. save writes a file in the folder where it runs, load reads it there. winget asks about the terms of each package itself. */
export const WHOLE = {
  mac: { by: 'Homebrew', file: 'Brewfile', save: 'brew bundle dump', load: 'brew bundle install' },
  win: { by: 'winget', file: 'packages.json', save: 'winget export --source winget -o packages.json', load: 'winget import --ignore-unavailable --no-upgrade -i packages.json' },
  linux: { by: 'apt', file: 'packages.txt', save: 'apt-mark showmanual > packages.txt', load: 'xargs sudo apt-get install -y < packages.txt' },
  fedora: { by: 'dnf', file: 'packages.txt', save: "dnf repoquery --userinstalled --qf '%{name}\\n' | sort -u > packages.txt", load: 'xargs sudo dnf install -y --skip-unavailable < packages.txt' },
  arch: { by: 'pacman', file: 'packages.txt', save: 'pacman -Qqen > packages.txt', load: 'sudo pacman -S --needed - < packages.txt' },
};
