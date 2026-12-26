// Questions to Greece News Sites that need more than the numbers of the list. The list here is made up; only the addresses that a rule names by hand are real ones.
import test from 'node:test'; import assert from 'node:assert/strict';
import { ranked, skip, placeOf, aboutOf } from '../greece-news-sites/logic.js';
import { READ } from '../greece-news-sites/seed.js';
import { fits, say } from '../greece-news-sites/ask.js';

const M = 24, same = c => c.repeat(M), site = (domain, name, codes, { year = 0, world = 0, from = 's' } = {}) => [domain, name, year, from, codes, world];
const DATA = { updated: '2026-12-24T04:40Z', rules: 4, month: '2026-11', months: Array.from({ length: M }, (_, i) => new Date(Date.UTC(2024, 11 + i, 1)).toISOString().slice(0, 7)), sites: [
  site('protomade.gr', 'Proto Fyllo', same('1'), { world: 1 }), site('imerologio.gr', 'Imerologio', same('1'), { year: 1921, world: 2 }), site('tovima.gr', 'To Vima', same('1'), { world: 2 }), site('tovima.com', 'To Vima International', same('3')), site('neakritimade.gr', 'Nea Kriti Made', same('2')), site('chanianewsmade.gr', 'chanianewsmade.gr', same('3')),
  site('lesvosmade.gr', 'Lesvos Made', same('4')), site('serresmade.gr', 'Serres Made', same('2')), site('kavalamade.gr', 'Kavala Made', same('3')), site('athinorama.gr', 'Athinorama', same('2')), site('sportmade.gr', 'Sport Made', same('2'), { world: 3 }), site('goalmade.gr', 'Goal Made', '2'.repeat(12) + '3'.repeat(12)), site('moneymade.gr', 'Money Made', '3'.repeat(12) + '1'.repeat(12)),
  site('climbmade.gr', 'Climb Made', '2'.repeat(12) + '1'.repeat(12)), site('goneby.gr', 'Gone By', '4'.repeat(10) + '0'.repeat(14)), site('energypress.gr', 'Energypress', same('3')), site('queen.gr', 'Queen.gr', same('2')), site('news.gr', 'news.gr', same('3')), site('biotypos.gr', 'biotypos.gr', same('3'), { from: 'n' }),
] };
const ALL = ranked(DATA), look = text => fits(ALL, { text }), names = text => look(text).rows.map(r => r.name).sort(), full = text => say(ALL, DATA, look(text)), told = text => full(text)?.lines.join(' ') ?? '', all = (list, re) => { for (const s of list) assert.match(told(s), re, s); };

