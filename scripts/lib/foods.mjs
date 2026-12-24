// What is in a food, from the CSV files of the USDA's FoodData Central: food.csv (the entries), food_nutrient.csv (one row for each number) and food_portion.csv (what a piece weighs). No network here.
import { createHash } from 'node:crypto';
import { csvObjects } from '../../assets/lib/csv.js'; import { FOODS, NUTRIENTS } from '../../tsearch/food-list.js';

/** The same as long as the list asks for the same entries, pieces and nutrients. */
export const signOf = (list = FOODS) => createHash('sha256').update(JSON.stringify([list.map(f => [f.key, f.entry, f.piece?.starts]), NUTRIENTS.map(n => n.ids)])).digest('hex').slice(0, 12);

/** { of: { banana: { entry, id, n: […], piece } }, missing: [] }. n has the amount in 100 g for each of NUTRIENTS, null where the entry gives none; piece is the weight of one in grams. */
export function foodTable({ food, nutrient, portion }, list = FOODS) {
  const entries = csvObjects(food).filter(f => f.fdc_id && f.description).map(f => ({ id: f.fdc_id, name: f.description.trim() })).sort((a, b) => a.name.length - b.name.length || +a.id - +b.id), of = {}, missing = [], byId = new Map();
  // An entry can have more behind its name, such as who gets it for free, so the shortest name that begins that way is the plain one.
  for (const f of list) { let hit = null; for (const start of f.entry) if ((hit = entries.find(e => e.name === start) || entries.find(e => e.name.startsWith(start)))) break; if (!hit) { missing.push(f.key); continue; } of[f.key] = { entry: hit.name, id: +hit.id, n: NUTRIENTS.map(() => null) }; byId.set(hit.id, [...(byId.get(hit.id) || []), of[f.key]]); }
  // More than half a million rows: they are cut by hand, and only the ones that count are looked at.
  let from = nutrient.indexOf('\n') + 1; const cells = line => line.replace(/\r$/, '').split(',').map(c => c.replace(/^"|"$/g, '')), head = cells(nutrient.slice(0, from - 1).replace(/^\uFEFF/, '')), [who, what, much] = ['fdc_id', 'nutrient_id', 'amount'].map(c => head.indexOf(c)); if (Math.min(who, what, much) < 0) throw Error('food_nutrient.csv has other columns');
  const at = new Map(NUTRIENTS.flatMap((n, i) => n.ids.map((id, order) => [String(id), [i, order]]))), order = new Map();
  while (from < nutrient.length) {
    let end = nutrient.indexOf('\n', from); if (end < 0) end = nutrient.length; const c = cells(nutrient.slice(from, end)); from = end + 1; const foods = byId.get(c[who]), n = foods && at.get(c[what]), v = n && c[much] !== '' ? +c[much] : NaN; if (!Number.isFinite(v) || v < 0) continue;
    for (const f of foods) { const key = `${f.id} ${n[0]}`; if (order.has(key) && order.get(key) <= n[1]) continue; order.set(key, n[1]); f.n[n[0]] = v; }
  }
  const pieces = csvObjects(portion); for (const f of list) if (f.piece && of[f.key]) { const id = String(of[f.key].id), p = pieces.find(x => x.fdc_id === id && +x.amount === 1 && +x.gram_weight > 0 && [x.modifier, x.portion_description].some(t => (t || '').trim().toLowerCase().startsWith(f.piece.starts.toLowerCase()))); if (p) of[f.key].piece = +p.gram_weight; }
  return { of, missing };
}

/** Why a table cannot be right, or an empty text. */
export function wrongFoods({ of, missing }, list = FOODS) {
  if (missing.length > list.length / 10) return `${missing.length} of ${list.length} foods were not found`; const i = Object.fromEntries(NUTRIENTS.map((n, k) => [n.key, k])), drink = new Set(['wine', 'whitewine', 'beer', 'spirits']);
  for (const [key, { n }] of Object.entries(of)) {
    const [kcal, p, f, c] = ['kcal', 'protein', 'fat', 'carbs'].map(k => n[i[k]]); if (kcal === null || kcal > 910) return `the calories of ${key}`; if ([p, f, c].some(v => v === null)) return `protein, fat or carbohydrates of ${key}`; if (p + f + c > 102) return `more than 100 g in 100 g of ${key}`;
    // 4, 9 and 4 kcal for a gram: far from the number of the entry means that two numbers were mixed up.
    const sum = 4 * p + 9 * f + 4 * c; if (!drink.has(key) && Math.abs(sum - kcal) > Math.max(30, kcal * .3)) return `the calories of ${key} do not fit what is in it`;
  }
  return '';
}
