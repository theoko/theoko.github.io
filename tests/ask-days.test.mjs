// The tools that need no data: Greek name days, the hours of the stock market in New York, public holidays and the planets today.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { AskError, TOOLS, asker } from '../tsearch/ask.js';
const at = iso => { const a = asker(async () => { throw new Error('these tools need no data'); }, () => Date.parse(iso)); return (name, args = {}) => a.run(name, args); };

test('name days: today in Athens, a span with feasts that nobody is named after, and the next one after a day without any', async () => {
  const ask = at('2026-12-23T22:30Z'); assert.match(await ask('greek_name_days'), /2026-12-24: names: Evgenia \/ Ευγενία/, 'after midnight in Athens it is the 24th'); assert.match(await ask('greek_name_days', { from: '2027-10-28' }), /Protection of the Virgin/i);
  const l = await ask('greek_name_days', { from: '2027-01-01', days: 8 }); for (const x of ['2027-01-01: Saint Basil', 'Βασίλης', '2027-01-06: Theophany', '2027-01-07: Saint John']) assert.ok(l.includes(x), x);
});
test('a name: its next days, with Saint George after Easter when April 23 falls into Lent, and an error for a name that is not known', async () => {
  const ask = at('2026-12-24T10:00Z'); assert.match(await ask('greek_name_days', { name: 'Γιώργος', from: '2027-01-01' }), /Monday 2027-05-03: Saint George/); assert.match(await ask('greek_name_days', { name: 'maria' }), /Sunday 2027-08-15/); await assert.rejects(ask('greek_name_days', { name: 'Xyz' }), AskError);
});
test('the market: open, closed after a half day, before the opening, and one day by its date', async () => {
  const now = await at('2026-12-24T16:00Z')('market_hours'); assert.match(now, /are open now, Thursday 2026-12-24 11:00 in New York\.\nToday: 09:30 to 13:00 in New York, a half day, which is 16:30 to 20:00 in Athens/); assert.match(now, /Friday 2026-12-25: Christmas/);
  assert.match(await at('2026-12-24T19:00Z')('market_hours'), /closed now.*\nThe next session is on Monday 2026-12-28: 09:30 to 16:00/); assert.match(await at('2026-12-28T10:00Z')('market_hours', { days: 3 }), /They open today: .*\nNo holiday in the next 3 days\.$/);
  const ask = at('2026-12-24T16:00Z'); assert.equal(await ask('market_hours', { date: '2027-01-01' }), 'Friday 2027-01-01: closed, New Year’s Day.'); assert.match(await ask('market_hours', { date: '2027-03-15' }), /15:30 to 22:00 in Athens/, 'New York changes its clocks two weeks before Athens');
});
test('the page for Claude has an example for every tool', () => { const text = fs.readFileSync(new URL('../tsearch/claude.js', import.meta.url), 'utf8'); for (const t of TOOLS) assert.match(text, new RegExp(`[{ ]${t.name}: \\{`), t.name); });
test('public holidays: the year, the day off for a weekend, long weekends, and a country without rules', async () => {
  const ask = at('2026-12-24T10:00Z'), gr = await ask('public_holidays', { country: 'Greece', year: 2027 }); for (const x of ['Public holidays in Greece, 2027:', '- Monday 2027-03-15: Clean Monday, in private firms only by custom', '- Friday 2027-04-30 to Monday 2027-05-03: 4 days', 'The ministry of labour can move May Day 2027']) assert.ok(gr.includes(x), x);
  assert.match(await ask('public_holidays', { country: 'UK', year: 2027 }), /England and Wales, 2027:[\s\S]*Monday 2027-12-27: Christmas Day, the day off for Saturday 2027-12-25/); assert.match(await ask('public_holidays', { country: 'cy' }), /in Cyprus, 2026:/); await assert.rejects(ask('public_holidays', { country: 'Spain' }), AskError);
});
test('all three stand in the list that an assistant reads', () => { for (const n of ['greek_name_days', 'market_hours', 'public_holidays']) assert.ok(TOOLS.some(t => t.name === n)); });
test('the planets today: all of them by distance, one by its name in both languages, and an error for a name that is none', async () => {
  const ask = at('2026-12-24T10:00Z'), all = await ask('planet_now'); assert.deepEqual([...all.matchAll(/^- (\w+): /gm)].map(m => m[1]), ['Venus', 'Mars', 'Mercury', 'Jupiter', 'Saturn', 'Uranus', 'Neptune']);
  for (const name of ['Mars', 'mars', 'Άρης', 'ο Άρης']) { const l = await ask('planet_now', { name }); for (const x of ['Mars, 2026-12-24 10:00 UTC:', 'From the Earth: 146,000,000 km, light takes 8 min 7 s', 'Nearest to the Earth next: 2027-02-20, at about 101,000,000 km', 'Known moons: 2']) assert.ok(l.includes(x), name + ': ' + x); }
  assert.match(await ask('planet_now', { name: 'the Moon' }), /From the Earth: 357,000 km, light takes 1\.2 seconds/); assert.match(await ask('planet_now', { name: 'Pluto' }), /not worked out here/); await assert.rejects(ask('planet_now', { name: 'Endor' }), AskError);
});
