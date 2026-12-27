// What a guest without a ticket remembers: "black, long, I came around eleven". The search of the desk reads it in English and Greek and brings the coats that fit. No DOM here.
import { fits, plain, sound } from '../assets/lib/alike.js';

const MIN = 6e4, HOUR = 60 * MIN, DAY = 24 * HOUR;

/**
 * Words that mean one thing, in both languages, because a note in Greek has to answer a guest who says "black".
 * [name in English, name in Greek, English words, Greek stems that take endings, Greek words that stay as they are]
 */
const LOOKS = [
  ['black', 'μαύρο', 'black', 'μαυρ'], ['white', 'άσπρο', 'white offwhite', 'ασπρ λευκ'], ['grey', 'γκρι', 'grey gray greyish charcoal', 'γκριζ', 'γκρι ανθρακι'],
  ['red', 'κόκκινο', 'red', 'κοκκιν'], ['burgundy', 'μπορντό', 'burgundy bordeaux maroon wine', 'βυσσιν', 'μπορντο βυσσινι'], ['blue', 'μπλε', 'blue navy', 'γαλαζ', 'μπλε σιελ γαλανο'],
  ['green', 'πράσινο', 'green', 'πρασιν'], ['khaki', 'χακί', 'khaki olive', '', 'χακι λαδι'], ['yellow', 'κίτρινο', 'yellow mustard', 'κιτριν', 'μουσταρδι'],
  ['orange', 'πορτοκαλί', 'orange', '', 'πορτοκαλι'], ['pink', 'ροζ', 'pink fuchsia', '', 'ροζ φουξια'], ['purple', 'μοβ', 'purple violet lilac', '', 'μωβ μοβ λιλα βιολετι'],
  ['brown', 'καφέ', 'brown tan', '', 'καφε ταμπα'], ['beige', 'μπεζ', 'beige camel cream sand', '', 'μπεζ κρεμ εκρου καμηλο'], ['gold', 'χρυσό', 'gold golden', '', 'χρυσο χρυσαφι'], ['silver', 'ασημί', 'silver', 'ασημεν', 'ασημι'],
  ['colourful', 'πολύχρωμο', 'colourful colorful multicoloured multicolored', 'πολυχρωμ', 'εμπριμε'], ['checked', 'καρό', 'checked check checkered plaid tartan', '', 'καρο'], ['striped', 'ριγέ', 'striped stripes stripe stripy', '', 'ριγε ριγες'], ['animal print', 'λεοπάρ', 'leopard animal', '', 'λεοπαρ'],
  ['leather', 'δερμάτινο', 'leather', 'δερματιν', 'δερμα'], ['suede', 'καστόρινο', 'suede', 'καστοριν', 'καστορι σουεντ'], ['denim', 'τζιν', 'denim jean jeans', '', 'τζιν'], ['wool', 'μάλλινο', 'wool woolen woollen woolly', 'μαλλιν'], ['fur', 'γούνα', 'fur furry', 'γουν γουνιν'], ['velvet', 'βελούδινο', 'velvet', 'βελουδιν', 'βελουδο'], ['puffer', 'φουσκωτό', 'puffer puffy padded quilted down', 'φουσκωτ πουπουλενι καπιτονε'],
  ['long', 'μακρύ', 'long', '', 'μακρυ μακρια μακρυα μακρυς μακριες'], ['short', 'κοντό', 'short cropped', 'κοντ'], ['large', 'μεγάλο', 'large big huge oversized', 'μεγαλ τεραστι'], ['small', 'μικρό', 'small little tiny', 'μικρ'],
  ['scarf', 'κασκόλ', 'scarf scarves shawl', 'εσαρπ μαντιλ μαντηλ', 'κασκολ φουλαρι φουλαρια πασμινα'], ['hat', 'καπέλο', 'hat hats cap beanie', 'καπελ σκουφ', 'σκουφακι'], ['gloves', 'γάντια', 'glove gloves', 'γαντι'], ['umbrella', 'ομπρέλα', 'umbrella umbrellas brolly', 'ομπρελ'], ['helmet', 'κράνος', 'helmet helmets', 'κραν'],
  ['bag', 'τσάντα', 'bag bags handbag backpack rucksack tote purse', 'τσαντ σακιδι σακ', 'τσαντακι τσαντουλα πλατης'], ['suitcase', 'βαλίτσα', 'suitcase suitcases luggage trolley', 'βαλιτσ', 'βαλιτσακι'], ['laptop', 'λάπτοπ', 'laptop computer', '', 'λαπτοπ υπολογιστης'], ['pram', 'καρότσι', 'pram stroller buggy', 'καροτσ', 'καροτσι καροτσακι'], ['scooter', 'πατίνι', 'scooter skateboard', '', 'πατινι πατινια'], ['glasses', 'γυαλιά', 'glasses sunglasses', '', 'γυαλια'], ['keys', 'κλειδιά', 'key keys keyring keychain', '', 'κλειδι κλειδια μπρελοκ'],
  ['hood', 'κουκούλα', 'hood hooded', 'κουκουλ'], ['lining', 'φόδρα', 'lining lined', 'φοδρ'], ['collar', 'γιακάς', 'collar', '', 'γιακας γιακα'], ['buttons', 'κουμπιά', 'button buttons', '', 'κουμπι κουμπια'], ['belt', 'ζώνη', 'belt belted', 'ζων'], ['zip', 'φερμουάρ', 'zip zipper zipped', '', 'φερμουαρ'],
];
/** Pieces of clothing. People call the same thing a coat, a jacket or a parka, so these words put a coat higher and never rule one out. */
const WEAR = [
  ['coat', 'παλτό', 'coat coats overcoat', 'παλτ', 'πανωφορι'], ['jacket', 'μπουφάν', 'jacket jackets', 'ζακετ τζακετ', 'μπουφαν τζακετ'], ['parka', 'παρκά', 'parka anorak', '', 'παρκα'], ['trench', 'καπαρντίνα', 'trench trenchcoat raincoat mac', 'καπαρντιν καμπαρντιν αδιαβροχ', 'τρεντς'], ['blazer', 'σακάκι', 'blazer suit', '', 'σακακι σακακια μπλειζερ'], ['cardigan', 'ζακέτα', 'cardigan sweater jumper pullover', 'πουλοβερ', 'πουλοβερ'], ['hoodie', 'φούτερ', 'hoodie sweatshirt', '', 'φουτερ'], ['vest', 'γιλέκο', 'vest gilet waistcoat', 'γιλεκ'],
];
const row = wear => ([en, el, words, stems = '', whole = '']) => ({ en, el, wear, words: words.split(' '), stems: stems.split(' ').filter(Boolean).map(sound), whole: whole.split(' ').filter(Boolean).map(sound) });
/** Reads a word with such a list: the row it belongs to, or null. */
export const finder = (list, wear = false) => within(list.map(row(wear)));
const ROWS = [...LOOKS.map(row(false)), ...WEAR.map(row(true))], END = /^(?:o|os|i|is|a|as|e|es|u|us|on|ia|io)$/;
/** What a word says about a coat: "black", "μαύρη" and "mavri" are one. Null when it says nothing. */
export const look = within(ROWS);
function within(rows) { return word => { const w = plain(word), s = sound(w); return rows.find(r => r.words.includes(w)) || rows.find(r => r.whole.includes(s) || r.stems.some(x => s.startsWith(x) && END.test(s.slice(x.length)))) || null; }; }

