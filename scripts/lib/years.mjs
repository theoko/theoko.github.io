// Which year of a public index to ask for around New Year. No network.
import fs from 'node:fs'; import path from 'node:path';

/** The years of lobbying reports that are being posted on a day, the busiest first. A report belongs to the quarter it covers, so what is posted in January is mostly about the year before: its last quarter is due on January 20. */
export function lobbyYears(today) { const y = +today.slice(0, 4), m = +today.slice(5, 7); return m <= 2 ? [y - 1, y] : [y]; }

/** Whether the House index of a year may be missing without anything being wrong. The file of a new year is there once the first report of that year is, so in January its absence only means that there is none yet. */
export const mayLack = (year, today, status) => status === 404 && year === +today.slice(0, 4) && today.slice(5, 7) === '01';

/** Puts an empty file for this year and the next where there is none yet. A page asks for the reports of every year that its chart touches, and the new year begins before the first report of it is there. name: a year to its file. Returns the years it wrote. */
export function yearsAhead(dir, today, name, empty) {
  const y = +today.slice(0, 4), out = [y, y + 1].filter(x => !fs.existsSync(path.join(dir, name(x))));
  if (out.length) fs.mkdirSync(dir, { recursive: true }); for (const x of out) fs.writeFileSync(path.join(dir, name(x)), JSON.stringify(empty) + '\n'); return out;
}
