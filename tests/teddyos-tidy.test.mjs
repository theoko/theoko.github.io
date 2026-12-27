// teddyOS writes the commands that put files into folders or give them new names. The names are made up. The script is run for real, in a folder of its own.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { dayOfFile, forShell, forWindows, kindFor, plan, steps, tidies } from '../teddyos/tidy.js'; import { meant } from '../teddyos/tidy-view.js'; import { foldersOf } from '../teddyos/shelf.js';
const file = (p, more) => ({ path: p, name: p.split('/').pop(), size: 9, time: new Date(2024, 4, 5, 9).getTime(), ...more }), to = p => Object.fromEntries(p.moves.map(m => [m.f.path, m.to])), short = q => { const w = tidies(q); if (!w) return ''; const { do: d, by, how, to: t, rest } = w; return [d, by ?? how ?? t, rest].join('|'); };

test('a line says what should happen to which files', () => {
  for (const [q, want] of Object.entries({
    'sort my downloads by type': 'sort|kind|my downloads', 'please can you sort my desktop by kind': 'sort|kind|my desktop', 'organize my photos by month': 'sort|month|my photos', 'put my photos into folders by year': 'sort|year|my photos', 'organize this folder': 'sort||this folder',
    'move all pdfs to Papers': 'move|Papers|pdfs', 'move everything in photos to Pictures': 'move|Pictures|everything in photos', 'copy the photos from 2024 to Best of 2024': 'copy|Best of 2024|the photos from 2024', 'put the screenshots in the folder Screens': 'move|Screens|the screenshots',
    'rename my photos by date': 'rename|date|my photos', 'replace spaces with underscores in the file names': 'rename|spaces|', 'make the file names lowercase': 'rename|lower|', 'rename photos to Naxos 2025': 'rename|number|photos',
    'τακτοποίησε τις λήψεις ανά είδος': 'sort|kind|τισ ληψεισ', 'βάλε τις φωτογραφίες σε φακέλους ανά έτος': 'sort|year|τισ φωτογραφιεσ', 'μετέφερε τα pdf στον φάκελο Χαρτιά': 'move|Χαρτιά|τα pdf', 'μετέφερε ό,τι είναι στον φάκελο photos στον φάκελο Παλιά': 'move|Παλιά|ο,τι ειναι στον φακελο photos', 'μετονόμασε τις φωτογραφίες με την ημερομηνία': 'rename|date|τισ φωτογραφιεσ', 'μπορείς να μου τακτοποιήσεις τα αρχεία;': 'sort||τα αρχεια',
  })) assert.equal(short(q), want, q);
  // An order on the page, one file, a bin, a phone and a fridge are something else.
  for (const q of ['sort my photos by date', 'sort files by size', 'move report.pdf to Papers', 'move files to trash', 'move my photos to my phone', 'put milk in the fridge', 'rename it to foo', 'sort emails by date', 'βάλε γάλα στο ψυγείο', 'biggest files']) assert.equal(tidies(q), null, q);
});

test('the words behind it pick the files: a kind, a folder, a day or a word in the name', () => {
  const now = new Date(2026, 5, 1).getTime(), files = [file('a.pdf'), file('photos/2023/old.jpg'), file('x.jpg'), file('Work/plan.docx'), file('Work/Invoice 7.pdf', { time: now - 864e5 }), file('invoice 3.pdf'), file('Τιμολόγιο ΔΕΗ.pdf')], dirs = foldersOf(files), root = 'Downloads';
  const names = q => { const m = meant(tidies(q), { files, dirs, root }, now); return m && (m.l ? m.l.map(f => f.name).sort().join(', ') : `${m.q.kind}${m.q.from ? ' since' : ''}`); };
  assert.equal(names('sort my downloads by kind').split(', ').length, 7); assert.equal(names('sort the work folder by month'), 'Invoice 7.pdf, plan.docx'); assert.equal(names('move everything in photos to Pictures'), 'old.jpg');
  // "My photos" are the photos wherever they lie, though a folder has that name. "The files in photos" are those in the folder.
  assert.equal(names('rename my photos by date'), 'photos'); assert.equal(names('rename the files in photos by date'), 'old.jpg');
  assert.equal(names('move invoices to Taxes'), 'Invoice 7.pdf, invoice 3.pdf'); assert.equal(names('move invoices from 2026 to Taxes'), 'Invoice 7.pdf'); assert.equal(names('μετέφερε τα τιμολόγια στον φάκελο Λογιστής'), 'Τιμολόγιο ΔΕΗ.pdf'); assert.equal(names('move old boats to Sea'), null);
});

