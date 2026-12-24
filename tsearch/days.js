// Days as "2026-12-24", counted in UTC so that no clock moves them. Small enough for a page that only wants a few of them.
export const DAY = 864e5, utc = s => Date.parse(s + 'T00:00Z'), iso = ms => new Date(ms).toISOString().slice(0, 10), plus = (d, n) => iso(utc(d) + n * DAY), at = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
/** Easter of the Western churches, by the Gregorian computus. */
export function western(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114; return iso(Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1)); }
/** The nth weekday (0 is Sunday) of a month, from the end when n is -1. */
export const nth = (y, m, day, n) => { if (n < 0) { const last = new Date(Date.UTC(y, m, 0)); return iso(last - ((last.getUTCDay() - day + 7) % 7) * DAY); } const first = Date.UTC(y, m - 1, 1); return iso(first + (((day - new Date(first).getUTCDay() + 7) % 7) + 7 * (n - 1)) * DAY); };
