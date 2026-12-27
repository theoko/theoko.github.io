// A made-up table for whoever wants to try questions with sums and has no spreadsheet at hand. The same rows every time.
const CITIES = ['Athens', 'Patra', 'Thessaloniki', 'Volos'], DRINKS = [['Latte', 3.5], ['Espresso', 1.8], ['Freddo', 2.9], ['Tea', 2]];
export const NAME = 'Made-up café sales.csv';
/** 180 sales of a café that does not exist, from January to December 2026. */
export function example() {
  let x = 20261227; const pick = n => { x = (x + 0x6d2b79f5) | 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; }, rows = [];
  for (let i = 0; i < 180; i++) { const day = new Date(Date.UTC(2026, 0, 1 + Math.floor((i * 365) / 180) + pick(2))), summer = day.getUTCMonth() > 4 && day.getUTCMonth() < 9, [drink, price] = DRINKS[summer && pick(2) ? 2 : pick(4)], cups = 1 + pick(6); rows.push([day.toISOString().slice(0, 10), CITIES[pick(4)], drink, cups, price.toFixed(2), (cups * price).toFixed(2), pick(9) ? 'yes' : 'no']); }
  return [['Date', 'City', 'Drink', 'Cups', 'Price', 'Total €', 'Paid'], ...rows].map(r => r.join(',')).join('\n') + '\n';
}
