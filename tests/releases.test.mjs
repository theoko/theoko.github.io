// When central banks decide and when two American reports come out: the lists, the questions that lead to them and the hour where the visitor is.
import test from 'node:test'; import assert from 'node:assert/strict';
import { RELEASES, answerRelease, local, releases } from '../tsearch/releases.js';
import { instant } from '../tsearch/instant.js'; import { TOOLS, asker } from '../tsearch/ask.js';

const NOW = '2026-12-24', ask = (q, today = NOW, zone = 'Europe/Athens') => { const v = releases(q, today); return v && answerRelease(v, today, zone); }, all = a => [a.answer, ...a.lines].join(' ');
test('the lists: weekdays, in order, and each year whole', () => {
  for (const [who, R] of Object.entries(RELEASES)) { assert.deepEqual([...R.days].sort(), R.days, who); assert.ok(R.days.every(d => new Date(d).getUTCDay() % 6), who); for (let y = R.years[0]; y <= R.years[1]; y++) { const n = R.days.filter(d => d.startsWith(y)).length; assert.equal(n, who === 'cpi' || who === 'jobs' ? (y === 2025 ? 11 : 12) : who === 'fed' && y === 2027 ? 7 : 8, `${who} ${y}`); } }
  for (const who of ['ecb', 'boe']) assert.ok(RELEASES[who].days.every(d => new Date(d).getUTCDay() === 4), `${who} decides on a Thursday`);
});
test('the next one, in both languages and in many words', () => {
  for (const q of ['when is the next Fed meeting', 'next FOMC meeting?', 'when does the Fed meet next', "when's the next fed decision", 'fed meeting', 'fed rate decision', 'what time is the fed announcement']) { const a = ask(q); assert.equal(a?.answer, 'Wednesday, January 27, 2027', q); assert.match(all(a), /At 2:00 PM, New York time \(9:00 PM your time\), in 34 days\..*After it: March 17, April 28, June 9\..*not confirmed the days of 2027/); }
  for (const q of ['πότε είναι η επόμενη συνεδρίαση της Fed;', 'επόμενη συνεδρίαση fed', 'πότε συνεδριάζει η ομοσπονδιακή τράπεζα']) { const a = ask(q); assert.equal(a?.answer, 'Τετάρτη 27 Ιανουαρίου 2027', q); assert.match(all(a), /Στις 2:00 μ\.μ\., ώρα Νέας Υόρκης \(9:00 μ\.μ\. στη δική σου ώρα\), σε 34 ημέρες/); }
  for (const [q, answer] of [['when is the next ECB meeting', 'Thursday, February 4, 2027'], ['πότε συνεδριάζει η ΕΚΤ', 'Πέμπτη 4 Φεβρουαρίου 2027'], ['συνεδρίαση ευρωπαϊκής κεντρικής τράπεζας', 'Πέμπτη 4 Φεβρουαρίου 2027'], ['next Bank of England meeting', 'Thursday, February 4, 2027'], ['when is CPI released', 'Wednesday, January 13, 2027'], ['next inflation report', 'Wednesday, January 13, 2027'], ['πότε βγαίνει ο πληθωρισμός στην Αμερική', 'Τετάρτη 13 Ιανουαρίου 2027'], ['πότε ανακοινώνεται το CPI των ΗΠΑ', 'Τετάρτη 13 Ιανουαρίου 2027'], ['next jobs report', 'Friday, January 8, 2027'], ['when is the next non-farm payrolls', 'Friday, January 8, 2027']]) assert.equal(ask(q)?.answer, answer, q);
});
test('a year, a day, and the end of a list', () => {
  const y = ask('fed meetings 2027'); assert.equal(y.answer, '7'); assert.equal(y.rows.length, 7); assert.match(y.lines.join(' '), /Always at 2:00 PM, New York time\..*about strategy/); assert.equal(ask('fomc schedule').label, 'Federal Reserve, 2027'); assert.equal(ask('fomc schedule', '2026-05-01').label, 'Federal Reserve, 2026'); assert.equal(ask('fomc schedule', '2026-05-01').rows.filter(r => r.past).length, 3);
  assert.equal(ask('συνεδριάσεις ΕΚΤ 2028').rows[6].text, 'Πέμπτη 12 Οκτωβρίου'); assert.match(ask('cpi dates 2025').lines.join(' '), /never came out/); assert.equal(ask('fed meetings next year').label, 'Federal Reserve, 2027');
  assert.equal(ask('is there a fed meeting today').answer, 'No'); assert.equal(ask('is there a fed meeting today', '2027-01-27').answer, 'Yes'); assert.equal(ask('fed meeting tomorrow', '2027-01-26').answer, 'Yes'); assert.match(ask('next fed meeting', '2027-01-27').lines[0], /, today\.$/);
  assert.equal(ask('fed meetings 2030'), null); assert.equal(ask('next cpi report', '2027-12-11'), null); assert.equal(ask('next fed meeting', '2027-11-18'), null);
});
test('the last one, in both languages', () => {
  const was = (q, at = '2026-12-24T12:00Z') => { const v = releases(q, at.slice(0, 10)); return v && answerRelease(v, at.slice(0, 10), 'Europe/Athens', Date.parse(at)); };
  for (const q of ['when was the last fed meeting', 'last fed meeting', 'when did the fed last meet', 'most recent fomc decision']) { const a = was(q); assert.equal(a?.answer, 'Wednesday, December 9', q); assert.match(all(a), /At 2:00 PM, New York time \(9:00 PM your time\), 15 days ago\. The next one is on Wednesday, January 27, 2027\./); assert.match(a.ask, /^The last decision/); }
  for (const [q, answer] of [['πότε ήταν η τελευταία συνεδρίαση της Fed;', 'Τετάρτη 9 Δεκεμβρίου'], ['τελευταία συνεδρίαση ΕΚΤ', 'Πέμπτη 17 Δεκεμβρίου'], ['πότε βγήκε ο πληθωρισμός στην Αμερική', 'Πέμπτη 10 Δεκεμβρίου'], ['last jobs report', 'Friday, December 4']]) assert.equal(was(q)?.answer, answer, q);
  assert.equal(was('last fed meeting', '2027-01-27T18:00Z').answer, 'Wednesday, December 9, 2026', 'an hour before the decision'); assert.match(all(was('last fed meeting', '2027-01-27T20:00Z')), /January 27.*, today\./); assert.equal(ask('fed meetings last year').label, 'Federal Reserve, 2025'); assert.equal(ask('ecb meetings 2026').answer, '8');
  for (const q of ['last fed rate cut', 'last fed rate', 'latest cpi', 'last fed chair', 'what did the fed decide']) assert.equal(releases(q, NOW), null, q);
});
test('a question about something else stays a search', () => {
  for (const q of ['fed', 'ECB', 'federal reserve', 'bank of england', 'cpi', 'inflation', 'fed rate cut', 'fed funds rate', 'fed meeting minutes', 'ecb president', 'when was the fed founded', 'uk cpi next release', 'inflation report uk', 'πληθωρισμός Ελλάδα', 'πότε βγαίνει ο πληθωρισμός', 'jobs', 'steve jobs next release', 'fedex next day', 'next meeting', 'εκτός', 'when is the next eclipse', 'release dates 2027']) assert.equal(releases(q, NOW), null, q);
  assert.equal(instant('when is the next fed meeting', NOW).kind, 'release'); assert.equal(instant('next public holiday in Greece', NOW).kind, 'dayoff');
});
test('the hour where the visitor is, also in the weeks when the clocks changed on one side only', () => {
  assert.equal(local('fed', '2027-01-27', 'Europe/Athens'), '9:00 PM your time'); assert.equal(local('fed', '2027-03-17', 'Europe/Athens'), '8:00 PM your time'); assert.equal(local('fed', '2027-01-27', 'America/New_York'), ''); assert.equal(local('fed', '2027-01-27', 'Asia/Tokyo'), '4:00 AM on Thursday, January 28 your time'); assert.equal(local('boe', '2027-02-04', 'Europe/Athens'), '2:00 PM your time'); assert.equal(local('fed', '2027-01-27', 'Nowhere/At all'), ''); assert.equal(local('fed', '2027-01-27', ''), '');
});
test('the assistant tool', async () => {
  const at = asker(async () => { throw new Error('asked for data'); }, () => Date.parse('2026-12-24T10:00Z')), run = args => at.run('release_dates', args); assert.ok(TOOLS.some(t => t.name === 'release_dates'));
  assert.match(await run({ what: 'fed' }), /Federal Reserve on interest rates: Wednesday, January 27, 2027\.\nAt 2:00 PM, New York time, in 34 days\./); assert.match(await run({ what: 'ecb', year: 2027 }), /^European Central Bank, 2027: 8 days\.\n- Thursday, February 4\n/); assert.match(await run({ what: 'jobs', year: 2026 }), /- Friday, December 4 \(over\)/); await assert.rejects(run({ what: 'ecb', year: 2025 }), /from 2026 to 2028/);
});
