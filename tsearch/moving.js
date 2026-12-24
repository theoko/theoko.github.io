// "10000 steps in km", "how long to walk 5 km", "4 hour marathon pace", "5:30 min/km in km/h", "max heart rate age 30", "calories burned running 5 km", "πόσες θερμίδες καίω με 1 ώρα κολύμπι": sums for whoever walks, runs, rides or swims. No DOM and no network here.
import { fold, plain } from './figures.js';

const HEART = ['American Heart Association', 'https://www.heart.org/en/healthy-living/fitness/fitness-basics/target-heart-rates'];
const MET = page => ['2024 Adult Compendium of Physical Activities', `https://pacompendium.com/${page}/`];
/** The step of an adult who walks, in metres, and the part of the height that it usually is. */
const STEP = 0.76, OF_HEIGHT = 0.414;
export const MARATHON = 42.195, MILE = 1.609344;

/** What an activity takes, in METs: 1 is what the body burns at rest, about 1 kcal for each kilo in an hour. [words, English, Greek, MET, page of the Compendium, km/h] */
export const DOING = [
  ['brisk(?:ly)? walk(?:ing)?|walk(?:ing)? (?:fast|briskly)|γρηγορο (?:περπατημα|βαδισμα)|εντονο (?:περπατημα|βαδισμα)', 'Brisk walking', 'Γρήγορο περπάτημα', 4.8, 'walking', 6],
  ['walk(?:ing|ed)?|περπατ[α-ω]+|βαδισμα|βαδιζ[α-ω]+', 'Walking', 'Περπάτημα', 3.8, 'walking', 5],
  ['running|run|ran|jogging|jog|τρεξιμο|τρεχ[α-ω]+|τρεξ[α-ω]+|τζοκινγκ', 'Running', 'Τρέξιμο', 9.3, 'running', 10],
  ['(?:stationary|exercise|indoor) (?:bike|bicycle|cycling)|spinning|στατικο ποδηλατο', 'Stationary bike', 'Στατικό ποδήλατο', 6.8, 'bicycling'],
  ['cycling|cycle|biking|bike|bicycling|ποδηλατο|ποδηλασια|ποδηλατωντασ', 'Cycling', 'Ποδήλατο', 6.8, 'bicycling', 18],
  ['breast ?stroke(?: swimming)?|προσθιο', 'Swimming, breaststroke', 'Κολύμπι, πρόσθιο', 5.3, 'water-activities'],
  ['swimming|swim|swam|κολυμπι|κολυμπαω|κολυμβηση|κολυμπωντασ|κολυμπ[α-ω]+', 'Swimming laps, at an easy pace', 'Κολύμπι, σε ήρεμο ρυθμό', 5.8, 'water-activities'],
  ['football|soccer|ποδοσφαιρο|μπαλα', 'Football with friends', 'Ποδόσφαιρο με φίλους', 7, 'sports'],
  ['basketball|basket|μπασκετ', 'Basketball', 'Μπάσκετ', 7.5, 'sports'],
  ['table tennis|ping ?pong|πινγκ ?πονγκ', 'Table tennis', 'Πινγκ πονγκ', 4, 'sports'],
  ['tennis|τενισ|τεννισ', 'Tennis, one against one', 'Τένις, ένας με έναν', 8, 'sports'],
  ['volleyball|volley|βολει|βολλευ', 'Volleyball', 'Βόλεϊ', 4, 'sports'],
  ['badminton|μπαντμιντον', 'Badminton', 'Μπάντμιντον', 5.5, 'sports'],
  ['(?:jump(?:ing)?|skipping) rope|rope (?:jumping|skipping)|skipping|σχοινακι', 'Skipping rope', 'Σχοινάκι', 11.8, 'sports'],
  ['yoga|γιογκα', 'Yoga', 'Γιόγκα', 2.3, 'conditioning-exercise'],
  ['pilates|πιλατεσ', 'Pilates', 'Πιλάτες', 2.8, 'conditioning-exercise'],
  ['weight ?lifting|weight training|weights|lifting weights|strength training|resistance training|βαρη|βαρακια|προπονηση με βαρη|ενδυναμωση', 'Weight training', 'Βάρη', 3.5, 'conditioning-exercise'],
  ['hiit|high intensity interval training', 'HIIT', 'HIIT', 7, 'conditioning-exercise'],
  ['rowing(?: machine)?|κωπηλατικη', 'Rowing machine', 'Κωπηλατική', 5, 'conditioning-exercise'],
  ['elliptical(?: machine| trainer)?|ελλειπτικο', 'Elliptical trainer', 'Ελλειπτικό', 5, 'conditioning-exercise'],
  ['climbing (?:the )?stairs|stair climbing|stairs|σκαλεσ|σκαλια', 'Climbing stairs', 'Ανέβασμα σκάλας', 6.8, 'walking'],
  ['hiking|hike|trekking|πεζοπορια', 'Hiking', 'Πεζοπορία', 5.3, 'walking'],
];
/** METs at a speed, each up to the next: [from km/h, MET]. */
const AT = { walking: [[0, 2.8], [4.2, 3.8], [5.6, 4.8], [6.4, 5.5], [7.2, 7]], running: [[0, 6.5], [7.7, 8.5], [9.2, 9.3], [10.4, 10.5], [11.1, 11], [11.8, 11.8], [12.5, 12], [13.8, 13], [15.4, 14.8]], cycling: [[0, 4], [16, 6.8], [19.3, 8], [22.5, 10], [25.7, 12]] };
export const metAt = (what, kmh) => AT[what].findLast(([v]) => kmh >= v)[1];

