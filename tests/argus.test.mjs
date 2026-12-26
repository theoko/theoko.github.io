import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs'; import { ERRORS, fold, fromWiki, itemOf, merged, run } from '../argus/engine.js'; import { again } from '../argus/learn.js';
import { toToml, words, read, fromForm, save, saved, readingList, AGES, EMPTY, clean, cleared, still, letters, narrowed } from '../argus/manifest.js'; import { PRESETS } from '../argus/presets.js'; import { SOURCES, score } from '../argus/engine.js';
import { article, readOn } from '../argus/deep.js'; import { find } from '../argus/missed.js'; import { forgetAll, trend } from '../argus/trend.js'; import { who } from '../argus/who.js'; import { roots } from '../argus/roots.js'; import { taken } from '../argus/taken.js';

test('a manifest written by the form reads back the same', () => {
  for (const [name, text] of PRESETS) { const a = read(text); assert.ok(a.ok, name); assert.deepEqual(read(toToml(a.manifest)), a, name); }
  const odd = { ...read(PRESETS[0][1]).manifest, name: 'He said "x" \\ y', phrases: ['a "b" c', 'd\\n'], minScore: 20, require: ['r'] }; assert.deepEqual(read(toToml(odd)).manifest, odd);
});
test('words: commas, new lines, quotes and repeats', () => { assert.deepEqual(words(' vector database, "vector search"\n«χορός»;; vector database , '), ['vector database', 'vector search', 'χορός']); assert.deepEqual(words(''), []); });
test('form: keeps what it does not show, and a new subject gets its own name', () => {
  const m = read(PRESETS[2][1]).manifest, f = { phrases: m.phrases.join(', '), prefer: m.prefer.join(', '), exclude: '', sources: m.sources, days: m.days }; assert.deepEqual(fromForm(m, f), m); assert.equal(m.pages.length, 1);
  const x = fromForm(m, { ...f, phrases: 'solar storm', sources: ['nope', 'wikipedia'], days: '30' }); assert.deepEqual([x.name, x.sources, x.days, x.pages.length], ['solar storm', ['wikipedia'], 30, 1]); assert.equal(read(toToml(fromForm(m, { ...f, phrases: '' }))).ok, false); assert.ok(AGES.every(([d]) => d >= 1 && d <= 20000));
});
test('a new subject written over an old one starts clean', () => {
  for (const [name, text] of PRESETS) { const old = read(text).manifest, form = { prefer: old.prefer.join(', '), exclude: old.exclude.join(', '), sources: old.sources, days: old.days }, typed = fromForm(old, { ...form, phrases: 'sourdough' }); assert.deepEqual(clean(typed, old), { ...EMPTY, name: 'sourdough', phrases: ['sourdough'] }, name); assert.ok(read(toToml(clean(typed, old))).ok); assert.ok(narrowed(old) > 0, name);
    const more = fromForm(old, { ...form, phrases: [...old.phrases, 'sourdough'].join(', ') }); assert.equal(clean(more, old), more, 'one more phrase is the same subject'); const own = fromForm(old, { ...form, phrases: 'sourdough', prefer: 'rye' }); assert.equal(clean(own, old), own, 'what someone chose for it stays'); assert.equal(clean(typed, null), typed); }
  assert.equal(narrowed(EMPTY), 0); assert.equal(narrowed({ ...EMPTY, exclude: ['x', 'y'], days: 30, sources: ['github'] }), 3);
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
  assert.equal(of('|Village in Sussex}}\nThe *tide mill* stood here'), 'The tide mill stood here', 'the end of a description that stands before the text already'); assert.equal(of('|A *tide mill*}} stood here'), 'A tide mill stood here');
  // A snippet can start and end in the middle of anything: of a short description, the name of a picture, a value without its words.
  assert.equal(of('description|Type of *bread*}}\n{{Infobox food\n| name = *Sour* *bread*\n| image = *Sour* *Bread* Loaf.jpg\n| caption'), 'Sour bread'); assert.equal(of('generation in Freedonia.svg|thumb|upright=1.2|*Wind* power, 2005-2023]]\n\nThe sector'), 'Wind power, 2005-2023 The sector'); assert.equal(of('Village, Greece.jpg|αριστερά|μικρογραφία|Ο *χώρος* του χωριού|177x177εσ]] Εκεί'), 'Ο χώρος του χωριού Εκεί');
  assert.equal(of('bread - 1.jpg|*Sour* bread, before baking\nFile:Bread, after baking.jpg|*Sour*'), 'Sour bread, before baking Sour'); assert.equal(of('It runs on Node.js and *bread*, see x.png there'), 'It runs on Node.js and bread, see x.png there');
  const s = (q, lang) => new URL(SOURCES.wikipedia.url(q, 20, 365, lang)).searchParams.get('srsearch'); assert.equal(s('computacion cuantica', 'es'), '"computacion cuantica"', 'without its accents it is not in the text as written'); assert.equal(s('computación', 'es'), '"computación" insource:computación'); assert.equal(s('ελαιολαδο', 'el'), '"ελαιολαδο" insource:ελαιολαδο');
  const l = SOURCES.wikipedia.read({ query: { search: [{ title: 'Edge AI', snippet: on('uses *federated* *learning*'), wordcount: 900 }, { title: 'B', snippet: 'b', wordcount: 1 }], pages: [{ title: 'Edge AI', description: 'Computing near the user' }, { title: 'B' }] } }, 'de');
  assert.deepEqual(l.map(x => [x.url, x.about, x.weight]), [['https://de.wikipedia.org/wiki/Edge_AI', 'Computing near the user. uses federated learning', 9], ['https://de.wikipedia.org/wiki/B', 'b', 0.01]]);
});
test('Argus: another apostrophe or hyphen is the same word, because a phone writes ’ by itself', () => {
  assert.equal(fold('Alzheimer’s COVID‑19 ÉTÉ'), "alzheimer's covid-19 ete"); const m = { ...EMPTY, phrases: ["Alzheimer's disease"] }, x = t => score({ source: 'openalex', title: t, about: '', weight: 0 }, m).score; assert.ok(x('Sleep and Alzheimer’s disease') >= 30); assert.equal(x('Sleep and Alzheimer’s disease'), x("Sleep and Alzheimer's disease"));
  assert.ok(score({ source: 'openalex', title: "A trial in Parkinson's disease", about: '' }, { ...EMPTY, phrases: ['Parkinson’s disease'] }).score >= 30);
});
test('Argus: every kind of apostrophe goes out as the plain one, to every source and every question about a subject', async () => {
  const asked = [], page = { query: { search: [{ title: 'Some page', snippet: '' }] } }, fetcher = async u => { asked.push(decodeURIComponent(u)); return /intitle/.test(asked.at(-1)) ? { ok: true, status: 200, url: '', json: async () => page } : { ok: false, status: 503, url: '' }; }, all = Object.keys(SOURCES);
  for (const p of ['Murphy’s law', 'Murphy‘s law', 'Murphyʼs law', 'Murphy′s law', 'Murphy´s law', 'Murphy`s law']) {
    const m = { ...EMPTY, phrases: [p] }, r = await run(m, { fetcher, wait: async () => {} }); assert.equal(r.lanes.length, all.length); assert.deepEqual(m.phrases, [p], 'what was typed stays as it was typed');
    for (const id of all) await readOn(id, p, m, { fetcher, wait: async () => {} }); for (const f of [trend, who, roots, taken]) await f(p, { fetcher }); await article(p, 'en', { fetcher }); await find('https://en.wikipedia.org/wiki/Some_page', m, { fetcher });
  }
  forgetAll(); const sent = asked.filter(u => u.includes('Murphy')); assert.ok(sent.length > 6 * 20); for (const u of sent) assert.ok(u.includes("Murphy's law") || u.includes("Murphy's_law"), u); assert.ok(!asked.some(u => /[‘’ʼ′´`]/.test(u)));
});
test('Argus: a kept subject whose apostrophe is written in another way is the same subject', () => {
  const form = { prefer: '', exclude: '', sources: EMPTY.sources, days: 365 }, kept = { 'olive oil': 'x', 'Murphy’s law': 'y' }, of = (phrases, base = EMPTY) => fromForm(base, { ...form, phrases }, kept), m = of("Murphy's law"); assert.equal(m.name, 'Murphy’s law'); assert.deepEqual(m.phrases, ["Murphy's law"], 'the words stay as typed');
  assert.equal(Object.keys(save(kept, m.name, toToml(m))).length, 2); assert.equal(of('Murphy').name, 'Murphy'); assert.equal(fromForm(EMPTY, { ...form, phrases: "Murphy's law" }).name, "Murphy's law");
  const open = { ...of('Murphy’s law'), exclude: ['film'], days: 30 }, typed = of("Murphy's law", open); assert.equal(typed.name, open.name); assert.equal(clean(typed, open), typed, 'and nothing that narrows it down is lost');
});
test('Argus: letters that one language has say which Wikipedia to ask, and leave with the words', () => {
  assert.deepEqual(['ανασκαφή', 'ΕΕ', 'Φ.Π.Α.', 'β-carotene', 'μ opioid receptor', 'TGF-β', 'ラーメン', '인공지능', 'ארכאולוגיה', 'искусство', 'énergie', ''].map(letters), ['el', 'el', 'el', undefined, undefined, undefined, 'ja', 'ko', 'he', undefined, undefined, undefined]);
  const form = { phrases: 'ανασκαφή', prefer: '', exclude: '', sources: EMPTY.sources, days: 365 }, greek = fromForm(EMPTY, form); assert.equal(greek.language, 'el'); assert.equal(narrowed(greek), 0, 'nobody narrowed anything down'); assert.equal(read(toToml(greek)).manifest.language, 'el');
  assert.equal(fromForm(greek, { ...form, phrases: 'ανασκαφή, excavation' }).language, 'el'); assert.equal(fromForm(greek, { ...form, phrases: 'coffee', days: 30 }).language, 'en'); assert.equal(clean(fromForm(greek, { ...form, phrases: 'coffee' }), greek).language, 'en'); assert.equal(clean(fromForm(EMPTY, form), { ...EMPTY, phrases: ['coffee'] }).language, 'el');
  const spanish = { ...EMPTY, name: 'pan', phrases: ['pan'], language: 'es' }; assert.equal(fromForm(spanish, { ...form, phrases: 'pan, masa madre' }).language, 'es', 'a language that somebody named stays'); assert.equal(narrowed(spanish), 1);
  assert.equal(fromForm({ ...EMPTY, name: 'ανασκαφή', phrases: ['ανασκαφή'] }, { ...form, phrases: 'ναυάγιο' }).language, 'el', 'a subject from the time when all of them asked the English one');
});
test('Argus: a sentence over an open subject does not take along what narrowed that one down', () => {
  const open = { ...EMPTY, name: 'lamps', phrases: ['lamps'], prefer: ['open source'], exclude: ['hiring'], sources: ['github'], days: 30 }, form = { prefer: 'open source', exclude: 'hiring', sources: ['github'], days: 30 }, typed = phrases => fromForm(open, { ...form, phrases }), named = (m, phrases) => fromForm(m, { phrases, prefer: m.prefer.join(), exclude: m.exclude.join(), sources: m.sources, days: 30 });
  const bells = named(cleared(typed('news about bells this month'), ['bells'], open), 'bells'); assert.deepEqual([bells.name, bells.phrases, bells.prefer, bells.exclude, bells.sources.length, bells.days], ['bells', ['bells'], [], [], EMPTY.sources.length, 30], 'the month of the sentence stays, also when it is the month of the old subject');
  const same = named(cleared(typed('news about lamps this month'), ['lamps'], open), 'lamps'); assert.deepEqual([same.name, same.prefer, same.exclude, same.sources], ['lamps', ['open source'], ['hiring'], ['github']], 'and the subject itself loses nothing');
  assert.deepEqual(cleared({ ...typed('news about bells'), exclude: ['film'] }, ['bells'], open).exclude, ['film'], 'nor does what somebody changed for the new one');
  const got = { phrases: ['TikTok'], prefer: ['safe'], days: 30, sources: ['github'] }, m = { ...EMPTY, phrases: ['TikTok'], prefer: ['more', 'safe'], days: 30, sources: ['github'] }; assert.ok(still(got, m)); assert.ok(still({ phrases: ['TikTok'], prefer: [], days: null, sources: null }, m));
  for (const x of [{ days: 365 }, { sources: ['github', 'archive'] }, { prefer: [] }, { phrases: ['TikTok', 'safe'] }]) assert.ok(!still(got, { ...m, ...x }), 'the page does not go on saying it when it is no longer so');
});
test('Argus: a run can be looked at before its end, and says who is still to answer', async () => {
  let open; const wait = new Promise(r => { open = r; }), m = { ...EMPTY, phrases: ['reef'], sources: ['hackernews', 'crossref'] }, hit = t => ({ title: t, url: 'https://example.org/' + encodeURIComponent(t), created_at: '2026-12-01T00:00:00Z', points: 1, num_comments: 1 }), seen = [];
  const fetcher = async u => { if (/crossref/.test(u)) await wait; return { ok: true, status: 200, url: '', json: async () => (/crossref/.test(u) ? { message: { items: [{ title: ['A reef in the north'], URL: 'https://doi.org/10.1/x', issued: { 'date-parts': [[2026]] } }] } } : { hits: [hit('Reef one')] }) }; };
  const end = await run(m, { fetcher, known: new Set(['example.org/Reef%20one']), onLane: (l, so) => { seen.push([l.id, so()]); open(); } }), [[id, early], [, late]] = seen;
  assert.equal(id, 'hackernews'); assert.deepEqual([early.part, early.results.length, early.lanes.map(l => l.id), early.seen], [['Crossref'], 1, ['hackernews'], 1]); assert.equal(early.results[0].fresh, false); assert.equal(early.results[0].about, '1 point, 1 comment');
  for (const r of [late, end]) { assert.ok(!('part' in r)); assert.deepEqual([r.results.length, r.lanes.map(l => l.id), r.seen], [2, ['hackernews', 'crossref'], 2]); }
});
test('Argus: a page that comes twice counts once, also at two addresses', async () => {
  const m = { ...EMPTY, phrases: ['reef', 'coral'], sources: ['hackernews'] }, hit = url => ({ title: 'A coral reef', url, created_at: '2026-12-01T00:00:00Z', points: 2, num_comments: 3 }), hits = [hit('https://example.org/a?utm_source=x'), hit('https://arxiv.org/abs/2401.01234v2'), hit('https://doi.org/10.48550/arXiv.2401.01234')];
  const r = await run(m, { fetcher: async () => ({ ok: true, status: 200, url: '', json: async () => ({ hits }) }) }); assert.deepEqual([r.lanes[0].found, r.seen, r.results.length], [6, 2, 2]);
});
test('Argus: a retracted paper counts less, also when other sources talk about it', () => {
  const m = { ...EMPTY, phrases: ['paper lamp'] }, item = (source, more) => itemOf({ title: 'The paper lamp', url: 'https://arxiv.org/abs/2401.01234', about: 'A paper lamp', date: '2026-11-03', weight: 50, ...more }, source), bad = item('openalex', { raw: { is_retracted: true } }), talk = item('hackernews', { title: 'A paper lamp that never worked' }), other = item('crossref'), alone = merged([bad], m)[0].score;
  for (const l of [[bad, talk, other], [talk, other, bad], [other, bad, talk]]) { const [r, ...rest] = merged(l, m); assert.equal(rest.length, 0); assert.equal(r.score, alone + 10, 'five points for each of the two others'); assert.ok(r.why.includes('retracted, so it counts less')); assert.equal(again([r], m)[0].score, r.score, 'and the same after a change of the subject'); }
  assert.ok(merged([talk, other], m)[0].score > alone + 20, 'a sound one keeps its points');
});
test('Argus: every address of the older pages is still there, and the page counts as many reasons as there are', () => {
  const html = fs.readFileSync(new URL('../argus/index.html', import.meta.url), 'utf8'), places = fs.readFileSync(new URL('../argus/places/index.html', import.meta.url), 'utf8'), nav = s => [...s.match(/<nav class="site-nav".*?<\/nav>/)[0].matchAll(/href="([^"]+)"/g)].map(m => m[1]);
  for (const id of ['run', 'how', 'guard', 'claude']) assert.ok(html.includes(`id="${id}"`), id); assert.deepEqual(nav(html), ['#run', 'places/', '#how', '#claude']); assert.deepEqual(nav(places), ['../#run', './', '../#how', '../#claude']);
  const n = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][Object.keys(ERRORS).length]; assert.ok(html.includes(`There are ${n} reasons why`) && html.includes(`<summary>The ${n} reasons,`), n);
});
test('Argus: a word fits also in writing that puts no spaces around it', () => {
  const fits = (p, t) => score({ source: 'wikipedia', title: 'X', about: t, weight: 0 }, { ...EMPTY, phrases: [p] }).score > 0; assert.ok(fits('ラーメン', '町のカップラーメンの店')); assert.ok(fits('인공지능', '새로운인공지능은')); assert.ok(fits('ארכאולוגיה', 'על הארכאולוגיה של העיר'));
  assert.ok(!fits('ram', 'a program for the tram')); assert.ok(fits('χώρος', 'οι χώροι')); assert.ok(!fits('χώρος', 'οι χοροί')); assert.ok(fits('reef', 'two reefs'));
});
