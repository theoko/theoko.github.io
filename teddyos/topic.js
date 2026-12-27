// What a file is about: the same word with another ending, in the other alphabet or under its other name, "βιογραφικό", "viografiko" and "CV". Rules only. It runs in the frame that has no network, next to engine.js, and has no DOM.
import { focus, pageAt, plain, terms, tokenize } from './engine.js';

/** Papers that people keep, each under the names that it goes by in English and Greek. */
const SAME = [
  'CV|resume|curriculum vitae|βιογραφικό', 'invoice|τιμολόγιο', 'receipt|απόδειξη', 'contract|agreement|συμβόλαιο|σύμβαση|συμφωνητικό', 'lease|rental agreement|μισθωτήριο|ενοικιαστήριο', 'rent|ενοίκιο', 'passport|διαβατήριο', 'identity card|ID card|ταυτότητα', 'tax return|φορολογική δήλωση', 'tax|φόρος|φορολογία|φορολογικό',
  'insurance|ασφάλεια|ασφαλιστήριο|ασφάλιση', 'certificate|πιστοποιητικό|βεβαίωση', 'degree|diploma|πτυχίο|δίπλωμα', 'boarding pass|κάρτα επιβίβασης', 'ticket|εισιτήριο', 'bill|λογαριασμός', 'payslip|payroll|salary|μισθοδοσία|μισθός', 'budget|προϋπολογισμός', 'expense|έξοδα|δαπάνες', 'recipe|συνταγή', 'cover letter|συνοδευτική επιστολή', 'letter|επιστολή|γράμμα',
  'meeting minutes|πρακτικά', 'assignment|homework|coursework|εργασία', 'thesis|dissertation|διπλωματική|πτυχιακή', 'exam|εξετάσεις', 'application|αίτηση', 'warranty|guarantee|εγγύηση', 'manual|instructions|οδηγίες|εγχειρίδιο', 'power of attorney|πληρεξούσιο|εξουσιοδότηση', 'bank statement|κίνηση λογαριασμού', 'wedding|γάμος', 'trip|travel|ταξίδι', 'school|σχολείο', 'university|πανεπιστήμιο', 'house|σπίτι', 'car|αυτοκίνητο', 'electricity|power bill|ρεύμα|ηλεκτρική ενέργεια|kWh', 'water|water supply|νερό|ύδρευση', 'heating|θέρμανση', 'doctor|γιατρός|ιατρός', 'groceries|supermarket|σούπερ μάρκετ', 'rail|train|τρένο',
  'flight|πτήση', 'ferry|πλοίο', 'train|τρένο', 'trip|travel|ταξίδι', 'appointment|ραντεβού', 'meeting|συνάντηση', 'interview|συνέντευξη', 'wedding|γάμος', 'baptism|christening|βάφτιση|βάπτιση', 'conference|συνέδριο', 'concert|συναυλία', 'dentist|οδοντίατρος', 'doctor|γιατρός', 'reservation|booking|κράτηση', 'lecture|διάλεξη',
  // Places whose English name does not sound like the Greek one.
  'Greece|Ελλάδα', 'Athens|Αθήνα', 'Crete|Κρήτη', 'Corfu|Κέρκυρα', 'Rhodes|Ρόδος', 'Cyprus|Κύπρος', 'Euboea|Evia|Εύβοια',
].map(l => l.split('|').map(name => ({ name, key: tokenize(name).join(' ') })));

