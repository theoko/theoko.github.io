// "What to do if …": lost papers, an earthquake, gas, a late flight, the papers for a journey, a CV, and what must not be read as a trip.
import test from 'node:test'; import assert from 'node:assert/strict';
import { CASES, mishaps } from '../tsearch/mishaps.js'; import { PAPERS, abroad } from '../tsearch/abroad.js'; import { JOBS, career } from '../tsearch/career.js'; import { reading } from '../tsearch/rows.js';
import { voyage } from '../tsearch/voyage.js'; import { unwell } from '../tsearch/unwell.js'; import { citizen } from '../tsearch/citizen.js'; import { instant } from '../tsearch/instant.js';

const DAY = '2026-12-26', whole = a => { assert.ok(a.source[1].startsWith('https://') && [...(a.also || []), ...(a.go || [])].every(p => p[0] && p[1].startsWith('https://')), a.ask); assert.ok(a.answer && a.lines.length && a.lines.every(l => typeof l === 'string' && l && !/undefined|NaN/.test(l)), a.ask); assert.ok((a.dial || []).every(([n, w]) => /^[\d ]{3,14}$/.test(n) && !/\(\)/.test(w || '')), a.ask); return a; };
const asks = (f, l, want, ...rest) => { for (const q of l) { const a = f(q, ...rest); assert.ok(a, q); assert.equal(whole(a).ask, want, q); } };

test('the words that ask are taken off a case', () => {
  assert.deepEqual(reading('What to do if you lose your wallet?'), { s: 'what to do if you lose your wallet', core: 'you lose your wallet', asked: true, el: false });
  assert.equal(reading('Σεισμός: τι κάνω;').core, 'σεισμοσ'); assert.equal(reading('Τι πρέπει να κάνω αν χάσω την ταυτότητα').core, 'χασω την ταυτοτητα'); assert.equal(reading('lost wallet').asked, false); assert.equal(reading('ok'), null);
});

test('something lost or stolen', () => {
  asks(mishaps, ['what to do if you lose your wallet', 'i lost my wallet', 'stolen wallet', 'my purse got stolen in athens', 'someone stole my wallet'], 'If your wallet is lost or stolen');
  asks(mishaps, ['lost credit card', 'lost my bank card', 'how to block my credit card', 'credit card stolen', 'what should i do if i lose my credit card'], 'If your bank card is lost or stolen');
  asks(mishaps, ['έχασα το πορτοφόλι μου', 'τι να κάνω αν χάσω το πορτοφόλι μου', 'κλοπή πορτοφολιού'], 'Αν χάσεις ή σου κλέψουν το πορτοφόλι');
  asks(mishaps, ['έχασα την κάρτα της τράπεζας τι κάνω', 'μου έκλεψαν την κάρτα', 'απώλεια πιστωτικής κάρτας', 'απώλεια κάρτας Eurobank'], 'Αν χάσεις ή σου κλέψουν την κάρτα της τράπεζας');
  asks(mishaps, ['έχασα την ταυτότητά μου', 'δήλωση απώλειας ταυτότητας', 'χάθηκε η ταυτότητά μου τι πρέπει να κάνω'], 'Αν χάσεις την ταυτότητα');
  // Whose passport: the word in the question, then the country of the visitor, then nobody's.
  const pass = (q, home) => whole(mishaps(q, home)).ask; assert.equal(pass('lost passport', ''), 'If you lose your passport'); assert.equal(pass('lost passport', 'US'), 'If you lose a US passport'); assert.equal(pass('lost british passport what to do', 'GR'), 'If you lose a UK passport'); assert.equal(pass('lost irish passport', 'GB'), 'If you lose your passport'); assert.equal(pass('έχασα το διαβατήριο', ''), 'Αν χάσεις το διαβατήριο');
  assert.ok(mishaps('έχασα την κάρτα μου', '').dial.length >= 4); assert.equal(mishaps('lost credit card', 'US').dial, undefined);
  for (const q of ['wallet', 'credit card', 'passport', 'lost', 'lost in translation', 'the lost world', 'best travel wallet', 'χαμένος', 'κάρτα', 'ταυτότητα', 'πορτοφόλι ανδρικό', 'identity card size']) assert.equal(mishaps(q, 'GR'), null, q);
});

