// Who owns a news site, where it has its seat and what kind it is, and the sites that somebody keeps at the top. The sites, owners and years are made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { ranked } from '../greece-news-sites/logic.js';
import { entry, kin, pages, withFacts } from '../greece-news-sites/facts.js';
import { kept, mine, toggle } from '../greece-news-sites/mine.js';
import { fits, say } from '../greece-news-sites/ask.js';

const M = 24, same = c => c.repeat(M), site = (domain, name, codes, year = 0) => [domain, name, year, 's', codes, 0], HOUSE = ['Paper Mill Group', 'Όμιλος Χαρτοποιία'];
const DATA = { updated: '2026-12-24T04:40Z', rules: 4, month: '2026-11', months: Array.from({ length: M }, (_, i) => new Date(Date.UTC(2024, 11 + i, 1)).toISOString().slice(0, 7)), sites: [
  site('protomade.gr', 'Proto Fyllo', same('1')), site('imerologio.gr', 'Imerologio', same('1'), 1921), site('sportmade.gr', 'Sport Made', same('2')), site('chanianewsmade.gr', 'Chania Made', same('3')), site('kavalamade.gr', 'Kavala Made', same('3')), site('chiosmade.gr', 'Chios Made', same('4')), site('goalmade.gr', 'Goal Made', '2'.repeat(12) + '3'.repeat(12)), site('climbmade.gr', 'Climb Made', '2'.repeat(12) + '1'.repeat(12)),
] };
const FACTS = { sites: {
  'protomade.gr': { q: 'Q11', year: 1950, owners: [HOUSE], seat: ['Athens', 'Αθήνα'], el: 'Πρώτο Φύλλο' }, 'sportmade.gr': { q: 'Q12', owners: [HOUSE] }, 'imerologio.gr': { q: 'Q13', year: 1930, owners: [['Ink House S.A.', 'Μελάνι Α.Ε.']], en: 'Imerologio (paper)' }, 'climbmade.gr': { q: 'Q14', year: 1950 },
} };
const ALL = withFacts(ranked(DATA), FACTS), at = d => ALL.find(r => r.domain === d), look = text => fits(ALL, { text }), full = text => say(ALL, DATA, look(text)), told = text => full(text)?.lines.join(' ') ?? '', all = (list, re) => { for (const s of list) assert.match(told(s), re, s); };

