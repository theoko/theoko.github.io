import test from 'node:test';
import assert from 'node:assert/strict';
import { coder, cron, cronWords, nextRuns, toCron, STATUS, PORTS } from '../tsearch/coder.js';
import { instant } from '../tsearch/instant.js';

const NOW = new Date(2026, 11, 24, 14, 20).getTime(), ask = q => coder(q, NOW), says = q => ask(q)?.answer ?? null;

test('codes of HTTP: by number, by name and in Greek', () => {
  assert.equal(says('http 404'), 'Not Found'); assert.equal(says('502 bad gateway'), 'Bad Gateway'); assert.equal(says('what is a 500 error'), 'Internal Server Error'); assert.equal(says('σφάλμα 404'), 'Not Found'); assert.equal(says('what does 403 mean'), 'Forbidden');
  assert.match(ask('σφάλμα 404').lines[0], /Δεν υπάρχει σελίδα/); assert.match(ask('http status codes').lines.join(' '), /4xx: something is wrong with the request/);
  for (const q of ['404', '404 area', '411', 'what does 411 mean', 'http 499', '500 error rolex', '200 ok computer', 'error 1020']) assert.equal(ask(q), null, q);
  for (const [k, v] of Object.entries(STATUS)) { assert.ok(v.length >= 3 && v[1].endsWith('.') && v[2].endsWith('.'), k); assert.equal(says(`http ${k}`), v[0]); }
});

test('ports: by number, by service, and never two rows for one number', () => {
  assert.equal(says('port 443'), 'HTTPS'); assert.equal(says('what is port 22'), 'SSH'); assert.equal(says('mysql default port'), '3306'); assert.equal(says('what port does postgres use'), '5432'); assert.equal(says('θύρα 443'), 'HTTPS'); assert.equal(says('ποια θύρα του mysql'), '3306');
  assert.match(ask('smtp port').lines.join(' '), /465 \(SMTP with TLS\).*587 \(SMTP submission\)/); assert.match(ask('port 8080').answer, /second choice/); assert.match(ask('θύρα 8080').answer, /δεύτερη επιλογή/);
  for (const q of ['port of piraeus', 'usb port', 'port wine', 'port 12', 'port 40000', 'hdmi port', 'port moresby']) assert.equal(ask(q), null, q);
  assert.equal(new Set(PORTS.map(p => p[0])).size, PORTS.length); for (const [n, name, , , words] of PORTS) { assert.ok(says(`port ${n}`), String(n)); if (words) assert.doesNotThrow(() => new RegExp(words), name); }
});

test('rights of files, both ways', () => {
  assert.equal(says('chmod 755'), 'rwxr-xr-x'); assert.equal(says('rwxr-xr-x'), 'chmod 755'); assert.equal(says('chmod rw-r--r--'), 'chmod 644'); assert.equal(says('-rwxr-x---'), 'chmod 750'); assert.equal(says('rwxrwxrwt'), 'chmod 1777'); assert.equal(says('chmod u+x run.sh'), 'Allows the owner to run it'); assert.equal(says('chmod go-w'), 'Forbids the group and everybody else to change it');
  assert.match(ask('chmod 777').lines.join(' '), /everybody on this computer can change it/); assert.doesNotMatch(ask('chmod 1777').lines.join(' '), /Careful/); assert.match(ask('τι κάνει το chmod 644').lines[0], /Ιδιοκτήτης: διάβασμα και αλλαγή\. Ομάδα: διάβασμα/);
  for (const d of [0, 4, 5, 6, 7]) for (const e of [0, 1, 4]) if (d + e) assert.equal(says(`${says(`chmod ${d}${e}0`)}`), `chmod ${d}${e}0`); for (const q of ['chmod', 'chmod 888', 'mode 75', '---------']) assert.equal(ask(q), null, q);
});

test('a line of cron is read as cron reads it', () => {
  assert.deepEqual(cron('*/20 8-10 1,15 jan mon-wed'), { fields: ['*/20', '8-10', '1,15', 'jan', 'mon-wed'], minute: [0, 20, 40], hour: [8, 9, 10], day: [1, 15], month: [1], week: [1, 2, 3] }); assert.deepEqual(cron('0 0 * * 7').week, [0]); assert.deepEqual(cron('5/20 * * * *').minute, [5, 25, 45]);
  for (const x of ['60 * * * *', '* 24 * * *', '* * 0 * *', '* * * 13 *', '* * * * 8', '5-2 * * * *', '*/0 * * * *', '* * * *', '* * * * foo', '1,, * * * *']) assert.equal(cron(x), null, x);
  const w = l => cronWords(cron(l), false); assert.equal(w('0 9 * * 1-5'), 'At 09:00, Monday to Friday'); assert.equal(w('*/5 * * * *'), 'Every 5 minutes'); assert.equal(w('*/15 9-17 * * 1-5'), 'Every 15 minutes, from 09:00 to 17:59, Monday to Friday'); assert.equal(w('0 */2 * * *'), 'Every 2 hours, on the hour'); assert.equal(w('30 8,17 * * mon,thu'), 'At 08:30 and 17:30, on Monday and Thursday'); assert.equal(w('0 0 1 */3 *'), 'At 00:00, on day 1 of the month, in January, April, July and October'); assert.match(w('*/7 * * * *'), /^At minute 0, 7, .* and 56 of every hour/); assert.equal(cronWords(cron('0 9 * * 1'), true), 'Στις 09:00, κάθε Δευτέρα');
});

