// Two subjects side by side. Reads which two a search names, and turns what Wikidata says about both into rows. No DOM and no network here, so tests can import it.
import { words } from './text.js';
import { written } from './titles.js';

const VS = /^(.+?)\s+(?:vs\.?|versus|εναντίον)\s+(.+)$/iu, OR = /^(.+?)\s+(?:or|ή)\s+(.+)$/iu, trimmed = s => s.trim().replace(/^(?:the|a|an|ο|η|το|οι|τα|του|της|των)\s+(?=\S)/iu, '').replace(/[?;.!,]+$/u, '').trim();
const ASK = /^(?:compare|comparison(?:\s+of|\s+between)?|(?:what(?:['’]s|\s+is|\s+are)?\s+)?(?:the\s+)?differences?(?:\s+between)?|how\s+(?:is|are|does|do)(?=.+\bdifferent\s+from\b)|σύγκριση|σύγκρινε|συγκριση|συγκρινε|(?:ποι(?:α|ες)\s+)?(?:είναι\s+)?(?:η\s+|οι\s+)?διαφορ(?:ά|ές|α|ες)(?:\s+μεταξύ|\s+μεταξυ|\s+ανάμεσα(?:\s+σε)?)?)\s+(.+?)\s+(?:and|with|to|vs\.?|versus|(?:different\s+)?from|και|με|από|απο)\s+(.+)$/iu;
/** The two names in "A vs B", "compare A and B" or "difference between A and B". "A or B" is `loose`: it only counts when both are names of pages. */
export function sides(query) { const q = query.trim().replace(/\s+/g, ' '); for (const [re, loose] of [[ASK, false], [VS, false], [OR, true]]) { const m = re.exec(q), a = m && trimmed(m[1]), b = m && trimmed(m[2]); if (a && b && a.length < 60 && b.length < 60 && words(a).join() !== words(b).join()) return { a, b, loose }; } return null; }

const bare = t => t.replace(/\s*\([^)]*\)$/, '');
/** The words of a title without what only says that it is a company or a club: "Tesla, Inc." is called Tesla, "Delta Air Lines" Delta, "Chelsea F.C." Chelsea. */
const FORM = /^(.*[^\s,])[\s,]+(?:inc|corp|corporation|company|co|ltd|limited|plc|llc|ag|sa|se|nv|spa|group|holdings|air ?lines?|airways|(?:a\.?)?f\.?c)\.?$/i;
const called = t => { let s = bare(t); while (FORM.test(s)) s = s.replace(FORM, '$1'); return words(s); };
/** The pages of the index that carry this name, in English or in Greek. Only the accent tells Αθήνα the city from Αθηνά the goddess, and without one the first in line is meant, the city. */
export function pagesOf(engine, name) {
  const k = words(name).join(' '), forms = d => [d.t, bare(d.t), d.e, bare(d.e)].filter(t => t && words(t).join(' ') === k), out = engine.docs.filter(d => !d.note && !d.own && d.i < engine.base && forms(d).length);
  if (out.length > 1) { const low = t => written(t).toLowerCase(), like = t => out.filter(d => forms(d).some(x => low(x) === low(t))), typed = like(name), first = engine.docs[engine.titles.as(name)]; return typed.length ? typed : out.includes(first) ? like(forms(first)[0]) : out; }
  if (out.length) return out; const s = engine.names.find(name).find(f => f.from === 0 && f.to === words(name).length), i = s?.i ?? engine.stems.get(words(name).map(w => engine.stem(w)).filter(Boolean).join(' ')); return i == null || engine.docs[i].note ? [] : [engine.docs[i]];
}
const near = (engine, a, b) => { const k = engine.ix.k; let s = 0; for (let c = 0; c < k; c++) s += engine.vec[a * k + c] * engine.vec[b * k + c]; return s; };
/** The page of each side, or null where the index has none. Of several pages with one name, the two that belong together: "Rust vs Go" is about the languages. */
export function pairOf(engine, { a, b }) { const A = pagesOf(engine, a), B = pagesOf(engine, b); if (!A.length || !B.length) return [A[0] || null, B[0] || null]; let best = null; for (const x of A) for (const y of B) if (x !== y) { const s = near(engine, x.i, y.i); if (!best || s > best[2]) best = [x, y, s]; } return best ? best.slice(0, 2) : [A[0], null]; }

/** What a short description says the subject is, as word beginnings: "Major river in South America" → river. Where it is from says nothing about what it is. */
const PLAIN = new Set('the and for its was has one two new old born since who also than american british english french german greek italian spanish european african asian south north east west southern northern eastern western central first second third major minor large largest small smallest common known used type form kind member part group several many various between which with from that their near former ancient modern world'.split(' '));
const KIND = new Map(Object.entries({ car: 'automotive automobile automaker carmaker vehicle vehicles car cars', firm: 'company corporation manufacturer manufacturing conglomerate retailer' }).flatMap(([k, l]) => l.split(' ').map(w => [w, k])));
const about = s => new Set(words(s || '').filter(w => w.length > 2 && !PLAIN.has(w)).map(w => KIND.get(w) || w.slice(0, 5)));
export const alike = (a, b) => { const x = about(a), y = about(b); let n = 0; for (const w of x) if (y.has(w)) n++; return n; };
/** Pages that only list what a name can mean. */
export const vague = p => !p || /^(topics referred to|name list|(male |female |unisex )?(given|first) name|(family|sur)[ -]?name|surname|list of|wikimedia|σελίδα αποσαφήνισης|(ανδρικό |γυναικείο )?όνομα|επώνυμο)/i.test(p.about || '') || /^(list of|κατάλογος)\b/i.test(p.title);
/** The pages that a name can mean: called just that, or with one more word. A page that is read much less than the one the name leads to (now) is left out. */
function carry(found, name, now) {
  const k = words(name); return found.flatMap(p => { const t = called(p.title), same = t.join() === k.join(), part = t.length === k.length + 1 && (k.every((w, i) => t[i] === w) || k.every((w, i) => t[i + 1] === w)); return vague(p) || p.title === now?.title || !(same || part) || (now && (p.read || 0) * 10 < (now.read || 0)) ? [] : [{ p, same }]; });
}
const spaced = p => ' ' + words(bare(p.title)).join(' ') + ' ', includes = (p, other) => spaced(p).includes(spaced(other)), weight = (p, same) => (same ? 0.3 : 0) + Math.log10(1 + (p.read || 0));
/** Of the pages found for a name, the one that is the same kind of thing as the other side, and of those the one that is read most: "cold" next to influenza is the common cold.
 *  now: the page that the name leads to by itself. Another one takes its place only when it has something in common with the other side and is not much less read. */
export function kindred(found, name, other, now = null) {
  let best = null; for (const { p, same } of carry(found, name, now)) { if (p.title === other.title || includes(p, other)) continue; const n = alike(p.about, other.about); if (!n && (now || !same)) continue; const s = (now ? 1 : 2) * n + weight(p, same); if (!best || s > best.s) best = { p, s }; }
  return best?.p || null;
}
/** What else a name can mean, most read first: other pages that are called just that. */
export const besides = (found, name, chosen, most = 3) => [...new Map(carry(found, name, chosen && { title: chosen.title }).filter(c => c.same).map(c => [c.p.title, c.p])).values()].sort((a, b) => b.read - a.read).slice(0, most).map(p => p.title);
/** When both names were read wrongly, or neither leads to a page by itself: the two pages that belong together. "Oracle vs SAP" is about two companies, not about a prophet and a tree. */
export function pairUp(A, B, [a, b], [x, y] = [null, null]) {
  const some = (l, n, now) => carry(l, n, now).filter(c => c.same || !now), right = some(B, b, y); let best = null; for (const l of some(A, a, x)) for (const r of right) { const n = l.p.title === r.p.title || includes(l.p, r.p) || includes(r.p, l.p) ? 0 : alike(l.p.about, r.p.about); if (!n) continue; const s = n + weight(l.p, l.same) + weight(r.p, r.same); if (!best || s > best.s) best = { pair: [l.p, r.p], s }; }
  return best?.pair || null;
}

/** Units by what they measure, with the size of one. The numbers after Q are Wikidata's. */
export const UNITS = { 712226: ['area', 1e6], 25343: ['area', 1], 35852: ['area', 1e4], 232291: ['area', 2589988.11], 11573: ['length', 1], 828224: ['length', 1000], 174728: ['length', 0.01], 174789: ['length', 0.001], 218593: ['length', 0.0254], 3710: ['length', 0.3048], 253276: ['length', 1609.344], 11570: ['mass', 1], 41803: ['mass', 0.001], 191118: ['mass', 1000], 613726: ['mass', 1e21], 13147228: ['dense', 1000], 844211: ['dense', 1], 100995: ['mass', 0.45359237], 25267: ['heat', 1, 0], 42289: ['heat', 5 / 9, -32 * 5 / 9], 11579: ['heat', 1, -273.15], 573: ['time', 86400], 25235: ['time', 3600], 7727: ['time', 60], 11574: ['time', 1], 5151: ['time', 2629746], 577: ['time', 31556952], 1092296: ['time', 31556952], 4917: ['usd', 1], 180154: ['speed', 1], 182429: ['speed', 3.6], 3674704: ['speed', 3600], 25250: ['volt', 1], 11229: ['percent', 1], 1: ['', 1], 199: ['', 1] };
const small = (n, d = 3) => n.toLocaleString('en-US', { maximumSignificantDigits: d }), whole = n => n.toLocaleString('en-US', { maximumFractionDigits: 0 }), big = n => { const a = Math.abs(n), [d, w] = a >= 1e12 ? [1e12, ' trillion'] : a >= 1e9 ? [1e9, ' billion'] : a >= 1e6 ? [1e6, ' million'] : [1, '']; return d === 1 ? (a >= 1000 ? whole(n) : small(n, 4)) : small(n / d, a / d >= 100 ? 3 : 3) + w; };
export const SAY = {
  '': n => (Number.isInteger(n) && Math.abs(n) < 1e6 ? whole(n) : big(n)), usd: n => '$' + big(n), area: n => (n >= 1e6 ? `${n >= 1e8 ? whole(n / 1e6) : small(n / 1e6)} km²` : `${small(n)} m²`), length: n => (n >= 1e4 ? `${n >= 1e6 ? whole(n / 1000) : small(n / 1000)} km` : n >= 1 ? `${n >= 100 ? whole(n) : small(n)} m` : n >= 0.01 ? `${small(n * 100)} cm` : `${small(n * 1000)} mm`),
  mass: n => (n >= 1e15 ? `${(e => `${small(n / 10 ** e)} × 10${[...String(e)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')} kg`)(Math.floor(Math.log10(n)))}` : n >= 1000 ? `${big(n / 1000)} t` : n >= 1 ? `${small(n)} kg` : `${small(n * 1000)} g`), dense: n => `${small(n / 1000)} g/cm³`, heat: n => `${small(n, 4)} °C`, speed: n => `${small(n)} km/h`, volt: n => `${small(n, 4)} V`, percent: n => `${small(n, 4)}%`,
  time: n => { for (const [s, one, many] of [[31556952, 'year', 'years'], [86400, 'day', 'days'], [3600, 'hour', 'hours'], [60, 'minute', 'minutes'], [1, 'second', 'seconds']]) if (n >= s * (s === 31556952 ? 2 : 1)) return `${small(n / s)} ${n === s ? one : many}`; return `${small(n)} seconds`; },
};
/** What is compared, in this order. n: a number with its unit, d: a date, i: names. A word after it limits a number to that measure. */
export const FACTS = [
  ['P36', 'Capital', 'i'], ['P30', 'Continent', 'i'], ['P17', 'Country', 'i'], ['P1082', 'People', 'n', ''], ['P2046', 'Area', 'n', 'area'], ['P2131', 'Economy (GDP)', 'n', 'usd'], ['P2132', 'GDP per person', 'n', 'usd'], ['P2250', 'Life expectancy', 'n', 'time'], ['P1081', 'Human development index', 'n', ''], ['P37', 'Official language', 'i'], ['P38', 'Currency', 'i'],
  ['P27', 'Citizen of', 'i'], ['P569', 'Born', 'd'], ['P19', 'Born in', 'i'], ['P570', 'Died', 'd'], ['P106', 'Occupation', 'i'], ['P101', 'Field', 'i'], ['P800', 'Known for', 'i'],
  ['P178', 'Developer', 'i'], ['P112', 'Founded by', 'i'], ['P577', 'First published', 'd'], ['P571', 'Began', 'd'], ['P580', 'Start', 'd'], ['P582', 'End', 'd'], ['P1120', 'Deaths', 'n', ''], ['P576', 'Ended', 'd'], ['P159', 'Based in', 'i'], ['P169', 'Chief executive', 'i'], ['P1128', 'Employees', 'n', ''], ['P2139', 'Revenue', 'n', 'usd'], ['P2295', 'Net profit', 'n', 'usd'], ['P277', 'Written in', 'i'], ['P275', 'License', 'i'], ['P3966', 'Style', 'i'], ['P7078', 'Types', 'i'],
  ['P2048', 'Height', 'n', 'length'], ['P2044', 'Elevation', 'n', 'length'], ['P2043', 'Length', 'n', 'length'], ['P2067', 'Mass', 'n', 'mass'], ['P2054', 'Density', 'n', 'dense'], ['P2386', 'Diameter', 'n', 'length'], ['P2120', 'Radius', 'n', 'length'], ['P2146', 'Time around its star', 'n', 'time'], ['P2076', 'Temperature', 'n', 'heat'], ['P246', 'Symbol', 's'], ['P1086', 'Atomic number', 'n', ''], ['P2101', 'Melts at', 'n', 'heat'], ['P2102', 'Boils at', 'n', 'heat'], ['P2052', 'Top speed', 'n', 'speed'], ['P7862', 'Pregnancy', 'n', 'time'], ['P4214', 'Longest life', 'n', 'time'], ['P141', 'Conservation status', 'i'],
  ['P50', 'Author', 'i'], ['P57', 'Director', 'i'], ['P86', 'Composer', 'i'], ['P175', 'Performer', 'i'], ['P495', 'From', 'i'], ['P136', 'Genre', 'i'], ['P828', 'Cause', 'i'], ['P780', 'Symptoms', 'i'],
];
/** Facts that say the same as one that is there already. */
const SAME = { P2120: ['P2386'], P571: ['P577'] };
const year = t => { const m = /^([+-])0*(\d+)-(\d\d)-(\d\d)/.exec(t || ''); return m && { y: +m[2] * (m[1] === '-' ? -1 : 1), m: +m[3], d: +m[4] }; }, order = t => { const x = year(t); return x ? x.y * 10000 + x.m * 100 + x.d : -Infinity; }, last = s => Math.max(-Infinity, ...(s.qualifiers?.P585 || []).map(q => order(q.datavalue?.value?.time)));
const MONTHS = 'January February March April May June July August September October November December'.split(' ');
export function dateText({ time, precision }) { const x = year(time); if (!x) return ''; const a = Math.abs(x.y), era = x.y < 0 ? ' BC' : ''; if (precision >= 11 && x.m && x.d) return `${MONTHS[x.m - 1]} ${x.d}, ${a}${era}`; if (precision === 10 && x.m) return `${MONTHS[x.m - 1]} ${a}${era}`; if (precision >= 9) return a + era; if (precision === 8) return `${Math.floor(a / 10) * 10}s${era}`; if (precision === 7) { const c = Math.ceil(a / 100), t = c % 100; return `${c}${t > 10 && t < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][c % 10] || 'th'} century${era}`; } return ''; }
/** The statements that count: the preferred ones if there are any, without those that ended or that are about a part of the subject. */
export function valid(l, kind) {
  l = (l || []).filter(s => s.rank !== 'deprecated' && s.mainsnak?.snaktype === 'value' && s.mainsnak.datavalue); const top = l.filter(s => s.rank === 'preferred'); if (top.length) l = top; const now = l.filter(s => !s.qualifiers?.P582); if (now.length) l = now;
  if (kind === 'n') { const all = l.filter(s => !s.qualifiers?.P518); if (all.length) l = all; l = [...l].sort((a, b) => last(b) - last(a) || 0); } return l;
}
/** Of these a place can have several at once: a VAT of 20% with a lower one for food, or two voltages. */
const MANY = new Set(['percent', 'volt']);
/** One fact of one subject: { text } with n for numbers, or { ids } for names that still need a label. Several numbers without a date that do not agree, such as the coldest and the hottest spot of a planet, are no single fact. */
export function fact(claims, [p, , kind, measure]) {
  const l = valid(claims?.[p], kind), v = l.map(s => s.mainsnak.datavalue.value); if (!l.length) return null;
  if (kind === 'n') {
    const all = l.map((s, i) => { const u = UNITS[/Q(\d+)$/.exec(v[i].unit)?.[1] || 1], y = last(s); return u && u[0] === measure && Number.isFinite(+v[i].amount) && { n: +v[i].amount * u[1] + (u[2] || 0), year: y > 0 ? Math.floor(y / 10000) : null, mean: (s.qualifiers?.P1480 || []).some(q => q.datavalue?.value?.id === 'Q2796622') }; }).filter(Boolean), x = all.find(f => f.mean) || all[0]; if (!x) return null;
    if (!x.mean && !all.some(f => f.year)) { const n = all.map(f => f.n), hi = Math.max(...n); if (hi - Math.min(...n) > 0.2 * Math.max(...n.map(Math.abs))) return MANY.has(measure) && n.length < 6 ? { n: hi, text: [...new Set(n)].sort((a, b) => b - a).map(SAY[measure]).join(', '), year: null } : null; } return { n: x.n, text: SAY[measure](x.n), year: x.year };
  }
  if (kind === 'd') { const x = [...v].sort((a, b) => order(a.time) - order(b.time))[0], text = dateText(x); return text ? { text, at: order(x.time) } : null; } if (kind === 's') { const t = [...new Set(v.filter(x => typeof x === 'string'))]; return t.length ? { text: t.slice(0, 4).join(', '), rest: Math.max(0, t.length - 4) } : null; }
  const ids = [...new Set(v.map(x => x.id).filter(Boolean))]; return ids.length ? { ids } : null;
}
/** The facts that both subjects have, most telling first. names: number → label. self: the subjects' own numbers, because Greece says that it lies in Greece. */
export function rowsOf(a, b, names = {}, self = [], most = 12) {
  // Of a long list, what the other one does not have comes first: that is the difference.
  const say = (f, o) => { if (!f.ids) return f; const ids = f.ids.length > 3 ? [...f.ids].sort((a, b) => o.ids.includes(a) - o.ids.includes(b)) : f.ids, l = ids.filter(i => !self.includes(i)).map(i => names[i]).filter(Boolean); return l.length ? { text: l.slice(0, 3).join(', ') + (l.length > 3 ? ` and ${l.length - 3} more` : '') } : null; };
  const rows = []; for (const F of FACTS) { if ((SAME[F[0]] || []).some(p => rows.some(r => r.p === p)) || (F[0] === 'P17' && (a?.P580 || b?.P580))) continue;  const x = fact(a, F), y = fact(b, F), s = x && y && say(x, y), t = s && say(y, x); if (t) rows.push({ p: F[0], label: F[1], a: s, b: t, same: s.text === t.text, ...(F[2] === 'n' && F[3] !== 'heat' && s.n > 0 && t.n > 0 && { ratio: s.n / t.n }) }); }
  // The same answer on both sides tells less than a difference, so it is the first to go when there is no room.
  if (rows.length > most) for (let i = rows.length - 1; i >= 0 && rows.length > most; i--) if (rows[i].same) rows.splice(i, 1); return rows.slice(0, most);
}
/** The names that rowsOf() will want, as Wikidata numbers. */
export function wanted(a, b) { const ids = new Set(); for (const F of FACTS) { const x = F[2] === 'i' && fact(a, F), y = x && fact(b, F); if (y) for (const i of [...x.ids.slice(0, 6), ...y.ids.slice(0, 6)]) ids.add(i); } return [...ids]; }
export const times = r => { const x = r > 1 ? r : 1 / r; return x < 1.05 ? 'about the same' : `${x < 10 ? x.toFixed(1) : x < 1000 ? Math.round(x) : big(x)}×`; };
