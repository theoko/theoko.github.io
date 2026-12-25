// Small facts, emergency numbers, signs of the zodiac, Chinese years and generations: the answers, and the questions that lead to them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { basics } from '../tsearch/basics.js';
import { NUMBERS, answerEmergency, emergency } from '../tsearch/emergency.js';
import { ANIMALS, GENERATIONS, SIGNS, answerSigns, enters, newYear, signs, signsOn, spanOf, sun } from '../tsearch/signs.js';
import { CLUBS, nameOf } from '../tsearch/clubs.js';
import { turn } from '../tsearch/moons.js';
import { instant } from '../tsearch/instant.js';

const NOW = '2026-12-24', each = (f, l) => { for (const [q, answer, more] of l) { const a = f(q); assert.ok(a, `no answer: ${q}`); assert.equal(a.answer, answer, q); if (more) assert.match(a.lines.map(x => [x].flat().join(' ')).join(' '), more, q); } };
test('small facts in English', () => each(basics, [
  ['how many bones does a human have', '206', /213/], ['How many bones are in the human body?', '206'], ['how many bones does a baby have', 'About 270'], ['how many teeth do adults have', '32'], ['how many teeth does a child have', '20 baby teeth'], ['how much blood is in the human body', 'About 5 litres'], ['normal body temperature', '36.5 to 37.5 °C', /97\.7/],
  ['speed of light', '299,792,458 metres a second'], ['how fast does sound travel', '343 metres a second', /767 mph/], ['boiling point of water', '100 °C', /212 °F/], ['at what temperature does water freeze', '0 °C', /32 °F/], ['absolute zero', '−273.15 °C'], ['how many continents are there', '7', /Antarctica/], ['names of the oceans', '5', /Southern/],
  ['seven wonders of the world', '7, one still stands', /Colossus/], ['new 7 wonders of the world', '7', /Petra/], ['12 gods of Olympus', '12', /Hestia or Dionysus/], ['greek alphabet', '24 letters', /Αα alpha.*Ωω omega/], ['how many letters are in the alphabet', '26 letters'], ['how many keys does a piano have', '88'], ['how many cards are in a deck', '52'], ['colors of the rainbow', '7', /indigo/], ['how many legs does a spider have', '8'], ['how many hearts does an octopus have', '8 arms, 3 hearts'], ["names of Santa's reindeer", '8, or 9 with Rudolph', /Blitzen/],
  ['how long is a marathon', '42.195 km'], ['how many miles is a half marathon', '21.0975 km', /13\.1/], ['how long is a football match', '90 minutes'], ['how many players on a football team', '11'], ['how many players are there in a basketball team', '5'], ['how many players does a water polo team have', '7'], ['how many players are on an ice hockey team', '6'], ['how many states are in the US', '50 states', /Columbia/], ['how many states does Germany have', '16 states'], ['how many provinces are there in Canada', '10 provinces', /3 territories/], ['how many regions does Greece have', '13 regions'],
]));
test('small facts in Greek', () => each(basics, [
  ['πόσα κόκαλα έχει ο άνθρωπος;', '206'], ['πόσα δόντια έχει ένας ενήλικας', '32'], ['ταχύτητα του φωτός', '299.792.458 μέτρα το δευτερόλεπτο'], ['ποια είναι η ταχύτητα του ήχου', '343 μέτρα το δευτερόλεπτο'], ['σε πόσους βαθμούς βράζει το νερό', '100 °C'], ['πόσες ήπειροι υπάρχουν', '7, ή 6 αν η Αμερική μετράει για μία'], ['ποιοι είναι οι ωκεανοί', '5'], ['τα επτά θαύματα του κόσμου', '7, στέκεται ακόμα το ένα'], ['οι 12 θεοί του Ολύμπου', '12'], ['πόσα γράμματα έχει το ελληνικό αλφάβητο', '24 γράμματα', /Ωω ωμέγα/], ['χρώματα του ουράνιου τόξου', '7'], ['πόσα χιλιόμετρα είναι ο μαραθώνιος', '42,195 χλμ.'], ['πόσοι παίκτες παίζουν στο μπάσκετ', '5'], ['πόσες πολιτείες έχει η Αμερική', '50 πολιτείες'], ['πόσες περιφέρειες έχει η Ελλάδα', '13 περιφέρειες'], ['πόσους νομούς έχει η Ελλάδα', '74 περιφερειακές ενότητες', /νομών/], ['πόσους δήμους έχει η Ελλάδα', '332 δήμοι'],
]));
test('a question about something else is not answered with a small fact', () => {
  for (const q of ['how many bones does a shark have', 'how many states does Greece have', 'speed light bulb', 'city of light', 'marathon', 'athens marathon', 'water', 'greek gods', 'piano', 'body', 'how many players has Olympiacos signed', 'rainbow', 'the wonders', 'how many', 'how many teeth does a dog have', 'boiling eggs', 'νερό', 'ωκεανός', 'μαραθώνιος Αθήνας', 'πόσα', 'how many regions does Italy have', 'temperature in Athens', 'human body']) assert.equal(basics(q), null, q);
});
test('a number on its own, or with a question around it', () => {
  const ask = q => { const v = emergency(q); return v && answerEmergency(v); };
  for (const [q, re] of [['what is 911', /United States/], ['τι είναι το 166', /ασθενοφόρ|ΕΚΑΒ/i], ['ποιος απαντά στο 112', /ευρωπαϊκός/]]) { const a = ask(q); assert.equal(a.text, true, q); assert.match(a.answer, re, q); }
  assert.equal(emergency('112').code, 'EU'); for (const q of ['166', '100', 'psalm 112', '911 porsche', 'what is 100', '9/11']) assert.equal(emergency(q), null, q);
});
test('emergency numbers', () => {
  const ask = q => { const v = emergency(q); return v && answerEmergency(v); }; each(ask, [
    ['emergency number in Greece', '112', /Police 100, Ambulance 166, Fire brigade 199, Coast guard 108/], ['police number in Germany', '110', /112/], ['ambulance number in France', '15'], ['ambulance number France', '15'], ['911 in Greece', '112'], ['emergency number UK', '999 or 112'], ['emergency number in the US', '911'], ['what number do I call for an ambulance in Greece', '166'], ['emergency number', '112', /911.*000/], ['European emergency number', '112'], ['emergency number Japan', 'Police 110, Ambulance 119, Fire brigade 119'],
    ['αριθμός έκτακτης ανάγκης', '112', /Αστυνομία 100, Ασθενοφόρο 166, Πυροσβεστική 199, Λιμενικό 108/], ['τηλέφωνο ασθενοφόρου', '166'], ['ΕΚΑΒ τηλέφωνο', '166'], ['τηλέφωνο πυροσβεστικής', '199'], ['τηλέφωνο λιμενικού', '108'], ['τηλέφωνο έκτακτης ανάγκης στη Γαλλία', '112'], ['τι νούμερο παίρνω για ασθενοφόρο', '166']]);
  for (const q of ['emergency number in Atlantis', 'phone number of Microsoft', 'emergency', 'police', 'fire department', 'police number in Paris', 'number of police in Greece', 'αστυνομία']) assert.equal(emergency(q), null, q);
  for (const c of CLUBS.eu.all) assert.match(NUMBERS[c]?.[0] || '', /^112/, c + ' is in the European Union'); for (const c of Object.keys(NUMBERS)) for (const el of [false, true]) { const a = answerEmergency({ kind: 0, code: c, el }); assert.match(a.answer, /\d{3}/, c); assert.ok(a.ask.endsWith(nameOf(c, el))); assert.ok(a.source.length); }
});
test('the Sun enters the signs when the seasons begin', () => {
  for (const y of [1950, 1990, 2000, 2026, 2050]) for (const [k, s] of [[0, 0], [3, 1], [6, 2], [9, 3]]) assert.ok(Math.abs(enters(k, y) - turn(y, s)) < 20 * 6e4, `${y} ${SIGNS[k][0]} ${(enters(k, y) - turn(y, s)) / 6e4} minutes`);
  for (let k = 0; k < 12; k++) { const [a, b] = spanOf(k, 2026), days = (Date.parse(b) - Date.parse(a)) / 864e5 + 1; assert.ok(days >= 29 && days <= 32, SIGNS[k][0] + days); assert.ok(signsOn(a).includes(k) && signsOn(b).includes(k), SIGNS[k][0]); } assert.ok(sun(Date.parse('2026-06-21T12:00Z')) > 90);
});
test('signs of the zodiac', () => {
  const ask = q => { const v = signs(q, NOW); return v && answerSigns(v, NOW); }; each(ask, [
    ['what zodiac sign is May 5', 'Taurus', /April 20 to May 20/], ['zodiac sign April 20', 'Taurus', /Aries. Add the year/], ['zodiac sign April 20 1990', 'Aries or Taurus', /Aries until about 08:/], ['what is my star sign if I was born on 3 October', 'Libra'], ['december 25 zodiac sign', 'Capricorn'], ['ζώδιο 5 Μαΐου', 'Ταύρος'], ['τι ζώδιο είμαι αν γεννήθηκα στις 10 Αυγούστου', 'Λέων'], ['leo dates', 'July 22 to August 22'], ['when is Scorpio season', 'October 23 to November 21']]);
  assert.equal(ask('zodiac signs').lines.length, 12); assert.deepEqual(ask('τα ζώδια με τη σειρά').lines[0], ['Κριός', '20 Μαρτίου έως 19 Απριλίου']);
});
test('Chinese years', () => {
  const ask = q => { const v = signs(q, NOW); return v && answerSigns(v, NOW); }; each(ask, [['chinese zodiac 1990', 'Horse', /metal.*January 27, 1990 to February 14, 1991/], ['what chinese year is it', 'Horse', /fire/], ['chinese year 2027', 'Goat', /February 6, 2027/], ['κινέζικο ζώδιο 1985', 'Βόδι', /20 Φεβρουαρίου 1985/], ['year of the dragon', 'Next in 2036', /1988, 2000, 2012, 2024/], ['year of the horse', '2026, now']]);
  for (const [y, day] of [[1969, '1969-02-17'], [1985, '1985-02-20'], [1990, '1990-01-27'], [1995, '1995-01-31'], [2000, '2000-02-05'], [2010, '2010-02-14'], [2024, '2024-02-10'], [2026, '2026-02-17'], [2027, '2027-02-06']]) assert.equal(newYear(y), day); assert.equal(ANIMALS.length, 12);
  assert.equal(answerSigns(signs('what chinese year is it', '2027-01-15'), '2027-01-15').answer, 'Horse', 'before the new year it is still the old one');
});
test('generations', () => {
  const ask = q => { const v = signs(q, NOW); return v && answerSigns(v, NOW); }; each(ask, [['what generation is 1995', 'Millennials', /30 to 45/], ['what generation am I if born in 1980', 'Generation X'], ['gen z years', '1997–2012', /14 to 29/], ['how old are millennials', '1981–1996'], ['generation alpha years', '2013–2024', /not agreed/], ['ποια γενιά είναι το 1995', 'Millennials, η Γενιά Υ'], ['γενιά Ζ χρονολογίες', '1997–2012']]);
  for (let i = 1; i < GENERATIONS.length; i++) assert.equal(GENERATIONS[i][3], GENERATIONS[i - 1][4] + 1, 'no gap between two generations'); assert.equal(ask('generations by year').lines.length, 6);
});
test('other searches stay what they were, and the new ones reach the page', () => {
  for (const q of ['cancer', 'cancer symptoms', 'when does cancer start', 'leo messi', 'the dragon', 'dog years', 'aries', 'zodiac killer', 'generation of electricity', 'history of 1995', 'born in 1995', 'may 5', '1990', 'κριός', 'καρκίνος', 'καρκίνος του πνεύμονα', 'ζώδιο', 'next generation 2027 phones', 'horse', 'year 2024', 'how old is someone born in 1990', 'chinese new year 2027']) assert.equal(signs(q, NOW), null, q);
  for (const [q, kind] of [['speed of light', 'basic'], ['police number in Germany', 'emergency'], ['zodiac sign May 5', 'sign'], ['how old is someone born in 1990', 'handy'], ['chinese new year 2027', 'days'], ['how many countries are in Europe', 'club'], ['how many weeks in a year', 'unit'], ['how far is Mars', 'planet']]) assert.equal(instant(q, NOW)?.kind, kind, q);
});
test('the depth of the ocean, the age of the Earth and of the universe', () => {
  for (const [q, a] of [['how deep is the ocean', '10,935 m at the deepest point'], ['mariana trench depth', '10,935 m at the deepest point'], ['βάθος τάφρου των μαριανών', '10.935 μέτρα στο πιο βαθύ σημείο'], ['age of the earth', '4.54 billion years'], ['ηλικία της γης', '4,54 δισεκατομμύρια χρόνια'], ['how old is the universe', '13.8 billion years'], ['πότε έγινε η μεγάλη έκρηξη', '13,8 δισεκατομμύρια χρόνια']]) assert.equal(basics(q)?.answer, a, q);
  for (const q of ['big bang theory', 'miss universe age', 'marvel universe', 'deep sea fishing', 'earth', 'middle earth', 'deep learning', 'old earth map']) assert.equal(basics(q), null, q);
  assert.equal(basics('oceans').answer, '5');
});
