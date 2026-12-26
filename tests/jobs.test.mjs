import { test } from 'node:test'; import assert from 'node:assert/strict'; import { execFileSync, spawnSync } from 'node:child_process'; import { mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
import { job, work, setUpOn } from '../dev-env-ai/jobs.js'; import { HOWTO } from '../dev-env-ai/howto.js'; import { ABOUT } from '../dev-env-ai/about.js'; import { TOOLS, STACKS } from '../dev-env-ai/registry.js'; import { kind } from '../dev-env-ai/sentence.js'; import { short } from '../dev-env-ai/catalog.js';

const SYSTEMS = ['mac', 'win', 'linux', 'fedora', 'arch'], GREEK = /[α-ωά-ώ]/i;
const runs = w => w.parts.flatMap(p => p.lines).map(l => l.run).filter(r => r != null), all = w => JSON.stringify(w), asked = (q, os = 'linux', have) => { const j = job(q); assert.ok(j, `“${q}” is not read as a job`); return work(j, os, have); };
const is = (q, what, names = '') => { const j = job(q); assert.equal(j?.do, what, `“${q}” is read as ${j?.do}`); if (names) assert.equal(j.list.map(x => x.name).join(', '), names, q); assert.equal(kind(q), 'job', q); };

test('says what every tool and framework is, in both languages', () => {
  const ids = [...TOOLS.map(t => t.id), ...STACKS.map(s => s.name)];
  assert.deepEqual(ids.filter(id => !ABOUT[id]), []); assert.deepEqual(Object.keys(ABOUT).filter(k => !ids.includes(k)), []);
  for (const [id, [en, el]] of Object.entries(ABOUT)) { assert.ok(!GREEK.test(en) && GREEK.test(el), id); for (const s of [en, el]) assert.match(s, /^[^\s].{20,260}[.»)]$/u, `${id}: ${s}`); assert.ok(!/—|–|!/.test(en + el), id); }
});

test('tells a job from a wish', () => {
  is('uninstall node', 'remove', 'Node.js'); is('how do I remove docker from my mac?', 'remove', 'Docker'); is('πώς σβήνω το docker', 'remove', 'Docker'); is('update python', 'update', 'Python'); is('πώς αναβαθμίζω την python;', 'update', 'Python');
  is('check node version', 'version', 'Node.js'); is('what version of git do i have', 'version', 'Git'); is('is docker running', 'status', 'Docker'); is('start postgres', 'start', 'PostgreSQL'); is('stop redis', 'stop', 'Redis'); is('restart nginx', 'restart', 'nginx'); is('reinstall git', 'again', 'Git');
  is('what is docker', 'what', 'Docker'); is('τι είναι το docker;', 'what', 'Docker'); is('react vs vue', 'versus', 'React, Vue'); is('npm or pnpm', 'versus'); is('undo my last commit', 'how'); is('κάνε undo το τελευταίο commit', 'how'); is('update everything', 'how'); is('kill port 3000', 'how'); is('what tools do i have', 'all'); is('run a c program', 'run', 'C'); is('πώς τρέχω ένα αρχείο python;', 'run', 'Python'); is('open an html file', 'how'); is('local server', 'how'); is('τοπικός server', 'how'); is('where is node', 'where', 'Node.js'); is('git status', 'how'); is('pip install requests', 'how'); is('npm run dev', 'how'); is('exit vim', 'how'); is('delete a folder', 'how');
  for (const q of ['react', 'node 22', 'node and python', 'react, tailwind and postgres', 'install docker', 'i need git', 'a website', 'a script that deletes old files with node', 'an app to update prices with react', 'a node server that restarts itself', 'a python script to remove duplicates', 'a program that opens files in java', 'a site with mysql or postgres', 'run postgres in docker', 'run my react app', 'i want to learn python', 'upgrade node to 24',
    'ένα site με react', 'ένα πρόγραμμα που σβήνει αρχεία με python', 'θέλω να φτιάξω ένα παιχνίδι', 'βάλε μου python', '', 'hello', 'the weather in Athens', 'delete my account', 'undo everything i did', 'stop smoking', 'what is love', 'start a business', 'where is Athens', 'a memory game', 'a site to copy files to a server', 'an app that finds files', 'a storage service with go', 'how to deploy my app', 'npm install -g typescript', 'an app for tables and chairs', 'a tag cloud', 'disk']) assert.equal(job(q), null, `“${q}” is read as a job`);
});

