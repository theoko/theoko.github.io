import { test } from 'node:test'; import assert from 'node:assert/strict';
import { parse } from '../dev-env-ai/command-read.js'; import { cron, cronLine } from '../dev-env-ai/command-cron.js';
import { BOOK } from '../dev-env-ai/command-book.js'; import { PROGRAMS } from '../dev-env-ai/command-sign.js';
import files from '../dev-env-ai/command-files.js'; import system from '../dev-env-ai/command-system.js'; import net from '../dev-env-ai/command-net.js'; import dev from '../dev-env-ai/command-dev.js';

const words = t => parse(t).steps.map(s => s.words.map(w => w.text)), GREEK = /[α-ωά-ώ]/i;

test('takes a line apart at the signs of the shell, and leaves what is in quotes alone', () => {
  const p = parse(`cat a.txt | grep 'x | y' >> out.txt 2>&1 && echo "done; really"`);
  assert.deepEqual(p.steps.map(s => s.words.map(w => w.text)), [['cat', 'a.txt'], ['grep', 'x | y'], ['echo', 'done; really']]);
  assert.deepEqual(p.steps.map(s => s.join), ['', '|', '&&']); assert.deepEqual(p.steps[1].into.map(x => [x.fd, x.op, x.to.text]), [['1', '>>', 'out.txt'], ['2', '>&', '1']]); assert.equal(p.bad, '');
  assert.deepEqual(words('ls\ncd /tmp'), [['ls'], ['cd', '/tmp']]); assert.deepEqual(words('docker run \\\n  -it \\\n  ubuntu'), [['docker', 'run', '-it', 'ubuntu']]);
});
test('says what is missing when a quote never closes', () => { assert.equal(parse('echo "a').bad, '"'); assert.equal(parse("echo 'a").bad, "'"); assert.equal(parse(`echo "it's"`).bad, ''); });
test('keeps values that are set before a program, the sign for the background, and commands of your own', () => {
  const s = parse('PORT=3000 npm start &').steps[0]; assert.deepEqual(s.sets.map(x => [x.name, x.text]), [['PORT', '3000']]); assert.deepEqual(s.words.map(w => w.text), ['npm', 'start']); assert.equal(s.next, '&');
  assert.equal(parse('hello() { echo hi; }').steps[0].makes, 'hello'); assert.equal(parse('function hello { echo hi; }').steps[0].makes, 'hello');
});
test('a line of cron, in words', () => {
  for (const [t, en, el] of [['0 3 * * 1', 'Every Monday at 03:00', 'Κάθε Δευτέρα στις 03:00'], ['@daily', 'Every day at 00:00', 'Κάθε μέρα στις 00:00'], ['30 6 1 * *', 'On day 1 of the month at 06:30', 'Την 1η του μήνα στις 06:30'], ['*/15 9-17 * * 1-5', 'From Monday to Friday, every 15 minutes, from 09:00 to 17:59', 'Από Δευτέρα ως Παρασκευή, κάθε 15 λεπτά, από τις 09:00 ως τις 17:59']]) assert.deepEqual(cron(t), [en, el], t);
  for (const t of ['61 * * * *', '0 25 * * *', 'a b c d e', '0 3 * *']) assert.equal(cron(t), null, t);
  assert.deepEqual(cronLine('0 3 * * 1 /usr/bin/backup'), { fields: '0 3 * * 1', rest: '/usr/bin/backup' }); assert.equal(cronLine('ls -la'), null);
});
test('every line of the lists has both languages, and no option stands twice in a command', () => {
  const bad = [], twice = []; let name = '', seen = new Set();
  for (const l of [files, system, net, dev].join('\n').split('\n')) { if (!l.trim() || l[0] === '>') continue; const [head, en, el, ...rest] = l.split(' | ').map(x => x.trim());
    if (head[0] === '=') { name = head; seen = new Set(); } else for (const n of head.split(' ').filter(x => /^[-+/]/.test(x))) { if (seen.has(n)) twice.push(`${name}: ${n}`); seen.add(n); }
    const say = (el || '').replace(/\{[^}]*\}/g, m => m.replace(/[^α-ωά-ώ]/gi, '')); if (rest.length || !en || !el || GREEK.test(en) || (!GREEK.test(say) && !/^(?:\{\w*\}|\{\} byte|[A-Z]+)$/.test(el)) || /[—–!✓]|\.$/.test(en + el)) bad.push(l); }
  assert.deepEqual(bad, []); assert.deepEqual(twice, []); assert.ok(BOOK.size > 500, `${BOOK.size} commands`);
});
test('every program of the lists is one that the page recognises', () => { assert.deepEqual([...new Set([...BOOK.keys()].map(k => k.split(' ')[0]))].filter(k => !PROGRAMS.has(k) && !PROGRAMS.has(k.toLowerCase()) && !PROGRAMS.has(k.split('.')[0])), []); });