/** What most coats are told apart by, for a note without typing. */
export const QUICK = 'black grey blue brown beige white red long leather scarf umbrella'.split(' ').map(k => ROWS.find(r => r.en === k));
const parts = note => String(note || '').split(',').map(x => x.trim()).filter(Boolean);
export const noted = (note, word) => parts(note).some(x => plain(x) === plain(word));
/** Puts a word into a note, or takes it out again. What somebody typed stays. A note that is full stays as it is. */
export function tap(note, word, most = 120) { const l = noted(note, word) ? parts(note).filter(x => plain(x) !== plain(word)) : [...parts(note), word], s = l.join(', '); return s.length > most ? note : s && s[0].toUpperCase() + s.slice(1); }

const NUMBERS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, μια: 1, μιαμιση: 1.5, δυο: 2, δυομιση: 2.5, τρεισ: 3, τρισημιση: 3.5, τρεισημιση: 3.5, τεσσερισ: 4, τεσσερισημιση: 4.5, πεντε: 5, πεντεμιση: 5.5, εξι: 6, εξιμιση: 6.5, επτα: 7, εφτα: 7, επταμιση: 7.5, εφταμιση: 7.5, οκτω: 8, οχτω: 8, οκτωμιση: 8.5, οχτωμιση: 8.5, εννεα: 9, εννια: 9, εννιαμιση: 9.5, δεκα: 10, δεκαμιση: 10.5, εντεκα: 11, εντεκαμιση: 11.5, δωδεκα: 12, δωδεκαμιση: 12.5 };
const NAMED = Object.keys(NUMBERS).sort((a, b) => b.length - a.length).join('|'), B = '(?<![\\p{L}\\p{N}])', E = '(?![\\p{L}\\p{N}])';
const CLOCK = `(\\d{1,2}(?:[:.]\\d{2})?|${NAMED})(?=[ap]\\.?m|[πμ]\\.?μ|[^\\p{L}\\p{N}]|$)(?: (?:και )?(μιση|half|τεταρτο|παρα τεταρτο|(?:και|παρα) (?:[1-5]?[05]|πεντε|δεκα|εικοσι|εικοσιπεντε)(?![\\d:])))?(?: ?o'?clock)?(?: ?(?:το |τα |in the |at )?(am|a\\.m\\.?|pm|p\\.m\\.?|πμ|π\\.μ\\.?|μμ|μ\\.μ\\.?|πρωι|βραδυ|απογευμα|μεσημερι|μεσανυχτα|morning|evening|night|afternoon)${E})?`;
const re = (s, f = 'u') => new RegExp(s.replaceAll('CLOCK', CLOCK), f);
/** Greek in Latin letters, as people type it on a phone. */
const LATIN = [[/\b(?:gyro|giro|guro|gyrw|girw|gurw|peripou|kata|konta|gia(?= tis))\b/g, 'γυρω'], [/\b(?:stis|stiw|tis)\b/g, 'στισ'], [/\bmeta\b/g, 'μετα'], [/\bprin\b/g, 'πριν'], [/\bkai misi\b/g, 'και μιση']];
const NEAR = '(?:(?:at|about|around|roughly|approx(?:imately)?|near|by|circa|γυρω|κατα|περιπου|κοντα|περι|για(?= τισ)|ωρα) ?)+(?:στισ |στη |στην |στο |τισ |τη |την |η ωρα |the )?|στισ |στη |στην ', HALF = 'half past |quarter past |quarter to ';
const SPAN = '(\\d+(?:[.,]5)?|μια|μιση|μισαωρο|half an|half|an|a|one|two|three|four|five|ten|twenty|δυο|τρεισ|τεσσερισ|πεντε|δεκα|εικοσι|μιαμιση|δυομιση)', UNIT = '(ωρεσ|ωρα|hours|hour|hrs|hr|h|λεπτα|λεπτο|minutes|minute|mins|min)';
const how = (n, unit = '') => { const v = { μιση: 0.5, 'half an': 0.5, half: 0.5, an: 1, a: 1, twenty: 20, εικοσι: 20 }[n] ?? NUMBERS[n] ?? parseFloat(String(n).replace(',', '.')); return v * (/^(ωρ|h)/.test(unit) ? HOUR : MIN); };