test('has an answer for every tool on every system', () => {
  for (const t of TOOLS) for (const [what, q] of [['remove', `uninstall ${short(t.name)}`], ['update', `update ${short(t.name)}`], ['version', `${short(t.name)} version`]]) {
    const j = job(q); assert.equal(j?.do, what, q); for (const os of SYSTEMS) for (const say of [j, { ...j, el: true }]) {
      const w = work(say, os), text = all(w); assert.ok(runs(w).length || /"href":"https:/.test(text) || w.from || (w.parts.length && w.parts.every(p => p.lines.some(l => l.note?.length > 40))), `${q} on ${os}: neither a command nor a reason`); assert.ok(!/undefined|null,null|NaN|\[object/.test(text.replace(/"(?:go|from|set)":(?:null|"")/g, '')), `${q} on ${os}: ${text}`);
      for (const r of runs(w)) { assert.equal(r.trim(), r, `${q} on ${os}: “${r}”`); assert.ok(r, `${q} on ${os}: an empty line`); } if (what === 'remove') assert.ok(!runs(w).some(r => /(?<![-\w])install\b/.test(r)), `${q} on ${os} installs: ${runs(w)}`);
      assert.equal(GREEK.test(w.title), say.el, `${q}: the title ${w.title}`); for (const s of w.say) assert.equal(GREEK.test(s), say.el, `${q}: ${s}`);
    }
  }
  for (const s of STACKS) for (const what of ['remove', 'update', 'version']) for (const os of SYSTEMS) { const j = job(`${{ remove: 'uninstall', update: 'update', version: 'check the version of' }[what]} ${s.name.toLowerCase()}`); if (j) assert.ok(runs(work(j, os)).length || /https:/.test(all(work(j, os))) || work(j, os).say.length, `${s.name} ${what} ${os}`); }
});

test('gives every everyday job in both languages and for every system', () => {
  for (const row of HOWTO) for (const os of row.only ? [row.only] : SYSTEMS) for (const el of [false, true]) {
    const w = work({ do: 'how', el, on: '', list: [], row, name: '', n: '' }, os), at = `${row.title[0]} on ${os}`; assert.ok(runs(w).length || w.go || w.say.length, at); assert.ok(!/undefined|NaN|\[object/.test(all(w)), `${at}: ${all(w)}`); assert.equal(GREEK.test(w.title), el, at);
    for (const s of [...w.say, ...w.parts.map(p => p.title).filter(t => t && t !== w.title)]) if (/\s/.test(s)) assert.equal(GREEK.test(s), el, `${at}: ${s}`); if (w.from) assert.match(w.from[1], /^https:\/\//, at);
  }
});

test('puts the name and the port of the sentence into the commands', () => {
  assert.ok(runs(asked('kill port 8080', 'mac'))[0].includes('8080')); assert.ok(runs(asked('create a postgres database called shop')).join().includes('createdb shop'));
  assert.ok(runs(asked('create a branch called login')).join().includes('login')); assert.ok(runs(asked('create a branch named Login-Page')).join().includes('Login-Page')); assert.ok(!runs(asked('create a branch')).join().includes('login')); assert.equal(job('create a branch called x; rm -rf ~'), null); assert.equal(job('create a branch called $(whoami)'), null);
});

test('reads the system that a sentence names', () => {
  assert.equal(job('uninstall node on windows').on, 'win'); assert.equal(job('πώς σβήνω το docker από mac').on, 'mac'); assert.equal(job('uninstall node').on, ''); assert.equal(job('start postgres on ubuntu').on, 'linux'); assert.equal(job('start postgres on linux').on, 'any');
  assert.equal(setUpOn('install docker on ubuntu'), 'linux'); assert.equal(setUpOn('install docker on windows'), 'win'); assert.equal(setUpOn('install docker'), ''); assert.equal(setUpOn('a site that runs on linux'), ''); assert.equal(setUpOn('docker'), '');
});

test('never removes with a Greek command or explains in English to a Greek question', () => { const w = asked('πώς σβήνω το node;', 'win'); assert.ok(runs(w).length && runs(w).every(r => !GREEK.test(r))); assert.ok(GREEK.test(w.title)); });

// The commands about Git and about Python environments are tried for real, in folders of their own and with a home of their own.
const box = t => { const dir = mkdtempSync(join(tmpdir(), 'jobs-')); t.after(() => rmSync(dir, { recursive: true, force: true })); const env = { PATH: process.env.PATH, HOME: dir, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: join(dir, '.gitconfig'), GIT_EDITOR: 'true', LANG: 'C.UTF-8' }; const sh = (c, at = dir) => { const r = spawnSync('bash', ['-c', c], { cwd: at, env, encoding: 'utf8', timeout: 60000 }); assert.equal(r.status, 0, `${c}\n${r.stderr}`); return r.stdout; }; return { dir, sh }; };
const has = c => spawnSync('bash', ['-c', `command -v ${c}`]).status === 0, line = (q, re) => { const r = runs(asked(q)).find(r => re.test(r)); assert.ok(r, `${q}: no line fits ${re}: ${runs(asked(q)).join(' | ')}`); return r; };

test('the Git commands do what they say', { skip: !has('git') && 'no git here' }, t => {
  const { dir, sh } = box(t); for (const r of runs(asked('set up git name and email'))) if (/user\.(?:name|email) /.test(r)) sh(r); assert.match(sh('git config --global user.name'), /\S/); sh('git config --global init.defaultBranch main');
  sh(line('start a git repository', /git init/)); writeFileSync(join(dir, 'a.txt'), 'one\n'); sh('git add a.txt'); sh('git commit -qm first'); writeFileSync(join(dir, 'a.txt'), 'two\n'); sh('git add a.txt'); sh('git commit -qm second');
  sh(line('undo last commit', /--soft/)); assert.equal(sh('git rev-list --count HEAD').trim(), '1'); assert.equal(readFileSync(join(dir, 'a.txt'), 'utf8'), 'two\n', 'the changes stay'); sh('git commit -qm second');
  sh(line('undo last commit', /--hard/)); assert.equal(readFileSync(join(dir, 'a.txt'), 'utf8'), 'one\n', 'the changes go');
  const b = line('create a branch called login', /login/); sh(b); assert.equal(sh('git branch --show-current').trim(), 'login'); writeFileSync(join(dir, 'b.txt'), 'b\n'); sh('git add b.txt && git commit -qm b && git switch -q main'); sh('git merge -q login'); assert.ok(existsSync(join(dir, 'b.txt')));
  writeFileSync(join(dir, 'a.txt'), 'three\n'); for (const r of runs(asked('git stash')).slice(0, 1)) sh(r); assert.equal(readFileSync(join(dir, 'a.txt'), 'utf8'), 'one\n'); sh('git stash pop -q'); assert.equal(readFileSync(join(dir, 'a.txt'), 'utf8'), 'three\n');
  sh('git add a.txt'); sh(line('unstage a file', /staged \.$/)); assert.equal(sh('git diff --staged --name-only').trim(), ''); assert.match(sh('git diff'), /\+three/); sh('git commit -qam third'); for (const r of runs(asked('create a git tag'))) if (!/push/.test(r)) sh(r); assert.equal(sh('git tag').trim(), 'v1.0.0');
  sh('git switch -qc side HEAD~1'); writeFileSync(join(dir, 'c.txt'), 'c\n'); sh('git add c.txt && git commit -qm side'); sh(line('git rebase', /^git rebase origin/).replace('origin/main', 'main')); assert.equal(sh('git merge-base main side'), sh('git rev-parse main'), 'on top of main'); const h = sh('git rev-parse side').trim(); sh('git switch -q main'); sh(line('cherry-pick a commit', /HASH/).replace('HASH', h)); assert.ok(existsSync(join(dir, 'c.txt')));
});

test('the commands about files do what they say', { skip: process.platform === 'win32' && 'for a Mac and Linux' }, t => {
  const { dir, sh } = box(t), at = f => join(dir, f), one = (q, re, names) => { let c = line(q, re); for (const [a, b] of Object.entries(names)) c = c.replace(new RegExp(`\\b${a}\\b`, 'g'), b); return sh(c); };
  writeFileSync(at('a.txt'), 'a coat and a hat\n'); sh('mkdir -p box/deep && cp a.txt box/deep/b.txt'); assert.match(one('find a file', /find/, { NAME: '*.txt' }), /box\/deep\/b\.txt/); assert.match(one('search text in files', /grep/, { WORD: 'coat' }), /b\.txt:1:a coat/);
  one('copy a file', /^cp FILE/, { FILE: 'a.txt', COPY: 'c.txt' }); assert.ok(existsSync(at('c.txt'))); one('copy a folder', /-R/, { FOLDER: 'box', COPY: 'box2' }); assert.ok(existsSync(at('box2/deep/b.txt'))); one('rename a file', /^mv/, { OLD: 'c.txt', NEW: 'd.txt' }); assert.ok(existsSync(at('d.txt')) && !existsSync(at('c.txt')));
  one('delete a file', /^rm FILE/, { FILE: 'd.txt' }); assert.ok(!existsSync(at('d.txt'))); one('delete a folder', /-r /, { FOLDER: 'box2' }); assert.ok(!existsSync(at('box2')) && existsSync(at('box'))); sh('tar -czf box.tar.gz box && rm -r box'); one('extract a tar.gz file', /^tar/, { FILE: 'box' }); assert.ok(existsSync(at('box/deep/b.txt')));
  writeFileSync(at('run.sh'), '#!/bin/bash\necho it runs\n'); one('make a file executable', /^chmod/, { FILE: 'run' }); assert.match(one('make a file executable', /^\.\//, { FILE: 'run' }), /it runs/); assert.match(one('show hidden files', /^ls/, {}), /run\.sh/); for (const q of ['how much disk space do i have']) for (const r of runs(asked(q))) assert.match(sh(r), /\d/);
  if (has('zip') && has('unzip')) { one('zip a folder', /^zip/, { NAME: 'all', FOLDER: 'box' }); one('unzip a file', /^unzip/, { FILE: 'all', FOLDER: 'out' }); assert.ok(existsSync(at('out/box/deep/b.txt'))); }
  assert.match(sh(line('where is git', /type/)), /git/);
});

test('a virtual environment is made and used', { skip: !(has('python3') && spawnSync('python3', ['-c', 'import ensurepip']).status === 0) && 'no python3 with venv here' }, t => {
  const { dir, sh } = box(t), l = runs(asked('create a virtual environment')); const make = l.find(r => /-m venv/.test(r)), use = l.find(r => /activate/.test(r)); assert.ok(make && use, l.join(' | ')); sh(make); assert.ok(readdirSync(dir).some(f => /venv/.test(f))); assert.ok(sh(`${use} && python -c "import sys; print(sys.prefix)"`).includes(dir));
});

test('the command for a port finds the program that holds it', { skip: !has('ss') && 'no ss here' }, async t => {
  const { createServer } = await import('node:net'), s = createServer().listen(0, '127.0.0.1'); await new Promise(r => s.on('listening', r)); t.after(() => s.close()); const c = runs(asked(`what is using port ${s.address().port}`)).find(r => /\bss\b|lsof/.test(r)); assert.ok(c.includes(String(s.address().port)));
  if (/^(?:sudo )?ss /.test(c)) assert.ok(execFileSync('bash', ['-c', c.replace(/^sudo /, '')], { encoding: 'utf8' }).includes(String(s.address().port)));
});
