// "resistor brown black red gold", "4.7k resistor color code", "phonetic alphabet", "φωνητικό αλφάβητο", "morse code sos", "morse alphabet": codes that stand in a table. No DOM and no network here.
import { fold } from './figures.js';
import { toMorse, toNato } from './gadgets.js';

const WIKI = (page, name = page.replace(/_/g, ' ')) => [`Wikipedia, ${name}`, `https://en.wikipedia.org/wiki/${page}`], isGreek = s => /[α-ω]/.test(s);

// ---------- the bands of a resistor ----------
/** [name, Greek, how people write it, its digit, the power of ten, tolerance in per cent], as IEC 60062 has them. */
const BANDS = [['black', 'μαύρο', 'black|μαυρ[οηα]', 0, 0, 0], ['brown', 'καφέ', 'brown|καφε|καφετι', 1, 1, 1], ['red', 'κόκκινο', 'red|κοκκιν[οηα]', 2, 2, 2], ['orange', 'πορτοκαλί', 'orange|πορτοκαλι', 3, 3, 0.05], ['yellow', 'κίτρινο', 'yellow|κιτριν[οηα]', 4, 4, 0.02], ['green', 'πράσινο', 'green|πρασιν[οηα]', 5, 5, 0.5], ['blue', 'μπλε', 'blue|μπλε', 6, 6, 0.25], ['violet', 'μοβ', 'violet|purple|μωβ|μοβ|βιολετι', 7, 7, 0.1], ['grey', 'γκρι', 'gr[ae]y|γκρι', 8, 8, 0.01], ['white', 'άσπρο', 'white|ασπρ[οηα]|λευκ[οηα]', 9, 9, 0], ['gold', 'χρυσό', 'gold(?:en)?|χρυσ[οηα]', null, -1, 5], ['silver', 'ασημί', 'silver|ασημι|ασημενι[οα]', null, -2, 10]];
const PART = /(?<!\p{L})(?:resistors?|αντιστασ(?:η|ησ|εισ|εων)|αντιστατ(?:ησ|η|εσ|ων))(?!\p{L})/u, REST = new Set('resistor resistors color colors colour colours code codes band bands stripe stripes of a an the what is value for with calculator chart table read reading how to do i you resistance ohm ohms which tolerance decoder αντισταση αντιστασησ αντιστασεισ αντιστασεων αντιστατησ αντιστατη αντιστατεσ αντιστατων χρωμα χρωματα χρωματων χρωματικοσ χρωματικο κωδικασ κωδικα κωδικεσ με για τι ποια ποιο ειναι η το τα των τησ του μια ποσα ποσο τιμη ωμ πινακασ διαβαζω πωσ και and λωριδεσ ζωνεσ'.split(' '));
/** What a row of bands means: { ohms, off }, off being how many per cent it may differ, or null when no resistor has such bands. */
export function bandsOf(row) {
  let l = row; if (l.length > 3 && l[0][3] === null) l = [...l].reverse(); const n = l.length < 5 ? 2 : 3, digits = l.slice(0, n), by = l[n], end = l[n + 1]; if (l.length < 3 || l.length > 6 || digits.some(b => b[3] === null) || (end && !end[5])) return null;
  return { ohms: digits.reduce((v, b) => v * 10 + b[3], 0) * 10 ** by[4], off: end ? end[5] : 20, row: l };
}
/** The bands for a value: four of them, and five where it is made exactly. With more than two digits it has only five. */
export function bandsFor(ohms) {
  const of = n => { const e = Math.floor(Math.log10(ohms) + 1e-9) - n + 1, d = Math.round(ohms / 10 ** e); if (Math.abs(d * 10 ** e - ohms) > ohms * 1e-6 || e < -2 || e > 9) return null; const by = BANDS.find(b => b[4] === e); return [...[...String(d)].map(x => BANDS[+x]), by, n === 2 ? BANDS[10] : BANDS[1]]; };
  return { four: of(2), five: of(3) };
}
const ohm = (v, el) => { const [d, u] = v >= 1e9 ? [1e9, 'GΩ'] : v >= 1e6 ? [1e6, 'MΩ'] : v >= 1e3 ? [1e3, 'kΩ'] : [1, 'Ω']; return `${(+(v / d).toPrecision(6)).toLocaleString(el ? 'el-GR' : 'en-US', { maximumFractionDigits: 4 })} ${u}`; };
function resistor(s, el, t) {
  const named = PART.test(s); let r = s; const found = []; for (const m of s.matchAll(new RegExp(`(?<!\\p{L})(?:${BANDS.map((b, i) => `(?<b${i}>${b[2]})`).join('|')})(?!\\p{L})`, 'gu'))) { found.push(BANDS[+Object.entries(m.groups).find(([, v]) => v)[0].slice(1)]); r = r.replace(m[0], ' '); }
  const names = l => l.map(b => b[el ? 1 : 0]).join(', '), base = { el, label: t('RESISTOR', 'ΑΝΤΙΣΤΑΣΗ'), source: WIKI('Electronic_color_code') }, words = x => x.replace(/[^\p{L}\d.]+/gu, ' ').trim().split(' ').every(w => !w || REST.has(w)), code = /colou?r|bands?|code|χρωμα|λωριδ|ζων|κωδικ/.test(s);
  if (found.length) {
    if (!named || !words(r)) return null; const x = bandsOf(found); if (!x) return null; const low = x.ohms * (1 - x.off / 100), high = x.ohms * (1 + x.off / 100), pc = (+x.off).toLocaleString(el ? 'el-GR' : 'en-US');
    return { ...base, ask: t(`Resistor: ${names(x.row)}`, `Αντίσταση: ${names(x.row)}`), answer: `${ohm(x.ohms, el)} ±${pc}%`, lines: [t(`A good one measures between ${ohm(low, el)} and ${ohm(high, el)}.`, `Μια σωστή μετριέται από ${ohm(low, el)} έως ${ohm(high, el)}.`), x.row.length === 3 && t('Three bands have no tolerance, which means 20%.', 'Οι τρεις λωρίδες δεν λένε ανοχή, και αυτό σημαίνει 20%.'), x.row !== found && t('Read from the other end, because gold and silver come last.', 'Διαβάστηκε από την άλλη άκρη, γιατί το χρυσό και το ασημί είναι τελευταία.')] };
  }
  const m = /(?<![\d.,\p{L}])(\d{1,3}(?:[.,]\d{1,2})?|\d{4,7})[ -]?(k|m|κ|μ)?[ -]?(?:Ω|ω|ohms?|ωμ)?(?![\p{L}\d])/u.exec(s); if (!named || (m && !code && !/ohm|ω|\d ?[kκ]\b/.test(m[0]))) return null;
  if (m) { const v = +m[1].replace(',', '.') * (/k|κ/.test(m[2] || '') ? 1e3 : m[2] ? 1e6 : 1); if (!(v >= 0.1 && v <= 1e10) || !words(s.replace(m[0], ' '))) return null; const { four, five } = bandsFor(v); if (!four && !five) return null; const l = four || five;
    return { ...base, ask: t(`The colours of a resistor of ${ohm(v, el)}`, `Τα χρώματα μιας αντίστασης ${ohm(v, el)}`), answer: names(l.slice(0, -1)), lines: [four ? t(`The fourth band is the tolerance: gold for 5%, silver for 10%.`, 'Η τέταρτη λωρίδα είναι η ανοχή: χρυσό για 5%, ασημί για 10%.') : t('It takes five bands, because the value has three digits. The fifth is the tolerance: brown for 1%.', 'Θέλει πέντε λωρίδες, γιατί η τιμή έχει τρία ψηφία. Η πέμπτη είναι η ανοχή: καφέ για 1%.'), four && five && t(`With five bands: ${names(five)}, for 1%.`, `Με πέντε λωρίδες: ${names(five)}, για 1%.`)] }; }
  if (!code || !words(s)) return null;
  return { ...base, ask: t('The colours of a resistor', 'Ο χρωματικός κώδικας των αντιστάσεων'), answer: t('Black 0, brown 1, red 2, orange 3, yellow 4, green 5, blue 6, violet 7, grey 8, white 9', 'Μαύρο 0, καφέ 1, κόκκινο 2, πορτοκαλί 3, κίτρινο 4, πράσινο 5, μπλε 6, μοβ 7, γκρι 8, άσπρο 9'), small: true, lines: [t('With four bands the first two are digits, the third says how many zeros follow, and the fourth is the tolerance: gold 5%, silver 10%. With five bands the first three are digits, and brown at the end is 1%, red 2%.', 'Με τέσσερις λωρίδες οι δύο πρώτες είναι ψηφία, η τρίτη λέει πόσα μηδενικά ακολουθούν και η τέταρτη είναι η ανοχή: χρυσό 5%, ασημί 10%. Με πέντε λωρίδες οι τρεις πρώτες είναι ψηφία, και το καφέ στο τέλος είναι 1%, το κόκκινο 2%.'), t('Write one, such as “resistor yellow violet red gold” or “4.7k resistor colours”.', 'Γράψε μία, όπως «αντίσταση κίτρινο μοβ κόκκινο χρυσό» ή «χρώματα αντίστασης 4.7k».')] };
}

