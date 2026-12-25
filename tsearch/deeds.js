// "founder of Apple", "who painted the Mona Lisa", "goddess of wisdom": questions whose answer is somebody. The words of the question are on many pages,
// but one of them says it: Steve Jobs "co-founded Apple", and the page of the Mona Lisa says "by the Italian artist Leonardo da Vinci". Pure functions, no DOM.
import { fold, stem, tokens, words } from './text.js';

/** What somebody did, in the words of a page about them (does, is) and in the words of a page about the thing (made, "by" follows). */
const ACTS = {
  found: { does: /^(?:founded|cofounded|established|created|started|launched|formed|built)$/, is: /^(?:founder|cofounder|creator|founding|cofounding|foundation|establishment)$/, made: /\b(?:founded|established|created|started|launched|formed)\b/ },
  invent: { does: /^(?:invented|developed|devised|pioneered|created|patented|built|introduced)$/, is: /^(?:inventor|coinventor|invention|inventing|patenting|patent|creator|creating|introduction|work)$/, made: /\b(?:invented|developed|devised|created|patented|introduced|built|released)\b/ },
  discover: { does: /^(?:discovered|codiscovered|isolated|formulated)$/, is: /^(?:discoverer|discovery|discovering|formulation|exploration)$/, made: /\b(?:discovered|isolated|formulated|explored)\b/ },
  write: { does: /^(?:wrote|authored|penned|published|writing)$/, is: /^(?:author|writer|novelist|playwright|poet|works?|novels?|poems?|books?|plays?|epics?|dialogues?|tragedies|comedies|masterpieces?)$/, made: /\b(?:written|authored|penned|published|novels?|work|play|tragedy|comedy|poems?|epics?|books?|dialogue|series|attributed)\b/ },
  paint: { does: /^(?:painted|drew|made|created)$/, is: /^(?:painter|artist|paintings?|works?|masterpieces?|murals?|portraits?|frescoes)$/, made: /\b(?:painted|made|created|paintings?|portrait|fresco|mural|work)\b/ },
  compose: { does: /^(?:composed|wrote)$/, is: /^(?:composer|works?|operas?|symphon(?:y|ies)|concertos?|ballets?|compositions?|compositions)$/, made: /\b(?:composed|written|opera|symphony|concertos?|ballet|piece|work)\b/ },
  design: { does: /^(?:designed|built|constructed)$/, is: /^(?:architect|designer|designs?|buildings?)$/, made: /\b(?:designed|built|constructed)\b/ },
};
const NOUN = { founder: 'found', cofounder: 'found', creator: 'found', inventor: 'invent', discoverer: 'discover', author: 'write', writer: 'write', painter: 'paint', artist: 'paint', composer: 'compose', architect: 'design', designer: 'design', ιδρυτησ: 'found', ιδρυτεσ: 'found', εφευρετησ: 'invent', συγγραφεασ: 'write', ζωγραφοσ: 'paint', συνθετησ: 'compose', αρχιτεκτονασ: 'design' };
const VERB = { founded: 'found', cofounded: 'found', started: 'found', established: 'found', created: 'found', invented: 'invent', discovered: 'discover', wrote: 'write', authored: 'write', painted: 'paint', composed: 'compose', designed: 'design', built: 'design', ιδρυσε: 'found', ιδρυσαν: 'found', εφτιαξε: 'found', δημιουργησε: 'found', εφηυρε: 'invent', εφευρε: 'invent', ανακαλυψε: 'discover', εγραψε: 'write', ζωγραφισε: 'paint', συνεθεσε: 'compose', σχεδιασε: 'design', εχτισε: 'design' };
/** Relatives, teachers and gods are what they are "of" somebody or something. */
const KIN = { wife: ['wife', 'consort', 'married'], husband: ['husband', 'consort', 'married'], father: ['father'], mother: ['mother'], son: ['son'], daughter: ['daughter'], brother: ['brother'], sister: ['sister'], teacher: ['teacher', 'tutor', 'taught', 'tutored', 'mentor'], tutor: ['teacher', 'tutor', 'taught', 'tutored', 'mentor'], student: ['student', 'pupil', 'disciple', 'follower', 'studied'], pupil: ['student', 'pupil', 'disciple', 'studied'], god: ['god'], goddess: ['goddess'] };
const KIN_EL = { γυναικα: 'wife', συζυγοσ: 'wife', πατερασ: 'father', μητερα: 'mother', γιοσ: 'son', κορη: 'daughter', αδελφοσ: 'brother', αδελφη: 'sister', δασκαλοσ: 'teacher', μαθητησ: 'student', θεοσ: 'god', θεα: 'goddess' };
/** What the gods of the Greeks looked after. These Greek words are not titles here, or are the names of something else: Sofia is a city. */
const OF_GODS = { σοφιασ: 'wisdom', πολεμου: 'war', θαλασσασ: 'sea', θαλασσων: 'sea', ερωτα: 'love', αγαπησ: 'love', ομορφιασ: 'beauty', κυνηγιου: 'hunt', κρασιου: 'wine', οινου: 'wine', κεραυνου: 'thunder', κεραυνων: 'thunder', βροντησ: 'thunder', ηλιου: 'sun', φωτιασ: 'fire', γεωργιασ: 'agriculture', σοδειασ: 'harvest', γαμου: 'marriage', νικησ: 'victory', μουσικησ: 'music', ουρανου: 'sky', θανατου: 'death', υπνου: 'sleep' };
/** "His teacher, Socrates" on somebody's page makes them the student of Socrates. */
const BACK = { wife: ['husband'], husband: ['wife'], father: ['son', 'daughter'], mother: ['son', 'daughter'], son: ['father', 'mother'], daughter: ['father', 'mother'], teacher: ['student', 'pupil'], tutor: ['student', 'pupil'], student: ['teacher', 'tutor', 'mentor'], pupil: ['teacher', 'tutor', 'mentor'] }, MAKER = /^(?:author|writer|novelist|playwright|poet|painter|artist|composer|architect|designer|founder|cofounder|inventor|coinventor|discoverer|creator|pioneer)$/;
const THE = /^(?:the|a|an|τον|την|το|τη|τουσ|τισ|τα|του|τησ|των|ο|η|οι)$/, bare = l => { let i = 0; while (i < l.length - 1 && THE.test(l[i])) i++; return l.slice(i); };

