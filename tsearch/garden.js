// "Πότε φυτεύουμε ντομάτες", "τι φυτεύουμε τον Μάρτιο", "when to plant garlic", and "φρούτα εποχής", "what fruit is in season", "πότε βγαίνουν τα κεράσια": the months in Greece. No DOM and no network here.
// A month stands here only when at least two calendars name it. Three Greek ones for planting (sowing or planting outside), four Greek ones and the one of the European Commission for the season, all read on 24 December 2026.
import { fold } from './figures.js';

/** English, Greek, the words that ask for it, the months outside in the garden, the months when it is ripe here, f for fruit, 1 when it waits for the last frost and 2 when it goes in before it. */
export const GARDEN = [
  ['Tomatoes', 'Ντομάτες', 'tomato(?:es)?', '(?:ν)?τοματ(?:α|εσ|ων|ασ)|ντοματακια|(?:ν)?τοματινια', '4-6', '6-10', '', 1],
  ['Cucumbers', 'Αγγούρια', 'cucumbers?', 'αγγουρ(?:ι|ια|ιων|ιου)|αγγουρακια', '4-6', '5-8', '', 1],
  ['Courgettes', 'Κολοκυθάκια', 'courgettes?|zucchinis?|summer squash', 'κολοκυθ(?:ακι|ακια|ι|ια|ιων)', '4-6', '6-10', '', 1],
  ['Aubergines', 'Μελιτζάνες', 'aubergines?|egg ?plants?', 'μελιτζαν(?:α|εσ|ασ)', '4-6', '6-10', '', 1],
  ['Peppers', 'Πιπεριές', '(?:bell |chilli |chili |hot |sweet )?peppers?', 'πιπερι(?:α|εσ|ασ)', '4-6', '6-10', '', 1],
  ['Green beans', 'Φασολάκια', '(?:green |french |runner )?beans?', 'φασολ(?:ακια|ακι|ια|ι)|φασολεσ', '4-6', '5-10', '', 1],
  ['Okra', 'Μπάμιες', 'okra', 'μπαμι(?:α|εσ|ασ)', '5-6', '7-8', '', 0],
  ['Potatoes', 'Πατάτες', 'potato(?:es)?', 'πατατ(?:α|εσ|ασ|ων)', '3-4 8', '', '', 0],
  ['Onions', 'Κρεμμύδια', 'onions?', 'κρεμμυδ(?:ι|ια|ιων|ιου)', '2-4', '', '', 2],
  ['Spring onions', 'Φρέσκα κρεμμυδάκια', '(?:spring|green) onions?|scallions?', '(?:φρεσκα )?κρεμμυδακι(?:α|)|φρεσκα κρεμμυδ(?:ια|ακια)', '9-11', '', '', 0],
  ['Garlic', 'Σκόρδα', 'garlic', 'σκορδ(?:ο|α|ων|ου)', '10-11', '', '', 0],
  ['Carrots', 'Καρότα', 'carrots?', 'καροτ(?:ο|α|ων|ου)', '2-4 9-10', '7-4', '', 2],
  ['Beetroot', 'Παντζάρια', 'beet(?:root)?s?', 'πα(?:ν)?τζαρ(?:ι|ια|ιων|ιου)', '2-3 9-11', '9-5', '', 2],
  ['Lettuce', 'Μαρούλια', 'lettuces?', 'μαρουλ(?:ι|ια|ιων|ιου)', '1-3 8-11', '7-8 10-5', '', 2],
  ['Spinach', 'Σπανάκι', 'spinach', 'σπανακι(?:α|)', '2 10-11', '10-6', '', 2],
  ['Cabbage', 'Λάχανα', 'cabbages?', 'λαχανο|λαχανα|λαχανων', '8-11', '8-2', '', 2],
  ['Broccoli', 'Μπρόκολα', 'broccoli', 'μπροκολ(?:ο|α|ων|ου)', '8-11', '10-5', '', 2],
  ['Cauliflower', 'Κουνουπίδια', 'cauliflowers?', 'κουνουπιδ(?:ι|ια|ιων|ιου)', '8-10', '9-3', '', 2],
  ['Peas', 'Αρακάς', '(?:green |garden )?peas?', 'αρακα(?:σ)?|μπιζελι(?:α|)', '9-11', '3-7', '', 2],
  ['Leeks', 'Πράσα', 'leeks?', 'πρασ(?:ο|α|ων|ου)', '3-4', '10-4', '', 2],
  ['Artichokes', 'Αγκινάρες', '(?:globe )?artichokes?', 'αγκιναρ(?:α|εσ|ασ)', '1-2 10-11', '2-5', '', 0],
  ['Chard', 'Σέσκουλα', '(?:swiss )?chard', 'σεσκουλ(?:ο|α|ων|ου)', '', '7-5', '', 0],
  ['Chicory', 'Ραδίκια', 'chicory', 'ραδικ(?:ι|ια|ιων|ιου)', '', '7-8 10-5', '', 0],
  ['Asparagus', 'Σπαράγγια', 'asparagus', 'σπαραγγ(?:ι|ια|ιων|ιου)', '', '3-5', '', 0],
  ['Broad beans', 'Κουκιά', '(?:broad|fava) beans?', 'κουκι(?:α|ων)', '', '4-5', '', 0],
  ['Pumpkins', 'Κολοκύθες', 'pumpkins?', 'κολοκυθ(?:α|εσ|ασ)', '', '9-10', '', 0],
  ['Parsley', 'Μαϊντανός', 'parsley', 'μαιντανο(?:σ|)', '3-7', '', '', 0],
  ['Dill', 'Άνηθος', 'dill', 'ανηθο(?:σ|)', '3-4', '', '', 0],
  ['Basil', 'Βασιλικός', 'basil', 'βασιλικο(?:σ|)', '3-4', '', '', 0],
  ['Watermelons', 'Καρπούζια', 'watermelons?', 'καρπουζ(?:ι|ια|ιων|ιου)', '5-6', '6-9', 'f', 1],
  ['Melons', 'Πεπόνια', 'melons?|cantaloupes?', 'πεπον(?:ι|ια|ιων|ιου)', '5-6', '6-9', 'f', 1],
  ['Oranges', 'Πορτοκάλια', 'oranges?', 'πορτοκαλ(?:ι|ια|ιων|ιου)', '', '11-5', 'f', 0],
  ['Mandarins', 'Μανταρίνια', 'mandarins?|tangerines?|clementines?', 'μανταριν(?:ι|ια|ιων|ιου)', '', '11-4', 'f', 0],
  ['Lemons', 'Λεμόνια', 'lemons?', 'λεμον(?:ι|ια|ιων|ιου)', '', '11-5', 'f', 0],
  ['Grapefruit', 'Γκρέιπφρουτ', 'grapefruits?', 'γκρειπ ?φρουτ', '', '11-5', 'f', 0],
  ['Apples', 'Μήλα', 'apples?', 'μηλ(?:ο|α|ων|ου)', '', '8-4', 'f', 0],
  ['Pears', 'Αχλάδια', 'pears?', 'αχλαδ(?:ι|ια|ιων|ιου)', '', '7-1', 'f', 0],
  ['Kiwis', 'Ακτινίδια', 'kiwis?|kiwi ?fruits?', 'ακτινιδ(?:ιο|ια|ιων)|κιουι', '', '10-2', 'f', 0],
  ['Strawberries', 'Φράουλες', 'strawberr(?:y|ies)', 'φραουλ(?:α|εσ|ασ)|φραουλων', '', '4-6', 'f', 0],
  ['Cherries', 'Κεράσια', '(?:sweet )?cherr(?:y|ies)', 'κερασ(?:ι|ια|ιων|ιου)', '', '5-6', 'f', 0],
  ['Sour cherries', 'Βύσσινα', '(?:sour|tart) cherr(?:y|ies)', 'βυσσιν(?:ο|α|ων|ου)', '', '6', 'f', 0],
  ['Apricots', 'Βερίκοκα', 'apricots?', 'βερικοκ(?:ο|α|ων|ου)', '', '5-7', 'f', 0],
  ['Loquats', 'Μούσμουλα', 'loquats?', 'μουσμουλ(?:ο|α|ων|ου)', '', '5-6', 'f', 0],
  ['Peaches', 'Ροδάκινα', 'peach(?:es)?', 'ροδακιν(?:ο|α|ων|ου)', '', '6-8', 'f', 0],
  ['Nectarines', 'Νεκταρίνια', 'nectarines?', 'νεκταριν(?:ι|ια|ιων|ιου)', '', '6-8', 'f', 0],
  ['Plums', 'Δαμάσκηνα', 'plums?', 'δαμασκην(?:ο|α|ων|ου)', '', '6-9', 'f', 0],
  ['Figs', 'Σύκα', '(?:fresh )?figs?', '(?:φρεσκα )?συκ(?:ο|α|ων|ου)', '', '7-10', 'f', 0],
  ['Grapes', 'Σταφύλια', 'grapes?', 'σταφυλ(?:ι|ια|ιων|ιου)', '', '8-11', 'f', 0],
  ['Pomegranates', 'Ρόδια', 'pomegranates?', 'ροδ(?:ι|ια|ιων|ιου)', '', '9-11', 'f', 0],
  ['Quinces', 'Κυδώνια', 'quinces?', 'κυδων(?:ι|ια|ιων|ιου)', '', '10', 'f', 0],
  ['Persimmons', 'Λωτοί', 'persimmons?|kakis?', 'λωτ(?:οσ|οι|ουσ|ων)', '', '10-11', 'f', 0],
];
const EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], EL = ['Ιανουάριο', 'Φεβρουάριο', 'Μάρτιο', 'Απρίλιο', 'Μάιο', 'Ιούνιο', 'Ιούλιο', 'Αύγουστο', 'Σεπτέμβριο', 'Οκτώβριο', 'Νοέμβριο', 'Δεκέμβριο'];
const NAMED = ['jan(?:uary)?|ιανουαριο|γεναρη', 'feb(?:ruary)?|φεβρουαριο|φλεβαρη', 'mar(?:ch)?|μαρτιο|μαρτη', 'apr(?:il)?|απριλιο|απριλη', 'may|μαιο|μαη', 'june?|ιουνιο|ιουνη', 'july?|ιουλιο|ιουλη', 'aug(?:ust)?|αυγουστο', 'sept?(?:ember)?|σεπτεμβριο|σεπτεμβρη|σεπτεμβη', 'oct(?:ober)?|οκτωβριο|οκτωβρη|οκτωμβριο', 'nov(?:ember)?|νοεμβριο|νοεμβρη|νοεμβη', 'dec(?:ember)?|δεκεμβριο|δεκεμβρη'];
const MONTH = `(?:${NAMED.map(n => n.split('|').map(x => /[α-ω]/.test(x) ? `${x}(?:σ|υ)?` : x).join('|')).join('|')})`, monthOf = s => NAMED.findIndex(n => new RegExp(`(?<![a-zα-ω])(?:${n.split('|').map(x => /[α-ω]/.test(x) ? `${x}(?:σ|υ)?` : x).join('|')})(?![a-zα-ω])`, 'u').test(s)) + 1;
/** The spans of "8-3 6" as pairs of months. */
export const spans = s => s.split(' ').filter(Boolean).map(p => { const [a, b = a] = p.split('-').map(Number); return [a, b]; });
/** Whether month 1 to 12 is in the spans, which may run over the end of the year. */
export const inside = (s, m) => spans(s).some(([a, b]) => a <= b ? m >= a && m <= b : m >= a || m <= b);
const said = (s, el) => spans(s).map(([a, b]) => { const n = el ? EL : EN; return a === b ? n[a - 1] : `${n[a - 1]} ${el ? 'έως' : 'to'} ${n[b - 1]}`; }).join(el ? ' και ' : ' and ');
const one = re => new RegExp(`^(?:${re})$`, 'u'), OUT = '(?: (?:outside|outdoors|in (?:the |my )?(?:garden|ground)|in pots|in containers|from seed|in greece|seeds?|seedlings?|plants?|bulbs?))*', EXO = '(?: (?:στον κηπο|στο χωραφι|στο μποστανι|στη γλαστρα|σε γλαστρα|σε γλαστρεσ|στο μπαλκονι|στην ελλαδα|εξω|απο σπορο))*', THE = '(?:the |my )?', TO = '(?:το |τον |τη |την |τα |τισ |τουσ |οι |ο |η )?';
const PLANT = '(?:φυτευω|φυτευουμε|φυτευετε|φυτευουν|φυτευονται|φυτευεται|φυτεψω|φυτεψουμε|φυτευτουν|σπερνω|σπερνουμε|σπερνονται|σπερνεται|σπειρω|σπειρουμε|μεταφυτευω|μεταφυτευουμε|βαζω|βαζουμε)', NOW = '(?:now|this month|right now|today|τωρα|αυτο(?:ν)? το(?:ν)? μηνα|αυτη την εποχη|αυτη την περιοδο|σημερα|εποχη αυτη)';
const ROWS = GARDEN.map(r => ({ r,
  planted: [one(`(?:when (?:to|should (?:i|you|we)|do (?:i|you|we)|can (?:i|you|we)|is (?:the )?(?:best |right )?time to)|(?:best|right) (?:time|month) to|what month (?:to|should i|do you)) (?:plant|sow|transplant|put out|start) (?:out )?${THE}(?:${r[2]})${OUT}|when (?:are|is) (?:${r[2]}) (?:planted|sown)${OUT}|(?:${r[2]}) (?:planting|sowing) (?:time|season|calendar|dates?|months?)${OUT}`),
    one(`(?:ποτε|ποια εποχη|ποιον μηνα|ποιο μηνα|ποιουσ μηνεσ|τι μηνα|τι εποχη)(?: να| πρεπει να| μπορω να)? ${PLANT} ${TO}(?:${r[3]})${EXO}|(?:ποτε |εποχη |μηνασ |περιοδοσ )(?:γινεται η )?(?:φυτευση|φυτευσησ|σπορα|σπορασ|μεταφυτευση|μεταφυτευσησ) (?:τησ |του |των |για )?(?:${r[3]})${EXO}|(?:φυτευση|σπορα) (?:τησ |του |των )?(?:${r[3]})(?: ποτε| εποχη)?${EXO}`)],
  ripe: [one(`when (?:are|is|do|does) ${THE}(?:${r[2]}) (?:in season|ripe|ripen|come into season|get ripe|available)(?: in greece)?|(?:${r[2]}) season(?: in)?(?: greece)?|(?:are|is) (?:${r[2]}) in season(?: ${NOW}| in greece)*|(?:what|which) months? (?:are|is) (?:${r[2]}) in season|when is (?:${r[2]}) season(?: in greece)?`),
    one(`ποτε (?:βγαινουν|βγαινει|εχει|εχουμε|ωριμαζουν|ωριμαζει|κυκλοφορουν|αρχιζουν|ειναι) ${TO}(?:${r[3]})(?: στην ελλαδα| στην εποχη τουσ| στην εποχη του| ωριμα)?|(?:ποτε ειναι |ποια ειναι )?(?:η )?εποχη (?:για |των |του |τησ |τα )*(?:${r[3]})|(?:ειναι|εχει) (?:εποχη (?:για )?)${TO}(?:${r[3]})(?: ${NOW})?|ποιον μηνα (?:βγαινουν|εχει|ωριμαζουν) ${TO}(?:${r[3]})|ποτε ειναι ${TO}(?:${r[3]}) στην εποχη (?:τουσ|του|τησ)`)] }));