test('each file goes where it belongs, and what must not move stays', () => {
  const files = ['a.pdf', 'song.mp3', 'x.zip', 'data.xyz', 'photos/old.jpg', 'new.jpg', 'proj/package.json', 'proj/logo.png', 'proj/readme.pdf'].map(p => file(p)), p = plan(tidies('sort files by kind'), files, files);
  // The folder "photos" is used for pictures, because it is there. A project keeps its files.
  assert.deepEqual(to(p), { 'a.pdf': 'Documents/a.pdf', 'new.jpg': 'photos/new.jpg', 'song.mp3': 'Music and recordings/song.mp3', 'x.zip': 'Archives/x.zip' }); assert.equal(p.stay.bound, 3); assert.equal(p.stay.unknown, 1); assert.equal(p.nested, 1); assert.deepEqual(p.made, ['Archives', 'Documents', 'Music and recordings']);
  assert.equal(to(plan(tidies('ταξινόμησε τα αρχεία ανά είδος'), files, files, { el: true }))['a.pdf'], 'Έγγραφα/a.pdf'); assert.equal(kindFor('data.xyz'), '');
  const two = [file('b.txt'), file('Old/B.TXT'), file('old notes/b.txt')]; assert.deepEqual(to(plan(tidies('move all files to Old'), two, two, { deep: true })), { 'b.txt': 'Old/b (2).txt', 'old notes/b.txt': 'Old/b (3).txt' });
  const deep = [file('Work/2024/a.pdf')]; assert.deepEqual(to(plan(tidies('move everything in 2024 to Old'), deep, deep, { dir: 'Work/2024' })), { 'Work/2024/a.pdf': 'Work/Old/a.pdf' });
  // Done twice, nothing moves any more.
  const after = files.map(f => file(to(p)[f.path] || f.path)); assert.equal(plan(tidies('sort files by kind'), after, after, { deep: true }).moves.length, 0);
});

test('the day comes from the camera, then from the name, and from the last change only when asked', () => {
  const shot = new Date(2025, 7, 12, 18, 30).getTime(), named = file('IMG_20230102_101112.jpg'), plain = file('beach.jpg'), seen = file('IMG_9.jpg', { shot }), files = [named, plain, seen];
  assert.deepEqual(files.map(f => dayOfFile(f)[1]), ['name', 'time', 'shot']); assert.equal(dayOfFile({ ...named, shot: dayOfFile(named)[0] })[1], 'name');
  const p = plan(tidies('organize photos by month'), files, files); assert.deepEqual(to(p), { 'IMG_20230102_101112.jpg': '2023/2023-01/IMG_20230102_101112.jpg', 'IMG_9.jpg': '2025/2025-08/IMG_9.jpg' }); assert.equal(p.stay.undated, 1); assert.deepEqual(p.from, { shot: 1, name: 1, time: 0 });
  assert.equal(to(plan(tidies('rename photos by date'), files, files, { guess: true }))['beach.jpg'], '2024-05-05 09.00.00.jpg');
  // A photo and the short film beside it keep one name.
  const pair = [file('IMG_1.HEIC', { shot }), file('IMG_1.MOV')]; assert.deepEqual(to(plan(tidies('rename photos by date'), pair, pair)), { 'IMG_1.HEIC': '2025-08-12 18.30.00.HEIC', 'IMG_1.MOV': '2025-08-12 18.30.00.MOV' });
});

