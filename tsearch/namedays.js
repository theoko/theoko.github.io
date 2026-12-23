// "πότε γιορτάζει ο Γιώργος", "γιορτή της Ελένης", "when is Nick's name day": the name days of the list in Greek Events. No DOM.
import { feasts } from '../greek-events/feasts.js';
import { fold } from './figures.js';

// The list has one or two forms of a name. These are other forms of the same names, folded, with the form in the list first.
const SAME = Object.fromEntries(('γιωργοσ γεωργιοσ γιωργησ|γιαννησ ιωαννησ|ιωαννα γιαννα|δημητρησ δημητριοσ μητσοσ|νικοσ νικολαοσ νικολασ|βαγγελησ ευαγγελοσ|ευαγγελια λιτσα|βασιλησ βασιλειοσ|βασιλικη βασω|κωστασ κωνσταντινοσ κωστησ ντινοσ|κωνσταντινα ντινα|θανασησ αθανασιοσ|λευτερησ ελευθεριοσ|μανωλησ εμμανουηλ μανοσ|τασοσ αναστασιοσ|παντελησ παντελεημων|σπυροσ σπυριδων|σταθησ ευσταθιοσ|γρηγορησ γρηγοριοσ|μιχαλησ μιχαηλ|θοδωρησ θεοδωροσ θοδωροσ|αποστολησ αποστολοσ|διονυσησ διονυσιοσ|στελιοσ στυλιανοσ|στυλιανη στελλα|παναγιωτα γιωτα|χαραλαμποσ μπαμπησ|φωτησ φωτιοσ|αντωνησ αντωνιοσ|σωτηρησ σωτηριοσ|ειρηνη ρενα|κατερινα κατινα'
  + '|georgios george giorgos yiorgos|ioannis john yannis giannis yiannis|ioanna joanna|nikolaos nick nikos nicholas nicolas|konstantinos constantine kostas costas gus|eleni helen elena|maria mary|dimitris demetrios dimitrios dimitri jimmy|michalis michael mike|katerina catherine katherine kathy|andreas andrew|vasilios basil vasilis|antonios anthony antonis tony|eirini irene irini|sofia sophia|christina|theodoros theodore thodoris theo|athanasios thanasis|spyros spyridon spiros|petros peter|pavlos paul|stefanos stephen steven|alexandros alexander alex|ilias elias|emmanouil manolis manos|evangelos vangelis|evangelia evelyn|anastasios tasos|christos chris|angeliki angela|varvara barbara|filippos philip|matthaios matthew|loukas luke|markos mark|thomas tom|lefteris eleftherios|dionysis dionysios|stelios stylianos|panagiotis panos|charalampos harry harris bobby haralambos|zoi zoe|anna ann anne|apostolos paul|gavriil gabriel').split('|').flatMap(l => { const [first, ...rest] = l.split(' '); return rest.map(x => [x, first]); }).reverse());
/** The nominatives that a name may stand for: "του Γιώργου" is ο Γιώργος, "του Δημήτρη" ο Δημήτρης, "της Ελένης" η Ελένη. */
const forms = (n, article) => (article === 'του' ? [n.replace(/ου$/, 'οσ'), n.replace(/(?:ου|η)$/, 'ησ'), n + 'σ', n] : article === 'τησ' ? [n.replace(/σ$/, '')] : [n]);
/** The feasts of a name in the year that starts today, the next one first. `name` is folded. */
export function nameDays(name, article, today) {
  const year = feasts(today, new Date(Date.parse(today + 'T00:00Z') + 365 * 864e5).toISOString().slice(0, 10)), seen = new Set();
  for (const n of forms(name, article)) { const l = year.filter(f => !seen.has(f.id) && [f.names.el, f.names.en].some(x => x && String(x).split(/,\s*/).some(y => [n, SAME[n]].includes(fold(y)))) && seen.add(f.id)); if (l.length) return l; }
  return [];
}