test('earthquake, fire, gas, flood, heat, power and a crash', () => {
  asks(mishaps, ['what to do in an earthquake', 'what to do during an earthquake', 'earthquake what to do', 'earthquake safety', 'how to survive an earthquake'], 'In an earthquake'); asks(mishaps, ['τι κάνω σε σεισμό', 'σεισμός τι κάνω', 'τι κάνουμε όταν γίνεται σεισμός', 'μέτρα προστασίας σεισμός', 'τι κάνω μετά τον σεισμό'], 'Σε σεισμό');
  asks(mishaps, ['what to do in case of fire', 'house on fire what to do', 'how to escape a fire'], 'In a fire at home'); asks(mishaps, ['φωτιά στο σπίτι τι κάνω', 'τι κάνω αν πιάσει φωτιά το σπίτι'], 'Σε φωτιά στο σπίτι');
  asks(mishaps, ['what to do if you smell gas', 'gas leak', 'i smell gas', 'my house smells like gas', 'gas leak number uk'], 'If you smell gas'); asks(mishaps, ['μυρίζει αέριο τι κάνω', 'διαρροή αερίου', 'τι κάνω αν μυρίζει γκάζι', 'διαρροή φυσικού αερίου τηλέφωνο'], 'Αν μυρίζει αέριο');
  asks(mishaps, ['what to do in a flood'], 'In a flood'); asks(mishaps, ['πλημμύρα τι κάνω'], 'Σε πλημμύρα'); asks(mishaps, ['what to do in a heatwave'], 'In a heatwave'); asks(mishaps, ['καύσωνας οδηγίες'], 'Σε καύσωνα'); asks(mishaps, ['what to do in a tsunami'], 'In a tsunami');
  asks(mishaps, ['power cut what to do', 'what to do in a power outage'], 'In a power cut'); asks(mishaps, ['έπεσε το ρεύμα', 'κόπηκε το ρεύμα τι κάνω', 'δεδδηε βλάβες'], 'Όταν κόβεται το ρεύμα');
  asks(mishaps, ['what to do after a car accident', 'i had a car accident what to do', 'someone hit my car', 'i crashed my car'], 'After a car accident'); asks(mishaps, ['τράκαρα τι κάνω', 'με τράκαραν', 'τροχαίο τι κάνω'], 'Μετά από τρακάρισμα'); asks(mishaps, ['φιλική δήλωση', 'όριο φιλικής δήλωσης'], 'Φιλική δήλωση και φιλικός διακανονισμός');
  // The bare word asks for the news, a film or a meaning.
  for (const q of ['earthquake', 'σεισμός', 'σεισμός τώρα', 'fire', 'φωτιά', 'φωτιά τώρα', 'fire emblem', 'flood', 'heatwave', 'car accident', 'car crash', 'τρακάρισμα', 'gas prices', 'natural gas', 'φυσικό αέριο', 'blackout', 'tsunami', 'καύσωνας']) assert.equal(mishaps(q, 'GR'), null, q);
  assert.equal(instant('σεισμός', DAY).kind, 'quake');
});

