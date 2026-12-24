// tSearch: a search in Greek gets the texts of the Greek Wikipedia. The pages here are made up.
import test from 'node:test'; import assert from 'node:assert/strict';
import { MOST, askOpenings, askedFor, marked, openingsIn, overviewOf, passage } from '../tsearch/native.js';

const url = t => 'https://el.wikipedia.org/wiki/' + t, LONG = 'Η Μπλονκία είναι μια φανταστική πόλη που υπάρχει μόνο σε αυτόν τον έλεγχο.';
test('native: one question for all pages of a moment, and no more than Wikipedia answers', () => {
  const u = new URL(askOpenings(Array.from({ length: 30 }, (_, i) => 'Σελίδα ' + i))); assert.equal(u.hostname, 'el.wikipedia.org'); assert.equal(u.searchParams.get('titles').split('|').length, MOST); assert.equal(u.searchParams.get('exlimit'), 'max');
});
test('native: a page is found through a redirect, and one without a text, with several meanings or from elsewhere is left out', () => {
  const json = { query: { normalized: [{ from: 'μπλονκία', to: 'Μπλονκία' }], redirects: [{ from: 'Μπλονκία', to: 'Νέα Μπλονκία' }], pages: [{ title: 'Νέα Μπλονκία', fullurl: url('Νέα_Μπλονκία'), extract: LONG, description: 'πόλη' }, { title: 'Κενή', fullurl: url('Κενή'), extract: '' }, { title: 'Πολλά', fullurl: url('Πολλά'), extract: LONG, pageprops: { disambiguation: '' } }, { title: 'Αλλού', fullurl: 'https://example.org/wiki/x', extract: LONG }] } };
  const m = openingsIn(json, ['μπλονκία', 'Κενή', 'Πολλά', 'Αλλού', 'Δεν υπάρχει']); assert.deepEqual([...m.keys()], ['μπλονκία']); assert.deepEqual(m.get('μπλονκία'), { t: 'Νέα Μπλονκία', url: url('Νέα_Μπλονκία'), text: LONG, about: 'πόλη' }); assert.equal(openingsIn(null, ['α']).size, 0);
});
test('native: the words of the question are marked in all their forms, and nothing of the text is lost', () => {
  const asked = askedFor('ιστορία των Χανίων'), text = 'Τα Χανιά έχουν μεγάλη ιστορία, και η πόλη των Χανίων λιμάνι.', l = marked(text, asked); assert.equal(l.map(x => x[0]).join(''), text); assert.deepEqual(l.filter(x => x[1]).map(x => x[0]), ['Χανιά', 'ιστορία', 'Χανίων']); assert.deepEqual(marked('τίποτα', []), [['τίποτα', false]]);
});
test('native: the passage is the one that speaks of the question, cut at a word', () => {
  const asked = askedFor('λιμάνι'), first = 'Η πόλη χτίστηκε πάνω σε έναν λόφο που κοιτάζει προς τον κάμπο και προς τα βουνά, μακριά από κάθε άλλη πόλη της περιοχής.', other = 'Το λιμάνι της δέχεται κάθε χρόνο πολλά πλοία, και γύρω του υπάρχουν αποθήκες, εργαστήρια, παλιές ταβέρνες και μια μικρή αγορά.';
  assert.equal(passage(`${first} ${other}`, asked), other); assert.ok(passage(`${first} ${other}`, askedFor('τρένο')).startsWith('Η πόλη χτίστηκε'));
  const long = `${'Πολλά πράγματα για την πόλη και τη γύρω περιοχή '.repeat(9)}και ένα λιμάνι ${'με πολλά πλοία και καΐκια '.repeat(9)}στο τέλος.`, cut = passage(long, asked); assert.ok(cut.length <= 262, String(cut.length)); assert.match(cut, /^….*λιμάνι.*…$/);
});
test('native: the overview begins as the first page begins, and takes from the others what has the question in it', () => {
  const pages = [{ t: 'Μπλονκία', text: `${LONG} Έχει λιμάνι και σταθμό, και γύρω της απλώνονται χωράφια.` }, { t: 'Λιμάνι', text: 'Το λιμάνι είναι ένας χώρος για πλοία, και το λιμάνι στη Μπλονκία είναι από τα πιο γνωστά. Εδώ μιλάει για κάτι τελείως διαφορετικό και άσχετο.' }, { t: 'Άσχετο', text: 'Αυτή η σελίδα δεν έχει καμία σχέση με όσα ρωτάει η αναζήτηση.' }];
  const l = overviewOf(pages, askedFor('λιμάνι Μπλονκία')); assert.equal(l[0].s, LONG); assert.equal(l[0].p, pages[0]); assert.ok(l.some(x => x.p === pages[1])); assert.ok(!l.some(x => x.p === pages[2] || /άσχετο/.test(x.s))); for (const x of l) assert.ok(x.p.text.includes(x.s), 'word for word'); assert.deepEqual(overviewOf([], ['x']), []);
});
