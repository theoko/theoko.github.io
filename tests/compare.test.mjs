import test from 'node:test'; import assert from 'node:assert/strict';
import { sides, pagesOf, pairOf, dateText, fact, rowsOf, wanted, times, alike, vague, kindred, pairUp, besides, FACTS } from '../tsearch/compare.js';
import { gather } from '../tsearch/compare-card.js';
import { Engine } from '../tsearch/engine.js'; import { build } from '../tsearch/build.js';

const names = q => { const s = sides(q); return s && [s.a, s.b, s.loose]; };
test('two subjects are read out of a search, in English and in Greek', () => {
  for (const q of ['Greece vs Portugal', 'greece VS. portugal', 'Greece versus Portugal']) assert.deepEqual(names(q).map(x => String(x).toLowerCase()), ['greece', 'portugal', 'false'], q);
  assert.deepEqual(names('compare coffee and tea'), ['coffee', 'tea', false]); assert.deepEqual(names('compare the cat with a dog'), ['cat', 'dog', false]);
  assert.deepEqual(names('What is the difference between a cat and a dog?'), ['cat', 'dog', false]); assert.deepEqual(names('how is gold different from silver'), ['gold', 'silver', false]);
  assert.deepEqual(names('σύγκριση Ελλάδα με Κύπρο'), ['Ελλάδα', 'Κύπρο', false]); assert.deepEqual(names('ποια είναι η διαφορά μεταξύ του χρυσού και του ασημιού;'), ['χρυσού', 'ασημιού', false]);
  assert.deepEqual(names('Αθήνα ή Θεσσαλονίκη'), ['Αθήνα', 'Θεσσαλονίκη', true]); assert.deepEqual(names('tea or coffee'), ['tea', 'coffee', true]);
});
test('other searches are left alone', () => { for (const q of ['greece', 'vs', 'greece vs', 'vs portugal', 'greece vs Greece', 'history of tea and coffee', 'how different is it', '', 'portland oregon', 'versus']) assert.equal(sides(q), null, q); });

// A made-up library: two meanings of one name, so that the other name has to decide.
const code = ' code compiler programs language syntax compiler code', stone = ' mineral stone crust jewellery quarry stone mineral', plant = ' garden flower soil plant leaf garden flower', docs = [['Jade (programming language)', code], ['Opal (programming language)', code], ['Compiler', code], ['Syntax', code], ['Jade', stone], ['Quartz', stone], ['Quarry', stone], ['Jewellery', stone], ['Garden', plant], ['Flower', plant], ['Soil', plant], ['Leaf', plant]].map(([t, b]) => ({ t, b: `${t}.${b}.`, e: 0, links: [] })), ix = build(docs, { k: 6 });
test('of two pages with one name, the one that belongs to the other side is compared', () => {
  const e = new Engine(docs.map(d => [d.t, d.b, d.e]), ix), of = q => pairOf(e, sides(q)).map(d => d?.t ?? null);
  assert.deepEqual(pagesOf(e, 'jade').map(d => d.t), ['Jade (programming language)', 'Jade']); assert.deepEqual(of('jade vs opal'), ['Jade (programming language)', 'Opal (programming language)']); assert.deepEqual(of('jade vs quartz'), ['Jade', 'Quartz']);
  assert.deepEqual(of('garden vs nowhere'), ['Garden', null]); assert.deepEqual(of('nowhere vs nothing'), [null, null]);
});
test('the accent tells two Greek names apart, and without one the first in line is meant, not the one that is nearer to the other side', () => {
  const town = ' city streets harbour people city', god = ' goddess myth temple war goddess', l = [['Harbour town', town, 'Πόλη'], ['Athens', town, 'Αθήνα'], ['Athena', god, 'Αθηνά'], ['Sparta', god, 'Σπάρτη'], ['Temple', god, 'Ναός'], ['Street', town, 'Δρόμος']].map(([t, b, e]) => ({ t, b: `${t}.${b}.`, e, links: t === 'Street' || t === 'Harbour town' ? ['Athens'] : [] })), e = new Engine(l.map(d => [d.t, d.b, d.e]), build(l, { k: 4 })), of = q => pairOf(e, sides(q)).map(d => d?.t ?? null);
  for (const q of ['Αθήνα vs Σπάρτη', 'αθηνα vs σπαρτη']) assert.deepEqual(of(q), ['Athens', 'Sparta'], q); assert.deepEqual(of('Αθηνά vs Σπάρτη'), ['Athena', 'Sparta']);
});