test('sites that were opened: names, places, and four that are no news sites', () => {
  assert.ok(READ.size >= 180); assert.ok([...READ].every(([d, name]) => name && name !== d), 'every one has a name');
  for (const d of ['biotypos.gr', 'cityofxanthi.gr', 'idealpress.gr', 'trikalacity.gr']) { assert.ok(skip(d), d); assert.ok(!READ.has(d), d); } assert.ok(!ALL.some(r => r.domain === 'biotypos.gr'), 'kept out also when the data still has it');
  assert.equal(placeOf('proininews.gr', '').place, 'Kavala'); assert.equal(placeOf('eidisis.gr', '').place, 'Kilkis'); assert.equal(placeOf('pylinews.gr', '').place, 'Trikala'); assert.equal(placeOf('notospress.gr', '').place, 'Peloponnese'); assert.ok(!placeOf('candianews.gr', '')?.place); assert.equal(aboutOf('rednews.gr', ''), 'Sport');
});
test('how the list is made', () => {
  all(['what does the rank mean?'], /average group of twelve months/); all(['πώς βγαίνει η σειρά;'], /μέση ομάδα δώδεκα μηνών/); all(['does it count phones?', 'μετράει τα κινητά;'], /Chrome/); all(['can I add my site?'], /10,000/); all(['πώς προσθέτω το site μου;'], /10\.000/); all(['who made this list?'], /^It is not an official list\./);
  all(['who reads imerologio?', 'are fewer people reading news?'], /does not say who opens it/); all(['ποιος διαβάζει το ημερολόγιο;'], /Δεν λέει ποιοι το ανοίγουν/);
});
test('what a site has and the list does not know', () => {
  all(['how many copies does imerologio sell?'], /^How many copies are sold is not on this list.* See imerologio\.gr\.$/); all(['phone number of imerologio'], /^The phone or the address/); all(['τηλέφωνο του ημερολόγιο'], /^Το τηλέφωνο και τη διεύθυνση δεν/); all(['which sites have a paywall?'], /^What it costs is not on this list/); all(['is imerologio left or right?', 'is imerologio any good?'], /does not judge what a site writes/); all(['είναι καλό το ημερολόγιο;'], /Δεν κρίνει/);
  all(['is there an english version of to vima?'], /^Yes, a site of its own: To Vima International, tovima\.com\.$/); all(['is imerologio in english?'], /knows no English site of Imerologio/);
});
test('one site and a group: in it, since when, and who stands next', () => {
  assert.match(told('is imerologio in the top 1000?'), /^Yes\. Imerologio is in the top 1,000 of Greece/); assert.match(told('is goal made in the top 1000?'), /^No\. Goal Made is in the top 10,000 of Greece/); assert.match(told('is proto fyllo in the top 10?'), /^Yes\. Proto Fyllo is number 1 on this list\.$/); assert.match(told('είναι το ημερολόγιο στα πρώτα 1000;'), /^Ναι\. Imerologio: στα πρώτα 1\.000 της Ελλάδας/);
  assert.equal(told('when did climb made enter the top 1000?'), 'Climb Made came into the top 1,000 in December 2025. In all it was there in 12 of 24 months.'); assert.match(told('when did imerologio enter the top 1000?'), /was there already in December 2024, the first month here, and in 24 of 24 months/); assert.match(told('when did goal made enter the top 1000?'), /was not in the top 1,000 in any of the 24 months/); assert.match(told('πότε μπήκε το climb made στα πρώτα 1000;'), /^Climb Made: μπήκε στα πρώτα 1\.000 τον Δεκέμβριο του 2025\./);
  assert.deepEqual(names('sites that went from the top 5000 to the top 1000'), ['Climb Made']); assert.deepEqual(names('which site is above imerologio?'), ['Proto Fyllo']); assert.match(told('is goneby still online?'), /not in the report/);
});
test('parts of the country larger than a region', () => {
  assert.deepEqual(names('news from macedonia'), ['Kavala Made', 'Serres Made']); assert.deepEqual(names('νέα από τη Μακεδονία'), ['Kavala Made', 'Serres Made']); assert.deepEqual(names('sites in the aegean'), ['Lesvos Made']); assert.deepEqual(names('biggest site outside athens'), ['Kavala Made', 'Lesvos Made', 'Nea Kriti Made', 'Serres Made', 'chanianewsmade.gr']);
  assert.match(told('athens local news'), /^About life in the city: Athinorama\./); assert.deepEqual(names('τι διαβάζουν στην Κρήτη;'), ['Nea Kriti Made', 'chanianewsmade.gr']);
  const each = full('the first local site of each region'); assert.equal(each.table.list.length, new Set(ALL.map(r => r.region).filter(Boolean)).size);
});
test('subjects that the list has no word for', () => {
  assert.deepEqual(names('energy news'), ['Energypress']); assert.match(told('energy news'), /^One site on the list is about energy: Energypress\. It was picked by hand/); assert.deepEqual(names('περιοδικά για γυναίκες'), ['Queen.gr']); assert.match(told('for women'), /^One site on the list is for women: Queen\.gr\./); all(['recipes', 'συνταγές'], /(?:only about recipes|μόνο για τις συνταγές)/); assert.equal(look('recipes').rows.length, 0);
  all(['politics', 'world news', 'politics and economy'], /^The list has no subject for politics or for foreign news\./); all(['top sites in cyprus'], /Cyprus are left out/); all(['blogs'], /^Blogs were not collected/);
});
test('names by their letters, and one by chance', () => {
  assert.deepEqual(names('sites that start with a'), ['Athinorama']); assert.deepEqual(names('που αρχίζουν από σ'), ['Serres Made', 'Sport Made']); assert.deepEqual(names('sites ending in .com'), ['To Vima International']); assert.deepEqual(names('sites with vima in the name'), ['To Vima', 'To Vima International']); assert.match(told('sites with zebra in the name'), /^No site has “zebra” in its name\.$/);
  const r = full('random site'); assert.equal(r.picks.length, 1); assert.ok(ALL.includes(r.picks[0]));
});
test('a site of the list is still found by its name, and "the news" alone is none', () => {
  for (const r of ALL) for (const s of [r.name, r.domain]) assert.ok(look(s).rows.includes(r), s); assert.ok(!look('I want to read the news in English').rows.some(r => r.domain === 'news.gr'));
});
test('Greek questions get Greek answers', () => {
  for (const s of ['πώς βγαίνει η σειρά;', 'είναι το ημερολόγιο στα πρώτα 1000;', 'νέα από τη Μακεδονία', 'συνταγές', 'πολιτικά', 'τυχαίο site', 'που αρχίζουν από σ', 'με κατάληξη .com', 'μπλογκ', 'τοπικά νέα αθήνας', 'έχει το ημερολόγιο αγγλική έκδοση;', 'το πρώτο τοπικό site κάθε περιφέρειας']) { const l = told(s); assert.ok(l, s); assert.doesNotMatch(l, /\b(?:the|of|is|are|and|with|sites? (?:in|on))\b/, s); }
});
