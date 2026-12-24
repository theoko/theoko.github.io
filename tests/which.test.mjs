// tSearch: "which is bigger, A or B", "is A older than B", "how far is A from B". The places and numbers are made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { apart, distance, greekWhen, more, pairIn, place, settle, toward, which } from '../tsearch/which.js'; import { gather } from '../tsearch/compare-card.js';

const read = q => { const w = which(q); return w && [w.ask, w.a, w.b, ...(w.by ? [w.by.says[w.less ? 1 : 0]] : [])].join(' | '); };
test('which: the two names and what is asked are read in many ways of asking', () => {
  for (const q of ['which is bigger, Ena or Dyo?', 'which is bigger Ena or Dyo', 'What is larger: Ena or Dyo', 'which island is bigger, Ena or Dyo', 'which is the larger country, Ena or Dyo?', 'which is the larger country Ena or the Dyo', 'Ena or Dyo, which is bigger?', 'Ena or Dyo which one is bigger', 'how much bigger is Ena than Dyo']) assert.equal(read(q), 'which | Ena | Dyo | is bigger', q);
  for (const [q, s] of [['is Ena bigger than Dyo?', 'is | Ena | Dyo | is bigger'], ['does Ena have more people than Dyo', 'is | Ena | Dyo | has more people'], ['which has a smaller population, Ena or Dyo', 'which | Ena | Dyo | has fewer people'], ['who was born first, Ena or Dyo', 'which | Ena | Dyo | is older'], ['who is younger, Ena or Dyo', 'which | Ena | Dyo | is younger'], ['who died first, Ena or Dyo', 'which | Ena | Dyo | died first'], ['who lived longer, Ena or Dyo', 'which | Ena | Dyo | lived longer'], ['Which river is longer: the Ena or the Dyo', 'which | Ena | Dyo | is longer'], ['which is shorter, Ena or Dyo', 'which | Ena | Dyo | is shorter'], ['which is better, tea or coffee', 'taste | tea | coffee']]) assert.equal(read(q), s, q);
  for (const [q, s] of [['Ποιο είναι μεγαλύτερο, η Κρήτη ή η Κύπρος;', 'which | Κρήτη | Κύπρος | is bigger'], ['ποιο ειναι μεγαλυτερο η κρητη η η κυπρος', 'which | κρητη | κυπρος | is bigger'], ['είναι η Κρήτη μεγαλύτερη από την Κύπρο;', 'is | Κρήτη | Κύπρο | is bigger'], ['ποιος είναι ψηλότερος, ο Όλυμπος ή το Έβερεστ', 'which | Όλυμπος | Έβερεστ | is taller'], ['ποιος γεννήθηκε πρώτος, ο Πλάτωνας ή ο Αριστοτέλης', 'which | Πλάτωνας | Αριστοτέλης | is older']]) assert.equal(read(q), s, q);
});
test('which: how far two places are apart is a question of its own', () => {
  for (const q of ['how far is Ena from Dyo', 'how far is it from Ena to Dyo?', 'distance between Ena and Dyo', "what's the distance from Ena to Dyo", 'Ena to Dyo distance', 'how many km is it from Ena to Dyo', 'how many miles from Ena to Dyo']) assert.equal(read(q), 'far | Ena | Dyo', q);
  for (const q of ['πόσο απέχει η Αθήνα από τη Σπάρτη;', 'πόσο μακριά είναι η Αθήνα από τη Σπάρτη', 'απόσταση Αθήνα - Σπάρτη', 'απόσταση από Αθήνα μέχρι Σπάρτη', 'ποια είναι η απόσταση μεταξύ Αθήνα και Σπάρτη', 'πόσα χιλιόμετρα είναι από Αθήνα μέχρι Σπάρτη']) assert.equal(read(q), 'far | Αθήνα | Σπάρτη', q);
});
test('which: other questions are left to the rest of the page', () => {
  for (const q of ['', 'which', 'tea or coffee', 'Ena vs Dyo', 'which is the biggest island', 'which planets are bigger than Ena or Dyo', 'who is older than Ena', 'what is the largest city or town in Dyo', 'what is the best laptop or tablet for students', 'how far is Ena', 'how to go from Ena to Dyo', 'is it better to rent or buy', 'which is bigger, Ena or Ena', 'distance running and cycling', 'long distance call', 'which one is bigger or not']) assert.equal(which(q), null, q);
  assert.deepEqual(pairIn('Ena vs Dyo'), { a: 'Ena', b: 'Dyo', loose: false }); assert.equal(pairIn('which is bigger, Ena or Dyo').a, 'Ena');
});

