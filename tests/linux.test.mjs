import test from 'node:test'; import assert from 'node:assert/strict'; import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { anyLinux, familyOf, onFamily } from '../dev-env-ai/linux.js'; import { TOOLS, STACKS } from '../dev-env-ai/registry.js'; import { OS, detect, plan, readProject, script, vet } from '../dev-env-ai/planner.js';
import { beside, probe, readProbe, upgrade } from '../dev-env-ai/doctor.js'; import { explain } from '../dev-env-ai/errors.js'; import { readGuide, known } from '../dev-env-ai/guide.js'; import { projectFiles } from '../dev-env-ai/files.js'; import { editorFiles } from '../dev-env-ai/tasks.js'; import { WANT } from '../dev-env-ai/github.js'; import { ended, pin } from '../scripts/lib/pins.mjs';
const cmds = (tools, system) => plan({ tools }, system).steps.flatMap(s => s.commands || []), said = (text, system) => explain(text, system).flatMap(e => e.steps.map(s => s.cmd)).filter(Boolean).join('\n');

test('each Linux gets its own package manager, and no other', () => {
  const all = TOOLS.map(t => t.id); assert.deepEqual(Object.keys(OS), ['mac', 'win', 'linux', 'fedora', 'arch']);
  for (const [system, own, others] of [['linux', /apt-get|snap/, /\b(dnf|pacman)\b/], ['fedora', /dnf/, /\b(apt-get|snap|pacman)\b/], ['arch', /pacman/, /\b(apt-get|snap|dnf)\b/]]) { const l = cmds(all, system).join('\n'); assert.match(l, own); assert.doesNotMatch(l, others); assert.doesNotMatch(l, /brew|winget/); }
  assert.deepEqual(cmds(['postgres'], 'fedora'), ['sudo dnf install -y postgresql-server', 'sudo postgresql-setup --initdb', 'sudo systemctl enable --now postgresql']); assert.equal(cmds(['docker'], 'arch').at(-1), 'sudo systemctl enable --now docker');
  assert.deepEqual(cmds(['rust'], 'fedora'), ['sudo dnf install -y rustup', 'rustup-init -y']); assert.deepEqual(cmds(['rust'], 'linux'), ['sudo apt-get install -y rustup', 'rustup default stable']);
  for (const system of Object.keys(OS)) for (const s of plan({ tools: all }, system).steps) assert.ok(s.commands || s.link, `${s.id} on ${system} has neither a command nor an address`);
});
test('Arch is brought up to date before the first package, Ubuntu reads its lists, Fedora needs neither', () => {
  const s = system => script(plan({ tools: ['git'] }, system)); assert.match(s('arch'), /pacman -Syu\n[^]*pacman -S --needed --noconfirm git/); assert.match(s('linux'), /apt-get update/); assert.doesNotMatch(s('fedora'), /makecache|update/);
});
test('the computer says which Linux it is', () => {
  assert.equal(familyOf('Linux x86_64 ID=ubuntu ID_LIKE=debian'), 'linux'); assert.equal(familyOf('Linux aarch64 ID=fedora'), 'fedora'); assert.equal(familyOf('ID="almalinux" ID_LIKE="rhel centos fedora"'), 'fedora'); assert.equal(familyOf('ID=manjaro ID_LIKE=arch'), 'arch'); assert.equal(familyOf('Linux x86_64'), 'linux');
  for (const system of ['linux', 'fedora', 'arch']) { const out = execFileSync('sh', ['-c', probe(system, ['git'])], { env: { PATH: process.env.PATH } }).toString(); assert.match(out, /^devenv: \w+ \w+/); assert.ok(readProbe(out)); } assert.equal(readProbe('devenv: Linux x86_64 ID=fedora \ngit: 2.51.0').os, 'fedora'); assert.doesNotMatch(probe('mac', ['git']), /os-release/);
});
test('newer versions and second versions', () => {
  assert.equal(upgrade('sudo dnf install -y golang'), 'sudo dnf upgrade -y golang'); assert.equal(upgrade('sudo pacman -S --needed --noconfirm go'), 'sudo pacman -Syu --noconfirm go'); assert.deepEqual(beside('python', '3.11.x', 'fedora'), ['sudo dnf install -y uv', 'uv python install 3.11']); assert.deepEqual(beside('node', '20', 'arch'), ['sudo npm install -g n', 'sudo n 20']);
  for (const c of ['sudo dnf install -y git', 'sudo pacman -S --needed --noconfirm git', 'sudo pacman -Syu']) assert.ok(vet(c).ok, c); assert.ok(!vet('sudo pacman -Rns git').ok); assert.ok(!vet('sudo dnf remove git').ok);
});
test('the way out of an error is told for the Linux at hand', () => {
  assert.equal(onFamily('sudo apt-get install -y build-essential', 'arch'), 'sudo pacman -S --needed --noconfirm base-devel'); assert.equal(onFamily('sudo snap install node --classic', 'fedora'), ''); assert.equal(onFamily('sudo apt-get install unheard-of', 'fedora'), ''); assert.equal(onFamily('sudo systemctl start mysql', 'arch'), 'sudo systemctl start mariadb'); assert.equal(onFamily('df -h .', 'arch'), 'df -h .'); assert.equal(onFamily('sudo apt-get update', 'linux'), 'sudo apt-get update');
  assert.match(said('Error: pg_config executable not found.', 'fedora'), /dnf install -y libpq-devel/); assert.doesNotMatch(said('Error: pg_config executable not found.', 'arch'), /apt/); assert.match(said('connect ECONNREFUSED 127.0.0.1:6379', 'fedora'), /systemctl start valkey/);
  assert.match(said('No match for argument: ripgrepp\nError: Unable to find a match: ripgrepp', 'fedora'), /dnf search ripgrepp/); assert.match(said('error: target not found: nodejs-lts', 'arch'), /pacman -Ss nodejs-lts/); assert.match(explain('error: failed to init transaction (unable to lock database)', 'arch')[0].title, /pacman/i); assert.match(said('error: foo: signature from "A B <a@b.c>" is unknown trust', 'arch'), /archlinux-keyring/);
});
test('one file for a team with different kinds of Linux: the package manager that is there decides', () => {
  assert.equal(anyLinux(() => 'npm ci'), 'npm ci'); const c = anyLinux(system => `echo ${system}`), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'any-')); for (const [bin, system] of [['dnf', 'fedora'], ['pacman', 'arch'], ['apt-get', 'linux']]) { const p = path.join(dir, system); fs.mkdirSync(p); fs.writeFileSync(path.join(p, bin), '#!/bin/sh\n', { mode: 0o755 }); assert.equal(execFileSync('/bin/bash', ['-c', c], { env: { PATH: p } }).toString().trim(), system); }
  assert.throws(() => execFileSync('/bin/bash', ['-c', c], { env: { PATH: '/nonexistent' }, stdio: 'pipe' })); const t = JSON.parse(editorFiles({ tools: ['git'] })[0].text).tasks.find(x => x.label === 'Install Git').linux.command; for (const w of ['apt-get install -y git', 'dnf install -y git', 'pacman -S --needed --noconfirm git']) assert.ok(t.includes(w), w);
});
test('a guide for one Linux names the same tools on another', () => {
  for (const [name, id] of [['postgresql-server', 'postgres'], ['base-devel', 'cpp'], ['github-cli', 'gh'], ['moby-engine', 'docker'], ['python-poetry', 'poetry'], ['R', 'r'], ['jdk21-openjdk', 'java'], ['erlang', 'elixir']]) assert.equal(known(name), id, name);
  const g = readGuide('# Setup\n\n```sh\nsudo pacman -Syu --needed postgresql redis\nsudo dnf install -y golang\n```\n'); for (const id of ['postgres', 'redis', 'go']) assert.ok(g.tools.includes(id), id);
});
test('the tools that the original knew are here: Perl, Elixir, Scala, Tomcat, Conda, Poetry, Pipenv', () => {
  for (const [wish, id] of [['a Perl script with cpanm', 'perl'], ['Phoenix app', 'elixir'], ['Scala with sbt', 'sbt'], ['servlets on Tomcat', 'tomcat'], ['anaconda for my course', 'conda'], ['a poetry project', 'poetry'], ['pipenv', 'pipenv'], ['minikube', 'minikube'], ['Nuxt site', 'node']]) assert.ok(detect(wish).tools.includes(id), wish);
  assert.deepEqual(plan({ tools: ['scala'] }, 'mac').steps.map(s => s.id), ['java', 'scala']); const boot = STACKS.find(s => s.name === 'Spring Boot').project; assert.match(plan({ tools: ['java'], project: boot }, 'win').project[0], /^curl\.exe -o my-app\.zip "https:/); assert.match(plan({ tools: ['java'], project: boot }, 'arch').project[0], /^curl -o /);
});
test('projects of Poetry, Pipenv, Conda, Elixir, sbt and Perl are read from their own files', () => {
  const read = (...files) => readProject(files.map(([path, text]) => ({ path, text })));
  let r = read(['pyproject.toml', '[tool.poetry]\nname = "x"\n[tool.poetry.dependencies]\npython = "^3.11"\n[tool.poetry.group.dev.dependencies]\npytest = "*"\n'], ['poetry.lock', '']); assert.deepEqual([r.tools, r.project, r.tests, r.asks.get('python')], [['python', 'poetry'], ['poetry install'], ['poetry run pytest'], { range: '^3.11', from: 'pyproject.toml' }]);
  r = read(['api/Pipfile', '[packages]\nflask = "*"\n[dev-packages]\npytest = "*"\n[requires]\npython_version = "3.12"\n']); assert.deepEqual([r.tools, r.project, r.tests, r.asks.get('python').range], [['python', 'pipenv'], ['cd "api" && pipenv install --dev'], ['cd "api" && pipenv run pytest'], '3.12']);
  r = read(['environment.yml', 'name: stats\nchannels:\n  - conda-forge\ndependencies:\n  - python=3.12\n  - pytest\n']); assert.deepEqual([r.tools, r.project, r.tests], [['conda'], ['conda env create -f environment.yml'], ['conda run -n stats pytest']]); assert.match(r.notes.at(-1), /^“conda activate stats” opens .*“conda init”.*On Windows use “Miniforge Prompt”/, 'conda.bat opens it only in the window of cmd, and Homebrew leaves conda init to the visitor'); assert.deepEqual(read(['environment.yml', 'name: a; rm -rf\ndependencies:\n  - pytest\n']).tests, []); assert.deepEqual(read(['environment.yml', 'env: test\n']).tools, []);
  r = read(['mix.exs', 'def project, do: [app: :shop, elixir: "~> 1.15", deps: deps()]\n{:phoenix, "~> 1.7"}, {:postgrex, ">= 0.0.0"}']); assert.deepEqual([r.tools, r.project, r.tests, r.starts, r.asks.get('elixir').range], [['elixir', 'postgres'], ['mix deps.get'], ['mix test'], ['mix phx.server'], '~> 1.15']);
  assert.deepEqual(read(['build.sbt', 'scalaVersion := "3.5.2"']).tests, ['sbt test']); assert.deepEqual(read(['cpanfile', "requires 'Mojolicious';"]).project, ['cpanm --installdeps .']); for (const f of ['poetry.lock', 'Pipfile', 'environment.yml', 'mix.exs', 'build.sbt', 'x/cpanfile']) assert.match(f, WANT);
});
test('the container for everyone has them too', () => {
  const dev = tools => JSON.parse(projectFiles({ tools }).files[0].text); assert.match(dev(['poetry']).postCreateCommand, /pipx install poetry/); assert.match(dev(['elixir']).postCreateCommand, /ppa:rabbitmq.* && sudo apt-get install -y elixir erlang/); assert.deepEqual(Object.values(dev(['kubectl', 'helm', 'minikube']).features), [{}]); assert.deepEqual(Object.values(dev(['kubectl']).features), [{ helm: 'none', minikube: 'none' }]); assert.ok(Object.keys(dev(['conda']).features)[0].endsWith('conda:1')); assert.deepEqual(projectFiles({ tools: ['scala'] }).left, ['Scala']);
});

test('a pinned version that gets no more fixes is noticed', () => {
  assert.deepEqual(['postgresql@17', 'Python.Python.3.14', 'openjdk-21-jdk', 'dotnet-sdk-10.0', 'git'].map(pin), ['17', '3.14', '21', '10.0', '']);
  const lines = { net: [['10', '2028-11-14', ''], ['9', '2026-11-10', ''], ['8', '2026-11-10', '']], cat: [['10.1', null, ''], ['10.0', '2022-10-31', '']], lite: [['4', '2020-01-01', '']] };
  const l = ended([{ id: 'net', winget: 'Net.SDK.9', apt: 'net-sdk-8.0', dnf: 'net-sdk-10.0' }, { id: 'cat', apt: 'tomcat10' }, { id: 'lite', apt: 'lite3' }], lines, '2026-12-22');
  assert.deepEqual(l.map(x => [x.field, x.name, x.end]), [['winget', 'Net.SDK.9', '2026-11-10'], ['apt', 'net-sdk-8.0', '2026-11-10']]); assert.deepEqual(ended([{ id: 'net', winget: 'Net.SDK.9' }], lines, '2026-11-01'), []);
});

test('a system that brings another version says which', () => {
  assert.equal(plan({ tools: ['java'] }, 'fedora').steps[0].name, 'Java 25'); assert.equal(plan({ tools: ['java'] }, 'arch').steps[0].name, 'Java 21 (Temurin)');
});

test('what a real installation on Ubuntu showed', () => {
  // Ubuntu 24.04 has Node 18, which gets no more fixes, and a Gradle of 2018 that stops at Java 21.
  assert.deepEqual(plan({ tools: ['node'] }, 'linux').steps[0].commands, ['sudo apt-get install -y nodejs npm curl', 'sudo npm install -g n', 'sudo n lts']);
  const gradle = plan({ tools: ['gradle'] }, 'linux').steps.at(-1); assert.equal(gradle.commands, null); assert.equal(gradle.link, 'https://gradle.org/install/');
  const [e] = explain("** (Mix) You're trying to run :phx_new on Elixir v1.14.0 but it has declared in its mix.exs file it supports only Elixir ~> 1.15", 'linux'); assert.match(e.why, /wants Elixir 1\.15 or newer/); assert.match(e.steps[0].cmd, /ppa:rabbitmq/); assert.match(explain('Phoenix v1.8.1 requires at least Elixir v1.15', 'arch')[0].steps[0].cmd, /^sudo pacman -Syu elixir erlang$/);
});

test('an error is not a version', { skip: process.platform === 'win32' }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'probe-')), put = (n, s) => { fs.writeFileSync(path.join(dir, n), `#!/bin/sh\n${s}\n`); fs.chmodSync(path.join(dir, n), 0o755); };
  put('gradle', `echo "Could not determine java version from '21.0.13.1'." >&2; exit 1`); put('mvn', "echo 'Apache Maven 3.9.11'");
  const got = readProbe(execFileSync('sh', ['-c', probe('linux', ['gradle', 'maven'])], { env: { PATH: `${dir}:${process.env.PATH}` } }).toString()); assert.equal(got.have.get('maven').version, '3.9.11'); assert.equal(got.have.has('gradle'), false);
});
