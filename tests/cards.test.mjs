// The cards that tSearch puts over the results, drawn on a stand-in for the page that has only what they use.
import test from 'node:test'; import assert from 'node:assert/strict';
import { card } from '../tsearch/cards.js'; import { deepCard } from '../tsearch/deep-card.js'; import { tieCard } from '../tsearch/ties-card.js';
class El {
  constructor(data) { Object.assign(this, { data, nodeType: 1, kids: [], names: new Set(), on: {}, up: null, hidden: false }); this.classList = { add: x => this.names.add(x), remove: x => this.names.delete(x), toggle: (x, on) => this.names[on ? 'add' : 'delete'](x) }; }
  setAttribute(k, v) { if (k === 'class') this.names = new Set(v.split(' ')); } addEventListener(k, f) { this.on[k] = f; }
  append(x) { x.remove(); x.up = this; this.kids.push(x); } replaceChildren() { for (const x of [...this.kids]) x.remove(); }
  remove() { if (this.up) this.up.kids.splice(this.up.kids.indexOf(this), 1); this.up = null; } replaceWith(x) { x.up = this.up; this.up.kids[this.up.kids.indexOf(this)] = x; this.up = null; }
  get nextSibling() { return this.up.kids[this.up.kids.indexOf(this) + 1]; } get lastChild() { return this.kids.at(-1); } get textContent() { return this.data ?? this.kids.map(x => x.textContent).join(' '); }
  all(name) { return this.kids.flatMap(x => (x.names.has(name) ? [x] : []).concat(x.all(name))); }
}
/** The page and the network of one test. `answer` gets the address and gives what the service says, or throws. */
const stand = (t, answer) => { const had = [globalThis.document, globalThis.fetch]; t.after(() => { [globalThis.document, globalThis.fetch] = had; }); globalThis.document = { createElement: () => new El(), createElementNS: () => new El(), createTextNode: s => new El(s) }; globalThis.fetch = async u => ({ ok: true, json: async () => answer(String(u)) }); };
const later = async (t, ms = 0) => { for (let i = 0; i < 6; i++) { await new Promise(r => setImmediate(r)); if (ms) t.mock.timers.tick(ms); } };

