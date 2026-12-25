// Reads the price files that brokers and chart programs write. They differ in separator, names, date order, decimal sign, time zone, and in whether a time is the start or the end of its bar. No DOM here.
import { parseCsv } from '../assets/lib/csv.js';
import { plain } from '../assets/lib/alike.js';
import { makeBar } from './engine.js';

/** The text of a file. Windows programs also write UTF-16, or Greek letters in the old Windows alphabet. */
export async function textOf(file) {
  const b = new Uint8Array(await file.arrayBuffer()), wide = b[0] === 0xff && b[1] === 0xfe ? 'utf-16le' : b[0] === 0xfe && b[1] === 0xff ? 'utf-16be' : null;
  if (wide) return new TextDecoder(wide).decode(b); try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1253').decode(b); }
}

// ---------- the table ----------
/** Rows of cells. Four semicolons, tabs or bars in one of the first lines cannot be decimals, so they are the separator. */
function cells(text) {
  const top = text.split(/\r?\n/, 30), sep = [';', '\t', '|'].find(s => top.some(l => l.split(s).length > 4)) || (top.some(l => l.split(',').length > 2) ? ',' : [';', '\t', '|'].find(s => top.some(l => l.split(s).length > 1)) || ',');
  return parseCsv(text, sep).map(r => r.map(c => c.trim()));
}
const NAMES = {
  open: ['open', 'o', 'open price', 'opening price', 'ανοιγμα'], high: ['high', 'h', 'max', 'high price', 'υψηλο', 'ανωτατο'], low: ['low', 'l', 'min', 'low price', 'χαμηλο', 'κατωτατο'], close: ['close', 'c', 'last', 'latest', 'close last', 'close price', 'last price', 'price', 'κλεισιμο'],
  time: ['datetime', 'timestamp', 'date time', 'open time', 'gmt time', 'utc time', 'local time', 'time', 'date', 'ts', 't', 'ημερομηνια ωρα', 'ημερομηνια'],
};
const named = c => plain(c).replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), at = (row, list) => { for (const n of list) { const i = row.indexOf(n); if (i >= 0) return i; } return -1; };
/** Where the prices stand in a line of names, also when a name carries the symbol as in "SPY Open". Null when one is missing. */
function columns(line) {
  const row = line.map(named), at4 = ['open', 'high', 'low', 'close'].map(k => { const i = at(row, NAMES[k]); return i >= 0 ? i : row.findIndex(n => n.split(' ').includes(k) && !/\b(time|interest|adj|adjusted)\b/.test(n)); });
  return at4.every(i => i >= 0) && new Set(at4).size === 4 ? { row, prices: at4 } : null;
}
/** Reads numbers of one file. "6.000,50" and "6000,5" come from programs with a decimal comma, "6,000.50" from the others. */
function numbers(sample) {
  const comma = sample.some(c => /^-?(\d+|\d{1,3}(\.\d{3})+),(\d{1,2}|\d{4,})$/.test(c)) && !sample.some(c => /\.\d+$/.test(c) && !/^-?\d{1,3}(\.\d{3})+$/.test(c));
  return c => { let s = String(c ?? '').replace(/[\s$€£]/g, ''); if (comma) s = s.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'); else if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, ''); return s === '' ? NaN : +s; };
}

// ---------- the time ----------
const MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
const SHORT = { z: 'UTC', utc: 'UTC', gmt: 'UTC', et: 'America/New_York', est: 'America/New_York', edt: 'America/New_York', ct: 'America/Chicago', cst: 'America/Chicago', cdt: 'America/Chicago', pt: 'America/Los_Angeles', pst: 'America/Los_Angeles', pdt: 'America/Los_Angeles', cet: 'Europe/Berlin', cest: 'Europe/Berlin', eet: 'Europe/Athens', eest: 'Europe/Athens' };
const formats = new Map(), offsets = new Map();
const zoneOk = z => { if (!formats.has(z)) { try { formats.set(z, new Intl.DateTimeFormat('en-US', { timeZone: z, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })); } catch { formats.set(z, null); } } return formats.get(z); };
/** Minutes a zone is ahead of UTC at a moment. */
function offset(zone, ms) {
  if (zone === 'UTC') return 0; const hour = Math.floor(ms / 36e5), key = zone + hour; let o = offsets.get(key); if (o === undefined) { const p = Object.fromEntries(zoneOk(zone).formatToParts(hour * 36e5).map(x => [x.type, x.value])); o = (Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute) - hour * 36e5) / 6e4; offsets.set(key, o); } return o;
}
/** The moment a clock on the wall of a zone shows `wall`, which is that date and time written as if it were UTC. */
const moment = (wall, { zone, plus = 0 }) => { const w = wall - plus * 6e4, first = w - offset(zone, w) * 6e4; return w - offset(zone, first) * 6e4; };