const num = (amount, unit, o = {}) => ({ mainsnak: { snaktype: 'value', datavalue: { value: { amount: (amount < 0 ? '' : '+') + amount, unit: unit ? 'http://www.wikidata.org/entity/Q' + unit : '1' } } }, rank: 'normal', ...o }), item = (id, o = {}) => ({ mainsnak: { snaktype: 'value', datavalue: { value: { id } } }, rank: 'normal', ...o }), date = (time, precision, o = {}) => ({ mainsnak: { snaktype: 'value', datavalue: { value: { time, precision } } }, rank: 'normal', ...o }), at = y => ({ qualifiers: { P585: [{ datavalue: { value: { time: `+${y}-01-01T00:00:00Z` } } }] } });
const F = p => FACTS.find(f => f[0] === p), one = (p, ...l) => fact({ [p]: l }, F(p));
test('numbers are brought to one unit and the latest one counts', () => {
  assert.equal(one('P2046', num(10, 712226)).n, 1e7); assert.equal(one('P2046', num(1000, 35852)).text, '10 km²'); assert.equal(one('P2048', num(6, 3710)).text, '1.83 m'); assert.equal(one('P2067', num(2, 191118)).text, '2 t');
  assert.deepEqual(one('P1082', num(5, 0, at(1990)), num(9, 0, at(2020)), num(7, 0, at(2001))), { n: 9, text: '9', year: 2020 }); assert.equal(one('P1082', num(5, 0, { rank: 'preferred' }), num(9, 0, at(2020))).n, 5);
  assert.equal(one('P1082', num(5, 0, { rank: 'deprecated' })), null); assert.equal(one('P2046', num(5, 11573)), null, 'a length is no area'); assert.equal(one('P2131', num(5, 4916)), null, 'other money is not turned into dollars');
  assert.equal(one('P2101', num(212, 42289)).text, '100 °C'); assert.equal(one('P2101', num(273.15, 11579)).text, '0 °C'); assert.equal(one('P2250', num(81.4, 577)).text, '81.4 years');
});
test('numbers that contradict each other are left out unless a date or a mean decides', () => {
  const mean = { qualifiers: { P1480: [{ datavalue: { value: { id: 'Q2796622' } } }] } }; assert.equal(one('P2076', num(20, 25267), num(-90, 25267)), null); assert.equal(one('P2076', num(100, 11579), num(440, 11579, mean), num(700, 11579)).text, '166.9 °C'); assert.equal(one('P2067', num(100, 11570), num(101, 11570)).n, 100); assert.equal(one('P1082', num(1), num(100, 0, at(2020))).n, 100);
  assert.equal(one('P2146', num(224.7, 573), num(19414148, 11574)).text, '225 days', 'the same time in days and in seconds is no contradiction'); assert.equal(one('P2054', num(5.4, 13147228)).text, '5.4 g/cm³'); assert.equal(one('P2067', num(330, 613726)).text, '3.3 × 10²³ kg');
});
test('what ended or concerns a part does not count while something else does', () => {
  const gone = { qualifiers: { P582: [{}] } }; assert.deepEqual(one('P36', item('Q1', gone), item('Q2')).ids, ['Q2']); assert.deepEqual(one('P36', item('Q1', gone)).ids, ['Q1']); assert.equal(one('P1082', num(3, 0, { qualifiers: { P518: [{}] } }), num(8)).n, 8);
});
test('dates are as exact as their source and no more', () => {
  for (const [t, p, s] of [['+1991-02-20T00:00:00Z', 11, 'February 20, 1991'], ['+1991-02-00T00:00:00Z', 10, 'February 1991'], ['+1995-00-00T00:00:00Z', 9, '1995'], ['+1990-00-00T00:00:00Z', 8, '1990s'], ['-0427-00-00T00:00:00Z', 9, '427 BC'], ['-0500-00-00T00:00:00Z', 7, '5th century BC'], ['+1201-00-00T00:00:00Z', 7, '13th century'], ['+2001-00-00T00:00:00Z', 7, '21st century'], ['+1000-00-00T00:00:00Z', 6, '']]) assert.equal(dateText({ time: t, precision: p }), s, t);
  assert.equal(one('P571', date('+1995-00-00T00:00:00Z', 9), date('+1821-03-25T00:00:00Z', 11)).text, 'March 25, 1821', 'the first one');
});
test('only facts that both sides have become rows, and the difference comes first', () => {
  const a = { P36: [item('Q10')], P17: [item('Q1')], P1082: [num(200)], P38: [item('Q5')], P2386: [num(4, 828224)], P2120: [num(2, 828224)], P3966: ['Q20', 'Q21', 'Q22', 'Q23'].map(i => item(i)) }, b = { P36: [item('Q11')], P17: [item('Q2')], P1082: [num(100)], P38: [item('Q5')], P37: [item('Q9')], P2386: [num(8, 828224)], P2120: [num(4, 828224)], P3966: ['Q20', 'Q21'].map(i => item(i)) }, L = Object.fromEntries([1, 2, 5, 9, 10, 11, 20, 21, 22, 23].map(n => ['Q' + n, 'n' + n]));
  const r = rowsOf(a, b, L, ['Q1', 'Q2']); assert.deepEqual(r.map(x => x.p), ['P36', 'P1082', 'P38', 'P3966', 'P2386'], 'not the language, which one side lacks, nor the country itself, nor the radius beside the diameter');
  assert.equal(r[1].ratio, 2); assert.equal(r[2].same, true); assert.equal(r[3].a.text, 'n22, n23, n20 and 1 more'); assert.equal(r[4].ratio, 0.5); assert.deepEqual(rowsOf(a, b, L, ['Q1', 'Q2'], 4).map(x => x.p), ['P36', 'P1082', 'P3966', 'P2386'], 'the same answer goes first');
  assert.equal(rowsOf(a, b, {}).some(x => x.p === 'P36'), false, 'no row with a bare number for a name'); assert.deepEqual(wanted(a, b).sort(), ['Q1', 'Q10', 'Q11', 'Q2', 'Q20', 'Q21', 'Q22', 'Q23', 'Q5']); assert.deepEqual(rowsOf(undefined, b), []);
  assert.equal(times(1.02), 'about the same'); assert.equal(times(0.5), '2.0×'); assert.equal(times(318), '318×'); assert.equal(times(2.5e6), '2.5 million×');
});

