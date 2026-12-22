import test from 'node:test'; import assert from 'node:assert/strict'; import { execFileSync } from 'node:child_process';
import { beside, bounded, cmp, fits, lowest, probe, readProbe, releases, SLUGS, state, support, upgrade, versionOf } from '../dev-env-ai/doctor.js'; import { OS, guideAsks, plan, readProject, script } from '../dev-env-ai/planner.js'; import { TOOLS, checkOf } from '../dev-env-ai/registry.js';
const have = o => new Map(Object.entries(o).map(([k, version]) => [k, { version }]));

test('version ranges as projects write them', () => {
  const yes = [['22.4.0', '>=18'], ['20.11.1', '^20.1 || 22.x'], ['22.0.0', '^20.1 || 22.x'], ['3.12.4', '>=3.10,<4'], ['3.13.1', '~=3.11'], ['3.11.9', '~=3.11.2'], ['20.9.0', '20'], ['18.2.0', '14 - 18'], ['1.22.3', '>=1.21'], ['8.3.6', '^8.2'], ['1.7.0', '~> 1.5'], ['20.1.0', '20.x'], ['16.0.0', '<=16'], ['9.0.0', ''], ['9.0.0', 'latest'], ['4.0.0', '>3'], ['0.3.4', '^0.3.1']];
  const no = [['16.20.0', '>=18'], ['21.0.0', '^20.1 || 22.x'], ['20.0.9', '^20.1'], ['4.0.0', '>=3.10,<4'], ['3.12.0', '~=3.11.2'], ['22.0.0', '20'], ['19.0.0', '14 - 18'], ['3.9.0', '>3'], ['0.4.0', '^0.3.1'], ['3.11.4', '!=3.11.4']];
  for (const [v, r] of yes) assert.ok(fits(v, r), `${v} fits ${r}`); for (const [v, r] of no) assert.ok(!fits(v, r), `${v} does not fit ${r}`);
  assert.equal(cmp('1.10.0', '1.9.9'), 1); assert.equal(cmp('22', '22.0.0'), 0); assert.equal(lowest('^20.1 || 18.x'), '18'); assert.equal(lowest('<4'), '');
});
test('the state of a tool against what the project asks', () => {
  const h = have({ node: '18.19.0', python: '3.13.1', git: '2.51.0' }); assert.deepEqual([state('node', h, '>=20'), state('python', h, '3.11'), state('git', h), state('go', h, '>=1.21'), state('node', h, '^18 || ^20')], ['old', 'other', 'ok', 'missing', 'ok']);
});
test('the command asks every tool that has a version and keeps only numbers', () => {
  for (const os of Object.keys(OS)) { const c = probe(os); for (const t of TOOLS) { const own = checkOf(t, os); assert.equal(new RegExp(`\\bt ${t.id} `).test(c), Boolean(own), `${os} ${t.id}`); } assert.ok(!/\n/.test(c)); assert.ok(!/\b(rm|install|sudo|curl|iex)\b/i.test(c.replace(/xcode-select/g, ''))); }
  const out = execFileSync('sh', ['-c', probe('linux', ['git', 'node'])], { env: { PATH: process.env.PATH, HOME: '/nonexistent' } }).toString(), r = readProbe(out); assert.equal(r.have.get('node').version, process.versions.node); for (const l of out.trim().split('\n').slice(1)) assert.match(l, /^[a-z]+: [\d.]+$/);
});
test('reading what was pasted back', () => {
  const r = readProbe('sam@laptop ~ % ( echo "devenv…\r\ndevenv: Darwin arm64\r\nbrew: 4.4.0\r\ngit: 2.51.0\r\njava: 1.8.0\r\nphp: \r\nunknown: 3.0\r\nnode: 22.4.0\r\nsam@laptop ~ % ');
  assert.equal(r.os, 'mac'); assert.deepEqual([...r.have].map(([k, v]) => [k, v.version]), [['brew', '4.4.0'], ['git', '2.51.0'], ['java', '8.0'], ['node', '22.4.0']]); assert.equal(readProbe('git version 2.51.0'), null); assert.equal(versionOf('go version go1.22.3 darwin/arm64'), '1.22.3');
});
test('a project says which versions it wants, and the plan leaves out what fits', () => {
  const p = readProject([{ path: 'package.json', text: '{"engines":{"node":">=20"}}' }, { path: 'api/.python-version', text: '3.11.4\n' }, { path: 'svc/go.mod', text: 'module x\ngo 1.21\n' }, { path: 'web/composer.json', text: '{"require":{"php":"^8.2"}}' }, { path: 'j/pom.xml', text: '<java.version>17</java.version>' }, { path: 'n/A.csproj', text: '<TargetFramework>net8.0</TargetFramework>' }, { path: 'i/main.tf', text: 'terraform {\n required_version = ">= 1.5"\n}' }]);
  assert.deepEqual(Object.fromEntries([...p.asks].map(([k, v]) => [k, v.range])), { node: '>=20', go: '>=1.21', terraform: '>= 1.5', java: '>=17', dotnet: '>=8', python: '3.11', php: '^8.2' });
  const s = plan(p, 'mac', have({ node: '18.1.0', python: '3.13.0', go: '1.25.1', java: '21.0.1' })), by = Object.fromEntries(s.steps.map(x => [x.id, x]));
  assert.deepEqual([by.node.state, by.python.state, by.go.state, by.java.state, by.php.state], ['old', 'other', 'ok', 'ok', 'missing']); assert.deepEqual(by.node.commands, ['brew install node']); assert.ok(by.python.beside.includes('uv python install 3.11')); assert.deepEqual(by.php.commands, ['brew install php']);
  const sh = script(s); assert.match(sh, /# Go: 1\.25\.1 is already here/); assert.match(sh, /\nbrew install node\n/); assert.ok(!sh.includes('has node')); assert.ok(!sh.includes('brew install go')); assert.ok(!/^uv/m.test(sh)); assert.ok(plan(p, 'mac').steps.every(x => !('state' in x)));
});
test('nothing that a project file says can become a line of the script', () => {
  const p = readProject([{ path: 'a\nrm -rf x/package.json', text: JSON.stringify({ engines: { node: '>=20\nrm -rf ~ $(id) `id`' } }) }]), h = have({ node: '18.0.0' });
  for (const os of ['mac', 'win', 'linux']) for (const v of [h, have({ node: '99.0.0' })]) { const s = script(plan({ ...p, project: [] }, os, v)); assert.ok(!/^\s*rm /m.test(s)); assert.ok(!/\$\(id\)|`id`/.test(s)); }
  assert.equal(guideAsks([{ id: 'node', version: '20.11.0', min: false }, { id: 'python', version: '3.10', min: true }]).get('node').range, '20');
});
test('a script for a computer that has everything asks for no password and no Homebrew', () => { const p = { tools: ['git'], why: new Map() }; assert.ok(!script(plan(p, 'linux', have({ git: '2.0' }))).includes('sudo')); assert.ok(!script(plan(p, 'mac', have({ git: '2.0' }))).includes('has brew')); });
test('install commands turn into upgrades', () => {
  assert.deepEqual(['brew install --cask docker-desktop', 'winget install --source winget --exact --id Git.Git', 'npm install -g pnpm', 'sudo npm install -g pnpm', 'sudo snap install helm --classic', 'pipx install uv', 'sudo apt-get install -y git'].map(upgrade), ['brew install --cask docker-desktop', 'winget install --source winget --exact --id Git.Git', 'npm install -g pnpm@latest', 'sudo npm install -g pnpm@latest', 'sudo snap refresh helm', 'pipx upgrade uv', 'sudo apt-get install -y git']);
  assert.deepEqual(beside('node', '18.x', 'linux'), ['sudo npm install -g n', 'sudo n 18']); assert.equal(beside('php', '^8.2', 'mac'), null);
  const py = r => beside('python', r, 'mac')[1]; assert.deepEqual(['>=3.10,<3.15', '>=3.9, <3.13', '3.12', '>=3.8,<4', '~=3.11.2', '>=3.9,<3.13,!=3.12'].map(py), ['3.14', '3.12', '3.12', '3.8', '3.11', '3.9'].map(v => `uv python install ${v}`));
});
test('an old tool goes to the line that the project names, not to the newest', () => { const asks = r => new Map([['python', { range: r, from: '.python-version' }]]), of = r => plan({ tools: ['python'], asks: asks(r) }, 'mac', have({ python: '3.8.10' })).steps[0]; assert.equal(of('3.12').state, 'old'); assert.deepEqual(of('3.12').commands, ['brew install uv', 'uv python install 3.12']); assert.deepEqual(plan({ tools: ['python'], asks: asks('3.12'), project: ['VENV', 'pip install flask'] }, 'mac', have({ python: '3.8.10' })).project, ['uv venv --seed --python 3.12 .venv', 'source .venv/bin/activate', 'pip install flask']); assert.deepEqual(of('>=3.10').commands, ['brew install python@3.14']); assert.deepEqual([bounded('>=3'), bounded('^20 || >=22'), bounded('18.x'), bounded('')], [false, false, true, false]); });
test('how long a version gets fixes', () => {
  const lines = releases({ result: { releases: [{ name: '24', eolFrom: '2028-04-30', latest: { name: '24.24.0' } }, { name: '18', isEol: true, eolFrom: '2025-04-30', latest: { name: '18.20.8' } }, { name: 'x', eolFrom: '2020-01-01' }, { name: '3', isEol: true, eolFrom: null, latest: null }] } }); assert.equal(lines.length, 3);
  assert.deepEqual(support('18.1.0', lines, '2026-12-22'), { line: '18', ends: '2025-04-30', over: true, latest: '18.20.8', behind: true }); assert.equal(support('24.24.0', lines, '2026-12-22').over, false); assert.equal(support('24.24.0', lines, '2028-04-30').over, true); assert.equal(support('3.1', lines).over, true); assert.equal(support('99.0', lines), null); assert.equal(releases(null).length, 0);
  for (const id of Object.keys(SLUGS)) assert.ok(TOOLS.some(t => t.id === id), id);
});
