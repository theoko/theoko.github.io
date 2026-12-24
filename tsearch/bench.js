// Tools to work with on the page of results: "json validator", "metronome 120 bpm", "color picker", "tone generator 440 hz". This file reads the search and holds the rules, bench-card.js draws. No DOM and no network here.
import { fold } from './figures.js';
import { paint } from './paint.js';

// ---------- JSON ----------
const NUMBER = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y, WORD = /[\p{L}_$][\p{L}\p{N}_$]*/uy, PAIR = { '{': '}', '[': ']' }, at = (re, s, i) => { re.lastIndex = i; return re.exec(s)?.[0] || ''; };
/** 14 -> { line, column }, both from 1. */
export function place(text, i) { const before = text.slice(0, i).split(/\r\n|\r|\n/); return { line: before.length, column: before.at(-1).length + 1 }; }
/** The end of the string that begins at i, just after its closing quote, or { at, why }. */
function string(s, i) {
  for (let j = i + 1; j < s.length; j++) {
    const c = s[j]; if (c === '"') return j + 1; if (c < ' ') return { at: j, why: c === '\n' || c === '\r' ? 'break' : 'control' };
    if (c === '\\') { if (!/^(?:["\\/bfnrt]|u[0-9a-fA-F]{4})/.test(s.slice(j + 1, j + 6))) return { at: j, why: 'escape' }; j++; }
  }
  return { at: i, why: 'open' };
}
/**
 * Reads a text as JSON by RFC 8259, with the place of the first mistake, which JSON.parse says differently in every browser.
 * { ok: true, tokens, objects, lists, twice } or { ok: false, why, at, line, column }, null for an empty text. twice: the names that one object has more than once, [name, line].
 */
export function readJson(text) {
  const s = String(text), n = s.length, tokens = [], stack = [], twice = []; let i = 0, want = 'value', comma = 0, objects = 0, lists = 0; const no = (why, where = i) => ({ ok: false, why, at: where, ...place(s, where) }), strange = c => (c === "'" || c === '‘' || c === '“' || c === '”' ? 'quote' : c === '/' || c === '#' ? 'comment' : null);
  const after = () => { want = stack.length ? 'after' : 'done'; };
  for (;;) {
    while (i < n && /[ \t\n\r]/.test(s[i])) i++; if (i >= n) break; const c = s[i], top = stack.at(-1);
    if (want === 'done') return no(strange(c) === 'comment' ? 'comment' : 'more');
    if (want === 'after') { if (c === ',') { comma = i; want = top.type === '{' ? 'key' : 'value'; } else if (c === PAIR[top.type]) { stack.pop(); after(); } else return no(c === '}' || c === ']' ? 'pair' : strange(c) === 'comment' ? 'comment' : c === ':' ? 'token' : 'comma'); tokens.push(c); i++; continue; }
    if (want === 'colon') { if (c !== ':') return no('colon'); tokens.push(c); i++; want = 'value'; continue; }
    if (c === '}' || c === ']') { if (tokens.at(-1) === ',') return no('extra', comma); if (!top || c !== PAIR[top.type] || tokens.at(-1) !== top.type) return no(tokens.at(-1) === ':' ? 'nothing' : top ? 'pair' : 'token'); stack.pop(); tokens.push(c); i++; after(); continue; }
    if (c === '"') {
      const end = string(s, i); if (end.why) return no(end.why, end.at); const raw = s.slice(i, end);
      if (want === 'key') { const name = JSON.parse(raw); if (top.names.has(name)) twice.push([name, place(s, i).line]); top.names.add(name); want = 'colon'; } else after(); tokens.push(raw); i = end; continue;
    }
    if (strange(c)) return no(strange(c)); if (c === ',') return no(want === 'key' || tokens.at(-1) === ',' || tokens.at(-1) === '[' ? 'extra' : 'nothing');
    if (want === 'key') return no(/[\p{L}\p{N}_$-]/u.test(c) ? 'name' : 'token');
    if (c === '{' || c === '[') { stack.push({ type: c, names: new Set() }); if (c === '{') objects++; else lists++; tokens.push(c); i++; want = c === '{' ? 'key' : 'value'; continue; }
    if (/[-+.\d]/.test(c)) { const x = at(NUMBER, s, i); if (!x || /[\p{L}\p{N}_.+-]/u.test(s[i + x.length] || ' ')) return no('number'); tokens.push(x); i += x.length; after(); continue; }
    const w = at(WORD, s, i); if (w !== 'true' && w !== 'false' && w !== 'null') return no(w ? 'word' : 'token'); tokens.push(w); i += w.length; after();
  }
  return !tokens.length ? null : want === 'done' ? { ok: true, tokens, objects, lists, twice } : no('end', n);
}
/** The same JSON with a line for every entry, or on one line when the step is 0. Numbers and texts stay exactly as they were written. */
export function writeJson(tokens, step = 2) {
  if (!step) return tokens.join(''); let depth = 0, out = ''; const line = () => '\n' + ' '.repeat(depth * step);
  tokens.forEach((x, i) => { const before = tokens[i - 1]; if (x === '}' || x === ']') { depth--; out += (before === PAIR_BACK[x] ? '' : line()) + x; } else { if (before === '{' || before === '[' || before === ',') out += line(); out += x === ':' ? ': ' : x; if (x === '{' || x === '[') depth++; } }); return out;
}
const PAIR_BACK = { '}': '{', ']': '[' };

// ---------- the metronome ----------
export const SLOWEST = 20, FASTEST = 300, pace = bpm => Math.min(FASTEST, Math.max(SLOWEST, Math.round(bpm)));
/** The Italian words for a tempo that people look up, with the beats a minute that Wikipedia gives for them: rough ones, for a bar of four. */
export const TEMPOS = [['Grave', 24, 40], ['Largo', 40, 66], ['Lento', 40, 60], ['Larghetto', 44, 66], ['Adagio', 44, 66], ['Andante', 56, 108], ['Andantino', 80, 108], ['Moderato', 108, 120], ['Allegretto', 112, 120], ['Allegro', 120, 156], ['Vivace', 156, 176], ['Presto', 168, 200], ['Prestissimo', 200, FASTEST]];
/** The words that fit a pace: 170 -> "Vivace, Presto". The five that few people know are left out. */
export const tempoOf = bpm => TEMPOS.filter(([w, a, b]) => bpm >= a && bpm <= b && !/etto$|ino$|Lento|Grave/.test(w)).map(x => x[0]).join(', ');
/** The pace of taps, from the moments in ms: the taps since the last pause of more than three seconds. 0 for fewer than two. */
export function tapped(times) { let k = times.length - 1; while (k > 0 && times[k] - times[k - 1] <= 3000 && times.length - k < 12) k--; const l = times.slice(k > 0 && times[k + 1] - times[k] > 3000 ? k + 1 : k); return l.length > 1 && l.at(-1) > l[0] ? pace(6e4 * (l.length - 1) / (l.at(-1) - l[0])) : 0; }

// ---------- the question ----------
const TOOL = '(?: (?:online|free|tool|app|website|page))*', FREE = '(?:(?:free|online|open|start|show|a|an|the|simple|δωρεαν|online|ενασ|ενα|το|τον|ανοιξε|βαλε) )*';
const JSON_ASK = new RegExp(`^${FREE}(?:json (?:validator|validation|validate|formatter|format|formatting|beautifier|beautify|pretty ?print(?:er)?|checker|check|linter|lint|viewer|parser|minify|minifier|editor|test|tester)(?: (?:and|&) (?:formatter|validator|beautifier|viewer|editor))?|(?:validate|format|check|beautify|pretty ?print|minify|lint) (?:my |a |this )?json|(?:ελεγχοσ|ελεγξε|μορφοποιηση|ελεγκτησ) (?:του |το )?json)${TOOL}$`, 'u');
const BEAT_ASK = new RegExp(`^${FREE}(?:(?:metronome|μετρονομοσ?|μετρονομο)(?: (?:at|for|with|στα|στουσ|με))?(?: (\\d{2,3})(?: ?(?:bpm|beats(?: per minute)?|χτυπουσ|χτυποι|παλμουσ|παλμοι))?)?|(\\d{2,3}) ?bpm(?: (?:metronome|click track|beat|click|μετρονομοσ))?|(?:tap tempo|tap bpm|bpm (?:tapper|counter|tap|finder)|tempo (?:tapper|finder|tap)))${TOOL}$`, 'u');
const WORD_ASK = new RegExp(`^(?:how fast is |what (?:tempo|speed|bpm) is |what is the (?:tempo|speed|bpm) of |ποσο γρηγορο ειναι (?:το )?)(?<a>${TEMPOS.map(x => x[0].toLowerCase()).join('|')})(?: (?:in )?bpm| tempo| in music)?$|^(?<b>${TEMPOS.map(x => x[0].toLowerCase()).join('|')}) (?:tempo|bpm|speed|metronome|beats per minute|tempo bpm|μετρονομοσ)$`, 'u');
const PICK_ASK = new RegExp(`^${FREE}(?:(?:(?:html|hex|rgb|css|web) )?colou?r (?:picker|chooser|selector|wheel)|(?:hex|rgb) (?:picker|colou?r picker)|pick a colou?r|choose a colou?r|(?:random|τυχαιο) (?:colou?r|χρωμα)(?: generator| picker)?|(?:επιλογη|επιλογεασ|διαλεξε|διαλεγω|επελεξε) (?:ενα )?χρωμα(?:τοσ|των)?)${TOOL}$`, 'u');
const TONE_ASK = new RegExp(`^${FREE}(?:(?:tone|frequency|sound|sine wave|hz) generator(?: (?:at )?(\\d{2,5}) ?(?:hz|hertz))?|(?:play (?:a )?)?(\\d{2,5}) ?(?:hz|hertz) (?:tone|sound|sine wave|tone generator|test tone|ηχοσ|τονοσ)|play (?:a )?(\\d{2,5}) ?(?:hz|hertz)|(?:play a |test )tone|(?:γεννητρια|παραγωγη) (?:τονου|ηχου|συχνοτητων|συχνοτητασ)|(?:ηχοσ|τονοσ) (\\d{2,5}) ?hz)${TOOL}$`, 'u');
/** { tool: 'json' | 'beat' | 'pick' | 'tone', … } or null. The text of a JSON that stands in the search itself goes into the tool as it was typed. */
export function bench(query) {
  const q = String(query).trim(); if (!q || q.length > 4000) return null; let m;
  if ((m = /^(?:(?:(?:validate|format|check|beautify|pretty ?print|minify|parse)(?: (?:this|my) )?(?: json)?|json(?: (?:validator|formatter|format|validate|parse|check))?)[:\s]+)?([[{][\s\S]*)$/i.exec(q)) && (m[0] !== m[1] || (/["\d]/.test(m[1]) && readJson(m[1])?.ok))) return { tool: 'json', text: m[1], el: false };
  if (q.length > 80) return null; const s = fold(q).replace(/[?;!.]+$/, '').replace(/\s+/g, ' ').trim(), el = /[α-ω]/.test(s);
  if (JSON_ASK.test(s)) return { tool: 'json', text: '', el };
  if ((m = BEAT_ASK.exec(s))) { const n = +(m[1] || m[2] || 100); return n < SLOWEST || n > FASTEST ? null : { tool: 'beat', bpm: n, word: /^\d+ ?bpm$/.test(s), el }; }
  if ((m = WORD_ASK.exec(s))) { const x = TEMPOS.find(y => y[0].toLowerCase() === (m.groups.a || m.groups.b)); return { tool: 'beat', bpm: x[2] === FASTEST ? 208 : Math.round((x[1] + x[2]) / 2), tempo: x, el }; }
  if (PICK_ASK.test(s)) return { tool: 'pick', random: /random|τυχαι/.test(s), el };
  if ((m = TONE_ASK.exec(s))) { const hz = +(m[1] || m[2] || m[3] || m[4] || 440); return hz < 20 || hz > 20000 ? null : { tool: 'tone', hz, el }; }
  return null;
}
/** "#1A2B3C" -> the lines of a colour, as paint.js writes them. */
export const colour = hex => { const c = paint(hex); return c && { hex: c.hex, rgb: `rgb(${c.rgb.join(', ')})`, hsl: `hsl(${c.hsl[0]}, ${c.hsl[1]}%, ${c.hsl[2]}%)`, name: c.name }; };
/** The note nearest to a frequency, with A4 at 440 Hz: { name: 'A4', el: 'Λα4', cents }. */
export function noteOf(hz) { const x = 69 + 12 * Math.log2(hz / 440), k = Math.round(x), i = ((k % 12) + 12) % 12; return { name: 'C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')[i] + (Math.floor(k / 12) - 1), el: 'Ντο Ντο♯ Ρε Ρε♯ Μι Φα Φα♯ Σολ Σολ♯ Λα Λα♯ Σι'.split(' ')[i] + (Math.floor(k / 12) - 1), cents: Math.round((x - k) * 100) }; }
