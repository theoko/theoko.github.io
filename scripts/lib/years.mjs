// Which year of a public index to ask for around New Year. No network.

/** The years of lobbying reports that are being posted on a day, the busiest first. A report belongs to the quarter it covers, so what is posted in January is mostly about the year before: its last quarter is due on January 20. */
export function lobbyYears(today) { const y = +today.slice(0, 4), m = +today.slice(5, 7); return m <= 2 ? [y - 1, y] : [y]; }

/** Whether the House index of a year may be missing without anything being wrong. The file of a new year is there once the first report of that year is, so in January its absence only means that there is none yet. */
export const mayLack = (year, today, status) => status === 404 && year === +today.slice(0, 4) && today.slice(5, 7) === '01';
