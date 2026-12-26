import test from 'node:test';
import assert from 'node:assert/strict';
import { explained, unsure } from '../greek-events/terms.js';
import { classify, kindOf } from '../greek-events/extract.js';
import { front } from '../greek-events/view.js';
import { readSearch, toSearch } from '../greek-events/mine.js';

const names = (t, lang, most) => explained(t, lang, most).map(x => x[0]);

test('a title says what its words mean, in the order in which they stand there', () => {
  assert.deepEqual(names('GOYA hosts the Vasilopita Luncheon'), ['GOYA', 'Vasilopita']);
  assert.deepEqual(names('Orthros & Divine Liturgy'), ['Orthros', 'Divine Liturgy']);
  assert.deepEqual(names('Hope & Joy Retreat'), ['HOPE', 'JOY']); assert.deepEqual(names('HOPE/JOY Dive for the Cross'), ['HOPE', 'JOY', 'Dive for the Cross']);
  assert.match(explained('Vasilopita Cutting')[0][1], /coin/); assert.match(explained('AHEPA Bake Sale')[0][1], /Atlanta in 1922/);
  assert.equal(explained('Philoptochos GOYA AHEPA YAL OCF').length, 3, 'three are enough');
});

test('every word is found in the ways in which parishes write it', () => {
  for (const [name, l] of Object.entries({ Apokries: ['Apokriatiko Glendi', 'Apokreatiko Dinner', '13th Annual APOKRIES Dance', 'Αποκριάτικος χορός'], Tsiknopempti: ['Tsiknopempti', 'Tsicnopempti Dinner', 'Psychnopempti at the hall', 'Τσικνοπέμπτη'], Philoptochos: ['Philoptochos Tea', 'Philoptochcos Glendi', 'PHILOPTOCHOS MEETING'], 'Blessing of the waters': ['Agiasmos', 'Great Blessing of the water', 'The Blessing of Holy Waters', 'Outdoor Water Blessing'], Orthros: ['Orthos', 'Orhros', 'Matins', 'Ὄρθρος'.normalize('NFC').replace('Ὄ', 'Ό')], 'Clean Monday': ['Koulouma Dinner', 'Kathara Deftera'], Prosphoro: ['Prosforo Baking', 'Prosphora Workshop', 'Prosphoro'], 'Daughters of Penelope': ['DOP: Luncheon', 'D.O.P. Walk'], Epitaphios: ['Kouvouklion Decorating', 'Decorating Epitafio', 'Epitaphio'], 'Saturday of Lazarus': ['Saturday of Lazaros', 'Lazarus Saturday', 'Saturday of Lazurus'], Vasilopita: ['Vasiloptia Sunday', 'VASILOPITA', 'Κοπή της Βασιλόπιτας'] })) for (const t of l) assert.ok(names(t, 'en', 9).includes(name), `${name}: ${t}`);
});

test('everyday words are no names of groups', () => {
  for (const t of ['A night of hope', 'Hope for the Holidays', 'HOPE FOR TOMORROW Concert', 'Joy to the World', 'JOY TO THE WORLD', 'Goal setting for the new year', 'Summer Picnic', 'Easter Egg Hunt', 'Lambs and Shepherds', 'Placing the flowers', 'Diploma Ceremony', '']) assert.deepEqual(names(t), [], t);
});

test('in Greek only what comes from America is explained', () => {
  assert.deepEqual(names('GOYA Vasilopita Potluck', 'el'), ['GOYA', 'Potluck']); assert.deepEqual(names('Orthros & Divine Liturgy', 'el'), []); assert.deepEqual(names('Potluck Dinner', 'en'), []);
  const all = 'GOYA|HOPE|JOY|YAL|OCF|AHEPA|DOP|Maids of Athena|Sons of Pericles|Philoptochos|IOCC|OCMC|OCPM|PTO|GOAL|HDF|FDF|WYR|Oratorical|Godparent Sunday|Stewardship|Potluck|Lock-in|Bake Sale|Rummage|Souper Bowl|Raffle'.split('|');
  for (const t of all) { const [x] = explained(t, 'el'); assert.ok(x, t); assert.match(x[1], /[α-ω]/, t); assert.match(x[1], /[.]$/, t); }
});

