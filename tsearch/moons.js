// Days that move with the sun and the moon and are not in the church calendar: the seasons, Ramadan, the Jewish feasts and the Lunar New Year. No DOM.
const DAY = 864e5, iso = t => new Date(t).toISOString().slice(0, 10), plus = (d, n) => iso(Date.parse(d + 'T00:00Z') + n * DAY), rad = x => x * Math.PI / 180;

// ---------- the sun ----------
// Jean Meeus, Astronomical Algorithms, chapter 27: the mean moment for the years 1000 to 3000, then the pull of the moon and the planets. Good to about a minute.
const MEAN = [[2451623.80984, 365242.37404, 0.05169, -0.00411, -0.00057], [2451716.56767, 365241.62603, 0.00325, 0.00888, -0.0003], [2451810.21715, 365242.01767, -0.11575, 0.00337, 0.00078], [2451900.05952, 365242.74049, -0.06223, -0.00823, 0.00032]];
const PULL = [[485, 324.96, 1934.136], [203, 337.23, 32964.467], [199, 342.08, 20.186], [182, 27.85, 445267.112], [156, 73.14, 45036.886], [136, 171.52, 22518.443], [77, 222.54, 65928.934], [74, 296.72, 3034.906], [70, 243.58, 9037.513], [58, 119.81, 33718.147], [52, 297.17, 150.678], [50, 21.02, 2281.226], [45, 247.54, 29929.562], [44, 325.15, 31555.956], [29, 60.93, 4443.417], [18, 155.12, 67555.328], [17, 288.79, 4562.452], [16, 198.04, 62894.029], [14, 199.76, 31436.921], [12, 95.39, 14577.848], [12, 287.11, 31931.756], [12, 320.81, 34777.259], [9, 227.73, 1222.114], [8, 15.45, 16859.074]];
/** The moment of an equinox or a solstice in UTC: 0 for March, 1 for June, 2 for September, 3 for December. */
export function turn(year, k) {
  const y = (year - 2000) / 1000, jd = MEAN[k].reduce((s, c, i) => s + c * y ** i, 0), T = (jd - 2451545) / 36525, w = rad(35999.373 * T - 2.47), l = 1 + 0.0334 * Math.cos(w) + 0.0007 * Math.cos(2 * w), s = PULL.reduce((a, [A, B, C]) => a + A * Math.cos(rad(B + C * T)), 0);
  return (jd + 0.00001 * s / l - 2440587.5) * DAY - 69e3; // the clocks run about 69 seconds behind the even time of the formula
}

