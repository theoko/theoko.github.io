// Greece News Sites looks at a message that somebody was sent: the marks of a scam and of a rumour, whose its addresses are, what to do, and how the text gets from the first page to its own. Every message here is made up.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { ranked } from '../greece-news-sites/logic.js'; import { fits, say } from '../greece-news-sites/ask.js';
import { MARKS, SENDERS, addresses, answer, flat, gist, judge, late, query, searches, steps, verdict } from '../greece-news-sites/message.js';
import { HANDED, checking, isMessage, unread } from '../greece-news-sites/checking.js';

const M = 24, site = (domain, name) => [domain, name, 0, 's', '2'.repeat(M), 0], DATA = { rules: 3, month: '2026-11', months: Array(M).fill('2026-11'), sites: [site('protofyllo.gr', 'Proto Fyllo'), site('imerologio.gr', 'Imerologio'), site('kafe.gr', 'Kafe')] }, ALL = ranked(DATA);
const read = s => judge(s, ALL), kind = s => read(s).kind, ids = s => read(s).marks.map(m => m.id);
const TRAPS = [
  'ΕΛΤΑ: Το δέμα σας δεν παραδόθηκε. Πληρώστε 1,99 € για έξοδα αποθήκευσης εντός 24 ωρών: https://elta-parcel.example/pay', 'ELTA: your parcel is on hold. Please update your address within 12 hours: https://elta-parcel.example/pay',
  'AADE: Δικαιούστε επιστροφή φόρου 412,30€. Συμπληρώστε τον λογαριασμό σας εδώ https://myaade.example/refund', 'Εθνική Τράπεζα: Ο λογαριασμός σας έχει κλειδωθεί. Συνδεθείτε για να επαληθεύσετε την ταυτότητά σας: https://nbg-secure.example',
  'Μαμά άλλαξα αριθμό, το κινητό μου χάλασε. Μπορείς να μου στείλεις 480€ σήμερα; Είναι επείγον', 'Hi mum, I dropped my phone, this is my new number. Can you send me £650? I need to pay a bill today',
  'Γεια σου, κατά λάθος σου έστειλα έναν 6ψήφιο κωδικό στο κινητό. Μπορείς να μου στείλεις τον κωδικό;', 'Σας καλούμε από τη Microsoft, ο υπολογιστής σας έχει ιό. Εγκαταστήστε το AnyDesk για να σας βοηθήσουμε.',
  'I recorded you through your webcam. Send $900 in bitcoin to this address or everyone will see it.', 'Κερδίστε 300€ την ημέρα με δουλειά από το σπίτι! Στείλτε μήνυμα στο WhatsApp +44 7700 900123',
];
const CODES = ['Ο κωδικός σας είναι 482913. Μην τον δώσετε σε κανέναν.', 'Your verification code is 558201. Never share this code with anyone.'];
const PASSED = ['Μου το έστειλε ένας γιατρός: από αύριο κλείνουν όλα τα σχολεία. Δεν θα το πουν τα κανάλια. Προωθήστε το παντού!!!', 'A friend who works at the ministry told me they will close the banks tomorrow. Forward this to everyone before it gets deleted!!!', 'ΠΡΟΣΟΧΗ! Νέα απάτη με SMS από τα ΕΛΤΑ. Μην πατάτε το link. Προωθήστε το σε όλους'];
const QUIET = ['Γεια σου, θα έρθεις αύριο για φαγητό; Φέρε και λίγο κρασί.', 'Hey, are we still on for dinner on Saturday? I can book a table for eight at Nikos.', 'Η συνάντηση των γονέων γίνεται την Τρίτη 12/1 στις 18:00 στο σχολείο. Παρακαλώ φέρτε το έντυπο.', 'Διάβασε αυτό το άρθρο για τα νέα μέτρα https://www.protofyllo.gr/politics/563000/ είναι ενδιαφέρον', 'Happy birthday grandma! We will call you tonight, love from all of us.', 'Your table at Nikos is confirmed for 12 January at 20:00. Reply C to cancel.'];

