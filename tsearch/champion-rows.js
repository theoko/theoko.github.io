// How the lists of champions are written down, and what turns them into rows and names. No DOM and no network here.
import { fold } from './figures.js';

/** One name in a line: key = English = Greek = how people write it, folded. */
export const names = text => Object.fromEntries(text.trim().split('\n').map(l => { const [key, en, el, re] = l.split(' = '); return [key, [en, el, re]]; }));

const LAND = /^[A-Z]{2}$/, plain = s => fold(s).replace(/’/g, "'").replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[- ]/g, '[- ]'), short = s => { const [first, last] = s.split(' / '); return last ? `(?:${plain(first)} )?${plain(last)}` : plain(first); };
/** One person in a line: key = first name / last name = the same in Greek = more, folded. The last name alone is enough, unless the name has no slash. more: other ways to write it, or two letters for the country. */
export const people = text => Object.fromEntries(text.trim().split('\n').map(l => { const [key, en, el, more = ''] = l.split(' = '); return [key, [en.replace(' / ', ' '), el.replace(' / ', ' '), [short(en), short(el), ...(more && !LAND.test(more) ? [more] : [])].join('|')]]; }));
/** The countries of the people in such a text. */
export const lands = text => Object.fromEntries(text.trim().split('\n').map(l => l.split(' = ')).filter(l => LAND.test(l[3])).map(l => [l[0], l[3]]));

/** A row is "year winner runner-up score host", and - stands for what is not known. Two winners or hosts have a + between them. In a score, P goals on penalties, X extra time. */
export const rows = text => text.trim().split('\n').flatMap(l => l.split(' | ')).map(r => { const [y, w, r2, s, h] = r.split(' '); const l = v => (v && v !== '-' ? v.split('+') : []); return { y: +y, w: l(w), r: l(r2), s: s && s !== '-' ? s : '', h: l(h) }; });
/** Winners one after the other from one year on, and - for a year without. */
export const run = (from, text) => text.trim().split(/\s+/).flatMap((w, i) => (w === '-' ? [] : [{ y: from + i, w: w.split('+'), r: [], s: '', h: [] }]));
