// "Athens airport to Piraeus", "πώς πάω από το αεροδρόμιο στο λιμάνι", "x95 bus", "αεροδρόμιο σύνταγμα": the ways between the airport of Athens, the centre and the port of Piraeus. Fares alone are in citizen.js, the last metro in services.js.
// Read on 26 December 2026 at the pages that each answer names. No DOM and no network.
import { here } from './dayoff.js';
import { card, fits, reading } from './rows.js';

const LABEL = ['ON THE WAY', 'ΜΕΤΑΚΙΝΗΣΗ'], AIA = ['Athens International Airport', 'https://www.aia.gr/en/traveller/transportation-airport/public-transportation-airport', 'Διεθνής Αερολιμένας Αθηνών'], CITY = ['This is Athens', 'https://www.thisisathens.org/getting-around/airport-transportation-metro-bus-taxi'], TAXI = ['Kefalonia Magazine, from the Government Gazette of 18 September 2026', 'https://kefaloniamagazine.gr/oikonomia/taksi-nees-xreoseis-komistra-aerodromia-anamoni-2026/', 'Kefalonia Magazine, από το ΦΕΚ της 18ης Σεπτεμβρίου 2026'];
const NIGHT = ['The X buses run all day and all night. In the late evening works can close a part of line 3 of the metro, so look at stasy.gr before you leave.', 'Τα λεωφορεία Χ κυκλοφορούν όλο το 24ωρο. Αργά το βράδυ μπορεί να γίνονται εργασίες σε τμήμα της γραμμής 3, οπότε δες το stasy.gr πριν ξεκινήσεις.'];
const X = {
  port: { ask: ['Between Athens airport and Piraeus', 'Από το αεροδρόμιο της Αθήνας στον Πειραιά'], answer: ['Metro line 3, about 60 minutes, €9', 'Μετρό, γραμμή 3, περίπου 60 λεπτά, 9 €'], lines: [
    ['Without changing trains, as far as Dimotiko Theatro, the station at the port.', 'Χωρίς αλλαγή, μέχρι τον σταθμό Δημοτικό Θέατρο, στο λιμάνι.'],
    ['Bus X96: about 90 minutes, €5.50. Suburban railway: about 65 minutes.', 'Λεωφορείο Χ96: περίπου 90 λεπτά, 5,50 €. Προαστιακός: περίπου 65 λεπτά.'], NIGHT,
    ['Leave time for the walk to the ship: the gates of the port are far apart.', 'Άφησε χρόνο ως το πλοίο: οι πύλες του λιμανιού απέχουν πολύ μεταξύ τους.'],
  ], from: [AIA, CITY] },
  centre: { ask: ['Between Athens airport and the centre', 'Από το αεροδρόμιο της Αθήνας στο κέντρο'], answer: ['Metro €9, bus X95 €5.50, taxi €50', 'Μετρό 9 €, λεωφορείο Χ95 5,50 €, ταξί 50 €'], lines: [
    ['Metro: line 3 stops at Syntagma and Monastiraki, no change.', 'Μετρό: η γραμμή 3 περνά από Σύνταγμα και Μοναστηράκι, χωρίς αλλαγή.'],
    ['Bus X95: to Syntagma in about 60 minutes, day and night.', 'Λεωφορείο Χ95: στο Σύνταγμα σε περίπου 60 λεπτά, μέρα και νύχτα.'],
    ['Taxi: a fixed price, €65 from midnight to 5:00.', 'Ταξί: σταθερή τιμή, 65 € από τα μεσάνυχτα έως τις 5:00.'],
    ['Suburban railway: to Larissis, the central station, in about 45 minutes.', 'Προαστιακός: στον Σταθμό Λαρίσης σε περίπου 45 λεπτά.'], NIGHT,
  ], from: [CITY, AIA, TAXI] },
};
const AIR = 'athens (?:international )?airport|airport (?:of |in )?athens|(?:the )?airport|αεροδρομιο(?:υ)?(?: (?:τησ )?(?:αθηνασ|αθηνα|ελ βενιζελοσ|ελευθεριοσ βενιζελοσ|βενιζελοσ))?|ελευθεριοσ βενιζελοσ|ελ βενιζελοσ', PORT = '(?:the )?(?:port of )?pir(?:a?eu|ea?u)s(?: (?:port|harbou?r|ferry(?: port)?))?|πειραια(?:σ)?|(?:το )?λιμανι(?: (?:του )?πειραια)?', TOWN = '(?:the )?(?:athens )?(?:city )?cent(?:er|re)(?: of athens)?|downtown(?: athens)?|syntagma(?: square)?|monastiraki|κεντρο(?: τησ)?(?: αθηνασ)?|συνταγμα|μοναστηρακι|ομονοια';
const MAY = /^(?:how|to|do|i|we|can|get|go|going|from|the|best|cheapest|fastest|quickest|easiest|way|ways|by|between|and|is|are|there|a|transfer|transport|transportation|travel|metro|train|bus|taxi|suburban|railway|proastiakos|athens|time|long|does|it|take|minutes|distance|far|ferry|options|line|3|express|x95|x96|πωσ|παω|πηγαινω|παμε|παει|φτανω|φτασω|πηγαινει|να|απο|το|τον|τη|την|στο|στον|στη|στην|προσ|για|μεχρι|εωσ|ωσ|με|και|του|τησ|μετρο|λεωφορειο|προαστιακοσ|προαστιακο|ταξι|τρενο|αθηνα|αθηνασ|διαδρομη|μεταφορα|μεταβαση|ποση|ποσο|ωρα|λεπτα|απεχει|κανει|αποσταση|γρηγορα|φθηνα|οικονομικα|τροποσ|τροποι|καλυτεροσ|εξπρεσ|χ95|χ96|x|χ|95|96)$/u;
/** The answer in the shape of basics.js, or null. In English the question has to name Athens, Piraeus or a square there, unless it is asked in Greece. */
export function transfer(text, home = here()) {
  const r = reading(text); if (!r) return null; const s = r.s.replace(/-/g, ' '), bus = /^(?:the )?(?:(?:bus|express bus|λεωφορειο|γραμμη|line) )?[xχ] ?(95|96)(?: (?:bus|express|athens|airport|line|stops|route|λεωφορειο|αεροδρομιο|αθηνα|αθηνασ|πειραιασ|συνταγμα|στασεισ|διαδρομη|δρομολογια))*$/u.exec(s); if (bus) return card(X[bus[1] === '96' ? 'port' : 'centre'], r.el, LABEL);
  if (!r.el && home !== 'GR' && !/athens|pir(?:a?eu|ea?u)s|syntagma|monastiraki/.test(s)) return null; if (/θεσσαλονικ|thessalon/.test(s)) return null; const cab = /\b(?:taxi|cab)\b|ταξι/.test(s);
  const key = fits(s, [PORT, AIR], MAY) ? (cab ? null : 'port') : fits(s, [TOWN, AIR], MAY) || fits(s, [AIR, TOWN], MAY) ? 'centre' : null; return key && card(X[key], r.el, LABEL);
}
