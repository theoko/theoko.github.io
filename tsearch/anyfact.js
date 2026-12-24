// "minimum wage in Spain", "ταχυδρομικός κώδικας Αθήνας": any fact that Wikidata keeps, found by the name that Wikidata itself gives to it. facts.js knows the ways to ask for the common ones; here nothing is listed, so a fact that is added there tomorrow can be asked for tomorrow. No DOM and no network here.
import { fold, words } from './text.js';
import { SAY, UNITS, dateText, valid } from './compare.js';
import { greekDate, greekNumber, old, rest, stale } from './facts.js';

const isGreek = s => /\p{Script=Greek}/u.test(s), EN = /^(?:(?:(?:what|which|who)(?:['’]s| is| are| was| were)?|how (?:much|high|many) (?:is|are)|tell me|find|show me) )?(?:the |an? )?(?:current |present |average |official )?/, EL = /^(?:(?:ποι(?:οσ|α|ο|οι|εσ)|τι|ποσ(?:οσ|η|ο|οι|εσ|α)) )?(?:(?:ειναι|ηταν|εχει) )?(?:(?:ο|η|το|οι|τα|του|τησ) )?(?:σημεριν(?:οσ|η|ο) |επισημ(?:οσ|η|ο) )?/;
const LINK = /(?<!\p{L})(?:(?:of|in|for|at|on)(?: the)?|του|τησ|των|στον|στη|στην|στο|στα|στουσ|στισ|για(?: (?:το|την|τη|τον|τουσ|τα|τισ))?)(?!\p{L})/gu, LEAD = /^(?:the|a|an|ο|η|το|οι|τα|του|τησ|των|την|τη|τον) /;
const tidy = s => s.trim().replace(/\s+/g, ' ');
/** How a search can be cut into the name of a fact and its subject: [{ noun, name }], the clearest cut first. The words keep their accents. loose: nothing stands between the two, as in "vat greece". */
export function cuts(query) {
  const q = tidy(String(query).normalize('NFC').replace(/[?;.!\s]+$/u, '')), f = fold(q); if (f.length !== q.length || q.length > 90) return []; const at = (isGreek(q) ? EL : EN).exec(f)[0].length, out = [], put = (noun, name, loose) => { noun = tidy(noun); name = tidy(name); const n = LEAD.exec(fold(name))?.[0].length || 0; name = name.slice(n); if (/\p{L}{2}/u.test(noun) && noun.split(' ').length <= 5 && /[\p{L}\p{N}]{2}/u.test(name) && !out.some(x => x.noun === noun && x.name === name)) out.push({ noun, name, loose }); };
  for (const m of f.slice(at).matchAll(LINK)) put(q.slice(at, at + m.index), q.slice(at + m.index + m[0].length), false);
  const s = /^(.+?)['’]s? (.+)$/.exec(q.slice(at)); if (s) put(s[2], s[1], false);
  const w = q.slice(at).split(' '); if (!out.length && w.length > 1 && w.length < 7) for (let i = 1; i < w.length; i++) { put(w.slice(0, i).join(' '), w.slice(i).join(' '), true); put(w.slice(i).join(' '), w.slice(0, i).join(' '), true); } return out;
}
/** The kinds of values that can be told in words. Numbers of catalogues, pictures and maps are none. */
const TOLD = { 'wikibase-item': 'i', quantity: 'n', time: 'd', string: 's', monolingualtext: 't', 'external-id': 's' }, plain = s => words(String(s).replace(/[-‐–/]/g, ' ')).join(' ');
/** Of what Wikidata finds for a noun, the facts that are called just that, at most three: "vat" is the "VAT rate", "history" the "history of topic". A noun that only begins like one of them is not it. */
export function properties(found, noun) {
  const k = plain(noun); return (found || []).filter(p => TOLD[p.datatype] && !(p.datatype === 'external-id' && /\b(?:ID|identifier|username|handle)\b/i.test(p.label || '')) && [p.match?.text, p.label].some(t => t && k && [k, `${k} rate`, `${k} of topic`, `${k} type`].includes(plain(t)))).filter((p, i, l) => l.findIndex(x => x.id === p.id) === i).slice(0, 3).map(p => ({ id: p.id, label: p.label, kind: TOLD[p.datatype] }));
}
/** "History of Rome: history of Rome" is no answer: every word of it stands in the search. */
export const trivial = (names, query) => { const q = new Set(words(query)); return names.length === 1 && words(names[0].name).every(w => q.has(w)); };
const place = u => /Q(\d+)$/.exec(u || '')?.[1] || '1', year = s => { const y = /^\+0*(\d+)/.exec((s.qualifiers?.P585 || [])[0]?.datavalue?.value?.time || ''); return y ? y[1] : ''; };
/** The value in words: { text, note } or { ids } for names, or { n, unit, note } when the unit still needs its name; null when Wikidata has none, or has several that do not agree. */
export function value(claims, { id, kind }, lang, today = '') {
  const l = valid(claims?.[id], kind), v = l.map(s => s.mainsnak.datavalue.value), el = lang === 'el'; if (!l.length) return null;
  if (kind === 'i') { const ids = [...new Set(v.map(x => x.id).filter(Boolean))]; return ids.length ? { ids } : null; }
  if (kind === 'd') { const t = el ? greekDate(v[0]) : dateText(v[0]); return t ? { text: t, note: '' } : null; }
  if (kind === 't') { const own = v.filter(x => x.language === lang), t = [...new Set((own.length ? own : v.filter(x => x.language === 'en').length ? v.filter(x => x.language === 'en') : v).map(x => x.text))].slice(0, 4).join(', '); return t ? { text: t, note: '' } : null; }
  if (kind === 's') { const t = [...new Set(v.filter(x => typeof x === 'string'))]; return t.length ? { text: t.slice(0, 4).join(', ') + rest(t.length - 4, el), note: '' } : null; }
  const n = v.map(x => +x.amount), dates = l.map(year); if (!Number.isFinite(n[0]) || (n.length > 1 && !dates[0] && n.some(x => Math.abs(x - n[0]) > 0.02 * Math.abs(n[0])))) return null;
  const u = UNITS[place(v[0].unit)], many = n[0].toLocaleString(el ? 'el-GR' : 'en-US', { maximumFractionDigits: 2 }), note = dates[0], more = today && old(+note, today) ? { old: stale(+note, el) } : {}; if (place(v[0].unit) === '11229') return { text: `${many}%`, note, ...more }; if (u) { const t = SAY[u[0]](n[0] * u[1] + (u[2] || 0)); return { text: u[0] === '' ? many : el ? greekNumber(t) : t, note, ...more }; }
  return { n: n[0], text: many, unit: `Q${place(v[0].unit)}`, note, ...more };
}