/** The moments that a time on the clock can mean: "11" is 11:00 and 23:00 until somebody says which. Minutes of the day. */
function clock(head, n, more, part) {
  let v = NUMBERS[n] ?? null; if (v == null) { const [a, b = 0] = n.split(/[:.]/).map(Number); if (a > 24 || b > 59) return null; v = a + b / 60; }
  const few = /^(και|παρα) (?!τετ)(.+)/.exec(more || ''); if (few) v += (few[1] === 'παρα' ? -1 : 1) * ({ εικοσι: 20, εικοσιπεντε: 25 }[few[2]] ?? NUMBERS[few[2]] ?? +few[2]) / 60;
  else if (more === 'μιση' || more === 'half' || /half past/.test(head)) v += 0.5; else if (more === 'παρα τεταρτο' || /quarter to/.test(head)) v -= 0.25; else if (more === 'τεταρτο' || /quarter past/.test(head)) v += 0.25;
  const m = Math.round(v * 60), sure = m >= 13 * 60 || /^0\d/.test(n) || m < 60; if (sure) return [m % 1440];
  const late = /^(pm|p\.m|μμ|μ\.μ|απογ|μεσημ|after|even)/.test(part || ''), early = /^(am|a\.m|πμ|π\.μ|πρωι|morn)/.test(part || ''), h = m % 720;
  if (/^(βραδυ|night|μεσαν)/.test(part || '')) return [h < 5 * 60 ? h : h + 720];   // three at night is after midnight, eleven at night before it
  return late ? [h + 720] : early ? [h] : [h, h + 720];
}
/** The latest moment with that time between the start of the night and now. Without one, the latest before now. */
function when(mins, st, now) {
  const all = []; for (const back of [0, 1]) for (const m of mins) { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - back); d.setMinutes(m); if (+d <= now + 35 * MIN) all.push(+d); }
  all.sort((a, b) => b - a); const from = Math.min(st.night.started, ...st.items.filter(i => i.in >= st.night.started).map(i => i.in)) - HOUR; return all.find(t => t >= from) ?? all[0] ?? null;
}