/** The question as { act } or { kin }, with `of`, the words of what it is about, or null for any other search. */
export function deed(query) {
  let l = words(query.replace(/\bco-(?=found|invent|discover|creat)/gi, 'co')); if (l.length < 2 || l.length > 14) return null; const who = /^(?:who|whom|ποιοσ|ποια|ποιοι|ποιον)$/.test(l[0]); if (who) l = l.slice(1); if (who && /^(?:is|was|are|were|ειναι|ηταν)$/.test(l[0])) l = l.slice(1); if (who && l[0] === 'first') l = l.slice(1);
  if (who && VERB[l[0]]) { const of = bare(l.slice(1)); return of.length ? { act: VERB[l[0]], of } : null; }
  l = bare(l); if (/^(?:main|original|chief|greek|αρχικοσ|αρχαιοσ)$/.test(l[0])) l = l.slice(1); if (!/^(?:of|του|τησ|των)$/.test(l[1] || '')) return null; const of = bare(l.slice(2)); if (!of.length) return null;
  if (Object.hasOwn(NOUN, l[0])) return { act: NOUN[l[0]], of }; const kin = Object.hasOwn(KIN, l[0]) ? l[0] : KIN_EL[l[0]]; return kin ? { kin, of: of.map(w => (kin.startsWith('god') && OF_GODS[w]) || w) } : null;
}

