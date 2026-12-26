import test from 'node:test'; import assert from 'node:assert/strict'; import { chosen, events, eventsUrl, newestDay, news, pages, short, some } from '../tsearch/news.js'; import { instant } from '../tsearch/instant.js'; import { headed, headlines, newsUrl } from '../assets/lib/gdelt.js';
const DAY = '2026-12-26', ask = q => { const x = news(q); return x && (x.ask === 'day' ? `day ${x.back}` : `${x.topic} | ${x.find.join(',')} | ${x.lang} | ${x.el ? 'el' : 'en'}`); };
test('news: the news of a day', () => {
  for (const q of ['what happened today', 'world news', 'news today', 'latest news', 'what is in the news', 'headlines', 'current events']) assert.equal(ask(q), 'day 0', q);
  for (const q of ['what happened yesterday', "yesterday's news"]) assert.equal(ask(q), 'day 1', q);
});
test('news: the news about something', () => {
  assert.equal(ask('news about coffee'), 'coffee | coffee | english | en'); assert.equal(ask('ειδήσεις για την Apple'), 'Apple | Apple | greek | el'); assert.equal(ask('what is the latest on the war in Ukraine'), 'war in Ukraine | war,Ukraine | english | en');
  assert.match(ask('νέα για την Ουκρανία'), /\| Ukraine \| greek \| el$/);
});
test('news: other searches with the same words are left alone', () => {
  for (const q of ['bbc news', 'fake news', 'good news', 'hacker news', 'what happened in 1821', 'what happened to the dinosaurs', 'articles of confederation', 'articles on sleep', 'latest movies', 'latest version of python', 'news of the world', 'τι έγινε το 1821', 'τι νέα', 'today', 'latest']) assert.equal(news(q), null, q);
});
test('news: a question in Greek about the day opens the Greek sites, not sentences in English', () => {
  for (const q of ['τι έγινε σήμερα', 'διεθνή νέα', 'τι έγινε σήμερα στον κόσμο', 'τα νέα του κόσμου']) assert.equal(instant(q, DAY)?.kind, 'press', q);
  assert.deepEqual([instant('what happened today', DAY).kind, instant('ειδήσεις για την Apple', DAY).kind, instant('greek news', DAY).kind], ['news', 'news', 'press']);
});
const PAGE = `{{Current events|year=2026|month=12|day=26|content=
<!-- All news items below this line -->
'''Arts and culture'''
*[[Paper lamp]]s
**A museum of [[paper lamp|paper lamps]] opens in a made-up town. [https://example.com/a (Example Times)]
**A second museum opens in March. [https://example.com/b (Example Post)] [https://example.org/c (Other)]

'''Business and economy'''
*The maker of ''Lumo'' lamps sold two million in a year. [https://example.com/d (Example News)]

'''Sports'''
*[[Lamp Cup]]
**The home team wins the Lamp Cup. [https://example.com/f (Example Sport)]
<!-- All news items above this line -->|}}`;
test('news: the events of a day out of the wiki text', () => {
  const l = events(PAGE); assert.deepEqual(l.map(g => [g.group, g.items.length]), [['Arts and culture', 2], ['Business and economy', 1], ['Sports', 1]]);
  assert.deepEqual(l[0].items[0], { text: 'A museum of paper lamps opens in a made-up town.', name: 'Example Times', url: 'https://example.com/a' }); assert.equal(l[1].items[0].text, 'The maker of Lumo lamps sold two million in a year.');
  assert.deepEqual(events('<!-- nothing yet -->'), []); assert.deepEqual(some(l, 3).map(g => g.items.length), [1, 1, 1]);
});
test('news: a day that is still empty gives way to the day before, and the page says which day it is', () => {
  const l = pages('2027-01-01', 0); assert.deepEqual(l, ['Portal:Current events/2027 January 1', 'Portal:Current events/2026 December 31', 'Portal:Current events/2026 December 30']); assert.match(pages('2027-01-01', 1)[0], /2026 December 31$/);
  const page = (title, content) => (content == null ? { title, missing: true } : { title, revisions: [{ slots: { main: { content } } }] }), json = { query: { pages: [page(l[0], '<!-- nothing yet -->'), page(l[2], PAGE), page(l[1], PAGE)] } }, d = newestDay(json, l);
  assert.deepEqual([d.day, d.n, d.page], ['2026-12-31', 4, l[1]]); assert.equal(newestDay({ query: { pages: l.map(t => page(t)) } }, l).n, 0);
  const u = new URL(eventsUrl(l)); assert.equal(u.hostname, 'en.wikipedia.org'); assert.equal(u.searchParams.get('origin'), '*'); assert.equal(u.searchParams.get('titles').split('|').length, 3);
});
test('news: a long sentence is cut at a word', () => { const s = short('word '.repeat(90).trim(), 100); assert.ok(s.length <= 101 && s.endsWith('…') && !/\s…$/.test(s), s); assert.equal(short('Short.', 100), 'Short.'); });
test('news: only headlines that name the thing, each once', () => {
  const art = (title, i) => ({ title, url: `https://example.com/${i}`, domain: `p${i}.example.com`, seendate: '20261225T101500Z' }), json = { articles: ['Coffee prices rise', 'Tea sales rise', 'Coffee prices rise', 'Why coffee tastes better'].map(art) }, l = chosen(headlines(json), news('news about coffee'));
  assert.deepEqual(l.map(x => x.title), ['Coffee prices rise', 'Why coffee tastes better']); assert.equal(l[0].at, Date.UTC(2026, 11, 25, 10, 15)); assert.deepEqual(headlines({}), []);
});
test('news: headlines without the spaces that the archive puts around signs', () => {
  for (const [a, b] of [["Coffee prices ' fall ' for a third week , growers say", "Coffee prices 'fall' for a third week, growers say"], ["Apple ' s plan , at $ 5 a month ( so far )", "Apple's plan, at $5 a month (so far)"], ['A made - up island', 'A made-up island'], ['In 2020 , 10 things', 'In 2020, 10 things'], ['He said " no " again', 'He said "no" again']]) assert.equal(headed(a), b);
  const u = new URL(newsUrl(['war', 'Ukraine'], { all: true, lang: 'greek', days: 2 })); assert.equal(u.searchParams.get('query'), '"war" "Ukraine" sourcelang:greek'); assert.equal(u.searchParams.get('timespan'), '2d');
});