/** The first of these times after a moment, so that "from 11 to 1" ends on the next day. */
const until = (a, mins) => { const d = new Date(a), m = d.getHours() * 60 + d.getMinutes(); return a + Math.min(...mins.map(x => (x - m + 1440) % 1440 || 1440)) * MIN; };
/** The time in a text: { from, to, at } and the text without it. */
function time(s, st, now) {
  let m; const cut = x => s.replace(x[0], ' '), at = (h, k = 1) => { const c = clock(h[k] || '', h[k + 1], h[k + 2], h[k + 3]); return c && when(c, st, now); }, by = (x, wide) => ({ from: x - wide, to: x + wide, at: x });
  if ((m = re(`${B}(\\d{1,2}:\\d{2}) ?[-–] ?(\\d{1,2}:\\d{2})${E}`).exec(s))) { const a = when(clock('', m[1]) || [], st, now), l = clock('', m[2]), b = a && l && until(a, l); if (b) return { t: { from: a, to: b, at: (a + b) / 2 }, rest: cut(m) }; }
  if ((m = re(`${B}(?:πριν|πριν απο|εδω και|before) ${SPAN} ?${UNIT}?${E}`).exec(s) || re(`${B}(?:about |around )?${SPAN} ?${UNIT} (?:ago|πριν)${E}`).exec(s) || re(`${B}(?:πριν|πριν απο) (μισαωρο|μισαωρακι)${E}`).exec(s)) && (m[2] || /^μισα/.test(m[1]))) { const ago = /^μισα/.test(m[1]) ? HOUR / 2 : how(m[1], m[2]); return { t: by(now - ago, Math.min(HOUR / 2, Math.max(10 * MIN, ago / 2))), rest: cut(m) }; }
  if ((m = re(`${B}(?:the |την |τα |το )?(?:last|past|τελευταια|τελευταιεσ|τελευταιο) (?:${SPAN} ?)?(?:${UNIT}|(μισαωρο))${E}`).exec(s))) { const span = m[3] || m[1] === 'μισαωρο' ? HOUR / 2 : how(m[1] || 'a', m[2]); return { t: { from: now - span, to: now, at: now }, rest: cut(m) }; }
  if ((m = re(`${B}(?:just now|just came|μολισ(?: τωρα)?|τωρα μολισ|πριν απο λιγο|πριν λιγο)${E}`).exec(s))) return { t: { from: now - 15 * MIN, to: now, at: now }, rest: cut(m) };
  if ((m = re(`${B}(?:between|from|μεταξυ|αναμεσα|απο)(?: στισ| στη| τισ| τη)? ()CLOCK (?:and|to|until|till|και|ωσ|εωσ|μεχρι|με|-)(?: στισ| στη| τισ| τη)? ()CLOCK`).exec(s))) { const a = at(m), l = clock('', m[6], m[7], m[8]), b = a && l && until(a, l); if (b) return { t: { from: a, to: b, at: (a + b) / 2 }, rest: cut(m) }; }
  if ((m = re(`${B}()CLOCK (?:με|ωσ|εωσ|μεχρι|to|till|until)(?: στισ| στη| τισ| τη)? ()CLOCK`).exec(s))) { const a = at(m), l = clock('', m[6], m[7], m[8]), b = a && l && until(a, l); if (b) return { t: { from: a, to: b, at: (a + b) / 2 }, rest: cut(m) }; }
  if ((m = re(`${B}(?:αργα|late)${E}`).exec(s)) && !/\d/.test(s)) return { t: null, rest: cut(m), last: true };
  const side = [['after|since|later than|μετα(?: απο)?|απο', 1], ['before|until|earlier than|πριν(?: απο)?|μεχρι|ωσ', -1]];
  for (const [w, d] of side) if ((m = re(`${B}(?:${w})(?: στισ| στη| τισ| τη| την| τα)? (${HALF})?CLOCK`).exec(s)) || (m = re(`${B}(?:${w})(?: τα)? (μεσανυχτα|midnight)${E}`).exec(s))) { const x = /^(μεσ|mid)/.test(m[1] || '') ? when([0], st, now) : at(m); if (x) return { t: d > 0 ? { from: x, to: now, at: x } : { from: x - DAY, to: x, at: x }, rest: cut(m) }; }
  if ((m = re(`${B}(?:${NEAR})?(?:τα )?(?:midnight|μεσανυχτα)${E}`).exec(s))) return { t: by(when([0], st, now), HOUR / 2), rest: cut(m) };
  if ((m = re(`${B}(?:${NEAR})(${HALF})?CLOCK`).exec(s)) || (m = re(`${B}(${HALF})CLOCK`).exec(s)) || (m = re(`${B}()(\\d{1,2}[:.]\\d{2})${E}()(?: ?(am|pm|πμ|μμ)${E})?`).exec(s)) || (m = re(`${B}()(\\d{1,2})()(?: ?(?:το |in the |at )?(am|pm|πμ|μμ|πρωι|βραδυ|απογευμα|o'?clock|η ωρα)${E})`).exec(s))) { const x = at(m); if (x) return { t: by(x, new Date(x).getMinutes() % 30 ? 20 * MIN : 30 * MIN), rest: cut(m) }; }
  return { t: null, rest: s };
}