test('what the organizer has left open is said', () => {
  for (const [want, l] of Object.entries({ all: ['Ski Trip??', '??Parish Retreat', 'Apokriatiko Glendi?', 'Celebration?', '(tentative) youth retreat', 'Retreat Weekend (TBD)', 'Women’s Tea — To Be Announced', 'Christmas Party (to be confirmed)'], time: ['Social Event (Time TBD)', 'Playoffs Times TBD'], place: ['Finals (Location TBD)'], '': ['Panel Discussion | Can banks learn from Cyprus?', 'What is Orthodoxy?', 'Who am I?', 'Vasilopita Sunday', 'Got Talent?', 'Dinner Dance', ''] })) for (const t of l) assert.equal(unsure(t), want, t);
  const e = (title, start) => ({ title, start, type: 'dance' }), feast = { id: 'xenia', date: '2027-01-24' };
  const f = front({ own: [e('Apokriatiko Glendi?', '2027-02-20'), e('Dinner Dance', '2027-02-27')], near: [], feast, today: '2027-01-10' });
  assert.equal(f.poster.event.title, 'Dinner Dance', 'the poster is for what is settled'); assert.ok(f.coming.some(x => x.event?.title === 'Apokriatiko Glendi?'), 'the other stays in the lines beside it');
  assert.equal(front({ own: [e('Apokriatiko Glendi?', '2027-02-20')], near: [], feast, today: '2027-01-10' }).poster.event.title, 'Apokriatiko Glendi?', 'alone it has the poster');
});

test('who serves, the baking and the practices are no events, and services in other words are services', () => {
  for (const t of ['Acolytes Serving', 'Myrrhbearers Serving', 'Vasilopita Baking - Kitchen', 'Vasilopita- Pass Tray', 'Folk Dance Extra Practices', 'HOPE', 'HOPE: St. Sample after DL', 'GOYO']) assert.equal(kindOf(t), 'regular', t);
  for (const t of ['Agios Athanasios', 'Agia Sophia', 'Saturday of Lazurus', 'Procession of the Icons', 'Extended Holy Communion for those who work', 'Matins and Divine Liturgy celebrated by His Eminence']) assert.equal(kindOf(t), 'service', t);
  for (const t of ['Vasilopita Cutting', 'Vasilopita Luncheon', 'Baking Workshop', 'Three Hierarchs Celebration', 'HOPE: Vasilopita', 'Feast Celebrated with a Dinner']) assert.equal(kindOf(t), 'event', t);
  // The name of a volunteer goes out of the title, and what is left is a service.
  const e = { start: '2027-01-03T09:00', end: null, allDay: false, place: '', url: '', about: '', source: 'S' }; assert.equal(classify([{ ...e, title: 'Before Theophany, contact Sam Sample', kind: 'event' }])[0].kind, 'service');
});

test('a search goes into an address and comes out of it as it was', () => {
  const known = { types: ['dance', 'music'], topics: ['pita'] };
  assert.equal(toSearch({ city: 'boston' }), 'city=boston'); assert.equal(toSearch({ city: 'boston', q: ' vasilopita ', when: 'week' }), 'city=boston&q=vasilopita&when=week');
  for (const x of [{ q: 'χορός το Σάββατο', when: '', kind: 'event', type: '' }, { q: '', when: '2027-01-09', kind: 'big', type: 'dance' }, { q: 'a&b=c', when: 'month', kind: '', type: '' }, { q: '', when: 'weekend', kind: 'event', type: 'pita' }, { q: '', when: '', kind: 'service', type: '' }]) assert.deepEqual(readSearch('?' + toSearch({ city: 'boston', ...x }), known), x);
  assert.deepEqual(readSearch('?when=2027-99-99&show=big:<b>&q=' + 'x'.repeat(200), known), { q: 'x'.repeat(80), when: '', kind: 'big', type: '' }); assert.deepEqual(readSearch('', known), { q: '', when: '', kind: 'event', type: '' }); assert.equal(readSearch('?show=nothing').kind, 'event');
});
