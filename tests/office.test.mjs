import test from 'node:test';
import assert from 'node:assert/strict';
import { answerOffice, gaps, known, names, numbered, office, others, rows, sparql, terms, titleOf, years } from '../tsearch/office.js';
import { instant } from '../tsearch/instant.js';
import { sentences } from '../tsearch/engine.js';

// Made-up people in a made-up order. The offices have the names of real ones, because the questions do.
const TODAY = '2026-12-24', NOW = Date.parse(TODAY + 'T12:00Z');
const row = (id, name, a, b, n, more = {}) => ({ o: { value: 'http://www.wikidata.org/entity/' + (more.o || 'Q1') }, p: { value: 'http://www.wikidata.org/entity/Q' + id }, pLabel: { value: name }, a: { value: a + 'T00:00:00Z' }, ap: { value: String(more.ap || 11) }, ...(b ? { b: { value: b + 'T00:00:00Z' }, bp: { value: '11' } } : {}), ...(n ? { n: { value: n } } : {}), ...(more.born ? { born: { value: more.born + 'T00:00:00Z' } } : {}), ...(more.other ? { other: { value: more.other } } : {}) });
const list = l => terms(rows({ results: { bindings: l } }));
const PEOPLE = [
  row(1, 'Ada Birch', '1900-01-10', '1908-01-10', '1', { born: '1850-05-01' }), row(2, 'Ben Cole', '1908-01-10', '1912-03-01', '2', { born: '1870-05-01' }), row(3, 'Cora Dunn', '1912-03-01', '1920-01-10', '3', { born: '1840-05-01' }), row(2, 'Ben Cole', '1920-01-10', '1924-01-10', '4', { born: '1870-05-01' }), row(4, 'Dan Ellis', '1924-01-10', '1932-01-10', '5', { born: '1880-05-01' }),
  row(5, 'Eva Frost', '1990-01-10', '2018-01-10', '6 și 8', { born: '1945-05-01' }), row(6, 'Finn Gale', '2018-01-10', '2022-01-10', '7', { born: '1960-05-01' }), row(5, 'Eva Frost', '2022-01-10', '', '6 și 8', { born: '1945-05-01' }),
], ask = (q, l = PEOPLE) => answerOffice(office(q, TODAY), list(l), NOW);