test('a flight that is late, cancelled, full or missed', () => {
  asks(mishaps, ['flight delay compensation', 'my flight is delayed 4 hours', 'eu261', 'how much compensation for delayed flight', 'what are my rights if my flight is delayed', 'aegean flight delay compensation'], 'When a flight in Europe is late'); asks(mishaps, ['αποζημίωση για καθυστέρηση πτήσης', 'καθυστέρησε η πτήση μου τι δικαιούμαι', 'πόσα χρήματα παίρνω για καθυστέρηση πτήσης', 'δικαιώματα επιβατών'], 'Όταν καθυστερεί πτήση στην Ευρώπη');
  asks(mishaps, ['my flight was cancelled', 'can i get a refund for a cancelled flight', 'ryanair flight cancelled compensation'], 'When a flight in Europe is cancelled'); asks(mishaps, ['ακύρωση πτήσης', 'ακυρώθηκε η πτήση μου'], 'Όταν ακυρώνεται πτήση στην Ευρώπη');
  asks(mishaps, ['what to do if you miss your flight', 'what if i miss my flight', 'missed connecting flight'], 'If you miss your flight'); asks(mishaps, ['έχασα την πτήση μου'], 'Αν χάσεις την πτήση'); asks(mishaps, ['lost luggage', 'lost suitcase airline', 'my suitcase did not arrive'], 'If your suitcase does not arrive'); asks(mishaps, ['χάθηκε η βαλίτσα μου', 'χαμένες αποσκευές'], 'Αν δεν έρθει η βαλίτσα σου'); asks(mishaps, ['denied boarding compensation'], 'When the flight is overbooked');
  for (const q of ['flight', 'flight tracker', 'flights to london', 'πτήσεις για Λονδίνο', 'train delay', 'late']) assert.equal(mishaps(q, 'GR'), null, q);
});

test('papers and bags for a journey', () => {
  asks(abroad, ['etias', 'when does etias start', 'do i need etias for greece', 'etias cost'], 'ETIAS, the travel permit for Europe'); asks(abroad, ['uk eta cost', 'do greeks need a visa for the uk'], 'UK ETA, the travel permit for the United Kingdom'); asks(abroad, ['χρειάζομαι βίζα για αγγλία', 'eta αγγλία'], 'ETA, η άδεια ταξιδιού για το Ηνωμένο Βασίλειο');
  asks(abroad, ['how much is an esta', 'esta cost'], 'ESTA, the travel permit for the United States'); asks(abroad, ['πόσο κοστίζει η esta', 'κόστος esta 2026'], 'ESTA, η άδεια ταξιδιού για τις ΗΠΑ'); asks(abroad, ['schengen 90/180 rule', 'how long can i stay in greece without a visa'], 'How long you can stay in the Schengen area without a visa');
  asks(abroad, ['liquids in hand luggage', '100ml rule', 'can i take olive oil on a plane'], 'Liquids in the cabin bag'); asks(abroad, ['υγρά στη χειραποσκευή', 'πόσα ml επιτρέπονται στο αεροπλάνο'], 'Υγρά στη χειραποσκευή'); asks(abroad, ['can i take a power bank on a plane', 'power bank 20000 mah flight'], 'A power bank on the plane'); asks(abroad, ['can i take scissors on a plane', 'what is not allowed in hand luggage'], 'What may go in the cabin bag'); asks(abroad, ['μπορώ να πάρω φάρμακα στο αεροπλάνο'], 'Φάρμακα στο αεροπλάνο');
  asks(abroad, ['greece golden visa'], 'The golden visa of Greece'); asks(abroad, ['greece digital nomad visa'], 'The digital nomad visa of Greece'); asks(abroad, ['greek citizenship by descent'], 'Greek citizenship through your family'); asks(abroad, ['how to get greek citizenship', 'greek citizenship requirements'], 'Greek citizenship for foreigners'); asks(abroad, ['αποστίλ', 'τι είναι η σφραγίδα της χάγης'], 'Αποστίλ (σφραγίδα της Χάγης)');
  // A passport without a country belongs to the visitor, and only where the price is known here.
  assert.equal(abroad('how much is a passport', 'US').ask, 'What a US passport costs'); assert.equal(abroad('how much is a passport', 'GB').ask, 'What a UK passport costs'); assert.equal(abroad('how much is a passport', ''), null); assert.equal(abroad('how much is a us passport', 'GR').ask, 'What a US passport costs');
  for (const q of ['eta', 'visa', 'golden visa', 'water on mars', 'power bank', 'plane', 'liquids', 'olive oil', 'scissors', 'esta', 'schengen', 'citizenship', 'υγρά', 'ιθαγένεια']) assert.equal(abroad(q, 'GR'), null, q);
});

