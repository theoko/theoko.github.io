// What changed in the text between two reports of one company: sentences that are new, gone, reworded, or the same but for their numbers. No DOM and no network.
// A company copies most of a report from the quarter before, so what it wrote anew is the part to read. Table rows are left out, since every number in them changes.
import { sentences } from './search.js';

const MONTH = '(?:january|february|march|april|may|june|july|august|september|october|november|december)';
const TIME = new RegExp(`\\b${MONTH} \\d{1,2}(?:, ?\\d{4})?|\\b${MONTH} \\d{4}|\\b(?:thirteen|fourteen|twenty-six|twenty-seven|thirty-nine|forty|fifty-two|fifty-three|three|six|nine|twelve|\\d{1,2})[ -](?:weeks?|months?)|\\b(?:first|second|third|fourth) (?:fiscal )?(?:quarter|half)|\\b(?:fiscal )?(?:year )?(?:19|20)\\d\\d\\b`, 'g');
/** The wording of a sentence without what differs in every quarter: numbers, dates and the names of periods. */
export const shape = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(TIME, ' # ').replace(/[$€£]?\(?\d[\d,]*(?:\.\d+)?\)?%?/g, ' # ').replace(/[^\p{L}#']+/gu, ' ').replace(/#(?: #)+/g, '#').trim();
/** The sentences of a report that are long enough to compare, each once: [{ s, head, key }]. A line that ends without a mark, such as those of the cover, is none. */
function units(doc) {
  const seen = new Set(), out = []; for (const b of doc.blocks) if (!b.row) for (const s of sentences(b.s)) { if (s.length < 40 || seen.has(s) || !/[.!?;:]['"’”)]*$/.test(s)) continue; const key = shape(s); if (key.split(' ').length < 6) continue; seen.add(s); out.push({ s, head: b.head, key }); } return out;
}
const bag = key => new Set(key.split(' ').filter(w => w.length > 2)), ALIKE = 0.7;
/** Pairs sentences that share most of their words, the closest ones first, each at most once. */
function pair(now, was) {
  const A = now.map(x => bag(x.key)), B = was.map(x => bag(x.key)), at = new Map(); B.forEach((w, j) => { for (const x of w) at.has(x) ? at.get(x).push(j) : at.set(x, [j]); }); const all = [], common = Math.max(20, was.length * 0.2);
  A.forEach((w, i) => { const n = new Map(); for (const x of w) { const l = at.get(x); if (l && l.length <= common) for (const j of l) n.set(j, 1); } for (const j of n.keys()) { const b = B[j]; if (Math.min(w.size, b.size) * 2 < ALIKE * (w.size + b.size)) continue; let k = 0; for (const x of w) if (b.has(x)) k++; const v = 2 * k / (w.size + b.size); if (v >= ALIKE) all.push([v, i, j]); } });
  const used = new Map(), taken = new Set(); for (const [, i, j] of all.sort((x, y) => y[0] - x[0] || x[1] - y[1])) if (!used.has(i) && !taken.has(j)) { used.set(i, j); taken.add(j); } return { used, taken };
}
/** { fresh, gone, reworded, numbers, same }: lists of { s, head } in the order of the report, the last two with `was`, the sentence of the older one. `same` counts those without any change. */
export function changes(older, newer) {
  const was = units(older), now = units(newer), left = new Map(), numbers = [], rest = []; let same = 0; for (const u of was) left.has(u.key) ? left.get(u.key).push(u) : left.set(u.key, [u]);
  const take = (l, i) => l.splice(i, 1)[0]; for (const u of now) { const l = left.get(u.key), i = l ? l.findIndex(x => x.s === u.s) : -1; if (i >= 0) { take(l, i); same++; u.done = true; } }
  for (const u of now) { if (u.done) continue; const l = left.get(u.key); if (l?.length) numbers.push({ s: u.s, head: u.head, was: take(l, 0).s }); else rest.push(u); }
  const open = new Set([...left.values()].flat()), old = was.filter(u => open.has(u)), { used, taken } = pair(rest, old), plain = u => ({ s: u.s, head: u.head });
  return { fresh: rest.filter((_, i) => !used.has(i)).map(plain), gone: old.filter((_, j) => !taken.has(j)).map(plain), reworded: rest.flatMap((u, i) => (used.has(i) ? [{ ...plain(u), was: old[used.get(i)].s }] : [])), numbers, same };
}
/** Both sentences in one: [[text, kind]] with kind 'new', 'gone' or ''. Joined without the parts of the other side each gives back its own words. */
export function differ(was, now) {
  const a = was.split(' '), b = now.split(' '); if (a.length * b.length > 250000) return [[was, 'gone'], [now, 'new']]; const n = a.length, m = b.length, t = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const out = [], put = (w, k) => { const p = out.at(-1); if (p && p[1] === k) p[0] += ' ' + w; else out.push([w, k]); }; let i = 0, j = 0; while (i < n || j < m) { if (i < n && j < m && a[i] === b[j]) { put(a[i++], ''); j++; } else if (i < n && (j >= m || t[i + 1][j] >= t[i][j + 1])) put(a[i++], 'gone'); else put(b[j++], 'new'); } return out;
}
const plainName = s => s.toLowerCase().replace(/[^\p{L}\d]+/gu, '');
/** The report to hold `file` against: of the same company, the last one that ended before it. Null when there is none. */
export function before(files, file) {
  const end = f => Date.parse(f.period + ' UTC') || 0, own = files.filter(f => f !== file && plainName(f.name) === plainName(file.name) && end(f) && end(f) < end(file)); return end(file) ? own.sort((a, b) => end(b) - end(a))[0] || null : null;
}
/** The rows of a spreadsheet. */
export const changeTable = c => [['What', 'Section', 'Sentence', 'Sentence before'], ...[['new', c.fresh], ['gone', c.gone], ['reworded', c.reworded], ['other numbers', c.numbers]].flatMap(([k, l]) => l.map(x => (k === 'gone' ? [k, x.head, '', x.s] : [k, x.head, x.s, x.was || ''])))];