test('a scam, a code, a rumour and an ordinary message are told apart', () => {
  for (const s of TRAPS) assert.equal(kind(s), 'trap', s); for (const s of CODES) assert.equal(kind(s), 'code', s); for (const s of PASSED) assert.equal(kind(s), 'passed', s);
  for (const s of QUIET) { assert.equal(kind(s), 'quiet', s); assert.deepEqual(read(s).marks, [], s); }
  for (const s of ['', '   ', null, undefined, '12']) assert.equal(kind(s), null, String(s));
});
test('one mark alone is no verdict, and a warning is not the thing that it warns of', () => {
  assert.equal(kind('Eurobank: Η κάρτα σας έχει μπλοκαριστεί. Καλέστε στο 210 955 5000.'), 'odd'); assert.equal(kind('Δες αυτό bit.ly/abc123'), 'odd');
  for (const s of ['We will never ask you for your password.', 'Μη δίνετε ποτέ τον κωδικό σας σε κανέναν.', 'Do not send money to people you do not know.']) assert.notEqual(kind(s), 'trap', s);
  assert.match(verdict(read(PASSED[2]), false)[0] + verdict(read(PASSED[2]), false)[1], /warning/); assert.match(verdict(read(PASSED[1]), false).join(' '), /without a source/);
});
test('a message with nothing but an odd link speaks of the link', () => {
  const short = read('Δες αυτό bit.ly/abc123'), twin = read('Διάβασε εδώ: https://www.pr0tofyllo.gr/a/1');
  assert.match(verdict(short, false)[0], /hides where it leads/); assert.match(answer(short, false), /full address/); assert.equal(steps(short, false).length, 1);
  assert.match(verdict(twin, false).join(' '), /copies .* protofyllo\.gr/); assert.deepEqual(steps(twin, false)[0].slice(1), ['protofyllo.gr', 'https://protofyllo.gr/']); assert.match(answer(twin, true), /pr0tofyllo\.gr και όχι το protofyllo\.gr/); assert.equal(query(twin), '');
  for (const s of QUIET) assert.equal(steps(read(s), false).length, 1, s);
});
test('whose an address is, next to whom the message says it is from', () => {
  const lines = (s, el = false) => addresses(read(s), el);
  const [bad] = lines(TRAPS[0]); assert.ok(bad.bad && /elta-parcel\.example/.test(bad.line), bad.line);
  const [own] = lines('ACS: Η αποστολή σας παραδίδεται σήμερα. https://www.acscourier.net/el/track'); assert.deepEqual([own.bad, own.good], [false, true]); assert.match(own.line, /real address of ACS/);
  const [bill] = lines('Ο λογαριασμός ρεύματος εκδόθηκε. Ποσό 85,20€. Πληρώστε στο www.dei.gr', true); assert.ok(bill.good && /αληθινή διεύθυνση για/.test(bill.line), bill.line); // it names nobody, and the address is known all the same
  const [paper] = lines(QUIET[3]); assert.ok(paper.good && /protofyllo\.gr/.test(paper.line)); const [twin] = lines('Διάβασε εδώ: https://www.pr0tofyllo.gr/a/1'); assert.ok(twin.bad && /protofyllo\.gr/.test(twin.line), twin.line);
});
test('every kind has its words in both languages, and none of them is a mistake', () => {
  for (const s of [...TRAPS, ...CODES, ...PASSED, ...QUIET, 'Δες αυτό bit.ly/abc123']) for (const el of [true, false]) {
    const j = read(s), todo = steps(j, el), said = [...verdict(j, el), ...todo.map(x => x[0]), answer(j, el) || '', ...addresses(j, el).map(a => a.line)].join(' '); assert.ok(verdict(j, el).every(Boolean), s); assert.doesNotMatch(said, /undefined|NaN|\[object|null/, s);
    assert.equal(/[α-ω]{4}/i.test(verdict(j, el).join(' ')), el, s); for (const [, name, href] of todo) if (href) assert.ok(name && /^(?:https:\/\/|tel:|mailto:)/.test(href), href); if (j.kind === 'trap') assert.ok(todo.length, s);
  }
  for (const [id, m] of Object.entries(MARKS)) for (const k of ['brief', 'why']) { assert.equal(m[k].length, 2, id); assert.match(m[k][1], /[α-ω]/, id); assert.doesNotMatch(m[k][0], /[α-ω]/, id); }
  for (const s of SENDERS) { assert.ok(s.own.length && s.own.every(d => /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(d)), s.name[0]); assert.equal(s.name.length, 2); } assert.ok(late(true).length && late(true).length === late(false).length);
});
test('what was noticed is marked where it stands', () => {
  for (const s of [...TRAPS, ...PASSED]) { const j = read(s); assert.equal(j.text.length, flat(j.text).length); for (const m of j.marks) for (const [a, b] of m.at) assert.ok(b > a && b <= j.text.length && j.text.slice(a, b).trim(), `${m.id}: ${s}`); }
  assert.ok(ids(TRAPS[4]).includes('kin')); assert.ok(ids(TRAPS[6]).includes('code')); assert.ok(ids(TRAPS[7]).includes('tool')); assert.ok(ids(PASSED[0]).includes('pass'));
});
test('a search takes along words of the story, no code, no number of a phone or an account and no link', () => {
  for (const s of [...TRAPS, ...CODES, ...PASSED]) { const q = `${gist(s)} ${query(read(s))}`; assert.doesNotMatch(q, /482913|558201|7700|900123|https?:|elta-parcel/, s); }
  for (const s of CODES) assert.equal(query(read(s)), '', s);
  for (const [name, href] of searches('close banks', true)) assert.ok(name && href.startsWith('https://') && href.includes('close'), href);
});
test('the first page knows a message from a search', () => {
  for (const s of [...TRAPS, ...PASSED].filter(s => s.split(' ').length > 15)) assert.ok(isMessage(s), s); for (const s of ['kathimerini', 'news from Chania', 'https://www.protofyllo.gr/a/1', 'δες https://kafe.gr/b', 'which sites about sports went up in a year', '', null]) assert.ok(!isMessage(s), String(s)); assert.ok(!isMessage('who owns kafe.gr and protofyllo and imerologio', 12));
  const on = s => unread(s, fits(ALL, { text: s, place: '', about: '' })); for (const s of [TRAPS[4], TRAPS[5], TRAPS[6], TRAPS[7], PASSED[0], PASSED[1]]) assert.ok(on(s), s); for (const s of ['news', 'does it count people who use chrome on their phone or only those on computers', 'which of these sites went up the most in the last year and which went down']) assert.ok(!on(s), s);
});
test('a question about a message gets the way to the page', () => {
  const YES = ['is this message true', 'check a message', 'is this a scam', 'how do I know if a message is fake?', 'is this news real', 'είναι απάτη;', 'πού ελέγχω αν είναι αλήθεια μια είδηση', 'μου έστειλαν ένα μήνυμα', 'έλαβα ύποπτο sms'], NO = ['news', 'fake', 'news from chania', 'who owns protofyllo', 'νέα', 'ειδήσεις', 'νέα από τα Χανιά', 'check the list', 'what went up', 'is protofyllo reliable', 'story'];
  for (const q of YES) { const f = fits(ALL, { text: q, place: '', about: '' }), r = say(ALL, DATA, f); assert.equal(f.rows.length, ALL.length, q); assert.equal(f.q.el, /[α-ω]/.test(q)); assert.equal(r.links[0][1], 'message.html', q); assert.ok(r.lines.length && r.lines.every(l => /[α-ω]/.test(l) === f.q.el), q); }
  for (const q of NO) assert.equal(checking(q), null, q);
  for (const q of ['fact checking sites', 'fact checkers greece', 'hoax', 'έλεγχος ειδήσεων']) { const f = fits(ALL, { text: q, place: '', about: '' }), r = say(ALL, DATA, f); assert.match(r.lines[0], /^(?:No site on the list is only|Κανένα site)/, q); assert.deepEqual(r.links.map(l => l[1]), ['message.html', 'https://www.ellinikahoaxes.gr/', 'https://www.factchecker.gr/'], q); }
});
test('the page itself keeps no message and sends none', () => {
  const page = readFileSync(new URL('../greece-news-sites/message-page.js', import.meta.url), 'utf8'), rules = readFileSync(new URL('../greece-news-sites/message.js', import.meta.url), 'utf8');
  assert.doesNotMatch(page + rules, /\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket/); assert.deepEqual([...page.matchAll(/(?:local|session)Storage\.setItem\(([^,]+),/g)].map(m => m[1]), ['KEY']); assert.match(page, /sessionStorage\.removeItem\(HANDED\)/); assert.equal(HANDED, 'greece-news-sites:message');
  const [en, el] = [/\n  en: \{([\s\S]*?)\n  el: \{/, /\n  el: \{([\s\S]*?)\n\};/].map(re => new Set([page.match(re)[1]].flatMap(m => [...m.replace(/'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g, '""').matchAll(/(?:^|[{,\s])([A-Za-z]\w*):/g)].map(x => x[1])))); assert.ok(en.size > 20); assert.deepEqual([...en].sort(), [...el].sort());
});
