import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import http from 'node:http'; import os from 'node:os'; import path from 'node:path'; import zlib from 'node:zlib'; import { execFile } from 'node:child_process';
import { aboutOf, build, filter, fromWikidata, groupName, hostOf, looks, month, monthsTo, moves, placeOf, ranked, regions, since, skip, table } from '../greece-news-sites/logic.js'; import { MOVED, READ, SEED } from '../greece-news-sites/seed.js'; import { factsFrom, query } from '../greece-news-sites/facts.js';
// The numbers and most of the addresses here are made up.
const wiki = rows => ({ results: { bindings: rows.map(([site, en, start]) => ({ site: { value: site }, ...(en && { en: { value: en } }), ...(start && { start: { value: start } }) })) } });

test('an address becomes the name of its site', () => { assert.deepEqual(['https://www.example.gr/a?b', 'm.example.gr', 'EXAMPLE.gr.', 'http://m.gr', 'https://news.example.gr', '', 'ftp://example.gr', 'http://10.0.0.1', 'https://παράδειγμα.gr/'].map(hostOf), ['example.gr', 'example.gr', 'example.gr', 'm.gr', 'news.example.gr', '', '', '', 'xn--hxajbheg2az3al.gr']); });
test('a month of the report: the best group of all addresses of a site counts', () => { assert.deepEqual([...month('origin,rank\nhttps://www.a.gr,5000\nhttps://m.a.gr,1000\nhttp://b.gr,1000000\nhttps://c.gr,7\nbroken\n')], [['a.gr', 1], ['b.gr', 7]]); });
test('the months before one, also over the new year', () => assert.deepEqual(monthsTo('2026-02', 4), ['2025-11', '2025-12', '2026-01', '2026-02']));
test('an address looks like news by a word, or by a place and a smaller word', () => {
  assert.deepEqual(['agrinionews.gr', 'ilialive.gr', 'corfupress.com', 'kosnews24.gr'].map(looks), [true, true, true, true]);
  // "press" in express, "typos" in nothing, live without a place, a foreign paper, a shop, a subdomain
  assert.deepEqual(['skyexpress.gr', 'aliexpress.com', 'nespresso.gr', 'meteolive.gr', 'foxnews.com', 'shop.gr', 'a.news.gr'].map(looks), [false, false, false, false, false, false, false]);
});
test('the place is read from the address, or known', () => {
  assert.deepEqual(['haniotika-nea.gr', 'patris.gr', 'pelop.gr', 'kosnews24.gr', 'newsthessaloniki.gr', 'thessaliatv.gr', 'magnesianews.gr'].map(d => placeOf(d)?.place), ['Chania', 'Heraklion', 'Achaea', 'Kos', 'Thessaloniki', 'Thessaly', 'Volos and Magnesia']);
  assert.deepEqual(['kosmos.gr', 'secretnews.gr', 'in.gr', 'kritikinews.gr', 'dramatic.gr', 'pressaris.gr', 'skai.gr', 'newsit.gr', 'documentonews.gr'].map(placeOf), Array(9).fill(null));
});
test('what a site writes about', () => assert.deepEqual(['sport24.gr', 'ot.gr', 'foot.gr', 'agronews.gr', 'onalert.gr', 'tanea.gr', 'autotypos.gr', 'athenstransport.com', 'athletiko.gr'].map(aboutOf), ['Sport', 'Business', '', 'Farming', 'Defence', '', 'Cars', 'Building and transport', 'Sport']));
test('no site of the list made by hand is left out or has a wrong shape', () => { assert.equal(SEED.size, 117); for (const d of [...SEED.keys(), ...READ.keys(), ...Object.values(MOVED)]) { assert.equal(hostOf(d), d); assert.ok(!skip(d), d); } for (const d of READ.keys()) assert.ok(!SEED.has(d), d); for (const d of Object.keys(MOVED)) assert.ok(SEED.has(d), d); });
test('an address that moved keeps its name, and stands once', () => {
  const g = [['2026-11', new Map([['new.gr', 1], ['both.gr', 2], ['more.gr', 4]])]], s = build(new Map([['old.gr', 'Title'], ['past.gr', 'Both, before'], ['both.gr', 'Both']]), new Map([['old.gr', { name: 'x', year: 1950 }]]), g, { moved: { 'old.gr': 'new.gr', 'past.gr': 'both.gr' }, more: new Map([['more.gr', 'More'], ['new.gr', 'Not twice'], ['away.gr', 'Not in the report']]) });
  assert.deepEqual(s, [['both.gr', 'Both, before', 0, 's', '2'], ['more.gr', 'More', 0, 'r', '4'], ['new.gr', 'Title', 1950, 's', '1']]);
});
test('Wikidata: one line a site, the earliest year, and no page inside another site', () => {
  const m = fromWikidata(wiki([['https://www.paper.gr/', 'Paper', '1950-01-01T00:00:00Z'], ['http://paper.gr/el/', 'Paper', '1931-01-01T00:00:00Z'], ['https://host.gr/pages/radio', 'Radio'], ['https://weather.gr', 'Weather'], ['not an address', 'X'], ['https://plain.gr']]));
  assert.deepEqual([...m], [['paper.gr', { name: 'Paper', year: 1931 }], ['plain.gr', { name: '', year: 0 }]]); assert.equal(fromWikidata(null).size, 0);
});

