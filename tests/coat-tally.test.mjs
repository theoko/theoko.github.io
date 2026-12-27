// GetMyCoat: questions about the numbers. The nights here are made up, and what the answers have to say is counted by hand.
import test from 'node:test'; import assert from 'node:assert/strict'; import * as C from '../getmycoat/store.js'; import { heard } from '../getmycoat/ask.js'; import { T } from '../getmycoat/i18n.js'; import { period, tally } from '../getmycoat/tally.js';

const at = (m, d, h, min = 0) => +new Date(2026, m - 1, d + (h < 12 ? 1 : 0), h, min), now = at(12, 26, 1, 30);
/** Nights: [month, day, coats, of which left behind, by card]. The coats come from 22:00 on, one every five minutes, and leave from 1:00 on. */
const PAST = [[11, 28, 6, 0, 0], [12, 4, 4, 1, 0], [12, 5, 8, 0, 3], [12, 11, 5, 0, 0], [12, 12, 10, 2, 0], [12, 18, 3, 0, 0], [12, 19, 9, 0, 4], [12, 25, 7, 0, 0]];
let st = { ...C.fresh(), settings: { ...C.fresh().settings, hangers: 40, price: 3, keepPhones: true }, night: { started: at(11, 28, 20) } };
const ok = r => { assert.ok(r.ok, r.error); st = r.state; return r.item; };
for (const [m, d, n, left, card] of PAST) { const ids = Array.from({ length: n }, (_, k) => ok(C.checkIn(st, { hanger: C.nextHanger(st), note: 'Grey parka', paid: true, how: k < card ? 'card' : '' }, at(m, d, 22, k * 5 % 60))).id); ids.slice(left).forEach((id, k) => ok(C.giveBack(st, id, at(m, d, 1, k)))); st = C.closeNight(st, at(m, d, 4)); }
// Tonight, 26 December: five coats, two of them left, one is not paid and one is missing.
for (const [h, min, note, paid, how] of [[21, 30, 'Black, wool', true, ''], [22, 0, 'Red scarf', true, 'card'], [23, 10, 'Black, leather', false, ''], [0, 5, 'Blue parka', true, ''], [0, 50, 'Red coat', true, '']]) ok(C.checkIn(st, { hanger: C.nextHanger(st), note, paid, how }, at(12, 26, h, min)));
const mine = n => st.items.find(i => i.note === n); ok(C.giveBack(st, mine('Black, wool').id, at(12, 26, 0, 30))); ok(C.giveBack(st, mine('Blue parka').id, at(12, 26, 1))); ok(C.lose(st, mine('Red coat').id, at(12, 26, 1, 20)));
const ask = (q, loose) => { const l = /[Α-ω]/.test(q) ? 'el' : 'en'; return tally(q, st, { now, lang: l, cash: v => `€${v}`, heard: r => heard(r, k => T[l][k], l, now), loose }); }, all = (l, re, loose) => { for (const q of l) assert.match(ask(q, loose)?.say ?? 'nothing', re, q); };