test('a CV, the letter with it, and leaving a job', () => {
  asks(career, ['how to write a cv', 'cv tips', 'what to put on a resume', 'resume template'], 'How to write a CV', 'GB'); asks(career, ['πώς γράφω βιογραφικό', 'βιογραφικό χωρίς προϋπηρεσία', 'βιογραφικό σημείωμα υπόδειγμα'], 'Πώς γράφεται ένα βιογραφικό', 'GR'); asks(career, ['cover letter', 'how to write a cover letter'], 'How to write a cover letter', ''); asks(career, ['συνοδευτική επιστολή'], 'Πώς γράφεται μια συνοδευτική επιστολή', '');
  asks(career, ['resignation letter', 'resignation letter template'], 'A resignation letter', ''); asks(career, ['how to resign', 'how to quit my job', 'how much notice do i have to give'], 'How to resign', 'US'); asks(career, ['how to resign in greece', 'notice period greece'], 'Leaving a job in Greece', 'US'); asks(career, ['παραίτηση', 'παραίτηση από τη δουλειά', 'οικειοθελής αποχώρηση', 'παραίτηση τι δικαιούμαι'], 'Παραίτηση από τη δουλειά', '');
  for (const q of ['resume', 'cv', 'cv joint', 'how to quit smoking', 'job', 'παραίτηση υπουργού', 'παραίτηση πρωθυπουργού', 'letter', 'resignation of nixon']) assert.equal(career(q, 'GR'), null, q);
});

test('a case is no trip, and a trip keeps its place', () => {
  for (const q of ['what to do if you lose your wallet', 'what to do with leftover rice', 'what to do for back pain', 'what to do before a job interview', 'what to do in an emergency', "what to do on new year's day", 'what to do when bored', 'what to do in the winter with kids']) assert.equal(voyage(q), null, q);
  for (const [q, place] of [['what to do in rome', 'rome'], ['what to do when in Rome', 'Rome'], ['what to do with kids in London', 'London'], ['what to do in Rome in 3 days', 'Rome'], ['what to do in 2 days in Rome', 'Rome'], ['what to do in Paris on a rainy day', 'Paris'], ['things to do in Naxos in August', 'Naxos'], ['free things to do in Athens', 'Athens'], ['τι να κάνω στην Αθήνα με παιδιά', 'Αθήνα'], ['τι να δω στη Ρώμη σε 3 μέρες', 'Ρώμη']]) assert.equal(voyage(q)?.place, place, q);
  for (const q of ['what to do in athens today', 'what to do this weekend', 'τι να κάνω αύριο']) assert.equal(voyage(q), null, q);
});

test('a headache, a sore throat, a cough and a bite', () => {
  const ask = q => unwell(q)?.ask; for (const q of ['how to get rid of a headache', 'headache relief', 'my head hurts what to do']) assert.equal(ask(q), 'What to do: a headache', q); for (const q of ['πονοκέφαλος τι κάνω', 'τι βοηθάει στον πονοκέφαλο']) assert.equal(ask(q), 'Τι κάνεις: πονοκέφαλος', q);
  for (const q of ['how to cure a sore throat', 'sore throat remedies']) assert.equal(ask(q), 'What to do: a sore throat', q); assert.equal(ask('πονόλαιμος τι βοηθάει'), 'Τι κάνεις: πονόλαιμος'); assert.equal(ask('how long does a cough last'), 'How long it lasts: a cough'); assert.equal(ask('βήχας τι βοηθάει'), 'Τι κάνεις: βήχας');
  for (const q of ['dog bite', 'what to do if a dog bites you', 'my dog bit me']) assert.equal(ask(q), 'A dog or cat bite', q); assert.equal(ask('τι κάνω αν με δαγκώσει σκύλος'), 'Δάγκωμα από σκύλο ή γάτα'); assert.equal(ask('πυρετός 38,5 τι κάνω'), 'Τι κάνεις: πυρετός'); assert.equal(ask('παιδί με πυρετό 39 τι κάνω'), 'Τι κάνεις: πυρετός σε παιδί');
  // What a baby or a child needs is another matter, so the answer for adults stays away.
  for (const q of ['headache', 'πονοκέφαλος', 'βήχας', 'baby cough what to do', 'βήχας μωρό τι κάνω', 'hot dog', 'dog']) assert.equal(unwell(q), null, q);
});

