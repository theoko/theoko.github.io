// "Calories in a banana", "πόσες θερμίδες έχει ένα αυγό", "protein in 200 g of chicken breast", "foods high in iron", "διατροφική αξία μπανάνας": what is in a food. No DOM and no network here.
// The numbers are in data/foods/index.json, from the USDA's FoodData Central. The foods and their entries are in food-list.js. Any other food goes to nutrition.js, which reads the table of its page on Wikipedia.
import { fold } from './figures.js'; import { FOODS, NUTRIENTS } from './food-list.js';

const AT = Object.fromEntries(NUTRIENTS.map((n, i) => [n.key, i])), byKey = Object.fromEntries(FOODS.map(f => [f.key, f])), whole = l => new RegExp(`^(?:${l})$`, 'u'), inside = l => new RegExp(`(?<![\\p{L}\\d])(?:${l})(?![\\p{L}\\d])`, 'u');
const READY = FOODS.map(f => ({ key: f.key, re: f.words.map(whole) })), ALL = 'nutrition(?:al)?(?: (?:facts|values?|info|information|content|data))?|nutrients|macros|διατροφικ(?:η|εσ|α) (?:αξια|πληροφοριεσ|στοιχεια)|θρεπτικ(?:η αξια|α συστατικα)';
const COUNT = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, ενα: 1, ενασ: 1, εναν: 1, μια: 1, δυο: 2, τρια: 3, τρεισ: 3, τεσσερα: 4, τεσσερισ: 4, πεντε: 5 }, DRINK = new Set(['milk', 'milk1', 'skim', 'wine', 'whitewine', 'beer', 'spirits', 'coffee', 'orangejuice']);
/** "A slice of bread", "δυο ποτήρια κρασί": [one, several, one, several in Greek, words in English, words in Greek (folded)]. It counts only for a food whose usual piece is that. */
const BY = [['a slice', 'slices', 'μια φέτα', 'φέτες', 'slices?|pieces?', 'φετ(?:α|εσ)|κομματ(?:ι|ια)'], ['a cup', 'cups', 'ένα φλιτζάνι', 'φλιτζάνια', 'cups?', 'φλιτζαν(?:ι|ια)|φλυτζαν(?:ι|ια)'], ['a glass', 'glasses', 'ένα ποτήρι', 'ποτήρια', 'glass(?:es)?', 'ποτηρ(?:ι|ια|ακι|ακια)'], ['a tablespoon', 'tablespoons', 'μια κουταλιά', 'κουταλιές', 'tablespoons?|tbsps?', 'κουταλι(?:α|εσ)(?: τησ σουπασ| σουπασ)?'], ['a teaspoon', 'teaspoons', 'ένα κουταλάκι', 'κουταλάκια', 'teaspoons?|tsps?', 'κουταλακι(?:α)?(?: του γλυκου| γλυκου)?'], ['a can', 'cans', 'ένα κουτάκι', 'κουτάκια', 'cans?', 'κουτακι(?:α)?'], ['a clove', 'cloves', 'μια σκελίδα', 'σκελίδες', 'cloves?', 'σκελιδ(?:α|εσ)']].map(([one, more, un, plus, en, el]) => ({ one: [one, un], more: [more, plus], re: new RegExp(`^(?:${en}|${el}) (.+)$`, 'u') }));
const servedBy = (f, by) => f.piece && (f.piece.name[0].toLowerCase().includes(by.one[0]) || fold(f.piece.name[1]).includes(fold(by.one[1])) || (by.one[0] === 'a cup' && f.piece.starts === 'cup'));
const FILL = /(?<!\p{L})(?:how many|how much|what|whats|which|is|are|does|do|there|in|of|the|has|have|contain|contains|content|amount|number|per|for|ποσ(?:εσ|η|α|ο|ουσ)|τι|εχει|εχουν|περιεχει|περιεχουν|υπαρχουν|ειναι|περιεκτικοτητα|σε|στο|στη|στην|στα|στισ|η|ο|το|οι|τα|του|τησ|των|ανα|απο|για|και)(?!\p{L})/gu;