const CLOCK = /^[T ,_-]*(\d{1,2})(?::(\d\d)(?::(\d\d)(?:[.,]\d+)?)?|(\d\d)(\d\d)?)\s*([ap]\.?m\.?|[πμ]\.?μ\.?)?\s*(?:([+-]\d\d):?(\d\d)?|\(?([a-z][a-z_]*(?:\/[a-z_]+)*)\)?)?$/iu;
/**
 * One cell of time: { ms } when it says the exact moment, { wall } for a clock without a zone, { a, b, y, rest } while it is open which of two numbers is the month, or null.
 * `day` is true when the cell has no clock.
 */
function readTime(cell) {
  const s = cell.replace(/^'/, '').trim(); if (/^\d{10}(\.\d+)?$/.test(s)) return { ms: Math.round(+s * 1000) }; if (/^\d{13}$/.test(s)) return { ms: +s }; if (/^\d{16}$/.test(s)) return { ms: Math.floor(+s / 1000) }; if (/^\d{19}$/.test(s)) return { ms: +s.slice(0, 13) };
  if (/^\d{5}\.\d+$/.test(s) && +s > 2e4 && +s < 8e4) return { wall: Math.round((+s - 25569) * 1440) * 6e4 };   // a date as Excel counts it
  let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?!\d)/) || s.match(/^(\d{4})(\d\d)(\d\d)(?=\D|$|\d{4}(?:\d\d)?$)/); if (m) return clocked(+m[1], +m[2], +m[3], s.slice(m[0].length));
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d\d)(?!\d)/); if (m) return { a: +m[1], b: +m[2], y: m[3].length === 2 ? 2000 + +m[3] : +m[3], dot: s.includes('.') && !s.includes('/'), rest: s.slice(m[0].length) };
  const w = s.replace(/^(mon|tue|wed|thu|fri|sat|sun)[a-z]*,?\s+/i, ''), n = x => MONTHS.indexOf(x.toLowerCase()) + 1; m = w.match(/^(\d{1,2})[- ]([a-z]{3})[a-z]*[- ,]+(\d{4}|\d\d)(?!\d)/i); if (m && n(m[2])) return clocked(+m[3] % 2000 + 2000, n(m[2]), +m[1], w.slice(m[0].length));
  m = w.match(/^([a-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4})(?!\d)/i); return m && n(m[1]) ? clocked(+m[3], n(m[1]), +m[2], w.slice(m[0].length)) : null;
}
function clocked(y, mo, d, rest) {
  const day = Date.UTC(y, mo - 1, d); if (mo < 1 || mo > 12 || d < 1 || new Date(day).getUTCDate() !== d) return null; if (!rest.trim()) return { wall: day, day: true };
  const m = rest.match(CLOCK); if (!m) return null; let h = +m[1]; const min = +(m[2] ?? m[4]), half = m[6] && plain(m[6])[0]; if (half) { if (h < 1 || h > 12) return null; h = h % 12 + (/^[pμ]/.test(half) ? 12 : 0); } if (h > 24 || min > 59) return null;
  const wall = day + ((h * 60 + min) * 60 + +(m[3] ?? m[5] ?? 0)) * 1000; if (m[7]) return { ms: wall - (m[7][0] === '-' ? -1 : 1) * (Math.abs(+m[7]) * 60 + +(m[8] || 0)) * 6e4 };
  if (!m[9]) return { wall }; const zone = SHORT[m[9].toLowerCase()] || m[9]; return zoneOk(zone) ? { ms: moment(wall, { zone }), zone } : null;
}
/** 03/04 is March 4 or April 3. A number over 12 somewhere in the file decides, then points between the numbers, then which reading keeps the days off weekends and close together. */
function dayFirst(times, greek) {
  const l = times.filter(t => t && 'a' in t); if (!l.length) return false; if (l.some(t => t.a > 12)) return true; if (l.some(t => t.b > 12)) return false; if (greek || l[0].dot) return true;
  const cost = first => { const d = [...new Set(l.map(t => Date.UTC(t.y, (first ? t.b : t.a) - 1, first ? t.a : t.b) / 864e5))].sort((x, y) => x - y); return d.filter(x => [0, 6].includes(new Date(x * 864e5).getUTCDay())).length * 1000 + d.at(-1) - d[0]; }; return cost(true) < cost(false);
}