const value = v => ({ mainsnak: { snaktype: 'value', datavalue: { value: v } }, rank: 'normal' }), num = (n, unit) => value({ amount: '+' + n, unit: unit ? 'http://www.wikidata.org/entity/Q' + unit : '1' }), date = (time, precision = 11) => value({ time, precision }), at = (latitude, longitude, globe = 'http://www.wikidata.org/entity/Q2') => value({ latitude, longitude, globe });
const says = (q, a, b, A = 'Ena', B = 'Dyo') => settle(which(q), a, b, A, B);
test('which: a number that both have settles it, and "bigger" says the people too', () => {
  const ena = { P2046: [num(100, 712226)], P1082: [num(5000)] }, dyo = { P2046: [num(250, 712226)], P1082: [num(4000)] };
  assert.equal(says('which is bigger, Ena or Dyo', ena, dyo), 'Dyo is bigger by area: 250 km² against 100 km², 2.5 times as much. Ena has more people: 5,000 against 4,000, 25% more.');
  assert.equal(says('which is smaller, Ena or Dyo', ena, dyo), 'Ena is smaller by area: 100 km² against 250 km². Dyo has fewer people: 4,000 against 5,000.');
  assert.equal(says('is Ena bigger than Dyo', ena, { ...dyo, P1082: [num(9000)] }), 'No. Dyo is bigger by area: 250 km² against 100 km², 2.5 times as much. Dyo also has more people: 9,000 against 5,000, 80% more.');
  assert.equal(says('does Ena have more people than Dyo', ena, dyo), 'Yes. Ena has more people: 5,000 against 4,000, 25% more.');
  assert.equal(says('which is bigger, Ena or Dyo', { P2046: [num(100, 712226)] }, { P2046: [num(100.2, 712226)] }), 'Both have the same figure by area: 100 km².'); assert.equal(says('which is taller, Ena or Dyo', { P2048: [num(180.2, 11573)] }, { P2048: [num(181, 11573)] }), 'The two are nearly the same: Ena 180 m, Dyo 181 m.');
  assert.equal(says('which is hotter, Ena or Dyo', { P2076: [num(100, 25267)] }, { P2076: [num(20, 25267)] }), 'Ena is hotter: 100 °C against 20 °C.', 'twice the degrees is not twice as hot');
  assert.equal(says('which is shorter, Ena or Dyo', { P2043: [num(50, 828224)] }, { P2043: [num(20, 828224)] }), 'Dyo is shorter: 20 km against 50 km.', 'a river has a length and no height');
  assert.equal(says('which is faster, Ena or Dyo', ena, dyo), '', 'nothing is made up'); assert.equal(says('which is better, Ena or Dyo', ena, dyo), ''); assert.equal(says('which is bigger, Ena or Dyo', ena, {}), '');
  assert.deepEqual([1.004, 1.05, 1.25, 2, 3.46, 25].map(more), ['', '5% more', '25% more', '2 times as much', '3.5 times as much', '25 times as much']);
});
test('which: dates decide only as far as they are known', () => {
  const p = (born, died) => ({ P569: [born], ...(died && { P570: [died] }) }), old = p(date('-0427-00-00T00:00:00Z', 9), date('-0347-00-00T00:00:00Z', 9)), later = p(date('-0383-00-00T00:00:00Z', 9), date('-0321-00-00T00:00:00Z', 9));
  assert.equal(says('who is older, Ena or Dyo', old, later), 'Ena was born first, in 427 BC. Dyo was born in 383 BC, 44 years later.'); assert.equal(says('is Dyo older than Ena', later, old, 'Dyo', 'Ena'), 'No. Ena was born first, in 427 BC. Dyo was born in 383 BC, 44 years later.');
  assert.equal(says('who is younger, Ena or Dyo', p(date('+1980-05-02T00:00:00Z')), p(date('+1991-01-01T00:00:00Z'))), 'Dyo is younger and was born on January 1, 1991. Ena was born on May 2, 1980, 11 years earlier.'); assert.equal(says('who died first, Ena or Dyo', old, later), 'Ena died first, in 347 BC. Dyo died in 321 BC, 26 years later.');
  assert.equal(says('who lived longer, Ena or Dyo', p(date('+1756-01-27T00:00:00Z'), date('+1791-12-05T00:00:00Z')), p(date('+1770-12-16T00:00:00Z'), date('+1827-03-26T00:00:00Z'))), 'Dyo lived longer: 56 years against 35 years.');
  assert.equal(says('who is older, Ena or Dyo', p(date('+1980-00-00T00:00:00Z', 9)), p(date('+1980-05-02T00:00:00Z'))), 'Ena was born in 1980, Dyo on May 2, 1980. That is too rough to say which was first.'); assert.equal(says('who is older, Ena or Dyo', p(date('+1980-00-00T00:00:00Z', 9)), p(date('+1980-00-00T00:00:00Z', 9))), 'Both were born in 1980.');
  assert.match(says('who is older, Ena or Dyo', p(date('-0500-00-00T00:00:00Z', 7)), p(date('-0470-00-00T00:00:00Z', 9))), /too rough/, 'a century does not say which year'); assert.equal(says('which came first, Ena or Dyo', { P571: [date('+1896-00-00T00:00:00Z', 9)] }, { P571: [date('+1930-00-00T00:00:00Z', 9)] }), 'Ena is older and began in 1896. Dyo began in 1930, 34 years later.');
});
test('which: a question in Greek gets its answer in Greek, without guessing an article', () => {
  const say = (q, a, b) => settle(which(q), a, b, 'Κρήτη', 'Κύπρος', true), crete = { P2046: [num(8336, 712226)], P1082: [num(620000)] }, cyprus = { P2046: [num(9251, 712226)], P1082: [num(920000)] };
  assert.equal(say('ποιο είναι μεγαλύτερο, η Κρήτη ή η Κύπρος', crete, cyprus), 'Κύπρος: έκταση 9.251 km². Κρήτη: 8.336 km². Κύπρος: κάτοικοι 920.000. Κρήτη: 620.000.'); assert.match(say('είναι η Κρήτη μεγαλύτερη από την Κύπρο', crete, cyprus), /^Όχι\. Κύπρος: έκταση/);
  assert.equal(say('ποιος είναι μεγαλύτερος, ο Κρήτη ή ο Κύπρος', { P569: [date('+1901-03-03T00:00:00Z')] }, { P569: [date('+1899-00-00T00:00:00Z', 9)] }), 'Κύπρος: γέννηση 1899. Κρήτη: 3 Μαρτίου 1901, 2 χρόνια αργότερα.', 'of two people the older one is meant');
  assert.deepEqual(['March 3, 1847', 'May 1847', '428 BC', '5th century BC', '1990s'].map(greekWhen), ['3 Μαρτίου 1847', 'Μάιος 1847', '428 π.Χ.', '5ος αιώνας π.Χ.', 'δεκαετία 1990']);
});
test('which: the distance follows the ball of the Earth', () => {
  assert.ok(Math.abs(apart({ lat: 0, lon: 0 }, { lat: 0, lon: 90 }) - 10007.6) < 1); assert.ok(Math.abs(apart({ lat: 90, lon: 0 }, { lat: -90, lon: 0 }) - 20015.1) < 1); assert.ok(Math.abs(apart({ lat: 0, lon: 179.5 }, { lat: 0, lon: -179.5 }) - 111.2) < 0.1, 'across the date line');
  assert.deepEqual([[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([lat, lon]) => toward({ lat: 0, lon: 0 }, { lat, lon })), [0, 1, 2, 3, 4, 5, 6, 7]);
  const d = distance({ P625: [at(38, 24)] }, { P625: [at(37, 22.5)] }, 'Ena', 'Dyo'); assert.equal(d.text, 'Ena and Dyo are about 173 km (107 miles) apart in a straight line. Seen from Ena, Dyo lies to the south-west.'); assert.equal(new URL(d.road).searchParams.get('route'), '38.0000,24.0000;37.0000,22.5000');
  assert.equal(distance({ P625: [at(38, 24)] }, { P625: [at(37, 22.5)] }, 'Αθήνα', 'Σπάρτη', true).text, 'Αθήνα – Σπάρτη: περίπου 173 km (107 μίλια) σε ευθεία γραμμή. Κατεύθυνση από Αθήνα προς Σπάρτη: νοτιοδυτικά.');
  assert.equal(place({ P625: [at(10, 10, 'http://www.wikidata.org/entity/Q405')] }), null, 'a crater of the Moon is not on the Earth'); assert.equal(distance({ P625: [at(38, 24)] }, {}, 'Ena', 'Dyo'), null);
});
test('which: the card asks once, and says nothing when Wikidata is silent', async () => {
  const real = globalThis.fetch, page = (title, id) => ({ title, description: 'Island', extract: title + ' is made up.', pageprops: { wikibase_item: id } }); let silent = false; const props = [];
  globalThis.fetch = async u => { const p = new URL(u).searchParams; if (p.get('props')) { props.push(p.get('props')); if (silent) throw new Error('offline'); } const j = p.get('props') ? { entities: { Q7: { labels: { en: { value: 'Ena' } }, claims: { P2046: [num(3, 712226)], P625: [at(1, 1)] } }, Q8: { labels: {}, claims: { P2046: [num(6, 712226)], P625: [at(2, 2)] } } } } : { query: { pages: [page('Ena', 'Q7'), page('Dyo (island)', 'Q8')], redirects: [{ from: 'Dyo', to: 'Dyo (island)' }] } }; return { ok: true, status: 200, json: async () => j, text: async () => JSON.stringify(j) }; };
  try {
    const r = await gather(pairIn('which is bigger, Ena or Dyo'), [null, null]); assert.equal(r.told.text, 'Dyo is bigger by area: 6 km² against 3 km², 2 times as much.'); assert.equal(r.rows.length, 1); assert.deepEqual(props, ['claims|labels']);
    assert.match((await gather(pairIn('how far is Ena from Dyo'), [null, null])).told.text, /^Ena and Dyo are about 157 km/); assert.equal((await gather(pairIn('Ena vs Dyo'), [null, null])).told, null); silent = true; const none = await gather(pairIn('is Ena bigger than Dyo'), [null, null]); assert.equal(none.rows, null); assert.equal(none.told, null);
  } finally { globalThis.fetch = real; }
});
