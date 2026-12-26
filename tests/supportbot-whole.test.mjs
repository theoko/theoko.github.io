// Questions about a document as a whole: what it is about, all its dates, what was decided. All documents here are made up.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { asker } from '../supportbot/ask.js'; import { sections } from '../supportbot/docs.js'; import { PARTS, bundle } from '../supportbot/take.js'; import { NOTES, TITLES, whole } from '../supportbot/whole.js';
import { FILES } from './fixtures/made-up-files.mjs';

const file = name => sections([[`${name}.md`, FILES.find(f => f.name === name).text]]), of = (q, s) => whole(q, s)?.of || null, texts = r => r.items.map(x => x.text);
const SHORT = sections([['x.md', '# X\n\nThe price is 5 euros on 3 May at 9:00. Call 210 555 0101. You must pay on time. Do not smoke here ever. We decided to go there.\n\nTo do\n\n- Anna buys the milk today.\n\nOpen questions\n\n- Who has the key?']]);

test('how people ask for the whole of a document, in English and Greek', () => {
  const asked = {
    about: ['what is this', 'What is this document about?', 'whats this about', 'what does this say', 'summarize', 'can you summarize this for me', 'give me a short summary of this document', 'main points', 'tl;dr', 'explain this to me', 'what are the most important things', 'τι είναι αυτό;', 'Τι λέει αυτό το έγγραφο;', 'περίληψη', 'κάνε μου μια περίληψη', 'με λίγα λόγια', 'ποια είναι τα βασικά σημεία'],
    dates: ['give me all the dates', 'which dates are in this document', 'deadlines', 'what are the important dates', 'όλες οι ημερομηνίες', 'ποιες είναι οι προθεσμίες', 'find all the dates in this letter'], money: ['all prices', 'what are the prices', 'what will i have to pay', 'όλα τα ποσά', 'ποιες είναι οι τιμές'],
    contacts: ['phone numbers', 'what are the contact details', 'τηλέφωνα', 'στοιχεία επικοινωνίας'], not: ['what is not allowed', "what can't i do", 'τι απαγορεύεται', 'τι δεν επιτρέπεται'], do: ['what are the rules', 'what are my obligations', 'ποιοι είναι οι κανόνες'],
    tasks: ['to-do list', 'what do we have to do', 'who does what', 'τι πρέπει να κάνουμε', 'εκκρεμότητες'], decisions: ['what was decided', 'what are the decisions', 'τι αποφασίστηκε'], open: ['what is still open', 'τι μένει ανοιχτό'],
  };
  for (const [want, l] of Object.entries(asked)) for (const q of l) assert.equal(of(q, SHORT), want, q);
});
test('a question about one thing is none of these', () => {
  for (const q of ['what is the deposit', 'what is this fee for', 'what is it made of', 'when is the next date', 'what was decided about the roof', 'what does tom have to do', 'how much does it cost', 'price', 'what is the phone number', 'what is not covered', 'what do i need to bring', 'what is included', 'what does it say about pets', 'what are the dates of the course', 'which deadline applies to refunds', 'what can i do', 'can i cancel', 'τι περιλαμβάνει', 'τι λέει για τα κατοικίδια', 'τι είναι το Ε18']) assert.equal(of(q, SHORT), null, q);
  let n = 0; for (const { name, questions } of FILES) { const s = file(name); for (const [q] of questions) if (of(q, s)) n++; } assert.equal(n, 2, 'of the 373 questions about the made-up files only two ask for a list');
});
test('each line is a sentence of the document, with its part', () => {
  const all = f => FILES.find(x => x.name === f).text.replace(/\s+/g, ' ');
  for (const [name, q] of [['meeting', 'what was decided'], ['assembly', 'τι αποφασίστηκε'], ['meeting', 'to do'], ['letter', 'give me all the dates'], ['garden', 'what is not allowed'], ['cat', 'τι λέει αυτό'], ['hostel', 'τιμές'], ['trip', 'dates']]) { const r = whole(q, file(name)); assert.ok(r.items.length > 1, `${name}: ${q}`); assert.ok(r.items.length <= 14 && r.total >= r.items.length); for (const x of r.items) { assert.ok(all(name).includes(x.text.replace(/\s+/g, ' ')), `${name}: ${x.text}`); assert.deepEqual([x.kind, x.missing, typeof x.section.heading], ['whole', [], 'string']); } }
  const dates = whole('give me all the dates', file('letter')).items.map(x => x.value).join('; '); assert.match(dates, /14 April/); assert.match(dates, /9 April/);
  assert.deepEqual(texts(whole('to do', SHORT)), ['Anna buys the milk today.']); assert.deepEqual(texts(whole('what is still open', SHORT)), ['Who has the key?']); assert.deepEqual(texts(whole('what was decided', SHORT)), ['We decided to go there.']);
  assert.ok(texts(whole('what is still open', file('meeting'))).some(t => /contact form/i.test(t)));
});
test('none is said of dates, money and numbers only, and more than two files get a line each', () => {
  const s = sections([['a.md', '# Bread\n\nWe bake bread with a lot of patience.']]); assert.deepEqual(whole('all dates', s), { of: 'dates', total: 0, items: [] }); assert.equal(whole('phone numbers', s).total, 0); assert.equal(whole('what was decided', s), null); assert.equal(whole('open questions', s), null);
  const many = ['Bread', 'Cheese', 'Olives'].map((t, i) => [`${i}.md`, `# ${t}\n\nThis page speaks of ${t.toLowerCase()} and nothing else.\n\nA second paragraph stands here for no reason.`]), r = whole('what is this about', sections(many)); assert.deepEqual(r.items.map(x => [x.value, x.text]), many.map(([, t]) => [t.slice(2, t.indexOf('\n')), t.split('\n\n')[1]]));
  const two = sections([['a.md', '# Minutes\n\nWe agreed on a new roof. Overtime must be agreed with the office.'], ['b.md', '# Notes\n\n## Decisions\n\n- The shop comes later.']]); assert.deepEqual(texts(whole('what was decided', two)), ['We agreed on a new roof.', 'The shop comes later.'], 'a file with such a title does not hide the others');
  assert.equal(whole('τι απαγορεύεται', s).total, 0); assert.deepEqual(texts(whole('what is this about', sections([['l.md', 'Dear neighbour,\n\nthe lift stands still on Monday.\n\nYours sincerely,\nThe caretaker of the house']]))), ['the lift stands still on Monday.']);
  for (const lang of ['en', 'el']) assert.deepEqual([Object.keys(TITLES[lang]).sort(), Object.keys(NOTES[lang]).sort()], [Object.keys(TITLES.en).sort(), Object.keys(NOTES.en).sort()]);
});
test('Claude gets the same list, and the saved bot has the rules in it', async () => {
  const text = FILES.find(f => f.name === 'letter').text, A = asker({ first: async () => ({ pages: [['fees.md', '# Fees\n\nThe fee is €9 since 3 May 2026.']], commit: '1234567', source: 'https://github.com/a/b' }), folders: [['papers', async () => ({ pages: [['letter.md', text]], more: [] })]] }), say = (question, docs = 'papers') => A.run('ask_the_docs', { question, docs, pages: 2 });
  assert.match(await say('what is this about'), /What it is about, word for word\. These are the first words of each part and no summary: read_page has the whole text:\n- /); assert.match(await say('all dates'), /Its dates, word for word:\n(?:- .*\n)*- [^\n]*14 April/); assert.match(await say('what was decided'), /papers/);
  assert.doesNotMatch(await say('all dates', 'fastapi'), /word for word:\n- 3 May/, 'the documentation of a program is searched as before');
  const at = { 'dom.js': '../assets/lib/dom.js', 'alike.js': '../assets/lib/alike.js' }, read = p => fs.readFileSync(new URL(at[p] || `../supportbot/${p}`, import.meta.url), 'utf8'), code = bundle([...PARTS.slice(0, -1).map(p => [p, read(p)]), ['bot.js', "import { whole } from './whole.js';\nglobalThis.saved = whole;"]]);
  assert.ok(PARTS.includes('whole.js') && PARTS.indexOf('whole.js') < PARTS.indexOf('bot.js')); assert.match(read('bot.js'), /d\.everyday && whole\(q, all\)/); new Function('ResizeObserver', code)(); assert.deepEqual(texts(globalThis.saved('all dates', file('letter'))), texts(whole('all dates', file('letter')))); delete globalThis.saved;
});
