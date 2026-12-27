// What changed in the numbers of the tables of a quarterly report: each line against the same time a year before, as the report shows it, or against the report before. No DOM and no network.
// A row counts only when the page can tell what every column of it is. The others are counted and left out, so that no number is held against a wrong one.

const MONTHS = 'january february march april may june july august september october november december'.split(' ');
const MONTH = MONTHS.map(m => `${m.slice(0, 3)}(?:${m.slice(3)})?`).join('|').replace('sep(?:tember)?', 'sept?(?:ember)?'), DATE = new RegExp(`\\b(${MONTH})\\.? (\\d{1,2})(?:,? ?((?:19|20)\\d\\d))?`, 'i'), YEAR = /\b((?:19|20)\d\d)\b/;
const LONG = [[/\b(?:three|3) quarters\b/i, 9], [/\b(?:two|2) quarters\b/i, 6], [/\b(?:three|3) months|\b(?:twelve|thirteen|fourteen|sixteen|seventeen|12|13|14|16|17)[- ]weeks?|\bquarters? ended|\b(?:first|second|third|fourth) (?:fiscal )?quarter|\bq[1-4]\b/i, 3], [/\b(?:six|6) months|\b(?:twenty-four|twenty-six|twenty-seven|twenty-eight|24|26|27|28)[- ]weeks?/i, 6], [/\b(?:nine|9) months|\b(?:thirty-six|thirty-nine|forty|36|39|40)[- ]weeks?/i, 9], [/\b(?:twelve|12) months|\b(?:fifty-two|fifty-three|52|53)[- ]weeks?|\b(?:fiscal )?years? ended/i, 12]];
/** A cell with a number: { v, pct, s }, s as the report writes it. A dash is nothing, "(12)" is less than nothing. Null for any other cell. */
export function figure(cell) {
  const s = cell.replace(/[−–]/g, '-').replace(/\s+/g, ' ').trim(); if (/^[$€£]? ?[-—] ?%?$/.test(s)) return { v: 0, pct: s.endsWith('%'), s: '—' };
  const m = /^(-?)(\()? ?[$€£]? ?(-?)(\()? ?(\d[\d,]*(?:\.\d+)?|\.\d+) ?(\))? ?(%?) ?(\))?$/.exec(s); if (!m) return null; const v = +m[5].replace(/,/g, ''); return { v: m[1] || m[2] || m[3] || m[4] ? -v : v, pct: Boolean(m[7]), s };
}
/** What a column is, from the words above it: { months, end, name }. months is 0 for a day such as that of a balance sheet, and end the last day of it, or only its year. Null when no year stands there. */
export function column(words) {
  const s = words.join(' ').replace(/\s+/g, ' ').trim(), y = YEAR.exec(s)?.[1]; if (!y || /\bchange|\bvariance|\bincrease|%/i.test(s)) return null; const d = DATE.exec(s), months = LONG.find(([re]) => re.test(s))?.[1] || 0, month = d ? MONTHS.findIndex(m => m.startsWith(d[1].toLowerCase().slice(0, 3))) : -1;
  return { months, year: +y, end: d ? Date.UTC(+(d[3] || y), month, +d[2]) : null, name: s.replace(/\(?(?:unaudited|in (?:thousands|millions|billions)[^)]*)\)?/gi, '').replace(/\s+/g, ' ').trim() };
}
const NOTE = /^\(?(?:unaudited|audited|as (?:restated|adjusted|reported)|restated|note|notes|see note \d+|dollars|u\.s\. dollars|amounts?)\)?$|\bin (?:thousands|millions|billions)\b|^\(?(?:except|dollars in)\b/i, TIMELY = c => YEAR.test(c) || DATE.test(c) || LONG.some(([re]) => re.test(c)) || /^(?:as of|ended|change|\$ ?change|% ?change|\$|%|increase|decrease|increase ?\/? ?\(?decrease\)?|variance|percent(?:age)?(?: change)?|amount|dollar change)$/i.test(c.trim());
const isYear = c => /^(?:fiscal |fy ?)?(?:19|20)\d\d\*?$/i.test(c.trim()), headish = cells => cells.filter(c => !NOTE.test(c)).length > 0 && cells.filter((c, i) => !NOTE.test(c) && !(i === 0 && cells.length > 1 && !TIMELY(c) && !figure(c))).every(c => isYear(c) || (TIMELY(c) && !(figure(c) && !isYear(c)))) && cells.some(TIMELY);
const CHANGED = /\b(?:change|variance|increase|decrease)\b|^[$%]$|percent/i, LASTS = c => LONG.some(([re]) => re.test(c));
/** "Nine months ended September 30, (in millions)" without the unit, when a time is left. */
const bare = c => { if (!NOTE.test(c)) return c; const s = c.replace(/\([^()]*\bin (?:thousands|millions|billions)\b[^()]*\)/i, ' ').replace(/\s+/g, ' ').trim(); return s !== c && !NOTE.test(s) && (DATE.test(s) || LASTS(s)) ? s : c; };
/** "Three months ended | Change | Nine months ended | Change" over "2026 | 2025 | 2026 | 2025": the years belong to the times, and none to a change. */
function spread(rows, n) {
  rows = rows.map(r => r.filter(c => !NOTE.test(c))); for (let i = 0; i + 1 < rows.length; i++) {
    const top = rows[i], low = rows[i + 1], times = top.filter(c => !CHANGED.test(c)), changes = top.length - times.length, each = low.length / times.length; if (!changes || !times.length || !Number.isInteger(each) || low.length + changes !== n || !low.every(c => isYear(c) || (DATE.test(c) && YEAR.test(c)))) continue;
    const a = [], b = []; let at = 0; for (const c of top) if (CHANGED.test(c)) { a.push(c); b.push(c); } else for (let k = 0; k < each; k++) { a.push(c); b.push(low[at++]); } return [...rows.slice(0, i), a, b, ...rows.slice(i + 2)];
  } return rows;
}
/** The words above each of n columns. A head over several columns counts for as many as it has room for. */
function heads(rows, n) {
  const out = Array.from({ length: n }, () => []); for (const cells of spread(rows, n)) { let l = cells; // "Year ended June 30, | 2026 | 2025": the first says it for all of them.
    const rest = l.slice(1); if (rest.length && TIMELY(l[0]) && !CHANGED.test(l[0]) && !YEAR.test(l[0]) && n % rest.length === 0 && (n % l.length || rest.every(isYear)) && rest.every(c => isYear(c) || CHANGED.test(c) || !TIMELY(c)) && !rest.every(c => CHANGED.test(c))) { out.forEach(w => w.push(l[0])); l = rest; }
    if (l.length > 1 && n % l.length && !TIMELY(l[0])) l = l.slice(1); // "Three months ended | Change" over "2026 | 2025 | %": the last head is of the last column alone.
    const tail = l.length > 1 && n % l.length && /change|variance|%/i.test(l.at(-1)) && (n - 1) % (l.length - 1) === 0 ? l.pop() : null, m = tail ? n - 1 : n; if (!l.length || m % l.length) continue; const each = m / l.length; out.forEach((w, i) => w.push(i < m ? l[Math.floor(i / each)] : tail)); }
  return out;
}
const plain = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/\(?\bnotes? \d+\)?|\(\d+\)|[*†]+/g, ' ').replace(/[^\p{L}\d%']+/gu, ' ').trim();
/** A table often writes the "%" only on the first of several rows. `run` has, for each column, how many decimals the last percentage had: "19.8" under "80.2%" is one as well. A "$" or another count of decimals ends that. */
function percents(nums, run) { nums.forEach((f, i) => { if (!f || f.s === '—') return; const n = places(f); if (f.pct) run[i] = n; else if (n && run[i] === n && !/[$€£]/.test(f.s) && Math.abs(f.v) < 1000) f.pct = true; else run[i] = 0; }); }
/** The marks of each line, by its name and the digits of the number. A report says with them of what days a number is. */
function marked(doc) { const out = new Map(); for (const f of doc.tags?.facts || []) if (f.label && f.months !== null && f.end) { const k = `${f.label}|${digits(f.s)}`; if (!out.has(k)) out.set(k, []); out.get(k).push(f); } return out; }
const digits = s => s.replace(/[^\d.]/g, ''), WEEK = 8 * 864e5;
/** What a column is of, when nearly all numbers in it with a mark say the same: it stands against what the words above it seem to say. A column whose words say nothing needs numbers of the whole company. */
function agreed(col, votes, words) {
  const l = [...votes.values()].sort((a, b) => b.n - a.n), all = l.reduce((a, x) => a + x.n, 0), top = l[0]; if (!top || top.n < 2 || top.n < all * 0.75 || (!col && (top.whole < 2 || CHANGED.test(words.join(' '))))) return col;
  return col && col.months === top.months && col.end != null && Math.abs(col.end - top.end) < WEEK ? col : { months: top.months, year: new Date(top.end).getUTCFullYear(), end: top.end, name: col?.name || words.join(' ').replace(/\s+/g, ' ').trim() };
}
/** Every row of a report whose columns are clear: { rows: [{ label, head, unit, part, table: the number of its table, cells: [{ v, pct, col }] }], unclear }. */
/** "Borrowings (including borrowings of the entities without recourse to ... of $50 and $166)" is called "Borrowings". */
const LONG_ASIDE = / ?\((?:including|net of|of which)\b[^()]*\)( ?)/gi;
/** The cells of a line without the number of its note. Companies outside America have a column for it, and only some of the lines have one. */
function without(cells, above) {
  if (cells.length < 4 || !above.some(l => l.some(c => /^notes?$/i.test(c)))) return cells; const years = Math.max(...above.map(l => l.filter(c => YEAR.test(c)).length)), at = cells.findIndex((c, i) => i && figure(c));
  return years && at > 0 && cells.length - at === years + 1 && /^\d{1,2}$/.test(cells[at]) ? cells.filter((c, i) => i !== at) : cells;
}
export function rowsOf(doc) {
  const rows = [], marks = marked(doc); let unclear = 0; for (const [table, t] of (doc.tables || []).entries()) {
    let above = [], data = false, part = '', run = []; const wait = [], blocks = new Map(); for (const line of t.rows) {
      const cells = without(line.map(bare), above);
      if (headish(cells)) { if (data) { above = []; data = false; } above.push(cells); continue; }
      const nums = [], label = []; for (const c of cells) { const f = figure(c); if (f && (label.length || nums.length)) nums.push(f); else if (!nums.length) label.push(c); else nums.push(null); }
      percents(nums, run); if (!nums.length) { if (!data && cells.every(c => NOTE.test(c) || c.length < 60) && cells.length > 1) above.push(cells); else part = cells.join(' ').replace(/:$/, ''); continue; } data = true; const name = label.join(' ').replace(/\s*\.{3,}\s*$/, '').replace(LONG_ASIDE, (a, b) => (a.length > 60 ? b : a)).trim(); if (!/\p{L}{2}/u.test(name)) continue;
      if (nums.includes(null)) { unclear++; continue; } if (!blocks.has(above)) blocks.set(above, {}); const n = nums.length, block = blocks.get(above)[n] ||= { words: heads(above, n), votes: Array.from({ length: n }, () => new Map()) }; wait.push({ name, part, nums, block });
      if (marks.size) nums.forEach((f, i) => { if (!/\d/.test(f.s)) return; const l = (marks.get(`${name}|${digits(f.s)}`) || []).filter(x => x.pct === f.pct), of = new Set(l.map(x => `${x.months}|${x.end}`)); if (of.size !== 1) return; const [k] = of, v = block.votes[i].get(k) || { n: 0, whole: 0, months: l[0].months, end: l[0].end }; v.n++; if (l.some(x => !x.parts.length)) v.whole++; block.votes[i].set(k, v); });
    }
    for (const { name, part, nums, block } of wait) { const cols = block.cols ||= block.words.map((w, i) => agreed(column(w), block.votes[i], w)); if (cols.filter(Boolean).length < 2) { unclear++; continue; } rows.push({ label: name, head: t.head, unit: t.unit, part, table, cells: nums.map((f, i) => ({ ...f, col: cols[i] })).filter(c => c.col) }); }
  } return { rows, unclear };
}
/** What a column is beside its time: "Total" of "Three months ended June 27, 2026 Total". */
const beside = c => plain(c.name.replace(new RegExp(DATE.source, 'gi'), ' ').replace(new RegExp(YEAR.source, 'g'), ' ').replace(/\b(?:[\w-]+ )?(?:weeks?|months?|quarters?|years?)(?: ended)?\b|\bended\b|\bas of\b/gi, ' '));
/** Is a column all of it, and not one of the parts beside it? */
export const sum = c => /\b(?:total|consolidated)\b/i.test(c.name);
const YEARLY = 365.25 * 864e5, when = c => c.end ?? Date.UTC(c.year, 11, 31), ago = (a, b) => (when(a) - when(b)) / YEARLY;
/** The pairs of columns of a row that can be held against each other: the newest of each length of time, and the same a year before. Without one, the last day before it. */
export function pairsOf(cells) {
  const out = []; for (const months of [...new Set(cells.map(c => c.col.months))]) { const l = cells.filter(c => c.col.months === months && !c.pct).concat(cells.filter(c => c.col.months === months && c.pct)), kind = l.filter(c => c.pct === l[0].pct); kind.sort((a, b) => when(b.col) - when(a.col) || sum(b.col) - sum(a.col)); const now = kind[0], part = beside(now.col), alike = c => beside(c.col) === part, old = kind.slice(1).filter(c => when(c.col) < when(now.col)), of = old.some(alike) ? old.filter(alike) : old, year = of.find(c => Math.abs(ago(now.col, c.col) - 1) < 0.08), was = year || (months ? null : of[0]); if (was) out.push({ now, was, months }); } return out;
}
/** By how much: { by, share }, share null when the number before was nothing or of the other sign. Percentages change by points. */
export function moved(now, was) { const by = Math.round((now.v - was.v) * 1e6) / 1e6; return { by, share: now.pct || !was.v || Math.sign(was.v) * Math.sign(now.v) < 0 ? null : by / Math.abs(was.v) }; }
const once = l => { const seen = new Set(); return l.filter(x => { const k = [plain(x.label), x.months, x.now.v, x.was.v].join('|'); return !seen.has(k) && seen.add(k); }); };
const places = x => (/\.(\d+)/.exec(x.s)?.[1].length || 0), sign = (v, s) => (v > 0 ? '+' : v < 0 ? '−' : '') + s;
/** The change of a line in words: "+41.4 (+3.6%)", "+2.5 points". Without a percentage when the number before was nothing or had the other sign. */
export function said(x) {
  const n = Math.max(places(x.now), places(x.was)), by = sign(x.by, Math.abs(x.by).toLocaleString('en-US', { minimumFractionDigits: n, maximumFractionDigits: n })); if (!x.by) return 'the same'; if (x.now.pct) return `${by} points`;
  return x.share == null ? by : `${by} (${sign(x.share, Math.abs(x.share * 100).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }))}%)`;
}
/** Did a line change by at least this share? A number that came from nothing, or that changed its sign, always did. For a percentage one point counts as much as 10% of an amount. */
export const big = (x, least) => !least || (x.by !== 0 && (x.now.pct ? Math.abs(x.by) >= least * 10 : x.share == null || Math.abs(x.share) >= least));
/** The last day of a column in short, "Oct 31, 2026", and the words for its length of time, "Thirteen Weeks Ended". */
export const day = col => (col.end == null ? String(col.year) : new Date(col.end).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }));
export const length = col => (col.months ? col.name.replace(DATE, ' ').replace(YEAR, ' ').replace(/[\s,.]+$/, '').replace(/\s+/g, ' ').trim() : '');
/** Lines of the same table that stand under the same two columns, together: [{ head, unit, length, now, was, lines }]. */
export function groups(list) { const out = new Map(); for (const x of list) { const k = [x.head, x.unit, x.now.col.name, x.was.col.name].join('|'); out.has(k) ? out.get(k).lines.push(x) : out.set(k, { head: x.head, unit: x.unit, length: length(x.now.col), now: day(x.now.col), was: day(x.was.col), lines: [x] }); } return [...out.values()]; }
/** Within one report: [{ label, head, unit, part, months, now, was, by, share }] in its own order, each line once, and how many rows were not clear. */
export function inside(doc) { const { rows, unclear } = rowsOf(doc); return { list: once(rows.flatMap(r => pairsOf(r.cells).map(p => ({ label: r.label, head: r.head, unit: r.unit, part: r.part, ...p, ...moved(p.now, p.was) })))).filter(x => x.now.v || x.was.v), unclear }; }
/** Against the report before: the newest number of each line in both, for a day and for the same length of time. Nine months are not held against six. */
export function across(older, newer) {
  const latest = doc => rowsOf(doc).rows.flatMap(r => [...new Set(r.cells.map(c => c.col.months))].flatMap(months => { const l = r.cells.filter(c => c.col.months === months && (c.col.end || months)); const now = l.sort((a, b) => when(b.col) - when(a.col))[0]; return now ? [{ label: r.label, head: r.head, unit: r.unit, part: r.part, months, now }] : []; }));
  const key = r => [plain(r.label), plain(r.head), plain(r.part), r.months, r.now.pct].join('|'), wide = r => [plain(r.label), r.months, r.now.pct].join('|'), group = (l, k) => { const m = new Map(); for (const x of l) m.has(k(x)) ? m.get(k(x)).push(x) : m.set(k(x), [x]); return m; }, A = latest(older), B = latest(newer), exact = group(A, key), loose = group(A, wide), mine = group(B, wide);
  const list = []; for (const r of B) { const l = exact.get(key(r)), o = l?.length ? l.shift() : loose.get(wide(r))?.length === 1 && mine.get(wide(r)).length === 1 ? loose.get(wide(r))[0] : null; if (o && o.unit === r.unit && when(o.now.col) < when(r.now.col)) list.push({ ...r, was: o.now, ...moved(r.now, o.now) }); } return { list: once(list).filter(x => x.now.v || x.was.v) };
}
/** The rows of a spreadsheet. */
export const figureTable = l => [['Line', 'Part', 'Section', 'Unit', 'Now', 'Before', 'Change', 'Change in percent', 'Now is', 'Before is'], ...l.map(x => [x.label, x.part, x.head, x.now.pct ? '%' : x.unit, x.now.v, x.was.v, x.by, x.share == null ? '' : Math.round(x.share * 1000) / 10, x.now.col.name, x.was.col.name])];
