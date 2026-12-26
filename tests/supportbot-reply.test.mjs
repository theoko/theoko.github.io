// What answers a question at the first look: a figure, a cell of a table, a code, or the sentence that speaks of it. All papers here are made up.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { asker } from '../supportbot/ask.js'; import { sections } from '../supportbot/docs.js'; import { EVERYDAY } from '../supportbot/everyday.js'; import { Finder } from '../supportbot/find.js'; import { reply } from '../supportbot/reply.js'; import { PARTS, bundle } from '../supportbot/take.js';
import { PAPERS } from './fixtures/made-up-papers.mjs';

const finder = text => new Finder(sections([['a.md', text]]), EVERYDAY), ask = (f, q) => reply(q, f, f.search(q, 4)), first = (text, q) => { const [x] = ask(finder(text), q); return x && (x.value || x.text); };
/** What is not answered yet, or with the wrong sentence. The list may only get shorter. */
const NOT_YET = [
  'eidop: Τι γίνεται αν δεν το πάρω;', 'booking: What if I arrive late?', 'syllabus: Can I work with a friend on the homework?', 'syllabus: When does the course start?', 'dryer: How much laundry fits in?', 'carhire: What fuel does the car take?', 'carhire: Can I drive abroad?',
  'skylos: Πότε μπορεί να φάει;', 'invite: I am vegetarian, who do I tell?', 'library: Where can I return books at night?', 'trainpass: Can I give the pass to a friend?', 'move: What if it takes longer?',
  'aggelia: Πότε χτίστηκε;', 'paidikos: Μπορεί να το πάρει η γιαγιά;', 'paidikos: Πότε κλείνει για διακοπές;', 'pool: When does the club train?', 'printer: Which cartridge do I need?', 'gamos: Μέχρι τι ώρα μπορούμε να μείνουμε;', 'gamos: Πότε μπορώ να στολίσω;', 'farmaki: Πόσο κρατάνε οι μπαταρίες;', 'cook: Can I bring my eight-year-old?', 'cook: Can I get my money back?',
];

