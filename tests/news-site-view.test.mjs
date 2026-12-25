// One site of Greece News Sites by itself and next to others, and the same question in tSearch and from an assistant. The list is made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { ranked } from '../greece-news-sites/logic.js';
import { MOST, byMonth, find, flat, higher, near, picksOf, spread, standing, stretches, versus } from '../greece-news-sites/site.js';
import { shares, span, steps, yearly } from '../greece-news-sites/view.js';
import { answerPress, press } from '../tsearch/press.js'; import { pressTools } from '../tsearch/ask-press.js';

const months = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'], site = (domain, name, codes, world = 0) => [domain, name, 0, 's', codes, world];
const DATA = { updated: '2026-12-24T04:40Z', rules: 3, month: '2026-11', months, world: true, sites: [
  site('alphamade.gr', 'I Alphamade', '111111', 1), site('betamade.gr', 'Beta Made', '111111', 2), site('gammamade.gr', 'Gamma Made', '111111', 2), site('deltatv.gr', 'Delta Station', '221111'), site('chaniamade.gr', 'Chania Made', '332222'), site('chanialast.gr', 'Chania Last', '2?0033'), site('rethymnomade.gr', 'Rethymno Made', '444444'), site('sportmade.gr', 'Sport Made', '333333'), site('sportless.gr', 'Sport Less', '555555'), site('twins.gr', 'Twins', '666666'), site('twins.com', 'Twins International', '777777'),
] }, rows = ranked(DATA), at = d => rows.find(r => r.domain === d);

