// Whole-day lines of a parish calendar that only name the day: "Trypho the Martyr", "Fasting Day", "Afterfeast of the Nativity". Many parishes subscribe to such a calendar, and nobody has to hold a service for the line to be there. No DOM.
const plain = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ');
/** Words for something that people come to. */
const HELD = /lit(?:o?u)rg|orthros|matins|vespers|vesperal|\bhours\b|para[ck]l|supplicat|compline|akathist|salutations|pre-?sanctified|\bunction|anointing|\bbless|\bservices?\b|\bmemorials?\b(?! day)|trisagi|procession|vigil|agiasm|sanctification of the|\bprayers?\b|artoklas|doxolog|sacrament|bapti[sz]m|\bcommunion\b|confession|\bkoliva|vasilopita|feast ?day|\bname ?day\b|panig[iy]ri|patronal|celebrat|observed|λειτουργ|ορθρ|εσπεριν|ακολουθ|παρακλησ|αγιασμ|αγρυπν|μνημοσυν|αρτοκλασ|δοξολογ|πανηγυρ|χαιρετισμ|αποδειπν/;
/** The feasts on which a church that writes the day has a service too, with its hour in another place. Not the days before and after them, and not the fasts. */
const GREAT = /christmas|\bnativity of (?:our |the |christ|jesus)|theophany|epiphany|\b(?:pascha|easter)\b|palm sunday|(?:good|great|holy) (?:and holy )?(?:friday|thursday|saturday)|annunciation|dormition|transfiguration|χριστουγενν|γεννησ.{0,30}χριστου|θεοφανε|πασχα|των βαιων|μεγαλη παρασκευη|ευαγγελισμ|κοιμησ.{0,12}θεοτοκου|μεταμορφωσ/;
const AROUND = /fore ?feast|after ?feast|pre-?feast|apodosis|leave-?taking|\b(?:after|before)\b|\bfast(?:ing)?\b|synaxis|νηστ|μεθεορτ|προεορτ|αποδοσ|\bμετα\b|\bπρο\b/;
const COMMON = new Set('saint saints greek orthodox church cathedral holy community parish archdiocesan christian the and our lady hellenic chapel monastery center centre'.split(' '));
/** Something that people do, whatever else the title says. */
const DOING = /philopto|\bgoya\b|\bpt[ao]\b|lunch|dinner|\bsoup|brunch|breakfast|school|\bclass|coffee|retreat|festival|glendi|\bsales?\b|\bdanc|youth|\bdrive\b/;
/** The church's own feast: "Saint George" says it at the church of Saint George. */
const own = (title, source) => { const w = plain(source).match(/[\p{L}]{5,}/gu)?.filter(x => !COMMON.has(x)) || []; return w.length > 0 && w.some(x => title.includes(x)); };
const day = e => e.start.slice(0, 10), oneDay = e => !e.end || Date.parse(e.end.slice(0, 10)) - Date.parse(day(e)) <= 864e5;
/**
 * The same events, where the lines that only name a day have the kind "day". A great feast or the church's own stays a service as long as its calendar gives no hour for that day.
 * Said twice it changes nothing, so the page can do it to a file from before.
 */
export function sortDays(events) {
  const at = e => `${e.source}|${day(e)}`, timed = new Set(events.filter(e => e.kind === 'service' && !e.allDay).map(at));
  return events.map(e => {
    if (e.kind !== 'service' || !e.allDay || !oneDay(e)) return e; const t = plain(e.title); if (HELD.test(t) || DOING.test(t)) return e;
    return !timed.has(at(e)) && !AROUND.test(t) && (GREAT.test(t) || own(t, e.source)) ? e : { ...e, kind: 'day' };
  });
}