// ---------- the moon ----------
// The Jewish calendar is reckoned, not watched: days from its first new moon to the new year of `y`, with the four rules that put it off.
function newYear(y) { const m = Math.floor((235 * y - 234) / 19), parts = 12084 + 13753 * m; let d = 29 * m + Math.floor(parts / 25920); if ((3 * (d + 1)) % 7 < 3) d++; return d; }
function roshDay(y) { const [a, b, c] = [newYear(y - 1), newYear(y), newYear(y + 1)]; return b + (c - b === 356 ? 2 : b - a === 382 ? 1 : 0); }
/** Rosh Hashanah in the autumn of a year of our calendar. */
export const rosh = year => iso((roshDay(year + 3761) - 2092590) * DAY);
const passover = year => plus(rosh(year), -163), hanukkah = year => { const long = Math.round((Date.parse(rosh(year + 1)) - Date.parse(rosh(year))) / DAY) % 10 === 5; return plus(rosh(year), 83 + long); };
// Ramadan and the rest by the calendar of Saudi Arabia, which browsers know.
const hijri = (() => { let f; const seen = new Map(); return (month, day) => year => {
  if (f === undefined) { try { f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', month: 'numeric', day: 'numeric' }); if (f.resolvedOptions().calendar !== 'islamic-umalqura') f = null; } catch { f = null; } } if (!f || year < 1980 || year > 2070) return null;
  if (!seen.has(year)) { const m = new Map(); for (let t = Date.UTC(year, 0, 1); new Date(t).getUTCFullYear() === year; t += DAY) { const p = {}; for (const x of f.formatToParts(t)) p[x.type] = x.value; const k = `${p.month}/${p.day}`; m.set(k, [...(m.get(k) || []), iso(t)]); } seen.set(year, m); } return seen.get(year).get(`${month}/${day}`) || null; }; })();
// Browsers reckon the Chinese calendar with formulas that miss by a day when the new moon falls near midnight, in 2027 and 2030 for example, so these are the published dates.
export const LUNAR = { 2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03', 2031: '01-23', 2032: '02-11', 2033: '01-31', 2034: '02-19', 2035: '02-08' };

const SEASON = [['Spring', 'spring', 'ανοιξ(?:η|ησ|εωσ)', 'March 1'], ['Summer', 'summer', 'καλοκαιρι(?:ου)?', 'June 1'], ['Autumn', '(?:autumn|fall)', 'φθινοπωρο(?:υ)?', 'September 1'], ['Winter', 'winter', 'χειμων(?:α|ασ)', 'December 1']], EVE = ['It begins at sunset on the evening before.', 'Αρχίζει με τη δύση του ήλιου το προηγούμενο βράδυ.'], MOON = ['By the calendar of Saudi Arabia. It begins at sunset on the evening before, and where the new moon is watched it can be a day later.', 'Με το ημερολόγιο της Σαουδικής Αραβίας. Αρχίζει με τη δύση του ήλιου το προηγούμενο βράδυ, και όπου παρατηρούν το νέο φεγγάρι μπορεί να είναι μία ημέρα αργότερα.'];
const MET = { 'March 1': '1η Μαρτίου', 'June 1': '1η Ιουνίου', 'September 1': '1η Σεπτεμβρίου', 'December 1': '1η Δεκεμβρίου' };
const local = t => new Date(t).toLocaleDateString('sv'), hour = (t, el) => new Date(t).toLocaleTimeString(el ? 'el-GR' : 'en-US', { hour: 'numeric', minute: '2-digit' });
/** [words in a folded text, the date or the dates in a year, name, what to add] */
export const MOONS = [
  ...SEASON.map(([name, en, el, met], k) => [`(?:(?:the )?(?:first day|start|beginning) of (?:the )?)?${en}|(?:(?:πρωτη μερα|αρχη) (?:του |τησ )?)?${el}`, y => (y > 999 && y < 3001 ? local(turn(y, k)) : null), `The first day of ${name.toLowerCase()}`, (d, el) => { const at = hour(turn(+d.slice(0, 4), k), el); return el ? `Με βάση τον ήλιο, στις ${at} στο ρολόι σου, και βόρεια του ισημερινού. Οι μετεωρολόγοι μετράνε από την ${MET[met]}.` : `By the sun, at ${at} on your clock, and north of the equator. Weather services count from ${met}.`; }]),
  ...[['(?:summer|june) solstice|longest day(?: of the year)?|(?:θερινο|καλοκαιρινο) ηλιοστασιο|μεγαλυτερη μερα του χρονου', 1, 'The June solstice'], ['(?:winter|december) solstice|shortest day(?: of the year)?|χειμερινο ηλιοστασιο|μικροτερη μερα του χρονου', 3, 'The December solstice'], ['(?:spring|vernal|march) equinox|εαρινη ισημερια', 0, 'The March equinox'], ['(?:autumnal|autumn|fall|september) equinox|φθινοπωρινη ισημερια', 2, 'The September equinox']].map(([re, k, name]) => [re, y => (y > 999 && y < 3001 ? local(turn(y, k)) : null), name, (d, el) => { const at = hour(turn(+d.slice(0, 4), k), el); return el ? `Στις ${at} στο ρολόι σου.` : `At ${at} on your clock.`; }]),
  ['ramadan|ramazan|ραμαζανι(?:ου)?|ραμανταν(?:ι)?', hijri(9, 1), 'Ramadan', MOON], ['eid(?: mubarak)?|eid al.?fitr|eid ul.?fitr|end of ramadan|(?:μικρο )?μπαιραμι|τελοσ του ραμαζανιου', hijri(10, 1), 'Eid al-Fitr', MOON], ['eid al.?adha|eid ul.?adha|bakr.?eid|(?:μεγαλο )μπαιραμι|κουρμπαν μπαιραμι', hijri(12, 10), 'Eid al-Adha', MOON], ['(?:islamic|muslim|hijri) new year', hijri(1, 1), 'The Islamic New Year', MOON], ['ashura', hijri(1, 10), 'Ashura', MOON], ['mawlid', hijri(3, 12), 'Mawlid', MOON],
  ['rosh hashan+ah?|jewish new year|ροσ ασανα|εβραικη πρωτοχρονια', rosh, 'Rosh Hashanah', EVE], ['yom kippur|γιομ κιπουρ', y => plus(rosh(y), 9), 'Yom Kippur', EVE], ['sukk?oth?', y => plus(rosh(y), 14), 'Sukkot', EVE], ['c?hanukk?ah?|χανουκα', hanukkah, 'Hanukkah', EVE], ['purim|πουριμ', y => plus(passover(y), -30), 'Purim', EVE], ['passover|pess?a[ch]h?|(?:jewish|hebrew) (?:easter|passover)|εβραικο πασχα', passover, 'Passover', EVE], ['shavuoth?', y => plus(passover(y), 50), 'Shavuot', EVE],
  ['(?:chinese|lunar|vietnamese) new year|spring festival|κινεζικη πρωτοχρονια|κινεζικο νεο ετοσ|κινεζικη νεα χρονια', y => (LUNAR[y] ? `${y}-${LUNAR[y]}` : null), 'The Lunar New Year', ['Published dates of the Hong Kong Observatory.', 'Οι ημερομηνίες του Αστεροσκοπείου του Χονγκ Κονγκ.']],
].map(([re, f, name, note]) => [new RegExp(`^(?:${re})$`), f, name, note]);
