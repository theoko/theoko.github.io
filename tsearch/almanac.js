// When the sun rises and sets at a place, and when the moon is full or new. Worked out here, so no service has to answer. No DOM.
const DAY = 864e5, rad = x => x * Math.PI / 180, deg = x => x * 180 / Math.PI, sin = x => Math.sin(rad(x)), cos = x => Math.cos(rad(x)), turn = x => ((x % 360) + 360) % 360;

// ---------- the sun ----------
// The equations of the Solar Calculator of NOAA, after Jean Meeus. https://gml.noaa.gov/grad/solcalc/calcdetails.html
/** Where the sun stands at a moment: its declination in degrees, and how many minutes a sundial is ahead of an even clock. */
function sunAt(ms) {
  const t = (ms / DAY + 2440587.5 - 2451545) / 36525, l = turn(280.46646 + t * (36000.76983 + t * 0.0003032)), m = 357.52911 + t * (35999.05029 - 0.0001537 * t), e = 0.016708634 - t * (0.000042037 + 0.0000001267 * t);
  const c = sin(m) * (1.914602 - t * (0.004817 + 0.000014 * t)) + sin(2 * m) * (0.019993 - 0.000101 * t) + sin(3 * m) * 0.000289, way = l + c - 0.00569 - 0.00478 * sin(125.04 - 1934.136 * t);
  const tilt = 23 + (26 + (21.448 - t * (46.815 + t * (0.00059 - t * 0.001813))) / 60) / 60 + 0.00256 * cos(125.04 - 1934.136 * t), y = Math.tan(rad(tilt / 2)) ** 2;
  return { down: deg(Math.asin(sin(tilt) * sin(way))), ahead: 4 * deg(y * sin(2 * l) - 2 * e * sin(m) + 4 * e * y * sin(m) * cos(2 * l) - 0.5 * y * y * sin(4 * l) - 1.25 * e * e * sin(2 * m)) };
}
/**
 * One day of the sun at a place: { rise, set, noon, light } in milliseconds, for the day that has its noon nearest to noon of `day` (YYYY-MM-DD) there. `always` is "day" or "night" where the sun does not cross the horizon.
 * The sun has risen when its upper edge shows, 0.833 degrees below the horizon of the sums, because the air bends its light. `depth` 6 gives the first and the last light.
 */
export function sunDay(day, lat, lon, depth = 0.833) {
  const start = Date.parse(day + 'T00:00Z'), noonAt = guess => start + (720 - 4 * lon - sunAt(guess).ahead) * 6e4, noon = noonAt(noonAt(start + DAY / 2 - lon * 24e4));
  const wide = at => { const { down } = sunAt(at); return (cos(90 + depth) - sin(lat) * sin(down)) / (cos(lat) * cos(down)); }, edge = way => { let at = noon; for (let i = 0; i < 5; i++) { const x = wide(at); if (Math.abs(x) > 1) return null; at = start + (720 - 4 * lon - sunAt(at).ahead + way * 4 * deg(Math.acos(x))) * 6e4; } return at; };
  const rise = edge(-1), set = edge(1); if (rise === null || set === null) return { rise: null, set: null, noon, light: wide(noon) < 0 ? DAY : 0, always: wide(noon) < 0 ? 'day' : 'night' }; return { rise, set, noon, light: set - rise };
}

