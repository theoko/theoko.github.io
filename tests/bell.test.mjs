import test from 'node:test'; import assert from 'node:assert/strict';
import { closures, coming, session } from '../tsearch/bell.js'; import { state } from '../tsearch/bell-card.js'; import { dates } from '../tsearch/calendar.js'; import { period } from '../tsearch/periods.js'; import { instant } from '../tsearch/instant.js'; import { MORE } from '../tsearch/name-list.js'; import { namesOn } from '../tsearch/namedays.js'; import { unread } from '../tsearch/deep.js'; import { EVERYDAY } from '../tsearch/everyday.js'; import { stem } from '../tsearch/text.js';

const T = '2026-12-24', ask = q => { const r = instant(q, T); return r?.kind === 'bell' ? r.date || (r.from ? `${r.from} ${r.to}` : 'now') : r && r.kind; }, utc = t => new Date(t).toISOString().slice(0, 16);
test('stock market: questions about its hours are read, and others are left alone', () => {
  for (const [q, want] of [['is the stock market open today', T], ['is the stock market open on christmas eve?', T], ['what time does the stock market close today', T], ['nasdaq hours tomorrow', '2026-12-25'], ['is nyse open on monday', '2026-12-28'], ['is the stock market open on the fourth of july', '2027-07-04'], ['is the stock market open on new year’s day', '2027-01-01'], ['does the stock market close early on the day after thanksgiving', '2027-11-26'], ['when does wall street open', 'now'], ['is the us stock market open right now', 'now'], ['stock market holidays 2027', '2027-01-01 2027-12-31'], ['stock market holidays next year', '2027-01-01 2027-12-31'], ['when is the next stock market holiday', '2026-12-24 2027-12-31'],
    ['είναι ανοιχτό το χρηματιστήριο σήμερα', T], ['τι ώρα ανοίγει η wall street', 'now'], ['αργίες χρηματιστηρίου νέας υόρκης 2027', '2027-01-01 2027-12-31']]) assert.equal(ask(q), want, q);
  for (const q of ['stock market', 'nasdaq', 'nasdaq today', 'nasdaq trading', 'stock market crash', 'why did the stock market close in 1929', 'how does the stock market open', 'when will the stock market crash', 'athens stock exchange hours', 'ώρες χρηματιστηρίου Αθηνών', 'london stock exchange opening hours', 'bank holidays', 'stock market holidays 1990']) assert.notEqual(instant(q, T)?.kind, 'bell', q);
  assert.equal(instant('ώρες χρηματιστηρίου', T).athens, true); assert.equal(instant('ώρες χρηματιστηρίου νέας υόρκης', T).athens, undefined);
});
test('stock market: the hours of a day, in winter and in summer, and the days that are not whole', () => {
  const s = session('2026-12-24'); assert.deepEqual([utc(s.from), utc(s.to), s.early], ['2026-12-24T14:30', '2026-12-24T18:00', 'Christmas Eve']); const j = session('2027-07-06'); assert.deepEqual([utc(j.from), utc(j.to), j.early], ['2027-07-06T13:30', '2027-07-06T20:00', null]);
  assert.deepEqual(session('2026-12-25'), { date: '2026-12-25', why: 'Christmas' }); assert.equal(session('2026-12-26').why, 'the weekend');
  // Against the calendar that the exchange has published for 2027 to 2029: https://ir.theice.com/press/news-details/2026/NYSE-Group-Announces-2027-2028-and-2029-Holiday-and-Early-Closings-Calendar/default.aspx
  const l = closures('2027-01-01', '2029-12-31'), of = early => l.filter(x => x.early === early).map(x => x.date.slice(2)).join(' ');
  assert.equal(of(false), '27-01-01 27-01-18 27-02-15 27-03-26 27-05-31 27-06-18 27-07-05 27-09-06 27-11-25 27-12-24 28-01-17 28-02-21 28-04-14 28-05-29 28-06-19 28-07-04 28-09-04 28-11-23 28-12-25 29-01-01 29-01-15 29-02-19 29-03-30 29-05-28 29-06-19 29-07-04 29-09-03 29-11-22 29-12-25'); assert.equal(of(true), '27-11-26 28-07-03 28-11-24 29-07-03 29-11-23 29-12-24');
});
test('stock market: what it does now', () => {
  const at = t => state(Date.parse(t)); let s = at('2026-12-24T14:00Z'); assert.equal(s.open, false); assert.match(s.text, /^It opens today at 9:30\sAM in New York.*, in 30 minutes\.$/); s = at('2026-12-24T17:00Z'); assert.equal(s.big, 'Open now'); assert.match(s.text, /^It closes at 1:00\sPM in New York.*, in 1 h 0 min\.$/); assert.match(s.why, /Christmas Eve/);
  s = at('2026-12-24T18:00Z'); assert.equal(s.open, false); assert.match(s.text, /^It opens Monday, December 28, at 9:30\sAM in New York/); s = at('2026-12-25T15:00Z'); assert.equal(s.why, 'Closed today for Christmas.'); assert.equal(coming(Date.parse('2026-12-31T22:00Z')).date, '2027-01-04');
});

