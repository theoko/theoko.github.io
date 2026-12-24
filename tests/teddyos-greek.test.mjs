// teddyOS in Greek, and words that stand far inside a file. The original program knows neither, so nothing here is compared with it.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { inEnglish } from '../teddyos/greek.js'; import { classify } from '../teddyos/intent.js'; import { plain, readable, searchFiles, terms, tokenize, webFirst, within } from '../teddyos/engine.js'; import { page } from '../teddyos/box.js';

test('a request in Greek is understood as the same request in English', () => {
  const of = q => { const i = classify(inEnglish(q)); return [i.kind, i.channel || i.about]; };
  for (const [q, want] of [['θέλω να απαντήσω στα μηνύματά μου στο WhatsApp', ['message', 'whatsapp']], ['απάντησε στα email μου', ['message', 'email']], ['βοήθησέ με να απαντήσω στο LinkedIn', ['message', 'linkedin']], ['ΑΠΑΝΤΗΣΕ ΣΤΑ ΜΗΝΥΜΑΤΑ ΜΟΥ', ['choose', 'my messages']], ['θέλω να δουλέψω στο filing-search', ['project', 'filing-search']], ['Δούλεψε στο project theoko/Filing-Search', ['project', 'theoko/Filing-Search']], ['συνέχισε με το Φανάρι', ['project', 'Φανάρι']]]) assert.deepEqual(of(q), want, q);
  for (const q of ['πίτσα κοντά μου', 'συνταγή για μακαρόνια', 'πώς να φτιάξω μπανανόψωμο', 'παράγγειλε σούσι']) assert.ok(webFirst(inEnglish(q)), q); assert.deepEqual(['τι είναι το teddyOS;', 'απόρρητο', 'άδειες', 'ενημερώσεις'].map(inEnglish), ['what is teddyOS', 'privacy', 'permissions', 'software updates']);
});
test('what is no request that the rules know stays as it is', () => { for (const q of ['πρωτεύουσα της Γαλλίας', 'πώς φτιάχνω ιστοσελίδα', 'βρες τη σύμβαση ενοικίου', 'δουλειά στην Αθήνα', 'reply to my WhatsApp messages', 'pizza near me', '', '2027']) assert.equal(inEnglish(q), '', q); });
test('Greek words are found with and without accents, in any form, and Latin ones as before', () => {
  assert.equal(plain('Η ΣΎΜΒΑΣΗ, Café'), 'η συμβαση, café'); assert.deepEqual(terms('βρες τις συνταγές της γιαγιάς'), tokenize('ΣΥΝΤΑΓΗ γιαγιά')); assert.deepEqual(tokenize('μάθημα μαθήματα μαθημάτων'), Array(3).fill(tokenize('μαθημα')[0])); assert.deepEqual(tokenize('Café h-1b paper/lantern'), ['caf', 'h', '1b', 'paper', 'lantern', 'h1b', 'paper/lantern']);
  const files = [{ name: 'spiti.md', path: 'notes/spiti.md', head: 'Η σύμβαση του ενοικίου λήγει τον Ιούνιο.' }, { name: 'a.md', path: 'a.md', head: 'Κάτι άλλο.' }]; assert.deepEqual(searchFiles('πού είναι το ενοίκιο', files).map(r => r.url), ['notes/spiti.md']);
});
test('a word far inside a file: the line with the most words, only when the text has all of them', () => {
  const l = Array.from({ length: 400 }, (_, i) => `line ${i} about nothing`); l[120] = 'the rent goes up'; l[299] = `${'x '.repeat(100)}the rent contract ends in June`; const text = l.join('\n'), x = within(terms('rent contract'), text);
  assert.deepEqual([x.line, x.words, x.times], [300, 2, 2]); assert.match(x.snippet, /^….*rent contract ends in June$/); assert.equal(within(terms('rent garage'), text), null); assert.equal(within([], text), null); assert.equal(within(terms('ent contract'), 'the rent contract'), null, 'the middle of a word is not the word');
});
test('more kinds of text are read, pictures and programs are not, and the frame still has nothing to load', () => {
  for (const f of ['a.csv', 'a.html', 'a.tsx', 'a.java', 'a.tex', 'a.srt', 'a.md']) assert.ok(readable(f, 10), f); for (const f of ['a.png', 'a.pdf', 'a.exe', 'a.docx', 'key.pem', '.env']) assert.ok(!readable(f, 10), f);
  assert.doesNotMatch(page(fs.readFileSync(new URL('../teddyos/engine.js', import.meta.url), 'utf8')), /^\s*import\b/m);
});
