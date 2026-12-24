#!/usr/bin/env node
// Writes to data/foods/index.json what is in 100 g of each food of tsearch/food-list.js: calories, protein, fat, carbohydrates, vitamins and minerals.
// From FoodData Central of the United States Department of Agriculture, Standard Reference legacy release of April 2018. Its data are in the public domain (CC0 1.0): https://fdc.nal.usda.gov/
// The release does not change any more, so it is read only when the list does. Usage: node scripts/foods.mjs [--out data/foods] [--now]
import fs from 'node:fs'; import path from 'node:path'; import { parseArgs } from 'node:util';
import { Net } from './lib/net.mjs'; import { unzip } from './lib/sheet.mjs'; import { foodTable, signOf, wrongFoods } from './lib/foods.mjs';
const { values: a } = parseArgs({ options: { out: { type: 'string', default: 'data/foods' }, now: { type: 'boolean', default: false } } }), file = path.join(a.out, 'index.json'), old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null, sign = signOf();
const RELEASE = 'https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip';
if (old?.sign === sign && !a.now) console.log(`the ${Object.keys(old.of).length} foods are those of the list`);
else try {
  const r = await new Net({ retries: 2, timeout: 120000 }).get(RELEASE, { binary: true }); if (!r.ok) throw Error(`FoodData Central: ${r.error || r.status}`);
  const zip = unzip(r.body), read = name => { const at = zip.names.find(n => n === name || n.endsWith(`/${name}`)); if (!at) throw Error(`no ${name} among ${zip.names.length} files`); return zip(at); };
  const table = foodTable({ food: read('food.csv'), nutrient: read('food_nutrient.csv'), portion: read('food_portion.csv') }), wrong = wrongFoods(table); if (table.missing.length) console.log(`not found: ${table.missing.join(', ')}`); if (wrong) throw Error(wrong);
  fs.mkdirSync(a.out, { recursive: true }); fs.writeFileSync(file, JSON.stringify({ updated: new Date().toISOString().slice(0, 16) + 'Z', release: '2018-04', sign, ...table }) + '\n'); console.log(`${Object.keys(table.of).length} foods`);
} catch (e) { console.log('foods:', e.message); process.exitCode = 1; }
