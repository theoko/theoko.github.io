// teddyOS: the rules and the ranking against what the original program answered, the folder, and the frame without a network. The folder and the guide are made up.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { Guide, enter, focus, locate, projects, prune, readable, rest, search, searchFiles, terms, tokenize, webFirst } from '../teddyos/engine.js'; import { classify, draftPrompt, label, pick, replyPrompt, under } from '../teddyos/intent.js'; import { page } from '../teddyos/box.js'; import { kindOf } from '../teddyos/kind.js'; import { inEnglish } from '../teddyos/greek.js'; import { wantsFiles } from '../teddyos/shelf.js';

const read = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8'), ORIGINAL = JSON.parse(read('fixtures/teddyos.json')), HELP = JSON.parse(read('../teddyos/help.json')).docs, near = (a, b, why) => { assert.equal(a.length, b.length, why); a.forEach((x, i) => (typeof x === 'number' ? assert.ok(Math.abs(x - b[i]) < 2e-4, `${why}: ${x} ${b[i]}`) : Array.isArray(x) ? near(x, b[i], why) : assert.equal(x, b[i], why))); };
test('what somebody wants: the same as the original program for every question', () => {
  assert.ok(ORIGINAL.answers.length > 130); for (const [q, want] of ORIGINAL.answers) { const i = classify(q); assert.deepEqual([i.kind, i.channel, i.sure, i.about, i.summary, i.options.map(o => [o.kind, o.channel, label(o)])], want, q); } assert.deepEqual(new Set(ORIGINAL.answers.map(a => a[1][0])), new Set(['message', 'project', 'task', 'lookup', 'choose']));
});
test('what is found: the same pages with the same scores in the help, in a folder and in the guide', async () => {
  const guide = new Guide(ORIGINAL.docs), files = async (q, n) => searchFiles(q, ORIGINAL.files, n);
  for (const [q, , help, all, notes, web, own] of ORIGINAL.answers) {
    const a = await search(q, { help: true }, { help: HELP }); near(help, a.results.map(r => [r.title, r.score]), `help: ${q}`); const b = await search(q, { help: true, files: true }, { help: HELP, files, folders: ['paper'] }); near(all, b.results.map(r => [r.title, r.source, r.score, r.matched, r.terms]), `all: ${q}`); assert.deepEqual([b.notes.length, b.webFirst], [notes, web], q);
    near(own, guide.search(q).map(r => [r.title, r.score, r.matched]), `guide: ${q}`);
  }
});
test('what is off is not asked, and is named', async () => {
  const no = () => { throw new Error('asked'); }, o = await search('kimchi', { help: false, files: false, web: false }, { help: HELP, files: no, web: no }); assert.deepEqual(o, { results: [], notes: [], denied: ['Your files', 'Search the web', 'Built-in help'], webFirst: false }); assert.deepEqual((await search('kimchi', { help: true }, { help: HELP, files: no, web: no })).results.map(r => r.title), ['Kimchi']);
});
test('words: goals lose the words around them, joined words are found both ways, small words alone still search', () => {
  assert.equal(focus('i wanna work on paper/lantern'), 'paper/lantern'); assert.equal(focus('immigration paradise'), 'immigration paradise'); assert.equal(focus('help'), 'help'); assert.deepEqual(tokenize('H-1B paper/lantern'), ['h', '1b', 'paper', 'lantern', 'h1b', 'paper/lantern']); assert.deepEqual(terms('how do i'), ['how', 'do', 'i']); assert.deepEqual(prune([]), []);
});
test('projects: a folder by its name, with the folder above it, and with a task behind it', () => {
  const files = ['a.md', 'lantern/README.md', 'old-lantern/x.md', 'work/paper-boat/b.md', '.hidden/c.md'].map(path => ({ path })); assert.deepEqual(projects('Lantern', files, 'paper'), ['lantern']); assert.deepEqual(projects('paper/lantern', files, 'paper'), ['lantern']); assert.deepEqual(projects('paper/boat', files, 'x'), ['work/paper-boat']); assert.deepEqual(projects('lant', files, 'x'), ['lantern', 'old-lantern']); assert.deepEqual(projects('paper', files, 'Paper'), ['']); assert.deepEqual(projects('hidden', files, 'x'), []); assert.deepEqual(projects('', files, 'x'), []);
  assert.deepEqual(locate('lantern fix the shade', files, 'x'), { dirs: ['lantern'], name: 'lantern' }); assert.deepEqual(locate('no such thing', files, 'x'), { dirs: [], name: 'no such thing' }); assert.equal(rest('work on lantern: fix the shade.', 'lantern'), 'fix the shade'); assert.equal(rest('work on lantern', 'lantern'), ''); assert.equal(rest('work on boat now', 'paper-boat'), 'now');
  assert.ok(enter('src') && !enter('node_modules') && !enter('.git')); assert.ok(readable('a.MD', 10) && readable('a.yml', 0) && !readable('a.png', 10) && !readable('a.txt', 5e6));
});
test('an option that is picked is certain, and every option says what it does', () => { const i = classify('reply to my messages'); assert.equal(i.kind, 'choose'); for (const o of i.options) { assert.ok(under(o)); assert.equal(pick(o).sure, 1); } });
test('the five lines beside the answer: every sentence that stands on the page is understood as the line it stands in', () => {
  const html = read('../teddyos/index.html'), line = q => { const en = inEnglish(q) || q; return kindOf(classify(en), wantsFiles(q), webFirst(en)); }, l = [...html.matchAll(/data-kind="(\w+)" data-there="[^"]+">.*?<q>([^<]+)<\/q>/g)]; assert.equal(l.length, 5); for (const [, kind, q] of l) assert.equal(line(q), kind, q); assert.equal(line(/lang="el"><q>([^<]+)</.exec(html)[1]), 'messages');
  assert.deepEqual(['open the old green box', 'help with my calendar meetings', 'rent contract', 'πίτσα κοντά μου', 'τι άλλαξα χθες', 'biggest files'].map(line), ['projects', 'questions', 'questions', 'web', 'files', 'files']); assert.equal(kindOf(pick(classify('reply to my messages').options.at(-1))), 'questions', 'an option that somebody picked');
});
test('nothing is ever sent for somebody, and the prompts say so', () => {
  for (const c of ['whatsapp', 'linkedin', 'email']) { assert.match(replyPrompt(c, 'reply to my messages'), /Never claim you sent anything[\s\S]*Their words: reply to my messages$/); assert.match(draftPrompt(c, 'Are you coming on Friday?'), /two options[\s\S]*Are you coming on Friday\?$/); } const app = read('../teddyos/app.js'); assert.doesNotMatch(app, /sendBeacon|method:\s*'POST'|XMLHttpRequest|WebSocket/); assert.equal((app.match(/fetch\(/g) || []).length, 2, 'the help and the part that goes into the frame'); assert.match(app, /mode: 'read'/); assert.doesNotMatch(app, /readwrite|createWritable/);
});
test('the frame that reads files has no address to go to: no imports, a rule that refuses every request, no way to the page', () => {
  const engine = read('../teddyos/engine.js'), p = page(engine); assert.doesNotMatch(engine, /^\s*import\b|\bimport\(|\bfetch\(/m); assert.match(p, /Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'"/); assert.doesNotMatch(p, /^export /m); assert.equal((p.match(/<\/script>/g) || []).length, 1); const box = read('../teddyos/box.js'); assert.match(box, /'sandbox', 'allow-scripts'\)/); assert.doesNotMatch(box, /allow-same-origin/);
});
test('the pages of tSearch have the shape that the guide reads', () => { const { docs } = JSON.parse(read('../data/tsearch/docs.json')); assert.ok(docs.length > 5000); for (const d of docs) assert.ok(typeof d[0] === 'string' && typeof d[1] === 'string'); });
