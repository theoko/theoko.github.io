import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { most, ring } from '../tsearch/mini.js'; import { HUES, hue, onPaper, REST } from '../tsearch/palette.js'; import { FIRST, KINDS } from '../tsearch/answers.js'; import { sky } from '../tsearch/instant.js'; import { AIR } from '../tsearch/cards.js'; import { reach } from '../tsearch/all-map.js'; import { clock, edited, Large, meanings, opening } from '../tsearch/far-page.js';
const PAGES = ['index', 'graph', 'all', 'money', 'rankings', 'claude', 'selftest'], page = n => fs.readFileSync(new URL(`../tsearch/${n}.html`, import.meta.url), 'utf8');

test('ring: a phone draws fewer pages, and never more than there are', () => { assert.equal(most(1440, 9470), 9470); assert.equal(most(390, 9470), 3200); assert.equal(most(390, 24), 24); });
test('ring: it stays round the words, over the next part of the page and wider than a wide window', () => {
  for (const [w, h, bar] of [[1440, 900, 65], [1920, 1080, 65], [1280, 760, 65], [390, 844, 107], [320, 760, 107]]) {
    const y = (bar + h - 40) / 2, [a, b] = ring(w, h, y); assert.ok(b > h - 40 - y && b < 1.1 * (h - 40 - y), 'its lower rim meets the next part'); assert.ok(a >= w / 2, 'its sides reach the edges of the window'); assert.ok(a >= 0.8 * b, 'a narrow window does not press it flat');
  }
});
test('ring: the colours of the groups stand out on the dark and on the light ground', () => {
  const light = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }, ratio = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  assert.equal(onPaper('#ff0064'), '#94003a'); for (const c of HUES) { assert.ok(ratio(c, '#090b10') >= 3, c); assert.ok(ratio(onPaper(c), '#f6f5f1') >= 3, `${c} on paper`); } assert.equal(hue(99), REST);
});
test('kinds of result: every word that an address could have still works, five come first', () => {
  assert.deepEqual(KINDS.map(k => k[0]).sort(), ['ai', 'files', 'finance', 'forums', 'images', 'maps', 'news', 'notes', 'projects', 'videos', 'web']); assert.deepEqual(KINDS.slice(0, FIRST).map(k => k[0]), ['web', 'ai', 'images', 'videos', 'news']); assert.equal(new Set(KINDS.map(k => k[1])).size, KINDS.length);
});
test('weather: every sky has a drawing, by day and by night', () => { for (const code of [0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 99]) for (const day of [0, 1]) assert.match(AIR[sky(code, day).icon] || '', /^M/, `${code}`); });
test('pages: one name and one bar on all of them', () => {
  const bar = n => [...page(n).match(/<nav class="site-nav"[^>]*>(.*?)<\/nav>/)[1].matchAll(/<a href="([^"]+)"([^>]*)>([^<]+)</g)], links = n => bar(n).map(m => [m[1], m[3]]), open = { index: 'Search', graph: 'The map', all: 'The large map', money: 'Who owns what', rankings: 'Rankings', claude: undefined, selftest: undefined };
  for (const n of PAGES) { assert.deepEqual(links(n), links('index'), n); assert.ok(links(n).length <= 6); assert.deepEqual(bar(n).filter(m => m[2].includes('aria-current')).map(m => m[3]), [open[n]].filter(Boolean), n); assert.match(page(n), /<title>[^<]*tSearch[^<]*<\/title>/, n); assert.match(page(n), /<h1[ >]/, n); }
  for (const [, href] of bar('index').map(m => [0, m[1].split('?')[0]])) assert.ok(fs.existsSync(new URL(`../tsearch/${href === './' ? 'index.html' : href}`, import.meta.url)), href);
  for (const n of ['index', 'rankings', 'claude', 'selftest']) assert.match(page(n).match(/<footer.*?<\/footer>/s)[0], /href="claude\.html"/, `${n}: the page for Claude is in the foot`); for (const f of ['graph.html', 'all.html']) assert.match(page('index').match(/<ul class="rows">.*?<\/ul>/s)[0], new RegExp(`href="${f}"`));
  assert.equal(page('index').replace(/<[^>]*>/g, ' ').match(/teddy/g).length, 1 + (page('index').match(/teddy-theme/g) || []).length, 'the old name is explained once');
});
test('the large map begins with all its areas in sight', () => { assert.deepEqual(reach([{ x: 0.3, y: 0.5, r: 0.1 }, { x: 0.7, y: 0.6, r: 0.2 }]).map(Math.round), [200, 900, 400, 800]); assert.deepEqual(reach([]), [0, 1000, 0, 1000]); });
test('the large index: a search in Greek has its line and its ages in Greek', async () => {
  const at = new Date(2026, 11, 23, 15, 5), wide = (el, rest, silent = null) => ({ search: async () => ({ hits: [], el, silent, index: { now: { at, pages: 500252, rest } } }) }), told = async (...x) => (await new Large(null, wide(...x)).search('x')).told; assert.match(await told(true), /^Οι καλύτερες από 500\.252 σελίδες, από τη Βικιπαίδεια όπως ήταν στις .*15:05, σε \d+(?:,\d+)? δευτερόλεπτα$/); assert.match(await told(false), /^The best of 500,252 pages, from Wikipedia as it was at .*3:05.PM, found in \d+\.\d\d s$/);
  const rest = { read: '20261220', head: { pages: 6800000 } }; assert.match(await told(true, rest), /^Οι καλύτερες από 7\.300\.252 σελίδες, .*15:05, οι λιγότερο γνωστές όπως ήταν στις 20 Δεκεμβρίου, σε \d/); assert.match(await told(true, rest, new Error('no answer')), /^Οι καλύτερες από 500\.252 σελίδες, από τη Βικιπαίδεια όπως ήταν στις 23 Δεκεμβρίου, 15:05, σε [\d,]+ δευτερόλεπτα\. Το ευρετήριο με τις 6\.800\.000 λιγότερο γνωστές σελίδες δεν απάντησε\.$/);
  assert.equal(clock(at, at, true), '15:05'); const now = 1_800_000_000_000; assert.deepEqual([0.2, 1.5, 5, 30, 49].map(x => edited(now / 1000 - x * 3600, now, true)), ['άλλαξε την τελευταία ώρα', 'άλλαξε πριν από μία ώρα', 'άλλαξε πριν από 5 ώρες', 'άλλαξε χθες', '']);
});
test('the large index: what Wikipedia puts over a page about other meanings of its name is not quoted', () => {
  assert.equal(opening('Για άλλες χρήσεις, δείτε: Μπλονκία (αποσαφήνιση). Το «Χάνδακας» ανακατευθύνει εδώ. Για άλλες χρήσεις, δείτε: Χάνδακας. Η Μπλονκία είναι πόλη.'), 'Η Μπλονκία είναι πόλη.'); assert.equal(opening('Αυτό το λήμμα αφορά την πόλη. Για την θεότητα των αρχαίων, δείτε: Αθηνά. Να μη συγχέεται με Αθήνα. Η πόλη.'), 'Η πόλη.'); assert.equal(opening('Look up Blonk or blonk in Wiktionary, the free dictionary. Blonk may refer to:'), 'Blonk may refer to:');
  for (const t of ['Για την Ελλάδα ήταν μια δύσκολη χρονιά.', 'Look up is a song.', 'Για άλλες χρήσεις, δείτε: Μόνο αυτό.', '']) assert.equal(opening(t), t); assert.equal(opening(undefined), '');
  for (const t of ['Blonk may refer to:', 'Mercury most commonly refers to: Mercury (planet)', 'Ο όρος Άλφα μπορεί να αναφέρεται σε:']) assert.ok(meanings(t), t); assert.ok(!meanings('A mole is an animal. The word may refer to a spy.'));
});
