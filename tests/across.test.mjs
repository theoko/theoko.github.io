// A Greek question asked again in English, with a dictionary of made-up pages in the shape that Wiktionary has.
import test from 'node:test'; import assert from 'node:assert/strict';
import { across, lemmas, meanings } from '../tsearch/across.js'; import { digs } from '../tsearch/deep-card.js'; import { aka, common, own, single } from '../tsearch/deep.js';

const G = (...l) => `==English==\n# nothing\n==Greek==\n===Word===\n${l.map(x => '# ' + x).join('\n')}\n==Latin==\n# [[wrong]]`;
const PAGES = {
  κοιμάμαι: G('to [[sleep]], be [[asleep]]'), αλμυρή: G('{{infl of|el|αλμυρός||nom|f|s}}'), αλμυρός: G('[[salty]], [[saline]]'), θάλασσα: G('[[sea]] {{gloss|water, with [[salt]]}}'), γερνάω: G('{{lb|el|intransitive}} to [[grow]] [[old]], [[age]]'), γερνώ: G('{{alt form|el|γερνάω}}'), πεινάω: G('to be [[hungry]], be [[famished]]'),
  βρέχει: G('{{infl of|el|βρέχω||3s|pres}}').replace('\n==Latin', '\n## he/she/it [[dampen]]s\n## {{lb|el|impersonal}} it [[rain#Verb|rain]]s\n==Latin'), πράσινα: G('{{infl of|el|πράσινος||nom|n|p}}'), πράσινος: G('of [[green]] color/colour {{gloss|as of leaves}}', '[[unripe]]'), φύλλα: G('{{infl of|el|φύλλο||nom|p}}'), φύλλο: G('{{lb|el|botany}} [[leaf]] {{qf|of plant}}; [[blade]]', '[[sheet]]'), γάτες: G('{{infl of|el|γάτα||nom|p}}'), γάτα: G('[[cat]]'), γουργουρίζω: G('to [[purr]]'), χρώμα: G('{{l-UK-US|col|our}}'),
}, book = async l => new Map(l.filter(t => PAGES[t]).map(t => [t, PAGES[t]])), said = async (q, kind = 'why') => (await across(q, kind, book))?.query ?? null;

test('a verb is looked for under the form that a dictionary has', () => {
  for (const [w, l] of [['κοιμόμαστε', 'κοιμάμαι'], ['χασμουριόμαστε', 'χασμουριέμαι'], ['ονειρευόμαστε', 'ονειρεύομαι'], ['φτερνιζόμαστε', 'φτερνίζομαι'], ['κλαίμε', 'κλαίω'], ['κόβουμε', 'κόβω'], ['πεινάμε', 'πεινάω'], ['πετάνε', 'πετάω'], ['πέφτουν', 'πέφτω'], ['λειτουργεί', 'λειτουργώ'], ['πονάει', 'πονάω']]) assert.ok(lemmas(w).includes(l), `${w}: ${lemmas(w)}`);
});
test('what a page says that a word means, without its labels and examples', async () => {
  const of = async w => meanings([w], await book([w])); assert.deepEqual((await of('γερνάω')).english, ['grow old', 'age']); assert.deepEqual(await of('γερνώ'), { more: 'γερνάω' }); assert.deepEqual((await of('πράσινος')).english, ['green', 'unripe']); assert.deepEqual((await of('χρώμα')).english, ['colour']); assert.deepEqual((await of('βρέχει')).english, ['rain']); assert.equal(await of('μπουζόκλα'), null);
});
test('the question in English as somebody would write it', async () => {
  for (const [q, e] of [['γιατί κοιμόμαστε', 'why do we sleep'], ['γιατί η θάλασσα είναι αλμυρή;', 'why is the sea salty'], ['Γιατί γερνάμε;', 'why do we age'], ['γιατί πεινάμε', 'why are we hungry'], ['γιατί βρέχει', 'why does it rain'], ['γιατί τα φύλλα είναι πράσινα', 'why is the leaf green'], ['γιατί γουργουρίζουν οι γάτες', 'why does the cat purr'], ['γιατί κοιμόμαστε μπουζόκλα', null]]) assert.equal(await said(q), e, q);
  assert.equal(await said('πού κοιμούνται οι γάτες', 'where'), 'where does the cat sleep');
});
test('the English Wikipedia is asked only when the Greek one has no answer', async () => {
  const hosts = new Set(), text = 'People sleep because the body has to rest. '.repeat(3), ask = async (host, p) => { hosts.add(host); if (host.startsWith('el')) return { query: {} }; if (p.list) return { query: { search: [{ title: 'Sleep' }] } }; return { query: { pages: [{ title: 'Sleep', extract: text, fullurl: 'https://en.wikipedia.org/wiki/Sleep' }] } }; };
  const r = await digs('γιατί κοιμόμαστε', { kind: 'why', el: true }, [], ask, book); assert.equal(r.asked, 'why do we sleep'); assert.match(r.list[0].s, /because the body has to rest/); assert.deepEqual([...hosts], ['el.wikipedia.org', 'en.wikipedia.org']);
  assert.equal((await digs('why do we sleep', { kind: 'why', el: false }, [], ask, book)).asked, undefined);
});
test('the Dead Sea is one sea, and is no answer about the sea', () => {
  const q = 'why is the sea salty', small = common(q, [{ title: 'Sea', extract: 'A sea is a large body of water.' }]); assert.ok(own(q).includes('Sea')); assert.ok(aka(q).includes('Seawater'));
  for (const t of ['Dead Sea', 'Dead Sea salt', 'Sea World']) assert.equal(single(q, t, small), true, t); for (const t of ['Sea', 'Seawater', 'Sea ice', 'Salinity']) assert.equal(single(q, t, small), false, t); assert.equal(single('why is the dead sea salty', 'Dead Sea', small), false);
  for (const [t, one] of [['Age of Enlightenment', true], ['Bronze Age', true], ['Old age', false], ['Ageing', false]]) assert.equal(single('why do we age', t, new Set(['age'])), one, t);
  assert.equal(single('γιατί γαβγίζουν οι σκύλοι', 'Τσιουάουα (σκύλος)', new Set()), true); assert.equal(single('γιατί γαβγίζουν οι σκύλοι', 'Σκύλος', new Set()), false); assert.equal(single('why is the river nile long', 'Nile (river)', new Set()), false);
  assert.equal(common('why is mars red', [{ title: 'Mars', extract: 'Mars is a planet, and Mars is red.' }]).size, 0);
  const e = 'why did the roman empire fall', s = common(e, [{ title: 'Empire', extract: 'An empire is a realm.' }]); assert.equal(single(e, 'Fall of the Western Roman Empire', s), false); assert.equal(single(e, 'Ottoman Empire', s), true);
});
