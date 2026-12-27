// Questions about a journey: what is asked, about which place, and what a page of the guide says. The pages here are made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { NEXT, TOPICS, above, answerFrom, plain, sections, shorten, titles, voyage } from '../tsearch/voyage.js'; import { travel } from '../tsearch/voyage-card.js'; import { instant } from '../tsearch/instant.js';

const day = '2026-12-24', short = q => { const v = voyage(q); return v && `${v.topic}: ${v.place}`; };
test('what is asked, and about which place', () => {
  for (const [q, want] of [['what to see in rome', 'see: rome'], ['Rome attractions', 'see: Rome'], ['τι να δω στη Ρώμη;', 'see: Ρώμη'], ['αξιοθέατα Ναύπλιο', 'see: Ναύπλιο'], ['the best things to do in new york city', 'do: new york city'], ['τι να κάνω στη Θεσσαλονίκη', 'do: Θεσσαλονίκη'], ['what to eat in japan', 'eat: japan'], ['food in portugal', 'eat: portugal'], ['τι να φάω στην Ιταλία', 'eat: Ιταλία'], ['nightlife in berlin', 'drink: berlin'], ['where to stay in london', 'sleep: london'], ['πού να μείνω στο Λονδίνο', 'sleep: Λονδίνο'], ['how to get around in tokyo', 'around: tokyo'], ['public transport in berlin', 'around: berlin'], ['πώς πάω στην Ύδρα', 'arrive: Ύδρα'], ['how to get from athens airport to city center', 'airport: athens'], ['πώς πάω από το αεροδρόμιο στο κέντρο της Αθήνας', 'airport: Αθήνας'], ['is mexico city safe', 'safe: mexico city'], ['is it safe to travel to mexico', 'safe: mexico'], ['είναι ασφαλής η Αίγυπτος', 'safe: Αίγυπτος'], ['how much to tip in japan', 'tip: japan'], ['πόσο φιλοδώρημα στην Ιταλία', 'tip: Ιταλία'], ['best time to visit iceland', 'when: iceland'], ['πότε να πάω στην Ισλανδία', 'when: Ισλανδία'], ['can you drink tap water in greece', 'water: greece'], ['νερό βρύσης Κωνσταντινούπολη', 'water: Κωνσταντινούπολη'], ['etiquette in japan', 'manners: japan'], ['souvenirs from greece', 'buy: greece'], ['day trips from athens', 'next: athens'], ['beaches in crete', 'beach: crete'], ['παραλίες Κρήτη', 'beach: Κρήτη'], ['do they speak english in brazil', 'talk: brazil'], ['μιλάνε αγγλικά στην Ιταλία', 'talk: Ιταλία']]) assert.equal(short(q), want, q);
  assert.equal(voyage('what to see in japan').sure, true); assert.equal(voyage('is ibuprofen safe').sure, undefined, 'the card stays hidden until the guide has such a place'); assert.equal(instant('is ibuprofen safe', day).loose, true);
});
test('what is not about a journey', () => {
  for (const q of ['is salmon safe', 'is sushi safe', 'is raw fish safe', 'is milk safe']) assert.equal(voyage(q), null, q);
  for (const q of ['what to do in athens today', 'τι να κάνω απόψε', 'what to do in case of fire', 'things to do when bored', 'how to get to sleep', 'where to stay', 'best time to go to bed', 'tip calculator', 'πόσο φιλοδώρημα αφήνουμε', 'what to eat in pregnancy', 'things to do this weekend', 'how to get to 1500 elo', 'what language do they speak in brazil', 'see', '']) assert.equal(voyage(q), null, q);
});
test('every search that the card offers is read again as its own topic', () => {
  for (const [k, l] of Object.entries(NEXT)) for (const [i, place] of [[0, 'Rome'], [1, 'Ρώμη']]) { const v = voyage(l[i].replace('{}', place)); assert.equal(v?.topic, k, l[i]); assert.equal(v.place, place); assert.ok(TOPICS[k].button[i]); }
});
test('the titles that a place may have', () => {
  assert.deepEqual(titles('isle of skye', false).slice(0, 2), ['Isle of skye', 'Isle of Skye']); assert.equal(titles('japan', false)[0], 'Japan'); assert.equal(titles('Ιαπωνίας', true)[0], 'Ιαπωνία'); assert.ok(titles('Αθήνας', true).includes('Αθήνα')); assert.ok(titles('Βόλο', true).includes('Βόλος'));
});
const ROME = `{{pagebanner|Rome banner.jpg}}
'''[[Rome]]''' is the capital.
==Understand==
===Climate===
{{climate|units=Metric
|janhigh=11}}
Summers are hot. The best months are May and October, when it is {{C|20}} and hotels cost {{EUR|80}}.
==Get in==
===By plane===
The train to the centre runs every half hour until midnight and costs {{EUR|14}} from both of the terminals.
==See==
[[File:x [[y]].jpg|thumb|300px|A hill]]

The city is fond of ''its'' landmarks; one week a year there is no charge at all for them, {{km|5}} around.

===Ancient===
* {{see
| name=[[Colosseum]] | alt=Colosseo | url=http://x | lat=41 | long=12
| price={{EUR|16}}
| content=The largest amphitheatre. It held {{formatnum:50000}} people<ref>x</ref>.
}}
* {{see|name=Pantheon|content=A temple.}}
* '''Bocca''' - an old [[Rome/Old Rome|stone]] face.
==Stay safe==
Rome is generally safe, even for whoever travels alone. Watch your bag on the bus, where thieves work in groups all day.
{{IsPartOf|Lazio}}`, LAZIO = `The land around Rome.\n==Eat==\nPasta.\n{{IsPartOf|Italy}}`, ITALY = `A country.\n==Buy==\n===Tipping===\nTips are not customary, but people leave the change when the service was good.\n==Drink==\nTap water is good. Bring a bottle, since fountains are everywhere.\n==Stay safe==\nItaly is a safe country to travel in, like most of its neighbours in Europe.`;
test('the text of the guide as people read it', () => {
  assert.equal(plain("The '''[[Old Rome|old town]]''' is {{km|5}} away, {{EUR|3.50}} by bus [http://x here]&nbsp;&ndash; {{convert|10|m|ft}}.<ref>no</ref>"), 'The old town is 5 km away, €3.50 by bus here – 10 m.'); assert.equal(plain('[[File:a.jpg|thumb|with [[a link]] in it]]After'), 'After');
  assert.deepEqual(sections(ROME).map(x => x.title), ['Understand', 'Climate', 'Get in', 'By plane', 'See', 'Ancient', 'Stay safe']); assert.equal(above(ROME), 'Lazio'); assert.equal(above('no such line'), '');
  assert.equal(shorten('One sentence here. Another one that is longer.', 30), 'One sentence here.'); assert.equal(shorten('no end in this text of many words', 20), 'no end in this text…');
});
test('what a page says about each thing', () => {
  const see = answerFrom(ROME, 'see'); assert.deepEqual(see.text, ['The city is fond of its landmarks; one week a year there is no charge at all for them, 5 km around.']); assert.deepEqual(see.items, [{ name: 'Colosseum', about: 'The largest amphitheatre. It held 50000 people.' }, { name: 'Pantheon', about: 'A temple.' }, { name: 'Bocca', about: 'an old stone face.' }]); assert.equal(see.section, 'See');
  assert.deepEqual(answerFrom(ROME, 'when').text, ['Summers are hot. The best months are May and October, when it is 20 °C and hotels cost €80.']); assert.match(answerFrom(ROME, 'airport').text[0], /^The train to the centre.*€14/); assert.equal(answerFrom(ROME, 'tip'), null); assert.equal(answerFrom(ITALY, 'water').text[0], 'Tap water is good. Bring a bottle, since fountains are everywhere.');
  const greek = answerFrom('==Τι πρέπει να δείτε==\n{{see|name=Πλατεία Ναβόνα|content=Με σιντριβάνια.}}\n{{see|name=Πιάτσα ντι Σπάνια}}\n{{see|όνομα=Πάνθεον}}\n', 'see', true); assert.deepEqual(greek.items.map(x => x.name), ['Πλατεία Ναβόνα', 'Πιάτσα ντι Σπάνια', 'Πάνθεον']);
});
test('a long section is shown by its parts, and what belongs to the page alone is left out', () => {
  const way = `==Get around==\n===By car===\nDo not do it, since the streets of the centre are closed to visitors.\n===By public transport===\nThe network is large. One ticket is good for ninety minutes on all of it.\n===On foot===\nOnce you are in the centre, you are best off on foot.\n`, a = answerFrom(way, 'around'); assert.deepEqual(a.items.map(x => x.name), ['By public transport', 'By car', 'On foot']); assert.match(a.items[0].about, /^The network is large/);
  const see = answerFrom(`==See==\nAn old town with many things to look at, most of them near the sea.\n===Museums===\n* {{see|name=War Museum|content=Old arms.}}\n* {{see|name=Stamp Museum}}\n===Castles===\n* '''High castle''' - a climb\n* '''Low castle'''\n* '''Third castle'''\n* '''Fourth'''\n* '''Fifth'''\n===Views===\nThe best one is from the hill behind the harbour, in the evening.\n`, 'see'); assert.deepEqual(see.items.map(x => `${x.name}: ${x.about}`), ['Museums: War Museum, Stamp Museum', 'Castles: High castle, Low castle, Third castle, Fourth …', 'Views: The best one is from the hill behind the harbour, in the evening.']); assert.match(see.text[0], /^An old town/);
  // A price in bold is not the name of a thing, and a name can be a link inside the bold.
  const eat = answerFrom(`==Eat==\n* '''€3.50''': You eat it walking.\n* '''[[Rome/East|Testaccio]] and around''', a good part of the town\n* '''Trattoria''' - cheap\n* Market hall - open until two\n* Old bakery\n`, 'eat'); assert.deepEqual(eat.items, [{ name: 'Testaccio and around', about: 'a good part of the town' }, { name: 'Trattoria', about: 'cheap' }, { name: 'Market hall', about: 'open until two' }, { name: 'Old bakery', about: '' }]);
  assert.equal(answerFrom('==Eat==\nThe restaurants are hard to find, but a good tip is to go where the people of the town go.\n', 'tip'), null); assert.match(answerFrom('==Eat==\nAdd a 5-10% tip to the bill when the service was good.\n', 'tip').text[0], /^Add a 5-10% tip/);
  const airport = answerFrom(`==Get in==\n===By plane===\nThe town has two airports:\n* {{go|name=Large Airport|content=${'The train to the centre runs every half hour. '.repeat(6)}}}\n* {{go|name=Small Airport|content=A bus goes to the station.}}\n====About Small Airport====\nCash machines are available only in the departures area, and it closes in the night.\n`, 'airport'); assert.equal(airport.section, 'By plane'); assert.match(answerFrom('==Get in==\n===By plane===\n{{marker|type=go|name=Charles Airport|url=http://x|lat=49.00972|long=2.54778|image=x.jpg}} ({{IATA|CDG}}) is the primary airport, north of the city, and is used for long flights.\n', 'airport').text[0], /^Charles Airport \(CDG\) is|^Charles Airport is/); assert.equal(airport.items[0].name, 'Large Airport'); assert.ok(airport.items[0].about.length > 200);
  const greek = answerFrom('==Πώς θα μετακινηθείτε==\n==={{Μετρό}}===\nΗ πόλη έχει τρεις γραμμές μετρό, και η μία φτάνει ως το λιμάνι.\n==={{Τραμ}}===\nΔύο γραμμές συνδέουν την πλατεία με τη θάλασσα.\n==={{Λεωφορείο}}===\n* {{prosvasi\n| name=Σταθμός | content= \n}} Πολλές περιοχές έχουν μόνο λεωφορείο.\n', 'around', true); assert.deepEqual(greek.items.map(x => x.name), ['Μετρό', 'Τραμ', 'Λεωφορείο']); assert.match(greek.items[2].about, /^Πολλές περιοχές/);
});
/** A guide with made-up pages, which remembers what it was asked. */
const guide = (en, el = {}, links = []) => { const asked = []; return { asked, ask: async (host, o) => { asked.push(`${host.split('.').slice(0, 2).join('.')} ${o.titles || o.gsrsearch}`); if (host.includes('wikipedia')) return { query: { pages: links.map(([title, to], i) => ({ title, index: i + 1, langlinks: to ? [{ title: to }] : [] })) } }; const book = host.startsWith('el') ? el : en; return { query: { pages: o.titles.split('|').map(t => (book[t] ? { title: t, revisions: [{ slots: { main: { content: book[t] } } }] } : { title: t, missing: true })) } }; } }; };
test('the page of the place, or of the larger one around it', async () => {
  const g = guide({ Rome: ROME, Lazio: LAZIO, Italy: ITALY }), tip = await travel(voyage('tipping in rome'), g.ask); assert.equal(tip.over, 'Italy'); assert.equal(tip.place, 'Rome'); assert.match(tip.text[0], /^Tips are not customary/); assert.equal(g.asked.length, 3);
  const see = await travel(voyage('what to see in rome'), g.ask); assert.equal(see.over, ''); assert.equal(see.title, 'Rome'); assert.equal(await travel(voyage('nightlife in rome'), g.ask), null, 'nightlife is not a matter of a whole country'); assert.equal(await travel(voyage('is ibuprofen safe'), g.ask), null);
  const many = await travel(voyage('what to see in georgetown'), guide({ Georgetown: 'There are several:\n* [[Rome]], here\n{{disamb}}', Rome: ROME }).ask); assert.equal(many.title, 'Rome'); assert.equal(voyage('how to get from the airport to paris city center').place, 'paris');
  const york = await travel(voyage('things to see in georgetown'), guide({ Georgetown: 'There are several:\n* [[Georgetown (state)]], a state\n* [[Rome]], the largest city in it\n{{disamb}}', Rome: ROME, 'Georgetown (state)': LAZIO }).ask); assert.equal(york.title, 'Rome');
  const taxi = guide({ Milan: 'A town.\n==Get in==\nThe ride takes an hour, and tipping is optional in the taxis of the airport.\n{{IsPartOf|Italy}}', Italy: ITALY, Turin: 'A town.\n==Get in==\nThe ride takes an hour, and tipping is optional in the taxis of the airport.\n' }); assert.equal((await travel(voyage('tipping in milan'), taxi.ask)).over, 'Italy', 'the section about tips of the country, before a mention'); assert.equal((await travel(voyage('tipping in turin'), taxi.ask)).title, 'Turin', 'a mention is better than nothing');
  // "Food safety" and "rail transport" are not about a place, though the guide has pages about both subjects.
  for (const end of ['{{PartOfTopic|Stay healthy}}', '{{usabletopic}}']) assert.equal(await travel(voyage('food safety'), guide({ Food: `Text.\n==Stay safe==\nWash your hands before you eat, and drink water from closed bottles where the water of the tap is not clean.\n${end}` }).ask), null, end); assert.equal(voyage('ασφάλεια (σύμβαση)'), null);
});
test('a Greek question gets the Greek guide first', async () => {
  const el = { Ρώμη: '==Τι πρέπει να δείτε==\nΗ Ρώμη έχει μνημεία από κάθε εποχή της, και τα περισσότερα είναι κοντά το ένα στο άλλο.\n' }, g = guide({ Rome: ROME, Lazio: LAZIO, Italy: ITALY }, el, [['Ρώμη', 'Rome'], ['Ρωμαϊκή Αυτοκρατορία', 'Roman Empire']]);
  const see = await travel(voyage('τι να δω στη Ρώμη'), g.ask); assert.equal(see.lang, 'el'); assert.match(see.text[0], /^Η Ρώμη έχει μνημεία/); const paros = await travel(voyage('τι να δω στην Πάρο'), guide({ Paros: ROME }, {}, [['Πάρο', 'Paro, Bhutan'], ['Πάρος', 'Paros'], ['Μάρμαρο Πάρου', 'Parian marble']]).ask); assert.equal(paros.title, 'Paros'); const other = await travel({ ...voyage('τι να δω στη Ρώμη'), other: true }, g.ask); assert.equal(other.lang, 'en'); assert.equal(other.items[0].name, 'Colosseum'); const safe = await travel(voyage('είναι ασφαλής η Ρώμη'), g.ask); assert.equal(safe.lang, 'en'); assert.match(safe.text[0], /^Rome is generally safe/);
});
test('a day or a few days in a place asks what to see there, and a day in May does not', () => {
  for (const [q, place] of [['one day in Athens', 'Athens'], ['plan a day in new york', 'new york'], ['Athens in one day', 'Athens'], ['24 hours in Boston', 'Boston'], ['Rome 3 day itinerary', 'Rome'], ['2 day itinerary for Paris', 'Paris'], ['3 days in Rome', 'Rome'], ['μια μέρα στην Αθήνα', 'Αθήνα'], ['Αθήνα σε μια μέρα', 'Αθήνα'], ['πρόγραμμα για δύο μέρες στη Ρώμη', 'Ρώμη'], ['πώς να οργανώσω μια μέρα στη Θεσσαλονίκη', 'Θεσσαλονίκη']]) { const v = voyage(q); assert.deepEqual([v?.topic, v?.place, v?.days], ['see', place, true], q); }
  for (const q of ['a day in May', 'one day in September', 'three days in hospital', "Rome wasn't built in a day", 'how many hours in a day', 'one day at a time', 'δύο μέρες στο νοσοκομείο', 'plan a day trip', 'save places to visit', '24 hours in minutes', '3 days in hours', '3 ώρες σε λεπτά', '2 μέρες σε ώρες']) assert.equal(voyage(q), null, q);
  assert.equal(voyage('what to see in rome in 3 days').place, 'rome'); assert.equal(voyage('day trips from athens').topic, 'next');
});
