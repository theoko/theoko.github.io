// The way back: a script that takes away what the setup script installed, in the opposite order. Pure functions, no DOM.
// The setup script notes what it installs. The way back asks before each tool, and says so when a tool was here before.
import { RC, tells } from './linux.js'; import { PATH } from './registry.js';
/** Where the setup script writes down what it installed, one id in each line, under the home folder. */
export const NOTES = '.dev-env-ai/installed';

/** Packages that other parts of the system need, so they stay whoever installed them. A tool whose first package is one of these stays altogether. */
const KEEP = new Set(['curl', 'software-properties-common', 'pipx', 'python-pipx', 'python3', 'python3-venv', 'python3-pip', 'python', 'python-pip', 'perl', 'base-devel']), KEEP_ON = { arch: new Set(['sqlite']) };
const own = (list, os) => { const l = list.split(' '), stays = p => KEEP.has(p) || KEEP_ON[os]?.has(p); return stays(l[0]) ? [] : l.filter(p => !stays(p)); }, quiet = ' >/dev/null 2>&1';
const system = remove => (m, os) => { const l = own(m[1], os); return l.length ? { off: [remove(l.join(' '))], here: `there ${l[0]}` } : { off: [] }; };
/** One line for every way in which this page installs something: what undoes it, and how to tell that it is still here. The first line that fits a command counts. */
const BACK = [
  // Debian has other names for some packages of Ubuntu, so there only those go that are installed.
  [/^sudo apt-get install -y (.+) \|\| sudo apt-get install -y (.+)$/, (m, os) => { const l = m.slice(1).map(x => own(x, os)); return { off: [`sudo apt-get remove --auto-remove $yes $(names ${[...new Set(l.flat())].join(' ')})`], here: [...new Set(l.map(x => `there ${x[0]}`))].join(' || ') }; }],
  [/^sudo apt-get install -y (.+)$/, system(p => `sudo apt-get remove --auto-remove $yes ${p}`)],
  [/^sudo dnf install -y (.+)$/, system(p => `sudo dnf remove $yes $(names ${p})`)],
  [/^sudo pacman -S --needed --noconfirm (.+)$/, system(p => `sudo pacman -Rs \${yes:+--noconfirm} ${p}`)],
  [/^sudo snap install (\S+)/, m => ({ off: [`sudo snap remove ${m[1]}`], here: `snap list ${m[1]}${quiet}` })],
  [/^sudo npm install -g n$/, () => ({ off: ['sudo npm uninstall -g n'] })],
  [/^sudo n \S+$/, () => ({ off: ["printf 'y\\n' | sudo n uninstall", 'sudo rm -rf /usr/local/n'] })],
  [/^N_PREFIX="\$\(brew --prefix\)" n \S+$/, () => ({ off: [`printf 'y\\n' | N_PREFIX="$(brew --prefix)" n uninstall`, 'rm -rf "$(brew --prefix)/n"'] })],
  [/^if brew list node >\/dev\/null 2>&1; then brew unlink node; fi$/, () => ({ off: ['if brew list node >/dev/null 2>&1; then brew link node; fi'] })],
  [/^brew link --overwrite --force \S+$|^sudo dnf config-manager setopt /, () => ({ off: [] })],
  [/^sudo \/usr\/share\/postgresql-common\/pgdg\/apt\.postgresql\.org\.sh -y$/, () => ({ off: ['sudo rm -f /etc/apt/sources.list.d/pgdg.sources /etc/apt/sources.list.d/pgdg.list'] })],
  [/^(sudo )?npm install -g (\S+)$/, (m, os) => ({ off: [`${m[1] || ''}npm uninstall -g ${m[2]}`], here: os === 'win' ? null : `npm ls -g ${m[2]}${quiet}` })],
  [/^pipx install (\S+)$/, m => ({ off: [`pipx uninstall ${m[1]}`], here: `pipx list --short 2>/dev/null | grep -q '^${m[1]} '` })],
  [/^pip install (\S+)$/, m => ({ off: [`pip uninstall -y ${m[1]}`] })],
  [/^brew install (--cask )?(\S+)((?: \S+)*)$/, m => ({ off: [`brew uninstall ${m[1] || ''}${m[2]}${m[3]}`], here: `there ${m[2]}` })],
  // winget starts the uninstaller of rustup, which waits for a yes that nobody sees. Asked directly it asks in the same window.
  [/^winget install --source winget --exact --id Rustlang\.Rustup$/, () => ({ off: ['& $HOME\\.cargo\\bin\\rustup.exe self uninstall'], here: "There 'Rustlang.Rustup'" })],
  [/^winget install --source winget --exact --id (\S+)(?: --custom '[^']+')?$/, m => ({ off: [`winget uninstall --source winget --exact --id ${m[1]}`], here: `There '${m[1]}'` })],
  [/^\$env:Path = |^foreach \(\$p in @\(Get-Command php /, () => ({ off: [] })],
  [/^\$c = \$env:LOCALAPPDATA \+ '\\Programs\\Composer'; /, () => ({ off: ["Remove-Item -Recurse -Force ($env:LOCALAPPDATA + '\\Programs\\Composer')"], here: "Test-Path ($env:LOCALAPPDATA + '\\Programs\\Composer\\composer.phar')" })],
  [/^\$d = \(Get-Item (\S+(?:, \S+)*) -ErrorAction /, m => ({ off: [`$u = [Environment]::GetEnvironmentVariable('Path', 'User') -split ';' | Where-Object { $_${m[1].split(', ').map(f => { const [root, ...rest] = f.split('\\'); return ` -and $_ -notlike (${root} + '\\${rest.join('\\')}')`; }).join('')} }; [Environment]::SetEnvironmentVariable('Path', ($u -join ';'), 'User')`] })],
  [/^brew services start (\S+)$/, m => ({ off: [`brew services stop ${m[1]}`] })],
  [/^sudo systemctl enable --now (\S+)$/, m => ({ off: [`sudo systemctl disable --now ${m[1]}`] })],
  [/^ridk\.cmd install 1 3$/, () => ({ off: [] })], // It works inside the folder of Ruby, which goes away with it.
  [/^rustup default stable$/, (m, os) => ({ off: os === 'win' ? [] : ['rustup toolchain uninstall stable'] })],
  [/^rustup-init -y$/, () => ({ off: ['"$HOME/.cargo/bin/rustup" self uninstall -y'] })],
  [/^uv python install (\S+)$/, m => ({ off: [`uv python uninstall ${m[1]}`] })],
  [/^(if grep .*; then) sudo apt-get install -y software-properties-common; sudo add-apt-repository -y (ppa:\S+); fi$/, m => ({ off: [`${m[1]} sudo add-apt-repository -y --remove ${m[2]}; fi`] })],
  [/ \| sudo tee (\/etc\/php\/\S+)$/, m => ({ off: [`sudo rm -f ${m[1]}`] })],
  // The databases themselves, and the small helper of Elixir in the home folder, stay.
  [/^sudo postgresql-setup --initdb$|^sudo -iu postgres initdb |^sudo mariadb-install-db |^mix local\.hex --force$|^xcode-select --install$/, () => ({ off: [] })],
];
/** What undoes one command: { off: [command, …], here? }, or null for a command that nobody has thought about yet. */
export function back(command, os) { for (const [re, make] of BACK) { const m = re.exec(command); if (m) return make(m, os); } return null; }

const LEAVES = { postgres: 'your databases', mysql: 'your databases', mongodb: 'your databases', redis: 'the saved data', docker: 'images, containers and volumes', ollama: 'the downloaded models', minikube: 'the clusters in your home folder', vscode: 'your settings and extensions' };
/** What some uninstallers take with them although it is the visitor's own. Docker's documentation says so for Windows. The rest is in the source of the uninstallers: rustup empties the folder of cargo, Miniforge has the environments inside its own folder, and Ollama on Windows asks with a box that is ticked. MySQL's manual says that its Configurator deletes the data unless it is told not to. Whether winget starts it is not known, so that line says “may”. */
const CARGO = 'also takes away the folder .cargo, with its settings and the programs that cargo installed', ENVS = 'also takes away the environments you made', GOES = { docker: { win: 'also takes away all its containers, images and volumes, with the databases in them' }, mysql: { win: 'may also take away your databases. Copy them first' }, rust: { win: CARGO, fedora: CARGO }, conda: { mac: ENVS, win: ENVS }, ollama: { win: 'also takes away the downloaded models, unless you untick that box' } };
/** The line that stands before the question of such a tool. */
export const warn = (name, s) => `Removing ${name} ${s.goes}.`;
/** The tools of a plan in the opposite order: { id, name, bin, commands, here, leaves or goes } or, for one that stays, { id, name, stays }. */
export function undo(p) {
  const all = [...p.steps].reverse(), uv = all.findIndex(s => s.id === 'uv');
  // Only uv can take away the Python that it fetched, so then uv goes last.
  if (uv >= 0 && all.some(s => s.id === 'python' && s.commands.some(c => c.startsWith('uv python ')))) all.push(...all.splice(uv, 1));
  return all.map(s => {
    const base = { id: s.id, name: s.name, bin: s.check?.split(' ')[0] || '' }; if (!s.commands) return { ...base, byHand: true, stays: `did not come from the setup script${s.link ? `, see ${s.link}` : ''}` };
    const l = [...s.commands].reverse().map(c => back(s.deb?.startsWith('sudo ') && c.startsWith('sudo apt-get install ') ? `${c} || ${s.deb}` : c, p.os)), commands = l.flatMap(x => x?.off || []); if (!commands.length) return { ...base, stays: p.os === 'mac' ? 'stays, because Homebrew needs it' : 'stays, because the system needs it' };
    return { ...base, commands, here: l.map(x => x?.here).filter(Boolean).at(-1) || '', ...(GOES[s.id]?.[p.os] ? { goes: GOES[s.id][p.os] } : LEAVES[s.id] && { leaves: LEAVES[s.id] }) };
  });
}

const HAVE = { mac: 'brew list "$1"' + quiet, linux: `dpkg-query -W -f='\${db:Status-Abbrev}' "$1" 2>/dev/null | grep -q '^ii'`, fedora: 'rpm -q --whatprovides "$1"' + quiet, arch: 'pacman -Q "$1"' + quiet };
/** Fedora installs kubernetes-client under a name with its version, such as kubernetes1.35-client, and removes it only by that name. */
const NAMES = `names() { for p; do if rpm -q "$p"${quiet}; then echo "$p"; else rpm -q --qf '%{NAME}\\n' --whatprovides "$p" 2>/dev/null | grep -v ' '; fi; done; }`;
const TELL = ['It asks before each tool. With --yes it asks nothing, and takes away only what the setup script noted when it installed it.', 'Your projects, settings and data stay.'];
/** The installer of Visual Studio opens its window even when winget is told to be silent, so with --yes it is asked itself. It shows how far it is, and Windows asks for the administrator. */
const BUILD_TOOLS = "$vs = ${env:ProgramFiles(x86)} + '\\Microsoft Visual Studio\\Installer'; $at = & ($vs + '\\vswhere.exe') -latest -products Microsoft.VisualStudio.Product.BuildTools -version '[17,18)' -property installationPath; if ($at) { Start-Process -Wait -Verb RunAs -FilePath ($vs + '\\setup.exe') -ArgumentList ('uninstall --installPath \"' + $at + '\" --passive --norestart') }";
/** The uninstaller of PostgreSQL opens a window too, and only this makes it work without one. */
const POSTGRES = v => "$at = $env:ProgramFiles + '\\PostgreSQL\\" + v + "\\uninstall-postgresql.exe'; if (Test-Path $at) { Start-Process -Wait -Verb RunAs -FilePath $at -ArgumentList '--mode', 'unattended' }";
/** The uninstaller of MiKTeX waits in a window as well. Its own setup program removes it without one: https://docs.miktex.org/manual/miktexsetup.html */
const MIKTEX = "$at = $env:LOCALAPPDATA + '\\Programs\\MiKTeX\\miktex\\bin\\x64\\miktexsetup.exe'; if (Test-Path $at) { & $at --verbose --shared=no uninstall } else { Away 'MiKTeX.MiKTeX' }";
/** The uninstallers of Elixir and Erlang wait in a window too, while winget says that they are done. Windows knows where they are, and with /S they need no window. */
const NO_WINDOW = (id, name) => `$at = @(Get-ItemProperty HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*, HKLM:\\Software\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\* -ErrorAction SilentlyContinue | Where-Object { $_.DisplayName -like '${name}*' -and $_.UninstallString } | ForEach-Object { $_.UninstallString.Trim([char]34) })[0]; if ($at -and (Test-Path $at)) { Start-Process -Wait -Verb RunAs -FilePath $at -ArgumentList '/S' } else { Away '${id}' }`, WAITS = { 'Elixir.Elixir': 'Elixir', 'Erlang.ErlangOTP': 'Erlang OTP' };
const alone = id => (WAITS[id] ? NO_WINDOW(id, WAITS[id]) : id === 'Microsoft.VisualStudio.2022.BuildTools' ? BUILD_TOOLS : id === 'MiKTeX.MiKTeX' ? MIKTEX : id.startsWith('PostgreSQL.PostgreSQL.') ? POSTGRES(id.split('.')[2]) : '');
const surely = c => { const id = /^winget uninstall .*--id (\S+)$/.exec(c)?.[1]; return id ? (alone(id) ? `if ($Sure) { ${alone(id)} } else { Away '${id}' }` : `Away '${id}'`) : c.endsWith('rustup.exe self uninstall') ? c + ' @Yes' : c; };
/** The way back as a script for bash or PowerShell. */
export function undoScript(p) {
  const steps = undo(p), tell = [TELL[0], steps.some(s => s.goes) ? 'Your projects, settings and data stay, except where a line says what goes with a tool.' : TELL[1], ...(p.os === 'linux' ? ['apt-get also removes packages that came with others and that nothing needs any more, as "sudo apt autoremove" does.'] : [])], win = p.os === 'win', q = s => `'${s.replace(/'/g, win ? "''" : "'\\''")}'`, L = [];
  if (win) {
    L.push('# Takes away what the setup script installed, the last tool first. Run it in PowerShell.', ...tell.map(x => '# ' + x), `$Notes = Join-Path $HOME '${NOTES.replace('/', '\\')}'`, "$Sure = $args -contains '--yes'",
      '# With --yes nobody is there to click through the window of an uninstaller.', "$Quiet = @(if ($Sure) { '--silent' }); $Yes = @(if ($Sure) { '-y' })",
      '# A window does not know what was installed after it was opened.', PATH,
      'function Has($name) { $c = Get-Command $name -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1; [bool]($c -and $c.Source -notlike "*\\WindowsApps\\*") }',
      '# What winget has unpacked itself stands in the list of Windows under a name that ends like this. winget does not always find it by its own name.', 'function Unpacked($id) { [bool](Get-Item "HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\$($id)_Microsoft.Winget.Source_8wekyb3d8bbwe", "HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\$($id)_Microsoft.Winget.Source_8wekyb3d8bbwe" -ErrorAction SilentlyContinue) }',
      'function There($id) { if (Unpacked $id) { return $true }; winget list --source winget --exact --id $id | Out-Null; -not $LASTEXITCODE }',
      'function Away($id) { if (Unpacked $id) { winget uninstall --source winget --product-code "$($id)_Microsoft.Winget.Source_8wekyb3d8bbwe" @Quiet } else { winget uninstall --source winget --exact --id $id @Quiet } }',
      '# Some uninstallers go on by themselves after winget has finished.', 'function Settle($id, $name) { foreach ($i in 1..24) { if (-not (There $id)) { return }; if ($i -eq 1) { Write-Host "Waiting for the uninstaller of $name." }; Start-Sleep 3 } }',
      'function Noted($id) { (Test-Path $Notes) -and (@(Get-Content $Notes) -contains $id) }',
      'function Wanted($id, $name) { if ($Sure) { if (Noted $id) { return $true }; Write-Host "$name stays, because the setup script has no note that it installed it."; return $false }; $q = if (Noted $id) { "Remove $($name)?" } else { "The setup script has no note that it installed $name, so it may have been here before. Remove it all the same?" }; (Read-Host "$q [y/N]") -like "y*" }',
      'function Gone($id, $name, $here) { if ($here) { Write-Host "$name is still here. The lines above say why." } else { Write-Host "$name is gone."; if (Test-Path $Notes) { Set-Content $Notes (@(Get-Content $Notes) -ne $id) } } }', '');
    for (const s of steps) { if (s.stays) { L.push(`Write-Host ${q(`${s.name} ${s.stays}`)}`, ''); continue; } const here = s.here ? `(${s.here})` : s.bin ? `(Has '${s.bin}')` : ''; if (s.goes) L.push(`Write-Host ${q(warn(s.name, s))}`); L.push(...(here ? [`if (-not ${here}) { Write-Host ${q(`${s.name} is not here`)} } elseif (Wanted '${s.id}' ${q(s.name)}) {`] : [`if (Wanted '${s.id}' ${q(s.name)}) {`]), ...s.commands.map(c => '  ' + surely(c)), ...(/^There '/.test(s.here) ? [`  Settle ${s.here.slice(6)} ${q(s.name)}`] : []), `  Gone '${s.id}' ${q(s.name)} ${here || '$false'}`, ...(s.leaves ? [`  Write-Host ${q(`What stays on the disk: ${s.leaves}.`)}`] : []), '}', ''); }
    L.push("Write-Host 'Done.'"); return L.join('\r\n') + '\r\n';
  }
  L.push('#!/usr/bin/env bash', '# Takes away what the setup script installed, the last tool first.', ...tell.map(x => '# ' + x), 'set -uo pipefail', `notes="$HOME/${NOTES}"; sure=\${1:-}; yes=; [ "$sure" = --yes ] && yes=-y`, `there() { ${HAVE[p.os]}; }`, ...({ linux: steps.some(s => s.commands?.some(c => c.includes('$(names '))) ? ['names() { for p; do if there "$p"; then echo "$p"; fi; done; }'] : [], fedora: [NAMES] }[p.os] || []), 'noted() { grep -qx "$1" "$notes" 2>/dev/null; }',
    'wanted() {', '  if [ "$sure" = --yes ]; then noted "$1" && return 0; echo "$2 stays, because the setup script has no note that it installed it."; return 1; fi', '  if noted "$1"; then printf \'Remove %s? [y/N] \' "$2"; else printf \'The setup script has no note that it installed %s, so it may have been here before. Remove it all the same? [y/N] \' "$2"; fi', '  read -r answer || return 1; case "$answer" in [yY]*) return 0;; *) return 1;; esac', '}',
    'gone() { # id, name, program', `  hash -r; echo "$2 is gone."; if [ -n "$3" ] && command -v "$3" >/dev/null 2>&1${p.os === 'mac' ? ' && [ "$(command -v "$3")" != "/usr/bin/$3" ]' : ''}; then echo "Another copy still answers: $(command -v "$3")"; fi`, '  forget "$1"', '}', 'forget() { if [ -f "$notes" ]; then grep -vx "$1" "$notes" > "$notes.new"; mv "$notes.new" "$notes"; fi; }', 'left() { echo "$1 is still here. The lines above say why."; }', '');
  for (const s of steps) {
    if (s.stays) { L.push(`echo ${q(`${s.name} ${s.stays}`)}`, ''); continue; } const here = s.here || (s.bin ? `command -v ${s.bin}${quiet}` : ''), end = [`gone ${s.id} ${q(s.name)} ${q(s.bin)}`, ...(s.leaves ? [`echo ${q(`What stays on the disk: ${s.leaves}.`)}`] : [])].join('; ');
    if (s.goes) L.push(`echo ${q(warn(s.name, s))}`); L.push(...(here ? [`if ! { ${here}; }; then echo ${q(`${s.name} is not here`)}; forget ${s.id}`, `elif wanted ${s.id} ${q(s.name)}; then`] : [`if wanted ${s.id} ${q(s.name)}; then`]), ...s.commands.map(c => '  ' + c), here ? `  if { ${here}; }; then left ${q(s.name)}; else ${end}; fi` : `  ${end}`, 'fi', '');
  }
  if (RC[p.os]) L.push(...new Set(p.steps.flatMap(s => (s.commands || []).map(c => tells(c, p.os))).filter(Boolean).map(c => `[ -d ${c.replace('export PATH=', '').replace(':$PATH', '')} ] || echo 'If ${RC[p.os]} has this line, you can delete it: ${c}'`))); L.push("echo 'Done.'"); return L.join('\n') + '\n';
}

/** The lines that the setup script needs for its notes, before and after the install commands of a step. `asked` says that the script has looked for the program first. */
export function noting(os, s, asked) {
  // Homebrew keeps some tools out of the path, and a few tools have no program to ask for. For those the list of the package manager says what was here before.
  const pkg = (s.commands || []).map(c => /^(?:brew install (?:--cask )?|sudo apt-get install -y |sudo dnf install -y |sudo pacman -S --needed --noconfirm |sudo snap install |winget install --source winget --exact --id )(\S+)/.exec(c)?.[1]).find(Boolean);
  // On Windows a tool may be there outside the Path. runs() asks winget and keeps the answer in $new.
  if (pkg && s.commands.some(c => c.startsWith('$d = '))) return { before: [], after: [`if ($new) { Note '${s.id}' }`] };
  if (asked && !(os === 'mac' && pkg)) return { before: [], after: [os === 'win' ? `if (-not $LASTEXITCODE) { Note '${s.id}' }` : `note ${s.id}`] };
  if (!pkg) return { before: [], after: [] }; if (os === 'win') return { before: [`winget list --source winget --exact --id ${pkg} | Out-Null; if ($LASTEXITCODE) { Note '${s.id}' }`], after: [] };
  return { before: [`${s.commands.some(c => c.startsWith('sudo snap')) ? `snap list ${pkg}${quiet}` : { mac: `brew list ${pkg}${quiet}`, linux: `dpkg -s ${pkg}${quiet}`, fedora: `rpm -q ${pkg}${quiet}`, arch: `pacman -Q ${pkg}${quiet}` }[os]} || note ${s.id}`], after: [] };
}
export const NOTE = os => (os === 'win' ? ['# Writes down what this script installs, for the script that takes it away again.', `function Note($id) { New-Item -ItemType Directory -Force (Join-Path $HOME '${NOTES.split('/')[0]}') | Out-Null; Add-Content (Join-Path $HOME '${NOTES.replace('/', '\\')}') $id }`] : ['# Writes down what this script installs, for the script that takes it away again.', `note() { mkdir -p "$HOME/${NOTES.split('/')[0]}" && echo "$1" >> "$HOME/${NOTES}"; }`]);