const months = monthsTo('2026-11', 24), fill = (codes, m) => new Map(Object.entries(codes).filter(([, c]) => c[m] !== '0').map(([d, c]) => [d, +c[m]]));
const codes = { 'first.gr': '1'.repeat(24), 'riser.gr': '4'.repeat(12) + '444433322222', 'faller.gr': '1'.repeat(14) + '2'.repeat(4) + '3'.repeat(6), 'cretenews.gr': '0'.repeat(18) + '333333', 'steady.gr': '1'.repeat(24), 'smallnews.gr': '5'.repeat(24) };
const data = () => { const read = months.map((m, i) => [m, i === 3 ? null : fill(codes, i)]); return { month: '2026-11', months, sites: build(new Map([['first.gr', 'First'], ['riser.gr', 'Riser'], ['gone.gr', 'Gone'], ['steady.gr', 'Steady']]), new Map([['faller.gr', { name: 'Faller', year: 1990 }], ['nowhere.gr', { name: 'Nowhere', year: 2001 }]]), read) }; };
test('the list: sites by hand stay without a group, others need one, and an address alone needs a high one', () => {
  const d = data(); assert.deepEqual(d.sites.map(s => [s[0], s[3]]), [['cretenews.gr', 'n'], ['faller.gr', 'w'], ['first.gr', 's'], ['gone.gr', 's'], ['riser.gr', 's'], ['steady.gr', 's']]); assert.equal(d.sites[2][4][3], '?', 'a month that did not load is not a month without visitors');
});
test('the order: the average of twelve months, and equal numbers share a rank', () => {
  const r = ranked(data()); assert.deepEqual(r.map(x => [x.rank, x.domain]), [[1, 'first.gr'], [1, 'steady.gr'], [3, 'faller.gr'], [4, 'riser.gr'], [5, 'cretenews.gr'], [6, 'gone.gr']]); assert.deepEqual([r[2].year, r[4].place, r[5].group], [1990, 'Crete', 0]);
  assert.equal(since(r[0].codes, months), 'since 2025-04'); assert.equal(since('111', ['a', 'b', 'c']), 'all 3 months'); assert.equal(since('211', ['a', 'b', 'c']), 'since b'); assert.deepEqual([groupName(1), groupName(4), groupName(0)], ['top 1,000', 'top 50,000', 'not in the report']);
});
test('the order: among sites with the same group in Greece the worldwide group decides, and a site without one comes last', () => {
  const s = (d, c, w) => [d, d, 0, 's', c, ...(w === undefined ? [] : [w])], at = l => ranked({ month: '2026-11', months: ['a', 'b'], world: true, sites: l }).map(r => [r.rank, r.domain]);
  assert.deepEqual(at([s('small.gr', '11', 6), s('none.gr', '11', 0), s('large.gr', '11', 4), s('late.gr', '21', 3), s('also.gr', '11', 4)]), [[1, 'also.gr'], [1, 'large.gr'], [3, 'small.gr'], [4, 'none.gr'], [5, 'late.gr']]); assert.deepEqual(at([s('a.gr', '11'), s('b.gr', '11')]), [[1, 'a.gr'], [1, 'b.gr']], 'a list from before');
  assert.equal(table(ranked({ month: 'x', months: ['x'], sites: [s('a.gr', '1', 4)] }), { month: 'x' })[1][6], 50000); assert.deepEqual(build(new Map([['a.gr', 'A']]), new Map(), [['2026-11', new Map([['a.gr', 1]])]], { world: new Map([['a.gr', 5]]) }), [['a.gr', 'A', 0, 's', '1', 5]]);
});
test('what moved in a year', () => { const m = moves(ranked(data())); assert.deepEqual([m.up, m.down, m.fresh].map(l => l.map(x => x.domain)), [['riser.gr'], ['faller.gr'], ['cretenews.gr']]); assert.deepEqual([m.up[0].by, m.down[0].by], [2, -2]); assert.deepEqual(moves(ranked({ month: 'x', months: ['x'], sites: [['a.gr', 'A', 0, 's', '1']] })), { up: [], down: [], fresh: [] }); });
test('the filters, with Greek letters and accents', () => {
  const r = ranked({ month: '2026-11', months: ['2026-11'], sites: [['tanea.gr', 'Τα Νέα', 0, 's', '1'], ['cretenews.gr', 'cretenews.gr', 0, 'n', '2'], ['haniotika-nea.gr', 'Haniotika Nea', 0, 'w', '3'], ['sport24.gr', 'Sport24', 0, 's', '1']] }), at = o => filter(r, o).map(x => x.domain);
  assert.deepEqual(at({ text: 'τα ΝΕΑ' }), ['tanea.gr']); assert.deepEqual(at({ place: 'Crete' }), ['cretenews.gr', 'haniotika-nea.gr']); assert.deepEqual(at({ place: 'Chania' }), ['haniotika-nea.gr']); assert.deepEqual(at({ place: '-' }), ['sport24.gr', 'tanea.gr']); assert.deepEqual(at({ about: 'Sport' }), ['sport24.gr']); assert.deepEqual(at({ about: '-' }), ['tanea.gr']); assert.deepEqual(at({ sure: true }).length, 3);
  assert.deepEqual(regions(r), [{ name: 'Crete', n: 2, places: [['Chania', 1], ['Crete', 1]] }]); const t = table(r, { month: '2026-11' }); assert.deepEqual(t[1].slice(0, 6), [1, 'Greece', 'sport24.gr', 'Sport24', 1000, '1.00']); assert.equal(t.every(x => x.length === t[0].length), true);
});

