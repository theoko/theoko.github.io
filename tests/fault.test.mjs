// A search that is an error gets its explanation, and a search with the same words of every day does not.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { faultAsk } from '../tsearch/fault.js'; import { siteAsk } from '../tsearch/site.js'; import { explain, isError } from '../dev-env-ai/errors.js';

/** What the card would explain: the title, '' for an error that nothing explains, null for a search that is none. */
const says = q => { const ask = faultAsk(q); if (!ask || (ask.exact && !isError(ask.text))) return null; return explain(ask.text, 'linux')[0]?.title || ''; };

test('a pasted message and an error by its name are explained', () => {
  for (const [q, want] of [["TypeError: Cannot read properties of undefined (reading 'map')", /undefined|not there|empty/i], ['error: listen EADDRINUSE: address already in use :::3000', /port is taken/i], ['port 3000 already in use', /port is taken/i], ['port already in use', /port/i], ['CORS error', /./], ['segmentation fault', /./], ['npm eacces', /./], ['git merge conflict', /./], ['exit code 137', /./], ['ModuleNotFoundError: No module named requests', /package is missing/], ['python: command not found', /./], ['TS2345', /./], ['maximum update depth exceeded', /./], ['η εντολή git δεν αναγνωρίζεται', /program is not there/], ['η πόρτα 8080 χρησιμοποιείται ήδη', /port is taken/i]]) {
    const got = says(q); assert.ok(got, q); assert.match(got, want, q); assert.equal(siteAsk(q)?.kind, 'error', q);
  }
});
test('the words of every day are no error', () => {
  for (const q of ['type 1 error', 'type ii error statistics', 'trial and error', 'comedy of errors', 'margin of error', 'standard error', 'human error', 'unexpected guest', 'access denied movie', 'an unexpected journey', 'missing person', 'invalid passport', 'expired milk', 'token', 'port of piraeus', 'port 80', 'exit', 'bug', 'bugs in my kitchen', 'λάθος αριθμός', 'σφάλμα', 'medication errors', 'null island', 'module', 'heap', 'the terminal movie', 'docker', 'python', 'what is an exception to the rule', 'failed states', 'cannot sleep at night', 'can’t stop the feeling']) assert.equal(says(q) || null, null, `${q}: ${says(q)}`);
});
test('no title of the index is taken for an error', () => {
  const file = new URL('../data/tsearch/docs.json', import.meta.url), docs = JSON.parse(fs.readFileSync(file, 'utf8')).docs; assert.ok(docs.length > 5000); const wrong = docs.map(d => d.t).filter(t => t && says(t)); assert.deepEqual(wrong.slice(0, 5), []);
});
test('a Greek question is marked, a pasted message is not', () => {
  assert.equal(faultAsk('σφάλμα cors').el, true); assert.equal(faultAsk('cors error').el, false); assert.equal(faultAsk('x'), null); assert.equal(faultAsk(`TypeError: ${'x'.repeat(5000)}`), null);
});