/** English words lose their plural, so that "taxes" finds "tax". */
export const single = w => (!/^[a-z]{4,}$/.test(w) ? w : /ies$/.test(w) && w.length > 4 ? w.slice(0, -3) + 'y' : /(?:s|x|z|ch|sh)es$/.test(w) ? w.slice(0, -2) : /[^su]s$/.test(w) ? w.slice(0, -1) : w);
/** How a word sounds, in one spelling for Greek letters and for Greek that is written with Latin ones. */
export function sound(word) {
  let w = plain(word).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  for (const [a, b] of [[/ου/g, 'u'], [/[εοu]ι|υι/g, 'i'], [/αι/g, 'e'], [/([αε])υ/g, '$1v'], [/μπ/g, 'v'], [/ντ/g, 'd'], [/γ[γκ]/g, 'g'], [/τζ/g, 'j'], [/θ/g, 'th'], [/ψ/g, 'ps'], [/[ηιυ]/g, 'i'], [/[ξχ]/g, 'x']]) w = w.replace(a, b);
  w = w.replace(/[αβγδεζκλμνοπρσςτφω]/g, c => 'avgdezklmnoprsstvo'['αβγδεζκλμνοπρσςτφω'.indexOf(c)]);
  if (/[α-ω]/.test(plain(word))) return w.replace(/(.)\1+/g, '$1');
  for (const [a, b] of [[/ou/g, 'U'], [/ph/g, 'v'], [/[eo]i|yi/g, 'i'], [/ai/g, 'e'], [/([ae])[uy](?![aeiou])/g, '$1v'], [/mb/g, 'mv'], [/mp/g, 'v'], [/nt/g, 'd'], [/g[gk]/g, 'g'], [/tz/g, 'j'], [/8/g, 'th'], [/ch|ks|kh|3/g, 'x'], [/th/g, 'T'], [/^h(?=[rl])|h(?=[aou])/g, 'x'], [/[hyu]/g, 'i'], [/w/g, 'o'], [/[bf]/g, 'v'], [/c|q/g, 'k'], [/T/g, 'th'], [/U/g, 'u']]) w = w.replace(a, b);
  return w.replace(/(.)\1+/g, '$1');
}
const heard = new Map(), hear = w => { let s = heard.get(w); if (s === undefined) { if (heard.size > 50000) heard.clear(); heard.set(w, s = sound(w)); } return s; };
const greek = w => /[α-ω]/.test(w), dull = s => s.replace(/(?<=....)[aeiou][sn]?$/, '');
const seen = new Map();
/** The words of a name: "TaxReturn2024.pdf" is tax, return and 2024. They are kept, because every question asks for them again. */
const parts = name => { let l = seen.get(name); if (!l) { if (seen.size > 70000) seen.clear(); seen.set(name, l = split(name)); } return l; };
const split = name => tokenize(name.normalize('NFC').replace(/([a-zα-ωά-ώ])(?=[A-ZΑ-Ω])/g, '$1 ').replace(/(\p{L})(?=\d)|(\d)(?=\p{L})/gu, '$& '));

