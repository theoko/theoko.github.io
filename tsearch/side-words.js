// Two subjects side by side, in Greek: the names of the facts and what the table and the notes around it say. compare.js makes the rows in English. No DOM and no network here, so tests can import it.
import { FACTS, times } from './compare.js';
import { PROPS, greekNumber } from './facts.js';
import { greekWhen } from './which.js';

/** What the single facts do not have, or call by a longer name. */
const OWN = { P30: 'Ήπειρος', P2132: 'ΑΕΠ ανά κάτοικο', P1081: 'Δείκτης ανθρώπινης ανάπτυξης', P1082: 'Κάτοικοι', P101: 'Αντικείμενο', P2295: 'Καθαρά κέρδη', P275: 'Άδεια χρήσης', P3966: 'Τρόπος προγραμματισμού', P7078: 'Τύποι', P2146: 'Μία περιφορά', P2076: 'Θερμοκρασία', P7862: 'Κύηση', P141: 'Κατάσταση διατήρησης', P136: 'Είδος', P828: 'Αιτία', P780: 'Συμπτώματα' };
export const labelOf = p => OWN[p] || PROPS[p]?.[2] || '';
const kinds = new Map(FACTS.map(([p, , kind]) => [p, kind]));
const text = (p, s) => (kinds.get(p) === 'n' ? greekNumber(s) : kinds.get(p) === 'd' ? greekWhen(s) : kinds.get(p) === 'i' ? s.replace(/ and (\d+) more$/, ' και άλλα $1') : s);
/** The rows of rowsOf() as a Greek reader wants them: "1.4 trillion" is "1,4 τρισ.", "March 3, 1847" is "3 Μαρτίου 1847". */
export const greekRows = rows => rows.map(r => ({ ...r, label: labelOf(r.p) || r.label, a: { ...r.a, text: text(r.p, r.a.text) }, b: { ...r.b, text: text(r.p, r.b.text) } }));
/** "2.5×" as "2,5×". */
export const greekTimes = r => { const t = times(r); return t === 'about the same' ? 'σχεδόν το ίδιο' : greekNumber(t); };

export const EN = {
  side: 'SIDE BY SIDE', answer: 'ANSWER', asking: 'Asking Wikidata for facts that both have…', road: 'The way by road on OpenStreetMap', line: '. The line is measured between the points that Wikidata gives, for a country about its middle.',
  none: { which: 'Wikidata has no figure for both that settles this.', far: 'Wikidata does not say for both where on the Earth they are.', taste: 'No figure settles that. These are the facts that both have.' },
  lost: l => `Wikipedia has no page that is clearly called ${l.map(n => `“${n}”`).join(' or ')}. Try its full name.`, also: n => `“${n}” can also be `, same: 'Both names lead to the same page.', quiet: 'Wikidata did not answer. Search again in a moment to see the facts.', empty: 'Wikidata has no fact that can be compared for these two.', down: 'Wikipedia did not answer. Search again in a moment to see the facts.',
  from: 'Facts from ', and: ' and ', now: ' (CC0), asked just now. Only what is known about both is shown. ', words: 'Descriptions from Wikipedia (', fact: 'Fact', both: ' both',
};
export const EL = {
  side: 'ΔΙΠΛΑ ΔΙΠΛΑ', answer: 'ΑΠΑΝΤΗΣΗ', asking: 'Ρωτάω τα Wikidata για στοιχεία που υπάρχουν και για τα δύο…', road: 'Ο δρόμος στο OpenStreetMap', line: '. Η ευθεία μετριέται ανάμεσα στα σημεία που δίνουν τα Wikidata, για μια χώρα περίπου στη μέση της.',
  none: { which: 'Τα Wikidata δεν έχουν ένα στοιχείο και για τα δύο που να το λύνει.', far: 'Τα Wikidata δεν λένε και για τα δύο πού βρίσκονται πάνω στη Γη.', taste: 'Αυτό δεν το λύνει κάποιο στοιχείο. Αυτά είναι όσα ξέρουμε και για τα δύο.' },
  lost: l => `Η Βικιπαίδεια δεν έχει σελίδα που να λέγεται καθαρά ${l.map(n => `«${n}»`).join(' ή ')}. Δοκίμασε το πλήρες όνομα.`, also: n => `«${n}» μπορεί να είναι και: `, same: 'Και τα δύο ονόματα οδηγούν στην ίδια σελίδα.', quiet: 'Τα Wikidata δεν απάντησαν. Δοκίμασε ξανά σε λίγο για να δεις τα στοιχεία.', empty: 'Τα Wikidata δεν έχουν κάποιο στοιχείο που να συγκρίνεται για αυτά τα δύο.', down: 'Η Βικιπαίδεια δεν απάντησε. Δοκίμασε ξανά σε λίγο για να δεις τα στοιχεία.',
  from: 'Στοιχεία από ', and: ' και ', now: ' (CC0), όπως είναι τώρα. Φαίνεται μόνο ό,τι είναι γνωστό και για τα δύο. ', words: 'Περιγραφές από τη Βικιπαίδεια (', fact: 'Στοιχείο', both: ' και τα δύο',
};