test('a period: single nights, all of a weekday, weeks, months and feasts', () => {
  const days = Array.from({ length: 60 }, (_, k) => { const x = new Date(2026, 10, 1 + k, 12); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; }), on = (s, ...more) => { const p = period(s, now, ...more); return p && days.filter(p.on).map(d => d.slice(5)); };
  for (const [s, l] of [['tonight', ['12-26']], ['yesterday', ['12-25']], ['χθεσ', ['12-25']], ['last saturday', ['12-19']], ['on saturday', ['12-19']], ['το σαββατο', ['12-19']], ['friday', ['12-25']], ['5 december', ['12-05']], ['5/12', ['12-05']], ['christmas eve', ['12-24']], ['παραμονη χριστουγεννων', ['12-24']], ['saturdays in december', ['12-05', '12-12', '12-19', '12-26']], ['τα σαββατα του δεκεμβριου', ['12-05', '12-12', '12-19', '12-26']], ['last weekend', ['12-18', '12-19', '12-20']], ['last week', ['12-14', '12-15', '12-16', '12-17', '12-18', '12-19', '12-20']], ['since 20 december', days.slice(49).map(d => d.slice(5))]]) assert.deepEqual(on(s), l, s);
  assert.deepEqual(on('12/5', true), ['12-05'], 'the month comes first in America'); assert.deepEqual(on('on saturday', false, true).length, 8, '"usually on Saturday" is every Saturday'); assert.equal(on('last month').length, 30); assert.equal(period('black coat', now), null); assert.equal(period('31/2', now), null);
  assert.equal(period('last 3 nights', now).last, 3); assert.equal(period('how many on friday', now).rest, 'how many');
});
test('how many: tonight, a night, a month and on average', () => {
  all(['how many tonight', 'how many coats tonight', 'πόσα παλτά απόψε', 'πόσα παλτά ήρθαν απόψε'], /5/); all(['how many are here now', 'how many are still inside', 'πόσα είναι ακόμα εδώ', 'πόσα παλτά έχουμε μέσα'], /\b6\b/); // three of tonight and three from earlier nights
  all(['how many came last saturday', 'how many on 19 december', 'how busy were we last saturday', 'πόσα παλτά ήρθαν το Σάββατο', 'πόσο κόσμο είχαμε το Σάββατο', 'είχε κόσμο το Σάββατο;'], /19.*\b9\b/); all(['how many coats in november', 'πόσα παλτά τον Νοέμβριο'], /2026.*\b6\b/);
  all(['how many nights in december', 'πόσες βραδιές τον Δεκέμβριο'], /2026.*\b7\b/); all(['average coats on saturdays', 'πόσα παλτά έχουμε συνήθως το Σάββατο'], /33.*4.*\b8\b/); all(['how many on 24 december'], /No coats/); assert.match(ask('how many coats did we have at midnight').say, /^6 coats were here at 00:00/, 'the three from earlier nights hung here too');
});
test('money: takings, cards, what is owed, and what should be in the drawer', () => {
  all(['how much did we take last saturday', 'what did we make last saturday', 'πόσα βγάλαμε το Σάββατο', 'τι ταμείο κάναμε το Σάββατο'], /€27\b/); all(['takings last month', 'εισπράξεις τον προηγούμενο μήνα'], /€18\b/); all(['how much by card last saturday', 'πόσα με κάρτα το Σάββατο'], /€12\b/);
  all(['how much did we take tonight', 'πόσα βγάλαμε απόψε'], /€12\b/); all(['how much money is in the drawer'], /€9 should be/); for (const q of ['how many have not paid', 'how much is owed', 'πόσα χρωστάνε', 'πόσα είναι απλήρωτα']) { const a = ask(q); assert.match(a.say, /1.*€3/, q); assert.deepEqual(C.search(st, a.find, now).map(i => i.note), ['Black, leather'], q); }
});
test('the best and the worst night, also of one weekday or one month', () => {
  all(['which night was the busiest', 'best night', 'ποια βραδιά είχε τον περισσότερο κόσμο', 'καλύτερη βραδιά'], /12 (Dec|Δεκ).*10/); all(['best saturday', 'busiest saturday in december', 'καλύτερο Σάββατο'], /12 (Dec|Δεκ).*10/); all(['worst friday', 'χειρότερη Παρασκευή'], /18 (Dec|Δεκ).*3/); all(['which friday had the most coats'], /25 Dec.*7/);
  all(['peak time', 'what time do most people come', 'τι ώρα έρχεται ο περισσότερος κόσμος'], /22:00/); all(['how many were left behind', 'πόσα ξεχάστηκαν'], /3.*52/);
});
test('how a night went, which weekday is the fullest, and two nights side by side', () => {
  all(['how was last saturday', 'how did we do last saturday', 'πώς πήγε το Σάββατο'], /19 (Dec|Δεκ).*\b9\b/); const a = ask('how was last saturday'); assert.match(a.sub, /€27 taken\. At most 12 at the same time/, 'nine, and the three that earlier nights had left'); assert.match(ask('how is it going').say, /^Tonight: 5 coats so far, 6 still here/); assert.match(ask('πώς πήγε ο Δεκέμβριος').sub, /3 από 46/);
  all(['which day of the week is the busiest', 'ποια μέρα της εβδομάδας έχει τον περισσότερο κόσμο'], /^(Saturday|Σάββατο),.*8\.3|^Σάββατο,.*8,3/); all(['quietest night of the week'], /^Friday/); all(['highest takings', 'τα περισσότερα λεφτά'], /12 (Dec|Δεκ).*€30/); all(['best night for tips'], /No tips/);
  // By 1:30 all nine of last Saturday had come, and by five past ten only two.
  assert.equal(ask('is tonight busier than last saturday').say, 'Fewer. Tonight: 5 coats so far. Sat 19 Dec: 9 coats by this hour.'); assert.equal(ask('έχουμε περισσότερο κόσμο από χθες;').say, 'Λιγότερα. Απόψε: 5 παλτά ως τώρα. Παρ 25 Δεκ: 7 παλτά ως αυτή την ώρα.');
  const early = at(12, 26, 22, 5), then = { ...st, items: st.items.filter(i => i.in <= early).map(i => (i.in >= st.night.started ? { ...i, status: 'active', out: null } : i)) }, b = tally('is tonight busier than last saturday', then, { now: early }); assert.equal(b.say, 'The same. Tonight: 2 coats so far. Sat 19 Dec: 2 coats by this hour.'); assert.equal(b.sub, 'The whole night: 9 coats.');
  assert.equal(ask('compare fridays and saturdays').say, 'Fridays: 4.8 coats a night. Saturdays: 8.3 coats a night.'); assert.equal(ask('did we take more than last saturday').say, 'Less. Tonight: €12 so far. Sat 19 Dec: €27.'); assert.match(ask('was last night busier than usual').say, /^More\. Fri 25 Dec: 7 coats\. Fridays: 4 coats a night/, 'the night itself does not count as usual'); assert.match(ask('is december better than november').say, /^More\. December 2026: 6\.6 coats a night/);
  assert.match(ask('τα περισσότερα παλτά από τον Νοέμβριο').say, /12 Δεκ/, 'since November, not more than in November'); for (const q of ['is maria taller than sam', 'more than black', 'compare maria and alex', 'coat bigger than a jacket']) assert.equal(ask(q), null, q);
});
test('coats of one kind are counted as the search finds them, and it can show them', () => {
  for (const [q, n, here] of [['how many black coats', 2, 1], ['πόσα μαύρα παλτά', 2, 1], ['how many red', 2, 2], ['how many came after 23:00', 3, 2]]) { const a = ask(q); assert.match(a.say, new RegExp(`\\b${n}\\b.*\\b${here}\\b`), q); assert.equal(C.search(st, a.find, now).filter(i => i.in >= st.night.started).length, n, q); }
  for (const q of ['how many coats are missing', 'πόσα λείπουν']) { const a = ask(q); assert.match(a.say, /1/); assert.deepEqual(C.search(st, a.find, now).map(i => i.note), ['Red coat'], q); }
});
test('free hangers, without those that are not in use', () => {
  all(['how many hangers are free', 'are we full', 'πόσες κρεμάστρες είναι ελεύθερες', 'είναι γεμάτα;', 'χωράει κι άλλα;'], /34.*40/); const less = { ...st, settings: { ...st.settings, skip: '31-40' } }; assert.match(tally('how many hangers are free', less, { now }).say, /24 of 30/);
});
test('a name, a number or a description stays a matter for the search', () => {
  for (const q of ['maria', 'where is maria', 'how many coats did maria leave', 'how much did maria pay', 'πόσα παλτά έφερε η Μαρία', '45', 'number 45', 'black coat', 'μαύρο, γύρω στις 11', 'red scarf', 'free', 'best', 'full', 'card', 'coat', 'unpaid', 'who has not paid', 'απλήρωτα', 'saturday', 'maria saturday', 'how many', '', '?', 'top hat']) assert.equal(ask(q), null, q);
  for (const q of ['saturdays in december', 'Σάββατα', 'december', 'last month']) assert.ok(ask(q, true), `${q}, on the page of all nights`); for (const q of ['maria', 'blue whale', '45']) assert.equal(ask(q, true), null, q);
});
test('every answer is whole in both languages', () => {
  for (const q of ['how many tonight', 'takings last month', 'best saturday', 'peak time', 'how long do coats stay', 'πόση ώρα μένουν τα παλτά', 'most coats at once', 'tips last month', 'πόσα βγάλαμε συνολικά', 'how many given back tonight', 'which hanger is free', 'busiest quarter of an hour', 'how many hangers are free', 'πόσα έφυγαν απόψε']) { const a = ask(q); assert.ok(a, q); assert.doesNotMatch(`${a.say} ${a.sub}`, /undefined|NaN|null|\{|Infinity/, q); assert.match(a.say, /[.]$/, q); }
  const empty = C.fresh(); for (const q of ['takings last month', 'best saturday', 'peak time', 'average stay', 'how many tonight', 'how much did we take', 'how many nights']) assert.doesNotMatch(tally(q, empty, { now })?.say ?? '', /undefined|NaN|Infinity/, q);
});
