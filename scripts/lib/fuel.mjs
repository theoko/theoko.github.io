// What a car and a boiler burn, by country and week, from the “Prices with taxes” sheet of the Weekly Oil Bulletin's price history. No network here.
// The sheet has a row for every Monday and a column for every price, with names such as GR_price_with_tax_euro95, in euros for 1,000 litres.
import { dayOfSerial } from './sheet.mjs';

const FUELS = [['e95', /^euro.*95|^super.*95/], ['diesel', /^(?:automotive_)?diesel|^automotive_gas/], ['heating', /^heating/], ['lpg', /^lpg/]], PLACE = { EL: 'GR', EU27_2020: 'EU' };
/** The day of a row: a number of Excel, “2026-12-14” or “14/12/2026”. */
const dayOf = x => { if (typeof x === 'number') return dayOfSerial(x); const s = String(x ?? '').trim(), a = /^(\d{4})-(\d\d)-(\d\d)/.exec(s), b = /^(\d{1,2})[/.](\d{1,2})[/.](\d{4})/.exec(s), d = a ? `${a[1]}-${a[2]}-${a[3]}` : b ? `${b[3]}-${b[2].padStart(2, '0')}-${b[1].padStart(2, '0')}` : ''; return d && !Number.isNaN(Date.parse(d)) ? d : ''; };
/**
 * { weeks, of: { GR: { e95: […] } }, high: { GR: { e95: [price, day] } } } from the rows of the sheet. Prices are for one litre, null where a country gave none, the oldest week first.
 * keep: how many weeks. high looks at all of them.
 */
export function fuelTable(rows, keep = 157) {
  const named = r => (r || []).map((x, i) => { const m = /^([A-Z][A-Z\d_]*?)_price_with_tax_(.+)$/i.exec(String(x ?? '').trim()), fuel = m && FUELS.find(([, re]) => re.test(m[2].toLowerCase()))?.[0], place = m && (PLACE[m[1].toUpperCase()] || m[1].toUpperCase()); return fuel && /^[A-Z]{2}$/.test(place) ? { i, place, fuel } : null; }).filter(Boolean);
  const head = rows.findIndex(r => named(r).length > 40); if (head < 0) throw Error('no row with the names of the prices'); const cols = named(rows[head]), first = Math.max(0, (rows[head] || []).findIndex(x => /date/i.test(String(x ?? '')))), at = new Map();
  for (const r of rows.slice(head + 1)) { const day = dayOf(r[first]); if (day) at.set(day, r); }
  const all = [...at.keys()].sort(), weeks = all.slice(-keep), price = (day, i) => { const x = at.get(day)[i], v = typeof x === 'number' ? x : parseFloat(String(x ?? '').replace(/,(?=\d{3}\b)/g, '')); return v >= 200 && v <= 6000 ? Math.round(v) / 1000 : null; }, of = {}, high = {};
  for (const { i, place, fuel } of cols) { const l = weeks.map(d => price(d, i)); if (!l.some(v => v)) continue; (of[place] ||= {})[fuel] = l; let top = null; for (const d of all) { const v = price(d, i); if (v && (!top || v > top[0])) top = [v, d]; } (high[place] ||= {})[fuel] = top; }
  return { weeks, since: all[0], of, high };
}
/** What is wrong with a table, or an empty text. today: “2026-12-24”. */
export function wrongFuel(d, today, old = null) {
  const last = d.weeks.at(-1), names = Object.keys(d.of), now = f => names.filter(p => d.of[p][f]?.at(-1)).length; if (!last || last > today) return `the last week is ${last}`; if (old && last < old.weeks.at(-1)) return `it ends on ${last}, before the one that is here`;
  if (Date.parse(today) - Date.parse(last) > 60 * 864e5) return `it ends on ${last}`; if (d.weeks.length < 100) return `only ${d.weeks.length} weeks`; if (!d.of.GR?.e95 || !d.of.EU?.e95) return 'Greece or the European Union is missing'; if (now('e95') < 20 || now('diesel') < 20) return `only ${now('e95')} places with petrol in the last week`; return '';
}