test('which office, whose, and what about it', () => {
  const is = (q, want) => { const o = office(q, TODAY); assert.deepEqual(o && [o.ask, `${o.role}|${o.at}`, o.n || o.year || o.who || o.most || o.place || ''], want, q); };
  for (const [q, ...want] of [
    ['16th president of the united states', 'nth', 'president|US', 16], ['who was the first president', 'nth', 'president|US', 1], ['last king of greece', 'nth', 'monarch|GR', -1], ['3rd pope', 'nth', 'pope|', 3], ['list of us presidents', 'list', 'president|US', ''], ['Kings and queens of England', 'list', 'monarch|england', ''], ['roman emperors', 'list', 'emperor|rome', ''], ['nyc mayors', 'list', 'mayor|', 'New York City'], ['governors of texas', 'list', 'governor|', 'Texas'],
    ['who was president of france in 1995', 'year', 'president|FR', 1995], ['prime minister of the uk 1940', 'year', 'pm|GB', 1940], ['who was the us president before obama', 'near', 'president|US', 'obama'], ['who succeeded Thatcher as prime minister', 'near', 'pm|GB', 'Thatcher'], ['president after Lincoln died', 'near', 'president|US', 'Lincoln'], ['how many presidents has the us had', 'count', 'president|US', ''], ['how many popes have there been', 'count', 'pope|', ''],
    ['longest serving us president', 'most', 'president|US', 'long'], ['youngest president of the united states', 'most', 'president|US', 'young'], ['when was Merkel chancellor', 'when', 'chancellor|DE', 'Merkel'], ['how long was Blair prime minister', 'when', 'pm|GB', 'Blair'], ['secretary of state of the united states in 1973', 'year', 'state|US', 1973], ['prime ministers of canada', 'list', 'pm|CA', ''],
    ['πρωθυπουργοί της Ελλάδας', 'list', 'pm|GR', ''], ['λίστα πρωθυπουργών', 'list', 'pm|GR', ''], ['λίστα προέδρων των ΗΠΑ', 'list', 'president|US', ''], ['ποιος ήταν πρωθυπουργός το 1981', 'year', 'pm|GR', 1981], ['16ος πρόεδρος των ΗΠΑ', 'nth', 'president|US', 16], ['πρώτος πρωθυπουργός της Ελλάδας', 'nth', 'pm|GR', 1], ['πρωθυπουργός πριν από τον Μητσοτάκη', 'near', 'pm|GR', 'Μητσοτάκη'], ['πρόεδρος των ΗΠΑ μετά τον Λίνκολν', 'near', 'president|US', 'Λίνκολν'],
    ['πόσους πρωθυπουργούς είχε η Ελλάδα', 'count', 'pm|GR', ''], ['πόσοι πάπες υπήρξαν', 'count', 'pope|', ''], ['μακροβιότερος πρωθυπουργός', 'most', 'pm|GR', 'long'], ['πότε ήταν πρωθυπουργός ο Σημίτης', 'when', 'pm|GR', 'Σημίτης'], ['δήμαρχοι Θεσσαλονίκης', 'list', 'mayor|', 'Θεσσαλονίκης'], ['οικουμενικοί πατριάρχες', 'list', 'patriarch|constantinople', ''], ['βυζαντινοί αυτοκράτορες', 'list', 'emperor|byzantium', ''],
  ]) is(q, want);
  // Who holds it now is one fact and has a card already. Bands, films, novels and days are no offices.
  for (const q of ['president of the united states', 'who is the president of france', 'ποιος είναι ο πρωθυπουργός', 'πρωθυπουργός', 'kings of leon', 'king of pop', 'queens of the stone age', 'last emperor', 'mayor of casterbridge', 'presidents day 2027', 'how many presidents were assassinated', 'secretary-general of the united nations', 'roman governor', 'us president 2028', 'first lady', 'vice president under obama']) assert.equal(office(q, TODAY), null, q);
  assert.equal(instant('16th president of the united states', TODAY).kind, 'office'); assert.equal(titleOf(office('δήμαρχοι Θεσσαλονίκης', TODAY), true), 'Δήμαρχοι Θεσσαλονίκης'); assert.equal(titleOf(office('us presidents', TODAY)), 'President, United States');
});
test('what Wikidata is asked: the known numbers, the head of the country, or a search by name', () => {
  const us = office('us presidents', TODAY); assert.deepEqual(known(us), ['Q11696']); assert.match(sparql(us, known(us)), /VALUES \?o \{ wd:Q11696 \}/); assert.throws(() => sparql(us, ['Q1 } DROP']), /Not an item/);
  assert.match(sparql(office('prime ministers of canada', TODAY), []), /wdt:P297 "CA" ; wdt:P1313 \?o/); assert.throws(() => sparql(office('nyc mayors', TODAY), []), /No office/); assert.deepEqual(names(office('nyc mayors', TODAY)), [['mayor of New York City', 'en']]); assert.deepEqual(names(office('δήμαρχοι Θεσσαλονίκης', TODAY))[0], ['Δήμαρχος Θεσσαλονίκης', 'el']);
  // “The president before Macron” names no country, so the presidents of others are looked at too. With a country it is that one.
  assert.ok(others(office('who was president before Macron', TODAY)).some(q => q.at === 'FR')); assert.deepEqual(others(office('us president before Macron', TODAY)), []); assert.deepEqual(others(office('president 1995', TODAY)), []);
});
test('one time in office: cabinets that follow each other are one, a caretaker in between makes two', () => {
  const l = list([row(1, 'Ada Birch', '2001-01-01', '2004-01-01'), row(1, 'Ada Birch', '2004-01-02', '2008-05-25'), row(2, 'Ben Cole', '2008-05-25', '2008-06-26'), row(1, 'Ada Birch', '2008-06-26', '2010-01-01'), row(1, 'Ada Birch', '2010-01-20', '2012-01-01')]);
  assert.deepEqual(l.map(x => [x.name, new Date(x.from).getUTCFullYear(), new Date(x.to).getUTCFullYear()]), [['Ada Birch', 2001, 2008], ['Ben Cole', 2008, 2008], ['Ada Birch', 2008, 2012]]);
  // Four people in turn, and the first is said to have stayed until 2000: that day is wrong and is not told.
  const wrong = list([row(1, 'Ada Birch', '1944-01-01', '2000-01-01'), row(2, 'Ben Cole', '1945-01-01', '1950-01-01'), row(3, 'Cora Dunn', '1950-01-01', '1955-01-01'), row(4, 'Dan Ellis', '1955-01-01', '1960-01-01')]); assert.ok(Number.isNaN(wrong[0].to)); assert.equal(years(wrong, 0, false, NOW), 'from 1944, the end is not known'); assert.equal(years(wrong, 1, false, NOW), '1945–1950');
  assert.equal(rows({ results: { bindings: [row(1, 'Q1', '1900-01-01')] } }).length, 0); assert.equal(rows({}).length, 0);
});
test('the number: a joke in the source does not count, and the rest is counted where that fits', () => {
  assert.deepEqual(numbered(list(PEOPLE)), [1, 2, 3, 4, 5, 6, 7, 8]); assert.equal(ask('8th president of the united states').answer, 'Eva Frost'); assert.match(ask('8th president of the united states').lines[0], /^Since January 10, 2022/); assert.equal(ask('2nd president of the united states').answer, 'Ben Cole'); assert.match(ask('2nd president of the united states').lines.join(' '), /Before: Ada Birch, 1900–1908\. After: Cora Dunn/);
  const none = ask('12th president of the united states'); assert.equal(none.answer, ''); assert.match(none.lines[0], /nobody the number 12/); const bare = PEOPLE.map(({ n, ...x }) => x); assert.equal(ask('5th president of the united states', bare).answer, ''); assert.equal(ask('first president of the united states', bare).answer, 'Ada Birch'); assert.match(ask('first president of the united states', bare).note, /earliest that Wikidata has/);
});
test('a year: one, two in a year of change, and nobody', () => {
  assert.equal(ask('us president 1910').answer, 'Ben Cole'); assert.equal(ask('us president 1912').answer, 'Ben Cole, Cora Dunn'); assert.equal(ask('us president 1912').lines[0], 'Ben Cole: from January 10, 1908 to March 1, 1912.'); assert.equal(ask('πρόεδρος των ΗΠΑ το 1912').lines[0], 'Ben Cole: 10 Ιανουαρίου 1908 έως 1 Μαρτίου 1912.'); assert.equal(ask('us president 2026').answer, 'Eva Frost');
  const empty = ask('us president 1950'); assert.equal(empty.answer, 'Nobody in Wikidata'); assert.deepEqual(empty.lines, ['The last before: Dan Ellis, 1924–1932.', 'The next after: Eva Frost, 1990–2018.']); assert.deepEqual(gaps(list(PEOPLE)).map(g => g.map(t => new Date(t).getUTCFullYear())), [[1932, 1990]]); assert.match(ask('list of us presidents').note, /nobody for 1932 to 1990/);
});
test('before and after somebody, who can have been there twice', () => {
  assert.equal(ask('us president before Frost').answer, 'Finn Gale'); assert.match(ask('us president before Frost').lines.join(' '), /Before Eva Frost, 1990–2018: Dan Ellis/); assert.equal(ask('us president after Ellis').answer, 'Eva Frost'); assert.equal(ask('us president before Birch').answer, 'Nobody'); assert.equal(ask('us president before Nobody Known'), null);
  // A caretaker of a month does not cut the time of somebody in two here: who came before means before the first of them.
  const l = [row(1, 'Άλκης Βάτος', '2010-01-01', '2019-07-08'), row(2, 'Βάνα Γάτου', '2019-07-08', '2023-05-25'), row(3, 'Γιάννης Δάφνης', '2023-05-25', '2023-06-26'), row(2, 'Βάνα Γάτου', '2023-06-26', '')]; const a = ask('πρωθυπουργός πριν από την Γάτου', l); assert.equal(a.answer, 'Άλκης Βάτος'); assert.match(a.ask, /από το 2019/); assert.equal(ask('πρωθυπουργός μετά τον Βάτο', l).answer, 'Βάνα Γάτου');
});
test('how many, the longest and the youngest', () => {
  const n = ask('how many us presidents have there been'); assert.equal(n.answer, '6 people'); assert.match(n.lines[0], /8 times/); const long = ask('longest serving us president'); assert.equal(long.answer, 'Eva Frost'); assert.match(long.small, /^32 years/); assert.match(long.note, /added up/); assert.equal(ask('youngest us president').answer, 'Ben Cole'); assert.equal(ask('youngest us president').small, '37 years old'); assert.equal(ask('oldest us president').answer, 'Eva Frost');
  assert.equal(ask('when was Cole us president').answer, '1908–1912, 1920–1924'); assert.match(ask('when was Cole us president').lines[0], /^In all: 8 years/);
});
test('somebody who was elected and has not begun, heirs of an empire that is gone, and years before Christ', () => {
  const soon = ask('governors of texas', [...PEOPLE.slice(0, 7), row(5, 'Eva Frost', '2022-01-10', '2027-01-19'), row(9, 'Gus Hale', '2027-01-19', '')]); assert.deepEqual(soon.lines, ['Next: Gus Hale, from January 19, 2027.']); assert.equal(soon.list.length, 8); assert.equal(ask('last sultan', [row(1, 'Ada Birch', '1900-01-01', '1909-01-01'), row(2, 'Ben Cole', '1909-01-01', '1922-11-01'), row(3, 'Cora Dunn', '1977-01-01', '1983-01-01')]).answer, 'Ben Cole');
  const old = ask('first roman emperor', [row(1, 'Ada Birch', '-0026-01-16', '0014-08-19', '', { ap: 9 }), row(2, 'Ben Cole', '0014-08-19', '0037-03-16')]); assert.match(old.lines[0], /From 27 BC to 14 AD/); assert.match(old.lines[1], /14–37 AD/);
});
test('a note that points to another page is no sentence about the subject', () => {
  assert.deepEqual(sentences('Για άλλες χρήσεις, δείτε: Λεύκα (αποσαφήνιση). Η λεύκα είναι δέντρο που μεγαλώνει γρήγορα.'), ['Η λεύκα είναι δέντρο που μεγαλώνει γρήγορα.']); assert.equal(sentences('Για άλλες χρήσεις, δείτε: Λεύκα (αποσαφήνιση).').length, 1); assert.equal(sentences('Για πολλούς η λεύκα είναι το δέντρο των ποταμών. Μεγαλώνει γρήγορα.').length, 2);
});