test('the next runs: skipped days, a leap day, either of two days, a day that never comes', () => {
  const on = (l, n) => nextRuns(cron(l), new Date(NOW), n).map(d => [d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes()].join('-'));
  assert.deepEqual(on('0 9 * * 1-5'), ['2026-12-25-9-0', '2026-12-28-9-0', '2026-12-29-9-0']); assert.deepEqual(on('*/5 * * * *', 2), ['2026-12-24-14-25', '2026-12-24-14-30']); assert.deepEqual(on('0 0 29 2 *', 1), ['2028-2-29-0-0']); assert.deepEqual(on('0 0 31 2 *'), []);
  assert.deepEqual(on('0 0 13 * 5', 4), ['2026-12-25-0-0', '2027-1-1-0-0', '2027-1-8-0-0', '2027-1-13-0-0']); assert.deepEqual(on('0 0 1-7 * *', 1), ['2027-1-1-0-0']); assert.match(ask('cron 0 0 31 2 *').lines[0], /never comes/); assert.match(ask('cron 0 0 13 * 5').lines.join(' '), /either of them is enough/);
});

test('words to a line of cron', () => {
  for (const [q, l] of [['cron every 5 minutes', '*/5 * * * *'], ['cron every day at 9', '0 9 * * *'], ['cron weekdays at 6pm', '0 18 * * 1-5'], ['cron κάθε Δευτέρα στις 8:30', '30 8 * * 1'], ['cron job every hour', '0 * * * *'], ['crontab every sunday at midnight', '0 0 * * 0'], ['cron κάθε μέρα στις 7', '0 7 * * *'], ['cron every month', '0 0 1 * *']]) assert.equal(says(q), l, q);
  assert.equal(says('@daily'), 'At 00:00, every day'); for (const x of ['every 7 minutes', 'every 5 hours', 'every day at 25', 'every blue moon']) assert.equal(toCron(x), '', x);
  for (const q of ['cron', 'cronos', '2 * 3 * 4', '3 * 4 * 5 * 6 * 7', 'cron the band', '* * * * * a song']) assert.equal(ask(q), null, q); assert.equal(instant('2 * 3 * 4', '2026-12-24').kind, 'sum');
});

test('the seconds since 1970', () => {
  assert.equal(says('unix timestamp'), String(NOW / 1000)); assert.match(says('unix timestamp 1700000000'), /^Tuesday,? 14 November 2023 at 22:13:20 UTC$/); assert.equal(says('timestamp 1700000000000').slice(-12), '22:13:20 UTC'); assert.equal(says('unix timestamp of 2027-01-01'), '1798761600'); assert.equal(says('unix time 1970-01-02 00:00'), '86400');
  for (const q of ['timestamp', 'unix', 'what is unix time', 'unix timestamp of 2027-02-30', '1700000000', 'epoch times newspaper']) assert.equal(ask(q), null, q);
});

test('codes of characters', () => {
  assert.equal(says('ascii code for a'), '97'); assert.equal(says('ascii code for A'), '65'); assert.equal(says('ascii 65'), 'A'); assert.equal(says('unicode of €'), 'U+20AC'); assert.equal(says('html entity for ©'), '&copy;'); assert.equal(says('html code for euro sign'), '&euro;'); assert.equal(says('alt code for é'), 'Alt + 0233'); assert.equal(says('ascii code for space'), '32');
  assert.match(ask('ascii code for a').lines[0], /hexadecimal 61, binary 01100001/); for (const q of ['ascii art', 'unicode', 'html', 'html 5', 'alt-j', 'ascii 200', 'html color red', 'character of hamlet']) assert.equal(ask(q), null, q);
});

test('how long a download takes: bits and bytes are told apart', () => {
  assert.equal(says('download 50 gb at 100 mbps'), '1 hour 6 minutes'); assert.equal(says('2 GB at 10 MB/s'), '3 minutes 20 seconds'); assert.equal(says('2 GB at 80 Mbps'), '3 minutes 20 seconds'); assert.equal(says('πόση ώρα θέλει να κατέβει 50 gb με 100 mbps'), '1 ώρα και 6 λεπτά'); assert.equal(says('how long to download 100 gb'), '2 hours 13 minutes at 100 Mbps'); assert.equal(says('1 tb at 1 gbps'), '2 hours 13 minutes');
  assert.match(ask('2 GB at 10 MB/s').lines[0], /10 MB\/s are 80 megabits/); assert.equal(ask('download 50 gb at 100 mbps').kind, 'handy'); for (const q of ['50 gb to mb', '50 gb', '100 mbps', 'macbook 512 gb', 'download minecraft 1 gb ram', 'iphone 256 gb price']) assert.equal(ask(q), null, q);
});

test('every answer has a source, and no line is empty', () => { for (const q of ['http 404', 'port 22', 'chmod 755', 'chmod +x', 'cron 0 9 * * 1', 'unix time', 'ascii 65', 'ascii table', 'unicode of €']) { const a = instant(q, '2026-12-24'); assert.equal(a.kind, 'basic', q); assert.match(a.source[1], /^https:/); assert.ok(a.lines.every(l => typeof l === 'string' && l && !/undefined|NaN/.test(l)), q); } });

test('an answer to type as it stands says that it is code, and words do not', () => {
  for (const q of ['chmod 755', 'rwxr-xr-x', 'cron every day at 9', 'cron κάθε Δευτέρα στις 8:30', 'unix timestamp', 'html code for euro sign', 'unicode of €']) assert.equal(ask(q).look, 'code', q);
  for (const q of ['chmod u+x', '0 9 * * 1-5', 'unix timestamp 1700000000', 'ascii 65', 'http 404', 'port 443', '50 GB at 100 Mbps']) assert.ok(!ask(q).look, q);
});
