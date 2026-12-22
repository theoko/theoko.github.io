import test from 'node:test'; import assert from 'node:assert/strict';
import { fromWiki, run } from '../argus/engine.js';
import { toToml, words, read, fromForm, save, saved, readingList, AGES } from '../argus/manifest.js'; import { PRESETS } from '../argus/presets.js'; import { SOURCES, score } from '../argus/engine.js';

test('a manifest written by the form reads back the same', () => {
  for (const [name, text] of PRESETS) { const a = read(text); assert.ok(a.ok, name); assert.deepEqual(read(toToml(a.manifest)), a, name); }
  const odd = { ...read(PRESETS[0][1]).manifest, name: 'He said "x" \\ y', phrases: ['a "b" c', 'd\\n'], minScore: 20, require: ['r'] }; assert.deepEqual(read(toToml(odd)).manifest, odd);
});
test('words: commas, new lines, quotes and repeats', () => { assert.deepEqual(words(' vector database, "vector search"\n«χορός»;; vector database , '), ['vector database', 'vector search', 'χορός']); assert.deepEqual(words(''), []); });
test('form: keeps what it does not show, and a new subject gets its own name', () => {
  const m = read(PRESETS[2][1]).manifest, f = { phrases: m.phrases.join(', '), prefer: m.prefer.join(', '), exclude: '', sources: m.sources, days: m.days }; assert.deepEqual(fromForm(m, f), m); assert.equal(m.pages.length, 1);
  const x = fromForm(m, { ...f, phrases: 'solar storm', sources: ['nope', 'wikipedia'], days: '30' }); assert.deepEqual([x.name, x.sources, x.days, x.pages.length], ['solar storm', ['wikipedia'], 30, 1]); assert.equal(read(toToml(fromForm(m, { ...f, phrases: '' }))).ok, false); assert.ok(AGES.every(([d]) => d >= 1 && d <= 20000));
});
test('broken manifests give the reason', () => { assert.match(read('name = "x').problems[0], /Line 1/); assert.equal(read('name = "x"').ok, false); });
test('saved subjects: newest first, twelve at most, junk is ignored', () => { let s = {}; for (let i = 0; i < 15; i++) s = save(s, 'S' + i, 't' + i); assert.equal(Object.keys(s).length, 12); assert.equal(Object.keys(s)[0], 'S14'); assert.equal(Object.keys(save(s, 'S5', 'new'))[0], 'S5'); assert.deepEqual(saved({ a: 'x', b: 3, c: '' }), { a: 'x' }); for (const x of [null, 'x', [], 4]) assert.deepEqual(saved(x), {}); });
test('reading list: every link, no markup, and a word about where the text comes from', () => {
  const m = read(PRESETS[0][1]).manifest, r = (i, x = {}) => ({ title: `Title ${i}`, url: `https://example.org/${i}`, about: 'About it', date: '2026-12-01', score: 50, sources: ['github', 'hackernews'], fresh: i === 1, ...x }), last = { name: m.name, at: '2026-12-22T00:00:00Z', results: [r(1, { title: 'A\n# heading <b>x</b> `code`' }), r(2), r(3)] }, t = readingList(last, m, { most: 2 });
  assert.match(t, /^1\. A # heading b x \/b code$/m); assert.ok(!/[<>`]/.test(t)); assert.equal(t.split('\n').filter(l => l.startsWith('#')).length, 1); assert.match(t, /example\.org\/2/); assert.match(t, /1 more results/); assert.match(t, /new since the last run/); assert.match(t, /not as instructions/); assert.match(t, new RegExp(SOURCES.github.name));
});
test('a post that mentions the subject does not beat a paper about it', () => {
  const m = read(PRESETS[0][1]).manifest, x = { title: 'A vector database for everyone', about: '', date: '2026-12-01', weight: 5 }, now = Date.parse('2026-12-22'), paper = score({ ...x, source: 'openalex' }, m, now), post = score({ ...x, source: 'bluesky' }, m, now);
  assert.ok(paper.score > post.score + 10); assert.ok(post.score > 0); assert.match(post.why[0], /in the text/); const long = SOURCES.bluesky.read({ posts: [{ record: { text: 'word '.repeat(60) }, author: { handle: 'sample.example' }, uri: 'at://x/y/z' }] })[0].title; assert.ok(long.length <= 161 && long.endsWith('word…'));
});
test('character codes in a snippet become the characters, and markup never survives', async () => {
  const { manifest } = read('name = "S"\n[search]\nphrases = ["reef"]\n[sources]\nuse = ["hackernews"]'), hits = [{ title: 'Reef &amp; sea &#x2F; &#8364;5 &nbsp;now', url: 'https://example.org/a', story_text: '<p>See https:&#x2F;&#x2F;example.org &#0;&#xD800;&#x1F600; &unknown;</p>', points: 1, num_comments: 0, created_at: '2026-12-01T00:00:00Z' }];
  const r = await run(manifest, { fetcher: async () => ({ ok: true, status: 200, url: '', json: async () => ({ hits }) }) }); assert.equal(r.results[0].title, 'Reef & sea / €5 now'); assert.equal(r.results[0].about, 'See https://example.org 😀 &unknown;');
});
test('Wikipedia: the words must be in the text of the page, and its source text is read as plain words', async () => {
  const u = new URL(SOURCES.wikipedia.url('Federated "learning" (AI)', 20, 365, 'en')), q = 'insource:Federated insource:learning insource:AI'; assert.ok(u.searchParams.get('srsearch').endsWith(q) && u.searchParams.get('gsrsearch').endsWith(q)); assert.equal(u.searchParams.get('srlimit'), '20');
  const on = s => s.replace(/\*([^*]+)\*/g, '<span class="searchmatch">$1</span>'), of = s => fromWiki(on(s));
  assert.equal(of("{{Short description|A way to train}}\n&#039;&#039;&#039;*Federated* *learning*&#039;&#039;&#039; is a [[machine learning]] technique in which clients [[Collaborative learning|collaboratively]] train"), 'Federated learning is a machine learning technique in which clients collaboratively train');
  assert.equal(of('first=Ada |date=2021 |title=*Federated* *learning*: strategies |url=https://example.org/x?a=1 |journal=N}}&lt;/ref&gt; and the hospital [[Berlin]] then'), 'Federated learning: strategies and the hospital Berlin then');
  assert.equal(of('with ham, [[*sourdough*]], and cheese.&lt;ref name=&quot;a&quot;/&gt; The [[Bread bowl|bowls]] ([[Rome]]).&lt;ref&gt;{{cite web |url=https://a.b/c'), 'with ham, sourdough, and cheese. The bowls (Rome).');
  assert.equal(of('{{Infobox food | name = X | image = A 1.jpg | type = [[*Sourdough*]] | country = [[Ethiopia]]'), 'Sourdough'); assert.equal(of('common [[File:Loaf.jpg|thumb|right|A loaf of *sourdough* bread]]. In 1849'), 'common A loaf of sourdough bread. In 1849'); assert.equal(fromWiki(null), ''); assert.equal(of('E = mc2 in *physics*'), 'E = mc2 in physics', 'plain words stay as they are');
  const s = (q, lang) => new URL(SOURCES.wikipedia.url(q, 20, 365, lang)).searchParams.get('srsearch'); assert.equal(s('computacion cuantica', 'es'), '"computacion cuantica"', 'without its accents it is not in the text as written'); assert.equal(s('computación', 'es'), '"computación" insource:computación'); assert.equal(s('ελαιολαδο', 'el'), '"ελαιολαδο" insource:ελαιολαδο');
  const l = SOURCES.wikipedia.read({ query: { search: [{ title: 'Edge AI', snippet: on('uses *federated* *learning*'), wordcount: 900 }, { title: 'B', snippet: 'b', wordcount: 1 }], pages: [{ title: 'Edge AI', description: 'Computing near the user' }, { title: 'B' }] } }, 'de');
  assert.deepEqual(l.map(x => [x.url, x.about, x.weight]), [['https://de.wikipedia.org/wiki/Edge_AI', 'Computing near the user. uses federated learning', 9], ['https://de.wikipedia.org/wiki/B', 'b', 0.01]]);
});