/** A row of the answer of Wikidata, as its service writes it. Items, owners and years are made up. */
const known = (site, item, o = {}) => Object.fromEntries(Object.entries({ site, item: 'http://www.wikidata.org/entity/' + item, links: '3', ...o }).map(([k, v]) => [k, { value: v }]));
test('what Wikidata knows: owner, year, seat and articles, and the right one of two things with one address', () => {
  const q = query(['skai.gr']); for (const s of ['<https://www.skai.gr/>', '<http://skai.gr>']) assert.ok(q.includes(s), s); assert.match(q, /FILTER NOT EXISTS \{ \?s pq:P582 \?gone \}/); assert.match(q, /FILTER NOT EXISTS \{ \?owner wdt:P570\|wdt:P576 \?ended \}/, 'nobody who has died'); assert.match(q, /FILTER NOT EXISTS \{ \?owner wdt:P31 wd:Q5 ; wikibase:sitelinks 0 \}/, 'no person without an article');
  const f = factsFrom([
    known('https://www.thepaper.gr/', 'Q11', { name_en: 'The Paper', start: '1922-01-01T00:00:00Z', owner: 'x:1', owner_en: 'Paper Mill', owner_el: 'Χαρτοποιία', seat: 'x:2', seat_en: 'Volos', wiki_el: 'https://el.wikipedia.org/wiki/%CE%97_%CE%95%CF%86%CE%B7%CE%BC%CE%B5%CF%81%CE%AF%CE%B4%CE%B1' }),
    known('https://www.thepaper.gr/', 'Q11', { name_en: 'The Paper', start: '1920-01-01T00:00:00Z', owner: 'x:3', owner_en: 'Ink House', seat: 'x:2', seat_en: 'Volos' }),
    known('http://thepaper.gr', 'Q12', { name_en: 'The Paper Radio', links: '40', start: '1988-01-01T00:00:00Z' }), known('http://alone.gr', 'Q13', { name_en: 'Something else', wiki_en: 'https://en.wikipedia.org/wiki/Something_else' }), known('https://alone.gr/', 'Q14', { links: '9' }), known('no address', 'Q15')], new Map([['thepaper.gr', 'The Paper']]));
  assert.deepEqual(f, { 'alone.gr': { q: 'Q14' }, 'thepaper.gr': { q: 'Q11', year: 1920, owners: [['Ink House', 'Ink House'], ['Paper Mill', 'Χαρτοποιία']], seat: ['Volos', 'Volos'], el: 'Η Εφημερίδα' } });
});