test('what is known hangs on the site, and the year of the list goes first', () => {
  assert.equal(at('protomade.gr').year, 1950); assert.equal(at('imerologio.gr').year, 1921); assert.equal(at('kavalamade.gr').known, undefined); assert.deepEqual(kin(ALL, at('protomade.gr')).map(r => r.domain), ['sportmade.gr']); assert.deepEqual(kin(ALL, at('climbmade.gr')), []);
  assert.deepEqual(pages(at('protomade.gr')), [['Greek', 'el', 'https://el.wikipedia.org/wiki/' + encodeURIComponent('Πρώτο_Φύλλο')]]); assert.equal(entry(at('protomade.gr')), 'https://www.wikidata.org/wiki/Q11'); assert.deepEqual(pages(at('kavalamade.gr')), []); assert.equal(withFacts([{ domain: 'x.gr' }], null)[0].known, undefined);
});
test('who owns a site', () => {
  all(['who owns Proto Fyllo?', 'who is the owner of protomade.gr', 'sites with the same owner as protomade.gr'], /^Proto Fyllo: the owner is Paper Mill Group\. The same owner has Sport Made\. .*Wikidata, which anybody can edit/);
  all(['σε ποιον ανήκει το protomade.gr;', 'ποιος είναι ο ιδιοκτήτης του Proto Fyllo'], /^Proto Fyllo, ιδιοκτήτης: Όμιλος Χαρτοποιία\. .*Sport Made\. .*Wikidata/); assert.match(told('who owns Imerologio'), /the owner is Ink House S\.A\. This/, 'one full stop');
  all(['who owns Kavala Made'], /^Who owns Kavala Made is not known here: Wikidata does not name an owner\. .*“Ταυτότητα”/); all(['ποιος έχει το Kavala Made'], /^Kavala Made: δεν ξέρουμε σε ποιον ανήκει.*«Ταυτότητα»/); assert.equal(full('who owns Kavala Made').links[0][1], 'https://kavalamade.gr');
});
test('what an owner has, and who has more than one', () => {
  all(['what does Paper Mill Group own', 'which sites belong to paper mill', 'paper mill group'], /^Paper Mill Group owns 2 sites of the list: Proto Fyllo and Sport Made\./); all(['τι έχει η Χαρτοποιία'], /^Όμιλος Χαρτοποιία: έχει 2 sites της λίστας/); all(['what does Ink House own'], /owns one site of the list: Imerologio\./);
  all(['which owner has the most sites', 'who are the owners', 'media groups'], /^Owners with more than one site of the list: Paper Mill Group \(Proto Fyllo and Sport Made\)\. The owner is known for 3 of 8 sites\./); all(['όμιλοι μέσων ενημέρωσης'], /^Όσοι έχουν πάνω από ένα site/);
  all(['is protomade.gr the same company as sportmade.gr'], /^Yes, .* have the same owner: Paper Mill Group/); all(['do protomade.gr and imerologio.gr have the same owner'], /^No\. Proto Fyllo: Paper Mill Group\. Imerologio: Ink House/); all(['is protomade.gr the same company as kavalamade.gr'], /^That is not known here/);
});
test('where a site has its seat, and what kind it is', () => {
  all(['where is Proto Fyllo based', 'where are the offices of protomade.gr'], /^The seat of Proto Fyllo: Athens\. .*Wikidata/); all(['πού έχει έδρα το Proto Fyllo'], /^Proto Fyllo: έδρα, Αθήνα\./); all(['where is Chania Made based'], /^Chania Made writes about Chania\. Where its offices are is not known here\.$/); all(['where is Sport Made based'], /^Where Sport Made has its seat is not known here\.$/);
  all(['what kind of site is Sport Made'], /^Sport Made is a news site about sport, for the whole country\. Its owner is Paper Mill Group, says Wikidata\. It is number \d of 8/); all(['τι είδους site είναι το Chania Made'], /^Chania Made: ειδησεογραφικό site με ειδήσεις κάθε είδους, για .*Χανιά/); all(['what is Climb Made'], /news of every kind, for the whole country\. It began in 1950\./);
});
test('a year by itself, where the numbers come from, and words that found nothing before', () => {
  all(['started in 1950', 'sites founded in 1950'], /^Founded in 1950: (?:Climb Made, Proto Fyllo|Proto Fyllo, Climb Made)\./); all(['από πότε υπάρχει το imerologio.gr'], /ιδρύθηκε το 1921/); all(['fastest growing sites'], /higher group than a year ago/);
  all(['where does the data come from?', 'how do you measure popularity?', 'how is the ranking made'], /^Google publishes once a month/); all(['πώς μετράτε τη δημοφιλία', 'από πού βγαίνουν τα νούμερα'], /^Η Google δημοσιεύει/); all(['which islands have their own newspaper', 'ποια νησιά έχουν δικό τους σάιτ;'], /(?:Chios|Χίος)|(?:Crete|Κρήτη)/);
  all(['sites without ads'], /ads is not on this list/); all(['neutral news sites'], /does not judge/); all(['crypto news', 'fact checking sites', 'public sector jobs'], /^No site on the list is only about/); all(['bottom 10'], /^Last by the average of twelve months/);
});
test('a year of the report: who was opened most, one site, and a year that is not there', () => {
  all(['top sites in 2025', 'most popular news site in 2025', 'what was first in 2025'], /^2 sites were in the top 1,000 in every month of 2025: (?:Imerologio and Proto Fyllo|Proto Fyllo and Imerologio)\. The report does not tell them apart\. After them: Climb Made/); all(['ποιο ήταν πρώτο το 2025'], /^2 sites ήταν στα πρώτα 1\.000 όλους τους μήνες του 2025: /);
  all(['top sites in 2026'], /^3 sites were in the top 1,000 in every month from January 2026 to November 2026: /); all(['sites in 2024'], /in the top 1,000 in December 2024: /); all(['biggest sites in 2023'], /^This page has the months from December 2024 to November 2026, so 2023 is not in it\.$/);
  all(['Proto Fyllo in 2025'], /^Proto Fyllo: in the top 1,000 in every month of 2025\.$/); all(['goalmade.gr in 2025'], /^Goal Made in 2025: in the top 5,000 in 11 months, in the top 10,000 in 1 month\.$/); all(['το protomade.gr το 2025'], /^Proto Fyllo: στα πρώτα 1\.000 όλους τους μήνες του 2025\.$/); all(['top sport sites in 2025'], /^Sport: Sport Made was opened most in 2025\.|^Sport: .*Sport Made/);
});
test('the sites that somebody keeps: in the browser, in their order, and none when nothing is saved', () => {
  const map = new Map(), store = { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), removeItem: k => map.delete(k) }, broken = { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); }, removeItem() { throw new Error('no'); } };
  assert.deepEqual(kept(store), []); assert.deepEqual(toggle('sportmade.gr', store), ['sportmade.gr']); assert.deepEqual(toggle('gone.gr', store), ['sportmade.gr', 'gone.gr']); toggle('protomade.gr', store); assert.deepEqual(mine(ALL, store).map(r => r.domain), ['sportmade.gr', 'protomade.gr'], 'one that left the list is passed over');
  toggle('sportmade.gr', store); toggle('gone.gr', store); assert.deepEqual(toggle('protomade.gr', store), []); assert.equal(map.size, 0, 'an empty list leaves nothing behind'); for (const x of ['no json', '{"a":1}', '[1,null]']) { map.set('greece-news-sites:mine', x); assert.deepEqual(kept(store), [], x); } assert.deepEqual(kept(broken), []); assert.equal(toggle('sportmade.gr', broken), null);
});
test('“my sites” shows them, and says how when there are none', () => {
  all(['my sites', 'my favourites'], /^You keep no site at the top yet/); all(['τα δικά μου', 'τα αγαπημένα μου'], /^Δεν κρατάς ακόμα/); assert.equal(look('my sites').rows.length, 0);
  for (const d of ['sportmade.gr', 'protomade.gr']) at(d).kept = true; try { all(['my sites', 'show me my favourites'], /^You keep 2 sites at the top: Proto Fyllo and Sport Made\./); all(['τα δικά μου'], /^Κρατάς στην αρχή 2 sites/); } finally { for (const r of ALL) delete r.kept; }
});
