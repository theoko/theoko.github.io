// "calories in a banana", "πόση πρωτεΐνη έχει το αυγό": reads which food a search asks about and which part of it, and reads the table that Wikipedia keeps on the page of a food. No DOM and no network here, so tests can import it.
import { fold } from './text.js';

/** What a food can be asked for. keys: how the table of Wikipedia calls it, en and el: how people do. */
export const PARTS = {
  energy: { keys: ['kj', 'kcal'], en: 'calories|calorie|k?cals?|kilocalories|kilojoules', el: 'θερμιδεσ', label: ['Calories', 'Θερμίδες'] },
  protein: { keys: ['protein'], en: 'proteins?', el: 'πρωτει?νη|πρωτει?νεσ', label: ['Protein', 'Πρωτεΐνη'] }, fat: { keys: ['fat'], en: 'fats?', el: 'λιπαρα|λιποσ', label: ['Fat', 'Λιπαρά'] },
  satfat: { keys: ['satfat'], en: 'saturated fats?', el: 'κορεσμενα(?: λιπαρα)?', label: ['Saturated fat', 'Κορεσμένα λιπαρά'] }, carbs: { keys: ['carbs'], en: 'carbs?|carbohydrates?', el: 'υδατανθρακεσ', label: ['Carbohydrates', 'Υδατάνθρακες'] },
  sugars: { keys: ['sugars'], en: 'sugars?', el: 'ζαχαρη|σακχαρα|ζαχαρα', label: ['Sugars', 'Σάκχαρα'] }, fiber: { keys: ['fiber', 'fibre'], en: 'fib(?:er|re)s?|dietary fib(?:er|re)', el: '(?:φυτικεσ )?ινεσ', label: ['Fibre', 'Φυτικές ίνες'] },
  water: { keys: ['water'], en: 'water', el: 'νερο', label: ['Water', 'Νερό'], shy: 1 }, sodium: { keys: ['sodium_mg'], en: 'sodium', el: 'νατριο', label: ['Sodium', 'Νάτριο'] },
  potassium: { keys: ['potassium_mg'], en: 'potassium', el: 'καλιο', label: ['Potassium', 'Κάλιο'] }, calcium: { keys: ['calcium_mg'], en: 'calcium', el: 'ασβεστιο', label: ['Calcium', 'Ασβέστιο'] }, iron: { keys: ['iron_mg'], en: 'iron', el: 'σιδηροσ?', label: ['Iron', 'Σίδηρος'] },
  magnesium: { keys: ['magnesium_mg'], en: 'magnesium', el: 'μαγνησιο', label: ['Magnesium', 'Μαγνήσιο'] }, zinc: { keys: ['zinc_mg'], en: 'zinc', el: 'ψευδαργυροσ?', label: ['Zinc', 'Ψευδάργυρος'] },
  ...Object.fromEntries([['a', 'vita_ug'], ['b6', 'vitb6_mg'], ['b12', 'vitb12_ug'], ['c', 'vitc_mg'], ['d', 'vitd_ug'], ['e', 'vite_mg'], ['k', 'vitk_ug']].map(([v, key]) => [`vit${v}`, { keys: [key], en: `vitamin ${v.replace(/(?<=b)(?=\d)/, '[ -]?')}`, el: `βιταμινη ${{ a: '[aα]', e: '[eε]', k: '[kκ]', b6: '[bβ] ?6', b12: '[bβ] ?12' }[v] || v}`, label: [`Vitamin ${v.toUpperCase()}`, `Βιταμίνη ${v.toUpperCase()}`] }])),
};
const any = x => Object.values(PARTS).map(p => p[x]).sort((a, b) => b.length - a.length).join('|'), partOf = (w, x) => Object.keys(PARTS).find(k => new RegExp(`^(?:${PARTS[k][x]})$`).test(w));
const EN = `(${any('en')})`, EL = `(${any('el')})`, F = '(.{2,50}?)', G = '(?:grams of |milligrams of |mg of |γραμμαρια )?', FACTS = '(?:nutrition(?:al)?(?: facts?| values?| info(?:rmation)?| content)|nutrition|macros)';
/** [what to match, which group is the part, which the food, whether the words are certain to be about food]. */
const RULES = [
  [`how (?:many|much) ${G}${EN} (?:is |are |do you get |will i get )?(?:there )?(?:in|on|from) ${F}`, 1, 2, 1], [`how (?:many|much) ${G}${EN} (?:does|do|has|have) ${F}(?: have| contain| has| contains)?`, 1, 2, 1], [`how (?:many|much) ${EN} ${F} (?:has|have|contains?)`, 1, 2, 1],
  [`(?:what (?:is|are) )?(?:the )?${EN}(?: content| count| amount)? (?:in|of|for|per) ${F}`, 1, 2, 0], [`${F} ${EN}(?: content| count)?`, 2, 1, 0], [`(calories) ${F}`, 1, 2, -1], [`(?:what (?:is|are) )?(?:the )?${FACTS} (?:of|for|in) ${F}`, 0, 1, 1], [`${F} ${FACTS}`, 0, 1, 0],
  [`ποσ(?:εσ|η|α|ο|ουσ|οι) ${G}${EL} (?:εχει|εχουν|περιεχει|περιεχουν|υπαρχουν σε|δινει|δινουν) ${F}`, 1, 2, 1], [`(?:οι |η |τα |ο |το )?${EL} (?:που εχει |σε |στ(?:ο|η|ην|ον|α|ισ|ουσ) |του |τησ |των |για )?${F}`, 1, 2, 0], [`(?:ποια ειναι η )?(?:διατροφικη αξια|θρεπτικη αξια|διατροφικα στοιχεια) ${F}`, 0, 1, 1],
].map(([s, part, food, sure]) => [new RegExp(`^${s}$`, 'd'), part, food, sure]);
const LEAD = /^(?:(?:the|an?|one|some|my|raw|fresh|plain|boiled|cooked|medium|large|small|whole|slice of|piece of|cup of|glass of|bowl of|can of|serving of|ενα|ενασ|ενοσ|μιασ?|το|τα|την?|η|οι|ο|τουσ|τισ|του|τησ|των|σε|στ(?:ο|η|ην|ον|α|ισ|ουσ)|\d{1,2}|μετρι(?:α|ο)|μεγαλη|μεγαλο|μικρη|μικρο|φετα|κομματι|ποτηρι|φλιτζανι|κουτι|μεριδα)(?=\s)\s+)+/;
const WEIGHT = /^(\d+(?:[.,]\d+)?) ?(kg|kilos?|kilograms?|κιλ(?:α|ο)|g|gr|gms?|grams?|γρ|γραμμαρια|oz|ounces?|lbs?|pounds?)\.? (?:of |απο )?/, GRAMS = w => (/^(?:k|κ)/.test(w) ? 1000 : /^o/.test(w) ? 28.349523 : /^(?:l|p)/.test(w) ? 453.59237 : 1);
/** { part, food, grams, sure } for a search about what a food has in it, or null. The food is as it was typed. sure: the words can mean nothing else. */
export function nutrition(query) {
  const q = String(query).normalize('NFC').trim().replace(/\s+/g, ' ').replace(/[?;.!\s]+$/u, ''), f = fold(q); if (q.length > 90 || f.length !== q.length) return null;
  for (const [re, at, who, sure] of RULES) {
    const m = re.exec(f); if (!m) continue; const part = at ? partOf(m[at], 'en') || partOf(m[at], 'el') : 'energy'; if (!part || (PARTS[part].shy && sure !== 1)) continue;
    let from = m.indices[who][0], s = m[who], w, grams = 0; const cut = n => { from += n; s = s.slice(n); }; for (let i = 0; i < 2; i++) { if ((w = WEIGHT.exec(s))) { grams = +w[1].replace(',', '.') * GRAMS(w[2]); cut(w[0].length); } if ((w = LEAD.exec(s + ' '))) cut(Math.min(w[0].length, s.length)); }
    if (s.length < 2 || /^(?:day|a day|week|burn(?:ed|t)?.*|food|foods|it|this|that|me|need|per day|men|women|man|woman|weight.*|muscle.*|bodybuilding|diet|loss|counter|calculator|deficit|chart|list|powder|τροφιμα|τροφεσ|την ημερα|ημερησιωσ)$/.test(s) || /(?:^| )(?:i|should|need|burn(?:ed)?|burning|lose|per day|a day|daily|high|low|best|without)(?: |$)/.test(s)) return null;
    return { part, food: q.slice(from, from + s.length), grams, sure: sure === 1 || (!sure && part === 'energy') };
  }
  return null;
}

