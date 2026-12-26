// The news (GDELT) and the US Federal Register in Argus. All headlines and records here are made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { ERRORS, SOURCES, asks, calls, get, itemOf, rest, run } from '../argus/engine.js';
import { headed } from '../assets/lib/gdelt.js'; import { EMPTY, narrowed, read, toToml, widened } from '../argus/manifest.js'; import { heard, understood } from '../argus/sentence.js'; import { pass } from '../argus/deep.js';
import { tally } from '../argus/learn.js'; import { deaf, silent, when } from '../argus/past.js'; import { asker } from '../argus/ask.js'; import { placeOf } from '../argus/missed.js';

const reply = (body, type = 'application/json') => ({ ok: true, status: 200, url: '', headers: new Headers({ 'content-type': type }), json: async () => JSON.parse(body), text: async () => body }), still = async () => {};
const article = (title, n = 1) => ({ url: `https://example.com/a/${n}`, title, seendate: '20261220T101500Z', domain: 'example.com', language: 'English', sourcecountry: 'Greece' });

test('the news is asked once for all phrases, in English and for three months at most', () => {
  const q = (...a) => new URL(SOURCES.gdelt.url(...a)).searchParams, one = q('paper lamp', 25, 365, 'en'), two = q(['paper lamp', 'desk’s "best" lamp'], 25, 7, 'en');
  assert.equal(one.get('query'), '"paper lamp" sourcelang:english'); assert.equal(two.get('query'), '("paper lamp" OR "desk\'s best lamp") sourcelang:english'); assert.deepEqual([one.get('timespan'), two.get('timespan'), one.get('format'), one.get('maxrecords')], ['90d', '7d', 'json', '125']); assert.equal(q('x', 200, 30).get('maxrecords'), '250');
});
test('headlines lose the spaces around their signs, and nothing else', () => {
  for (const [a, b] of [["Lamp ' s maker , at $ 5 . 50 a month ( so far )", "Lamp's maker, at $5.50 a month (so far)"], ['U . S . lamps grew 3 . 1 % : study', 'U.S. lamps grew 3.1%: study'], ["I don ' t know", "I don't know"], ['Open - source lamps', 'Open-source lamps'], ['A 10 , 000 step day', 'A 10,000 step day'], ['The 10 , then 20', 'The 10, then 20'], ['Lamps - the return', 'Lamps - the return'.replace(' - ', '-')], ['A plain headline, as it is: "yes"', 'A plain headline, as it is: "yes"'], ['', ''], [null, '']]) assert.equal(headed(a), b);
});
test('a headline that says the words fits, one that does not stays out, and its day is when it was seen', async () => {
  const body = JSON.stringify({ articles: [article('The paper lamp is back', 1), article('Something else entirely', 2)] }), m = { ...EMPTY, phrases: ['paper lamp'], sources: ['gdelt'] }, r = await run(m, { fetcher: async () => reply(body), wait: still });
  assert.deepEqual([r.lanes[0].found, r.results.length, r.results[0].title, r.results[0].date, r.results[0].about], [2, 1, 'The paper lamp is back', '2026-12-20', 'example.com, Greece']); assert.equal(when(r.results[0]), 'seen Dec 20, 2026');
  for (const none of ['{}', '{"articles":[]}']) { const x = await run(m, { fetcher: async () => reply(none), wait: still }); assert.deepEqual([x.lanes[0].found, x.lanes[0].errors], [0, []]); }
});
test('an answer in plain words says why, and JSON that calls itself text is still read', async () => {
  const at = 'https://api.gdeltproject.org/x', no = async (t, type = 'text/html; charset=utf-8') => get(at, { fetcher: async () => reply(t, type) });
  assert.deepEqual(await no('The specified phrase is too short.'), { ok: false, error: 'words' }); assert.deepEqual(await no('Something broke.'), { ok: false, error: 'bad_response' }); assert.deepEqual(await no('{"articles":[]}'), { ok: true, data: { articles: [] } }); assert.ok(ERRORS.words);
});
test('the news waits between two requests, and only the news', async () => {
  const now = Date.now(), host = 'api.gdeltproject.org'; calls.set(host, [now - 2000]); assert.equal(rest('gdelt', now), 3500); assert.equal(rest('gdelt', now + 4000), 0); calls.delete(host); assert.equal(rest('gdelt', now), 0); assert.equal(rest('github', now), 0);
  const waits = [], m = { ...EMPTY, phrases: ['paper lamp', 'desk lamp'], sources: ['gdelt', 'hackernews'] }, asked = [], fetcher = async u => { asked.push(new URL(u).hostname); return reply('{"hits":[],"articles":[]}'); }, wait = async ms => { waits.push(ms); };
  await run(m, { fetcher, wait }); assert.equal(waits.length, 0); assert.deepEqual(asked.filter(h => h === host).length, 1, 'both phrases in one request'); await run(m, { fetcher, wait }); assert.equal(waits.length, 1); assert.ok(waits[0] > 4000 && waits[0] <= 5500);
});
test('words in other letters are not sent to a source that knows only English', async () => {
  const m = (phrases, language = 'en') => ({ ...EMPTY, phrases, language, sources: ['gdelt', 'federalregister', 'wikipedia'] }), asked = [], fetcher = async u => { asked.push(new URL(u).hostname); return reply('{"query":{"search":[]},"results":[],"articles":[]}'); };
  assert.deepEqual(asks('gdelt', m(['καφές'], 'el')), []); assert.deepEqual(asks('gdelt', m(['café crème', 'καφές'])), [['café crème']]); assert.deepEqual(asks('federalregister', m(['coffee', '咖啡'])), ['coffee']); assert.deepEqual(asks('wikipedia', m(['καφές'], 'el')), ['καφές']);
  const r = await run(m(['καφές'], 'el'), { fetcher, wait: still }); assert.deepEqual(asked, ['el.wikipedia.org']); assert.deepEqual(r.lanes.map(l => l.idle), ['only English', 'only English', undefined]); assert.equal(deaf(r), false); assert.equal(silent(r), '');
  assert.deepEqual(Object.keys(tally({}, { ...r, at: '2026-12-26T00:00:00Z' })), ['wikipedia'], 'a source that was not asked did not fail to find something');
  const off = await run(m(['καφές'], 'el'), { fetcher: async () => { throw new TypeError('off'); }, wait: still }); assert.equal(deaf(off), true, 'the only source that was asked did not answer');
  const rows = await pass(m(['καφές'], 'el'), ['καφές', 'coffee'], { fetcher, wait: still }); assert.deepEqual(rows.rows.filter(x => x.id === 'federalregister').map(x => x.phrase), ['coffee'], 'Latin letters in a Greek subject are taken for English');
  const said = await asker({ fetcher }).run('search', { phrases: ['καφές'], language: 'el', sources: ['gdelt', 'wikipedia'] }); assert.match(said, /^Asked 1 source /); assert.match(said, /News \(GDELT\) not asked, it knows only English/);
});
test('the US Federal Register: the text that says the words, the kind of document, and how long it can be commented on', () => {
  const u = new URL(SOURCES.federalregister.url('paper lamp', 25, 30)), rec = { title: 'Lamps: Notice of a Meeting', html_url: 'https://www.federalregister.gov/documents/2026/12/01/2026-00001/lamps', abstract: 'A meeting about lamps.', excerpts: 'the <span class="match">paper</span> <span class="match">lamp</span> rules', publication_date: '2026-12-01', type: 'Proposed Rule', agency_names: ['Lamp Office', 'Second Office'], comments_close_on: '2999-01-01' };
  assert.equal(u.searchParams.get('conditions[term]'), '"paper lamp"'); assert.ok(u.searchParams.getAll('fields[]').includes('html_url')); const x = itemOf(SOURCES.federalregister.read({ results: [rec] })[0], 'federalregister'); assert.match(x.about, /the paper lamp rules/); assert.deepEqual(x.notes.map(n => n.text), ['Proposed Rule, Lamp Office', 'Open for comments until Jan 1, 2999']);
  assert.deepEqual(itemOf(SOURCES.federalregister.read({ results: [{ ...rec, comments_close_on: '2020-01-01', type: null, agency_names: [] }] })[0], 'federalregister').notes, []); assert.deepEqual(SOURCES.federalregister.read({ count: 0 }), []);
  const [p] = placeOf(rec.html_url); assert.equal(p.id, 'federalregister'); assert.ok(p.url.startsWith('https://www.federalregister.gov/api/v1/documents/2026-00001.json?')); assert.equal(SOURCES.federalregister.read(rec).length, 1);
});
test('subjects that asked all eight sources ask the new ones too, narrower ones stay', () => {
  const eight = Object.keys(SOURCES).slice(0, 8), text = l => toToml({ ...EMPTY, name: 'Lamps', phrases: ['paper lamp'], sources: l }), wide = read(widened(text(eight))).manifest; assert.deepEqual(wide.sources, Object.keys(SOURCES)); assert.equal(narrowed(wide), 0); for (const l of [eight.slice(1), ['github'], Object.keys(SOURCES)]) assert.equal(widened(text(l)), text(l));
});
test('a sentence about the news, or about American rules, asks where they are', () => {
  const of = s => understood(s)?.sources?.join(' ') || null, news = 'hackernews bluesky gdelt'; for (const s of ['news about coffee', 'breaking news about coffee this week', 'headlines on coffee', 'press coverage of OpenAI', 'νέα για το Claude', 'ειδήσεις για το Bitcoin']) assert.equal(of(s), news, s); for (const s of ['US regulations on drones', 'federal rules on overtime', 'executive orders on AI']) assert.equal(of(s), 'federalregister', s);
  for (const s of ['regulations on drones', 'posts about rust', 'what is new with Rust', 'ειδήσεις για την Κρήτη']) { assert.ok(understood(s), s); assert.equal(of(s), null, s); } for (const s of ['regulation of sleep', 'rules of chess', 'news']) assert.equal(understood(s), null, s);
  assert.match(heard(understood('news about coffee')), /^Looks for “coffee” in the news and in public posts\. /); assert.match(heard(understood('executive orders on AI')), /^Looks for “AI” in the US Federal Register\. /);
});
