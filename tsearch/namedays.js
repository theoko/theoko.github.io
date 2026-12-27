// "πότε γιορτάζει ο Γιώργος", "γιορτή της Ελένης", "when is Nick's name day": the name days of the list in Greek Events. No DOM.
import { feasts } from '../greek-events/feasts.js';
import { fold } from './figures.js';
import { MORE } from './name-list.js';
import { period } from './periods.js';

// The list has one or two forms of a name. These are other forms of the same names, folded, with the form in the list first.
const SAME = Object.fromEntries(('γιωργοσ γεωργιοσ γιωργησ|γιαννησ ιωαννησ|ιωαννα γιαννα|δημητρησ δημητριοσ μητσοσ|νικοσ νικολαοσ νικολασ|βαγγελησ ευαγγελοσ|ευαγγελια λιτσα|βασιλησ βασιλειοσ|βασιλικη βασω|κωστασ κωνσταντινοσ κωστησ ντινοσ|κωνσταντινα ντινα|θανασησ αθανασιοσ|λευτερησ ελευθεριοσ|μανωλησ εμμανουηλ μανοσ|τασοσ αναστασιοσ|παντελησ παντελεημων|σπυροσ σπυριδων|σταθησ ευσταθιοσ|γρηγορησ γρηγοριοσ|μιχαλησ μιχαηλ|θοδωρησ θεοδωροσ θοδωροσ|αποστολησ αποστολοσ|διονυσησ διονυσιοσ|στελιοσ στυλιανοσ|στυλιανη στελλα|παναγιωτα γιωτα|χαραλαμποσ μπαμπησ|φωτησ φωτιοσ|αντωνησ αντωνιοσ|σωτηρησ σωτηριοσ|ειρηνη ρενα|κατερινα κατινα|στρατοσ ευστρατιοσ|ευθυμησ ευθυμιοσ|θεοδοσησ θεοδοσιοσ|λαυρεντησ λαυρεντιοσ|προκοπησ προκοπιοσ|ευτυχησ ευτυχιοσ|αλεξησ αλεξιοσ|ελισαβετ ελισσαβετ|ιασονασ ιασων|πλατωνασ πλατων|νεστορασ νεστωρ|βικτωρασ βικτωρ|μελετησ μελετιοσ|ξενια ξενη|ξενοφωντασ ξενοφων|ορεστησ|αρτεμησ αρτεμιοσ'
  + '|georgios george giorgos yiorgos|ioannis john yannis giannis yiannis|ioanna joanna|nikolaos nick nikos nicholas nicolas|konstantinos constantine kostas costas gus|eleni helen elena|maria mary|dimitris demetrios dimitrios dimitri jimmy|michalis michael mike|katerina catherine katherine kathy|andreas andrew|vasilios basil vasilis|antonios anthony antonis tony|eirini irene irini|sofia sophia|christina|theodoros theodore thodoris theo|athanasios thanasis|spyros spyridon spiros|petros peter|pavlos paul|stefanos stephen steven|alexandros alexander alex|ilias elias|emmanouil manolis manos|evangelos vangelis|evangelia evelyn|anastasios tasos|christos chris|angeliki angela|varvara barbara|filippos philip|matthaios matthew|loukas luke|markos mark|thomas tom|lefteris eleftherios|dionysis dionysios|stelios stylianos|panagiotis panos|charalampos harry harris bobby haralambos|zoi zoe|anna ann anne|apostolos paul|gavriil gabriel|evgenia eugenia|athina athena|lydia lidia|ioulia julia|iakovos jacob james|loukia lucia|dorothea dorothy|natalia natalie|timotheos timothy|zacharias zachary|christoforos christopher|lavrentis lawrence|agathi agatha|viktoras victor|titos titus|elisavet elizabeth|avgoustinos augustine|daniil daniel|avraam abraham|iasonas jason|iraklis hercules|vartholomaios bartholomew|platonas plato').split('|').flatMap(l => { const [first, ...rest] = l.split(' '); return rest.map(x => [x, first]); }).reverse());
const next = (d, n) => new Date(Date.parse(d + 'T00:00Z') + n * 864e5).toISOString().slice(0, 10);
/** Everybody with a name day between two dates, both included, in order: [{ id, date, title, names }]. The title is the feast, where the list of Greek Events has it. With `all`, feasts that no name keeps are in it too. */
export function namesOn(from, to, all = false) {
  const l = feasts(from, to).filter(f => all || f.names.el).map(({ id, date, title, names }) => ({ id, date, title, names }));
  for (let y = +from.slice(0, 4); y <= +to.slice(0, 4); y++) for (const { on, names } of MORE) { const date = `${y}-${on}`; if (date >= from && date <= to) l.push({ id: 'on-' + on, date, title: null, names }); }
  return l.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}