// ---------- the zone, and the start or the end of a bar ----------
/** What a file may mean when it does not say so. MetaTrader servers often run seven hours ahead of New York, so that their day ends when New York closes. */
const ZONES = [['New York time', { zone: 'America/New_York' }], ['UTC', { zone: 'UTC' }], ['Chicago time', { zone: 'America/Chicago' }], ['New York time plus seven hours', { zone: 'America/New_York', plus: 420 }], ['London time', { zone: 'Europe/London' }], ['Central European time', { zone: 'Europe/Berlin' }], ['Greek time', { zone: 'Europe/Athens' }], ['Los Angeles time', { zone: 'America/Los_Angeles' }]];
/**
 * The share of days that look like a market of New York: bars from 9:30 to 16:00 (or 13:00 on a half day), from 4:00 to 20:00, or around the hour from 17:00 in which futures rest.
 * `end` reads every time as the end of its bar.
 */
function likeness(stamps, size, end) {
  const days = new Map(), all = new Set(); for (const ms of stamps) { const b = makeBar(ms - (end ? size * 6e4 : 0), 0, 0, 0, 0), d = days.get(b.date); all.add(b.min); if (!d) days.set(b.date, [b.min, b.min]); else { d[0] = Math.min(d[0], b.min); d[1] = Math.max(d[1], b.min); } }
  let good = 0; for (const [a, z] of days.values()) if ((a === 570 && (z === 960 - size || z === 780 - size)) || (a === 240 && z === 1200 - size)) good++;
  const rests = all.has(1020 - size) && all.has(1080) && ![...all].some(m => m >= 1020 && m < 1080); return rests ? 1 : good / days.size;
}

/** Real bars out of a price file, oldest first. `zone` is what the visitor says about the times, for a file that does not say it itself. Throws an error that says what is missing. */
export function readBars(text, { zone = '' } = {}) {
  const rows = cells(text); if (!rows.length) throw new Error('The file is empty.'); let head = null, from = 0;
  for (let i = 0; i < Math.min(30, rows.length) && !head; i++) { head = columns(rows[i]); from = i + 1; }
  if (!head) {   // Without names the columns stand as everywhere: the time, or a date and a time, then open, high, low, close.
    const first = rows[0], t = readTime(first[0]), two = (t?.day || t?.rest === '') && /^\d{1,2}:?\d\d/.test(first[1] || '') ? 2 : 1, price = numbers(first.slice(two));
    if (!t || ![0, 1, 2, 3].every(k => price(first[two + k]) > 0)) throw new Error(`The file needs columns for the time, Open, High, Low and Close. Its first line is “${first.join(' ').slice(0, 80)}”.`); head = { row: two === 2 ? ['date', 'time'] : ['datetime'], prices: [0, 1, 2, 3].map(k => two + k) }; from = 0;
  }
  const body = rows.slice(from), { row, prices } = head, kd = at(row, ['date', 'day', 'ημερομηνια']), kt = at(row, ['time', 'hour', 'ωρα']), joined = kd >= 0 && kt >= 0 && body.slice(0, 5).some(r => /^\d{1,2}:?\d\d/.test(r[kt] || '') && !/^\d{9,}/.test(r[kt]));
  let k = at(row, NAMES.time); if (k < 0) k = row.findIndex((_, i) => !prices.includes(i) && body.slice(0, 5).some(r => readTime(r[i] || ''))); if (k < 0) throw new Error('The file has prices but no column with the time of each bar.');
  const said = SHORT[row[k].match(/\b(utc|gmt|est|et)\b/)?.[0]], price = numbers(body.slice(0, 400).flatMap(r => prices.map(i => r[i] || ''))), times = body.map(r => readTime(joined ? `${r[kd]} ${r[kt]}` : r[k] || '')), first = dayFirst(times, row.some(n => /[α-ω]/.test(n)));
  const list = []; let bad = 0, daily = 0, late = false;
  for (const [i, r] of body.entries()) {
    let t = times[i]; if (t && 'a' in t) t = clocked(t.y, first ? t.b : t.a, first ? t.a : t.b, t.rest); const [o, h, l, c] = prices.map(x => price(r[x]));
    if (t?.day) { daily++; continue; } if (!t || !(o > 0 && h > 0 && l > 0 && c > 0 && h >= l)) { if (list.length) bad++; else late = true; continue; } list.push({ ...t, o, h, l, c });
  }
  if (!list.length) throw new Error(daily ? 'The file has one row for each day. A test of the opening range needs bars of 5 minutes, or at most 15.' : 'No row had a readable time and prices. A row needs a time like 2026-12-23 09:30 and prices like 6869.66.');
  if (late && list.length < body.length / 2) bad = body.length - list.length;
  // How long is a bar? The step that most neighbors have.
  const stamp = x => x.ms ?? x.wall; list.sort((a, b) => stamp(a) - stamp(b)); const steps = new Map(); for (let i = 1; i < list.length; i++) { const d = (stamp(list[i]) - stamp(list[i - 1])) / 6e4; if (d > 0) steps.set(d, (steps.get(d) || 0) + 1); } const size = [...steps].sort((a, b) => b[1] - a[1])[0]?.[0] || 0;
  if (size > 60) throw new Error(`The file has one row for every ${size >= 1440 ? 'day' : `${+(size / 60).toFixed(1)} hours`}. A test of the opening range needs bars of 5 minutes, or at most 15.`);
  const exact = list.every(x => x.ms !== undefined), some = list.slice(-60 * Math.ceil(1440 / (size || 5))).slice(0, 40000), score = (z, end) => likeness(some.map(x => x.ms ?? moment(x.wall, z)), size, end), whole = size >= 1;
  // TradeStation counts ticks up and down, and its times are the end of a bar.
  const closes = row.includes('up') && row.includes('down'); let use = ZONES[0], end = closes, known = exact || !!said || !!zone;
  if (exact || said || zone) { use = [null, { zone: zone || said || 'UTC' }]; if (whole && !closes) end = score(use[1], true) >= 0.6 && score(use[1], false) < 0.2; }
  else if (whole) { let best = 0; for (const z of ZONES) for (const e of closes ? [true] : [false, true]) { const s = score(z[1], e); if (s > best + 0.05 && s >= 0.6) { best = s; use = z; end = e; known = true; } } }
  const seen = new Map(); for (const x of list) { const b = makeBar((x.ms ?? moment(x.wall, use[1])) - (end ? size * 6e4 : 0), x.o, x.h, x.l, x.c); seen.set(b.ms, b); }
  const all = [...seen.values()].sort((a, b) => a.ms - b.ms), bars = all.filter(b => b.min >= 570 && b.min < 960); if (!bars.length) throw new Error('No bar of the file falls between 9:30 and 16:00 in New York. Pick the time zone of the file and open it again.');
  const notes = [size && `${+size.toFixed(2)}-minute bars`, !exact && !said && !zone && (known ? use !== ZONES[0] && `times read as ${use[0]}, because its days then fit the market’s hours` : 'times read as New York time, because the file names no zone'), end && 'each time taken as the end of its bar', all.length > bars.length && `${(all.length - bars.length).toLocaleString('en-US')} bars outside 9:30 to 16:00 left out`, bad && `${bad.toLocaleString('en-US')} unreadable ${bad === 1 ? 'row' : 'rows'} skipped`].filter(Boolean);
  return { bars, bad, size, end, zone: use[1].plus ? 'New York +7' : use[1].zone, known, notes };
}

