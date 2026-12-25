// What the sheet shows: everything of a plan in the order in which a person types or saves it. It comes in parts, because each part belongs to another time or another folder. No DOM.
import { PATH } from './registry.js'; import { OS } from './planner.js'; import { envFile, forOs } from './guide.js'; import { FIRST, MANAGER, RC, isLinux, tells, typed } from './linux.js'; import { typing } from './start.js'; import { short } from './catalog.js'; import { fits } from './doctor.js'; import { toolFor } from './errors.js';

const run = c => c.split('\n').map(x => ({ run: x })), text = c => c.trimEnd().split('\n').map(x => ({ text: x })), note = (x, href) => ({ note: x, href });
/** Why a tool is there, without what plan() adds about the Path of Windows. That stands at the command that sets it. */
export const reason = s => (s.path ? s.why.slice(0, -s.path.length - 2) : s.why);
/** The same as the end of its name: "Python 3, for Django". Of a tool that the visitor has named it says only what else there is to know. */
const because = s => (w => (/^(For|From|Needed by|Instead of) /.test(w) ? `, ${w[0].toLowerCase()}${w.slice(1)}` : /^You asked for it\./.test(w) ? w.slice(16) : ''))(reason(s));
/** What a project, a guide or a request asks of a tool, and what these commands bring where that is not the same: [what it asks, what comes]. Both are empty when nothing is asked. */
export function wants(s) {
  if (!s.want) return ['', '']; const from = /^(the guide|your request)$/.test(s.from) ? s.from[0].toUpperCase() + s.from.slice(1) : s.from;
  return [`${from} asks for ${s.want.replace(/ \|\| /g, ' or ')}.`, s.past ? 'uv gets that one, beside the Python of the system.' : s.old ? 'No package here brings one that old, so this is a newer one.' : s.loose ? 'No package here is sure to bring that one, so look at the number after installing.' : s.near ? `This brings the newest ${s.line}, which may not be ${s.near} itself.` : s.state === 'other' ? (s.beside ? 'These commands get that version. The script leaves them out, so that nothing you use changes by itself.' : 'It may still work with yours. If it does not, install that version from the tool’s own site.') : ''];
}
/** What a command is for, where it does not say so itself. */
const FOR = [[/^\$env:Path = |^export PATH=/, 'So that this window finds it'], [/^\$c = /, 'winget does not have Composer, so this fetches it from getcomposer.org'], [/^foreach \(\$p in @\(Get-Command php /, 'PHP for Windows comes with its parts switched off. This switches the usual ones on.'], [/^ridk\.cmd /, 'The compiler that Ruby brings along. Some packages need it.'], [/^brew link /, 'Homebrew keeps this one apart from the others. This puts it where the terminal looks.'], [/apt\.postgresql\.org\.sh /, 'The package list of PostgreSQL, which has the older versions too'], [/^sudo dnf config-manager /, 'Switches on the package list with more versions of Java']];
/** The lines of a tool. given: what stands further up already and need not be typed twice, such as the way to get pipx. Only the Path of Windows has to be read again after each installation. */
const lines = (s, os, given) => typed(s.commands, os).filter(c => c === PATH || (!given.has(c) && given.add(c))).flatMap(c => [...(c.startsWith('$d = ') ? [note(`${s.state === 'out' ? `${s.version} is here, but outside` : 'Its installer leaves it out of'} the Path, where Windows looks for programs. This puts it there.`)] : FOR.filter(([re]) => re.test(c)).map(([, x]) => note(x))), ...run(c)]);
/** What somebody reads whose guide names a version. The number that comes instead stands in the name of the package where this page has chosen one. Empty when it is the same, or when nothing new is installed. */
export function comes(who, version, s) {
  if (!s?.commands || (s.state && s.state !== 'missing')) return ''; const pin = /(?:@|[.-]|install |\bjdk|\btomcat)(\d+(?:\.\d+)?)(?=$|[ -]|\.JDK)/.exec(s.commands.join(' '))?.[1];
  return pin && fits(pin, version) ? '' : `${who}. The plan installs ${pin ? `${short(s.name)} ${pin}` : 'the current version, so look at the number after installing'}.`;
}
/** What a person with Debian does instead: [the sentence, an address]. */
export const debian = s => (s.deb.startsWith('http') ? ['Debian and older versions of Ubuntu have no package for it:', s.deb] : [`On Debian instead: ${s.deb}`]);
/** Which file keeps what the steps put into the path. Empty when nothing has to be kept. */
export const lasting = (steps, os) => (RC[os] && steps.some(s => s.commands?.some(c => tells(c, os))) ? `The line with PATH also belongs in ${RC[os]}, so that every new window finds the programs` : '');
/** The packages of a guide that are not on the list of this page: installed when the guide speaks of this system, looked for when it speaks of another one. */
export function extras(guide, os) {
  const find = { mac: 'brew search ', win: 'winget search ', linux: 'apt-cache search ', fedora: 'dnf search ', arch: 'pacman -Ss ' }[os], own = { mac: /^brew/, win: /^(winget|choco|scoop)/, linux: /^(sudo )?(apt|snap)/, fedora: /^(sudo )?(dnf|yum)/, arch: /^(sudo )?(pacman|yay|paru)/ }[os];
  return guide.extra.map(x => (own.test(x.from) ? `${x.from.match(/^(sudo )?\S+ install/)[0]} ${x.name}` : find + x.name));
}

/**
 * What “Copy” takes from a part. On a Mac Homebrew asks before it brings more than the tool itself, and the lines behind it would be taken for the answer. With && the terminal reads all of them first.
 * Apple's compiler calls it a failure when it is there already, as a search does that finds nothing, and what follows has to go on.
 */
export const copied = (part, os) => { const l = part.lines.map(l => l.run ?? l.text).filter(l => l != null); return os === 'mac' && part.ours ? l.map((c, i) => (i < l.length - 1 && /^(?:xcode-select|brew search) /.test(c) ? `${c} || true` : c)).join(' &&\n') : l.join('\n'); };
/** p: what plan() says. cur: the tools and the project that it was made of. have: what is on the computer, when that is known. Returns [{ title, lines, ours }], where ours says that each line is a whole command of this page. A line is { run }, a command, or { text }, a line of a file to save, or { note, href }. */
export function parts(p, cur, have = null) {
  const { os } = p, g = cur.guide, out = [], add = (title, ...lines) => { const l = lines.flat(); if (l.length) out.push({ title, lines: l }); }, here = s => s.state === 'ok' || s.state === 'other', todo = p.steps.filter(s => s.commands && !here(s)), uses = x => todo.some(s => s.commands.some(c => c.includes(x))), given = new Set(), tail = g ? [] : (cur.others || []).map(o => note(`There are no commands for ${o.name} here. Its own instructions:`, o.link));
  add(todo.length ? 'Install' : p.steps.every(here) ? 'Already here' : 'Install by hand',
    os === 'mac' && uses('brew ') && !have?.has('brew') ? note('Homebrew installs the rest. If it is not here yet:', 'https://brew.sh') : [],
    isLinux(os) && os !== 'fedora' && uses(MANAGER[os]) ? [note(os === 'arch' ? 'Arch wants the whole system up to date first' : 'First the newest list of packages'), run(FIRST[os])].flat() : [],
    os === 'linux' && uses('sudo snap ') ? note('Some come from snap. Debian needs it first: sudo apt-get install -y snapd') : [],
    p.steps.flatMap(s => (here(s) ? note(`${short(s.name)} ${s.version} is already here${s.state === 'other' ? `, ${s.from} asks for ${s.want}` : ''}`) : !s.commands ? note(`${s.name} has no package for ${OS[os]}. Install it by hand${s.link ? ':' : '.'}`, s.link) : (l => [note(`${s.name}${because(s)}${s.state === 'old' ? `. ${s.version} is too old` : ''}${l.length ? '' : '. The lines above bring it'}`), wants(s)[1] ? note(wants(s).join(' ')) : [], ...l, s.deb ? note(...debian(s)) : []].flat())(lines(s, os, given)))),
    lasting(todo, os) ? note(lasting(todo, os)) : [], tail); if (out[0]) out[0].ours = true;
  if (cur.repo) add('Get the project', cur.repo.clone.flatMap(run));
  if (!g) add(!p.project.length ? 'Good to know' : cur.repo ? 'In its folder' : cur.real ? 'In the project folder' : 'Make the project, in an empty folder', p.project.length && !cur.repo && !cur.real ? note('To make one: mkdir my-project, then cd my-project') : [], cur.said != null ? cur.notes.map(n => note(n)) : [], p.project.flatMap(run));
  else {
    if (g.extra.length) { add('Also installed by the guide', note('Not on the checked list of this page'), extras(g, os).flatMap(run)); out.at(-1).ours = true; }
    for (const s of g.sections) add(s.title || 'Commands', s.commands.flatMap(c => (c.risk ? [note(`Held back: ${c.cmd}`), note(c.risk)] : run(forOs(c.cmd, os)))));
    if (g.env.length) add('Settings to fill in, in a file named .env', text(envFile(g.env))); add('When it runs', g.ports.map(x => note('Open', `http://localhost:${x.port}${x.path}`)));
  }
  for (const s of p.begin) {
    for (const f of s.files) add(`Save this as ${f.path}, in the same folder`, text(f.text));
    add(p.begin.length > 1 ? `Start ${s.name}${s.part ? `, ${s.part}` : ''}` : 'Start it', typing(s, os).flatMap(run), s.at ? note('Then open', s.at) : [], s.says ? note(s.says) : []);
  }
  // On Windows a window does not find what was installed in it, unless it reads the Path again. So the visitor opens a new one before the first command that needs something new, and “Copy” ends there too.
  if (os === 'win') {
    let last; const fresh = {}, known = () => { for (const id in fresh) fresh[id] = false; }; for (const x of out) for (const l of [...x.lines]) {
      const c = l.run?.replace(/^cd "[^"]*"; /, '') || '', s = /^(winget install|\$d =) /.test(c) && todo.find(y => y.commands.includes(c));
      if (s) { fresh[/ astral-sh\.uv$/.test(c) ? 'uv' : s.id] ??= true; last = [x, l]; } else if (c === PATH) known(); else if (fresh[toolFor(c.split(' ')[0])?.id]) {
        const at = last[0].lines.indexOf(last[1]) + 1, rest = last[0] === x ? x.lines.splice(at) : []; last[0].lines.splice(at, 0, note('Then open a new PowerShell window, so that it finds the new programs')); known();
        if (rest.length) { out.splice(out.indexOf(x) + 1, 0, { title: 'Go on in the new window', lines: rest }); break; }
      }
    }
  }
  return out;
}
