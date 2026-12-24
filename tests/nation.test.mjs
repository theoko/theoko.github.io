// The numbers of the World Bank about countries. The rows here are made up, in the shape of the real answers.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { MEASURES, amount, answerNation, answerRank, askFor, nation, rows } from '../tsearch/nation.js'; import { instant } from '../tsearch/instant.js';

const row = (id, date, value) => ({ indicator: { id: 'X' }, country: { id, value: id }, date: String(date), value }), T = '2026-12-24';
test('which number of which country a search asks for', () => {
  for (const [q, id, code, year = 0] of [['unemployment in greece', 'SL.UEM.TOTL.ZS', 'GR'], ['What is the unemployment rate in Spain?', 'SL.UEM.TOTL.ZS', 'ES'], ['πόση ανεργία έχει η Ελλάδα;', 'SL.UEM.TOTL.ZS', 'GR'], ['πληθωρισμός Ισπανίας 2022', 'FP.CPI.TOTL.ZG', 'ES', 2022], ['greece inflation rate 2023', 'FP.CPI.TOTL.ZG', 'GR', 2023], ['inflation in the eurozone', 'FP.CPI.TOTL.ZG', 'XC'], ['literacy in the world', 'SE.ADT.LITR.ZS', '1W'], ['κατά κεφαλήν ΑΕΠ Ελλάδας', 'NY.GDP.PCAP.CD', 'GR'], ['Greece’s birth rate', 'SP.DYN.CBRT.IN', 'GR'], ['youth unemployment in italy', 'SL.UEM.1524.ZS', 'IT'], ['population density of greece', 'EN.POP.DNST', 'GR'], ['murder rate in the us', 'VC.IHR.PSRC.P5', 'US']]) assert.deepEqual(nation(q) && [nation(q).id, nation(q).code, nation(q).year], [id, code, year], q);
  for (const [q, id, rank, among] of [['country with the highest unemployment', 'SL.UEM.TOTL.ZS', 'top', 'world'], ['ποια χώρα έχει τον υψηλότερο πληθωρισμό στην Ευρώπη', 'FP.CPI.TOTL.ZG', 'top', 'europe'], ['χώρες με τους λιγότερους γιατρούς', 'SH.MED.PHYS.ZS', 'low', 'world'], ['lowest birth rate in the world', 'SP.DYN.CBRT.IN', 'low', 'world'], ['countries by gdp per capita', 'NY.GDP.PCAP.CD', 'top', 'world'], ['unemployment by country', 'SL.UEM.TOTL.ZS', 'top', 'world']]) assert.deepEqual(nation(q), { id, rank, among, el: /[α-ω]/i.test(q) }, q);
});
test('a page, a town or a word alone is no question about a country', () => {
  for (const q of ['inflation', 'unemployment', 'cosmic inflation', 'death in venice', 'birth in greece', 'forest in germany', 'density of iron', 'doctors in athens', 'greek inflation', 'ανεργία', 'country with the highest poverty', 'population of greece', 'gdp of greece', 'highest mountain in the world', 'inflation in 2022']) assert.equal(nation(q), null, q);
  assert.equal(instant('unemployment in greece', T).kind, 'nation'); assert.notEqual(instant('country with the highest population', T)?.kind, 'nation');
});
test('the number, the ten years before, and Europe and the world beside it', () => {
  const q = nation('unemployment in greece'), json = [{ page: 1 }, [row('GR', 2015, 24.92), row('GR', 2025, 8.94), row('EU', 2025, 5.94), row('1W', 2024, 4.9), row('GR', 2024, null)]], a = answerNation(q, rows(json), 2026);
  assert.match(askFor(q), /^https:\/\/api\.worldbank\.org\/v2\/country\/GR;EU;1W\/indicator\/SL\.UEM\.TOTL\.ZS\?format=json&per_page=400&mrnev=11$/); assert.equal(a.ask, 'Unemployment, Greece'); assert.equal(a.answer, '8.9%'); assert.equal(a.year, 2025); assert.match(a.lines.join(' '), /in 2015: 24\.9%\. European Union 5\.9%, World 4\.9% \(2024\)\./);
  const el = answerNation({ ...q, el: true }, rows(json), 2026); assert.equal(el.ask, 'Ανεργία, Ελλάδα'); assert.equal(el.answer, '8,9%'); assert.match(answerNation(q, rows([{}, [row('GR', 2009, 93.9)]]), 2026).lines.at(-1), /newest number .* from 2009/); assert.equal(answerNation(q, rows([{}, null]), 2026), null);
  assert.match(askFor(nation('πληθωρισμός Ισπανίας 2022')), /ES;EU;1W.*date=2022$/); assert.match(askFor(nation('poverty in greece')), /country\/GR\/indicator/, 'the lines of poverty differ, so nothing stands beside them'); assert.throws(() => rows([{ message: [{ id: '120' }] }])); assert.throws(() => rows({}));
});
test('the first countries, without groups of countries and without old numbers', () => {
  const list = rows([{}, [row('1W', 2025, 99), row('ZG', 2025, 98), row('GR', 2025, 9), row('ES', 2025, 10.4), row('IT', 2025, 6), row('FR', 2024, 7), row('DE', 2025, 3.7), row('SE', 2025, 8), row('PT', 2012, 60)]]), a = answerRank(nation('country with the highest unemployment'), list);
  assert.deepEqual(a.list.map(r => r.code), ['ES', 'GR', 'SE', 'FR', 'IT']); assert.equal(a.of, 6); assert.equal(answerRank(nation('χώρες με τη μικρότερη ανεργία'), list).list[0].name, 'Γερμανία'); assert.equal(answerRank(nation('country with the highest unemployment'), list.slice(0, 3)), null); assert.match(a.ask, /highest in the world/);
});
test('numbers with their units, in both languages', () => {
  const u = id => MEASURES[id].unit; assert.equal(amount(27063.66, u('NY.GDP.PCAP.CD')), '$27,064'); assert.equal(amount(27063.66, u('NY.GDP.PCAP.CD'), true), '27.064 δολάρια'); assert.equal(amount(1.24, u('SP.DYN.TFRT.IN')), '1.24'); assert.equal(amount(2.99, u('MS.MIL.XPND.GD.ZS')), '2.99% of GDP'); assert.equal(amount(-0.04, '%'), '-0.04%'); assert.equal(amount(6.58, u('SH.MED.PHYS.ZS'), true), '6,58 ανά 1.000 κατοίκους');
});
