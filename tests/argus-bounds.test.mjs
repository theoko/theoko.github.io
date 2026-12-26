import test from 'node:test'; import assert from 'node:assert/strict';
import { between, byline, dayOf, nameIn, outside } from '../argus/bounds.js'; import { SOURCES, asks, idle, itemOf, run, score, ways } from '../argus/engine.js'; import { EMPTY, cleared, fromForm, narrowed, read, span, still, toToml, trouble } from '../argus/manifest.js'; import { flatOf, heard, understood } from '../argus/sentence.js'; import { mend, why } from '../argus/missed.js'; import { when } from '../argus/past.js'; import { asker } from '../argus/ask.js';

// Every name here is made up.
const now = new Date('2026-12-26T12:00:00Z'), M = (o = {}) => ({ ...EMPTY, name: 'lamps', phrases: ['paper lamp'], ...o }), url = (id, m, q = 'paper lamp') => decodeURIComponent(SOURCES[id].url(q, 25, m.days, 'en', m)), said = s => { const u = understood(s); return u && [u.phrases.join(' + '), u.by || '', u.start || '', u.until || ''].join(' | '); };

test('days: a sentence says between which two days to look', () => {
  for (const [s, start, until, rest] of [['papers on sleep from 2015 to 2018', '2015-01-01', '2018-12-31', /^papers on sleep\s*$/], ['papers about sleep between 2015 and 2018', '2015-01-01', '2018-12-31', /^papers about sleep\s*$/], ['papers on sleep before 2016', undefined, '2015-12-31', /sleep/], ['άρθρα για τον ύπνο από το 2010 έως το 2015', '2010-01-01', '2015-12-31', /ύπνο/]]) { const b = between(s, flatOf, now); assert.ok(b, s); assert.equal(b.start || undefined, start, s); assert.equal(b.until, until, s); assert.match(b.rest, rest, s); }
  for (const s of ['blade runner 2049', '1984', 'windows 95 to 98', 'office 2016 vs 2019', 'έρευνες για το ελαιόλαδο από το 2020']) assert.equal(between(s, flatOf, now), null, s);
});
test('days: the last day of a year, half a date, and days that do not exist', () => {
  assert.equal(dayOf('2015'), '2015-01-01'); assert.equal(dayOf('2015', true), '2015-12-31'); assert.equal(dayOf('2024-02', true), '2024-02-29'); for (const v of ['2023-02-30', '1500', '2015-13', 'soon', '']) assert.equal(dayOf(v), null, v);
  assert.equal(outside('2015', { from: '2015-06-01' }), false, 'a paper that has only a year may be from that half'); assert.equal(outside('2014', { from: '2015-06-01' }), true); assert.equal(outside('2018-12-31', { until: '2018-12-31' }), false); assert.equal(outside('2019-01-01', { until: '2018-12-31' }), true); assert.equal(outside('', { until: '2018-12-31' }), false);
});
test('author: a sentence names who wrote it, and an ordinary "by" stays a phrase', () => {
  for (const [s, want] of [['papers by Ada Sample', ' | Ada Sample |  | '], ['papers by Ada Sample on paper lamps', 'paper lamps | Ada Sample |  | '], ['papers on paper lamps by Ada Sample from 2015 to 2018', 'paper lamps | Ada Sample | 2015-01-01 | 2018-12-31'], ['repos by adasample', ' | @adasample |  | ']]) assert.equal(said(s), want, s);
  for (const s of ['stand by me', 'step by step', 'Guernica by Picasso']) assert.ok(!understood(s)?.by, s);
  const u = understood('papers by Ada Sample'); assert.deepEqual(u.sources, ['openalex', 'crossref']); assert.equal(u.days, 20000); assert.match(heard(u), /everything by Ada Sample in papers from all years\. Two people can have the same name\./); assert.deepEqual(understood('repos by adasample').sources, ['github']); assert.equal(byline('news by the sea', flatOf), null);
});
test('author: "A. Sample" is Ada Sample, "Amos Sample" is not', () => {
  for (const n of ['Ada Sample', 'A. Sample', 'Sample, Ada', 'Ada B. Sample', 'ADA SAMPLE']) assert.ok(nameIn([n], 'Ada Sample'), n); for (const n of ['Amos Sample', 'Ada Samples', 'Sample', 'Ada']) assert.ok(!nameIn([n], 'Ada Sample'), n);
  assert.ok(nameIn(['Sampletown Lamp Institute, Sampletown'], 'Sampletown Lamp Institute')); assert.ok(nameIn(['adasample.bsky.social'], '@adasample')); assert.ok(nameIn(['AdaSample'], '@adasample')); assert.ok(!nameIn(['adasample2'], '@adasample')); assert.ok(!nameIn(undefined, 'Ada Sample'));
});
test('sources: each one is asked for the name and the days in its own way, and nothing changes without them', () => {
  const m = M({ by: 'Ada Sample', from: '2015-01-01', until: '2018-12-31' }), a = M({ by: '@adasample', from: '2015-01-01', until: '2018-12-31' });
  assert.match(url('openalex', m), /raw_author_name\.search:"Ada Sample",from_publication_date:2015-01-01,to_publication_date:2018-12-31/); assert.match(url('crossref', m), /query\.author=Ada Sample.*from-pub-date:2015-01-01,until-pub-date:2018-12-31/); assert.match(url('archive', m), /creator:"Ada Sample".*\[2015-01-01 TO 2018-12-31\]/);
  assert.match(url('github', a), /user:adasample created:2015-01-01\.\.2018-12-31/); assert.match(url('hackernews', a), /tags=story,author_adasample.*created_at_i>\d+,created_at_i<1546300800/); assert.match(url('bluesky', a), /author=adasample/); assert.match(url('federalregister', M({ from: '2015-01-01', until: '2018-12-31' })), /\[gte\]=2015-01-01.*\[lte\]=2018-12-31/); assert.match(url('stackoverflow', M({ from: '2015-01-01', until: '2018-12-31' })), /todate=1546300799|todate=1546300800/);
  for (const id of Object.keys(SOURCES)) assert.doesNotMatch(url(id, M()), /undefined|NaN|Ada|author=|until|created:/, id); assert.match(url('github', M()), /pushed:>/);
  assert.deepEqual(ways('openalex', m).map(w => !!w.place), [false, true], 'first the person, then a place of that name'); assert.equal(ways('openalex', M({ by: 'University of Sampletown' })).length, 1); assert.equal(ways('crossref', m).length, 1); assert.match(url('openalex', ways('openalex', M({ by: 'Lampworks' }))[1]), /raw_affiliation_strings\.search:"Lampworks"/);
});
test('sources: one that cannot answer is not asked, and says why', () => {
  const m = M({ by: 'Ada Sample' }), a = M({ by: '@adasample' }), old = M({ from: '2015-01-01', until: '2018-12-31' });
  assert.deepEqual(Object.keys(SOURCES).filter(s => !idle(s, m)).sort(), ['archive', 'crossref', 'openalex']); assert.deepEqual(Object.keys(SOURCES).filter(s => !idle(s, a)).sort(), ['bluesky', 'github', 'hackernews']); assert.equal(idle('wikipedia', old), 'no dates'); assert.equal(idle('gdelt', old), 'last 3 months'); assert.ok(Object.keys(SOURCES).every(s => s === 'federalregister' || !idle(s, M())));
  assert.deepEqual(asks('wikipedia', old), []); assert.deepEqual(asks('openalex', M({ phrases: [], by: 'Ada Sample' })), ['']);
});
test('results: only what that person wrote in that time counts', () => {
  const m = M({ by: 'Ada Sample', from: '2015-01-01', until: '2018-12-31' }), x = (who, date = '2016-03-04') => itemOf({ title: 'A paper lamp', url: 'https://example.org/a', about: '', who, date }, 'openalex', m);
  assert.equal(x(['Amos Sample']), null); assert.equal(x(['Bo Example', 'A. Sample']).by, 'A. Sample'); assert.ok(score(x(['Ada Sample']), m, +now).score > 0); assert.equal(score(x(['Ada Sample'], '2020-03-04'), m, +now).score, 0); assert.ok(score(x(['Ada Sample'], '2016'), m, +now).score > 0);
  const g = itemOf({ title: 'sample/lamp', url: 'https://github.com/sample/lamp', about: 'A paper lamp', date: '2016-04-04T00:00:00Z' }, 'github', M({ until: '2018-12-31' })); assert.equal(when({ ...g, sources: ['github'] }), 'started Apr 4, 2016'); assert.equal(when({ date: '2016-04-04', sources: ['github'] }), 'updated Apr 4, 2016');
});
test('results: a source that is not asked shows its reason, and the others are asked once for each phrase', async () => {
  const asked = [], fetcher = async u => { asked.push(new URL(u).hostname); return { ok: true, status: 200, url: u, json: async () => ({ meta: { count: 1 }, results: [{ id: 'https://openalex.org/W1', title: 'A paper lamp', publication_date: '2016-03-04', cited_by_count: 3, authorships: [{ author: { display_name: 'Ada Sample' } }] }] }) }; };
  const r = await run(M({ by: 'Ada Sample', sources: ['openalex', 'wikipedia'] }), { fetcher, wait: async () => {} }); assert.deepEqual(asked, ['api.openalex.org']); assert.equal(r.results.length, 1); assert.equal(r.lanes.find(l => l.id === 'wikipedia').idle, 'no authors');
});
test('manifest: the name and the days are kept as text, and wrong ones are named', () => {
  const m = M({ by: 'Ada Sample', from: '2015-01-01', until: '2018-12-31' }), t = toToml(m), back = read(t); assert.match(t, /by = "Ada Sample"/); assert.match(t, /from = "2015-01-01"\nuntil = "2018-12-31"/); assert.ok(back.ok, back.problems?.join()); for (const k of ['by', 'from', 'until']) assert.equal(back.manifest[k], m[k]); assert.equal(toToml(back.manifest), t);
  assert.doesNotMatch(toToml(M()), /by =|from =|until =/); const old = read(toToml(M())).manifest; assert.deepEqual([old.by, old.from, old.until, old.days], ['', '', '', 365]); assert.equal(span(m), 'from 2015-01-01 to 2018-12-31'); assert.equal(narrowed(m), narrowed(M()) + 2);
  const y = read(t.replace('"2015-01-01"', '2015').replace('"2018-12-31"', '"2018"')).manifest; assert.deepEqual([y.from, y.until], ['2015-01-01', '2018-12-31'], 'a year alone is enough'); assert.match(read(t.replace('2015-01-01', '2015-02-31')).problems.join(), /limits\.from takes a day/); assert.match(read(t.replace('2015-01-01', '2019-02-01')).problems.join(), /lies after limits\.until/); assert.match(read(t.replace('2015-01-01', '2098-02-01').replace('2018-12-31', '2099-01-01')).problems.join(), /in the future/);
});
test('form: a name alone is enough, a new subject drops the old name, and a mistake is said', () => {
  const f = fromForm(EMPTY, { phrases: '', prefer: '', exclude: '', by: 'Ada Sample', sources: ['openalex'], days: '365', from: '', until: '' }); assert.equal(f.by, 'Ada Sample'); assert.equal(f.name, 'By Ada Sample'); assert.deepEqual(f.phrases, []); assert.equal(fromForm(EMPTY, { phrases: 'lamps', prefer: '', exclude: '', by: 'Ada Sample', sources: ['openalex'], days: '365' }).name, 'lamps by Ada Sample');
  const before = M({ by: 'Ada Sample', from: '2015-01-01', until: '2018-12-31' }), after = cleared({ ...before, phrases: ['coffee'] }, ['coffee'], before); assert.deepEqual([after.by, after.from, after.until, after.name], ['', '', '', 'coffee']); assert.equal(trouble(M()), ''); assert.match(trouble(M({ from: '2019-01-01', until: '2018-01-01' })), /comes after the last one/); assert.match(trouble(M({ from: '2027-01-01' }), '2026-12-26'), /has not come yet/); assert.match(trouble(M({ by: 'Ada Sample', sources: ['github'] })), /None of the chosen sources can look for Ada Sample/); assert.equal(trouble(M({ sources: [] })), 'Choose at least one source.');
  const u = understood('papers on paper lamps from 2015 to 2018'); assert.ok(still(u, { ...M(), phrases: u.phrases, sources: u.sources, days: u.days, from: '2015-01-01', until: '2018-12-31' })); assert.ok(!still(u, { ...M(), phrases: u.phrases, sources: u.sources, days: u.days }));
});
test('missed: a page from another time or by someone else is explained, and one press mends it', () => {
  const item = { title: 'A paper lamp', url: 'https://example.org/a', about: '', date: '2020-05-05', source: 'openalex', sources: ['openalex'], weight: 0, notes: [], who: ['Amos Sample'], raw: {} }, m = M({ by: 'Ada Sample', from: '2015-01-01', until: '2018-12-31' }), l = why(item, m, [], +now).reasons, at = k => l.find(x => x.k === k); assert.ok(at('until'), JSON.stringify(l)); assert.ok(at('by'));
  const fixed = [at('until'), at('by')].reduce((a, x) => ({ ...a, ...mend(a, x.fix) }), m); assert.equal(fixed.by, ''); assert.ok(!outside(item.date, fixed)); assert.ok(read(toToml(fixed)).ok);
});
test('Argus for Claude: a search takes a name and two days, and says which sources it left out', async () => {
  const fetcher = async u => ({ ok: true, status: 200, url: u, json: async () => ({ meta: { count: 1 }, results: [{ id: 'https://openalex.org/W1', title: 'A paper lamp', publication_date: '2016-03-04', cited_by_count: 3, authorships: [{ author: { display_name: 'Ada Sample' } }] }] }) }), s = await asker({ fetcher }).run('search', { by: 'Ada Sample', since: '2015-01-01', until: '2018-12-31', sources: ['openalex', 'wikipedia'] });
  assert.match(s, /^Asked 1 source for everything by Ada Sample, from 2015-01-01 to 2018-12-31, on /); assert.match(s, /from 2015-01-01 to 2018-12-31/); assert.match(s, /Wikipedia not asked, /); assert.match(s, /A paper lamp/);
});
