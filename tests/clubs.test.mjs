// Which countries are in a union or on a continent: the lists against the numbers that their own pages give, and the questions that lead to them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLUBS, LEFT, answerClub, byYear, clubNamed, clubs, codeOf, nameOf } from '../tsearch/clubs.js';
import { instant } from '../tsearch/instant.js';
import { asker, TOOLS } from '../tsearch/ask.js';

const all = k => CLUBS[k].all, say = q => { const v = clubs(q); return v && answerClub(v); }, is = (q, answer, more) => { const a = say(q); assert.ok(a, `no answer: ${q}`); assert.equal(a.answer, answer, q); if (more) assert.match(a.lines.join(' '), more, q); };
test('every list has as many countries as its own page says, and none twice', () => {
  const count = { eu: 27, euro: 21, schengen: 29, nato: 32, g7: 7, g20: 19, opec: 11, asean: 11, efta: 4, commonwealth: 56, nordic: 5, baltic: 3, benelux: 3, africa: 54, asia: 47, europe: 43, north: 23, south: 12, central: 7, oceania: 14, americas: 35, world: 193, un: 193 };
  assert.deepEqual(Object.keys(CLUBS).sort(), Object.keys(count).sort()); for (const [k, n] of Object.entries(count)) { assert.equal(all(k).length, n, k); assert.equal(new Set(all(k)).size, n, k); assert.ok(all(k).every(c => all('world').includes(c)), k + ' has a country that is no member of the United Nations'); }
});
test('the lists fit each other', () => {
  const inside = (a, b) => a.filter(c => !b.includes(c)); assert.deepEqual(inside(all('euro'), all('eu')), []); assert.deepEqual(inside(all('schengen'), all('eu')).sort(), [...all('efta')].sort()); assert.deepEqual(inside(all('eu'), all('schengen')).sort(), ['CY', 'IE']); assert.deepEqual(inside(all('central'), all('north')), []); assert.deepEqual(inside(all('baltic'), all('euro')), []);
  assert.deepEqual(inside(all('g7'), all('g20')), []); for (const [k, day] of Object.entries(LEFT)) { const [club, c] = k.split('|'); assert.ok(!all(club).includes(c), k); assert.ok(day < '2026-12-24'); }
  for (const k of ['eu', 'euro', 'schengen', 'nato']) for (const c of all(k)) assert.ok(CLUBS[k].since[c] >= 1949 && CLUBS[k].since[c] <= 2026, `${k} ${c}`); for (const c of all('euro')) assert.ok(CLUBS.euro.since[c] >= CLUBS.eu.since[c], c);
});
test('every country is found by its own name in both languages', () => {
  for (const c of all('world')) for (const el of [false, true]) { assert.notEqual(nameOf(c, el), c); assert.equal(codeOf(nameOf(c, el)), c, nameOf(c, el)); }
  for (const [name, c] of [['the UK', 'GB'], ['England', 'GB'], ['USA', 'US'], ['U.S.', 'US'], ['Holland', 'NL'], ['Türkiye', 'TR'], ['the Czech Republic', 'CZ'], ['St. Lucia', 'LC'], ['Bosnia', 'BA'], ['της Νορβηγίας', 'NO'], ['Αγγλία', 'GB'], ['η Ολλανδία', 'NL'], ['Κόσοβο', 'XK'], ['των ΗΠΑ', 'US'], ['Paris', ''], ['', ''], ['Παρίσι', '']]) assert.equal(codeOf(name), c, name);
});
test('how many', () => {
  is('how many countries are in Europe', '44', /43 members of the United Nations and Vatican City/); is('How many countries are there in the world?', '193, or 195 with two observers'); is('how many countries are there', '193, or 195 with two observers'); is('how many EU countries are there', '27'); is('how many members does NATO have', '32'); is('how many countries use the euro', '21', /Kosovo and Montenegro without one/); is('how many countries in Africa', '54', /55/); is('how many european countries are there', '44'); is('how many countries are in the G20', '19', /African Union/); is('number of countries in the commonwealth', '56');
  is('πόσες χώρες έχει η Ευρώπη', '44'); is('πόσα κράτη μέλη έχει η ΕΕ;', '27'); is('πόσα μέλη έχει το ΝΑΤΟ', '32'); is('πόσες χώρες υπάρχουν στον κόσμο', '193, ή 195 με δύο παρατηρητές'); is('πόσες χώρες έχουν το ευρώ', '21'); is('πόσες ασιατικές χώρες υπάρχουν', '48');
});
test('which', () => {
  const eu = say('EU countries'); assert.equal(eu.names.length, 27); assert.deepEqual(byYear(eu.names)[0], [1958, ['Belgium', 'France', 'Germany', 'Italy', 'Luxembourg', 'Netherlands']]); assert.deepEqual(byYear(eu.names).at(-1), [2013, ['Croatia']]); assert.match(eu.source[1], /european-union\.europa\.eu/); assert.equal(eu.date, 'December 24, 2026');
  for (const q of ['nato members', 'list of nato countries', 'which countries are in nato', 'ποιες χώρες είναι στο ΝΑΤΟ', 'χώρες του ΝΑΤΟ']) assert.equal(say(q).names.length, 32, q); assert.deepEqual(byYear(say('G7 countries').names), [['', ['Canada', 'France', 'Germany', 'Italy', 'Japan', 'United Kingdom', 'United States']]]); assert.equal(say('βαλτικές χώρες').ask, 'Χώρες της Βαλτικής');
  assert.deepEqual(byYear(say('χώρες της ευρωζώνης').names).at(-1), [2026, ['Βουλγαρία']]);
});
test('is it in', () => {
  is('is Norway in the EU', 'No', /single market/); is('is Turkey in NATO?', 'Yes', /1952/); is('is the UK still in the EU', 'No', /January 31, 2020/); is('is Ukraine an EU member', 'No', /candidate/); is('is Cyprus in Schengen', 'No', /July 1, 2027/); is('does Bulgaria use the euro', 'Yes', /2026/); is('is Montenegro in the eurozone', 'No', /uses the euro/); is('does Montenegro use the euro', 'Yes', /without being in the eurozone/); is('does Denmark use the euro', 'No', /opt-out/); is('is Palestine in the UN', 'No', /observer/); is('is Finland in Scandinavia', 'It depends on the meaning'); is('is the UAE in OPEC', 'No', /May 1, 2026/);
  is('is Turkey in Europe', 'Partly', /Thrace/); is('is Egypt in Africa', 'Yes'); is('is Georgia in Asia', 'It depends on where the line is drawn'); is('is Mexico in North America', 'Yes');
  is('είναι η Νορβηγία στην ΕΕ;', 'Όχι'); is('έχει η Βουλγαρία ευρώ', 'Ναι', /2026/); is('ανήκει η Κύπρος στη Σένγκεν', 'Όχι'); is('είναι η Τουρκία στην Ευρώπη', 'Εν μέρει'); is('η Ελβετία είναι στην ΕΕ', 'Όχι');
});
test('since when, and until when', () => {
  is('when did Greece join the EU', '1981', /European Economic Community until 1993/); is('when did Sweden join NATO', '2024'); is('when did Greece adopt the euro', '2001'); is('when did Norway join the EU', 'It is not in', /single market/); is('when did the UK leave the EU', 'January 31, 2020'); is('did the UK leave the EU', 'Yes, it left'); is('has Greece left the EU', 'No, it is still in', /1981/); is('did Qatar leave OPEC', 'Yes, it left', /2019/);
  is('πότε μπήκε η Ελλάδα στο ΝΑΤΟ', '1952'); is('πότε έφυγε η Αγγλία από την ΕΕ', '31 Ιανουαρίου 2020');
});
test('which continent', () => {
  is('what continent is Egypt in', 'Africa and Asia', /Sinai/); is('which continent is Greece in', 'Europe'); is('what continent is Russia in', 'Europe and Asia'); is('what continent is Greenland in', 'North America'); is('what continent is Taiwan in', 'Asia'); is('σε ποια ήπειρο είναι η Αίγυπτος', 'Αφρική και Ασία'); for (const c of all('world')) assert.ok(answerClub({ ask: 'where', code: c }).answer, c);
});
test('other searches stay what they were', () => {
  for (const q of ['countries in Africa', 'european countries', 'euro to dollar', 'euro 2024', 'is Paris in Europe', 'is Australia a continent', 'how many countries are in the UK', 'world cup countries', 'in how many countries is Greek spoken', 'when did India join the commonwealth', 'did France leave Africa', 'is Greece in the world', 'NATO', 'european union', 'history of the EU', 'what continent is London in', 'ευρώ', 'Ευρώπη', 'χώρες', 'ποια χώρα έχει κωδικό +30', '', 'how many countries has Messi visited']) assert.equal(clubs(q), null, q);
  assert.equal(instant('is Norway in the EU', '2026-12-24').kind, 'club'); assert.equal(instant('100 euro to dollars', '2026-12-24').kind, 'money');
});
test('the assistant tool: a list, one country, and an error for a group or a country that is none', async () => {
  const ask = asker(async () => { throw new Error('asked for data'); }, () => Date.parse('2026-12-24T10:00Z')), run = args => ask.run('countries_in', args); assert.ok(TOOLS.some(t => t.name === 'countries_in'));
  const l = await run({ group: 'the European Union' }); assert.match(l, /^Countries in the European Union: 27\./); assert.match(l, /- 1981: Greece/); assert.match(l, /as of December 24, 2026/); assert.match(await run({ group: 'NATO', country: 'Sweden' }), /: Yes\.\nSince 2024\./); assert.match(await run({ group: 'Ευρώπη' }), /: 44\./); assert.match(await run({ group: 'UN' }), /: 193\.[^]*Zimbabwe/); assert.match(await run({ group: 'Nordic countries' }), /^Nordic countries: 5/);
  await assert.rejects(run({ group: 'BRICS' }), /no list/); await assert.rejects(run({ group: 'NATO', country: 'Atlantis' }), /not a country/); for (const k of Object.values(CLUBS)) assert.ok(clubNamed(k.title?.[0] || k.en), k.en);
});