/** The things that a question is about: [{ said, ways: [[stem, …]], sounds, others }]. One is found when all stems of one of its ways are there. */
export function things(words) {
  const l = words.map(w => ({ w, k: tokenize(w).filter(t => !t.includes('/')).map(single) })).filter(x => x.k.length), out = [];
  for (let i = 0; i < l.length;) {
    let n = 0, set = null; for (let j = Math.min(3, l.length - i); j > 0 && !set; j--) { const key = l.slice(i, i + j).flatMap(x => x.k).join(' '); set = SAME.find(s => s.some(x => x.key === key)); n = j; }
    const mine = l.slice(i, i + n), own = mine.flatMap(x => x.k), key = own.join(' '), more = set ? set.filter(x => x.key !== key) : []; i += n;
    const ways = [own, ...more.map(x => x.key.split(' '))]; out.push({ said: mine.map(x => x.w).join(' '), ways, sounds: ways.filter(w => w.length === 1 && w[0].length >= 4 && (greek(w[0]) || w === own)).map(w => [greek(w[0]), dull(sound(w[0]))]), others: more.map(x => x.name) });
  }
  return out;
}
/** The words of a search that are not small ones, as they were typed. */
export const subject = q => focus(q).split(/\s+/).filter(w => terms(`${w} zz`).some(t => t !== 'zz'));
/** Whether a word of a text is the one that is looked for. Three letters are too few for a beginning. */
const is = (w, t) => t === w || single(t) === w || (w.length >= 4 && t.startsWith(w)), here = (way, toks) => way.every(w => toks.some(t => is(w, t)));
/** Whether the name of a file, or of a folder that it lies in, says a thing. */
export function named(thing, path) {
  const toks = parts(path); if (thing.ways.some(w => here(w, toks))) return true; const low = plain(path); if (thing.ways[0].every(w => w.length >= 5 && low.includes(w))) return true;
  return thing.sounds.some(([el, s]) => s.length >= 4 && toks.some(t => t.length >= 4 && greek(t) !== el && hear(t).startsWith(s)));
}
/** The line of a text that says the most of the things, or null unless the text has them all: { line, words, times, snippet }. Lines count from 1. */
export function says(l, text) {
  const low = plain(text), able = l.map(x => x.ways.filter(way => way.every(w => low.includes(w)))); if (!l.length || able.some(w => !w.length)) return null; let best = null, times = 0; const all = new Set();
  text.split('\n').forEach((s, i) => { if (!s) return; const p = plain(s); if (!able.some(ways => ways.some(way => way.every(w => p.includes(w))))) return; const toks = tokenize(s), got = able.map((ways, k) => (ways.some(way => here(way, toks)) ? k : -1)).filter(k => k >= 0); if (!got.length) return; times++; for (const k of got) all.add(k); if (!best || got.length > best.words) { const w = able[got[0]].find(way => here(way, toks))[0], at = Math.max(0, p.indexOf(w) - 60); best = { line: i + 1, words: got.length, snippet: (at ? '…' : '') + s.slice(at, at + 200).trim() }; } });
  return best && all.size === l.length ? { ...best, times } : null;
}
/** Files about some things, for as long as `most` milliseconds: { found: [{ path, named, line, page, snippet, times }], read, of }. What the name says already need not stand inside. Files are { path, file, head, paper, shut, text, pages }. */
export async function about(words, files, most = 8000, go = () => true) {
  const l = things(words), found = [], open = [], end = Date.now() + most; let done = 0; if (!l.length) return { found, read: 0, of: 0 };
  let k = 0; for (const f of files) { if (++k % 3000 === 0) { await new Promise(r => setTimeout(r)); if (!go()) return null; } const left = l.filter(x => !named(x, f.path)); if (!left.length) found.push({ path: f.path, named: true, line: 0, page: 0, snippet: (f.head || '').trim().replace(/\s+/g, ' ').slice(0, 200), times: 0 }); else if (!f.shut && (!f.paper || f.text)) open.push([f, left]); }
  for (; done < open.length && Date.now() < end; done += 20) { if (!go()) return null; await Promise.all(open.slice(done, done + 20).map(async ([f, left]) => { try { const x = says(left, f.paper ? f.text : await f.file.text()); if (x) found.push({ path: f.path, named: left.length < l.length, line: x.line, page: pageAt(f.pages, x.line), snippet: x.snippet, times: x.times }); } catch { /* it is gone or cannot be read */ } })); }
  return { found, read: Math.min(done, open.length), of: open.length };
}
/** Lines and words of some files: { lines, blank, words, n, kinds: [[ending, { n, lines, words }]], bad }. */
export async function tally(files, told = () => {}, go = () => true) {
  const kinds = new Map(), all = { lines: 0, blank: 0, words: 0, n: 0, bad: 0 }; let done = 0;
  for (const f of files) { if (!go()) return null; try { const text = f.paper ? f.text || '' : await f.file.text(), rows = text.replace(/\n$/, '').split('\n'), full = rows.filter(r => r.trim()).length, words = (text.match(/[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu) || []).length, e = (/\.([a-z0-9]{1,8})$/i.exec(f.path)?.[1] || '').toLowerCase(), k = kinds.get(e) || kinds.set(e, { n: 0, lines: 0, words: 0 }).get(e); all.n++; all.lines += full; all.blank += text ? rows.length - full : 0; all.words += words; k.n++; k.lines += full; k.words += words; } catch { all.bad++; } if (++done % 50 === 0 || done === files.length) told(done, files.length); }
  return { ...all, kinds: [...kinds].sort((a, b) => b[1].lines - a[1].lines) };
}
const TODO = /^\s*(?:(?:[-*+]|\d+[.)])\s+\[ \]|[☐□])\s*(.+)$/, MARK = /(?:^|[^\p{L}\p{N}_.])(?:TODO|FIXME)(?![\p{L}\p{N}_])(?:\([^)]*\))?[:\s-]*(.*)$/u;
/** What a line leaves to do: an empty box in a list, or TODO and FIXME in capitals. Nothing for any other line. */
export function left(line) { const m = TODO.exec(line) || MARK.exec(line); if (!m) return ''; return m[1].replace(/\s*(?:\*\/|-->)\s*$/, '').trim().slice(0, 200) || line.trim().slice(0, 200); }
/** What is left to do in some files: { found: [{ path, line, text }], n }. */
export async function todos(files, most = 500, go = () => true) { const found = []; let n = 0; for (const f of files) { if (!go()) return null; try { const text = f.paper ? f.text || '' : await f.file.text(); if (!/TODO|FIXME|\[ \]|[☐□]/.test(text)) continue; text.split('\n').forEach((s, i) => { const t = left(s); if (!t) return; n++; if (found.length < most) found.push({ path: f.path, line: i + 1, text: t }); }); } catch { /* it is gone or cannot be read */ } } return { found, n }; }
