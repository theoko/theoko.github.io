import test from 'node:test'; import assert from 'node:assert/strict';
import { ecbIn, fedIn, interest } from '../tsearch/interest.js'; import { gold, OUNCE, SOVEREIGN } from '../tsearch/gold.js'; import { answerWage, rankWage, wage, wagesIn, FOURTEEN, NONE } from '../tsearch/wage.js'; import { services } from '../tsearch/services.js'; import { instant } from '../tsearch/instant.js'; import { asked } from '../tsearch/facts.js'; import { placeIn } from '../tsearch/place.js';

const day = '2026-12-24', kind = q => instant(q, day)?.kind;
test('a search about interest rates names the bank it means', () => {
  const who = q => interest(q)?.who.join('+');
  for (const q of ['ecb interest rate', 'επιτόκιο ΕΚΤ', 'επιτόκια ΕΚΤ σήμερα', 'ποιο είναι το επιτόκιο της ΕΚΤ;', 'euro area interest rate', 'deposit facility rate']) assert.equal(who(q), 'ecb', q);
  for (const q of ['fed rate', 'federal funds rate', 'What is the current fed rate?', 'US interest rate', 'επιτόκιο Fed', 'επιτόκια ΗΠΑ']) assert.equal(who(q), 'fed', q);
  for (const q of ['interest rates', 'interest rates today', 'επιτόκια']) assert.equal(who(q), 'ecb+fed', q);
  for (const q of ['fed rate cut', 'mortgage rates', 'επιτόκια στεγαστικών', 'interest rates greece', 'interest rate', 'επιτόκιο', 'rates', 'euro rate', 'heart rate', 'interest']) assert.equal(interest(q), null, q);
  assert.equal(kind('επιτόκια ΕΚΤ σήμερα'), 'interest'); assert.equal(kind('when is the next fed rate decision'), 'release'); assert.equal(kind('ecb rate decision today'), 'release');
});
test('the answers of the two banks', () => {
  const values = l => l.map(id => ({ id })), json = { dataSets: [{ series: { '0:0': { observations: { 0: [1], 1: [1.25], 2: [1.5] } }, '0:1': { observations: { 0: [1.15], 1: [1.4], 2: [1.65] } } } }], structure: { dimensions: { series: [{ id: 'FREQ', values: values(['B']) }, { id: 'PROVIDER_FM_ID', values: values(['DFR', 'MRR_FR']) }], observation: [{ values: values(['2026-01-10', '2026-06-10', '2026-12-30']) }] } } };
  assert.deepEqual(ecbIn(json, day), { DFR: { now: 1.25, since: '2026-06-10', before: 1, soon: [1.5, '2026-12-30'] }, MRR_FR: { now: 1.4, since: '2026-06-10', before: 1.15, soon: [1.65, '2026-12-30'] } }); assert.equal(ecbIn(json, '2027-01-02').DFR.now, 1.5); assert.equal(ecbIn(json, '2027-01-02').DFR.soon, null); assert.equal(ecbIn({}, day), null); assert.equal(ecbIn(json, '2020-01-01'), null);
  const row = (effectiveDate, targetRateFrom, targetRateTo, percentRate) => ({ effectiveDate, type: 'EFFR', targetRateFrom, targetRateTo, percentRate }), l = [row('2026-12-21', 2, 2.25, 2.1), row('2026-12-22', 2, 2.25, 2.12), row('2026-12-10', 1.75, 2, 1.9)];
  assert.deepEqual(fedIn({ refRates: l }), { from: 2, to: 2.25, since: '2026-12-21', before: [1.75, 2], rate: 2.12, day: '2026-12-22' }); assert.equal(fedIn({ refRates: l.slice(0, 2) }).since, '', 'older than the list'); assert.equal(fedIn({}), null);
});
test('how much gold a search asks about', () => {
  const g = q => { const x = gold(q); return x && [x.kind, x.v, x.unit, x.karat, x.to].join(' '); };
  assert.equal(g('gold price'), 'gold 1 ounce 24 '); assert.equal(g('τιμή χρυσού ανά γραμμάριο'), 'gold 1 gram 24 '); assert.equal(g('18k gold price'), 'gold 1 gram 18 '); assert.equal(g('τιμή χρυσού 14 καράτια το γραμμάριο'), 'gold 1 gram 14 '); assert.equal(g('10 grams of gold in euros'), 'gold 10 gram 24 EUR'); assert.equal(g('πόσο κάνει η χρυσή λίρα;'), 'sovereign 1 coin 22 '); assert.equal(g('5 χρυσές λίρες σε ευρώ'), 'sovereign 5 coin 22 EUR');
  for (const q of ['gold', 'χρυσός', 'gold medal', 'gold fish price', 'white gold price', 'gold in chile', 'χρυσή λίρα', 'τιμή λίρας Αγγλίας']) assert.equal(gold(q), null, q);
  assert.ok(Math.abs(SOVEREIGN - 7.3224) < 1e-3); assert.equal(gold('gold price').grams, OUNCE); assert.equal(gold('2 kg of gold in dollars').grams, 2000); assert.equal(kind('τιμή χρυσής λίρας σήμερα'), 'gold'); assert.equal(kind('bitcoin price'), 'coin');
  for (const q of ['2 grams of 18 karat gold in euros', '2 χρυσές λίρες σε δολάρια', '1 ουγκιές χρυσού 24 καρατίων σε δολάρια', '1.5 ounces of 24 karat gold in dollars']) assert.ok(gold(q), `the button of the card asks "${q}"`);
});
const index = l => ({ category: { index: Object.fromEntries(l.map((k, i) => [k, i])) } });
const geo = ['BE', 'EL', 'IT', 'PL'], stat = { id: ['freq', 'currency', 'geo', 'time'], size: [1, 2, 4, 3], dimension: { currency: index(['EUR', 'NAC']), geo: index(geo), time: index(['2025-S2', '2026-S1', '2026-S2']) }, value: { 0: 2000, 1: 2000, 2: 2000, 3: 700, 4: 700, 5: 1400, 9: 900, 10: 950, 11: 1000, 12: 2000, 13: 2000, 14: 2000, 15: 700, 16: 700, 17: 1400, 21: 4000, 22: 4100, 23: 4200 } };
test('the minimum wage of a country, and of Greece when a Greek search names none', () => {
  const w = q => { const x = wage(q, day); return x && (x.rank ? 'rank' : x.code + (x.home ? ' home' : '')); };
  assert.equal(w('κατώτατος μισθός'), 'GR home'); assert.equal(w('πόσος είναι ο βασικός μισθός στην Ελλάδα;'), 'GR'); assert.equal(w('minimum wage in Germany'), 'DE'); assert.equal(w('us minimum wage'), 'US'); assert.equal(w('κατώτατος μισθός ανά χώρα'), 'rank'); assert.equal(w('highest minimum wage in europe'), 'rank'); assert.equal(w('κατώτατος μισθός 2026'), 'GR home');
  for (const q of ['minimum wage', 'minimum wage california', 'minimum wage uk', 'minimum wage increase', 'αύξηση κατώτατου μισθού', 'μισθός', 'κατώτατος μισθός 2020', 'κατώτατος μισθός 2027']) assert.equal(w(q), null, q);
  const data = wagesIn(stat), gr = answerWage({ code: 'GR', el: true }, data); assert.equal(gr.answer, 'περίπου 1.200 €', 'fourteen payments'); assert.ok(gr.lines[0].includes('1.400 €')); assert.ok(gr.lines.some(l => l.includes('600 €')), 'a year before, July with July'); assert.equal(gr.when, 'Ιούλιος 2026');
  const pl = answerWage({ code: 'PL', el: false }, data); assert.equal(pl.answer, '€1,000'); assert.ok(pl.lines.some(l => l.includes('4,200 PLN'))); assert.ok(pl.lines.some(l => l.startsWith('Place 3 of the 3'))); assert.equal(answerWage({ code: 'IT', el: false }, data).answer, 'No single minimum wage'); assert.equal(answerWage({ code: 'US', el: false }, data), null);
  assert.deepEqual(rankWage({ el: false }, data).list.map(x => x.code), ['BE', 'GR', 'PL']); assert.throws(() => wagesIn({})); assert.ok(!FOURTEEN.some(c => NONE.includes(c)));
});
test('official services by name, with a town and without one', () => {
  const s = q => services(q)?.name[0]; assert.match(s('εφημερεύοντα φαρμακεία σήμερα'), /^Pharmacies/); assert.match(s('pharmacy on duty'), /^Pharmacies/); assert.match(s('τιμή βενζίνης'), /^Fuel/); assert.match(s('taxisnet'), /tax office/); assert.match(s('ESTA'), /^ESTA/); assert.match(s('πώς βρίσκω τον ΑΜΚΑ μου'), /^AMKA/);
  assert.equal(services('εφημερεύοντα φαρμακεία Πάτρα').links[0][0], 'https://www.vrisko.gr/efimeries-farmakeion/'); assert.equal(services('εφημερεύοντα φαρμακεία Αθήνα').links[0][0], 'https://fsa-efimeries.gr/'); assert.equal(services('taxisnet').el, true);
  for (const q of ['pharmacy', 'φαρμακείο', 'hospital', 'passport', 'gas prices', 'νοσοκομείο', 'ραντεβού', 'διαβατήριο', 'festa']) assert.equal(services(q), null, q); for (const q of ['taxisnet', 'τιμές καυσίμων', 'έκδοση διαβατηρίου']) for (const [href] of services(q).links) assert.match(href, /^https:\/\//);
});
test('Greek searches without a country are about Greece', () => {
  assert.deepEqual(['πόσο είναι ο πληθωρισμός', 'ανεργία 2015', 'πληθωρισμός Ισπανίας'].map(q => { const v = instant(q, day); return [v.code, v.year, !!v.home]; }), [['GR', 0, true], ['GR', 2015, true], ['ES', 0, false]]); assert.equal(instant('inflation', day), null); assert.equal(instant('πληθωρισμός', day), null, 'the name of a page'); assert.equal(kind('ποσοστό ανεργίας'), 'nation');
  assert.deepEqual([asked('πόσο είναι ο ΦΠΑ;'), asked('πόσο είναι το ΦΠΑ στην Ισπανία')].map(a => a.name.replace(/^στην /, '')), ['Ελλάδα', 'Ισπανία']); assert.equal(asked('ΦΠΑ'), null, 'the word by itself asks what it is');
});
test('an amount at the end, and "ποια είναι η ρίζα"', () => {
  assert.equal(instant('fahrenheit to celsius 100', day).to, instant('100 fahrenheit to celsius', day).to); assert.equal(instant('usd to eur 50', day).v, 50); assert.equal(instant('flight to london 2027', day), null); assert.equal(instant('ποια είναι η ρίζα του 144', day).shown, '12'); assert.equal(instant('ποιο είναι το 15% του 80', day).shown, '12');
});
test('a page about a town, with the country that only its description names', () => {
  const page = (title, description, coordinates) => placeIn({ query: { pages: [{ title, description, coordinates }] } }, title), at = (type, country) => [{ lat: 1, lon: 2, type, country }];
  const p = page('Patras', 'City in Peloponnese, Greece', at(null, null)); assert.deepEqual([p.town, p.country_code, p.country], [true, 'GR', 'Greece']); assert.equal(page('Santorini', 'Island in Greece', at('isle', 'GR')).town, true); assert.equal(page('Κρήτη', 'νησί της Ελλάδας', at('', '')).town, true);
  assert.equal(page('Apple Park', 'Headquarters of Apple Inc.', at('landmark', 'US')).town, false); assert.equal(page('Boston City Hall', 'City hall of Boston, Massachusetts', at('', 'US')).town, false); assert.equal(page('Bridge', 'Structure built to span physical obstacles'), null);
});
