// One site of the list by itself, and two or more next to each other: its months, its place among the others, and who stood higher. No network and no DOM.
import { hostOf } from './logic.js';

/** How many sites fit next to each other. */
export const MOST = 4;

const LATIN = { α: 'a', β: 'v', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'i', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'y', φ: 'f', χ: 'ch', ψ: 'ps', ω: 'o' };
/** Two spellings of a name in one: "Η Καθημερινή" and "i Kathimerini" both become "ikathimerini". Χ is written both ch and h, and here it is h. */
export const flat = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ου/g, 'ou').replace(/([αε])υ(?=[βγδζλμνρ]|[αεηιουω])/g, '$1v').replace(/([αε])υ/g, '$1f').replace(/γγ/g, 'ng').replace(/γκ/g, 'g').replace(/[α-ω]/g, c => LATIN[c]).replace(/[^a-z0-9]/g, '').replace(/ch/g, 'h');
const ARTICLE = /^\s*(?:the|το|τα|η|ο|οι)\s+/i;
/** The row that an address or a name means: "kathimerini.gr", "Proto Thema", "η Καθημερινή". A name that fits more than one site means none. */
export function find(rows, text) {
  const t = String(text || '').trim(); if (!t) return null; const d = /\.[a-z]{2,}/i.test(t) && hostOf(t.replace(ARTICLE, '')), row = d && rows.find(r => r.domain === d); if (row) return row; if (d) return null;
  const stem = r => flat(r.domain.replace(/\.[^.]+$/, '')), only = l => (l.length === 1 ? l[0] : null);
  for (const name of [flat(t), flat(t.replace(ARTICLE, ''))]) { if (name.length < 2) continue; const hit = only(rows.filter(r => flat(r.name) === name)) || only(rows.filter(r => stem(r) === name)) || only(rows.filter(r => name !== 'gossip' && [flat(r.name), stem(r)].includes(name + 'tv'))); if (hit) return hit; } return null;
}
/** The sites in an address such as "?site=a.gr,b.gr": those that the list has, each once. */
export const picksOf = (rows, text) => [...new Set(String(text || '').split(',').map(d => rows.find(r => r.domain === hostOf(d))).filter(Boolean))].slice(0, MOST);

/** The months of a site as stretches in one group, the newest first: { group, from, to, n }. 0 is "not in the report", null is a month that was not read. */
export function stretches(codes, months) {
  const out = []; [...codes].forEach((c, i) => { const group = c === '?' ? null : +c, last = out.at(-1); if (last && last.group === group) { last.to = months[i]; last.n++; } else out.push({ group, from: months[i], to: months[i], n: 1 }); }); return out.reverse();
}
/** How many months a site stood in each group: [[group, months]], the highest group first, "not in the report" last. Months that were not read do not count. */
export function spread(codes) { const by = new Map(); for (const c of codes) if (c !== '?') by.set(+c, (by.get(+c) || 0) + 1); return [...by].sort((a, b) => (a[0] || 9) - (b[0] || 9)); }

/** Where a site stands among all, in its region and place, and among those with its subject: [{ of, n, all, same }]. same: how many others have the same numbers, so that nobody can say who is first among them. */
export function standing(rows, r) {
  const among = (of, l) => ({ of, n: l.filter(x => x.rank < r.rank).length + 1, all: l.length, same: l.filter(x => x.rank === r.rank).length - 1 });
  return [among('', rows), r.region && among(r.region, rows.filter(x => x.region === r.region)), r.place && r.place !== r.region && among(r.place, rows.filter(x => x.place === r.place)), r.about && among(r.about, rows.filter(x => x.about === r.about))].filter(Boolean);
}
/** Sites that make sense next to this one: of the same place, else of the region, else of the subject, else of the whole country, and of those the nearest in the order. `why` says which. */
export function near(rows, r, n = 6) {
  const at = rows.indexOf(r), sets = [r.place && [r.place, x => x.place === r.place], r.region && [r.region, x => x.region === r.region], r.about && [r.about, x => x.about === r.about && !x.place], ['', x => !x.place && !x.about]].filter(Boolean);
  for (const [why, fits] of sets) { const l = rows.map((x, i) => [x, Math.abs(i - at)]).filter(([x]) => x !== r && x.group && fits(x)).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]); if (l.length > 1 || (!why && l.length)) return { why, list: l.sort((a, b) => a.rank - b.rank) }; } return { why: '', list: [] };
}
/** Month by month, how often `a` stood in a higher group than `b`: { over, under, same, read }. Months in which one of the two was not read are left out. */
export function versus(a, b) { const v = { over: 0, under: 0, same: 0, read: 0 }; [...a.codes].forEach((c, i) => { const d = b.codes[i]; if (c === '?' || d === '?' || d === undefined) return; const x = +c || 9, y = +d || 9; v.read++; v[x < y ? 'over' : x > y ? 'under' : 'same']++; }); return v; }
/** The one that comes first in the order, or null when the numbers of the two are the same. */
export const higher = (a, b) => (a.rank === b.rank ? null : a.rank < b.rank ? a : b);
/** Every month with the groups of the sites, the newest first, for a table and for a file. */
export const byMonth = (picks, months) => months.map((m, i) => ({ month: m, groups: picks.map(r => (r.codes[i] === '?' ? null : +r.codes[i])) })).reverse();
