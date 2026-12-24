// A Greek question word by word in English, for when the Greek Wikipedia has no page that answers it: "γιατί χασμουριόμαστε" is asked again as "why yawn". The words come from Wiktionary. No DOM.
import { terms } from './deep.js';
import { overEnglish } from './lexicon.js';
import { getJson } from '../assets/lib/dom.js';

const BARE = { ά: 'α', έ: 'ε', ή: 'η', ί: 'ι', ό: 'ο', ύ: 'υ', ώ: 'ω' }, SHARP = Object.fromEntries(Object.entries(BARE).map(([a, b]) => [b, a]));
/** The accent on the last syllable of what stands before the ending: "ονειρευ" is "ονειρεύ". */
const sharp = s => { const t = s.replace(/[άέήίόύώ]/g, c => BARE[c]), m = /(?:ου|αι|ει|οι|υι|αυ|ευ|[αεηιουω])(?=[^αεηιουω]*$)/.exec(t); if (!m) return s; const at = m.index + m[0].length - 1; return t.slice(0, at) + SHARP[t[at]] + t.slice(at + 1); };
const ENDS = [
  [/ιόμαστε$|ιούνται$|ιέται$|ιόμουν$/, 'ιέμαι'], [/όμαστε$|ούνται$|άται$|ούμαστε$/, 'άμαι', 'ούμαι'], [/όμαστε$/, b => sharp(b) + 'ομαι'], [/(?:εται|ονται|εστε)$/, 'ομαι'], [/είται$/, 'ούμαι'],
  [/ουμε$|ουνε?$|ετε$|ει$|εις$|με$/, 'ω'], [/άμε$|άνε?$|άει$|άς$|ά$|άτε$|ούν$|ούμε$/, 'άω', 'ώ'], [/ούνε?$|ούμε$|εί$|είς$|είτε$/, 'ώ', 'άω'],
];
/** The word, and the forms under which a dictionary may have it: "πεινάω" and "πεινώ" for "πεινάμε". */
export const lemmas = word => { const w = word.toLowerCase(), l = [w]; for (const [end, ...by] of ENDS) if (end.test(w)) for (const b of by) { const base = w.replace(end, ''); if (base.length > 1) l.push(typeof b === 'function' ? b(base) : /^[άώύέ]/.test(b) ? base.replace(/[άέήίόύώ]/g, c => BARE[c]) + b : base + b); } return [...new Set(l)]; };
const read = async titles => { const by = new Map(); await Promise.all(Array.from({ length: Math.ceil(titles.length / 50) }, (_, i) => titles.slice(i * 50, i * 50 + 50)).map(async l => { const j = await getJson('https://en.wiktionary.org/w/api.php?' + new URLSearchParams({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', titles: l.join('|'), format: 'json', formatversion: '2', origin: '*' }), { timeout: 9000 }); for (const p of j.query?.pages || []) by.set(p.title, p.revisions?.[0]?.slots?.main?.content || ''); })); return by; };
/** Words with which a dictionary only opens a meaning: "be hungry". */
const OPENS = /^(?:be|become|grow|get|have|make|do|feel|go|take|give|cause|he|she|it|they|he\/she\/it|used|state|act|kind|type|small|large)$/i;
/** { query, words: [[Greek, English]] }, or null when a word has no English one. */
export async function across(query, kind, ask = read) {
  const l = [...new Set((String(query).toLowerCase().match(/[\p{L}\u0301]+/gu) || []))].filter(w => w.length > 2 && terms(w).length); if (!l.length || l.length > 6) return null;
  const forms = new Map(l.map(w => [w, lemmas(w)])), pages = await ask([...new Set([...forms.values()].flat())]), first = new Map(l.map(w => [w, overEnglish(forms.get(w), pages)])), more = [...first.values()].filter(x => x?.more).map(x => x.more), again = more.length ? await ask([...new Set(more)]) : new Map();
  const out = []; for (const w of l) { let x = first.get(w); if (x?.more) x = overEnglish([x.more], again); const e = x?.english && (x.english.find(e => !OPENS.test(e)) || x.english[0]); if (!e) return null; out.push([w, e]); }
  // The sentence as somebody would write it, because the search of Wikipedia reads that better than a row of words: "why do we yawn", "why is the sea salty".
  const said = w => w && out.find(([g]) => g === w)?.[1], f = String(query).toLowerCase(), we = out.find(([w]) => /(?:με|μαστε)$/.test(w)), is = /(?:^|\s)(?:είναι|ειναι)(?=\s)/.test(f), rest = out.filter(x => x !== we).map(x => x[1]), opens = kind === 'why' ? 'why' : kind === 'how' ? 'how' : 'what';
  return { query: we && opens !== 'what' ? `${opens} do we ${[said(we[0]), ...rest].join(' ')}` : is && opens === 'why' ? `why is the ${out.map(x => x[1]).join(' ')}` : `${opens} ${out.map(x => x[1]).join(' ')}`, words: out };
}
