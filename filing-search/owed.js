// What a report says in the names of its loans and in its table of bought shares: rates, the years in which money has to be paid back, and what is left of a program to buy back shares. No DOM and no network.
// "1.375% Senior Notes due June 2027" has the rate and the day in its name, and no mark of tags.js says as much.

import { sentences } from './search.js';
import { figure } from './figures.js';

const MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' '), WHEN = '(?:\\p{Lu}\\p{L}{2,8}\\.? (?:\\d{1,2}, ?)?)?20\\d\\d', num = s => +s.replace(/[^\d.]/g, '');
const NAMED = new RegExp(`(?<![\\d.]|\\bto |[-–—] ?)(\\d{1,2}(?:\\.\\d+)?) ?%,? ((?:[\\p{Lu}\\d][\\p{L}\\d.-]* |and |[a-z]+ (?=(?:notes|bonds|debentures)\\b)){0,7}?)(notes|bonds|debentures)(?: \\([^)]{1,60}\\))?,? (?:due|maturing)(?: in| on)? ((?!through|after)${WHEN})`, 'giu'), GONE = /\b(?:repaid|redeemed|retired|matured|repurchased|extinguish\w*|paid off|settled)\b/i;
/** The last day of what "May 2027", "June 1, 2059" or "2030" names, to put them in order. */
export function lastDay(s) { const y = +/20\d\d/.exec(s)[0], m = MONTHS.indexOf(s.slice(0, 3).toLowerCase()), d = /\b(\d{1,2}),/.exec(s)?.[1]; return m < 0 ? Date.UTC(y, 11, 31) : d ? Date.UTC(y, m, +d) : Date.UTC(y, m + 1, 0); }
/**
 * The notes and bonds that have their rate and their year in their name: [{ name, rate, when }], the first to be paid back first. One that was paid back already is not there.
 */
export function notesOf(doc) {
  const out = new Map(), end = doc.tags?.end ?? (Date.parse(`${doc.period} UTC`) || 0), year = end && new Date(end).getUTCFullYear();
  for (const b of doc.blocks) if (/%/.test(b.s) && /\b(?:due|maturing)\b/i.test(b.s)) for (const s of b.row ? [b.s] : sentences(b.s)) for (const m of s.matchAll(NAMED)) {
    const when = m[4], k = `${num(m[1])}|${/20\d\d/.exec(when)[0]}`, o = out.get(k), gone = GONE.test(s) && +/20\d\d/.exec(when)[0] <= year; if (!o) out.set(k, { name: `${m[1]}% ${m[2]}${m[3]}`.replace(/\s+/g, ' '), rate: num(m[1]), when, gone }); else { o.gone ||= gone; if (when.length > o.when.length) o.when = when; }
  }
  return [...out.values()].filter(x => !x.gone && lastDay(x.when) >= end).map(({ gone, ...x }) => x).sort((a, b) => lastDay(a.when) - lastDay(b.when));
}

const SPAN = new RegExp(`^${WHEN}(?: ?(?:[-–—]|to) ?${WHEN})?(?: \\(\\w\\))?$`, 'u'), RATES = /^\d[\d.]* ?%?(?: ?(?:[-–—]|to) ?\d[\d.]*)? ?%(?: \(\w\))?$/;
/**
 * The first table that has a column for when its loans have to be paid back: [{ name, rate, when }] in the order of the table, rate as it stands there or ''.
 */
export function loansOf(doc) {
  for (const t of doc.tables || []) {
    const top = t.rows.slice(0, 3).map(r => r.join(' ')).join(' '); if (!/\bmaturit|\bmatur(?:e|es|ing)\b|\bdue date/i.test(top) || /securit(?:y|ies)|derivativ|swap|contracts?\b|lease|investment|deposit/i.test(`${t.head} ${top}`.replace(/securities (?:act|exchange)/gi, ''))) continue;
    const l = []; for (const r of t.rows) { const when = r.slice(1).findLast(c => SPAN.test(c)); if (when && /\p{L}{3}/u.test(r[0]) && r.length > 2 && !/^total|^\(|\b(?:dates?|price)\b/i.test(r[0])) l.push({ name: r[0], rate: r.slice(1).find(c => RATES.test(c))?.replace(/ \(\w\)$/, '') || '', when: when.replace(/ \(\w\)$/, '') }); } if (l.length > 1) return l;
  } return [];
}

const LEFT = /(?:may|remain\w*) .{0,30}\bbe (?:re)?purchased|remaining (?:authori[sz]|under|share repurchase)|(?:left|available) (?:for|under) .{0,30}(?:repurchase|program|plan)/i, NOTE = /^\(?(?:\d{1,2}|[a-z])\)$/i;
/**
 * What is left for buying back shares, from the table of them that every report has to show: { v, money: false for a number of shares, unit, s }, or null. The last month counts, and the total only when it has a number of its own for this.
 */
export function leftToBuy(doc) {
  for (const t of doc.tables || []) {
    const at = t.rows.findIndex(r => r.some(c => LEFT.test(c))); if (at < 0) continue; const head = t.rows[at], name = head.find(c => LEFT.test(c)), here = head.indexOf(name); if (here < 2 || here < head.length - 2) continue;
    const money = !/number of (?:shares|units)|^(?:maximum|approximate) shares/i.test(name) || /\bvalue|dollar/i.test(name), said = /\bin (thousands|millions|billions)\b/i.exec(name)?.[1].toLowerCase(); let last = null;
    for (const r of t.rows.slice(at + 1)) { if (r.length < 2 || /^period\b/i.test(r[0])) continue; const cells = r.slice(1).filter(c => !NOTE.test(c)), f = figure(cells.at(-1) || ''); if (f && !f.pct && (cells.length >= here || (cells.length > 1 && money && /^[$€£]/.test(f.s) && /^total/i.test(r[0])))) last = f; }
    if (last) return { v: last.v, s: last.s, money, unit: Math.abs(last.v) >= 1e6 ? '' : said || (money ? t.unit : '') };
  } return null;
}
