import test from 'node:test'; import assert from 'node:assert/strict';
import { START, begin, clashes, forSystem, typing } from '../dev-env-ai/start.js'; import { STACKS } from '../dev-env-ai/registry.js'; import { OS, detect, plan, script } from '../dev-env-ai/planner.js'; import { editorFiles } from '../dev-env-ai/tasks.js';
const wish = text => { const d = detect(text); return { tools: d.tools, ...begin(d.stacks, d.tools) }; }, named = n => STACKS.find(s => s.name === n);

test('start: every framework has a way to start, and nothing else has', () => {
  assert.deepEqual(Object.keys(START).sort(), STACKS.map(s => s.name).sort());
  for (const [name, l] of Object.entries(START)) for (const s of l) { assert.ok(s.run, name); assert.ok(s.at || s.says, `${name} says neither where it answers nor what happens`); if (s.at) assert.match(s.at, /^http:\/\/localhost:\d{4}(\/|$)/); }
});
test('start: the folder a project starts in is one that its commands make', () => {
  for (const s of STACKS) { const { project, starts } = begin([s]); for (const x of starts) if (x.in) for (const os of Object.keys(OS)) assert.ok(project.map(c => forSystem(c, os)).some(c => new RegExp(`(^|[ =])${x.in}( |"|$|\\.zip)`).test(c)), `${s.name}: nobody makes ${x.in} on ${os}`); }
});
test('start: two frameworks do not make the same folder', () => {
  const { project, starts } = wish('React with Laravel'), text = project.join('\n'); assert.ok(!/\bmy-app\b/.test(text), text); assert.match(text, /laravel-app/); assert.match(text, /react-app/); assert.deepEqual(starts.map(s => s.in).sort(), ['laravel-app', 'react-app']);
  assert.match(wish('React').project.join(), /my-app/); const names = STACKS.filter(s => JSON.stringify(s.project).includes('my-app')), all = begin(names).starts.map(s => s.in).filter(x => /-app$/.test(x || '')); assert.equal(new Set(all).size, all.length);
});
test('start: a framework that begins with SQLite says where the named server is set, and Phoenix and Rails get it at once', () => {
  assert.match(wish('Django with PostgreSQL').starts[0].says, /begins with SQLite.*PostgreSQL is set in DATABASES/); assert.equal(wish('Django').starts[0].says, '');
  assert.match(wish('Phoenix').project.join(), /--database sqlite3/); const p = wish('Phoenix with Postgres'); assert.doesNotMatch(p.project.join(), /--database/); assert.match(p.starts[0].says, /looks for PostgreSQL/);
  const rails = (text, os) => plan(wish(text), os).project.join('\n'); for (const os of Object.keys(OS)) { assert.match(rails('Rails with Postgres', os), /rails"? new my-app --database=postgresql$/m); assert.doesNotMatch(rails('Rails', os), /--database/); }
  // The gems of Ubuntu and Arch belong to the system, so a person's own go to the home folder and the project remembers it.
  const keep = '\\n\\(cd my-app && bundle config set --local path "\\2"\\)$'; assert.match(rails('Rails', 'linux'), new RegExp(`^GEM_HOME="(.+)" gem install --no-document --bindir "\\1/bin" rails\\nGEM_HOME="\\1" BUNDLE_PATH="(.+)" "\\1/bin/rails" new my-app${keep}`, 'm')); assert.match(rails('Rails', 'arch'), new RegExp(`^GEM_HOME="(.+)" BUNDLE_PATH="(.+)" gem exec rails new my-app${keep}`, 'm'));
  assert.match(rails('Rails', 'fedora'), /\ngem exec rails new my-app$/); assert.equal(rails('Rails', 'mac'), 'gem exec rails new my-app');
  // Jekyll reads erb, which Arch keeps apart from ruby. Its first try there stopped with "cannot load such file -- erb".
  assert.match(rails('Jekyll', 'arch'), /^sudo pacman -S --needed --noconfirm base-devel ruby-erb$/m); for (const os of ['mac', 'win', 'linux', 'fedora']) assert.doesNotMatch(rails('Jekyll', os), /ruby-erb/);
});
test('start: two that want one port are named', () => { assert.deepEqual(clashes(wish('Flask and Laravel').starts).map(x => x.sort()), [['8000', 'Flask', 'Laravel']]); assert.deepEqual(clashes(wish('React with Django').starts), []); });
test('start: what only one system needs shows up there and nowhere else', () => {
  const { tools, project } = wish('Tauri'), on = os => plan({ tools, project }, os).project; assert.match(on('linux')[0], /^sudo apt-get install -y libwebkit2gtk/); assert.match(on('fedora')[0], /^sudo dnf/); assert.match(on('arch')[0], /^sudo pacman/); for (const os of ['mac', 'win']) assert.match(on(os)[0], /^npm create/); assert.equal(forSystem({ linux: 'x' }, 'mac'), '');
});
test('start: a framework without packages for the newest Python gets one that it supports, where the system brings the newest', () => {
  const w = wish('TensorFlow'), on = (os, have) => plan(w, os, have), py = p => p.steps.find(s => s.id === 'python'); assert.deepEqual(w.asks.get('python'), { range: '>=3.10,<3.15', from: 'TensorFlow' });
  assert.deepEqual(py(on('fedora')).commands, ['sudo dnf install -y python3 python3-pip', 'sudo dnf install -y uv', 'uv python install 3.14']); assert.equal(on('fedora').project[0], 'uv venv --seed --python 3.14 .venv'); assert.equal(on('arch').project[0], 'uv venv --seed --python 3.14 .venv');
  for (const [os, first] of [['mac', 'python3.14 -m venv .venv'], ['linux', 'python3 -m venv .venv']]) { assert.equal(on(os).project[0], first); assert.ok(!py(on(os)).commands.join().includes('uv')); } assert.deepEqual(py(on('mac')).commands, ['brew install python@3.14']);
  const is = v => new Map([['python', { version: v }]]); assert.equal(on('mac', is('3.15.1')).project[0], 'uv venv --seed --python 3.14 .venv'); assert.equal(on('fedora', is('3.14.2')).project[0], 'python3 -m venv .venv');
  // A computer that has some Python already still needs uv for the other one.
  assert.match(script(on('fedora')), /^if command -v uv >\/dev\/null 2>&1 && uv python find 3\.14 >\/dev\/null 2>&1; then .*\n(  .*\n)*  sudo dnf install -y uv$/m); assert.match(script(on('linux')), /^if python3 -c 'import ensurepip' >\/dev\/null 2>&1; then/m); const make = JSON.parse(editorFiles({ tools: w.tools, asks: w.asks, project: w.project, begin: w.starts })[0].text).tasks.find(t => /^Install Python 3/.test(t.label)); assert.match(JSON.stringify(make), /command -v uv/);
  assert.equal(wish('PyTorch').asks.size, 0); const guide = new Map([['python', { range: '3.12', from: 'the guide' }]]); assert.ok(!py(plan({ tools: ['python'], asks: guide }, 'fedora')).commands.join().includes('uv'), 'a guide has its own commands');
});
test('start: a bot reads its token from .env and never has it in the code, and two bots have files of their own', () => {
  const l = ['discord.js', 'discord.py', 'grammY', 'python-telegram-bot'], files = l.map(n => START[n][0].file.path); assert.equal(new Set(files).size, 4);
  for (const n of l) { const { file, run, says } = START[n][0], name = /telegram|gram/i.test(n) ? 'TELEGRAM_TOKEN' : 'DISCORD_TOKEN'; assert.ok(run.endsWith(' ' + file.path), n); assert.match(file.text, new RegExp(`(?:process\\.env\\.|os\\.getenv\\(")${name}`), n); assert.match(file.text, /No token yet/, n); assert.match(says, new RegExp(`\\.env, as one line: ${name}=`), n); assert.match(says, /show it to nobody.*\.gitignore/, n); assert.doesNotMatch(file.text, /\d{6,}|[A-Za-z\d_-]{24,}/, n); }
});
test('start: PowerShell gets its two dashes in quotes', () => {
  for (const s of STACKS) { const b = begin([s]), p = plan({ tools: s.tools, project: b.project, begin: b.starts }, 'win'); for (const c of [...p.project, ...b.starts.flatMap(x => typing(x, 'win'))]) assert.doesNotMatch(c, / -- /, c); }
  assert.match(plan({ tools: ['node'], project: named('React').project }, 'mac').project[0], / -- --template/);
});
test('start: the script names the start as a remark and runs none of it', () => {
  for (const os of Object.keys(OS)) { const w = wish('Flask'), text = script(plan({ tools: w.tools, project: w.project, begin: w.starts }, os)); assert.match(text, /^# flask run --debug --port 8000\r?$/m); assert.match(text, /^# It answers at http:\/\/localhost:8000\r?$/m); assert.doesNotMatch(text, /^flask/m); }
});
test('start: the tasks of VS Code save the first file, prepare the project and start it', () => {
  const w = wish('Django'), files = editorFiles({ tools: w.tools, project: w.project, begin: w.starts }), t = JSON.parse(files[0].text).tasks, by = n => t.find(x => x.label === n); assert.match(by('Create the project').osx.command, /manage\.py migrate/); assert.match(by('Start: python manage.py runserver').linux.command, /activate && python manage\.py runserver/); assert.ok(files[0].main.includes('Start: python manage.py runserver'));
  const f = wish('FastAPI'), l = editorFiles({ tools: f.tools, project: f.project, begin: f.starts }); assert.equal(l.find(x => x.path === 'main.py').text, START.FastAPI[0].file.text); assert.match(JSON.parse(l[0].text).tasks.find(x => x.label === 'Start: fastapi dev main.py').linux.command, /activate && fastapi dev/);
  const r = wish('React'), j = JSON.parse(editorFiles({ tools: r.tools, project: r.project, begin: r.starts })[0].text).tasks; assert.match(j.find(x => x.label === 'Create the project').osx.command, /\(cd "my-app" && npm install\)/); assert.match(j.find(x => x.label === 'Start: npm run dev (my-app)').windows.command, /Push-Location 'my-app'; npm run dev/);
  const d = wish('data science'); assert.ok(!d.tools.includes('jupyter')); assert.match(editorFiles({ tools: d.tools, project: d.project, begin: d.starts }).find(x => x.path.endsWith('extensions.json')).text, /ms-toolsai\.jupyter/);
});