test('a war has no country, and what was published needs no second beginning', () => {
  const L = { Q1: 'one', Q2: 'two' }, war = { P17: [item('Q1')], P580: [date('+1914-07-28T00:00:00Z', 11)] }, y = n => [date(`+${n}-00-00T00:00:00Z`, 9)]; assert.deepEqual(rowsOf(war, { ...war, P17: [item('Q2')] }, L).map(r => r.p), ['P580']);
  assert.deepEqual(rowsOf({ P571: y(1996), P577: y(1996) }, { P571: y(2001), P577: y(1995) }).map(r => r.p), ['P577']); assert.deepEqual(rowsOf({ P571: y(1996), P577: y(1996) }, { P571: y(2001) }).map(r => r.p), ['P571']);
});
test('the kind of thing decides between pages with the same name, and then how much a page is read', () => {
  const p = (title, about, read = 100) => ({ title, about, read }), nile = p('Nile', 'Major river in Africa'), flu = p('Influenza', 'Infectious disease of the airways'), amazon = p('Amazon (company)', 'American technology company', 300);
  assert.equal(alike('Major river in Africa', 'American technology company'), 0); assert.equal(alike('Greek philosopher', 'Greek football club'), 0, 'where it is from does not count'); assert.equal(alike('Major river in Africa', 'River of South America'), 1); assert.equal(alike('Large cat of Africa', 'Species of large cat'), 1);
  assert.equal(kindred([amazon, p('Amazon River', 'River of South America')], 'amazon', nile, amazon).title, 'Amazon River'); assert.equal(kindred([p('Cold (film)', '1990 film'), p('Common cold', 'Common viral infection')], 'cold', flu, p('Cold', 'Low temperature')).title, 'Common cold');
  assert.equal(kindred([p('Cold river Nile', 'River'), p('Cold', 'Topics referred to by the same term'), p('Coldness', 'River'), p('Very cold river', 'River')], 'cold', nile), null, 'not a page about both, no list of meanings, no longer word, no longer name');
  assert.equal(kindred([p('Amazon Creek', 'River', 20)], 'amazon', nile, amazon), null, 'a page that is hardly read does not take the place of a known one'); assert.equal(kindred([p('Cold (film)', '1990 film')], 'cold', nile, p('Cold', 'Low temperature')), null); assert.equal(kindred([p('Cold (film)', '1990 film')], 'cold', nile).title, 'Cold (film)');
  assert.equal(kindred([p('Cold (village)', 'Place on the river', 10), p('Cold (brook)', 'River', 9000)], 'cold', nile).title, 'Cold (brook)');
  assert.ok(vague(p('Ronaldo', 'Name list'))); assert.ok(vague(null)); assert.ok(vague(p('List of rivers', ''))); assert.ok(!vague(p('Listeria', 'Genus of bacteria')));
});