// ---------- letters for the radio and the telegraph ----------
const RADIO = 'Αστήρ Βύρων Γαλή Δόξα Ερμής Ζευς Ηρώ Θεά Ίσκιος Κενόν Λάμα Μέλι Ναός Ξέρξης Οσμή Πέτρος Ρήγας Σοφός Τίγρης Ύμνος Φωφώ Χαρά Ψυχή Ωμέγα'.split(' '), ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ΑΒΓ = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ';
/** A Greek word as it is spelled over a radio, or '' when it has other signs. */
export const toRadio = text => { const l = [...fold(text).toUpperCase().replace(/[^\p{L} ]/gu, '')]; return l.some(c => c !== ' ') && l.every(c => c === ' ' || ΑΒΓ.includes(c)) ? l.map(c => (c === ' ' ? '·' : RADIO[ΑΒΓ.indexOf(c)])).join(' ') : ''; };
const RADIO_WORDS = '(?:nato(?: phonetic)?|phonetic|military|police|radio|aviation|icao|spelling|call ?sign)(?: phonetic)? (?:alphabet|letters|spelling)(?: code)?|alpha bravo charlie(?: delta)?|alfa bravo charlie(?: delta)?', RADIO_GR = '(?:φωνητικο|στρατιωτικο|αστυνομικο) αλφαβητ(?:ο|αρι)|αλφαβητο(?: του)? (?:στρατου|ασυρματου|αστυνομιασ|νατο)';
function radio(s, el, t) {
  const greekOne = RADIO.map((w, i) => `${ΑΒΓ[i]} ${w}`).join(', '), nato = [...ABC].map(c => toNato(c)).join(', '), label = t('SPELLING ALPHABET', 'ΦΩΝΗΤΙΚΟ ΑΛΦΑΒΗΤΟ');
  if (new RegExp(`^(?:the |what is the |list of the )?(?:english )?(?:${RADIO_WORDS})(?: list| chart| table)?$|^(?:το )?(?:αγγλικο |διεθνεσ )(?:${RADIO_GR})$|^(?:το )?(?:${RADIO_GR}) (?:αγγλικα|νατο|nato)$|^nato αλφαβητο$|^αλφαβητο nato$`).test(s)) return { el, label, ask: t('The spelling alphabet of the radio', 'Το διεθνές φωνητικό αλφάβητο'), answer: nato, small: true, lines: [t('Pilots, ships and armies of the world say letters this way. “Alfa” and “Juliett” are written so on purpose, for people who do not read English.', 'Έτσι λένε τα γράμματα πιλότοι, πλοία και στρατοί σε όλο τον κόσμο. Τα «Alfa» και «Juliett» γράφονται έτσι επίτηδες, για όσους δεν διαβάζουν αγγλικά.'), t('Write “Maria in the phonetic alphabet” for a name.', 'Για ένα όνομα γράψε «φωνητικό αλφάβητο Μαρία».')], source: WIKI('NATO_phonetic_alphabet') };
  const greekAsk = new RegExp(`^(?:το |(?:ποιο|τι) ειναι το )?(?:ελληνικο )?(?:${RADIO_GR})(?: ελληνικα| ελληνικο| στα ελληνικα)?$|^(?:the )?greek (?:phonetic|spelling|military|radio|police) alphabet$`).test(s), m = new RegExp(`^(?:το )?(?:${RADIO_GR})(?: για)?(?: το| τη| την)? ([\\p{L} ]{2,30})$|^([\\p{L} ]{2,30}?) (?:στο|με το|με) (?:${RADIO_GR})$`, 'u').exec(s), source = WIKI('Greek_spelling_alphabet');
  if (greekAsk) return { el, label, ask: t('The Greek spelling alphabet', 'Το ελληνικό φωνητικό αλφάβητο'), answer: greekOne, small: true, lines: [t('The army, the navy and the police use it over the radio. The police say Ζωή for Ζ.', 'Το χρησιμοποιούν στον ασύρματο ο στρατός, το ναυτικό και η αστυνομία. Η αστυνομία λέει Ζωή για το Ζ.'), t('Write “phonetic alphabet” for the international one.', 'Για το διεθνές γράψε «αγγλικό φωνητικό αλφάβητο».')], source };
  if (m) { const w = (m[1] || m[2]).trim(), out = isGreek(w) ? toRadio(w) : toNato(w); return out ? { el, label, ask: w.toUpperCase(), answer: out, lines: [t('The police say Ζωή for Ζ.', isGreek(w) ? 'Η αστυνομία λέει Ζωή για το Ζ.' : 'Με το διεθνές αλφάβητο, γιατί τα γράμματα είναι λατινικά.')], source: isGreek(w) ? source : WIKI('NATO_phonetic_alphabet') } : null; }
  return null;
}
const MORSE = '(?:κωδικα(?:σ)? )?(?:morse|μορσ)(?: code)?', ABOUT = /^(?:alphabet|code|chart|table|list|letters|numbers|translator|converter|generator|decoder|history|inventor|meaning|light|flashlight|sound|audio|app|key|telegraph|bracelet|necklace|tattoo|ring|cat|museum|minor|theorem|theory|samuel|taper|function|potential|inequalities|αλφαβητο|πινακασ|μεταφραση|μεταφραστησ|κωδικασ|ιστορια|γραμματα|σαμιουελ|σηματα)\b/;
function morse(s, el, t) {
  const table = abc => [...abc].map(c => `${c}\u00a0${toMorse(c)}`).join('\u2003'), source = WIKI('Morse_code'), label = t('MORSE CODE', 'ΚΩΔΙΚΑΣ ΜΟΡΣ'), wide = t('A dash lasts three dots. Between two letters there is a pause of three dots, between two words one of seven.', 'Μία παύλα κρατάει όσο τρεις τελείες. Ανάμεσα σε δύο γράμματα υπάρχει παύση τριών τελειών, ανάμεσα σε δύο λέξεις επτά.');
  if (new RegExp(`^(?:the |what is the |ο |το )?(?:(?:international|greek|english|ελληνικοσ|διεθνησ) )?(?:(?:${MORSE})(?: (?:alphabet|chart|table|letters|list|translator|converter|numbers))?|(?:αλφαβητο|πινακασ|γραμματα|σηματα|μεταφραση|μεταφραστησ)(?: του)?(?: σε)? (?:${MORSE}))$`).test(s)) {
    const greek = (el || /greek/.test(s)) && !/διεθνησ|english/.test(s); return { el, label, ask: greek ? t('Morse code, Greek letters', 'Κώδικας Μορς, ελληνικά γράμματα') : t('Morse code, letters and numbers', 'Κώδικας Μορς, γράμματα και αριθμοί'), answer: table(greek ? ΑΒΓ : ABC), small: true, lines: [table('0123456789'), wide, t('Write “SOS in Morse” to have a word written.', 'Γράψε «καλημέρα σε μορς» για να γραφτεί μια λέξη.')], source };
  }
  const m = new RegExp(`^(?:${MORSE}) ([\\p{L}\\d ]{1,40})$`, 'u').exec(s), w = m?.[1].replace(/^(?:for|of|για|του|τησ) /, '').trim(); if (!w || ABOUT.test(w)) return null; const out = toMorse(w); return out ? { el, label, ask: w.toUpperCase(), answer: out, lines: [wide], source } : null;
}

/** The answer in the shape of basics.js, or null. */
export function signals(text) {
  const raw = String(text).normalize('NFC').replace(/Ω|Ω/g, ' ohm').replace(/(\d)[ -]?R\b/g, '$1 ohm'), s = fold(raw).replace(/['’]s\b/g, '').replace(/[?;!()"“”«»:]+/g, ' ').replace(/,(?!\d)|\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim(); if (s.length < 5 || s.length > 100) return null;
  const el = isGreek(s.replace(/(\d ?)[κμ]\b/g, '$1')), t = (en, gr) => (el ? gr : en); return resistor(s, el, t) || radio(s, el, t) || morse(s, el, t);
}
