import { test } from 'node:test'; import assert from 'node:assert/strict'; import { execFileSync, spawnSync } from 'node:child_process'; import { mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { createHash } from 'node:crypto';
import { job, work } from '../dev-env-ai/jobs.js'; import { kind } from '../dev-env-ai/sentence.js'; import { HOWTO } from '../dev-env-ai/howto.js'; import { TOOLS } from '../dev-env-ai/registry.js'; import { wish } from '../dev-env-ai/wish.js';

const runs = w => w.parts.flatMap(p => p.lines).map(l => l.run).filter(r => r != null), asked = (q, os = 'linux') => { const j = job(q); assert.ok(j, `“${q}” is not read as a job`); return work(j, os); }, title = q => { const j = job(q); return j?.do === 'how' ? j.row.title[0] : j ? j.do : kind(q); };
const line = (q, re, os) => { const r = runs(asked(q, os)).find(r => re.test(r)); assert.ok(r, `${q}: no line fits ${re}: ${runs(asked(q, os)).join(' | ')}`); return r; };

/** What people type, and the answer that it gets. */
const ASKED = {
  'Restart the computer or turn it off': ['restart my computer from the terminal', 'how do i shut down my pc', 'πώς κάνω επανεκκίνηση τον υπολογιστή από το τερματικό'],
  'Make room on the disk': ['how do i free up disk space', 'the disk is full', 'πώς ελευθερώνω χώρο στον δίσκο', 'γέμισε ο δίσκος μου'],
  'The largest files and folders': ['find the largest files', 'what is taking up all my disk space', 'ποια είναι τα μεγαλύτερα αρχεία'],
  'The terminal does not answer': ['my terminal is stuck', 'το τερματικό δεν απαντάει'],
  'The commands that you typed before': ['see my command history', 'ιστορικό εντολών'],
  'How long a command takes': ['time how long a command takes', 'πόση ώρα κάνει μια εντολή'],
  'Count the lines': ['count lines of code', 'πόσες γραμμές κώδικα έχει το project'],
  'The checksum of a file': ['hash of a file', 'verify the sha256 of a download', 'πώς βρίσκω το sha256 ενός αρχείου'],
  'A random password or secret': ['generate a password', 'generate a random secret key', 'φτιάξε έναν τυχαίο κωδικό'],
  'Something that starts with the computer': ['run a script at startup', 'να τρέχει ένα script όταν ανοίγει ο υπολογιστής'],
  'Set JAVA_HOME': ['set java_home', 'πώς ορίζω το java_home'],
  'Keys and settings in a .env file': ['create a .env file', 'where do i put my api key', 'πού βάζω το api key'],
  'What a new computer needs first': ['set up a new mac for development', 'new laptop for web development', 'what should i install first', 'νέος υπολογιστής για προγραμματισμό'],
  'A nicer prompt in the terminal': ['make zsh look nice', 'oh my zsh', 'πιο όμορφο τερματικό'],
  'A font for code and the terminal': ['nice terminal font', 'γραμματοσειρά για κώδικα'],
  'Empty the cache of a package manager': ['clear the npm cache', 'πώς αδειάζω την cache του npm'],
  'Compare two files': ['compare two files', 'σύγκριση δύο αρχείων'],
  'What happened since yesterday': ['see what changed since yesterday', 'τι άλλαξε από χθες'],
  'Who wrote a line': ['who wrote this line', 'git blame', 'ποιος έγραψε αυτή τη γραμμή'],
  'Compare a branch with main': ['git diff between two branches', 'διαφορά μεταξύ δύο branches'],
  'Bring a deleted or older file back': ['restore a deleted file in git', 'i deleted a file by mistake', 'έσβησα κατά λάθος ένα αρχείο'],
  'Bring a deleted branch or commit back': ['recover a deleted branch', 'επαναφορά σβησμένου branch'],
  'A password or a key went into Git': ['i committed a password', 'remove a secret from git history', 'ανέβασα κατά λάθος έναν κωδικό στο github'],
  'Open a pull request': ['open a pull request', 'πώς ανοίγω pull request'],
  'Bring your fork up to date': ['sync my fork with upstream', 'πώς ενημερώνω το fork μου'],
  'Make one commit of several': ['squash the last 3 commits', 'ενώνω πολλά commits σε ένα'],
  'Sign in to GitHub once': ['git keeps asking for my password', 'log in to github', 'το git ζητάει συνέχεια κωδικό'],
  'Use GitHub over SSH': ['connect to github with ssh', 'σύνδεση στο github με ssh'],
  'Fetch a private project from GitHub': ['how to clone a private repo', 'κατεβάζω ένα ιδιωτικό repo'],
  'Bring what is new in main into your branch': ['merge main into my branch', 'update my branch with main', 'φέρνω τα νέα του main στο branch μου'], 'Bring a branch into main': ['merge my branch into main', 'merge a branch'],
  'Check and tidy code in Python': ['lint python code', 'format my python files', 'μορφοποίηση κώδικα python'],
  'Check and tidy code in JavaScript and TypeScript': ['how do i lint my code', 'prettier and eslint in my project', 'eslint και prettier'],
  'Known security holes in the packages of a project': ['npm audit fix', 'κενά ασφαλείας στα πακέτα'],
  'A program for people without Python': ['make an exe from a python script', 'python to exe', 'πώς κάνω ένα python script exe'],
  'Put a website online': ['how to deploy my app', 'deploy a react app to github pages', 'πώς ανεβάζω το site μου στο ίντερνετ'],
  'Put a program with a server of its own online': ['deploy a django app', 'ανεβάζω μια εφαρμογή django σε server'],
  'Open your local site on a phone or show it to somebody': ['open localhost on my phone', 'show my local site to a client', 'πώς δείχνω το site μου σε έναν φίλο'],
  'Write a Dockerfile for a project': ['dockerize my app', 'write a dockerfile for python', 'βάζω το project σε docker'],
  'When Docker is slow': ['why is docker slow', 'γιατί είναι αργό το docker'], 'Clear what no container uses': ['docker is using too much disk space', 'το docker πιάνει πολύ χώρο'],
  'Put an image on Docker Hub': ['push image to docker hub', 'ανεβάζω image στο docker hub'],
  'Copy files into a container and out of it': ['copy a file from a container', 'αντιγράφω αρχείο από container'],
  'Restart a container': ['restart a container', 'επανεκκίνηση container'],
  'A .csv file into a table': ['import csv into postgres', 'εισαγωγή csv σε postgres'],
  'A table into a .csv file': ['export database to csv', 'εξαγωγή πίνακα σε csv'],
  'Open an SQLite database': ['open a sqlite database', 'ανοίγω βάση sqlite'],
  'The sound of a video as MP3': ['convert mp4 to mp3', 'βγάζω τον ήχο από ένα βίντεο'],
  'Make a video smaller': ['compress a video', 'μικραίνω ένα βίντεο'],
  'Cut a part out of a video': ['cut a video', 'κόβω ένα κομμάτι από βίντεο'],
  'A GIF of a video': ['make a gif from a video', 'κάνω gif από βίντεο'],
  'A video as MP4': ['convert mov to mp4', 'μετατροπή mov σε mp4'],
  'Make many pictures smaller': ['resize images in bulk', 'μικραίνω πολλές εικόνες'],
  'A picture in another format': ['convert png to jpg', 'μετατροπή png σε jpg'],
  'Make one PDF of several': ['merge pdf files', 'πώς ενώνω αρχεία pdf'],
  'Some pages of a PDF': ['split a pdf', 'extract pages from a pdf', 'βγάζω σελίδες από ένα pdf'],
  'Markdown as a Word file, a book or a page': ['markdown to word', 'write a book in markdown', 'μετατροπή markdown σε word'],
  'A Minecraft server on this computer': ['host a minecraft server', 'στήνω server για minecraft'],
  'Linux inside Windows': ['use linux on windows', 'install ubuntu on windows', 'install wsl', 'linux μέσα στα windows'],
  'Which program holds the port, and how to end it': ['kill whatever is on port 8080'], 'Your name in Git': ['change my git email', 'αλλάζω το email στο git'], 'Put a folder into the PATH': ['add something to my path'], 'Run something every day by itself': ['schedule a script every day', 'run a python script every 5 minutes'],
};

test('answers the everyday questions about the computer, Git, files and films', () => {
  const wrong = []; for (const [want, l] of Object.entries(ASKED)) { assert.ok(HOWTO.some(r => r.title[0] === want), `no entry is called “${want}”`); for (const q of l) if (title(q) !== want) wrong.push(`${q}: ${title(q)}`); } assert.deepEqual(wrong, []);
});

test('leaves what is a wish or an open choice as it was', () => {
  for (const q of ['a website', 'make a mobile app', 'i want to make a game', 'a video editor in python', 'a script that merges pdf files with python', 'a program that resizes images in java', 'a react app with docker', 'build a site with a database and deploy it with vercel', 'a minecraft mod in java', 'an app that counts lines', 'python and docker for a server', 'a password manager in rust', 'ένα πρόγραμμα που ενώνει pdf με python', 'ένα site με βίντεο']) assert.notEqual(kind(q), 'job', q);
  assert.equal(job('install ubuntu'), null, 'on a Mac nobody gets WSL without having said Windows');
});

test('an answer that needs a program offers one that this page can set up', () => { for (const row of HOWTO) for (const n of [row.needs || []].flat()) assert.ok(wish(n).tools.length, `${row.title[0]}: ${n}`); });

test('gives each system its own commands', () => {
  assert.match(runs(asked('restart my computer', 'win'))[0], /^shutdown \/r/); assert.match(runs(asked('restart my computer', 'mac'))[0], /^sudo shutdown -r/); assert.match(runs(asked('resize images in bulk', 'linux')).at(-1), /^mogrify /); assert.match(runs(asked('resize images in bulk', 'fedora')).at(-1), /^magick mogrify /); assert.match(runs(asked('convert png to jpg', 'linux')).at(-1), /^convert /);
  assert.ok(runs(asked('merge pdf files', 'win'))[0].startsWith('winget install --source winget --exact --id ')); assert.ok(!runs(asked('run a script at startup', 'win')).some(r => /cron/.test(r)));
  for (const row of HOWTO) if (!row.only && !row.server) for (const r of row.run('win').map(c => (typeof c === 'string' ? c : c[2]).replace(/(\| ssh USER@SERVER) "[^"]*"$/, '$1'))) assert.ok(!/(?:^|\| )(?:grep|sed|awk|rm|mv|chmod|export|source|sudo|brew|apt-get|du|df|wc|tail)\b|>> /.test(r), `${row.title[0]} on Windows: ${r}`);
});

test('nobody is told to accept terms by a command, or to keep a key in a page', () => {
  for (const os of ['mac', 'win', 'linux']) assert.ok(!runs(asked('host a minecraft server', os)).some(r => /eula/i.test(r))); assert.ok(work(job('host a minecraft server'), 'mac').say.some(s => /Read the terms/.test(s)));
  assert.ok(asked('where do i put my api key').say.some(s => /never belongs in the code of a web page/.test(s))); assert.match(asked('i committed a password').say[0], /^Before anything else make a new one/);
});

test('reads an error that is only named, without the word error', () => { for (const q of ['python not found', 'pip not recognized', 'npm permission denied', 'homebrew not found', 'permission denied publickey']) assert.equal(kind(q), 'error', q); for (const q of ['a website that says page not found', 'a page for 404 not found with django']) assert.notEqual(kind(q), 'error', q); });

// What can be tried here is tried, in a folder and with a home of its own.
const box = t => { const dir = mkdtempSync(join(tmpdir(), 'jobs-')); t.after(() => rmSync(dir, { recursive: true, force: true })); const env = { PATH: process.env.PATH, HOME: dir, TERM: 'dumb', GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: join(dir, '.gitconfig'), GIT_PAGER: 'cat' }; return { dir, at: f => join(dir, f), sh: c => execFileSync('bash', ['-c', c], { cwd: dir, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }) }; };
const has = c => spawnSync('bash', ['-c', `command -v ${c}`]).status === 0, own = (c, names) => Object.entries(names).reduce((s, [a, b]) => s.replace(new RegExp(`\\b${a}\\b`, 'g'), b), c);

test('the ways back in Git bring back what was lost', { skip: !has('git') && 'no git here' }, t => {
  const { sh, at } = box(t), put = (f, s) => writeFileSync(at(f), s), text = f => readFileSync(at(f), 'utf8'), head = () => sh('git rev-parse --short HEAD').trim(), F = { FILE: 'a.txt' };
  sh('git config --global user.name Tester && git config --global user.email t@example.com && git config --global init.defaultBranch main && git init -q'); put('a.txt', 'one\n'); sh('git add . && git commit -qm first'); const old = head(); put('a.txt', 'two\n'); sh('git commit -qam second');
  rmSync(at('a.txt')); sh(own(line('restore a deleted file', /^git restore FILE$/), F)); assert.equal(text('a.txt'), 'two\n'); sh('git rm -q a.txt && git commit -qm gone'); const gone = sh(own(line('restore a deleted file', /diff-filter/), F)).split(' ')[0]; assert.equal(gone, head());
  sh(own(line('restore a deleted file', /HASH~1/), { ...F, HASH: gone })); assert.equal(text('a.txt'), 'two\n'); sh('git add . && git commit -qm back'); sh(own(line('restore a deleted file', /HASH --/), { ...F, HASH: old })); assert.equal(text('a.txt'), 'one\n'); sh('git restore a.txt');
  assert.match(sh(own(line('who wrote this line', /blame/), F)), /Tester/); assert.match(sh(runs(asked('see what changed since yesterday'))[0]), /a\.txt/); assert.match(sh(runs(asked('see what changed since yesterday'))[1]), /second/);
  sh('git switch -qc side'); put('b.txt', 'b\n'); sh('git add . && git commit -qm side'); sh('git switch -q main'); const N = { NAME: 'side' }; assert.match(sh(own(line('compare two branches', /^git diff main/), N)), /\+b/); assert.match(sh(own(line('compare two branches', /log/), N)), /side/); assert.equal(sh(own(line('compare two branches', /name-only/), N)), 'b.txt\n');
  const tip = sh('git rev-parse --short side').trim(); sh('git switch -q side && git switch -q main && git branch -qD side'); assert.ok(sh(runs(asked('recover a deleted branch'))[0]).includes(tip)); sh(own(line('recover a deleted branch', /switch/), { NAME: 'side', HASH: tip })); assert.ok(existsSync(at('b.txt')));
  for (const n of [1, 2, 3]) { put('c.txt', `${n}\n`); sh(`git add . && git commit -qm c${n}`); } const before = Number(sh('git rev-list --count HEAD')); for (const r of runs(asked('squash the last 3 commits'))) sh(r); assert.equal(Number(sh('git rev-list --count HEAD')), before - 2); assert.equal(text('c.txt'), '3\n');
  put('.env', 'API_KEY=made-up\n'); sh('git add . && git commit -qm oops'); for (const r of runs(asked('i committed a password')).filter(r => !/filter-repo/.test(r))) sh(own(r, { FILE: '.env' })); assert.equal(sh('git ls-files .env'), ''); assert.ok(existsSync(at('.env'))); assert.equal(sh('git status --porcelain'), '');
  assert.match(sh(runs(asked('count lines of code'))[1]), /total/);
});

test('the branch gets what is new in main', { skip: !has('git') && 'no git here' }, t => {
  const { sh, at } = box(t); sh('git config --global user.name Tester && git config --global user.email t@example.com && git config --global init.defaultBranch main && git init -q --bare far.git && git clone -q far.git here 2>/dev/null; cd here && echo 1 > a && git add . && git commit -qm a && git push -q origin main && git switch -qc mine && echo 2 > b && git add . && git commit -qm b && git switch -q main && echo 3 > c && git add . && git commit -qm c && git push -q origin main');
  for (const r of runs(asked('merge main into my branch'))) sh(`cd here && ${own(r, { NAME: 'mine' })} ${/merge/.test(r) ? '--no-edit' : ''}`); assert.deepEqual(readdirSync(at('here')).filter(f => f !== '.git').sort(), ['a', 'b', 'c']); assert.equal(sh('cd here && git branch --show-current').trim(), 'mine');
});

test('the commands about files and secrets do what they say', { skip: process.platform === 'win32' && 'for a Mac and Linux' }, t => {
  const { sh, at } = box(t), os = process.platform === 'darwin' ? 'mac' : 'linux'; writeFileSync(at('a.txt'), 'one\ntwo\n'); writeFileSync(at('b.txt'), 'one\nthree\n'); writeFileSync(at('big.bin'), Buffer.alloc(300000, 1));
  assert.equal(sh(own(line('hash of a file', /sha/, os), { FILE: 'a.txt' })).split(' ')[0], createHash('sha256').update('one\ntwo\n').digest('hex')); assert.match(sh(own(line('count lines of code', /^wc/, os), { FILE: 'a.txt' })), /^\s*2 /);
  assert.match(sh(`${own(line('compare two files', /^diff/, os), { OLD: 'a.txt', NEW: 'b.txt' })} || true`), /-two\n\+three/); assert.match(sh(runs(asked('find the largest files', os))[0]).split('\n').slice(0, 3).join(), /big\.bin/); assert.match(sh(runs(asked('how do i free up disk space', os))[0]), /big\.bin/);
  if (has('openssl')) { const [x, y] = [0, 1].map(() => sh(runs(asked('generate a password', os))[0]).trim()); assert.equal(Buffer.from(x, 'base64').length, 32); assert.notEqual(x, y); }
  sh(line('create a .env file', /gitignore/, os)); assert.equal(readFileSync(at('.gitignore'), 'utf8'), '.env\n'); writeFileSync(at('.env'), 'API_KEY=abc123\n'); writeFileSync(at('k.js'), 'console.log(process.env.API_KEY)'); assert.equal(sh(own(line('create a .env file', /^node/, os), { 'FILE.js': 'k.js' }).replace('FILE.js', 'k.js')).trim(), 'abc123');
});

test('films are cut, made smaller and turned into sound', { skip: !has('ffmpeg') && 'no ffmpeg here' }, t => {
  const { sh, at } = box(t), go = (q, names = {}) => sh(`${own(runs(asked(q))[0].replace('ffmpeg ', 'ffmpeg -loglevel error '), names)}`), size = f => statSync(at(f)).size; sh('ffmpeg -loglevel error -f lavfi -i testsrc2=size=320x240:rate=15:duration=3 -f lavfi -i sine=duration=3 -c:v libx264 -crf 10 -c:a aac FILE.mp4 && cp FILE.mp4 FILE.mov');
  go('convert mp4 to mp3'); assert.ok(size('FILE.mp3') > 5000); go('compress a video'); assert.ok(size('SMALL.mp4') < size('FILE.mp4') / 2); go('make a gif from a video'); assert.equal(readFileSync(at('FILE.gif')).subarray(0, 3).toString(), 'GIF');
  sh(runs(asked('cut a video'))[0].replace('ffmpeg ', 'ffmpeg -loglevel error ').replace('00:00:10', '00:00:01').replace('00:00:30', '00:00:02')); const long = Number(/^duration=([\d.]+)/m.exec(sh('ffprobe -loglevel error -show_entries format=duration PART.mp4'))[1]); assert.ok(long > 0.8 && long < 1.3, `${long} seconds`); rmSync(at('FILE.mp4')); go('convert mov to mp4'); assert.ok(size('FILE.mp4') > 1000);
});

test('pictures get smaller and the originals stay', { skip: !(has('convert') && has('mogrify')) && 'no ImageMagick here' }, t => {
  const { sh, at } = box(t), wide = f => Number(sh(`identify -format %w ${f}`)); sh('convert -size 2400x1200 gradient:red-blue one.jpg && convert -size 300x200 gradient:red-blue two.jpg && convert -size 40x30 gradient:red-blue FILE.png'); for (const r of runs(asked('resize images in bulk')).slice(1)) sh(r);
  assert.equal(wide('small/one.jpg'), 1600); assert.equal(wide('small/two.jpg'), 300, 'a small one is not blown up'); assert.equal(wide('one.jpg'), 2400); sh(runs(asked('convert png to jpg'))[1]); assert.ok(existsSync(at('FILE.jpg')));
});

test('Markdown becomes a Word file, a book and a page', { skip: !has('pandoc') && 'no pandoc here' }, t => { const { sh, at } = box(t); writeFileSync(at('FILE.md'), '# One\n\nText.\n'); for (const r of runs(asked('markdown to word')).slice(1)) sh(r); for (const f of ['docx', 'epub', 'html']) assert.ok(statSync(at(`FILE.${f}`)).size > 200, f); });