/** What is asked: { el, nutrient, key, grams, count }, { el, nutrient, rank: 'most' | 'least' }, or null. nutrient is 'all' for everything at once. */
export function foods(query) {
  let s = fold(String(query).normalize('NFC')).replace(/(\d)[.,](?=\d)/g, '$1.').replace(/['’]s(?![a-z])/g, 's').replace(/[?;!,:"“”«»()\u037e]+|\.(?!\d)/gu, ' ').replace(/\s+/g, ' ').trim(); if (s.length < 6 || s.length > 80) return null; const el = /[α-ω]/.test(s), i = el ? 1 : 0;
  const asked = [...NUTRIENTS].sort((a, b) => b.words[i].length - a.words[i].length).filter(n => inside(n.words[i]).test(s)), every = inside(ALL).test(s); if (!asked.length && !every) return null;
  for (const n of asked) {
    const w = `(?:${n.words[i]})`, few = '(?:low|fewest|lowest|least)', most = el ? `^(?:(?:οι |τα |ποιεσ |ποια |καλυτερεσ )*(?:τροφεσ|τροφιμα|φαγητα) (?:ειναι )?(?:(?:με|που εχουν|εχουν|περιεχουν|που περιεχουν|πλουσι(?:εσ|α) σε|υψηλ(?:εσ|α|ησ) σε|υψηλησ περιεκτικοτητασ σε) )(?:(?:τη |την |τα |το |τισ )?(?:πολλ(?:η|α|εσ|υ)|πολυ|υψηλ(?:η|α|ο)|αρκετ(?:η|α)|περισσοτερ(?:η|α|εσ|ο)) )?${w}|(?:οι )?(?:καλυτερεσ |φυσικεσ )?πηγεσ ${w})$`
      : `^(?:(?:what |which |the |top |best |some |healthy )*(?:foods?|food sources?|sources) (?:that )?(?:are |is )?(?:high|rich|highest|richest) in ${w}|(?:what |which )?foods? (?:with|that have|have|has|contains?|that contain) (?:the )?(?:most|highest|lots of|a lot of|high|more) ${w}|(?:high|rich)(?: in)? ${w} foods?|${w}[- ]rich foods?|(?:the |best |good |natural |food )*sources? of ${w})$`;
    const least = el ? `^(?:οι |τα )*(?:τροφεσ|τροφιμα|φαγητα) (?:με|που εχουν) (?:(?:λιγ(?:εσ|α|η|ο)|χαμηλ(?:α|η|εσ)|λιγοτερ(?:εσ|α|η)|τισ λιγοτερεσ) )${w}$` : `^(?:(?:what |which |the |best )*foods? (?:that are |are )?low in ${w}|(?:the )?${few}[- ]${w} foods?|foods? with (?:the )?(?:few|fewest|low|least) ${w})$`;
    if (new RegExp(most, 'u').test(s)) return { el, nutrient: n.key, rank: 'most' }; if (new RegExp(least, 'u').test(s)) return { el, nutrient: n.key, rank: 'least' };
    // “Sugar beet” and “salt cod” are things of their own, “sugar in beetroot” is a question.
    if (!el && /^(?:sugar|salt|fat|iron|zinc) (?!in |of |content )/.test(s)) continue;
    const v = pick(s.replace(inside(n.words[i]), ' ')); if (v) return { el, nutrient: n.key, ...v };
  }
  const v = every && pick(s.replace(inside(ALL), ' ')); return v ? { el, nutrient: 'all', ...v } : null;
  function pick(rest) {
    let grams = null, count = null; const m = /(?<![\d.])(\d+(?:\.\d+)?) ?(kg|kilos?|κιλ(?:ο|α)|g|gr|grams?|γρ|γραμμαρια|oz|ounces?|lbs?|pounds?)(?!\p{L})/u.exec(rest); if (m) { grams = +m[1] * (/^k|^κ/.test(m[2]) ? 1000 : /^o/.test(m[2]) ? 28.35 : /^l|^p/.test(m[2]) ? 453.6 : 1); if (!(grams > 0 && grams <= 5000)) return null; rest = rest.replace(m[0], ' '); }
    const clean = t => t.replace(FILL, ' ').replace(/\s+/g, ' ').trim(), find = t => READY.find(f => f.re[i].test(t) || f.re[1 - i].test(t))?.key; let t = clean(rest), key = find(t);
    if (!key && !m) { const c = /^(\d{1,2}|[a-zα-ω]+) (.+)$/.exec(t); if (c && (COUNT[c[1]] || /^\d+$/.test(c[1])) && (key = find(c[2]))) { count = COUNT[c[1]] || +c[1]; if (!count) return null; } }
    if (!key && !m) { const c = /^(\d{1,2}|[a-zα-ω]+) (.+)$/.exec(t), n = c && (COUNT[c[1]] || (/^\d+$/.test(c[1]) ? +c[1] : 0)), said = n ? c[2] : t; for (const by of BY) { const of = by.re.exec(said)?.[1], k = of && find(of); if (k && servedBy(byKey[k], by)) return { key: k, grams, count: n || 1, by: by.one[0] }; } }
    return key ? { key, grams, count } : null;
  }
}
const digits = (v, d, el) => v.toLocaleString(el ? 'el-GR' : 'en-US', { maximumFractionDigits: v >= 100 ? 0 : v > 0 && v < .1 && d ? 2 : d }), unitIn = (u, el) => (el ? { g: 'γρ.', mg: 'mg', kcal: 'θερμίδες', 'µg': 'µg' }[u] : u === 'kcal' ? 'kcal' : u);
/** An amount with its unit, such as “12.2 g” or “89 kcal”. */
export const amount = (n, v, el) => { const d = digits(v, n.digits, el); return `${d} ${el && n.unit === 'kcal' && d === '1' ? 'θερμίδα' : unitIn(n.unit, el)}`; };

/** What the card shows for one food: { ask, answer, per, lines, entry, id }, or null when the table has no number for it. */
export function answerFood(q, data) {
  const x = data.of[q.key], f = byKey[q.key]; if (!x) return null; const { el } = q, t = p => p[el ? 1 : 0], n = NUTRIENTS[AT[q.nutrient] ?? 0], per = x.n[AT[n.key]]; if (per === null || per === undefined) return null;
  const by = x.piece && BY.find(b => b.one[0] === q.by), many = (q.count > 1 || by) && x.piece ? q.count : 0, grams = q.grams || (many ? many * x.piece : 100), g = v => `${digits(v, 1, el)} ${el ? 'γρ.' : 'g'}`, of = (key, w = grams) => { const v = x.n[AT[key]]; return v === null || v === undefined ? '' : amount(NUTRIENTS[AT[key]], v * w / 100, el); }, name = t(f.name);
  const lines = [], stop = s => (s.endsWith('.') ? s : `${s}.`), low = s => s[0].toLowerCase() + s.slice(1), part = key => { const v = of(key); return v && `${low(t(NUTRIENTS[AT[key]].name))} ${v}`; };
  if (x.piece && !many) lines.push(stop(`${t(f.piece.name)} (${g(x.piece)}): ${amount(n, per * x.piece / 100, el)}`));
  if (grams !== 100) lines.push(stop(t([`In 100 g: ${amount(n, per, el)}`, `Στα 100 γρ.: ${amount(n, per, el)}`])));
  const main = ['kcal', 'protein', 'fat', 'carbs'].filter(k => k !== n.key).map(part).filter(Boolean).join(', '), sides = ['fibre', 'sugar', 'sat', 'cholesterol'].filter(k => k !== n.key && !/^0 /.test(of(k) || '0 ')).map(part).join(', '), up = s => s && stop(s[0].toUpperCase() + s.slice(1));
  lines.push(up(main)); if (n.key === 'kcal') lines.push(up(sides));
  if (n.key === 'sodium') lines.push(t([`That is ${g(per * grams / 100 * 2.5 / 1000)} of salt.`, `Είναι ${g(per * grams / 100 * 2.5 / 1000)} αλάτι.`]));
  if (q.nutrient === 'all') lines.push(up(['sodium', 'potassium', 'calcium', 'iron', 'magnesium', 'zinc', 'c', 'd', 'b12', 'a'].filter(k => !/^0 /.test(of(k) || '0 ')).map(part).join(', ')));
  return { ask: `${name}: ${q.nutrient === 'all' ? t(['what is in it', 'διατροφική αξία']) : low(t(n.name))}`, answer: amount(n, per * grams / 100, el), per: by ? (q.count > 1 ? t([`in ${q.count} ${by.more[0]} (${g(grams)})`, `σε ${q.count} ${by.more[1]} (${g(grams)})`]) : t([`in ${by.one[0]} (${g(grams)})`, `σε ${by.one[1]} (${g(grams)})`])) : many ? t([`in ${many} (${g(grams)})`, `σε ${many} (${g(grams)})`]) : t([`in ${g(grams)}`, `στα ${g(grams)}`]), lines: lines.filter(Boolean), entry: x.entry, id: x.id };
}
/** The ten foods with the most or the least of something, in 100 g: { ask, list: [{ key, name, text }] }. */
export function rankFoods(q, data, top = 10) {
  const { el } = q, t = p => p[el ? 1 : 0], n = NUTRIENTS[AT[q.nutrient]], all = FOODS.filter(f => data.of[f.key] && Number.isFinite(data.of[f.key].n[AT[n.key]]) && !(q.rank === 'least' && DRINK.has(f.key))).map(f => ({ key: f.key, name: t(f.name), v: data.of[f.key].n[AT[n.key]] })).sort((a, b) => (q.rank === 'least' ? a.v - b.v : b.v - a.v));
  const what = t(n.name).toLowerCase().replace(/^vitamin (\w+)$/, (_, x) => `vitamin ${x.toUpperCase()}`); return { ask: q.rank === 'least' ? t([`The least ${what} in 100 g`, `${t(n.name)} στα 100 γρ., οι τροφές με τη μικρότερη ποσότητα`]) : t([`The most ${what} in 100 g`, `${t(n.name)} στα 100 γρ., οι τροφές με τη μεγαλύτερη ποσότητα`]), list: all.slice(0, top).map(x => ({ key: x.key, name: x.name, text: amount(n, x.v, el) })), of: all.length };
}
