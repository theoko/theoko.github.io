#!/usr/bin/env node
// Writes to data/goods/index.json what gold, oil, gas, coffee, wheat and about thirty other goods cost on the world market in every month from 1960.
// From the Commodity Price Data (“Pink Sheet”) of the World Bank, CC BY 4.0: https://www.worldbank.org/en/research/commodity-markets
// The address of the file changes every year, so the page is read for it. A month comes out in the first days of the next one. Usage: node scripts/goods.mjs [--out data/goods] [--now]
import fs from 'node:fs'; import path from 'node:path'; import { parseArgs } from 'node:util';
import { Net } from './lib/net.mjs'; import { workbook } from './lib/sheet.mjs'; import { goodsDue, goodsTable, wrongGoods } from './lib/goods.mjs'; import { dayOf } from '../assets/lib/day.js';
const { values: a } = parseArgs({ options: { out: { type: 'string', default: 'data/goods' }, now: { type: 'boolean', default: false } } }), file = path.join(a.out, 'index.json'), old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null, today = dayOf(new Date(), 'America/New_York');
const PAGE = 'https://www.worldbank.org/en/research/commodity-markets', LAST = 'https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Historical-Data-Monthly.xlsx';
if (old && !a.now && !goodsDue(old.to, today)) console.log(`the prices of ${old.to} are the newest there are`);
else try {
  const net = new Net({ retries: 2, timeout: 90000 }), page = await net.get(PAGE), url = (page.ok && /https:\/\/thedocs\.worldbank\.org\/[\w./-]+\/CMO-Historical-Data-Monthly\.xlsx/.exec(String(page.body))?.[0]) || LAST, r = await net.get(url, { binary: true }); if (!r.ok) throw Error(`the World Bank: ${r.error || r.status}`);
  const book = workbook(r.body), sheet = book.names.find(n => /^monthly prices/i.test(n)); if (!sheet) throw Error(`no sheet with the prices among ${book.names.length}`);
  const next = goodsTable(book.rows(sheet), console.log), wrong = wrongGoods(next, today, old); if (wrong) throw Error(wrong); console.log(`${next.from} to ${next.to}, ${Object.keys(next.of).length} goods`);
  const { updated, ...was } = old || {}; if (JSON.stringify(next) !== JSON.stringify(was)) { fs.mkdirSync(a.out, { recursive: true }); fs.writeFileSync(file, JSON.stringify({ updated: new Date().toISOString().slice(0, 16) + 'Z', ...next }) + '\n'); }
} catch (e) { console.log('goods:', e.message); process.exitCode = 1; }
