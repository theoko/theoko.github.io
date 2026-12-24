// Questions in Greek about the English documentation that supportbot begins with.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { inEnglish, inGreek } from '../supportbot/greek.js'; import { Finder } from '../supportbot/find.js'; import { sections } from '../supportbot/docs.js';
const raw = JSON.parse(fs.readFileSync(new URL('../assets/vendor/fastapi-docs/docs.json', import.meta.url), 'utf8')), F = new Finder(sections(raw.pages, raw.code));

test('the words of a question in English, with the names as they are typed', () => {
  for (const [q, want] of [['Πώς ανεβάζω αρχείο;', 'upload file'], ['Πώς διαβάζω μεταβλητές περιβάλλοντος;', 'read environment variable'], ['Πώς αλλάζω τον κωδικό κατάστασης;', 'update status code'], ['Πώς κρύβω τον κωδικό πρόσβασης από την απάντηση;', 'hide password response'], ['Τι είναι το middleware;', 'what is middleware'], ['σφάλμα CORS', 'error CORS'], ['Πώς πληρώνω με κάρτα;', 'πληρώνω κάρτα'], ['How do I upload a file?', null], ['', null], ['μ', null]]) assert.equal(inEnglish(q), want, q);
});
test('the right page comes first, and a question that has no answer is not answered', () => {
  for (const [q, page] of [['Πώς ανεβάζω αρχείο;', 'tutorial/request-files.md'], ['Πώς γράφω τεστ για το API μου;', 'tutorial/testing.md'], ['Πώς συνδέω βάση δεδομένων;', 'tutorial/sql-databases.md'], ['Πώς στέλνω email στο παρασκήνιο;', 'tutorial/background-tasks.md'], ['Πώς επιστρέφω σφάλμα 404;', 'tutorial/handling-errors.md'], ['Πώς το βάζω σε Docker;', 'deployment/docker.md'], ['Πώς σερβίρω στατικά αρχεία;', 'tutorial/static-files.md'], ['Πώς χωρίζω μια μεγάλη εφαρμογή σε πολλά αρχεία;', 'tutorial/bigger-applications.md'], ['Πώς περιορίζω το μήκος ενός κειμένου;', 'tutorial/query-params-str-validations.md'], ['Τι είναι η εξάρτηση;', 'tutorial/dependencies/index.md'], ['Πώς κάνω αποσφαλμάτωση;', 'tutorial/debugging.md']]) { const e = inEnglish(q), hits = F.search(e, 3); assert.equal(hits[0]?.section.path, page, `${q} ${e}`); assert.equal(F.covers(e, hits).sure, true, q); }
  for (const q of ['Πώς κλείνω τραπέζι για δύο;', 'Πώς πληρώνω με κάρτα;', 'Τι καιρό θα κάνει;', 'Πόσο κοστίζει;']) { const e = inEnglish(q); assert.equal(F.covers(e, F.search(e, 3)).sure, false, `${q} ${e}`); }
});
test('a documentation in Greek is searched in Greek', () => {
  assert.equal(inGreek(F.df), false); const l = ['αρχείο', 'σελίδα', 'κουμπί', 'χρήστης', 'εικόνα', 'κείμενο', 'πίνακας']; assert.equal(inGreek(new Map(Array.from({ length: 60 }, (_, i) => [l[i % l.length] + 'αβγδεζηθικλμ'[i % 12] + 'αβγδε'[i % 5], 1]))), true);
});