test('no name is taken when its turn comes, also in a ring and when only capitals change', () => {
  const m = (a, b) => ({ f: file(a), to: b }), run = l => { const have = new Set(l.map(x => x.f.path.toLowerCase())); for (const [a, b] of steps(l)) { assert.ok(have.delete(a.toLowerCase()), a); assert.ok(!have.has(b.toLowerCase()), b); have.add(b.toLowerCase()); } return [...have].sort(); };
  assert.deepEqual(run([m('1.txt', '2.txt'), m('2.txt', '3.txt'), m('3.txt', '1.txt')]), ['1.txt', '2.txt', '3.txt']); assert.deepEqual(run([m('A.TXT', 'a.txt')]), ['a.txt']); assert.deepEqual(run([m('1.txt', '2.txt'), m('2.txt', '3.txt')]), ['2.txt', '3.txt']);
});

test('the script does what the plan says and takes it back', { skip: process.platform === 'win32' }, () => {
  const names = ["a file's name.pdf", '-rf.txt', '$HOME `x`.jpg', 'Φωτο 1.JPG', 'IMG_20190812_183000.jpg', 'song.mp3', 'photos/old.jpg', 'b "q".txt', '%s\\n.zip'], root = fs.mkdtempSync(path.join(os.tmpdir(), 'tidy-'));
  const list = () => fs.readdirSync(root, { recursive: true }).filter(x => fs.statSync(path.join(root, x)).isFile() && x !== 'tidy.sh').sort(), run = (...a) => { const r = spawnSync('sh', ['tidy.sh', ...a], { cwd: root, encoding: 'utf8' }); assert.equal(r.stderr, ''); return r.stdout; };
  try {
    for (const n of names) { fs.mkdirSync(path.dirname(path.join(root, n)), { recursive: true }); fs.writeFileSync(path.join(root, n), n); } const before = list(), files = before.map(p => file(p));
    for (const q of ['sort files by kind', 'make the names lowercase', 'move files to Inbox/2025', 'copy files to Copies', 'number the files']) {
      const want = tidies(q), copy = want.do === 'copy', p = plan(want, files, files, { deep: true }), script = o => forShell(p.moves, { folder: 'x', copy, made: p.made, ...o }); assert.ok(p.moves.length > 1, q); fs.writeFileSync(path.join(root, 'tidy.sh'), script()); assert.match(run(), new RegExp(`Done: ${p.moves.length}\\. Left alone: 0`), q);
      for (const m of p.moves) assert.equal(fs.readFileSync(path.join(root, m.to), 'utf8'), m.f.path); assert.equal(list().length, before.length + (copy ? p.moves.length : 0)); run('undo'); assert.deepEqual(list(), before, q); assert.deepEqual(fs.readdirSync(root).filter(x => fs.statSync(path.join(root, x)).isDirectory()), ['photos'], q);
    }
    // A name that somebody took in the meantime is not written over.
    const p = plan(tidies('sort files by kind'), files, files); fs.writeFileSync(path.join(root, 'tidy.sh'), forShell(p.moves, { folder: 'x', made: p.made })); fs.mkdirSync(path.join(root, 'Documents')); fs.writeFileSync(path.join(root, 'Documents/-rf.txt'), 'mine'); assert.match(run(), /name is taken: .*-rf\.txt/); assert.equal(fs.readFileSync(path.join(root, 'Documents/-rf.txt'), 'utf8'), 'mine'); assert.equal(fs.readFileSync(path.join(root, '-rf.txt'), 'utf8'), '-rf.txt');
  } finally { fs.rmSync(root, { recursive: true }); }
});

test('the lines for Windows hold every name as plain text and write over nothing', () => {
  const files = ["it's.txt", 'a $x `b`.txt', 'it’s.txt'].map(p => file(p)), p = plan(tidies('move files to Old'), files, files), text = forWindows(p.moves, { folder: 'x', made: p.made });
  assert.match(text, /go 'it''s\.txt' 'Old\\it''s\.txt'/); assert.match(text, /go 'a \$x `b`\.txt' /); assert.match(text, /'it’’s\.txt'/); assert.match(text, /Exists\(\$y\)/); assert.doesNotMatch(text, /Remove-Item|-Force|ExecutionPolicy/); assert.match(forWindows(p.moves, { folder: 'x', made: p.made, undo: true }), /go 'Old\\it''s\.txt' 'it''s\.txt'/);
});