// ---------- the moon ----------
// Jean Meeus, Astronomical Algorithms, chapter 49, with the larger of the periodic terms. Good to a few minutes.
const NEW = [[-0.4072, 0, 1], [0.17241, 1, 0, 0, 1], [0.01608, 0, 2], [0.01039, 0, 0, 2], [0.00739, -1, 1, 0, 1], [-0.00514, 1, 1, 0, 1], [0.00208, 2, 0, 0, 2], [-0.00111, 0, 1, -2], [-0.00057, 0, 1, 2], [0.00056, 1, 2, 0, 1], [-0.00042, 0, 3], [0.00042, 1, 0, 2, 1], [0.00038, 1, 0, -2, 1], [-0.00024, -1, 2, 0, 1]];
const FULL = [[-0.40614, 0, 1], [0.17302, 1, 0, 0, 1], [0.01614, 0, 2], [0.01043, 0, 0, 2], [0.00734, -1, 1, 0, 1], [-0.00515, 1, 1, 0, 1], [0.00209, 2, 0, 0, 2], [-0.00111, 0, 1, -2], [-0.00057, 0, 1, 2], [0.00056, 1, 2, 0, 1], [-0.00042, 0, 3], [0.00042, 1, 0, 2, 1], [0.00038, 1, 0, -2, 1], [-0.00024, -1, 2, 0, 1]];
const HALF = [[-0.62801, 0, 1], [0.17172, 1, 0, 0, 1], [-0.01183, 1, 1, 0, 1], [0.00862, 0, 2], [0.00804, 0, 0, 2], [0.00454, -1, 1, 0, 1], [0.00204, 2, 0, 0, 2], [-0.0018, 0, 1, -2], [-0.0007, 0, 1, 2], [-0.0004, 0, 3], [-0.00034, -1, 2, 0, 1], [0.00032, 1, 0, 2, 1], [0.00032, 1, 0, -2, 1], [-0.00028, 2, 1, 0, 2], [0.00027, 1, 2, 0, 1]];
/** The moment of a phase in milliseconds: whole numbers of `k` are new moons counted from January 2000, a quarter more is the first quarter, a half more the full moon. */
export function moonAt(k) {
  const t = k / 1236.85, q = Math.round((((k % 1) + 1) % 1) * 4) % 4, e = 1 - 0.002516 * t - 0.0000074 * t * t, sun = 2.5534 + 29.1053567 * k - 0.0000014 * t * t, moon = 201.5643 + 385.81693528 * k + 0.0107582 * t * t + 0.00001238 * t ** 3, f = 160.7108 + 390.67050284 * k - 0.0016118 * t * t, node = 124.7746 - 1.56375588 * k + 0.0020672 * t * t;
  let jd = 2451550.09766 + 29.530588861 * k + 0.00015437 * t * t - 0.00000015 * t ** 3; for (const [a, m = 0, n = 0, g = 0, p = 0] of [NEW, HALF, FULL, HALF][q]) jd += a * e ** p * sin(m * sun + n * moon + g * f); jd -= 0.00017 * sin(node);
  if (q % 2) { const w = 0.00306 - 0.00038 * e * cos(sun) + 0.00026 * cos(moon) - 0.00002 * cos(moon - sun) + 0.00002 * cos(moon + sun) + 0.00002 * cos(2 * f); jd += q === 1 ? w : -w; }
  jd += 0.000325 * sin(299.77 + 0.107408 * k - 0.009173 * t * t) + 0.000165 * sin(251.88 + 0.016321 * k) + 0.000164 * sin(251.83 + 26.651886 * k) + 0.000126 * sin(349.42 + 36.412478 * k);
  return (jd - 2440587.5) * DAY - 69e3; // the clocks run about 69 seconds behind the even time of the formula
}
const PHASES = ['new', 'first', 'full', 'last'];
/** The next phases after a moment, in their order: [{ phase, at }]. */
export function moonsAfter(ms, count = 4) { let i = Math.floor(((ms / DAY + 2440587.5 - 2451550.09766) / 29.530588861) * 4) - 2; const out = []; while (out.length < count) { const at = moonAt(i / 4); if (at > ms) out.push({ phase: PHASES[((i % 4) + 4) % 4], at }); i++; } return out; }
/** The next moment of one phase, and the one after it. */
export const nextMoon = (phase, ms) => moonsAfter(ms, 8).filter(x => x.phase === phase);
/** How much of the moon is lit, 0 to 1, and whether it grows. Between two phases it is the light at the angle that has passed, good to about two in a hundred. */
export function moonNow(ms) {
  const next = moonsAfter(ms, 1)[0], i = PHASES.indexOf(next.phase), k = Math.round((next.at / DAY + 2440587.5 - 2451550.09766) / 29.530588861 * 4) / 4, before = moonAt(k - 0.25), part = (ms - before) / (next.at - before), angle = (((i + 3) % 4) + part) * 90;
  return { lit: (1 - cos(angle)) / 2, grows: angle < 180, name: part < 0.07 || part > 0.93 ? PHASES[part > 0.5 ? i : (i + 3) % 4] : ['growing crescent', 'growing', 'shrinking', 'shrinking crescent'][(i + 3) % 4] };
}
