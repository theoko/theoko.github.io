import test from 'node:test';
import assert from 'node:assert/strict';
import { SOURCES, asks, excerpt, parts, quoted, run, score, tongueFor } from '../argus/engine.js';
import { EMPTY, still, toToml, read, words } from '../argus/manifest.js';
import { heard, understood } from '../argus/sentence.js';
import { inEnglish, titles } from '../argus/english.js';
import { taken } from '../argus/taken.js'; import { who } from '../argus/who.js'; import { trend } from '../argus/trend.js'; import { why as judge } from '../argus/missed.js';

const NOW = new Date('2026-12-26T14:00:00Z'), of = s => understood(s, NOW), phrases = s => of(s)?.phrases ?? null, item = (title, about = '', source = 'openalex') => ({ source, title, about, weight: 0, url: 'https://example.org/' }), fits = (p, title, about) => score(item(title, about), { ...EMPTY, phrases: [p] }).score;
const json = x => ({ ok: true, status: 200, headers: new Headers({ 'content-type': 'application/json' }), text: async () => JSON.stringify(x), json: async () => x });

test('a plus asks every source for a text that says both', () => {
  assert.deepEqual(parts('coffee + cancer'), ['coffee', 'cancer']); assert.deepEqual(parts('c++'), ['c++']); assert.deepEqual(parts('google+ api'), ['google+ api']); assert.equal(quoted('coffee + lung cancer', ' AND '), '"coffee" AND "lung cancer"');
  const url = (id, q = 'coffee + lung cancer') => decodeURIComponent(SOURCES[id].url(q, 25, 365, 'en'));
  for (const id of ['hackernews', 'stackoverflow', 'bluesky', 'wikipedia', 'federalregister', 'gdelt']) assert.match(url(id), /"coffee" "lung cancer"/, id); assert.match(url('openalex'), /title_and_abstract\.search:"coffee" AND "lung cancer",from_publication_date/);
  assert.match(url('github'), /q=coffee "lung cancer" pushed:/); assert.match(url('crossref'), /query\.bibliographic=coffee lung cancer&/); assert.match(url('archive'), /\(title:"coffee" OR description:"coffee"\) AND \(title:"lung cancer" OR description:"lung cancer"\) AND publicdate/);
  for (const id of Object.keys(SOURCES)) { assert.ok(!url(id).includes(' + '), id); assert.match(url(id, 'lung cancer'), id === 'crossref' ? /=lung cancer&/ : /"lung cancer"/, id); }
});
test('the news takes two things together as a question of its own, and no phrase that they cover already', () => {
  const m = l => ({ ...EMPTY, phrases: l }); assert.deepEqual(asks('gdelt', m(['a', 'b'])), [['a', 'b']]); assert.deepEqual(asks('gdelt', m(['wildfires in greece', 'wildfires + greece'])), [['wildfires + greece']]); assert.deepEqual(asks('gdelt', m(['tea', 'coffee + sleep'])), [['tea'], ['coffee + sleep']]);
  assert.match(decodeURIComponent(SOURCES.gdelt.url(['tea', 'milk'], 25, 7)), /\("tea" OR "milk"\)/);
});
test('English words of a Greek subject go to the English Wikipedia and to the sources that know only English', async () => {
  assert.equal(tongueFor('coffee + sleep', 'el'), 'en'); assert.equal(tongueFor('καφές + ύπνο', 'el'), 'el'); assert.equal(tongueFor('café', 'fr'), 'fr'); const m = { ...EMPTY, language: 'el', phrases: ['καφές', 'coffee'] }, asked = [];
  assert.deepEqual(asks('federalregister', m), ['coffee']); assert.deepEqual(asks('federalregister', { ...m, language: 'fr' }), []);
  const r = await run({ ...m, sources: ['wikipedia'] }, { fetcher: async u => { asked.push(new URL(u).hostname); return json({ query: { search: [{ title: 'Coffee', snippet: 'coffee καφές', wordcount: 9 }] } }); } }); assert.deepEqual(asked.sort(), ['el.wikipedia.org', 'en.wikipedia.org']); assert.deepEqual(r.results.map(x => x.url).sort(), ['https://el.wikipedia.org/wiki/Coffee', 'https://en.wikipedia.org/wiki/Coffee']);
});
test('two things count when a text says both, more in the title, and never one alone', () => {
  const title = fits('coffee + sleep', 'Coffee and your sleep'), half = fits('coffee + sleep', 'Evening coffee', 'It took away an hour of sleep.'), text = fits('coffee + sleep', 'A trial', 'Coffee shortened sleep.'); assert.ok(title > half && half > text && text > 0, `${title} ${half} ${text}`);
  assert.equal(fits('coffee + sleep', 'All about coffee', 'Beans and mills'), 0); assert.ok(fits('migraines + causes', 'What is the cause of a migraine?') > 0); assert.equal(fits('news + ai', 'A new AI'), 0); assert.match(score(item('Coffee and sleep'), { ...EMPTY, phrases: ['coffee + sleep'] }).why[0], /^“coffee” and “sleep” in the title$/);
  const [repo] = SOURCES.github.read({ items: [{ full_name: 'made/up', html_url: 'https://github.com/made/up', description: 'Turns office files into text', stargazers_count: 3, language: 'Python', topics: ['pdf', 'text-extraction'] }] }); assert.match(repo.about, /3 stars, Python\. Topics: pdf, text extraction$/); assert.ok(score({ ...repo, source: 'github' }, { ...EMPTY, phrases: ['python + pdf'] }).score > 0, 'GitHub finds a repository by its topics as well');
  const long = `${'Nothing here. '.repeat(60)}Then coffee comes in. ${'More words. '.repeat(40)}`; assert.match(excerpt(long, ['coffee + sleep']), /^… Then coffee comes in/);
});
test('a Greek word fits with another ending, and another word does not', () => {
  for (const [p, t] of [['καφές + ύπνο', 'Η επίδραση του καφέ στον ύπνο'], ['καφές', 'οι καφέδες της ημέρας'], ['κλιματική αλλαγή', 'επιπτώσεις της κλιματικής αλλαγής'], ['Θεσσαλονίκη', 'το μετρό της Θεσσαλονίκης'], ['παιδιών', 'τα παιδιά κοιμούνται'], ['πρόβλημα', 'λύση του προβλήματος']]) assert.ok(fits(p, 'X', t) > 0, p);
  for (const [p, t] of [['μέλι', 'το μέλος της ομάδας'], ['χώρος', 'ο χορός της Κρήτης'], ['καφές', 'η καφετιέρα'], ['φως', 'η φωνή']]) assert.equal(fits(p, 'X', t), 0, p);
});
test('a question becomes the things it is about', () => {
  for (const [s, want, prefer] of [
    ['does coffee cause cancer?', ['coffee + cancer'], 'cause'], ['is coffee bad for sleep', ['coffee + sleep'], 'bad'], ['can dogs eat chocolate', ['dogs + chocolate'], 'eat'], ['will AI replace programmers', ['AI + programmers'], 'replace'], ['how coffee affects sleep', ['coffee + sleep']], ['studies on whether coffee causes cancer', ['coffee + cancer']],
    ['effects of caffeine on sleep quality in teenagers', ['caffeine + sleep quality + teenagers'], 'effects'], ['the impact of social media on mental health', ['social media + mental health']], ['what are the benefits of olive oil', ['olive oil + benefits']], ['side effects of ozempic', ['ozempic + side effects']], ['find me papers on the role of dopamine in addiction', ['dopamine + addiction']],
    ['is there a link between vaccines and autism', ['vaccines + autism']], ['is there a cure for tinnitus', ['cure + tinnitus']], ['alternatives to Notion', ['Notion + alternative']], ['open source alternatives to notion', ['notion + alternative'], 'open source'], ['show me alternatives to google maps', ['google maps + alternative']], ['notion alternatives', ['notion + alternative']],
    ['best laptop for students', ['laptop + students'], 'best'], ["what's the best database for time series", ['database + time series'], 'best'], ['is intermittent fasting healthy', ['intermittent fasting'], 'healthy'], ['is it safe to eat raw eggs', ['raw eggs'], 'eat'], ['i want to know if coffee is bad for the heart', ['coffee + heart']], ['who invented the transistor', ['transistor'], 'invented'], ['when was the parthenon built', ['parthenon'], 'built'],
    ['why do cats purr', ['cats + purr']], ['why is rust so popular', ['rust + popular']], ['why do people procrastinate', ['procrastinate']], ['how to fix a leaking tap', ['leaking tap'], 'fix'], ['how to learn greek fast', ['learn + greek']], ['can i take ibuprofen with alcohol', ['ibuprofen + alcohol'], 'take'], ['what foods help with sleep', ['foods + sleep']], ['what causes migraines', ['migraines + causes']], ['postgres vs mysql for analytics', ['postgres + analytics', 'mysql + analytics']], ['react or vue for dashboards', ['react + dashboards', 'vue + dashboards']],
  ]) { assert.deepEqual(phrases(s), want, s); if (prefer) assert.ok(of(s).prefer.includes(prefer), `${s}: ${of(s).prefer}`); }
});
test('Greek questions too', () => {
  for (const [s, want] of [['Κάνει κακό ο καφές στον ύπνο;', ['καφές + ύπνο']], ['προκαλεί ο καφές καρκίνο;', ['καφές + καρκίνο']], ['πώς επηρεάζει ο καφές τον ύπνο', ['καφές + ύπνο']], ['ο καφές επηρεάζει τον ύπνο;', ['καφές + ύπνο']], ['επιπτώσεις της κλιματικής αλλαγής στην Ελλάδα', ['κλιματικής αλλαγής + Ελλάδα']], ['ποια είναι τα οφέλη της γιόγκα', ['γιόγκα + οφέλη']], ['σχέση ανάμεσα στο στρες και την υπέρταση', ['στρες + υπέρταση']],
    ['εναλλακτικές για το Photoshop', ['Photoshop + alternative']], ['θα αντικαταστήσει η τεχνητή νοημοσύνη τους προγραμματιστές', ['τεχνητή νοημοσύνη + προγραμματιστές']], ['ποια τρόφιμα βοηθούν στον ύπνο', ['τρόφιμα + ύπνο']], ['ποιος εφηύρε το τηλέφωνο', ['τηλέφωνο']], ['πώς να φτιάξω ψωμί στο σπίτι', ['φτιάξω + ψωμί']], ['είναι επικίνδυνο το ηλεκτρονικό τσιγάρο;', ['ηλεκτρονικό τσιγάρο']], ['τι λένε οι έρευνες για τον καφέ', ['καφέ']]]) assert.deepEqual(phrases(s), want, s);
});
test('a long phrase is looked for as it is and by the things in it', () => {
  assert.deepEqual(phrases('climate change in greece'), ['climate change in greece', 'climate change + greece']); assert.deepEqual(phrases('news about wildfires in greece'), ['wildfires in greece', 'wildfires + greece']); assert.deepEqual(phrases('κλιματική αλλαγή στην Ελλάδα'), ['κλιματική αλλαγή στην Ελλάδα', 'κλιματική αλλαγή + Ελλάδα']);
});
test('names and plain phrases stay as they are', () => {
  for (const s of ['fake news', 'hacker news', 'the great gatsby', 'euro 2024', 'blade runner 2049', 'attention is all you need', 'lord of the rings', 'gone with the wind', 'men in black', 'war on drugs', 'women in tech', 'internet of things', 'proof of work', 'theory of mind', 'future of work', 'use of force', 'end to end encryption', 'retrieval augmented generation', 'machine learning', 'to be or not to be', 'who framed roger rabbit', 'do androids dream of electric sheep', 'covid-19', 'gpt-5', 'node.js', 'c++', 'best practices', 'coffee + sleep', '"does coffee cause cancer"', 'ιστορία της τέχνης', 'βυζαντινή μουσική', 'ο άρχοντας των δαχτυλιδιών', 'η επανάσταση του 1821']) assert.equal(of(s), null, s);
});
test('since when: a year, a month, a day of the week, a season', () => {
  const when = s => { const x = of(s); return [x.phrases[0], x.days, x.from]; }, back = d => Math.ceil((NOW - Date.parse(d + 'T00:00Z')) / 864e5);
  for (const [s, p, day, from] of [['papers about insomnia from 2023 onwards', 'insomnia', '2023-01-01', '2023'], ['papers on fusion energy after 2022', 'fusion energy', '2023-01-01', '2023'], ["what's new in rust since october", 'rust', '2026-10-01', 'October 2026'], ['ai regulation since january 2025', 'ai regulation', '2025-01-01', 'January 2025'], ['wildfires in greece this summer', 'wildfires in greece', '2026-06-01', 'June 2026'], ['έρευνες για το ελαιόλαδο από το 2020', 'ελαιόλαδο', '2020-01-01', '2020'], ['άρθρα για το μετρό από τον Οκτώβριο', 'μετρό', '2026-10-01', 'October 2026'], ['πυρκαγιές φέτος το καλοκαίρι', 'πυρκαγιές', '2026-06-01', 'June 2026']]) assert.deepEqual(when(s), [p, back(day), from], s);
  assert.deepEqual(when('earthquakes since monday'), ['earthquakes', 5, 'Monday']); assert.deepEqual(when('νέα για το μετρό από τη Δευτέρα'), ['μετρό', 5, 'Monday']); assert.equal(of('νέα για τη Θεσσαλονίκη αυτή την εβδομάδα').days, 7); assert.equal(of('news about nvidia in the last 3 days').days, 3); assert.equal(of('ai in the last decade').days, 3650); assert.equal(understood('ai since december', new Date('2026-11-05T00:00Z')).from, 'December 2025');
  const y = of('climate change in greece 2025'); assert.deepEqual([y.from, y.prefer], ['2025', ['2025']]); assert.match(heard(y), / since 2025, better if it mentions “2025”\./); assert.equal(of('elections in 2031'), null, 'a year that has not come is no time to search from');
});
test('what to leave out, and where to look', () => {
  assert.deepEqual([phrases('electric cars but not tesla'), of('electric cars but not tesla').exclude], [['electric cars'], ['tesla']]); assert.deepEqual(of('electric cars -tesla -byd').exclude, ['tesla', 'byd']); assert.deepEqual(of('news about ai, except openai and google').exclude, ['openai', 'google']); assert.deepEqual(of('νέα για την τεχνητή νοημοσύνη, εκτός από την OpenAI').exclude, ['OpenAI']); assert.equal(of('covid -19'), null);
  assert.match(heard(of('electric cars but not tesla')), /^Looks for “electric cars”, without “tesla”\. The sources look for these words side by side/); const got = of('electric cars but not tesla'), m = { ...EMPTY, phrases: got.phrases, exclude: ['tesla'] }; assert.ok(still(got, m)); assert.ok(!still(got, { ...m, exclude: [] }));
  for (const [s, src] of [['stack overflow questions about docker networking', 'stackoverflow'], ['wikipedia articles on byzantine music', 'wikipedia'], ['hacker news threads about rust', 'hackernews'], ['reviews of iphone 17 on hacker news', 'hackernews'], ['python libraries for reading pdfs', 'github'], ['nvidia news today', 'hackernews bluesky gdelt']]) assert.equal(of(s).sources?.join(' '), src, s);
  assert.deepEqual(phrases('python libraries for reading pdfs'), ['python + pdf']); assert.deepEqual(phrases('nvidia news today'), ['nvidia']); assert.match(heard(of('hacker news threads about rust')), /^Looks for “rust” on Hacker News\. /); assert.match(heard(of('does coffee cause cancer')), /^Looks for “coffee” together with “cancer”, better if it mentions “cause”\. With a plus/);
  const back = read(toToml({ ...EMPTY, phrases: words('coffee + sleep, tea') })); assert.deepEqual(back.manifest.phrases, ['coffee + sleep', 'tea']);
});
test('a Greek subject in English, from the pages of the Greek Wikipedia', async () => {
  assert.equal(titles('καφέ')[0], 'Καφές'); assert.ok(titles('κλιματικής αλλαγής').includes('Κλιματική αλλαγή')); assert.ok(titles('παιδιών').length > 0); const page = (title, en, more) => ({ title, ...(en && { langlinks: [{ lang: 'en', title: en }] }), ...more });
  const web = (first, found = []) => { const asked = []; return { asked, fetcher: async u => { const q = new URL(u).searchParams; asked.push(q.get('titles') || q.get('gsrsearch')); return json({ query: q.get('titles') ? { pages: first } : { pages: found } }); } }; };
  const a = web([page('Καφές', 'Coffee'), page('Ύπνος', 'Sleep')]); assert.deepEqual((await inEnglish(['καφέ στον ύπνο', 'καφέ + ύπνο'], a)).phrases, ['coffee + sleep']); assert.equal(a.asked.length, 1);
  const b = web([page('Καρκίνος', '', { pageprops: { disambiguation: '' } })], [page('Καρκίνος του πνεύμονα', 'Lung cancer', { index: 1 }), page('Καρκίνος (ασθένεια)', 'Cancer', { index: 2 })]); assert.deepEqual((await inEnglish(['καρκίνο'], b)).phrases, ['cancer'], 'a name that several pages share');
  assert.deepEqual((await inEnglish(['γιόγκα + οφέλη'], web([page('Γιόγκα', 'Yoga')]))).phrases, ['yoga + benefits']); assert.deepEqual((await inEnglish(['Ελλάδα'], web([page('Ελλάδα', 'Greece')]))).phrases, ['Greece']); assert.deepEqual((await inEnglish(['καφές + κάτι'], web([page('Καφές', 'Coffee')]))).phrases, [], 'half a subject is another subject');
  assert.ok((await inEnglish(['καφές'], { fetcher: async () => { throw new TypeError('off'); } })).error);
});
test('the questions about a subject take two things together as well', async () => {
  const asked = [], fetcher = async u => { asked.push(decodeURIComponent(u)); return json({ results: [], hits: [], group_by: [], nbHits: 0, meta: { count: 0 } }); }, o = { fetcher, now: NOW }; await Promise.all([taken('coffee + sleep', o), who('coffee + sleep', o), trend('coffee + sleep', o)]);
  const l = asked.filter(u => u.includes('coffee') && !u.includes('wikipedia')); assert.ok(l.length > 5); for (const u of l) assert.match(u, /"coffee" (?:AND )?"sleep"/);
  const m = { ...EMPTY, phrases: ['coffee + sleep'] }, why = (title, about) => judge({ ...item(title, about), key: 'k', sources: ['openalex'] }, m, []).reasons.map(r => r.k); assert.ok(why('Coffee beans', 'only beans').includes('phrase')); assert.ok(!why('Coffee and sleep', 'both').includes('phrase'));
});