test('a site is found by its address or its name, in Greek letters too', () => {
  const d = t => find(rows, t)?.domain; for (const [t, want] of [['betamade.gr', 'betamade.gr'], ['https://www.betamade.gr/politics', 'betamade.gr'], ['Beta Made', 'betamade.gr'], ['βετα μαντε', undefined], ['η Αλφαμαντε', undefined], ['alphamade', 'alphamade.gr'], ['the beta made', 'betamade.gr'], ['το betamade.gr', 'betamade.gr'], ['delta', 'deltatv.gr'], ['Twins', 'twins.gr'], ['twins international', 'twins.com'], ['made', undefined], ['nothing.gr', undefined], ['', undefined], ['b', undefined]]) assert.equal(d(t), want, t);
  assert.deepEqual(['Η Καθημερινή', 'Χανιώτικα Νέα', 'haniotika-nea', 'Το Βήμα', 'Αυγή', 'Ναυτεμπορική', 'Ελεύθερος'].map(flat), ['ikathimerini', 'haniotikanea', 'haniotikanea', 'tovima', 'avgi', 'naftemporiki', 'eleftheros']);
});
test('the sites in an address: known ones, once, and no more than fit', () => { const p = t => picksOf(rows, t).map(r => r.domain); assert.deepEqual(p('betamade.gr,nothing.gr,www.betamade.gr,twins.gr'), ['betamade.gr', 'twins.gr']); assert.deepEqual(p(null), []); assert.equal(p(rows.map(r => r.domain).join(',')).length, MOST); });
test('months as stretches in one group, the newest first; a month that was not read stands by itself', () => {
  assert.deepEqual(stretches('2?0033', months), [{ group: 3, from: '2026-10', to: '2026-11', n: 2 }, { group: 0, from: '2026-08', to: '2026-09', n: 2 }, { group: null, from: '2026-07', to: '2026-07', n: 1 }, { group: 2, from: '2026-06', to: '2026-06', n: 1 }]);
  assert.deepEqual(spread('2?0033'), [[2, 1], [3, 2], [0, 2]]); assert.deepEqual(spread('????'), []); assert.deepEqual(byMonth([at('chanialast.gr'), at('betamade.gr')], months).slice(3), [{ month: '2026-08', groups: [0, 1] }, { month: '2026-07', groups: [null, 1] }, { month: '2026-06', groups: [2, 1] }]);
});
test('where a site stands: among all, in its region, its place and its subject', () => {
  assert.deepEqual(standing(rows, at('gammamade.gr')), [{ of: '', n: 2, all: 11, same: 1 }]); assert.deepEqual(standing(rows, at('chanialast.gr')).map(s => [s.of, s.n, s.all]), [['', 8, 11], ['Crete', 3, 3], ['Chania', 2, 2]]); assert.deepEqual(standing(rows, at('sportless.gr')).map(s => [s.of, s.n, s.all]), [['', 9, 11], ['Sport', 2, 2]]);
  const ds = d => { const n = near(rows, at(d), 3); return [n.why, ...n.list.map(r => r.domain)]; }; assert.deepEqual(ds('chaniamade.gr'), ['Crete', 'rethymnomade.gr', 'chanialast.gr'], 'one site in the place is too few'); assert.deepEqual(ds('betamade.gr'), ['', 'alphamade.gr', 'gammamade.gr', 'deltatv.gr']);
});
test('two sites, month by month, and a month that was not read does not count', () => {
  assert.deepEqual(versus(at('chaniamade.gr'), at('chanialast.gr')), { over: 4, under: 1, same: 0, read: 5 }); assert.equal(higher(at('gammamade.gr'), at('alphamade.gr')).domain, 'alphamade.gr'); assert.equal(higher(at('gammamade.gr'), at('betamade.gr')), null);
});
test('the names on their lines: one step for the same numbers, with its ranks in the whole list, and smaller from step to step', () => {
  const share = shares(rows), l = steps(rows, share), some = steps(rows.filter(r => r.region === 'Crete'), share); assert.deepEqual(l.slice(0, 3).map(s => [s.at, s.sites.map(r => r.domain)]), [['1', ['alphamade.gr']], ['2 to 3', ['betamade.gr', 'gammamade.gr']], ['4', ['deltatv.gr']]]); assert.deepEqual(l.flatMap(s => s.sites), rows, 'nobody is left out');
  assert.ok(l.every((s, i) => !i || s.size < l[i - 1].size)); assert.equal(l[0].size, 1); assert.deepEqual(some.map(s => s.at), ['5', '7', '8'], 'the rank among all'); assert.equal(some[0].size, 1, 'the first of those that are shown is the largest'); assert.deepEqual(steps([], share), []);
  const many = ranked({ month: '2026-11', months: ['2026-11'], sites: Array.from({ length: 200 }, (_, i) => site(`made${i}.gr`, `Made ${i}`, i < 50 ? '1' : i < 90 ? '2' : '3')) }), big = steps(many, shares(many)); assert.deepEqual(big.map(s => [s.at, s.sites.length]), [['1 to 50', 50], ['51 to 90', 40]], 'a step is never cut'); assert.ok(big[0].size < 0.6, 'fifty names do not stand in the largest letters'); const down = steps(many, new Map(), 999), odd = steps(ranked({ month: '2026-11', months: ['2026-11'], sites: [[2, 1], [28, 2], [29, 3], [5, 4]].flatMap(([n, g]) => Array.from({ length: n }, (_, i) => site(`odd${g}n${i}.gr`, `Odd ${i}`, String(g)))) }), new Map()); assert.deepEqual(odd.map(s => s.sites.length), [2, 28, 29, 5]); for (const x of [down, odd]) assert.ok(x.every((s, i) => !i || s.size < x[i - 1].size), 'a step is never larger than the one before it'); assert.deepEqual([span(3, 12), span(1200, 1), span(1, 1500)], ['3 to 14', '1,200', '1 to 1,500']);
});
test('what a year did to one site, in words', () => {
  const say = codes => yearly({ codes, rank: 1 }); assert.equal(say('444' + '3'.repeat(9) + '222'), 'Up 2 groups in a year.'); assert.equal(say('111' + '1'.repeat(9) + '222'), 'Down 1 group in a year.'); assert.equal(say('111' + '3'.repeat(9) + '112'), 'About the same as a year ago.'); assert.equal(say('000' + '0'.repeat(9) + '333'), 'It was not in the report a year ago.');
  for (const c of ['1', '1'.repeat(14), '1?1' + '1'.repeat(12), '1'.repeat(14) + '?', '0'.repeat(15), '000' + '0'.repeat(9) + '030']) assert.equal(say(c), '', c);
});
test('tSearch: which of two is opened more, and one site by its name', () => {
  const ask = q => { const v = press(q); assert.ok(v, q); return answerPress(v, DATA); };
  for (const q of ['alphamade.gr vs betamade.gr', 'is beta made more popular than alphamade', 'which site is more popular, alphamade or beta made?', 'Beta Made or alphamade which is more visited', 'betamade.gr ή alphamade.gr', 'ποιο είναι πιο δημοφιλές, το alphamade ή το beta made;', 'ποιο ανοίγει περισσότερο, το betamade.gr ή το alphamade.gr', 'είναι το beta made πιο δημοφιλές από το alphamade']) { const a = ask(q); assert.equal(a.answer, 'I Alphamade', q); assert.deepEqual(a.sites, ['alphamade.gr', 'betamade.gr'], q); assert.match(a.lines.join(' '), /top 1,000, and top 5,000|πρώτα 1\.000 και πρώτα 5\.000/, q); }
  assert.match(ask('betamade.gr vs gammamade.gr').answer, /does not tell them apart/); assert.match(ask('betamade.gr vs gammamade.gr').lines.join(' '), /Both are number 2/); assert.match(ask('chaniamade.gr vs chanialast.gr').lines[0], /^Of 5 months, Chania Made was in the higher group in 4, Chania Last in 1, and 0/);
  assert.match(ask('ποια εφημερίδα διαβάζεται περισσότερο, η beta made ή η alphamade').lines.join(' '), /όχι πόσα φύλλα/); assert.equal(ask('how popular is the newspaper Beta Made').site, 'betamade.gr'); assert.equal(ask('πόσο δημοφιλής είναι η εφημερίδα beta made').site, 'betamade.gr');
  for (const q of ['is python more popular than java', 'how popular is python site', 'apple.com vs google.com', 'alphamade.gr vs alphamade']) { const v = press(q); if (v) assert.equal(answerPress(v, DATA), null, q); } for (const q of ['nba vs nfl', 'alphamade vs betamade', 'more popular than', 'how popular', 'popular names in Greece', 'Athens or Sparta']) assert.notEqual(press(q)?.ask, 'two', q);
});
test('the tool for an assistant compares two sites and says when the list has not both', async () => {
  const tool = pressTools(async () => DATA).greek_news_sites;
  assert.match(await tool({ site: 'Beta Made', against: 'alphamade.gr' }), /I Alphamade[\s\S]*worldwide report tells them apart/); assert.match(await tool({ site: 'beta made' }), /^Beta Made, betamade\.gr: In the top 1,000/); await assert.rejects(tool({ site: 'betamade.gr', against: 'nothing.gr' }), /does not have both/); await assert.rejects(tool({ against: 'betamade.gr' }), /first site/);
});