/** Words that name nothing in particular: "author of the book" asks for no one. */
const VAGUE = new Set(['book', 'books', 'novel', 'poem', 'year', 'month', 'day', 'week', 'nation', 'song', 'songs', 'music', 'art', 'film', 'game', 'story', 'article', 'text', 'work', 'works', 'company', 'house', 'king', 'bride', 'family', 'world', 'universe']);
/** The words of a text as they stand: { w: in small letters, o: as written, sep: what stands before it }. */
const pieces = text => { const t = text.replace(/\bco-(?=found|invent|discover|creat)/gi, 'co'); let at = 0; return [...t.matchAll(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu)].map(m => { const x = { w: fold(m[0]), o: m[0], sep: t.slice(at, m.index) }; at = m.index + m[0].length; return x; }); };
/** The places in a list of stems where all the stems of the subject stand together, in their order: [first, last]. */
function spots(st, of) { const out = []; for (let i = 0; i < st.length; i++) { if (st[i] !== of[0]) continue; let k = 1, j = i; while (k < of.length && ++j < st.length && j - i < of.length + 3) if (st[j] === of[k]) k++; if (k === of.length) out.push([i, j]); } return out; }
const BE = /^(?:is|was|are|were|became|as)$/, PLACE = /^(?:in|at|from|near|during|to|between|after|before|against|around|outside|within)$/;
/** How clearly a sentence on somebody's page says that it was them, from 0 to 1. `of` are the stems of the subject, `me` the stems of the page's title, which a later sentence has to name unless it says "he" or "she", and `mine` the same for the first one. */
export function claims(sentence, d, of, me = null, mine = []) {
  let best = 0; const l = pieces(sentence), raw = l.map(x => x.w), st = raw.map(stem), at = spots(st, of), god = d.kin?.startsWith('god'); if (!at.length) return 0;
  raw.forEach((w, a) => {
    const does = d.act && ACTS[d.act].does.test(w), is = d.act && ACTS[d.act].is.test(w), kin = d.kin && KIN[d.kin].includes(w), before = raw[a - 1] || '', back = d.kin && BACK[d.kin]?.includes(w) && /^(?:his|her|their)$/.test(before), famed = d.act && d.act !== 'found' && w === 'known' && raw[a + 1] === 'for'; if (!does && !is && !kin && !back && !famed) return;
    if (me && !raw.slice(0, a).some((x, i) => /^(?:he|she|they|it|his|her|their)$/.test(x) || me.includes(st[i]))) return; // "Vulcan was the god of fire" on the page about volcanoes
    for (const [p, end] of at) {
      const gap = p - a; if (back) { if (gap > 0 && gap < 4 && raw[a - 2] !== 'and') best = Math.max(best, 0.95); continue; } // "under Philip and his son Alexander" is about Philip
      // "He is a sky and thunder god", but not "a statue of the sun god Helios".
      if (god && gap < 0) { const verb = raw.slice(0, p).findLastIndex(x => BE.test(x)); if (a - end < 3 && verb >= 0 && p - verb < 7 && !raw.slice(verb, p).some(x => /^(?:of|to|by|with)$/.test(x)) && !/^\p{Lu}/u.test(l[a + 1]?.o || '')) best = Math.max(best, 0.95); continue; }
      if (gap < 1 || gap > (d.kin && !god ? 6 : 16)) continue; const mid = raw.slice(a + 1, p); if (god) { const verb = raw.slice(0, a).findLastIndex(x => BE.test(x)); if (verb < 0 || raw.slice(verb, a).some(x => /^(?:of|by|with|after|from|to)$/.test(x) && raw[verb + 1] !== 'one')) continue; } // "named after the Roman god of the sea"
      const small = mid.filter(x => !THE.test(x)).at(-1) || '';
      // "Founded by" and "was founded in" say that somebody else did it, "founded his school in Athens" is not about Athens, and "Artemis, goddess of the hunt" on the page of Apollo is about her.
      if (mid[0] === 'by' || (does && /^(?:was|were|been|being|is|are)$/.test(before)) || (d.act && (PLACE.test(small) || (d.act === 'found' && mid.some(x => PLACE.test(x))) || (famed && mid.some(x => /^translat/.test(x))))) || (kin && a && l[a].sep.includes(',') && /^\p{Lu}/u.test(l[a - 1].o) && !(me || mine).includes(st[a - 1]) )) continue;
      const of1 = /^(?:of|for)$/.test(mid[0] || ''), event = /^(?:co)?(?:founding|foundation|establishment)$/.test(w); let v = does ? 1 : famed ? 0.75 : is ? (event ? (of1 ? 0.4 : 1) : of1 || /ing$/.test(w) ? 1 : MAKER.test(w) && !mid.slice(0, 4).some(x => x === 'of' || x === 'behind') ? 0.35 : 0.7) : mid.includes('of') || mid.includes('with') || /ed$|^taught$/.test(w) ? 1 : 0.4;
      if (kin && /^(?:his|her|their|whose|of|by|under)$/.test(before)) v *= 0.3; // "whose wife", "a son of the wife of"
      const next = l[end + 1]; if (d.act && next && /^\s+$/.test(next.sep) && tokens(next.w).length && !BE.test(next.w)) v -= 0.3; if (d.act && /[-–]$/.test(l[p].sep)) v -= 0.4; // "the role that oxygen plays", "Google Brain", "human-computer interaction"
      best = Math.max(best, v - gap * 0.02);
    }
  });
  return best;
}
/** On the page of the thing itself: the part of a sentence that names who made it, after "by" or "attributed to". */
export function maker(sentence, act) {
  const m = ACTS[act] && new RegExp(ACTS[act].made.source + '([^.;]{0,90}?)\\b(?:by|attributed to)\\b([^.;]{3,220})', 'i').exec(sentence); if (!m || OTHER.test(m[1])) return '';
  return m[2].split(/\s(?:in|at|during|between|around|from|on|for|as|who|which|that|and (?:first|later|was|is|has|published|released))\b/)[0]; // "by Sophocles in 441 BC and first performed at the Festival of Dionysus"
}
const OTHER = /\b(?:considered|regarded|performed|adapted|translated|described|directed|produced|staged|inspired|influenced|followed|used|commissioned|owned|held|edited|illustrated|acquired|bought|led|run)\b/i;
const THING = /\b(?:novel|book|play|film|movie|poem|epic|painting|series|magazine|newspaper|company|corporation|war|battle|album|game|software|city|town|country|empire|language|religion|festival|temple|statue)\b/i, PERSON = /\b(?:gods?|goddess|deity|Olympians|brothers|mathematician|physicist|chemist|inventor|composer|painter|artist|sculptor|architect|poet|writer|author|novelist|philosopher|king|queen|emperor|explorer|navigator|scientist|businessman|businesswoman|businessperson|programmer|engineer|entrepreneur|playwright|tragedian|dramatist|historian|astronomer|physician|prophet|general|statesman|theologian|biologist|naturalist|archa?eologist|economist)\b/i;
/** Somebody rather than something: a life in brackets, or a first statement that says so. "A novel by the English writer" is something. */
const isA = text => { const s = text.slice(0, 600).replace(/\([^)]*\)/g, ' '); return (/\b(?:was|is|are|were) one of ([^.;]*?)\b(?:in|that|who|which)\b/.exec(s) || /\b(?:was|is|are|were) ((?:an?|the)? ?.*?)(?:\b(?:of|by|in|that|who|which|known|from|to|on|written|associated)\b|[.;])/.exec(s))?.[1] || ''; };
export const thing = text => THING.test(isA(text)) && !PERSON.test(isA(text));
export const somebody = text => !thing(text) && (/^[^(]{2,90}\([^)]*(?:\d{3,4}|\bBC\b|\bborn\b|century)[^)]*\)[^.]{0,60}?\b(?:was|is|were)\b/.test(text.slice(0, 600)) || PERSON.test(isA(text)));
export const divine = (text, kin) => { const s = text.slice(0, 700); return new RegExp(`\\b${kin}\\b`, 'i').test(s) || (kin === 'god' && /\bOlympians\b/.test(s) && !/\bgoddess\b/i.test(s)); };
/** "By her husband Zeus" on the page of Hephaestus is about his mother. So a wife, a mother, a daughter or a sister is somebody whose page says "she" more often than "he", or first, and the other way round. */
export const suits = (text, kin) => { const hers = /^(?:wife|mother|daughter|sister)$/.test(kin), n = r => (text.match(r) || []).length, she = n(/\b(?:she|her|hers)\b/gi), he = n(/\b(?:he|his|him)\b/gi), first = /(?:^|[.!?]["”]?\s)(He|She)\b/.exec(text)?.[1]; return hers ? she >= he || first === 'She' : !/^(?:husband|father|son|brother)$/.test(kin) || he >= she || first === 'He'; };

/** What the question is about, by its English title when it was asked in Greek: "την Αμερική" is the Americas. */
const inEnglish = (engine, of) => { const s = of.join(' '); if (!/[α-ω]/.test(s)) return s; const at = engine.title(s) ?? engine.read(s).whole; return at == null ? engine.read(s).text : engine.docs[at].t.replace(/\s*\([^)]*\)$/, ''); };

/**
 * Who it is, best first: [{ d, v, s, from }] with the page, how sure it is, and the sentence that says so with the page it stands on. `engine` has docs, pages(stem) and titles, `sentences` splits a text.
 */
export function who(engine, q, sentences) {
  if (q.of.length === 1 && VAGUE.has(q.of[0])) return [];
  const of = tokens(inEnglish(engine, q.of)), found = new Map(), put = (d, v, s, from = d) => { const x = found.get(d.i); if (!x || v > x.v) found.set(d.i, { d, v, s, from }); }; if (!of.length) return [];
  let have = null; for (const w of of) { const l = engine.pages(w), s = new Set(); for (let j = 0; j < l.length; j += 2) if (!have || have.has(l[j])) s.add(l[j]); have = s; }
  const title = d => tokens(d.t.replace(/\s*\([^)]*\)$/, '').replace(/,? (?:Inc\.?|Corporation|Company|LLC|Ltd\.?)$/, '')).join(' '), key = of.join(' '), god = q.kin?.startsWith('god');
  for (const i of have || []) {
    const d = engine.docs[i]; if (!d || d.own || d.gone || d.note) continue; const l = sentences(d.b.slice(0, 2200)).slice(0, 12), same = title(d) === key;
    if (!same && (god ? divine(d.b, q.kin) : q.kin ? !thing(d.b) && suits(d.b, q.kin) : somebody(d.b))) l.forEach((s, n) => {
      let v = claims(s, q, of, n ? tokens(d.t) : null, tokens(d.t)); if (god && v < 0.7 && n < 2 && spots(words(s).map(stem), of).length && (!n || tokens(d.t).some(x => tokens(s).includes(x)) || /^(?:He|She|It)\b/.test(s)) && /\b(?:associated with|presid\w+ over|personif\w+)\b/i.test(s)) v = 0.7;
      if (v) put(d, v * (1 - 0.03 * n), s);
    });
    if (same && q.act) l.forEach((s, n) => { const after = maker(s, q.act); if (after) people(engine, after).slice(0, 4).forEach((p, k) => put(p, 1.05 - 0.02 * n - 0.03 * k, s, d)); });
  }
  // Zeus and Jupiter are both gods of thunder: between two that are as sure, the better known one comes first.
  const sure = x => x.v + 0.12 * Math.log1p(99 * engine.ix.pr[x.d.i]) / Math.log(100), l = [...found.values()].filter(x => x.v >= 0.59).sort((a, b) => sure(b) - sure(a) || a.d.i - b.d.i); return l.filter(x => x.v > l[0].v - 0.2).slice(0, 4);
}
/** The pages about somebody whose names stand in a piece of text, in their order. */
export function people(engine, text) {
  const l = [...text.matchAll(/[\p{L}\p{N}][\p{L}\p{N}\p{M}'’.-]*/gu)], out = [];
  for (let i = 0; i < l.length; i++) { if (!/^\p{Lu}/u.test(l[i][0])) continue; for (let n = Math.min(6, l.length - i); n > 0; n--) { const name = l.slice(i, i + n).map(m => m[0]).join(' '), at = engine.titles.as(name.replace(/['’]s$/, '')); if (at == null || engine.docs[at].note || !somebody(engine.docs[at].b)) continue; if (!out.includes(engine.docs[at])) out.push(engine.docs[at]); i += n - 1; break; } }
  return out;
}
