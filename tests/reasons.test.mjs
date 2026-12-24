// Which page and which sentence answer "why", "how", "what is it for" and "why is it called". The pages are made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { apart, asks, fits, named, own, pick, side, terms } from '../tsearch/deep.js'; import { dig } from '../tsearch/deep-card.js';

const page = (title, text, more = {}) => ({ title, url: 'u', text, sure: true, ...more }), first = (q, ...pages) => pick(q, asks(q).kind, pages)[0]?.s || '';

test('questions about a name and about what a thing is for are told apart', () => {
  for (const [q, kind] of [['why is it called black friday', 'name'], ['how did the blonk river get its name', 'name'], ['γιατί λέγεται Τσικνοπέμπτη', 'name'], ['what is the purpose of the appendix', 'role'], ['what does the liver do', 'role'], ['σε τι χρησιμεύει ο σπλήνας', 'role'], ['τι κάνει το συκώτι', 'role'], ['what happens if you swallow gum', 'effect'], ['why is the sky blue', 'why']]) assert.equal(asks(q)?.kind, kind, q);
  assert.deepEqual(terms('what is the purpose of the appendix'), terms('appendix')); assert.deepEqual(terms('τι κάνει το συκώτι'), terms('συκώτι')); assert.deepEqual(terms('why do leaves change color'), terms('leaf change color'), 'the leaves of a tree have nothing to do with leaving');
});
test('the words of a question are tried as page titles, in the singular too', () => {
  assert.ok(own('γιατί ο ουρανός είναι μπλε').includes('Ουρανός')); assert.ok(own('πώς δημιουργούνται οι κεραυνοί').includes('Κεραυνός')); assert.ok(own('τι προκαλεί τον πονοκέφαλο').includes('Πονοκέφαλος'));
  assert.equal(own('why is the dead sea called the dead sea')[0], 'Dead sea'); assert.deepEqual(own('how do planes fly'), ['Planes'], 'the last word is what they do'); assert.ok(own('why do we have seasons').includes('Seasons'));
});
test('one name written in two ways is one thing', () => {
  assert.ok(!apart('how does wifi work', 'Wi-Fi')); assert.ok(!apart('how does gps work', 'Global Positioning System')); assert.ok(apart('how does wifi work', 'Radio'));
  assert.ok(fits('how does wifi work', 'Wi-Fi') > fits('how does wifi work', 'Nest Wifi')); assert.ok(fits('how does gps work', 'Global Positioning System') > fits('how does gps work', 'GPS drawing'));
});
test('a narrower page, a film and what came afterwards stand behind the thing itself', () => {
  for (const [q, thing, other] of [['how do vaccines work', 'Vaccine', 'Nasal vaccine'], ['why do we have leap years', 'Leap year', 'Leap year problem'], ['how do magnets work', 'Magnet', 'The Magnets'], ['what caused the blonk disaster', 'Blonk disaster', 'Effects of the Blonk disaster'], ['why did the blonk empire fall', 'Fall of the Blonk Empire', 'Historiography of the fall of the Blonk Empire'], ['πώς πετάνε τα αεροπλάνα', 'Αεροπλάνο', 'Αεροπλάνα (ταινία, 2013)']]) assert.ok(fits(q, thing) > fits(q, other), `${thing} before ${other}`);
  for (const line of ['British a cappella group', '2017 book by a professor', 'Song by the Blonks', 'football club in Blonkia', 'αθλητικός σύλλογος της Μπλονκίας']) assert.ok(named(line), line); for (const line of ['colour', 'chemical element', 'Family of wireless network protocols', 'χημικό στοιχείο']) assert.ok(!named(line), line);
});
test('a question asks for the cause of a thing, not for what the thing causes', () => {
  const on = s => /frost/i.test(s);
  assert.equal(side('Frost forms because the air is cold.', on), 1); assert.equal(side('Cold air causes frost.', on), 1); assert.equal(side('Because the air is cold, frost forms.', on), 1); assert.equal(side('Frost causes damage to plants.', on), -1); assert.equal(side('The road is closed due to frost.', on), -1); assert.equal(side('Frost is white.', on), 0); assert.equal(side('Rain is caused by clouds.', on), 0);
  assert.equal(first('why does the lake smoke', page('Lake smoke', 'Lake smoke causes accidents on the road beside the lake every winter. Lake smoke is caused by cold air above the warm water of the lake.')), 'Lake smoke is caused by cold air above the warm water of the lake.');
});
test('the reason may stand in the next sentence', () => {
  const s = first('why do blonks make you cry', page('Blonk', 'The blonk is a vegetable of the north.\n\n== Eye irritation ==\nFreshly cut blonks can bring tears to the eyes of the cook. This is caused by a gas that leaves the cut cells.\nBlonks were eaten with bread since the oldest days of the town.')); assert.match(s, /tears to the eyes of the cook\. This is caused by a gas/);
});
test('what a thing is for is the reason that it is there', () => {
  assert.match(first('why do we have eyebrows', page('Eyebrow', 'The eyebrow is an area of short hairs above the eye. Eyebrows serve to keep sweat out of the eye. The term eyebrow comes from an older word because people spoke so.')), /serve to keep sweat/);
  assert.match(first('what does the spleen do', page('Spleen', 'The spleen is found in the belly of animals. The spleen helps to fight infections and removes old blood cells.\n\n== History ==\nThe spleen was described by many writers.')), /helps to fight infections/);
});
test('how a thing is made, how it comes to be and how it works are three questions', () => {
  const text = 'Blonkite is a hard material.\n\n== Works by artists ==\nBlonkite is shown in many museums by artists of the town.\n\n== Production ==\nBlonkite is made by melting sand and salt in an oven.\n\n== Formation ==\nNatural blonkite is formed when lightning strikes the sand of a beach.\n\n== Manufacturers ==\nThe Blonk company makes blonkite by order of the king.';
  assert.match(first('how is blonkite made', page('Blonkite', text)), /melting sand and salt/); assert.match(first('how is blonkite formed', page('Blonkite', text)), /lightning strikes/);
  assert.match(first('how does a blonk reactor work', page('Blonk reactor', 'In 1942, the first blonk reactor was built by a team of the town. A blonk reactor works by turning heat into steam that drives a wheel.')), /turning heat into steam/);
  assert.match(first('πώς φτιάχνεται το μπλονκ', page('Μπλονκ', 'Το μπλονκ είναι υλικό.\n\n== Παρασκευή ==\nΤο μπλονκ παρασκευάζεται με σύντηξη άμμου σε φούρνο.')), /σύντηξη άμμου/);
});
test('"since 1776" tells no reason, and a dispute about the reasons is no reason either', () => {
  assert.equal(side('Since 1776 the frost is studied.', s => /frost/.test(s)), 0);
  assert.match(first('why did the blonk empire fall', page('Fall of the Blonk Empire', 'The reasons for the fall of the Blonk Empire are disputed. Factors that led to the fall of the empire include hunger and the war with the north.')), /hunger and the war/);
});
test('the page that the word itself leads to is read, and a list of meanings is not', async () => {
  const pages = { Ήπαρ: 'Το ήπαρ είναι όργανο του σώματος. Το ήπαρ αποθηκεύει βιταμίνες και βοηθά στην πέψη.', 'Συκώτι (τρόφιμο)': 'Το συκώτι είναι φαγητό που σερβίρεται ζεστό.' }, asked = [];
  const ask = async (host, o) => { asked.push(o); if (o.list) return { query: { search: [{ title: 'Συκώτι (τρόφιμο)' }] } }; if (o.prop.startsWith('description')) return { query: { redirects: [{ from: 'Συκώτι', to: 'Ήπαρ' }], pages: [{ title: 'Ήπαρ', description: 'όργανο' }, { title: 'Συκώτι (τρόφιμο)', description: 'φαγητό' }, { title: 'Συκώτο', missing: true }] } }; return { query: { pages: [{ title: o.titles, fullurl: 'u', extract: pages[o.titles] }] } }; };
  const l = await dig('τι κάνει το συκώτι', asks('τι κάνει το συκώτι'), [], ask); assert.equal(l[0].page.title, 'Ήπαρ'); assert.match(l[0].s, /αποθηκεύει βιταμίνες/); assert.ok(!asked.some(o => o.titles === 'Συκώτο'), 'a page that does not exist is not asked for');
  const many = await dig('how do blonks work', asks('how do blonks work'), [], async (host, o) => (o.list ? { query: { search: [{ title: 'Blonks' }, { title: 'Blonk' }] } } : o.prop.startsWith('description') ? { query: { pages: [{ title: 'Blonks', description: 'Topics referred to by the same term', pageprops: { disambiguation: '' } }, { title: 'Blonk', description: 'device' }] } } : { query: { pages: [{ title: o.titles, fullurl: 'u', extract: `A ${o.titles} works by turning a wheel, and blonks are used in every mill.` }] } })); assert.deepEqual([...new Set(many.map(x => x.page.title))], ['Blonk']);
});