/** What a word asks about the coat itself. Each is a yes or a no, so all of them have to be true. */
const FLAGS = [
  ['unpaid', /\b(?:unpaid|not paid|(?:has|have|did|had)n'?t pa(?:y|id)|didnt pay|no payment|owes?|owing)\b|απληρωτ\p{L}*|(?:δεν|δε) (?:εχ\p{L}+ )?(?:πληρω\p{L}*)|χρωστ\p{L}*|\baplirot\w*|\bden (?:ex\w+ |ech\w+ )?plir\w*/u, i => !i.paid && i.price > 0],
  ['paid', /\b(?:have |has )?(?:already )?paid\b|(?:εχ\p{L}+ )?πληρω\p{L}*/u, i => i.paid],
  ['noTicket', /\b(?:given back |returned )?without (?:a |the )?ticket\b|χωρισ (?:το )?εισιτηριο/u, i => i.status === 'collected' && i.bare],
  ['lost', /^ (?:(?:all |the )*coats? |(?:τα |το )?παλτ[αο] )?(?:that (?:is|are) |που )?(?:missing|not found|λειπ(?:ει|ουν)|(?:δεν|δε) (?:βρισκ\p{L}*|βρεθηκ\p{L}*)) $/u, i => i.status === 'active' && !!i.lost],
  ['noPhone', /\b(?:without|no) (?:a )?(?:phone|mobile|number)(?: number)?\b|(?:χωρισ|δεν (?:εχ\p{L}+|αφησ\p{L}+|εδωσ\p{L}+)) (?:κινητο|τηλεφωνο|αριθμο)/u, i => !i.phone],
  ['noShot', /\b(?:without|no) (?:a )?(?:photo|picture)s?\b|χωρισ φωτο\p{L}*/u, i => !i.shot], ['shot', /\b(?:with (?:a )?)?(?:photo|picture)s?\b|(?:με |εχ\p{L}+ )?φωτο\p{L}*/u, i => !!i.shot],
  ['noNote', /\b(?:without|no) (?:a )?notes?\b|χωρισ σημειωσ\p{L}*/u, i => !i.note],
  ['before', /\b(?:forgotten|yesterday|last night|left behind)\b|ξεχασμεν\p{L}*|(?:απο )?(?<!\p{L})χθεσ(?!\p{L})|(?:απο )?προηγουμεν\p{L}*(?: βραδι\p{L}*)?/u, (i, st) => i.status === 'active' && i.in < st.night.started],
  ['gone', /\b(?:gone|collected|given back|returned|picked up|who (?:has |have )?left)\b|(?:εχ\p{L}+ )?(?:φυγει|εφυγ\p{L}*|επιστραφ\p{L}*|επεστραφ\p{L}*|παραδοθ\p{L}*|δοθηκ\p{L}*)/u, i => i.status === 'collected'],
  ['here', /\b(?:still (?:here|inside|hanging)|are left|remaining|not collected|inside|here)\b|(?:ειναι )?(?:ακομ[αη] )?(?:εδω|κρεμασμεν\p{L}*)|μενουν|εμειν\p{L}*/u, i => i.status === 'active'],
];
const ENDS = [['first', /\b(?:the )?(?:very )?first\b|\bearly\b|(?<!\p{L})νωρισ(?!\p{L})|(?:το |τα )?(?<!\p{L})πρωτ(?:ο|α|οσ|η)(?!\p{L})/u], ['last', /\b(?:the )?(?:last|latest|newest)\b|(?:το |τα )?(?<!\p{L})τελευται(?:ο|α|οσ)(?!\p{L})/u]];
const COUNT = new RegExp(`${B}(\\d|two|three|four|δυο|τρια|τεσσερα) (?:pieces|things|items|coats|jackets|κομματια|πραγματα|τεμαχια|παλτα)${E}`, 'u');
/** Words around what somebody remembers, which say nothing about the coat. */
export const FILL = new Set(`a an the my his her their our your i we he she they it its this that these those there and or with in on of to for from at is was were are be been am had have has do does did came come arrived arriving left leave leaving gave give brought dropped checked put think maybe something like one ones some any who which what whose where how many much find show me us you see list all please lost guest guests customer man woman lady guy girl boy person people someone somebody colour color coloured looking look looks time hanger ticket phone still only just also but
 το τα τη την τησ του τουσ των τον ο η οι ενα εναν μια ενασ και κι με σε στο στη στην στον στα απο για που πωσ πως ποιο ποια ποιοσ ποιοι ποιεσ ποσα ποσοι ποσεσ τι ηταν ειναι ειχε ειχα εχει εχω εχουν εχουμε θα να ηρθε ηρθα ηρθαμε ηρθαν αφησε αφησα αφησαν αφησαμε εδωσε εδωσα εφερε εφερα μου σου μασ σασ νομιζω μαλλον ισωσ καπου κατι καποιοσ καποια βρεσ βρειτε δειξε δειξτε ψαχνω ψαχνει ψαχνουμε ολα ολοι ολεσ οσα οσοι χαθηκε εχασε εχασα πελατησ πελατισσα πελατεσ κυριοσ κυρια κοπελα παιδι αντρασ γυναικα χρωμα χρωματοσ σαν ωρα κρεμαστρα εισιτηριο κινητο δικο δικα αυτο αυτα ενασ ειδοσ δεν dark light bright deep σκουρο σκουρα σκουρη σκουροσ ανοιχτο ανοιχτη ανοικτο ανοιχτα χρωματα`.split(/\s+/));

/** "Not black", "without a hood". */
const NOT = new Set(['not', 'no', 'without', 'οχι', 'χωρισ', 'isnt', "isn't", 'never']);

/** What somebody remembers of a coat, or null when the text says nothing of the kind. */
export function wish(text, st, now = Date.now()) {
  let s = ` ${plain(text).replace(/[’‘]/g, "'").replace(/[;?!«»"“”]/g, ' ').replace(/,(?!\d)/g, ' ').replace(/μισι(?!\p{L})/gu, 'μιση').replace(/(\d)μιση/g, '$1 μιση').replace(/(\d{1,2})ish\b/g, 'around $1').replace(/\s+/g, ' ').trim()} `; if (!/\p{L}|\d[:.]\d\d/u.test(s)) return null; s = LATIN.reduce((x, [a, b]) => x.replace(a, b), s);
  let { t, rest, last } = time(s, st, now); const flags = []; s = rest;
  const c = COUNT.exec(s); let pieces = 0; if (c) { pieces = { τρια: 3, τεσσερα: 4 }[c[1]] ?? NUMBERS[c[1]] ?? +c[1]; s = s.replace(c[0], ' '); }
  for (const [k, r, f] of FLAGS) { const m = r.exec(s); if (m) { flags.push([k, f]); s = s.replace(m[0], ' '); } }
  let end = last ? 'last' : ''; for (const [k, r] of ENDS) { const m = r.exec(s); if (m && !end) { end = k; s = s.replace(m[0], ' '); } }
  const looks = [], nots = []; let words = [], no = false;
  for (const w of s.split(/[^\p{L}\p{N}'&]+/u).filter(Boolean)) { if (NOT.has(w)) { no = true; continue; } if (FILL.has(w)) continue; const l = look(w), to = no ? nots : looks; if (l) { if (!to.includes(l)) to.push(l); no = false; } else words.push(w); }
  // "Black, 11" says when: a guest without a ticket does not know the number of the hanger.
  const hour = !t && looks.length && words.filter(w => /^\d{1,2}$/.test(w) && +w <= 24); if (hour?.length === 1) { t = time(` at ${hour[0]} `, st, now).t; words = words.filter(w => w !== hour[0]); }
  return t || flags.length || pieces || end || looks.length || nots.length ? { t, flags, pieces, end, looks, nots, words, any: /(?<!\p{L})(?:or|ή)(?!\p{L})/iu.test(text) } : null;
}

const seen = new WeakMap();
/** What the note and the kind of a coat say, as the same rows. */
const said = i => { let r = seen.get(i); if (!r) seen.set(i, r = new Set(plain(`${i.note} ${i.kind || ''}`).split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(look).filter(Boolean))); return r; };

/**
 * The coats that fit, the best first.
 * `whole` is false when no coat has all of it: then these have the most of it. `blank` are the coats of that time with nothing noted, which nobody can rule out.
 */
export function recall(text, st, now = Date.now()) {
  const w = wish(text, st, now); if (!w) return null; const { t, looks, words } = w, gone = w.flags.some(([k]) => k === 'gone' || k === 'noTicket');
  const at = i => (gone ? i.out : i.in), hard = looks.filter(l => !l.wear), wear = looks.filter(l => l.wear), alone = !hard.length && !words.length && !t && !w.flags.length && !w.pieces && !w.end;
  const base = st.items.filter(i => i.status !== 'cancelled' && w.flags.every(([, f]) => f(i, st)) && (!w.pieces || i.pieces === w.pieces) && (!w.end || i.in >= st.night.started) && !w.nots.some(l => said(i).has(l))), told = [...hard, ...words, ...(alone ? wear : [])];
  const points = i => { const has = said(i); return told.filter(x => (typeof x === 'string' ? fits(`${i.name} ${i.note} ${i.kind || ''}`, x) : has.has(x))).length; }, bonus = i => wear.filter(l => said(i).has(l)).length;
  const on = i => !t || (at(i) != null && at(i) >= t.from && at(i) <= t.to), off = i => (t && at(i) != null ? Math.abs(at(i) - t.at) : 0);
  let l = base.map(i => ({ i, n: points(i), on: on(i) })), whole = true, hit = l.filter(x => x.n >= (w.any ? Math.min(1, told.length) : told.length) && x.on);
  if (!hit.length) { whole = false; const most = Math.max(0, ...l.map(x => x.n)); hit = most ? l.filter(x => x.n === most) : t && !told.length ? l.filter(x => off(x.i) <= 90 * MIN) : []; }
  const here = x => (x.i.status === 'active' ? 0 : 1); hit.sort((a, b) => here(a) - here(b) || b.on - a.on || bonus(b.i) - bonus(a.i) || (t ? off(a.i) - off(b.i) : 0) || b.i.in - a.i.in);
  if (w.end) hit = hit.sort((a, b) => (w.end === 'first' ? 1 : -1) * (a.i.in - b.i.in)).slice(0, 5);
  const coats = hit.map(x => x.i), blank = t && told.length ? base.filter(i => on(i) && !i.note && !coats.includes(i)) : []; return { w, coats, whole, blank, gone };
}

const two = n => String(n).padStart(2, '0'), hm = ms => { const d = new Date(ms); return `${two(d.getHours())}:${two(d.getMinutes())}`; };
/** How the page understood it, so that a wrong reading shows: "black, long, came 22:30 to 23:30". */
export function heard({ w, gone }, t, lang, now = Date.now()) {
  const range = w.t && (w.t.to >= now - MIN ? t(gone ? 'askOutAfter' : 'askAfter') : w.t.to - w.t.from >= DAY ? t(gone ? 'askOutBefore' : 'askBefore') : t(gone ? 'askOut' : 'askIn')).replace('{a}', hm(w.t.from)).replace('{b}', hm(w.t.to));
  return [...w.looks.map(l => l[lang === 'el' ? 'el' : 'en']), ...w.nots.map(l => `${t('askNot')} ${l[lang === 'el' ? 'el' : 'en']}`), ...w.words.map(x => `“${x}”`), w.pieces && t('askPieces').replace('{n}', w.pieces), range, ...w.flags.filter(([k]) => k !== 'gone' || !range).map(([k]) => t('askFlag')[k]), w.end && t('askFlag')[w.end]].filter(Boolean).join(', ');
}
/** The text that brings only the coats of that time with nothing noted. */
export const only = (r, st, words, now = Date.now()) => `${hm(Math.max(r.w.t.from, st.night.started - HOUR / 2))}-${hm(Math.min(r.w.t.to, now))} ${words}`;
