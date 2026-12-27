import test from 'node:test';
import assert from 'node:assert/strict';
import { measure, refines, through, told, wanted } from '../argus/finds.js';

const now = Date.parse('2026-12-27T12:00Z'), n = (k, text = k) => ({ k, text });
const rows = [
  { id: 'paper', source: 'openalex', title: 'Sleep and memory in children', url: 'https://doi.org/10.1/a', about: 'A study of naps.', date: '2024-03-02', weight: 900, notes: [n('in', 'Made-up Journal of Sleep'), n('free', 'Free to read')] },
  { id: 'classic', source: 'openalex', title: 'Naps of rats', url: 'https://doi.org/10.1/b', about: 'Rats sleep.', date: '2016-05-01', weight: 1500, notes: [n('in', 'Journal of Rats')] },
  { id: 'will', source: 'crossref', title: 'Free will and sleep', url: 'https://doi.org/10.1/c', about: 'An essay.', date: '2020', weight: 12 },
  { id: 'preprint', source: 'openalex', title: 'Early sleep work', url: 'https://doi.org/10.1/d', date: '2008-01-01', weight: 4000, notes: [n('preprint', 'Preprint, not reviewed yet')] },
  { id: 'withdrawn', source: 'openalex', title: 'A withdrawn work', url: 'https://doi.org/10.1/e', about: 'Sleep and covid.', date: '2021-07-01', weight: 3, notes: [n('retracted', 'Retracted')] },
  { id: 'code', source: 'github', title: 'someone/sleep-tracker', url: 'https://github.com/someone/sleep-tracker', about: 'Tracks sleep. 50 stars', date: '2026-12-01', weight: 50, notes: [n('licence', 'MIT licence')] },
  { id: 'oldcode', source: 'github', title: 'other/dreams', url: 'https://github.com/other/dreams', about: 'Unlimited dreams.', date: '2019-12-01', weight: 800, notes: [n('archived', 'Archived')] },
  { id: 'talk', source: 'hackernews', title: 'Ask HN: how do you sleep', url: 'https://news.ycombinator.com/item?id=1', about: '40 points', date: '2026-12-20', weight: 40, notes: [n('talk', 'Discussion, 1,200 comments')] },
  { id: 'city', source: 'hackernews', title: 'Sleep in New York', url: 'https://example.com/ny', about: '400 points', date: '2025-06-20', weight: 400, notes: [n('talk', 'Discussion, 90 comments')] },
  { id: 'wiki', source: 'wikipedia', title: 'Sleep', url: 'https://en.wikipedia.org/wiki/Sleep', about: 'A state of rest.', date: null, weight: 90 },
  { id: 'news', source: 'gdelt', title: 'Why people sleep less', url: 'https://www.example.org/x', about: 'example.org, United States', date: '2026-12-24' },
  { id: 'greek', source: 'gdelt', title: 'Ο ύπνος των παιδιών', url: 'https://example.gr/x', about: 'example.gr, Greece', date: '2026-12-22' },
  { id: 'question', source: 'stackoverflow', title: 'Thread sleep in Java', url: 'https://stackoverflow.com/q/1', about: '10 votes', date: '2015-02-02', weight: 10, notes: [n('open', 'No accepted answer yet')] },
].map((r, i) => ({ about: '', weight: 0, notes: [], sources: [r.source], score: 90 - i, key: r.id, ...r }));
const ids = text => through(rows, wanted(text, { now }), { now }).rows.map(r => r.id).join(' '), said = text => { const w = wanted(text, { now }); return told(w, through(rows, w, { now })); };
const PAPERS = 'paper classic will preprint withdrawn', same = (list, texts) => { for (const t of texts) assert.equal(ids(t), list, t); };

test('a kind of result, in English and Greek, and what to leave out', () => {
  same(PAPERS, ['only papers', 'papers', 'show me the papers', 'μόνο έρευνες', 'πόσες έρευνες βρήκε']); same('code oldcode', ['github', 'only code', 'μόνο κώδικας']); same('talk city', ['only hacker news', 'discussions', 'συζητήσεις']); same('talk city wiki', ['only hacker news and wikipedia']);
  const no = rows.filter(r => r.source !== 'github').map(r => r.id).join(' '); same(no, ['without GitHub', 'everything except github', 'χωρίς GitHub', 'όλα εκτός από GitHub']);
  // "Hacker News" has the word "news" in it and does not take the news away.
  assert.match(ids('without github and hacker news'), /news greek/); assert.doesNotMatch(ids('no news please'), /news|greek/);
});

test('a time, with the results that have no date counted and not hidden silently', () => {
  same('paper will withdrawn', ['papers since 2020', 'έρευνες από το 2020']); same('paper', ['papers from 2024', 'in march 2024', 'έρευνες του 2024']); same('classic question', ['between 2015 and 2018', '2015-2018', 'μεταξύ 2015 και 2018']); same('preprint', ['before 2010', 'πριν από το 2010']);
  same('city', ['last year', 'πέρσι']); same('code talk news greek', ['last 30 days', 'this month', 'τις τελευταίες 30 μέρες']); same('classic preprint question', ['older than 10 years']);
  assert.equal(said('last year').know, '1 without a date is not shown.'); assert.equal(said('πέρσι').know, '1 χωρίς ημερομηνία δεν φαίνεται.'); assert.equal(said('papers').know, '');
  // A month without a year is the last one that has begun.
  assert.equal(wanted('since october', { now }).from, '2026-10-01'); assert.equal(wanted('since october', { now: Date.parse('2026-03-05T12:00Z') }).from, '2025-10-01');
});

