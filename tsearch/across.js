// A Greek question word by word in English, for when the Greek Wikipedia has no page that answers it: "γιατί χασμουριόμαστε" is asked again as "why yawn". The words come from Wiktionary. No DOM.
import { terms } from './deep.js';
import { part } from './lexicon.js';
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
/** Words with which a dictionary only opens a meaning: "be hungry", "grow old". */
const OPENS = /^(?:be|become|grow|get|have|make|do|feel|go|take|give|cause|he|she|it|they|he\/she\/it|used|state|act|kind|type|small|large)$/i;
/** What a page of the dictionary says that a Greek word means, the first meaning first: { english: ["grow old", "age"], verb }, or { more } with the word that it is a form of. */
export function meanings(names, pages) {
  let more = ''; for (const name of names) {
    const out = []; let verb = false; for (const line of part(pages.get(name), 'Greek').split('\n')) {
      if (!/^#+ /.test(line)) continue; const form = /\{\{(?:[a-z -]+ of|alt form)\|el\|([^|{}]+)/.exec(line), alone = /\{\{lb\|el\|impersonal/.test(line); if (form) { more ||= form[1].replace(/[[\]]/g, ''); continue; } if (/^##/.test(line) && !alone) continue; // "it rains" is what "βρέχει" means by itself, besides being a form of another word
      let t = line.replace(/^#+ /, '').replace(/\{\{l-UK-US\|([^|{}]+)\|([^|{}]+)[^{}]*\}\}/g, '$1$2'), u; do { u = t; t = t.replace(/\{\{(?:l|link|m)\|en\|([^|{}]+)[^{}]*\}\}/g, '$1').replace(/\{\{[^{}]*\}\}/g, ''); } while (t !== u);
      t = t.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\][a-z]*/g, '$1').replace(/'{2,}|\([^)]*\)|<[^>]*>/g, '').trim(); if (!out.length) verb = alone || /^to /.test(t);
      for (const x of t.split(/[,;:]| or /)) { const w = x.trim().replace(/^of (\S+) colou?r.*$/i, '$1').replace(/^(?:to|an?|the|it is|it) /i, '').replace(/[.\s]+$/, ''); if (/^[a-z][a-z' -]*$/i.test(w) && w.split(' ').length < 4 && !out.includes(w)) out.push(w); }
    } if (out.length) return { english: out.slice(0, 8), verb };
  } return more ? { more } : null;
}
/** The English word that a question would use: of the first three the one that stands alone, else what follows "be" in "be hungry". */
const best = l => l.slice(0, 3).find(x => !x.includes(' ') && !OPENS.test(x)) || l[0].split(' ').filter(x => !OPENS.test(x)).join(' ') || l[0];
/** { query, words: [[Greek, English]] }, or null when a word has no English one. */
export async function across(query, kind, ask = read) {
  const l = [...new Set((String(query).toLowerCase().match(/[\p{L}\u0301]+/gu) || []))].filter(w => w.length > 2 && terms(w).length); if (!l.length || l.length > 6) return null;
  const forms = new Map(l.map(w => [w, lemmas(w)])), pages = await ask([...new Set([...forms.values()].flat())]), first = new Map(l.map(w => [w, meanings(forms.get(w), pages)])), more = [...first.values()].filter(x => x?.more).map(x => x.more), again = more.length ? await ask([...new Set(more)]) : new Map();
  const out = []; for (const w of l) { let x = first.get(w); if (x?.more) x = meanings([x.more], again); if (!x?.english) return null; out.push({ w, e: best(x.english), verb: x.verb, state: x.verb && !x.english.slice(0, 3).some(e => !e.includes(' ') && !OPENS.test(e)) }); }
  // The sentence as somebody would write it, because the search of Wikipedia reads that better than a row of words: "why do we yawn", "why is the sea salty", "how do cats purr".
  const opens = ['why', 'how', 'where', 'when', 'who'].includes(kind) ? kind : 'what', verb = opens !== 'what' && out.find(x => x.verb), rest = out.filter(x => x !== verb).map(x => x.e).join(' '), we = verb && /(?:με|μαστε)$/.test(verb.w), all = out.map(x => x.e).join(' ');
  return { query: (opens === 'who' ? (verb ? `who ${verb.e} ${rest}` : `who ${all}`) : opens === 'when' && verb ? `when did the ${rest} ${verb.e}` : we ? `${opens} ${verb.state ? 'are' : 'do'} we ${verb.e} ${rest}` : verb ? `${opens} ${rest ? `does the ${rest}` : 'does it'} ${verb.e}` : opens === 'why' && /(?:^|\s)(?:είναι|ειναι)\s/.test(String(query).toLowerCase()) ? `why is the ${all}` : `${opens} ${all}`).trim(), words: out.map(x => [x.w, x.e]) };
}
