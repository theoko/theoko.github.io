// A question about the planets that an assistant cannot answer from memory: how far they are today. No DOM and no network, the numbers are the ones of the page.
import { AU, BODIES, PLANETS, apart, nearest } from './planets.js';
import { AskError, text, tool } from '../assets/lib/tools.js';

export const PLANET_TOOLS = [
  tool('planet_now', 'The planets today', 'How far a planet, the Sun or the Moon is from the Earth at this moment, how long its light takes, when it comes nearest next, and its size, day, year, gravity, mean temperature and known moons. Without a name: the distance of every planet now, the nearest first.', { name: text('A planet, Sun, Moon or Pluto, in English or Greek') }),
];

const C = 299792.458, km = x => `${(+x.toPrecision(3)).toLocaleString('en-US')} km`, nf = (x, d = 2) => x.toLocaleString('en-US', { maximumFractionDigits: d }), fold = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ς/g, 'σ').replace(/^(?:the|ο|η) /, '').trim();
const light = x => { const s = Math.round(x / C); return s < 60 ? `${nf(x / C, 1)} seconds` : s < 3600 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${Math.floor(s / 3600)} h ${Math.round(s % 3600 / 60)} min`; };
const SOURCE = 'Distances are worked out from the approximate orbits that JPL publishes (https://ssd.jpl.nasa.gov/planets/approx_pos.html) and rounded, good for a talk and not for aiming a telescope. The other numbers are from the fact sheets of NASA (https://nssdc.gsfc.nasa.gov/planetary/factsheet/) and the list of moons of JPL (https://ssd.jpl.nasa.gov/sats/discovery.html).';

/** What the tool does. `clock` gives the time now. */
export const planetTools = clock => ({
  async planet_now({ name }) {
    const now = clock(), when = new Date(now).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'; if (!name) return [`Distance from the Earth, ${when}:`, ...PLANETS.filter(k => k !== 'earth').map(k => [BODIES[k].en, apart('earth', k, now)]).sort((a, b) => a[1] - b[1]).map(([n, x]) => `- ${n}: ${km(x)} (${nf(x / AU)} AU), light takes ${light(x)}`), SOURCE].join('\n');
    const q = fold(name), k = Object.keys(BODIES).find(x => new RegExp(`^(?:${BODIES[x].words})$`).test(q)); if (!k) throw new AskError(`"${name}" is not known here. The names are ${Object.values(BODIES).map(b => b.en.replace('the ', '')).join(', ')}.`);
    const b = BODIES[k], x = k === 'earth' ? null : apart('earth', k, now), s = k === 'sun' || k === 'moon' ? null : apart('sun', k, now), next = x && PLANETS.includes(k) && nearest(k, now), title = b.en.replace(/^t/, 'T');
    return [`${title}, ${when}:`, x && `- From the Earth: ${km(x)}, light takes ${light(x)}`, s && `- From the Sun: ${km(s)} (${nf(s / AU)} AU)`, next && `- Nearest to the Earth next: ${new Date(next.at).toISOString().slice(0, 10)}, at about ${km(next.km)}`, b.sun && `- Its path takes it from ${nf(b.sun[1])} to ${nf(b.sun[2])} million km from the Sun, ${nf(b.sun[0])} on average`,
      `- Across: ${nf(b.wide, 0)} km. Mass: ${nf(b.mass, 4)} times the Earth. Gravity: ${nf(b.pull, 3)} times ours`, b.noon && `- From noon to noon: ${nf(b.noon, 1)} hours`, b.sun && `- Once around the Sun: ${nf(b.year, 1)} days`, b.warm != null && `- Mean temperature: ${b.warm} °C`, b.moons != null && k !== 'moon' && `- Known moons: ${b.moons}`, k === 'pluto' && '- A dwarf planet since 2006. Its place today is not worked out here.', SOURCE].filter(Boolean).join('\n');
  },
});