test('working for oneself in Greece', () => {
  const at = (q, day = DAY) => { const a = citizen(q, day); return a && whole(a); };
  assert.equal(at('εισφορές εφκα 2027').answer, 'Από 260,80 € τον μήνα'); assert.equal(at('εισφορές εφκα ελεύθερων επαγγελματιών').answer, 'Από 250,77 € τον μήνα'); assert.equal(at('εισφορές εφκα ελεύθερων επαγγελματιών', '2027-01-02').answer, 'Από 260,80 € τον μήνα'); assert.equal(at('εφκα αγροτών 2027').answer, 'Από 155,24 € τον μήνα');
  assert.match(at('εισφορές εφκα 2027').lines[0], /312,97 €, 375,06 €, 450,81 €, 540,23 € και 702,90 €\.$/); assert.match(at('εισφορές εφκα 2027').lines.at(-1), /31 Ιανουαρίου/); assert.doesNotMatch(at('εισφορές εφκα 2027', '2027-02-01').lines.join(), /31 Ιανουαρίου/);
  for (const q of ['τέλος επιτηδεύματος', 'ποιοι πληρώνουν τέλος επιτηδεύματος']) assert.equal(at(q).ask, 'Τέλος επιτηδεύματος', q); for (const q of ['πώς ανοίγω ατομική επιχείρηση', 'πώς κάνω έναρξη επαγγέλματος', 'έναρξη στην εφορία']) assert.equal(at(q).ask, 'Έναρξη ατομικής επιχείρησης', q); assert.equal(at('how to start a business in greece').ask, 'Starting as a sole trader in Greece'); assert.match(at('κοινωνικό τιμολόγιο ρεύματος').ask, /ΚΟΤ/);
  for (const q of ['εφκα', 'εφκα τηλέφωνο', 'ραντεβού εφκα', 'how to start a business', 'κότα στο φούρνο', 'τιμολόγιο']) assert.equal(at(q), null, q);
});

test('both languages of every answer', () => {
  const GREEK = /[α-ωά-ώ]/i, pair = (p, where) => { assert.equal(p.length, 2, where); if (p[0]) assert.doesNotMatch(p[0], GREEK, where); if (p[1]) assert.ok(GREEK.test(p[1]) || /^(?:Alpha Bank|Eurobank|Enaon|Hengas|40|\d)/.test(p[1]), p[1]); assert.ok(p[0] || p[1], where); for (const w of p) assert.doesNotMatch(w, /—|→|undefined|\s\s/, w); };
  for (const [key, x] of [...Object.entries(CASES), ...Object.entries(PAPERS), ...Object.entries(JOBS)]) { pair(x.ask, key); if (x.answer) pair(x.answer, key); for (const l of [x, x.el || {}]) { for (const p of [...(l.steps || []), ...(l.lines || []), ...(l.dial || []).map(d => d[1]).filter(Boolean)]) pair(p, key); for (const f of [...(l.from || []), ...(l.go || [])]) assert.ok(f[1].startsWith('https://'), key); } assert.ok(x.from.length && (x.steps || x.answer), key); }
});
