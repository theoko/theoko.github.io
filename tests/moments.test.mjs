import { test } from 'node:test'; import assert from 'node:assert/strict';
import { ROWS, moments, years } from '../tsearch/moments.js'; import { instant } from '../tsearch/instant.js';
const NOW = '2026-12-27', all = l => { for (const [q, answer, more] of l) { const v = moments(q, NOW); assert.equal(v?.answer, answer, q); if (more) assert.match(v.lines.join(' '), more, q); } };

test('moments: when something happened, in English', () => all([
  ['when did man land on the moon?', '20 July 1969', /^57 years ago\./], ['when was the first moon landing', '20 July 1969'], ['when did the Titanic sink', '15 April 1912'], ['when did the Berlin wall fall', '9 November 1989'], ['when was the berlin wall built', '13 August 1961'],
  ['when did the dinosaurs go extinct', 'About 66 million years ago'], ['when did constantinople fall', '29 May 1453'], ['when did women get the right to vote in the us', '26 August 1920'], ['when was the acropolis built', '447 to 432 BC'], ['when were the first modern olympics', '6–15 April 1896'], ['when did the first iphone come out', '29 June 2007']]));
test('moments: when something happened, in Greek', () => all([
  ['πότε πήγε ο άνθρωπος στο φεγγάρι;', '20 Ιουλίου 1969', /^Πριν από 57 χρόνια\./], ['πότε έγινε η άλωση της Πόλης', '29 Μαΐου 1453'], ['πότε απελευθερώθηκε η Θεσσαλονίκη', '26 Οκτωβρίου 1912', /8 Νοεμβρίου/], ['πότε δολοφονήθηκε ο Καποδίστριας', '9 Οκτωβρίου 1831'], ['πότε ενσωματώθηκαν τα Δωδεκάνησα', '7 Μαρτίου 1948'], ['πότε κατέκτησε η Ελλάδα το Euro', '4 Ιουλίου 2004'], ['πότε έγινε το Πολυτεχνείο', '14–17 Νοεμβρίου 1973'], ['ποια χρονιά έπεσε το τείχος του Βερολίνου', '9 Νοεμβρίου 1989'], ['πότε χτίστηκε η Ακρόπολη', '447 με 432 π.Χ.']]));
test('moments: something that lasted has a beginning, an end and both', () => all([
  ['when did ww2 start', '1 September 1939', /^87 years ago\. It ended on 2 September 1945\./], ['what year did world war 2 end', '2 September 1945', /^81 years ago\. It began on 1 September 1939\./], ['when was world war 1', '28 July 1914 – 11 November 1918'],
  ['πότε άρχισε ο Β΄ Παγκόσμιος Πόλεμος', '1η Σεπτεμβρίου 1939', /Τέλος: 2 Σεπτεμβρίου 1945\./], ['πότε τελείωσε ο β παγκόσμιος', '2 Σεπτεμβρίου 1945', /Αρχή: 1η Σεπτεμβρίου 1939\./], ['πότε έπεσε η χούντα', '24 Ιουλίου 1974'], ['πότε έγινε η χούντα', '21 Απριλίου 1967 – 24 Ιουλίου 1974'], ['πότε έγινε η επανάσταση του 1821', '25 Μαρτίου 1821'], ['when did the cold war end', '1991', /It began about 1947\./]]));
test('moments: another question about the same thing is left alone', () => {
  for (const q of ['when was jfk born', 'when is the next moon landing', 'when was the captain of the titanic born', 'titanic', 'moon landing', 'when is the marathon', 'when does the athens metro open', 'πότε ανοίγει το μετρό στην Αθήνα', 'when is greek independence day', 'when did iphone 17 come out', 'iphone release date', 'when are the olympics', 'πότε είναι ο μαραθώνας της Αθήνας', 'when did the war in ukraine end', 'when was the last time greece won the euro', 'πότε πήραμε το euro', 'who won ww2', 'how did the titanic sink', 'πότε έχει δημοψήφισμα', 'when was the war', 'when', '']) assert.equal(moments(q, NOW), null, q);
});
test('moments: whole years, counted from the day', () => { assert.equal(years('1989-11-09', '2026-11-08'), 36); assert.equal(years('1989-11-09', '2026-11-09'), 37); assert.equal(moments('when did the berlin wall fall', '1990-11-09').lines[0].slice(0, 11), 'A year ago.'); assert.doesNotMatch(moments('when did the berlin wall fall', '1989-12-01').lines[0], /ago/); });
test('moments: every row has a day that exists, both languages and a source', () => {
  const day = d => { const [y, m = '01', x = '01'] = d.split('-'), t = new Date(`${y}-${m}-${x}T00:00:00Z`); assert.equal(t.toISOString().slice(0, d.length), d); return +t; }, en = /^[^Α-Ωα-ω]*$/, el = /[α-ωά-ώ]/;
  for (const r of ROWS) {
    const id = r.must[0]; assert.ok(r.a || !!r.d !== !!(r.from && r.to), id); for (const d of [r.d, r.from, r.to]) if (typeof d === 'string') day(d);
    if (typeof r.from === 'string' && typeof r.to === 'string') assert.ok(day(r.from) < day(r.to), id);
    for (const p of [r.a, r.more, Array.isArray(r.from) && r.from, Array.isArray(r.to) && r.to]) if (p) { assert.equal(p.length, 2, id); assert.match(p[0], en, id); if (/[a-z]{3}/i.test(p[0])) assert.match(p[1], el, id); assert.doesNotMatch(p[1], /\b(?:the|and|of)\b/, id); }
    for (const p of r.more) assert.match(p, /[.»]$/, id); assert.ok(r.src[0]); assert.match(r.src[1], /^https:\/\//, id);
    // What a row looks for is written as the question is read: small letters, no accents, σ at the end of a word too.
    for (const w of [...r.must, r.ok || '', r.needs || '']) assert.doesNotMatch(w, /[A-ZΑ-Ωάέήίόύώϊϋΐΰς]/, id);
  }
});
test('moments: the search page shows them', () => { const v = instant('when did ww2 end', NOW); assert.deepEqual([v.kind, v.label, v.answer], ['basic', 'WHEN', '2 September 1945']); assert.equal(instant('πότε έπεσε η Κωνσταντινούπολη', NOW).label, 'ΠΟΤΕ ΕΓΙΝΕ'); assert.equal(instant('when did greece win the euro', NOW).kind, 'champions'); });