const POU = '(?: στον κηπο| στο μποστανι| στο μπαλκονι| σε γλαστρα| στη γλαστρα| στην ελλαδα)?', TIME = `(?:${MONTH}|${NOW}|(?:the )?(?:winter|spring|summer|autumn|fall)|χειμωνα|ανοιξη(?:σ)?|καλοκαιρι(?:ου)?|φθινοπωρο(?:υ)?)`;
/** The months a season has, for "φρούτα του καλοκαιριού". */
const QUARTER = [[/winter|χειμων|χειμεριν/, [12, 1, 2], 'winter', 'τον χειμώνα'], [/spring|ανοιξ/, [3, 4, 5], 'spring', 'την άνοιξη'], [/summer|καλοκαιρ/, [6, 7, 8], 'summer', 'το καλοκαίρι'], [/autumn|\bfall\b|φθινοπωρ/, [9, 10, 11], 'autumn', 'το φθινόπωρο']];
const SOW = one(`(?:what|which) (?:vegetables?|veg|seeds|crops|herbs)?(?: ?(?:can (?:i|you|we)|to|should i|do (?:i|you|we)|are))?(?: be)? ?(?:plant(?:ed)?|sow|sown|grow|start) (?:in the garden |outside |in greece )?(?:in |during |for )?${TIME}(?: in greece)?|(?:vegetables?|veg|seeds) to (?:plant|sow) (?:in )?${TIME}(?: in greece)?|planting calendar(?: (?:for )?greece)?|(?:${MONTH}) planting(?: calendar)?|(?:τι|ποια)(?: λαχανικα| φυτα| σπορουσ)?(?: να| μπορω να| μπορουμε να| πρεπει να)? ${PLANT}(?: στον κηπο| στο μποστανι| στο μπαλκονι| σε γλαστρα| στη γλαστρα)?(?: (?:το |τον |τη |την |μεσα στον )?${TIME})?${POU}|(?:ποια )?λαχανικα που ${PLANT} (?:το |τον )?${TIME}|ημερολογιο (?:φυτευσησ|σπορασ|κηπου)(?: ${MONTH})?`);
const EAT = one(`(?:winter|spring|summer|autumn|fall) (?:(?:fruits?|vegetables?|veggies|produce)(?: and | & )?)+(?: in greece)?|(?:χειμωνιατικα|χειμερινα|καλοκαιρινα|ανοιξιατικα|φθινοπωρινα) (?:(?:φρουτα|λαχανικα)(?: και | & )?)+|(?:what|which) (?:(?:fruits?|vegetables?|veggies|veg|produce)(?: and | & )?)+ (?:is|are) (?:in season|seasonal)(?: (?:in )?(?:${TIME}|greece))*|(?:(?:fruits?|vegetables?|veggies|produce)(?: and | & )?)+ in season(?: (?:in )?(?:${TIME}|greece))*|(?:what is |what s |whats )in season(?: (?:in )?(?:${TIME}|greece))*|(?:seasonal|${MONTH} seasonal) (?:(?:fruits?|vegetables?|produce)(?: and | & )?)+(?: (?:in |for )?(?:${TIME}|greece))*|(?:ποια |τι )?(?:(?:φρουτα|λαχανικα)(?: και | & )?)+(?: (?:ειναι |εχουμε |εχει |υπαρχουν |βγαζει |τρωμε ))?(?: ?(?:στην )?εποχη(?:σ)?(?: τουσ)?)?(?: ?(?:το |τον |του |τη |την |τησ |για |για τον )?${TIME})?|τι (?:ειναι|εχουμε) (?:στην )?εποχη(?:σ)?(?: τουσ)?(?: (?:το |τον )?${TIME})?`);
const TWO = ['The months that at least two of the Greek calendars named below agree on. Cold and mountain places are later, warm ones earlier.', 'Οι μήνες που δίνουν τουλάχιστον δύο από τα ελληνικά ημερολόγια που γράφει από κάτω. Στα κρύα και στα ορεινά λίγο αργότερα, στα ζεστά μέρη νωρίτερα.'];
const RIPE = ['The months that at least two of the calendars named below agree on. The weather and the place move them.', 'Οι μήνες που δίνουν τουλάχιστον δύο από τα ημερολόγια που γράφει από κάτω. Αλλάζουν λίγο με τον καιρό και τον τόπο.'];
const FROST = [null, ['Elsewhere: only after the last frost of the place, in warm soil.', 'Παντού ισχύει: μόνο αφού περάσει ο τελευταίος παγετός, σε ζεστό χώμα.'], ['Elsewhere: from some weeks before the last frost of the place, and many again for autumn.', 'Αντέχει στο κρύο: αλλού μπαίνει και μερικές εβδομάδες πριν από τον τελευταίο παγετό.']];
const TOMATO = [
  ['The soil should be above 15 °C and the nights above 10 °C. Seeds start inside in February and March.', 'Το χώμα θέλει πάνω από 15 °C και οι νύχτες πάνω από 10 °C. Οι σπόροι μπαίνουν σε σπορείο τον Φεβρουάριο και τον Μάρτιο.'],
  ['Bury the stem so deep that two or three sets of leaves show. At least six hours of sun, 45 to 90 cm from plant to plant.', 'Θάψε το κοτσάνι ώσπου να φαίνονται δύο ή τρία ζευγάρια φύλλα. Τουλάχιστον έξι ώρες ήλιο και 45 έως 90 εκατοστά από φυτό σε φυτό.'],
  ['The first ones are ripe after 65 to 90 days.', 'Οι πρώτες ωριμάζουν σε 65 έως 90 ημέρες.']];
