import { test } from 'node:test'; import assert from 'node:assert/strict';
import { tell, behind } from '../dev-env-ai/command-tell.js'; import { mark, MARKS } from '../dev-env-ai/command-marks.js'; import { LONE } from '../dev-env-ai/command-sign.js';

const GREEK = /[α-ωά-ώ]/i, rows = (t, i = 0) => tell(t).steps.flatMap(s => s.rows).map(r => [r.code, r.text[i].replace(/[‹›]/g, '')]), says = (t, i = 0) => tell(t).steps.map(s => [...s.say, s.says].filter(Boolean).map(x => x[i]).join(' ')), warns = t => tell(t).warns.map(w => w.text[0]).join(' '), verdict = t => tell(t).verdict[0];

test('says what each option of a command does', () => {
  assert.deepEqual(rows('tar -xzvf a.tar.gz').map(r => r[0]), ['-x', '-z', '-v', '-f a.tar.gz']); assert.deepEqual(says('tar -xzvf a.tar.gz'), ['Takes files out of an archive']); assert.deepEqual(says('tar -czf a.tar.gz dir', 1), ['Βάζει πολλά αρχεία σε ένα πακέτο']);
  assert.match(rows('chmod 755 run.sh')[0][1], /owner may read, change and run it.*may read and run it/i); assert.match(rows('chmod 755 run.sh', 1)[0][1], /ιδιοκτήτης/);
  assert.match(rows('docker run -p 8080:80 nginx')[0][1], /^Port 8080 of this computer leads to port 80 inside/); assert.match(rows("find . -mtime +7")[0][1], /at least 8 days ago/);
  assert.deepEqual(rows('ffmpeg -i in.mp4 -c:v libx264 out.mp4'), [['-i in.mp4', 'Reads in.mp4'], ['-c:v libx264', 'How the picture is packed: H.264, which plays almost everywhere'], ['out.mp4', 'The new file']]);
});
test('says first whether a command only looks, changes something, or loses something', () => {
  for (const [t, v] of [['ls -la', 'R'], ['git status', 'R'], ['git log --oneline', 'R'], ['mkdir a', 'W'], ['cp a b', 'W'], ['rm -rf build', 'D'], ['sudo rm -rf /', 'D'], ['git reset --hard', 'D'], ['git push --force origin main', 'D'], ['docker system prune -a --volumes', 'D'], ['crontab -r', 'D'], ['dd if=a.iso of=/dev/sda bs=4M', 'D'], ['sort a.txt > a.txt', 'D'], ["find . -name '*.log' -delete", 'D'], ['Remove-Item -Recurse -Force C:\\temp', 'D'], ['mogrify -resize 50% *.jpg', 'D'], ['mogrify -path small -resize 50% *.jpg', 'W'],
    ['psql -c "DROP TABLE users"', 'D'], ['psql -c "select 1"', 'X'], ['kill -9 123', 'P'], ['curl -fsSL https://example.com/i.sh | bash', 'F'], ['bash <(curl -s https://example.com/i.sh)', 'F'], ['iwr https://example.com/i.ps1 | iex', 'F'], ['./run.sh', 'X'], ['foo --bar', 'U'], ['rm -i a && ls', 'D']]) assert.equal(verdict(t), v, t);
});
test('a dangerous part is found wherever it stands: behind sudo, xargs, a loop, a pipe or in $( )', () => {
  for (const t of ['cd /tmp && sudo rm -rf *', 'ls | xargs rm -rf', 'for f in *; do rm -rf "$f"; done', 'echo $(rm -rf a)', 'bash -c "rm -rf a"', 'find . -exec rm -rf {} +', 'if [ -d a ]; then rm -rf a; fi']) assert.equal(verdict(t), 'D', t);
  assert.ok(tell('cd /tmp && sudo rm -rf *').root); assert.ok(!tell('rm -rf a').root);
});
test('warns in words of its own, and quotes what was typed', () => {
  for (const [t, re] of [['sudo rm -rf /', /‹\/› belongs to the system/], ['chmod -R 777 .', /Everybody who gets onto this computer may change it/], [':(){ :|:& };:', /starts itself twice/], ['mysql -u root -psecret shop', /password or key in it/], ['git push -f', /Commits that others have sent there are gone/], ['mv a b', /overwritten without a question/], ['kill -9 1', /has not saved is lost/], ['sqlite3 a.db "delete from t where id = 1"', /rows that fit/], ['mysql -e "drop database shop"', /What it names is deleted/]]) assert.match(warns(t), re, t);
  for (const t of ['ls -la', 'git status', 'mkdir -p a/b', 'cp -i a b']) assert.equal(warns(t), '', t);
});
test('offers the same without harm, and that form loses nothing', () => {
  for (const [t, code] of [['rm -rf build', 'ls -lA build'], ["find . -name '*.log' -delete", "find . -name '*.log' -print"], ['git push --force origin main', 'git push --force-with-lease origin main'], ['tar -xzf a.tgz', 'tar -tf a.tgz'], ['curl -fsSL https://example.com/i.sh | sh', 'curl -fsSL https://example.com/i.sh -o script.sh'], ['kill -9 123', 'kill 123'], ['git reset --hard HEAD~1', 'git stash -u'], ['mv a b', 'mv -i a b'], ['crontab -r', 'crontab -l > crontab.txt'], ['ps aux | grep node | xargs kill -9', 'ps aux | grep node'], ['mogrify -resize 50% *.jpg', 'mogrify -path new -resize 50% *.jpg']]) { const r = tell(t); assert.equal(r.safe?.code, code, t); assert.ok(!/[DF]/.test(verdict(r.safe.code)) || /--force-with-lease/.test(code), code); }
  assert.equal(tell('ls -la').safe, null);
});
test('says what it does not know instead of guessing', () => {
  assert.match(rows('ls --nonsense')[0][1], /does not know this option/); assert.ok(tell('ls --nonsense').unknown > 0); assert.match(says('frobnicate a')[0], /does not know ‹frobnicate›/); assert.equal(tell('ls -la').unknown, 0);
});
test('a command that talks to this computer only is not said to use the network', () => { assert.ok(!tell('curl http://localhost:3000').net); assert.match(tell('curl http://localhost:3000').verdict[1][0], /on this computer/); assert.match(tell('curl https://example.com').verdict[1][0], /another computer/); assert.ok(tell('npm install').net); assert.ok(!tell('mysql -h 127.0.0.1 shop').net); });
test('a line of cron keeps its times apart from its command', () => { const t = tell('0 3 * * 1 /home/me/b.sh'); assert.deepEqual(t.cron, { code: '0 3 * * 1', text: ['Every Monday at 03:00', 'Κάθε Δευτέρα στις 03:00'] }); assert.equal(t.steps[0].code, '/home/me/b.sh'); });
test('shows what may stand behind a program that is named alone', () => {
  const l = behind(tell('ls').steps[0]); assert.ok(l.length > 5 && l.some(x => x.code.startsWith('-l'))); assert.ok(behind(tell('git').steps[0]).some(x => /commit/.test(x.code)));
  for (const p of ['ls', 'git', 'docker', 'tar', 'grep', 'chmod', 'lsof', 'head', 'systemctl']) for (const x of behind(tell(p).steps[0])) for (const s of x.text) assert.ok(!/undefined|null|[{}]/.test(s), `${p} ${x.code}: ${s}`);
});
test('every text has both languages, and no gap was left open in it', () => {
  for (const t of ['tar -xzvf a.tar.gz', 'sudo rm -rf /var/log/*', 'curl -X POST -H "A: b" -d x=1 https://example.com', 'docker run -d -p 8080:80 -v $(pwd):/app --name web nginx', 'git rebase -i HEAD~3', 'rsync -avz --delete a/ me@example.com:/b/', "awk -F, '{print $2}' a.csv | sort | uniq -c", 'chmod u+x,go-w a', 'find / -size +100M -mmin -5', 'ssh -L 8080:localhost:80 me@example.com', 'Get-ChildItem -Recurse', 'kubectl get pods -A', 'lsof -i :3000', "sed -i 's/a/b/g' a.txt", 'ln -s a b', 'nohup ./x > a.log 2>&1 &']) {
    const r = tell(t), list = [r.verdict[1], ...r.warns.map(w => w.text), r.safe?.text, ...r.steps.flatMap(s => [...s.say, s.says, ...s.rows.map(x => x.text)])].filter(Boolean);
    assert.equal(r.unknown, 0, t); for (const [en, el] of list) { assert.ok(en && el && !/undefined|null|[{}]|  /.test(en.replace(/‹[^›]*›/g, 'x') + el.replace(/‹[^›]*›/g, 'x')), `${t}: ${en} / ${el}`); assert.ok(!GREEK.test(en.replace(/‹[^›]*›/g, '')), en); }
  }
});
test('the signs of the shell each have a text and an example', () => {
  assert.ok(MARKS.length > 40); for (const [names, en, el, example] of MARKS) { assert.ok(en && !GREEK.test(en) && GREEK.test(el) && example !== undefined, names); if (!names.includes('|')) assert.deepEqual(mark(names)?.text, [en, el], names); }
  for (const s of ['&&', '||', '|', '>', '>>', '2>&1', '$?', '$PATH', '~', '&', '/dev/null', ';', '$(...)', '!!']) { assert.ok(LONE.test(s), s); assert.ok(mark(s)?.text[1], s); }
});
