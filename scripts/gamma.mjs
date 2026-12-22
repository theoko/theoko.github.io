// Writes one reading of the open BTC and ETH options a day to data/gamma/index.json: price, net gamma, walls and the price where gamma changes sign.
// Usage: node scripts/gamma.mjs [--out data/gamma]
import fs from 'node:fs'; import path from 'node:path'; import { parseArgs } from 'node:util';
import { chain, gammaByStrike, gammaProfile } from '../assets/lib/deribit.js';
import { addDay, reading, CURRENCIES } from '../0dte/history.js';
const { values: a } = parseArgs({ options: { out: { type: 'string', default: 'data/gamma' } } }), file = path.join(a.out, 'index.json');
const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { days: {} }, days = { ...old.days }, date = new Date().toISOString().slice(0, 10); let failed = 0;
for (const cur of CURRENCIES) {
  try { const b = await chain(cur), g = gammaByStrike(b.rows, b.spot, b.at); if (b.rows.length < 100) throw Error(`only ${b.rows.length} options`); const row = reading(date, b.spot, g, gammaProfile(b.rows, b.spot, b.at).flip); days[cur] = addDay(days[cur] || [], row); console.log(cur, b.rows.length, 'options', row.join(' '), `${days[cur].length} days`); }
  catch (e) { failed++; console.log(`${cur}: ${e.message}`); }
}
if (JSON.stringify(days) !== JSON.stringify(old.days)) { fs.mkdirSync(a.out, { recursive: true }); fs.writeFileSync(file, JSON.stringify({ updated: new Date().toISOString().slice(0, 16) + 'Z', days })); }
if (failed === CURRENCIES.length) process.exit(1);