test('the collector: reads the months, keeps names when Wikidata is away, and rests until a new month', async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'news-')), asked = []; let wikiOk = true, worldOk = true, factsOk = true;
  const body = (i, g) => zlib.gzipSync('origin,rank\n' + Array.from({ length: 1200 }, (_, k) => `https://filler${k}.gr,500000`).join('\n') + `\nhttps://www.skai.gr,${g}\nhttps://www.volosnews.gr,10000\nhttps://thepaper.gr,5000\n`), files = { 202609: body(0, 5000), 202610: Buffer.from('no gzip'), 202611: body(2, 1000) };
  const s = http.createServer((q, r) => { asked.push(q.url.slice(0, 20)); if (q.url === '/world') { r.writeHead(worldOk ? 200 : 404); return r.end(worldOk ? body(0, 50000) : ''); } if (q.method === 'POST') { let b = ''; q.on('data', x => { b += x; }); q.on('end', () => { r.writeHead(factsOk ? 200 : 403); r.end(JSON.stringify({ results: { bindings: decodeURIComponent(b).includes('/www.skai.gr/') ? [known('https://www.skai.gr/', 'Q1', { owner: 'x:9', owner_en: 'Some House' })] : [] } })); }); return; } if (q.url.startsWith('/wiki')) { r.writeHead(wikiOk ? 200 : 403); return r.end(JSON.stringify(wiki([['https://www.thepaper.gr/', 'The Paper', '1922-01-01T00:00:00Z']]))); } const f = files[/(\d{6})\.csv\.gz/.exec(q.url)?.[1]]; r.writeHead(f ? 200 : 404); r.end(f || ''); }); await new Promise(ok => s.listen(0, '127.0.0.1', ok));
  const at = `http://127.0.0.1:${s.address().port}/`, run = (today, more = []) => new Promise(ok => execFile(process.execPath, ['scripts/greek-news.mjs', '--out', out, '--months', '4', '--today', today, ...more], { env: { PATH: process.env.PATH, CRUX_FILES: at, CRUX_WORLD: at + 'world', WIKIDATA: at + 'wiki' } }, (e, t) => ok([e?.code || 0, t]))), read = () => JSON.parse(fs.readFileSync(path.join(out, 'index.json'), 'utf8')), site = d => read().sites.find(x => x[0] === d);
  try {
    const [code, text] = await run('2026-12-24'); assert.equal(code, 0, text); assert.deepEqual(read().months, ['2026-09', '2026-10', '2026-11']); assert.deepEqual(site('skai.gr'), ['skai.gr', 'SKAI', 0, 's', '2?1', 4]); assert.deepEqual(site('thepaper.gr'), ['thepaper.gr', 'The Paper', 1922, 'w', '2?2', 2]); assert.deepEqual(site('volosnews.gr'), ['volosnews.gr', 'volosnews.gr', 0, 'n', '3?3', 3]); assert.equal(site('filler1.gr'), undefined);
    const facts = () => JSON.parse(fs.readFileSync(path.join(out, 'facts.json'), 'utf8')); assert.deepEqual(facts().sites, { 'skai.gr': { q: 'Q1', owners: [['Some House', 'Some House']] } }); assert.match(text, /facts: 1 of \d+ sites are in Wikidata, 0 with a year, 1 with an owner/);
    asked.length = 0; const [again, note] = await run('2026-12-25'); assert.equal(again, 0); assert.match(note, /nothing newer than 2026-11/); assert.equal(asked.length, 0);
    files[202612] = body(3, 1000); wikiOk = worldOk = factsOk = false; assert.equal((await run('2027-01-14'))[0], 0); assert.equal(read().month, '2026-12'); assert.deepEqual(site('thepaper.gr').slice(1, 4), ['The Paper', 1922, 'w']); assert.deepEqual([read().world, site('skai.gr')[5]], [true, 4], 'the worldwide groups of the last run stay');
    const [, tried] = await run('2027-02-14'); assert.match(tried, /nothing newer than 2026-12\nfacts: http_403 after 0 addresses, so the last file stays/); assert.equal(facts().updated, '2026-12-24');
    const kept = fs.readFileSync(path.join(out, 'index.json'), 'utf8'); for (const k of Object.keys(files)) delete files[k]; assert.equal((await run('2027-09-14'))[0], 1); assert.equal(fs.readFileSync(path.join(out, 'index.json'), 'utf8'), kept);
  } finally { s.close(); fs.rmSync(out, { recursive: true, force: true }); }
});