test('a name with several meanings is looked up again, and a name without a page is not guessed', async () => {
  const real = globalThis.fetch, asked = [], page = (title, id, description) => ({ title, description, extract: title + ' is made up.', pageprops: { wikibase_item: id } }), all = [page('Jade (planet)', 'Q7', 'Planet of a made-up sun'), page('Opal', 'Q8', 'Planet nearby'), page('Onyx', 'Q9', 'Made-up shop')];
  globalThis.fetch = async u => { const p = new URL(u).searchParams; asked.push(p.get('gsrsearch') || p.get('gpssearch') || (p.get('props') ? p.get('props') + ' ' + p.get('ids') : p.get('titles'))); let j;
    if (p.get('generator')) j = { query: { pages: /jade/i.test(p.get('gsrsearch') || '') ? [{ ...all[0], index: 3 }, { ...page('Jade river (country)', 'Q3', 'River'), index: 1 }, { ...page('List of jades', 'Q4', 'Wikimedia list'), index: 2 }] : [] } }; else if (p.get('props') === 'claims') j = { entities: { Q7: { claims: { P1082: [num(6)] } }, Q8: { claims: { P1082: [num(3)] } }, Q9: { claims: { P1082: [num(1)] } } } };
    else j = { query: { pages: p.get('titles').split('|').map(t => (t === 'Jade' ? { title: t, pageprops: { disambiguation: '', wikibase_item: 'Q1' } } : all.find(x => x.title === t) || { title: t, missing: true })) } }; return { ok: true, status: 200, json: async () => j, text: async () => JSON.stringify(j) }; };
  try {
    const r = await gather(sides('jade vs opal'), [null, null]); assert.equal(r.x.title, 'Jade (planet)'); assert.equal(r.y.title, 'Opal'); assert.equal(r.rows[0].ratio, 2); assert.deepEqual(asked, ['Jade|Opal', 'jade', 'intitle:"jade" Opal', 'claims Q7|Q8']);
    const n = await gather(sides('opal vs zzz'), [null, null]); assert.equal(n.x.title, 'Opal'); assert.equal(n.y, null); assert.deepEqual(n.rows, []);
    const o = await gather(sides('opal vs onyx'), [null, null]); assert.deepEqual([o.x.title, o.y.title], ['Opal', 'Onyx'], 'two things of a different kind stay as they are when nothing fits better');
  } finally { globalThis.fetch = real; }
});
test('a company is found under its short name, and cars and vehicles are the same kind of thing', () => {
  const p = (title, about, read = 100) => ({ title, about, read }), bmw = p('BMW', 'German automotive manufacturer', 13000);
  assert.equal(alike('German automotive manufacturer', 'American electric vehicle and clean energy company'), 2);
  assert.equal(kindred([p('Tesla Automation', 'German automotive engineering company', 90), p('Tesla, Inc.', 'American electric vehicle and clean energy company', 11600), p('Nikola Tesla', 'Engineer and inventor', 32000), p('Tesla Model Y', 'Electric compact crossover', 5300)], 'tesla', bmw).title, 'Tesla, Inc.');
  assert.equal(kindred([p('Ford (crossing)', 'Shallow place in a river', 900), p('Ford Motor Company', 'American automobile manufacturer', 9000)], 'ford', bmw).title, 'Ford Motor Company');
  assert.equal(kindred([p('Amazon River', 'Major river in South America', 6300)], 'amazon', p('Nile', 'Major river in Africa', 9400), p('Amazon (company)', 'American technology company', 32500)).title, 'Amazon River', 'the numbers of a week in December 2026');
  assert.equal(kindred([p('Puma (tank)', 'Infantry fighting machine', 9000), p('Puma (genus)', 'Genus of the cat family', 900)], 'puma', p('Jaguar', 'Large cat of the Americas')).title, 'Puma (genus)', 'the same kind counts more than being read more');
});
test('what else a name can mean: pages called just that, most read first', () => {
  const p = (title, read, about = 'Something') => ({ title, about, read }), l = [p('Delta (letter)', 50), p('Delta Air Lines', 900), p('Delta', 10, 'Topics referred to by the same term'), p('Delta blues', 800), p('Delta F.C.', 70), p('Delta Air Lines', 900), p('Delta Inc.', 60), p('Delta (rocket)', 40)];
  assert.deepEqual(besides(l, 'delta', p('Delta Inc.', 60)), ['Delta Air Lines', 'Delta F.C.', 'Delta (letter)']); assert.deepEqual(besides([p('Vitamin C', 5), p('Company', 5)], 'vitamin', null), [], 'a letter is part of a name'); assert.deepEqual(besides([p('Company', 5)], 'company', null), ['Company']);
});
test('when both names were read wrongly, the two pages that belong together are taken', () => {
  const p = (title, about, read = 100) => ({ title, about, read }), oracle = p('Oracle', 'Provider of prophecies', 1500), sap = p('Sap', 'Fluid in plants', 400), A = [oracle, p('Oracle Corporation', 'American software company', 6000), p('Oracle Park', 'Baseball stadium', 2000)], B = [sap, p('SAP', 'German software company', 5000), p('Sap green', 'Color', 50)];
  assert.deepEqual(pairUp(A, B, ['oracle', 'sap'], [oracle, sap]).map(x => x.title), ['Oracle Corporation', 'SAP']); assert.deepEqual(pairUp(A, B, ['oracle', 'sap']).map(x => x.title), ['Oracle Corporation', 'SAP'], 'also when neither name leads to a page');
  assert.equal(pairUp(A, [sap, p('Sap green', 'Color', 5000)], ['oracle', 'sap'], [oracle, sap]), null, 'nothing in common, nothing changes'); assert.equal(pairUp(A, [sap, p('SAP', 'German software company', 30)], ['oracle', 'sap'], [oracle, sap]), null, 'a page that is hardly read is not what was meant'); assert.equal(pairUp([oracle, p('Oracle Singer', 'American singer', 5000)], [sap, p('Sap Star', 'Dutch singer', 5000)], ['oracle', 'sap'], [oracle, sap]), null, 'two longer names do not take the place of two pages with exactly these names');
});