test('an order, and how many', () => {
  same('preprint classic paper will withdrawn', ['most cited', 'which paper has the most citations', 'papers sorted by citations', 'με τις περισσότερες αναφορές']); same('preprint classic', ['the 2 most cited papers', 'οι 2 έρευνες με τις περισσότερες αναφορές']); same('oldcode code', ['repos with the most stars', 'πιο πολλά αστέρια']); same('talk city', ['most discussed']);
  same('news greek talk', ['the 3 newest', 'three newest', 'newest three', 'τα 3 πιο πρόσφατα']); same('preprint', ['the oldest 1', 'the 1 oldest']); same('paper withdrawn will classic preprint', ['newest papers', 'new papers', 'καινούργιες έρευνες']);
  // Stars, points and citations cannot be compared, so the best of each source come first.
  const best = ids('top 6').split(' '); for (const id of ['preprint', 'will', 'oldcode', 'city', 'question']) assert.ok(best.slice(0, 5).includes(id), id);
  assert.equal(measure(rows[0], wanted('most cited')), 'cited 900 times'); assert.equal(measure(rows[5], wanted('most stars')), '', 'the line already says it'); assert.equal(measure(rows[0], wanted('papers')), '');
});

test('what the sources know about a result, and turned round', () => {
  same('paper', ['free to read', 'which ones are free', 'open access', 'δωρεάν']); same('preprint', ['preprints', 'only preprints']); same('withdrawn', ['retracted', 'έχουν ανακληθεί']); same('question', ['unanswered', 'questions without an answer']); same('code', ['active repos', 'MIT license']); same('oldcode', ['archived']);
  same(PAPERS.replace('preprint ', ''), ['papers without preprints']); same(PAPERS.replace(' withdrawn', ''), ['papers that are not retracted']); assert.match(said('free to read').know, /Only OpenAlex/);
});

test('words that ask for nothing are looked for as before, and stay words when they name something', () => {
  same('city', ['new york', '"New York"']); same('will', ['free will']); same('', ['first aid', 'code review', 'open source', 'best practices', 'zzz']); same('greek', ['για παιδιά', 'ύπνος']); assert.equal(ids('show all'), rows.map(r => r.id).join(' ')); assert.equal(ids(''), rows.map(r => r.id).join(' ')); assert.equal(wanted('  '), null);
  same('paper', ['papers about children without rats', 'papers about naps from this decade'.replace('from this decade', 'since 2020')]); same('paper classic', ['children or rats']); same('paper', ['naps -rats']); same('greek', ['in greek', 'στα ελληνικά', 'με ύπνος στον τίτλο']); same('news', ['from example.org']); same('will city', ['only will or york']);
  assert.equal(ids('java questions'), 'question'); assert.doesNotMatch(ids('with sleep in the title'), /classic|oldcode/);
});

test('the line under the field says what was understood, in the language of the question and with its accents', () => {
  assert.equal(said('papers since 2020, the most cited first').said, 'papers, since 2020, the most cited first'); assert.equal(said('χωρίς GitHub, τα πιο νέα πρώτα').said, 'χωρίς GitHub, πρώτα τα πιο νέα'); assert.equal(said('έρευνες για παιδιά').said, 'έρευνες, με «παιδιά»'); assert.equal(said('children').said, ''); assert.equal(said('free will').said, '');
  for (const t of ['χωρίς ειδήσεις', 'δωρεάν έρευνες μετά το 2015', 'τα 3 πιο δημοφιλή']) { const { said: a, know: b } = said(t); assert.doesNotMatch((a + b).replace(/GitHub|OpenAlex/g, ''), /[a-z]/, t); }
});

test('questions that another part of the page answers open it', () => {
  const at = { who: ['who is behind it', 'who writes about it?', 'top authors', 'ποιοι γράφουν γι’ αυτό;'], trend: ['is it growing', 'μεγαλώνει;'], roots: ['what is it built on', 'what should i read first', 'από πού να ξεκινήσω;'], taken: ['was anything retracted?'], deep: ['is this everything', 'αυτά είναι όλα;'], missed: ["what's missing", 'τι λείπει;'], brings: ['which source found the most'] };
  for (const [id, l] of Object.entries(at)) for (const t of l) { const w = wanted(t); assert.equal(w.panel, id, t); assert.equal(through(rows, w).rows.length, rows.length, 'the list stays while the question is typed'); }
});

test('a line for a new search that only asks about results is told from a subject', () => {
  for (const t of ['only papers', 'papers since 2020', 'without GitHub', 'newest first', 'is it growing', 'who is behind it', 'free papers', 'μόνο έρευνες', 'τα πιο νέα πρώτα', 'χωρίς GitHub']) assert.ok(refines(t), t);
  for (const t of ['github', 'open access', 'social media', 'open source', 'code review', 'free will', 'show hn', 'new york', '1984', 'preprints', 'papers about sleep', 'who wrote the iliad', 'authors', 'trends', 'sleep since 2020', 'peer review', 'children without rats', 'ύπνος', 'έρευνες για παιδιά', '']) assert.equal(refines(t), null, t);
});