const PLANTING = { source: ['Μυστικά Κήπου', 'https://www.mistikakipou.gr/epoxi-sporas-fitefsis-sigomidis-laxanika/'], also: [['Καλλιεργώ', 'https://www.kalliergo.gr/imerologio-kalliergiti/pote-sperno-laxanika-votana/'], ['Viologika', 'https://viologika.gr/blog/kalliergeies/pote-fytevoyme-laxanika/'], ['Penn State Extension', 'https://extension.psu.edu/cool-season-vs-warm-season-vegetables']] }, UMD = ['University of Maryland Extension', 'https://extension.umd.edu/node/1364'];
const SEASON = { source: ['European Commission', 'https://agriculture.ec.europa.eu/farming/crop-productions-and-plant-based-products/fruit-and-vegetables/fruit-and-vegetables-calendar_en'], also: [['Shape.gr', 'https://www.shape.gr/diatrofi-adynatisma/sosti-diatrofi/froyta-kai-laxanika-poy-tha-breis-freska-sthn-ellada-ana-mhna/'], ['physics.ntua.gr', 'https://www.physics.ntua.gr/%7Emourmouras/trofes/epoxika.pdf'], ['katerinantale.gr', 'https://katerinantale.gr/frouta-epochis-stin-ellada-mina/'], ['thrakiotisses.gr', 'https://thrakiotisses.gr/frouta-kai-laxanika-epoxis/']] };
const FARM = page => ['Wikifarmer', `https://wikifarmer.com/library/el/article/${page}`];
const OLIVES = [
  { en: one('when (?:to|should i|do you|is the best time to) prune (?:an? |the )?olive(?:s| trees?)(?: in greece)?|olive (?:tree )?pruning(?: time| season)?'), el: one(`(?:ποτε|ποιον μηνα|ποια εποχη)(?: να| πρεπει να)? (?:κλαδευω|κλαδευουμε|κλαδευονται|κλαδευεται|κλαδεψω) ${TO}(?:ελι(?:α|εσ|ασ)|ελαιοδεντρ(?:ο|α))|(?:ποτε γινεται το )?κλαδεμα (?:τησ |των )?ελι(?:ασ|ων|εσ|α)(?: ποτε| εποχη)?`), ask: ['When to prune olive trees', 'Πότε κλαδεύουμε τις ελιές'], answer: ['From the end of winter until the flower buds open', 'Από το τέλος του χειμώνα ώσπου να ανοίξουν τα μπουμπούκια'], lines: [['Attica: mid January to mid February. Crete: January to March. Arcadia and Pyrgos: March. Eastern Larissa: March to April.', 'Αττική: μέσα Ιανουαρίου έως μέσα Φεβρουαρίου. Κρήτη: Ιανουάριο έως Μάρτιο. Αρκαδία και Πύργος: Μάρτιο. Ανατολική Λάρισα: Μάρτιο έως Απρίλιο.'], ['Not together with the harvest, not when frost may still come, and only on dry days.', 'Όχι μαζί με το μάζεμα, όχι όσο έχει ακόμη παγετό, και μόνο σε μέρες χωρίς βροχή.']], source: FARM('kladema-elias') },
  { en: one('when (?:are|is|to|do you) (?:the )?(?:olives? )?(?:harvest(?:ed)?|pick(?:ed)?)(?: (?:the )?olives)?(?: in greece)?|olive harvest(?: in)?(?: greece)?(?: season| time)?'), el: one(`(?:ποτε|ποιον μηνα|ποια εποχη)(?: να| πρεπει να)? (?:μαζευω|μαζευουμε|μαζευονται|μαζεψω|μαζευουν) ${TO}ελι(?:α|εσ)|(?:ποτε (?:ειναι|γινεται) (?:το |η )?)?(?:μαζεμα|συγκομιδη) (?:τησ |των |του )?(?:ελι(?:ασ|ων|εσ)|ελαιοκαρπου)`), ask: ['When olives are picked', 'Πότε μαζεύουμε τις ελιές'], answer: ['In Greece usually October to December', 'Συνήθως Οκτώβριο έως Δεκέμβριο'], lines: [['It depends on the variety, the place, the weather, and on whether they are for the table or for oil.', 'Εξαρτάται από την ποικιλία, τον τόπο, τον καιρό, και από το αν είναι για το τραπέζι ή για λάδι.']], source: FARM('kladema-elias'), also: [FARM('optimum-olive-harvest')] },
];
/** The answer in the shape of basics.js, or null. */
export function garden(query, today) {
  const s = fold(String(query).normalize('NFC')).replace(/[?;.!,:'’\u037e]+/gu, ' ').replace(/\s+/g, ' ').trim(); if (s.length < 6 || s.length > 80) return null; const el = /[α-ω]/.test(s), i = el ? 1 : 0, t = p => p[i], here = v => el ? v : `In Greece: ${v}`, base = { el, label: el ? 'ΚΗΠΟΣ' : 'GARDEN' };
  const o = OLIVES.find(x => x[el ? 'el' : 'en'].test(s)); if (o) return { ...base, ask: t(o.ask), answer: t(o.answer), small: true, lines: o.lines.map(t), source: o.source, ...(o.also && { also: o.also }) };
  for (const { r, planted, ripe } of ROWS) {
    if (r[4] && planted[i].test(s)) { const first = r === GARDEN[0]; return { ...base, ask: el ? `Πότε φυτεύουμε: ${r[1].toLowerCase()}` : `When to plant ${r[0].toLowerCase()}`, answer: here(said(r[4], el)), lines: [...(first ? TOMATO.map(t) : []), FROST[r[7]] && t(FROST[r[7]]), r[5] && (el ? `Η εποχή του στην Ελλάδα: ${said(r[5], el)}.` : `Ripe in Greece: ${said(r[5], el)}.`), t(TWO)].filter(Boolean), ...PLANTING, also: first ? [...PLANTING.also, UMD] : PLANTING.also }; }
    if (r[5] && ripe[i].test(s)) { const m = Number(String(today).slice(5, 7)), on = m && inside(r[5], m); return { ...base, label: el ? 'ΕΠΟΧΗ' : 'IN SEASON', ask: el ? `Εποχή: ${r[1].toLowerCase()}` : `${r[0]} in season`, answer: here(said(r[5], el)), lines: [m && (el ? (on ? 'Τώρα είναι η εποχή.' : 'Τώρα δεν είναι η εποχή.') : (on ? 'In season now.' : 'Not in season now.')), t(RIPE)].filter(Boolean), ...SEASON }; }
  }
  const sow = SOW.test(s), eat = !sow && EAT.test(s) && (/season|εποχη/.test(s) || monthOf(s) > 0 || QUARTER.some(k => k[0].test(s)) || new RegExp(NOW, 'u').test(s)); if (!sow && !eat) return null;
  const q = !monthOf(s) && QUARTER.find(k => k[0].test(s)), m = monthOf(s) || Number(String(today).slice(5, 7)); if (!m && !q) return null; const at = k => q ? q[1].filter(x => inside(k, x)).length > 1 : inside(k, m);
  const list = (k, f) => GARDEN.filter(r => r[k] && at(r[k]) && (f === undefined || (r[6] === 'f') === f)).map(r => r[i].toLowerCase()).join(', '), when = q ? (el ? q[3] : `in ${q[2]}`) : el ? `τον ${EL[m - 1]}` : `in ${EN[m - 1]}`;
  if (sow) { const l = list(4); return { ...base, ask: el ? `Τι φυτεύουμε ${when}` : `What to plant ${when}, in Greece`, answer: l ? l[0].toUpperCase() + l.slice(1) : el ? 'Σχεδόν τίποτα από τα συνηθισμένα' : 'Almost none of the usual vegetables', small: true, lines: [!l && (el ? 'Κάποια ημερολόγια δίνουν για ήπια μέρη μαρούλι, σκόρδο και αγκινάρα.' : 'Some calendars give lettuce, garlic and artichokes for mild places.'), t(TWO)].filter(Boolean), ...PLANTING }; }
  const both = /(?:fruit|φρουτα).*(?:veg|λαχανικα)|(?:veg|λαχανικα).*(?:fruit|φρουτα)|produce/.test(s) || !/fruit|φρουτα|veg|λαχανικα/.test(s), F = list(5, true), V = list(5, false), fruit = /fruit|φρουτα/.test(s), up = x => x[0].toUpperCase() + x.slice(1);
  return { ...base, label: el ? 'ΕΠΟΧΗ' : 'IN SEASON', ask: el ? `${both ? 'Φρούτα και λαχανικά' : fruit ? 'Φρούτα' : 'Λαχανικά'} εποχής ${when}` : `${both ? 'Fruit and vegetables' : fruit ? 'Fruit' : 'Vegetables'} in season ${when}, in Greece`, answer: up(both || fruit ? F : V), small: true, lines: [both && (el ? `Λαχανικά: ${V}.` : `Vegetables: ${V}.`), t(RIPE)].filter(Boolean), ...SEASON };
}