const NUM = '\\d+(?:[.,]\\d+)?', word = l => `(?<![\\p{L}\\d])(?:${l})(?![\\p{L}\\d])`, set = s => new Set(s.split(' ')), val = x => +x.replace(',', '.');
const KM = 'kilomet(?:er|re)s?|kms?|k|χιλιομετρ(?:α|ο|ων|ου)|χλμ|χμ', MI = 'miles?|mi|μιλι(?:α|ο|ων)';
const FILL = set('a an the i my me you your of in on at for to with and is are was do does did it its if what whats how many much long far far take takes taking need needs should would can could will when about per from by as into equal equals equivalent average usually calculate calculator convert conversion number time distance speed pace race finish under sub run running walk walking jog jogging cycle cycling bike biking ride riding ran walked go cover foot please one each every τι ποσο ποση ποσα ποσεσ ποσοι ποιοσ ποια ποιο ειναι ειμαι κανω κανει κανουν θελω θελει χρειαζομαι χρειαζεται χρειαζονται πρεπει για να σε στα στο στη στην στον με μεσα απο ανα ωρα ωρεσ χρονο χρονοσ χρονοι διαρκεια διαρκει αποσταση ρυθμοσ ρυθμο ταχυτητα τρεχω τρεξω τρεχοντασ τρεξιμο περπατημα περπαταω περπατησω περπατωντασ ποδια ποδηλατο κατω αντιστοιχουν αντιστοιχει μεσοσ οροσ περιπου του τησ των το τα η ο οι ενα μια ενασ εναν καθε τον την και');
const only = (s, extra = '') => { const more = set(extra); return s.replace(/['’:,.\/-]+/g, ' ').split(/\s+/).every(w => !w || FILL.has(w) || more.has(w)); };
/** Takes the first match of `re` out of box.s -> the match. */
const take = (box, re) => { const m = re.exec(box.s); if (m) box.s = `${box.s.slice(0, m.index)} ${box.s.slice(m.index + m[0].length)}`.replace(/\s+/g, ' ').trim(); return m; };
const r = (l, f = 'u') => new RegExp(l, f);

/** A distance in km out of the text: { km, name }. A named race counts, "half marathon" before "marathon". */
function distance(box) {
  let m; if (take(box, r(word('half[- ]marathon|half|ημιμαραθωνι(?:οσ|ο|ου)')))) return { km: MARATHON / 2, name: 'half' }; if (take(box, r(word('marathon|μαραθωνι(?:οσ|ο|ου)')))) return { km: MARATHON, name: 'full' };
  if ((m = take(box, r(`(?<![\\d:.,])(${NUM}) ?(?:${KM})(?![\\p{L}\\d/])`)))) return { km: val(m[1]) }; if ((m = take(box, r(`(?<![\\d:.,])(${NUM}) ?(?:${MI})(?![\\p{L}\\d/])`)))) return { km: val(m[1]) * MILE, mi: val(m[1]) };
  if ((m = take(box, /(?<![\d:.,])(\d{3,5}) ?(?:m|met(?:er|re)s?|μετρα|μ)(?![\p{L}\d/])/u))) return { km: +m[1] / 1000 }; if ((m = take(box, r(word(`(?:a|one|1|ενα|το|ανα) (?:kilomet(?:er|re)|km|χιλιομετρο|χλμ)`))))) return { km: 1 }; if (take(box, r(word('(?:a|one|1|ενα) (?:mile|μιλι)')))) return { km: MILE, mi: 1 }; return null;
}
/** Every time that the words can mean, in seconds: "4 hours 10 minutes" is one, "3:30" is hours and minutes or minutes and seconds, and a bare number is hours or minutes. */
function times(box, bare) {
  let m; if ((m = take(box, /(?<![\d.,:])(\d{1,2}):(\d\d):(\d\d)(?![\d:])/))) return [+m[1] * 3600 + +m[2] * 60 + +m[3]];
  if ((m = take(box, /(?<![\d.,:])(\d{1,2}(?:[.,]\d+)?)[ -]?(?:hours?|hrs?|h|ωρ(?:α|εσ|ων))(?:(?: and| και)? ?(\d{1,2}|half|μιση) ?(?:minutes?|mins?|m|λεπτα|λεπτων|λ)?)?(?![\p{L}\d])/u))) return [val(m[1]) * 3600 + (/half|μιση/.test(m[2] || '') ? 1800 : (+m[2] || 0) * 60)];
  if ((m = take(box, /(?<![\d.,:])(\d{1,3}(?:[.,]\d+)?)[ -]?(?:minutes?|mins?|λεπτ(?:α|ο|ων))(?:(?: and| και)? ?(\d{1,2}) ?(?:seconds?|secs?|s|δευτερ(?:α|ολεπτα)))?(?![\p{L}\d/])/u))) return [val(m[1]) * 60 + (+m[2] || 0)];
  if ((m = take(box, /(?<![\d.,:])(\d{1,3}):(\d\d)(?![\d:])/))) return [+m[1] * 3600 + +m[2] * 60, +m[1] * 60 + +m[2]]; if (bare && (m = take(box, /(?<![\d.,:])(\d{1,3}(?:[.,]\d)?)(?![\d:.,\p{L}])/u))) return [val(m[1]) * 3600, val(m[1]) * 60]; return [];
}
/** 3661 -> "1:01:01", 341 -> "5:41" */
export const clock = sec => { const s = Math.round(sec), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), two = n => String(n).padStart(2, '0'); return h ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`; };
/** Hours and minutes in words, to the nearest minute, or to five when it is long. */
function span(sec, el) { const all = Math.round(sec / 60), min = all > 180 ? Math.round(all / 5) * 5 : Math.max(1, all), h = Math.floor(min / 60), m = min % 60, a = h && (el ? `${h} ${h === 1 ? 'ώρα' : 'ώρες'}` : `${h} hour${h === 1 ? '' : 's'}`), b = m && (el ? `${m} ${m === 1 ? 'λεπτό' : 'λεπτά'}` : `${m} minute${m === 1 ? '' : 's'}`); return [a, b].filter(Boolean).join(el ? ' και ' : ' '); }
const tidy = text => plain(fold(String(text)).replace(/['’]s(?![a-z])/g, 's').replace(/[?;!()"“”«»]+|[.,](?!\d)|:(?!\d)/g, ' ')).replace(/\s+/g, ' ').trim();
const say = (v, el, d = 1) => v.toLocaleString(el ? 'el-GR' : 'en-US', { maximumFractionDigits: d }), far = (d, el) => (d.name === 'half' ? (el ? 'ημιμαραθώνιος' : 'half marathon') : d.name === 'full' ? (el ? 'μαραθώνιος' : 'marathon') : d.mi ? (el ? `${say(d.mi, el, 2)} μίλια` : `${say(d.mi, el, 2)} ${d.mi === 1 ? 'mile' : 'miles'}`) : `${say(d.km, el, 2)} ${el ? 'χλμ' : 'km'}`), cap = s => s[0].toUpperCase() + s.slice(1);
/** The height out of the text in metres, "1.80 m", "180 cm", "1,75". */
const height = box => { let m = take(box, /(?<![\d.,])([12][.,]\d\d?) ?(?:m|μ|μετρα|met(?:er|re)s?)?(?![\p{L}\d])/u); if (m) return val(m[1]); m = take(box, /(?<![\d.,])(1[2-9]\d|2[01]\d) ?(?:cm|εκ|ποντοι|ποντουσ|εκατοστα)(?![\p{L}])/u); return m ? +m[1] / 100 : 0; };

function steps(s, el, t) {
  if (!/(?<!\p{L})(?:steps?|βηματα|βημα|βηματων)(?!\p{L})/u.test(s)) return null; const box = { s }, tall = /\d ?(?:cm|εκ|ποντο)|[12][.,]\d\d|tall|height|υψοσ/.test(s) ? height(box) : 0; if (tall && (tall < 1.2 || tall > 2.2)) return null; const step = tall ? Math.round(tall * OF_HEIGHT * 100) / 100 : STEP, EXTRA = 'steps step tall height βηματα βημα βηματων υψοσ km kms kilometers kilometres kilometer kilometre miles mile χιλιομετρα χιλιομετρο χιλιομετρων χλμ μιλια daily day walks ημερα μερα';
  const line = tall ? t(`With a step of ${Math.round(step * 100)} cm, which goes with a height of ${say(tall, el, 2)} m.`, `Με βήμα ${Math.round(step * 100)} εκατοστών, όσο ταιριάζει σε ύψος ${say(tall, el, 2)} μ.`) : t(`With a step of ${Math.round(STEP * 100)} cm, usual for an adult. Add your height for your own, for example “10000 steps in km 1.80 m”.`, `Με βήμα ${Math.round(STEP * 100)} εκατοστών, συνηθισμένο για ενήλικα. Γράψε και το ύψος σου για το δικό σου, για παράδειγμα «10000 βήματα σε χλμ 1,80».`);
  const m = take(box, /(?<![\d.,])(\d{1,3}(?:[.,]\d{3})+|\d+)(k)? (?:steps?|βηματα)(?!\p{L})/u);
  if (m) { const n = +m[1].replace(/[.,]/g, '') * (m[2] ? 1000 : 1); if (!only(box.s, EXTRA) || !(n >= (box.s ? 50 : 1000) && n <= 200000)) return null; if (n < 1000 && !/(?<!\p{L})(?:km|kilomet|mile|how|distance|χλμ|χιλιομ|ποσ|μιλι)/u.test(box.s)) return null; const km = n * step / 1000, miles = /mile|μιλι/.test(s); return { kind: 'handy', label: t('ON FOOT', 'ΜΕ ΤΑ ΠΟΔΙΑ'), ask: t(`${say(n, el)} steps`, `${say(n, el)} βήματα`), answer: miles ? t(`about ${say(km / MILE, el)} miles`, `περίπου ${say(km / MILE, el)} μίλια`) : t(`about ${say(km, el)} km`, `περίπου ${say(km, el)} χλμ`), lines: [miles ? t(`That is ${say(km, el)} km.`, `Δηλαδή ${say(km, el)} χλμ.`) : t(`That is ${say(km / MILE, el)} miles.`, `Δηλαδή ${say(km / MILE, el)} μίλια.`), t(`At 5 km an hour it takes about ${span(km / 5 * 3600)}.`, `Με 5 χλμ την ώρα θέλει περίπου ${span(km / 5 * 3600, true)}.`), line], note: t('Steps of someone who runs are longer.', 'Τα βήματα όποιου τρέχει είναι μεγαλύτερα.') }; }
  const d = distance(box) || (/(?<!\p{L})(?:km|kilomet(?:er|re)|χιλιομετρο|χλμ)(?!\p{L})/u.test(box.s) ? { km: 1 } : /(?<!\p{L})(?:mile|μιλι)(?!\p{L})/u.test(box.s) ? { km: MILE, mi: 1 } : null); if (!d || !only(box.s, EXTRA) || !(d.km > 0 && d.km <= 200)) return null; const n = d.km * 1000 / step;
  return { kind: 'handy', label: t('ON FOOT', 'ΜΕ ΤΑ ΠΟΔΙΑ'), ask: cap(far(d, el)), answer: t(`about ${say(Math.round(n / (n < 3000 ? 10 : 100)) * (n < 3000 ? 10 : 100), el)} steps`, `περίπου ${say(Math.round(n / (n < 3000 ? 10 : 100)) * (n < 3000 ? 10 : 100), el)} βήματα`), lines: [t(`At 5 km an hour it takes about ${span(d.km / 5 * 3600)}.`, `Με 5 χλμ την ώρα θέλει περίπου ${span(d.km / 5 * 3600, true)}.`), line], note: t('Steps of someone who runs are longer.', 'Τα βήματα όποιου τρέχει είναι μεγαλύτερα.') };
}
const WAYS = [[/(?<!\p{L})(?:walk|walking|on foot|περπατ\p{L}*|με τα ποδια|πεζ[ηο]?)(?!\p{L})/u, 'Walking', 'Με τα πόδια', [5, 4, 6]], [/(?<!\p{L})(?:run|running|jog|jogging|τρεχ\p{L}*|τρεξ\p{L}*)(?!\p{L})/u, 'Running', 'Τρέξιμο', [10, 8, 12]], [/(?<!\p{L})(?:cycle|cycling|bike|biking|ride|by bike|ποδηλατ\p{L}*)(?!\p{L})/u, 'Cycling', 'Με ποδήλατο', [18, 15, 25]]];
function howLong(s, el, t) {
  if (!/how long|how much time|how many (?:hours|minutes)|ποση ωρα|ποσεσ ωρεσ|ποσα λεπτα|ποσο χρονο|ποσο κανω|σε ποση/.test(s)) return null; const way = WAYS.find(([re]) => re.test(s)); if (!way) return null; const box = { s: s.replace(way[0], ' ') }, d = distance(box); if (!d || d.name || !(d.km > 0 && d.km <= 500) || !only(box.s, 'hours minutes ωρεσ λεπτα')) return null; const [, en, gr, [usual, ...others]] = way, at = v => span(d.km / v * 3600, el);
  return { kind: 'handy', label: t('ON THE WAY', 'ΣΤΟΝ ΔΡΟΜΟ'), ask: `${t(en, gr)}, ${far(d, el)}`, answer: t(`about ${at(usual)}`, `περίπου ${at(usual)}`), lines: [t(`At ${usual} km an hour. ${others.map(v => `At ${v}: ${at(v)}.`).join(' ')}`, `Με ${usual} χλμ την ώρα. ${others.map(v => `Με ${v}: ${at(v)}.`).join(' ')}`)], note: t('On level ground and without a stop.', 'Σε ίσιο δρόμο και χωρίς στάση.') };
}
const PER = '(?:/|per|a|an|το|ανα|τον) ?', RATE = r(`(?<![\\d.,:])(\\d{1,2})(?::(\\d\\d))? ?(?:(?:min(?:ute)?s?|λεπτα|λ|′|')? ?${PER}|min(?:ute)?s? (?=mile))(km|kilomet(?:er|re)|k|χλμ|χιλιομετρο|mile|mi|μιλι)(?![\\p{L}\\d])`), SPEED = r(`(?<![\\d.,:])(${NUM}) ?(km ?/ ?h|kmh|kph|km per hour|km an hour|χλμ ?/ ?ω|χλμ την ωρα|χλμ/ωρα|mph|miles per hour|miles an hour)(?![\\p{L}\\d])`);
/** All the ways to say one speed, from seconds for a kilometre. */
const ways = (sec, el) => ({ km: `${clock(sec)} ${el ? 'το χιλιόμετρο' : 'per km'}`, mile: `${clock(sec * MILE)} ${el ? 'το μίλι' : 'per mile'}`, kmh: `${say(3600 / sec, el)} ${el ? 'χλμ την ώρα' : 'km/h'}`, mph: `${say(3600 / sec / MILE, el)} mph` });
const RACES = [[5, '5 km', '5 χλμ'], [10, '10 km', '10 χλμ'], [MARATHON / 2, 'half marathon', 'ημιμαραθώνιος'], [30, '30 km', '30 χλμ'], [MARATHON, 'marathon', 'μαραθώνιος']], WANT = 'min mins minutes minute km kmh kph mile miles mph h hour λεπτα χλμ χιλιομετρο χιλιομετρα το ωρα μιλι k ανα per';
function pace(s, el, t) {
  const box = { s }, label = t('PACE', 'ΡΥΘΜΟΣ'), ok = sec => sec >= 140 && sec <= 1200, end = (sec, upTo) => RACES.filter(([k]) => k < upTo - .01).map(([k, en, gr]) => `${t(en, gr)}: ${clock(sec * k)}`).join(', ') + '.'; let m = take(box, RATE);
  if (m && !box.s && /min\S* mile$/.test(m[0])) return null; // "4 minute mile" is a story, not a sum
  if (m) {
    const mile = /^(?:mi|μιλ)/.test(m[3]), own = +m[1] * 60 + (+m[2] || 0), sec = mile ? own / MILE : own; if (!ok(sec)) return null; const w = ways(sec, el), asked = `${clock(own)} ${mile ? t('per mile', 'το μίλι') : t('per km', 'το χιλιόμετρο')}`, d = distance(box);
    if (d) return only(box.s, WANT) ? { kind: 'handy', label, ask: t(`${cap(far(d, el))} at ${asked}`, `${cap(far(d, el))} με ${asked}`), answer: clock(sec * d.km), lines: [`${mile ? w.km : w.mile}, ${w.kmh}, ${w.mph}.`, end(sec, d.km)].filter(x => x !== '.'), note: t('The same speed from start to end.', 'Με την ίδια ταχύτητα από την αρχή ως το τέλος.') } : null;
    if (!only(box.s, WANT) || !(/(?<!\p{L})(?:km ?\/? ?h|kmh|kph|mph|speed|pace|ταχυτητα|ρυθμοσ|χλμ|mile|miles|km|marathon)(?!\p{L})/u.test(box.s) || /min|λεπτ|:/.test(m[0]))) return null; const first = /mph/.test(box.s) ? 'mph' : mile && !/km ?\/? ?h|kmh|kph/.test(box.s) ? 'km' : 'kmh', rest = Object.entries(w).filter(([k]) => k !== first && k !== (mile ? 'mile' : 'km')).map(x => x[1]);
    return { kind: 'handy', label, ask: asked, answer: w[first], lines: [`${rest.join(', ')}.`, end(sec, 99)], note: '' };
  }
  if ((m = take(box, SPEED))) { if (!/min ?\/|min(?:utes?)? per|pace|ρυθμοσ|λεπτα (?:το|ανα)/.test(box.s) || !only(box.s, WANT)) return null; const sec = 3600 / (val(m[1]) * (/mph|mile/.test(m[2]) ? MILE : 1)); if (!ok(sec)) return null; const w = ways(sec, el), mile = /mile|μιλι/.test(box.s); return { kind: 'handy', label, ask: m[0].trim(), answer: mile ? w.mile : w.km, lines: [`${mile ? w.km : w.mile}, ${/mph|mile/.test(m[2]) ? w.kmh : w.mph}.`, end(sec, 99)], note: '' }; }
  const asks = /(?<!\p{L})(?:pace|speed|ρυθμοσ|ρυθμο|ταχυτητα|sub|under|splits?)(?!\p{L})/u.test(s), d = distance(box); if (!d || !(d.km >= 0.4 && d.km <= 250)) return null; const named = /marathon|μαραθων/.test(s), sec = times(box, asks || named).map(x => x / d.km).find(ok); if (!sec || !(asks || named || /(?<!\p{L})(?:run|running|ran|τρε[χξ]\p{L}*)(?!\p{L})/u.test(s) || /^[\d.,]+ ?\p{L}+ (?:in|σε) [\d.,:]+ ?\p{L}*$/u.test(s)) || !only(box.s, 'splits split for marathon hour hours minutes ωρεσ λεπτα')) return null;
  const w = ways(sec, el), k = d.mi ? 'mile' : 'km', others = Object.entries(w).filter(([x]) => x !== k).map(x => x[1]); return { kind: 'handy', label, ask: t(`${cap(far(d, el))} in ${clock(sec * d.km)}`, `${cap(far(d, el))} σε ${clock(sec * d.km)}`), answer: w[k], lines: [`${others.join(', ')}.`, d.km > 5.01 && end(sec, d.km)].filter(Boolean), note: t('The same speed from start to end.', 'Με την ίδια ταχύτητα από την αρχή ως το τέλος.') };
}
function heart(s, el, t) {
  const top = /(?:max(?:imum|imal)?|target|training|exercise|zone ?[1-5]) (?:heart ?rates?|hr|pulse|bpm)|(?:heart ?rate|hr) (?:max|zones?|zone ?[1-5])|(?:μεγιστ(?:οι|η|οσ|ουσ)|ανωτατοι) (?:καρδιακ(?:οι|η|ουσ) )?(?:παλμοι|παλμουσ|συχνοτητα|σφυγμοι|καρδιακη συχνοτητα)|παλμοι (?:στη )?(?:γυμναστικ|ασκησ|προπονησ)\p{L}*|ζωνεσ παλμων/u.exec(s); if (!top) return null; const box = { s: s.replace(top[0], ' ') }, zone = /zone ?([1-5])/.exec(top[0]) || /zone ?([1-5])/.exec(box.s); if (zone) box.s = box.s.replace(/zone ?[1-5]/, ' ');
  const m = take(box, /(?<![\d.,])(\d{1,2})(?: ?(?:years? old|year olds?|yo|years?|χρονων|ετων|χρονια))?(?![\d.,\p{L}])/u), EXTRA = 'age aged old year years heart rate zones zone max maximum bpm beats minute ηλικια ηλικιασ χρονων ετων παλμοι παλμοι καρδια καρδιασ ασκηση γυμναστικη στα zones'; if (!only(box.s, EXTRA)) return null; const age = m ? +m[1] : null; if (age !== null && (age < 10 || age > 95)) return null;
  const more = [t('An average. Your own maximum can be higher or lower, so take it as a guide.', 'Είναι μέσος όρος. Το δικό σου μέγιστο μπορεί να είναι πιο πάνω ή πιο κάτω, οπότε πάρ’ το ως οδηγό.')], label = t('HEART RATE', 'ΠΑΛΜΟΙ');
  if (age === null) return { label, ask: t('Maximum heart rate', 'Μέγιστοι παλμοί'), answer: t('about 220 minus your age', 'περίπου 220 μείον την ηλικία σου'), lines: [[20, 30, 40, 50, 60, 70].map(a => t(`Age ${a}: ${220 - a}.`, `${a} ετών: ${220 - a}.`)).join(' '), t('Moderate exercise is at 50 to 70% of it, hard exercise at 70 to 85%.', 'Μέτρια άσκηση είναι στο 50 με 70%, έντονη στο 70 με 85%.'), ...more], source: HEART };
  const max = 220 - age, part = (a, b) => t(`${Math.round(max * a)} to ${Math.round(max * b)}`, `${Math.round(max * a)} με ${Math.round(max * b)}`), z = zone && [.5, .6, .7, .8, .9, 1].slice(+zone[1] - 1, +zone[1] + 1), aim = /target|training|exercise|γυμναστ|ασκησ|προπονησ/.test(top[0]);
  if (z) return { label, ask: t(`Heart rate in zone ${zone[1]}, age ${age}`, `Παλμοί στη ζώνη ${zone[1]}, ${age} ετών`), answer: t(`${part(...z)} beats a minute`, `${part(...z)} το λεπτό`), lines: [t(`Zone ${zone[1]} is usually ${z[0] * 100} to ${Math.round(z[1] * 100)}% of the maximum, and the maximum at this age is about ${max}. Watches draw the zones in their own way.`, `Η ζώνη ${zone[1]} είναι συνήθως ${z[0] * 100} με ${Math.round(z[1] * 100)}% του μέγιστου, και το μέγιστο σε αυτή την ηλικία είναι περίπου ${max}. Κάθε ρολόι χωρίζει τις ζώνες με τον τρόπο του.`), ...more], source: HEART };
  return aim ? { label, ask: t(`Heart rate in exercise, age ${age}`, `Παλμοί στην άσκηση, ${age} ετών`), answer: t(`${part(.5, .85)} beats a minute`, `${part(.5, .85)} το λεπτό`), lines: [t(`Moderate exercise: ${part(.5, .7)}. Hard exercise: ${part(.7, .85)}. The maximum is about ${max}.`, `Μέτρια άσκηση: ${part(.5, .7)}. Έντονη: ${part(.7, .85)}. Το μέγιστο είναι περίπου ${max}.`), ...more], source: HEART }
    : { label, ask: t(`Maximum heart rate, age ${age}`, `Μέγιστοι παλμοί, ${age} ετών`), answer: t(`about ${max} beats a minute`, `περίπου ${max} το λεπτό`), lines: [t(`That is 220 minus the age. Moderate exercise: ${part(.5, .7)}. Hard exercise: ${part(.7, .85)}.`, `Δηλαδή 220 μείον την ηλικία. Μέτρια άσκηση: ${part(.5, .7)}. Έντονη: ${part(.7, .85)}.`), ...more], source: HEART };
}
const BURN = /(?<!\p{L})(?:burn(?:s|ed|t|ing)?|και(?:ω|ει|με|νε|γονται|σ)|εκαψα|καψω|καψει|καιμε|κατανταλωνω|καυσεισ|καυση)(?!\p{L})/u;
function burn(s, el, t) {
  if (!BURN.test(s) || !/calori|kcal|θερμιδ/.test(s)) return null; const box = { s: s.replace(BURN, ' ').replace(/(?<!\p{L})(?:calories?|kcal|θερμιδ(?:εσ|α|ων))(?!\p{L})/gu, ' ').replace(/\s+/g, ' ').trim() }; let m = take(box, r(`(?<![\\d.,])(${NUM}) ?(kg|kgs|kilos?|κιλα|κιλων|κιλο|lbs?|pounds)(?![\\p{L}\\d])`)); const kg = m ? val(m[1]) * (/^(?:lb|pound)/.test(m[2]) ? .45359237 : 1) : 70, own = !!m; if (!(kg >= 25 && kg <= 250)) return null;
  const st = take(box, /(?<![\d.,])(\d{1,3}(?:[.,]\d{3})+|\d+)(k)? (?:steps|βηματα)(?!\p{L})/u), what = DOING.find(([l]) => r(word(l)).test(box.s)) || (st && DOING[1]); if (!what) return null; box.s = box.s.replace(r(word(what[0]), 'gu'), ' ').replace(/\s+/g, ' ').trim(); const kind = { Walking: 'walking', 'Brisk walking': 'walking', Running: 'running', Cycling: 'cycling' }[what[1]];
  const sp = kind && take(box, SPEED), v = sp && val(sp[1]) * (/mph|mile/.test(sp[2]) ? MILE : 1), d = st ? { km: +st[1].replace(/[.,]/g, '') * (st[2] ? 1000 : 1) * STEP / 1000, steps: +st[1].replace(/[.,]/g, '') * (st[2] ? 1000 : 1) } : distance(box); if (d && !kind) return null; let sec = times(box, false)[0]; if (sec === undefined && take(box, r(word('an hour|per hour|one hour|hour|(?:μια|την|σε μια|ανα) ωρα|ωρα')))) sec = 3600; if (sec === undefined && take(box, r(word('half an hour|μιση ωρα')))) sec = 1800;
  if (!only(box.s, 'exercise body person someone minutes hour hours laps does doing playing play ασκηση γυμναστικη οταν παιζω παιζοντασ παιξω κανοντασ σωμα ατομο λεπτα ανεβαινω ανεβαινοντασ κανω που οι τισ η')) return null;
  let kmh = v || (d && sec ? d.km / sec * 3600 : what[5]), met = kind && (v || (d && sec)) ? metAt(kind, kmh) : what[3]; if (kind && !(kmh >= 2 && kmh <= (kind === 'cycling' ? 45 : kind === 'running' ? 22 : 9))) return null; const time = d ? d.km / kmh * 3600 : sec ?? 3600; if (!(time >= 60 && time <= 24 * 3600)) return null;
  const kcal = w => { const x = met * w * time / 3600; return say(x < 100 ? Math.round(x) : Math.round(x / 5) * 5, el); }, much = [d && (d.steps ? t(`${say(d.steps, el)} steps`, `${say(d.steps, el)} βήματα`) : far(d, el)), (!d || sec) && span(time, el)].filter(Boolean).join(t(' in ', ' σε '));
  return { label: t('CALORIES', 'ΘΕΡΜΙΔΕΣ'), ask: `${t(what[1], what[2])}, ${much}`, answer: t(`about ${kcal(kg)} kcal`, `περίπου ${kcal(kg)} θερμίδες`), lines: [own ? t(`With a weight of ${say(kg, el)} kg.`, `Με βάρος ${say(kg, el)} κιλά.`) : t(`With a weight of 70 kg. With 55: ${kcal(55)}. With 85: ${kcal(85)}. With 100: ${kcal(100)}.`, `Με βάρος 70 κιλά. Με 55: ${kcal(55)}. Με 85: ${kcal(85)}. Με 100: ${kcal(100)}.`), kind && t(`At ${say(kmh, el)} km an hour${d && !sec ? `, so in ${span(time)}` : ''}.`, `Με ${say(kmh, el)} χλμ την ώρα${d && !sec ? `, δηλαδή σε ${span(time, true)}` : ''}.`), t(`At rest the body would burn ${say(Math.round(kg * time / 3600), el)} of them in the same time.`, `Τις ${say(Math.round(kg * time / 3600), el)} από αυτές το σώμα θα τις έκαιγε στον ίδιο χρόνο και καθιστό.`), t('An average for adults. Yours can differ.', 'Μέσος όρος για ενήλικες. Οι δικές σου μπορεί να διαφέρουν.')], source: MET(what[4]) };
}

/** The answer for whoever moves, or null: { kind: 'handy', … } for plain sums, and the shape of basics.js where a source gives the number. */
export function moving(text) {
  const s = tidy(text); if (s.length < 5 || s.length > 110 || !/\d|heart|παλμ|calori|θερμιδ|steps|βηματ/.test(s)) return null; const el = /[α-ω]/.test(s), t = (en, gr) => (el ? gr : en);
  const a = burn(s, el, t) || heart(s, el, t); if (a) return { kind: 'basic', el, ...a, lines: a.lines.filter(Boolean) }; return steps(s, el, t) || pace(s, el, t) || howLong(s, el, t);
}