test('every answer has the same card with a name of its own, and those that are certain at once say so', t => {
  stand(t, () => ({})); for (const [q, name, said] of [['2^64', 'Sum', '18,446,744,073,709,551,616'], ['half a mile in km', 'Units', '0.804672 kilometers'], ['easter 2027', 'Easter 2027', 'Sunday, May 2'], ['πότε γιορτάζει ο Γιώργος', 'Ονομαστικη εορτη', 'Άγιος Γεώργιος'], ['when do the clocks change 2031', 'Clocks', 'Sunday, March 30, 2031'], ['tip 15% on $84 for 4', 'TIP', '$24.15 each'], ['stopwatch', 'Stopwatch', '0:00'], ['roll 3 dice', 'DICE', '3 dice with 6 sides'], ['next full moon', 'Moon', 'The next full moon']]) { const c = card(q, () => {}, () => false), text = c.el.textContent; assert.equal(c.el.kids[0].textContent.toLowerCase(), name.toLowerCase(), q); assert.ok(text.includes(said), `${q}: ${text}`); assert.ok(c.settled, q); }
  assert.equal(card('greek mythology', () => {}, () => false), null);
});
test('a place that is not there takes its card away, and a country with several clocks asks for the part', async t => {
  stand(t, u => (/name=Australia/.test(u) ? { results: [{ name: 'Australia', country: 'Australia', country_code: 'AU', feature_code: 'PCLI' }] } : { results: [] })); const asked = [];
  for (const q of ['time in Nowhere', 'weather in Nowhere', 'sunset in Nowhere', 'time difference between Nowhere and Neverland']) { const c = card(q, () => {}, () => false); assert.ok(!c.el.hidden && c.el.textContent.includes('Looking for Nowhere'), q); await later(t); assert.ok(c.el.hidden && !c.el.names.has('sure'), q); }
  for (const [q, next] of [['weather in Australia', 'weather Perth'], ['sunset in Australia', 'sunset in Perth']]) { const c = card(q, x => asked.push(x), () => false); await later(t); const l = c.el.all('kg-chip'); assert.deepEqual(l.map(x => x.textContent), ['Sydney', 'Brisbane', 'Adelaide', 'Darwin', 'Perth']); l[4].on.click(); assert.equal(asked.at(-1), next); }
});
test('the cards with two clocks say in words where the places are from', async t => {
  stand(t, u => ({ results: [/Athens|Αθήνα/.test(decodeURIComponent(u)) ? { name: 'Athens', country: 'Greece', country_code: 'GR', timezone: 'Europe/Athens', population: 664046 } : { name: 'New York', country: 'United States', country_code: 'US', timezone: 'America/New_York', population: 8804190 }] }));
  for (const [q, end] of [['5pm Athens in New York', 'Places from  Open-Meteo , clocks from your device.'], ['time difference between Athens and New York', 'Places from  Open-Meteo , clocks from your device.'], ['διαφορά ώρας Αθήνα Νέα Υόρκη', 'Οι τόποι από το  Open-Meteo , τα ρολόγια από τη συσκευή σου.']]) { const c = card(q, () => {}, () => false); await later(t); assert.ok(!c.el.hidden && c.el.textContent.endsWith(end), `${q}: ${c.el.textContent}`); }
});
test('a service that does not answer: the card says so and names no source', async t => {
  stand(t, () => { throw new Error('down'); }); t.mock.timers.enable({ apis: ['setTimeout'] });
  for (const q of ['time in Sparta', 'weather in Sparta', 'sunset in Sparta', 'time difference between Sparta and Corinth', '5pm Sparta in Corinth', 'will it rain tomorrow in Sparta', 'best time to visit Sparta']) { const c = card(q, () => {}, () => false); await later(t, 1300); assert.ok(!c.el.hidden && !c.el.names.has('sure'), q); assert.match(c.el.textContent, /did not answer\. Search again in a moment\.$/, q); assert.ok(!/Open-Meteo/.test(c.el.textContent), q); }
  for (const [q, rest] of [['ECB interest rate', / Search again in a moment\. All decision days of the ECB$/], ['gold price', /No price now +In euros Deribit did not answer\. Search again in a moment\.$/], ['minimum wage in Germany', /Eurostat did not answer\. Search again in a moment\.$/], ['unemployment in Greece', /The World Bank did not answer\. Search again in a moment\.$/], ['τι σημαίνει εντροπία', /Το Wiktionary δεν απάντησε\. Δοκίμασε ξανά σε λίγο\.$/]]) { const c = card(q, () => {}, () => false); await later(t, 1300); assert.match(c.el.textContent, rest, q); assert.ok(!c.el.names.has('sure'), q); }
});
test('while a service is asked the card keeps room for the answer, in the language of the question', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); stand(t, () => new Promise(() => {})); for (const [q, said] of [['ECB interest rate', 'Asking the bank…'], ['gold price', 'Asking Deribit'], ['κατώτατος μισθός', 'Ρωτάω τη Eurostat…'], ['ανεργία στην Ελλάδα', 'Ρωτάω την Παγκόσμια Τράπεζα…'], ['θα βρέξει αύριο στην Αθήνα', 'Ψάχνω: Αθήνα'], ['τι σημαίνει εντροπία', 'Ψάχνω στο Wiktionary…']]) { const l = card(q, () => {}, () => false).el.all('asks'); assert.equal(l.length, 1, q); assert.ok(l[0].textContent.includes(said), q); }
  // A guess names no word, so that the page can see whether its words are one thing in the pages.
  for (const [q, word, guess] of [['define entropy', 'entropy', false], ['synonyms of happy', 'happy', false], ['precise definition', '', true], ['earthquake today', '', false]]) { const c = card(q, () => {}, () => false); assert.deepEqual([c.word, c.guess], [word, guess], q); }
  assert.match(card('διαφορά ώρας μεταξύ Αθήνας και Σπάρτης', () => {}, () => false).el.textContent, /Ψάχνω: Αθήνας και Σπάρτης/);
});
test('Wikipedia does not answer: the cards that read whole pages say so and keep what is known', async t => {
  stand(t, () => { throw new Error('down'); }); const first = new El('What the pages here say.'), why = deepCard('why did the Salt Empire fall', { kind: 'why' }, [], first), tie = tieCard('how is salt connected to Quokka', { title: 'Salt' }, { name: 'Quokka' }); await new Promise(r => setTimeout(r, 20));
  const greek = deepCard('γιατί έπεσε το βασίλειο', { kind: 'why', el: true }, [], new El('')); assert.match(greek.textContent, /Διαβάζω/, 'a question in Greek is told in Greek what happens'); await new Promise(r => setTimeout(r, 20)); assert.match(greek.textContent, /^\s*Η Βικιπαίδεια δεν απάντησε\. Δοκίμασε ξανά σε λίγο\.$/);
  assert.equal(why.textContent, 'What the pages here say. Wikipedia did not answer. Search again in a moment.'); assert.equal(tie.textContent.trim(), 'Wikipedia did not answer. Search again in a moment.');
});
test('the average salary and the price of electricity keep room while Eurostat is asked, and give it back when it is silent', async t => {
  stand(t, () => { throw new Error('down'); }); for (const [q, end] of [['average salary spain', /Eurostat did not answer\. Search again in a moment\.$/], ['electricity price greece', /Eurostat did not answer\. Search again in a moment, or write the price yourself/]]) { const c = card(q, () => {}, () => false); assert.ok(c.el.names.has('sure') && c.el.all('asks').length === 1, q); await later(t); assert.ok(!c.el.names.has('sure') && !c.el.all('asks').length, q); assert.match(c.el.textContent, end, q); }
});
test('how two things connect: one language for the card, and a word about what is only an announcement', async t => {
  const TEXT = { Vault: 'The Vault theorem is about round roofs. A baker announced in May that Zed had checked it. Zed was named after the last letter of the theorem.', Zed: 'Zed is a calculating machine of a small town.' };
  stand(t, u => { const q = new URL(u).searchParams, name = q.get('titles'); return TEXT[name] ? { query: { pages: [{ title: name, fullurl: 'https://en.wikipedia.org/wiki/' + name, extract: TEXT[name] }] } } : q.get('generator') === 'search' ? { query: { pages: [{ index: 1, title: 'Θόλος', langlinks: [{ title: 'Vault' }] }] } } : { query: { pages: [] } }; });
  const wait = () => new Promise(r => setTimeout(r, 30)), en = tieCard('how is Θόλος του φούρνου connected with zed', { name: 'Θόλος του φούρνου' }, { title: 'Zed' }), el = tieCard('πώς συνδέεται ο Θόλος του φούρνου με το Zed', { name: 'Θόλος του φούρνου' }, { title: 'Zed' }); await wait();
  assert.match(en.textContent, /What the page +Vault +says about +Zed/); assert.match(en.textContent, /that is their word and not a settled fact/); assert.ok(!/[α-ωά-ώ]/i.test(en.textContent)); assert.match(el.textContent, /Τι λέει η σελίδα +Vault +για το θέμα +Zed/); assert.match(el.textContent, /όχι βέβαιο γεγονός/); assert.ok(!/What the page|Word for word/.test(el.textContent));
});