/** The nominatives that a name may stand for: "του Γιώργου" is ο Γιώργος, "του Δημήτρη" ο Δημήτρης, "της Ελένης" η Ελένη, "οι Γιάννηδες" ο Γιάννης. "any": a question without an article, such as "γιορτή Μαρίας", where it may be each of them. */
const HIS = n => [n.replace(/ου$/, 'οσ'), n.replace(/(?:ου|η)$/, 'ησ'), n + 'σ', n], HERS = n => [n.replace(/σ$/, '')], MANY = n => (/[ηα]δεσ$/.test(n) ? ['ησ', 'ασ', 'οσ'].map(e => n.slice(0, -4) + e) : /εσ$/.test(n) ? ['α', 'η', 'ησ', 'ασ'].map(e => n.slice(0, -2) + e) : /οι$/.test(n) ? [n.slice(0, -2) + 'οσ'] : []);
const forms = (n, article) => (article === 'του' ? HIS(n) : article === 'τησ' ? HERS(n) : article === 'οι' ? [n, ...MANY(n)] : article === 'any' ? [...new Set([n, ...HIS(n), ...HERS(n), ...MANY(n)])] : [n]);
/** The feasts of a name in the year that starts today, the next one first. `name` is folded. */
export function nameDays(name, article, today) {
  const year = namesOn(today, next(today, 365)), seen = new Set();
  for (const n of forms(name, article)) { const l = year.filter(f => !seen.has(f.id) && [f.names.el, f.names.en].some(x => x && String(x).split(/,\s*/).some(y => [n, SAME[n]].includes(fold(y)))) && seen.add(f.id)); if (l.length) return l; }
  return [];
}

const COMING = /^(?:(?:ποια|ποτε) ειναι )?(?:η )?επομενη (?:ονομαστικη )?(?:γιορτη|εορτη)$|^(?:(?:what|when|whose) is )?(?:the )?next (?:greek )?name ?day$/, LEAD = /^(?:for|on|in|στισ|στη[νσ]?|στο|για|τησ|του|την|τη|το) (?!week|ε?βδομαδα)/;
// "ποιος γιορτάζει σήμερα", "whose name day is it": who. "τι γιορτάζουμε στις 28 Οκτωβρίου", "εορτολόγιο": feasts without a name are an answer too.
const WHO = [/^ποι(?:οσ|οι|α|εσ) (?:γιορταζ(?:ει|ουν)|εχ(?:ει|ουν) (?:την )?(?:ονομαστικη )?(?:γιορτη|εορτη))(?: (.+))?$/, /^ποια ονοματα γιορταζουν(?: (.+))?$/, /^(?:whose|what|which) (?:greek )?name ?days? (?:is it|is|are)(?: (.+))?$/, /^who (?:has|celebrates) (?:an? |their |his |her )?name ?days?(?: (.+))?$/, /^(?:greek )?name ?days (?:for |on )?(.+)$/, /^(?:greek )?name ?day (?:for |on )?(today|tomorrow|yesterday)$/, /^(today|tomorrow)'?s (?:greek )?name ?days?$/];
const WHAT = [/^τι γιορταζ(?:ουμε|εται|ει)(?: (.+))?$/, /^εορτολογιο(?: (.+))?$/, /^(?:ονομαστικ(?:η|εσ) )?(?:γιορτ|εορτ)(?:η|εσ) (.+)$/];
/** The question who has a name day on a day: { kind: 'nameday', from, to, lang, list, next }. `s` is folded and `day` reads a day in words; several days come from periods.js. `next` is the first name day after days without one. */
export function whoHas(s, today, day) {
  if (COMING.test(s)) { const f = namesOn(next(today, 1), next(today, 40))[0]; return f && { kind: 'nameday', from: f.date, to: f.date, lang: /[α-ω]/.test(s) ? 'el' : 'en', list: namesOn(f.date, f.date), next: null }; }
  const who = WHO.map(re => re.exec(s)).find(Boolean), m = who || WHAT.map(re => re.exec(s)).find(Boolean); if (!m) return null; const said = (m[1] || '').replace(LEAD, ''), one = said ? day(said)?.date : today, span = one ? { from: one, to: one } : period(said, today); if (!span) return null;
  const { from, to } = span, list = namesOn(from, to, !who); return { kind: 'nameday', from, to, lang: /[α-ω]/.test(s) ? 'el' : 'en', list, next: list.length ? null : namesOn(next(to, 1), next(to, 30))[0] || null };
}