/** The names under which Wikipedia may have a page about this food: those of the index first. */
export function titles(food, own = []) { const n = food[0].toUpperCase() + food.slice(1), latin = !/\p{Script=Greek}/u.test(food); return [...new Set([...own, ...own.map(t => `${t.replace(/ \([^)]*\)$/, '')} as food`), ...(latin ? [n, `${n} as food`, `${n} (fruit)`, `${n} (food)`] : [])])].slice(0, 8); }

const bare = s => s.replace(/<!--[\s\S]*?-->/g, '').replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/gi, '').replace(/\{\{\s*(?:convert|cvt)\s*\|([^|{}]*)\|([^|{}]*)[^{}]*\}\}/gi, '$1 $2').replace(/\{\{[^{}]*\}\}/g, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/<[^>]+>|'{2,}/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
/** The first table of nutrients of a page as a Map from its keys, in small letters, to the text beside them, or null. */
export function table(text = '') {
  const at = /\{\{\s*(?:infobox[ _])?(?:nutritional[ _]?value|nutrition(?:al)?[ _]?(?:facts?|information))\s*(?=[|\n]|<!--)/i.exec(text); if (!at) return null; const out = new Map(); let deep = 0, start = -1; const put = end => { if (start < 0) return; const s = text.slice(start, end), i = s.indexOf('='); if (i > 0) out.set(s.slice(0, i).trim().toLowerCase().replace(/ /g, '_'), bare(s.slice(i + 1))); };
  for (let i = at.index; i < text.length; i++) { const two = text.slice(i, i + 2); if (two === '{{' || two === '[[') { deep++; i++; } else if (two === '}}' || two === ']]') { deep--; if (!deep) { put(i); return out; } i++; } else if (text[i] === '|' && deep === 1) { put(i); start = i + 1; } } return null;
}
const number = s => { const m = /\d[\d,]*(?:\.\d+)?|\.\d+/.exec(s || ''); return m ? +m[0].replace(/,/g, '') : null; };
/** What the table says: { name, per, portion, kcal, kj, of(part) }. per: how many grams the numbers are for, 0 when the portion is told in another way. of() gives { v, unit } or null. */
export function read(t) {
  const kj = t.get('kj') || '', inKcal = /kcal/i.test(kj), kcal = inKcal ? number(kj) : t.get('kj') ? (number(kj) ?? NaN) / 4.184 : number(t.get('kcal')), size = t.get('serving_size') || '', g = size ? /(\d+(?:\.\d+)?) ?(?:g|gr|grams?)\b/i.exec(size) : ['', 100];
  const of = part => { if (part === 'energy') return kcal > 0 ? { v: kcal, unit: 'kcal' } : null; for (const k of PARTS[part].keys) { const s = t.get(k), v = number(s); if (v == null) continue; const u = /_(mg|ug)$/.exec(k)?.[1] || /\d\s*(mg|µg|μg|mcg|g)\b/i.exec(s)?.[1] || 'g'; return { v, unit: /^(?:ug|µg|μg|mcg)$/i.test(u) ? 'µg' : u.toLowerCase() }; } return null; };
  return { name: t.get('name') || '', per: g ? +g[1] : 0, portion: size, of };
}
/** 12.56 as "12.6", 0.034 as "0.034", 371.2 as "371". */
export const neat = v => (v >= 100 ? Math.round(v).toLocaleString('en-US') : String(+v.toPrecision(v >= 10 ? 3 : 2)));
/** The first page with a table that knows the part: { title, facts } or null. pages: Map from a title to its text. */
export function found(part, pages) { for (const [title, text] of pages) { const t = table(text), facts = t && read(t); if (facts?.of(part)) return { title, facts }; } return null; }