test('name days: who has one on a day, tomorrow or in a week', () => {
  const who = (q, lang = 'el') => { const r = dates(q, T); assert.equal(r?.kind, 'nameday', q); assert.equal(r.lang, lang, q); return r.list.map(f => f.names[lang] || f.title[lang]).join(' + '); };
  for (const [q, want] of [['ποιος γιορτάζει σήμερα;', 'Ευγενία'], ['εορτολόγιο', 'Ευγενία'], ['ποιοι γιορτάζουν αύριο', 'Χρήστος, Χρύσα'], ['ποιος έχει γιορτή στις 6 Δεκεμβρίου', 'Νίκος, Νικολέτα'], ['ποιος γιορτάζει στις 18 Νοεμβρίου', 'Πλάτωνας'], ['τι γιορτάζουμε στις 28 Οκτωβρίου', 'Ημέρα του Όχι και Αγία Σκέπη']]) assert.equal(who(q), want, q);
  assert.equal(who('whose name day is it today', 'en'), 'Evgenia'); assert.equal(who('greek name days tomorrow', 'en'), 'Christos, Chrysa'); assert.match(who('ποιος γιορτάζει αυτή την εβδομάδα'), /^Ευγενία \+ Χρήστος, Χρύσα \+ .*Στέφανος, Στεφανία$/);
  const none = dates('ποιος γιορτάζει στις 3 Ιανουαρίου', T); assert.deepEqual([none.list.length, none.next.date], [0, '2027-01-06']); for (const q of ['γιορτή', 'greek name days', 'γιορτές στη Βοστώνη', 'γιορτή κρασιού', 'name day traditions']) assert.notEqual(dates(q, T)?.kind, 'nameday', q);
});
test('name days: a month, a weekend, the next week and the next feast', () => {
  const span = (q, lang = 'el') => { const r = dates(q, T); assert.equal(r?.kind, 'nameday', q); assert.equal(r.lang, lang, q); for (const f of r.list) assert.ok(f.date >= r.from && f.date <= r.to, q); return `${r.from} ${r.to}`; };
  for (const q of ['εορτολόγιο Ιανουαρίου', 'ποιος γιορτάζει τον Ιανουάριο', 'ποιος γιορτάζει τον Γενάρη', 'ποιος γιορτάζει τον άλλο μήνα']) assert.equal(span(q), '2027-01-01 2027-01-31', q); assert.equal(span('name days in January', 'en'), '2027-01-01 2027-01-31'); assert.equal(span('name days in february 2028', 'en'), '2028-02-01 2028-02-29');
  assert.equal(span('εορτολόγιο Δεκεμβρίου'), '2026-12-01 2026-12-31', 'the running month is this one, from its first day'); assert.equal(span('ποιος γιορτάζει αυτόν τον μήνα'), '2026-12-01 2026-12-31');
  assert.equal(span('name days next week', 'en'), '2026-12-28 2027-01-03'); assert.equal(span('ποιος γιορτάζει το Σαββατοκύριακο'), '2026-12-26 2026-12-27'); assert.equal(span('ποιος γιορτάζει τις επόμενες 10 μέρες'), '2026-12-24 2027-01-02');
  assert.equal(dates('επόμενη γιορτή', T).list[0].names.el, 'Χρήστος, Χρύσα'); assert.equal(dates('next greek name day', T).from, '2026-12-25'); for (const q of ['name days in the next 90 days', 'εορτολόγιο 1999 2000', 'γιορτές στο χωριό', 'next name']) assert.notEqual(dates(q, T)?.kind, 'nameday', q);
});
test('several days in words, from any day of the week', () => {
  assert.deepEqual(period('this weekend', '2026-12-27'), { from: '2026-12-27', to: '2026-12-27' }); assert.deepEqual(period('next weekend', '2026-12-27'), { from: '2027-01-02', to: '2027-01-03' }); assert.deepEqual(period('next weekend', '2026-12-24'), { from: '2027-01-02', to: '2027-01-03' });
  assert.deepEqual(period('το ερχόμενο σαββατοκύριακο'.normalize('NFD').replace(/\p{M}/gu, ''), T), { from: '2026-12-26', to: '2026-12-27' }); assert.deepEqual(period('next week', '2026-12-28'), { from: '2027-01-04', to: '2027-01-10' }); assert.deepEqual(period('next month', '2026-12-31'), { from: '2027-01-01', to: '2027-01-31' }); assert.deepEqual(period('in the next 2 weeks', T), { from: T, to: '2027-01-06' }); for (const s of ['', 'boston', 'market', 'marching', 'the next 0 days']) assert.equal(period(s, T), null, s);
});
test('name days: the list of fixed dates is in order, has both alphabets, and repeats no name that Greek Events has on that day', () => {
  assert.deepEqual(MORE.map(m => m.on), [...new Set(MORE.map(m => m.on))].sort()); for (const m of MORE) { assert.match(m.on, /^(0[1-9]|1[0-2])-([0-2]\d|3[01])$/); assert.match(m.names.el, /^[\p{Script=Greek}, ]+$/u); assert.match(m.names.en, /^[A-Za-z, ]+$/); assert.equal(m.names.el.split(', ').length, m.names.en.split(', ').length, m.names.el); }
  const seen = new Map(); for (const f of namesOn('2027-01-01', '2027-12-31')) for (const n of f.names.el.split(', ')) { const k = f.date + n; assert.ok(!seen.has(k), k); seen.set(k, 1); }
  const when = q => dates(q, T).days.map(d => d.date).join(); assert.equal(when('πότε γιορτάζει η Ευγενία'), T); assert.equal(when('πότε γιορτάζει ο Ευστράτιος'), '2027-12-13'); assert.equal(when("when is eugenia's name day"), T); assert.equal(when('πότε γιορτάζει η Μαρία'), '2027-08-15,2027-11-21');
});

test('a thing that no page has: the question says which word it is, and a Greek verb alone is no reason', () => {
  const known = new Set(['cut', 'work', 'made', 'μελισσεσ', 'κοκκινα']), odd = w => !known.has(w);
  assert.deepEqual(unread('why do we cut vasilopita', odd), ['vasilopita']); assert.deepEqual(unread('how is halloumi made', odd), ['halloumi']); assert.deepEqual(unread('γιατί πεθαίνουν οι μέλισσες', odd), []); assert.deepEqual(unread('γιατί βάφουμε κόκκινα αυγά', odd), ['αυγα']); assert.deepEqual(unread('γιατί κόβουμε βασιλόπιτα', odd), ['βασιλοπιτα']); assert.deepEqual(unread('γιατί ροχαλίζουμε', odd), ['ροχαλιζουμε']);
  for (const w of ['wifi', 'matcha', 'patreon', 'paella']) assert.ok(EVERYDAY.has(stem(w)), w);
});
