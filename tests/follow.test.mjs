import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { follow } from '../dev-env-ai/follow.js'; import { hasHeadings, isGuide, readGuide, risk, SAMPLE } from '../dev-env-ai/guide.js'; import { editorFiles } from '../dev-env-ai/tasks.js';
const sh = t => '```bash\n' + t + '\n```\n', steps = (text, sys = 'mac') => follow(readGuide(text), sys), tasks = text => { const g = readGuide(text), l = editorFiles({ tools: g.tools, guide: g }); return { ...l[0], json: JSON.parse(l[0].text) }; }, task = (t, label) => t.json.tasks.find(x => x.label === label), runs = s => s.parts.map(p => p.run).filter(Boolean);

test('the example guide becomes four steps, two programs that keep running, and one command that stays out', () => {
  const t = tasks(SAMPLE); assert.deepEqual(t.main, ['Set up this computer', 'Follow the guide', 'Start the project']); assert.deepEqual(task(t, 'Follow the guide').dependsOn, ['Guide 1: Get the code', 'Guide 2: Start the databases', 'Guide 3: Start the API', 'Guide 4: Start the web app']); assert.equal(task(t, 'Follow the guide').dependsOrder, 'sequence');
  assert.deepEqual(task(t, 'Start the project').dependsOn, ['Start: uvicorn orders.main:app --reload --port 8000', 'Start: pnpm dev']); assert.ok(task(t, 'Start: pnpm dev').isBackground); assert.deepEqual(t.left, [{ cmd: 'docker compose down -v', why: 'It deletes something for good.' }]); assert.ok(!t.text.includes('down -v'));
});
test('no step holds what VS Code reads in another way', () => {
  const t = tasks('## A\n' + sh('git clone https://example.com/x/shop.git "my shop"\ncd "my shop"\npsql "${DB}" -c "select 1"\necho "it\'s ${HOME}" > a.txt\nnpx create @scope/thing -- --yes\nexport MODE_X="a b"\npython manage.py migrate')); assert.ok(!t.text.includes('${'));
  for (const x of t.json.tasks) if (x.windows) assert.ok(!x.windows.command.includes('"'), x.windows.command); assert.match(task(t, 'Guide 1: A').windows.command, /npx create '@scope\/thing' '--' --yes; /);
});
test('a choice between package managers is one step, and the same command in another folder is a second one', () => {
  const s = steps('## Start\n' + sh('npm install\n# or\nyarn\n# or\npnpm install\n\nnpm run dev\n# or\nyarn dev\n# or\nbun dev')); assert.deepEqual(runs(s.steps[0]), ['npm install']); assert.deepEqual(s.starts.map(x => x.cmd), ['npm run dev']);
  const two = steps('## All\n' + sh('cd api && npm install\ncd ../web\nnpm install')); assert.deepEqual(two.steps[0].parts.map(p => p.go || p.run), ['api', 'npm install', '../web', 'npm install']);
});
test('what a person has to decide waits for them, and what deletes never runs', () => {
  const s = steps('## Tools\n' + sh('curl -fsSL https://example.com/x.sh | sh\ngit remote add up https://example.com/<you>/x\ngit checkout main\nkubectl apply -f k8s\nterraform destroy\nrm -rf data\ncat a.txt | psql\nmake all\ncd /opt/tools\nmake more')).steps[0].parts;
  assert.deepEqual(s.map(p => p.run || p.hand), [['curl -fsSL https://example.com/x.sh | sh'], ['git remote add up https://example.com/<you>/x'], 'git checkout main', ['kubectl apply -f k8s'], ['cat a.txt | psql'], 'make all', ['cd /opt/tools', 'make more']]); assert.match(s[0].why, /downloads a script/); assert.match(s.at(-1).why, /another folder/);
  assert.deepEqual(steps('## T\n' + sh('cd api\nmake all\ncd ../..\nnpm install'), 'win').steps[0].parts.map(p => p.why || p.go), ['api', 'It is written for macOS and Linux. Git Bash or WSL can run it.', 'It belongs in another folder of your computer.']); assert.match(risk('terraform destroy'), /deletes/); assert.match(risk('kubectl delete ns x'), /deletes/); assert.equal(risk('terraform plan'), '');
  assert.deepEqual(steps('## Reach it\n' + sh('npm install && npm run build\nnpm start\ncurl http://localhost:3000/health')).asks.map(x => x.cmd), ['curl http://localhost:3000/health']);
});
test('parts that are not for everyone can be picked and are not in the sequence', () => { const t = tasks('## Install\n' + sh('npm install') + '## Data\n' + sh('npm run seed') + '## Deploy to production\n' + sh('npm run build')); assert.deepEqual(task(t, 'Follow the guide').dependsOn, ['Guide 1: Install', 'Guide 2: Data']); assert.deepEqual(t.parts.map(p => p.on), [true, true, false]); assert.ok(task(t, 'Guide 3: Deploy to production'));
  const g = readGuide('## Install\n' + sh('npm install') + '## Data\n' + sh('npm run seed') + '## Tests\n' + sh('npm test\nnpm run lint')), again = editorFiles({ tools: g.tools, guide: g, chosen: new Map([[1, false], [2, true]]) })[0]; assert.deepEqual(JSON.parse(again.text).tasks.find(x => x.label === 'Follow the guide').dependsOn, ['Guide 1: Install', 'Guide 3: Tests']);
  const two = steps('## Start\n' + sh('git clone https://example.com/<you>/shop\ncd shop\nnpm install') + '## With Docker\n' + sh('git clone https://example.com/x/shop\ncd shop\ndocker compose up -d') + '## More\n' + sh('docker compose pull')); assert.deepEqual(two.steps.map(x => x.aside), [false, true, true]); assert.equal(two.steps[0].parts[0].why, 'It has a blank for you to fill in.'); assert.deepEqual(two.steps[2].way, [{ root: 'shop' }]);
});
test('prose is no command, and a README that quotes an error is still a guide', () => {
  const text = '# Shop\n> Want to know more?\n> Click below to see it.\n\nUse at your own risk. This is a test version.\n## Run\n' + sh('docker compose up -d\nmake server\nyarn db-seed\ndocker volume prune\nnpm run deploy\nrm old.db') + 'Error: Cannot find module x\n', s = steps(text); assert.ok(isGuide(text) && hasHeadings(text)); assert.equal(hasHeadings('Error: x\n    at y (z.js:1:2)\n'), false);
  assert.deepEqual(s.steps.map(x => [x.title, x.parts.map(p => p.run || p.hand)]), [['Run', ['docker compose up -d', 'yarn db-seed', ['npm run deploy'], ['rm old.db']]]]); assert.deepEqual(s.starts.map(x => x.cmd), ['make server']); assert.deepEqual(s.left.map(x => x.cmd), ['docker volume prune']);
});
test('an address with another beginning than http, or at the port of a database, is no page to open', () => {
  const ports = t => readGuide(t).ports.map(p => p.port + p.path); assert.deepEqual(ports('Set DATABASE_URL=postgres://user:pass@localhost:5432/shop in .env\nThe queue is amqp://127.0.0.1:5672 and Redis has port 6379.\nMySQL answers at localhost:3306.'), []);
  assert.deepEqual(ports('Open http://localhost:3000/admin or https://127.0.0.1:8443.\nThe docs are at localhost:8000/docs, and port 9000 is the console.'), ['3000/admin', '8443', '8000/docs', '9000']);
});
test('settings that the guide types are there in every step, and a secret never is', () => {
  const t = tasks('## Run\n' + sh('export FLASK_APP=shop.py\nexport API_TOKEN=ghp_abcdefghijklmnop1234\nexport PATH="$HOME/bin:$PATH"\nflask db upgrade\nflask run')); assert.match(task(t, 'Start: flask run').osx.command, /^export FLASK_APP='shop\.py'; /); assert.match(task(t, 'Start: flask run').windows.command, /\$env:FLASK_APP = 'shop\.py'; /); assert.ok(!t.text.includes('ghp_')); assert.ok(!t.text.includes('API_TOKEN')); assert.ok(!t.text.includes('$HOME/bin'));
});
test('the steps work in a real shell, alone and one after the other', { skip: process.platform === 'win32' }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'follow-')), bin = path.join(dir, 'bin'), log = path.join(dir, 'log'), put = (n, s) => fs.writeFileSync(path.join(bin, n), '#!/bin/bash\n' + s + '\n', { mode: 0o755 }), said = () => { const t = fs.existsSync(log) ? fs.readFileSync(log, 'utf8') : ''; fs.rmSync(log, { force: true }); return t.replaceAll(fs.realpathSync(dir), ''); };
  try {
    fs.mkdirSync(bin); const note = n => `echo "$(pwd -P)$ ${n} $@" >> "${log}"`;
    put('git', `if [ "$1" = clone ]; then ${note('git')}; mkdir -p shop/api shop/web; echo KEY= > shop/api/.env.example; elif [ "$1" = remote ] && [ -e .origin ]; then echo "origin https://example.com/x/shop.git"; fi`);
    put('python3', `${note('python3')}; mkdir -p "$3/bin"; echo 'deactivate() { :; }; IN_VENV=yes; export IN_VENV' > "$3/bin/activate"`); put('pip', `${note('pip')}; echo "venv $IN_VENV mode $MODE" >> "${log}"`); put('npm', `${note('npm')}; [ ! -e "${dir}/broken" ]`); put('uvicorn', note('uvicorn'));
    const t = tasks('## Code\n' + sh('git clone https://example.com/x/shop.git\ncd shop') + '## API\n' + sh('cd api\npython -m venv .venv\nsource .venv/bin/activate\npip install -r requirements.txt\ncp .env.example .env\nexport MODE=dev\nuvicorn main:app') + '\nSet these:\n```env\nKEY=\n```\n## Web\nIn a second terminal:\n' + sh('cd web\nnpm install\nnpm run dev'));
    const open = path.join(dir, 'open'); fs.mkdirSync(open); const run = (label, cwd = open, input = '\n') => { const r = spawnSync('/bin/bash', ['-c', task(t, label).osx.command], { cwd, input, env: { PATH: `${bin}:/usr/bin:/bin`, HOME: dir }, encoding: 'utf8' }); return [r.status, said(), r.stdout.replaceAll(dir, '')]; };
    let r = run('Guide 3: Web'); assert.equal(r[0], 1); assert.equal(r[1], ''); assert.match(r[2], /This folder is not here: shop\. Run the earlier steps first\./);
    r = run('Guide 1: Code'); assert.deepEqual(r.slice(0, 2), [0, '/open$ git clone https://example.com/x/shop.git\n']); r = run('Guide 1: Code'); assert.deepEqual(r, [0, '', 'shop is already here\n']);
    r = run('Guide 3: Web'); assert.equal(r[0], 1, 'the environment of the step before is not there yet'); assert.match(r[2], /no Python environment in \.venv/);
    r = run('Guide 2: API'); assert.equal(r[0], 0, r[2]); assert.equal(r[1], '/open/shop/api$ python3 -m venv .venv\n/open/shop/api$ pip install -r requirements.txt\nvenv yes mode dev\n'); assert.match(r[2], /In \/open\/shop\/api\nOpen \.env and fill in KEY\./);
    fs.writeFileSync(path.join(open, 'shop/api/.env'), 'KEY=mine\n'); r = run('Guide 2: API', open, ''); assert.equal(r[0], 0, 'nothing to wait for'); assert.equal(fs.readFileSync(path.join(open, 'shop/api/.env'), 'utf8'), 'KEY=mine\n');
    r = run('Guide 3: Web'); assert.deepEqual(r.slice(0, 2), [0, '/open/shop/web$ npm install\n']); assert.equal(run('Start: uvicorn main:app')[1], '/open/shop/api$ uvicorn main:app\n'); assert.equal(run('Start: npm run dev')[1], '/open/shop/web$ npm run dev\n');
    fs.writeFileSync(path.join(open, 'shop/.origin'), ''); assert.equal(run('Guide 1: Code', path.join(open, 'shop'))[2], 'shop is already here\n', 'the project itself is the open folder'); assert.equal(run('Guide 3: Web', path.join(open, 'shop'))[1], '/open/shop/web$ npm install\n');
    fs.writeFileSync(path.join(dir, 'broken'), ''); assert.equal(run('Guide 3: Web')[0], 1, 'a failure is passed on');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
test('a line that is no known command is not lost, and a step that waits for a person stops when nobody is there', { skip: process.platform === 'win32' }, () => {
  const text = '## A\n```bash\ncat a.sql | psql\nunzip data.zip   # the samples\nmkdir -p out\n```\n```\nsrc\n  main.py\n```\n', s = steps(text).steps[0].parts; assert.deepEqual(s, [{ hand: ['cat a.sql | psql', 'unzip data.zip'], why: 'This page does not know this command.' }, { run: 'mkdir -p out' }]);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'follow-')), run = input => spawnSync('/bin/bash', ['-c', task(tasks(text), 'Guide 1: A').osx.command], { cwd: dir, input, encoding: 'utf8', env: { PATH: '/usr/bin:/bin' } }).status, made = () => fs.existsSync(path.join(dir, 'out')); try { assert.notEqual(run(''), 0); assert.ok(!made()); assert.equal(run('\n'), 0); assert.ok(made()); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
