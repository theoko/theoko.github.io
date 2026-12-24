#!/usr/bin/env node
// Writes to data/fuel/index.json what petrol, diesel, heating oil and LPG cost at the pump in each country of the European Union, for every week of the last three years.
// From the Weekly Oil Bulletin of the European Commission, whose content may be used with its source (CC BY 4.0): https://energy.ec.europa.eu/data-and-analysis/weekly-oil-bulletin_en
// The prices of a Monday come out on Thursday, so there is nothing to ask for until ten days after the last one. Usage: node scripts/fuel.mjs [--out data/fuel] [--now]
import fs from 'node:fs'; import path from 'node:path'; import { parseArgs } from 'node:util';
import { Net } from './lib/net.mjs'; import { workbook } from './lib/sheet.mjs'; import { fuelTable, wrongFuel } from './lib/fuel.mjs'; import { dayOf } from '../assets/lib/day.js';
const { values: a } = parseArgs({ options: { out: { type: 'string', default: 'data/fuel' }, now: { type: 'boolean', default: false } } }), file = path.join(a.out, 'index.json'), old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null, today = dayOf(new Date(), 'Europe/Brussels');
const HISTORY = 'https://energy.ec.europa.eu/document/download/906e60ca-8b6a-44e7-8589-652854d2fd3f_en';
if (old && !a.now && Date.parse(today) - Date.parse(old.weeks.at(-1)) < 10 * 864e5) console.log(`the prices of ${old.weeks.at(-1)} are the newest there are`);
else try {
  const r = await new Net({ retries: 2, timeout: 90000 }).get(HISTORY, { binary: true }); if (!r.ok) throw Error(`the European Commission: ${r.error || r.status}`);
  const book = workbook(r.body), sheet = book.names.find(n => /^prices with tax/i.test(n)); if (!sheet) throw Error(`no sheet with the prices among ${book.names.length}`);
  const next = fuelTable(book.rows(sheet)), wrong = wrongFuel(next, today, old); if (wrong) throw Error(wrong); console.log(`${next.weeks.length} weeks to ${next.weeks.at(-1)}, ${Object.keys(next.of).length} places`);
  const { updated, ...was } = old || {}; if (JSON.stringify(next) !== JSON.stringify(was)) { fs.mkdirSync(a.out, { recursive: true }); fs.writeFileSync(file, JSON.stringify({ updated: new Date().toISOString().slice(0, 16) + 'Z', ...next }) + '\n'); }
} catch (e) { console.log('fuel:', e.message); process.exitCode = 1; }
