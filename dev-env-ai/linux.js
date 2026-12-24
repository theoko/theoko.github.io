// What the families of Linux call the same thing. This page writes for Ubuntu and Debian first ("linux"), and says it for Fedora and for Arch in here. Pure functions, no DOM.

/** The program that installs packages on each family. */
export const MANAGER = { linux: 'apt-get', fedora: 'dnf', arch: 'pacman' };
export const isLinux = os => os in MANAGER;
/** The command that installs packages, and the one that comes before the first of them. Fedora brings its lists up to date by itself. Arch wants the whole system up to date first. */
export const install = { linux: p => `sudo apt-get install -y ${p}`, fedora: p => `sudo dnf install -y ${p}`, arch: p => `sudo pacman -S --needed --noconfirm ${p}` };
export const FIRST = { linux: 'sudo apt-get update', fedora: 'sudo dnf makecache', arch: 'sudo pacman -Syu' };
export const PIPX = { linux: 'pipx', fedora: 'pipx', arch: 'python-pipx' };
/** What an open window has to be told after a command that puts programs into a folder where the window does not look yet. Empty for all other commands. */
const onPath = dir => `export PATH="${dir}:$PATH"`;
export const tells = (command, os) => (os === 'linux' && command.startsWith('pipx install ') ? onPath('$HOME/.local/bin') : command === 'rustup-init -y' ? onPath('$HOME/.cargo/bin') : os === 'arch' && command.endsWith(' cpanminus') ? onPath('/usr/bin/vendor_perl') : '');
/** Commands with those lines among them, for somebody who types them into one window. */
export const typed = (commands, os) => commands.flatMap(c => [c, tells(c, os)]).filter(Boolean);
/** Ubuntu and Debian look into the folder of pipx only after the next login, so there the line also belongs in this file. */
export const RC = { linux: '~/.bashrc' };
/** Ubuntu comes with snap, Debian does not. */
export const SNAP = `command -v snap >/dev/null 2>&1 || { echo 'Install snap first: sudo apt-get install -y snapd'; exit 1; }`;

/** Packages that a step names without being a tool of this page. */
const PACKAGE = { 'build-essential': { fedora: 'gcc gcc-c++ make', arch: 'base-devel' }, 'libpq-dev': { fedora: 'libpq-devel', arch: 'postgresql-libs' }, 'python3-dev': { fedora: 'python3-devel', arch: 'python' }, pipx: PIPX };
/** Services that go by another name. */
const SERVICE = { 'redis-server': { fedora: 'valkey', arch: 'valkey' }, mysql: { fedora: 'mysqld', arch: 'mariadb' } };

/** A command for Ubuntu, said the way Fedora or Arch wants it. Empty when it only makes sense on Ubuntu. */
export function onFamily(command, os) {
  if (os === 'linux' || !isLinux(os)) return command; const out = [];
  for (const line of command.split('\n')) {
    let m = /^sudo apt-get install (?:-y )?([\w.+ -]+)$/.exec(line); if (m) { const p = m[1].split(' ').map(x => PACKAGE[x]?.[os]); if (p.some(x => !x)) return ''; out.push(install[os](p.join(' '))); continue; }
    if (line === FIRST.linux) { out.push(FIRST[os]); continue; } if ((m = /^apt-cache search (\S+)$/.exec(line))) { out.push(`${{ fedora: 'dnf search', arch: 'pacman -Ss' }[os]} ${m[1]}`); continue; }
    if (/\b(apt|apt-get|apt-cache|dpkg|snap)\b|\[a\]pt/.test(line)) return ''; m = /^(sudo systemctl \w+(?: --now)?) (\S+)$/.exec(line); out.push(m ? `${m[1]} ${SERVICE[m[2]]?.[os] || m[2]}` : line);
  }
  return out.join('\n');
}

/** Which family a computer belongs to, from the ID and ID_LIKE lines of /etc/os-release. */
export const familyOf = text => (/\b(arch|archlinux)\b/i.test(text) ? 'arch' : /\b(fedora|rhel|centos)\b/i.test(text) ? 'fedora' : 'linux');

/** One command for every Linux, for a file that a whole team shares: the package manager that is there decides. write: (os) => command. */
export function anyLinux(write) {
  const l = Object.entries(MANAGER).map(([os, bin]) => [bin, write(os)]); if (l.every(x => x[1] === l[0][1])) return l[0][1];
  return `${l.map(([bin, c], i) => `${i ? 'elif' : 'if'} command -v ${bin} >/dev/null 2>&1; then ${c}; `).join('')}else echo 'This Linux has no apt-get, dnf or pacman.'; exit 1; fi`;
}