test('531 questions about 34 papers of everyday life get the right words, and those that a paper does not answer get none', () => {
  let n = 0, none = 0; const bad = [], talks = []; for (const { name, text, questions } of PAPERS) { const f = finder(text); for (const [q, want] of questions) { n++; const l = ask(f, q); if (!want) { none++; if (l.length) talks.push(`${name}: ${q}`); } else if (!(l[0]?.value || l[0]?.text || '').includes(want)) bad.push(`${name}: ${q}`); } }
  assert.equal(n, 531); assert.equal(none, 29); assert.deepEqual(talks, []); assert.deepEqual(bad.filter(x => !NOT_YET.includes(x)), []); assert.deepEqual(NOT_YET.filter(x => !bad.includes(x)), [], 'answered by now: take it off the list');
});
test('where a row and a column of a table meet', () => {
  const t = '# Plans\n\n| Plan | Price | Guests |\n|---|---|---|\n| Small | €10 | 1 |\n| Large | €25 | 4 |\n\nYou can change your plan on the first of each month.\n'; for (const [q, want] of [['How many guests with Large?', '4'], ['How many guests can I bring with the small plan?', '1'], ['What is the price of Large?', '€25']]) { const [x] = ask(finder(t), q); assert.equal(x.value, want, q); assert.match(x.text, /Small|Large/); }
  assert.equal(ask(finder(t), 'How many guests with Large?')[0].kind, 'cell'); assert.notEqual(ask(finder(t), 'When can I change my plan?')[0]?.kind, 'cell');
});
test('a password, a code and the number of a policy, only where the text gives one', () => {
  const t = '# The cottage\n\n## Internet\nThe network is called Seaview. The password is blue-gate-77.\n\n## Arrival\nThe code of the key box is 4471. The gate has no code.\n\n## Insurance\nYour policy number is KX-2201-9.\n'; for (const [q, want] of [['What is the wifi password?', 'blue-gate-77'], ['What is the code for the key box?', '4471'], ['What is my policy number?', 'KX-2201-9']]) { const [x] = ask(finder(t), q); assert.deepEqual([x.value, x.kind], [want, 'code'], q); assert.ok(x.text.includes(want)); }
  assert.notEqual(ask(finder('# The flat\n\nThe password is on the back of the router.\n'), 'What is the password?')[0]?.kind, 'code', '"on" is no password'); assert.equal(first('# Το σπίτι\n\nΤο δίκτυο λέγεται Θέα. Ο κωδικός είναι thea2026.\n', 'Ποιος είναι ο κωδικός του wifi;'), 'thea2026'); assert.equal(first('# Το σπίτι\n\nΟ κωδικός της κάτω πόρτας είναι 4471. Το ασανσέρ δεν έχει κωδικό.\n', 'Ποιος είναι ο κωδικός της πόρτας;'), '4471');
});
test('the sentence that speaks of the question, word for word, when no figure is asked for', () => {
  const t = '# Our guest house\n\nBreakfast is served in the garden when the weather is good. Dogs sleep in the hall, not in the rooms. Bicycles go in the shed behind the house. If you lose your key, tell us at once. Otherwise we have to change the lock.\n\n## Arrival\nThe reception is open from 14:00 to 20:00.\n', f = finder(t);
  for (const [q, want] of [['Where do I put my bike?', 'Bicycles go in the shed behind the house.'], ['Where is breakfast?', 'Breakfast is served in the garden when the weather is good.'], ['What happens if I lose the key?', 'If you lose your key, tell us at once. Otherwise we have to change the lock.']]) { const [x] = ask(f, q); assert.deepEqual([x.value, x.kind, x.text], ['', 'text', want], q); assert.ok(x.text.split('. ').every(y => t.includes(y))); }
  assert.deepEqual(ask(f, 'Do you have a helicopter?'), [], 'nothing speaks of it'); assert.deepEqual(ask(f, 'How much is the garden?'), [], 'a question for an amount that the paper does not give gets no sentence instead'); assert.ok(ask(f, 'Where do I put my bike and my helicopter?').length <= 2);
});
test('the program for Claude says what kind of answer it is, and the saved bot has the same rules in it', async () => {
  const text = '# Plans\n\n| Plan | Price | Guests |\n|---|---|---|\n| Small | €10 | 1 |\n| Large | €25 | 4 |\n\n## The hall\nThe password is blue-gate-77. Bicycles go in the shed behind the house. Everything else that you bring stays in the hall until the evening, where somebody looks after it.\n', A = asker({ first: async () => ({ pages: [['fees.md', '# Fees\n\nThe fee is €9.']], commit: '1234567', source: 'https://github.com/a/b' }), folders: [['papers', async () => ({ pages: [['plans.md', text]], more: [] })]] }), say = async question => A.run('ask_the_docs', { question, docs: 'papers', pages: 2 });
  assert.match(await say('How many guests with Large?'), /A table has it where a row and a column meet:\n- 4: /); assert.match(await say('What is the password?'), /a code or a number that stands for something\. The text has:\n- blue-gate-77: /); assert.match(await say('Where do I put my bike?'), /The sentence nearest to the question:\n- “Bicycles go in the shed behind the house\.”/);
  const at = { 'dom.js': '../assets/lib/dom.js', 'alike.js': '../assets/lib/alike.js' }, code = bundle(PARTS.map(p => [p, fs.readFileSync(new URL(at[p] || `../supportbot/${p}`, import.meta.url), 'utf8')])); assert.ok(PARTS.indexOf('reply.js') > PARTS.indexOf('facts.js') && PARTS.indexOf('reply.js') < PARTS.indexOf('bot.js')); assert.match(code, /const \$reply_js = /); new Function(code);
});