/** A gamma file in any of these ways of writing, as the plain table that the engine reads. */
export function plainGex(text) {
  const rows = cells(text), i = rows.findIndex(r => r.some(c => /^date$|^ημερομηνια$/.test(named(c)))); if (i < 0) return text; const [head, ...body] = rows.slice(i), kd = head.findIndex(c => /^date$|^ημερομηνια$/.test(named(c))), price = numbers(body.slice(0, 400).flatMap(r => r.filter((_, j) => j !== kd))), times = body.map(r => readTime(r[kd] || '')), first = dayFirst(times, /[α-ω]/.test(plain(head.join(''))));
  const day = t => { if (t && 'a' in t) t = clocked(t.y, first ? t.b : t.a, first ? t.a : t.b, t.rest); return t ? new Date(t.ms ?? t.wall).toISOString().slice(0, 10) : ''; };
  const called = c => { const n = named(c); return /^(total )?net ?gex\b|^gex$|^net gamma\b|^gamma exposure$/.test(n) ? 'net_gex' : /^call ?wall\b|^call resistance$/.test(n) ? 'call_wall' : /^put ?wall\b|^put support$/.test(n) ? 'put_wall' : n; };
  const unit = head.map(c => (called(c) !== 'net_gex' ? 1 : /\$ ?(m|mn)\b|\bmillions?\b/i.test(c) ? 1e6 : /\$ ?(b|bn)\b|\bbillions?\b/i.test(c) ? 1e9 : 1));
  const value = (c, by) => { const m = String(c ?? '').match(/^(.*\d)\s*(k|m|mn|b|bn)$/i), n = price(m ? m[1] : c); return Number.isFinite(n) ? n * by * (m ? { k: 1e3, m: 1e6, b: 1e9 }[m[2][0].toLowerCase()] : 1) : ''; };
  return [head.map((c, j) => (j === kd ? 'date' : called(c))).join(','), ...body.map((r, n) => head.map((_, j) => (j === kd ? day(times[n]) : value(r[j], unit[j]))).join(','))].join('\n');
}
