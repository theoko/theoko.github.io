// Reads a line that somebody would paste into a terminal, and cuts it into the programs it starts, their words and what joins them. It runs nothing. Pure functions, no DOM.
// A word is { raw, text, vars, subs, glob, quoted }: as it was typed, without its quotes, the variables in it, the commands inside $( ), and whether the shell fills it in with file names.
// A step is { join, words, sets, into, group }: what joins it to the one before, its words, the variables set for it and where its output goes.

const SPACE = /[ \t\u00a0]/, REDIRECT = /^(\d*)(<<<|<<-?|<>|<&|>>|>\||>&|>|<)|^(&>>|&>)/, JOIN = /^(?:\r?\n|&&|\|\||\|&|;;|[|;&])/;
/** Is this a line for the shells of Windows? There a backslash is part of a path and the backtick is what a backslash is elsewhere. */
export const forWindows = s => /(?:^|[|;(]\s*)(?:[A-Z][a-z]+-[A-Z][A-Za-z]+|i(?:rm|wr|ex)|winget|choco|scoop|powershell|pwsh)(?:\.exe)?(?=\s|$)|\$env:|\$PS[A-Z]|(?:^|\s|["'])[A-Za-z]:\\/.test(s);

/** The end of what begins at `i` with an opening bracket, after its closing one. Quotes inside are passed over. */
function past(s, i, open, close) {
  let deep = 0; for (; i < s.length; i++) { const c = s[i]; if (c === '\\') i++; else if (c === "'" || c === '"') { const end = s.indexOf(c, i + 1); if (end < 0) return -1; i = end; } else if (c === open) deep++; else if (c === close && --deep === 0) return i + 1; } return -1;
}
/** One word from `i` on: { word, i }. `bad` is said when a quote or a bracket stays open. */
function word(s, i, win) {
  const from = i, w = { raw: '', text: '', vars: [], subs: [], glob: false, quoted: false }, esc = win ? '`' : '\\'; let bad = '';
  const dollar = inside => {
    if (s.startsWith('$((', i)) { const end = past(s, i + 1, '(', ')'); if (end < 0) { bad = '('; i = s.length; return; } w.text += s.slice(i, end); i = end; return; }
    if (s.startsWith('$(', i)) { const end = past(s, i + 1, '(', ')'); if (end < 0) { bad = '('; i = s.length; return; } w.subs.push(s.slice(i + 2, end - 1)); w.text += s.slice(i, end); i = end; return; }
    const m = /^\$(?:\{([^}]*)\}|(?:env:)?([A-Za-z_]\w*|[0-9?!$#@*-]))/.exec(s.slice(i)); if (m) { w.vars.push(m[1] !== undefined ? m[1] : m[2]); if (!inside) w.open = true; w.text += m[0]; i += m[0].length; } else { w.text += '$'; i++; }
  };
  while (i < s.length && !bad) {
    const c = s[i];
    if (SPACE.test(c) || c === '\n' || c === '\r' || /[|;&()]/.test(c) || (/[<>]/.test(c) && !(/^[<>]\(/.test(s.slice(i)) && i === from))) break;
    if (/^[<>]\(/.test(s.slice(i))) { const end = past(s, i + 1, '(', ')'); if (end < 0) { bad = '('; i = s.length; } else { w.subs.push(s.slice(i + 2, end - 1)); w.text += s.slice(i, end); w.feeds = true; i = end; } }
    else if (c === esc) { if (s[i + 1] === '\n') i += 2; else if (s.startsWith('\r\n', i + 1)) i += 3; else { w.text += s[i + 1] ?? ''; w.escaped = true; i += 2; } }
    else if (c === "'") { const end = s.indexOf("'", i + 1); w.quoted = true; if (end < 0) { bad = "'"; w.text += s.slice(i + 1); i = s.length; } else { w.text += s.slice(i + 1, end); i = end + 1; } }
    else if (c === '"') { w.quoted = true; i++; while (i < s.length && s[i] !== '"' && !bad) { if (s[i] === esc && s[i + 1] !== undefined && (win || /["\\$`\n]/.test(s[i + 1]))) { w.text += s[i + 1] === '\n' ? '' : s[i + 1]; i += 2; } else if (s[i] === '$') dollar(true); else if (s[i] === '`' && !win) tick(); else w.text += s[i++]; } if (i >= s.length && s[i - 1] !== '"' || i >= s.length) bad ||= '"'; else i++; }
    else if (c === '$') { if (s[i + 1] === "'") i++; else dollar(false); }
    else if (c === '`' && !win) tick();
    else { if (/[*?]/.test(c) || (c === '[' && s.indexOf(']', i) > i + 1)) w.glob = true; if (c === '{' && /^\{[^{}\s]*(?:,|\.\.)[^{}\s]*\}/.test(s.slice(i))) w.braces = true; w.text += c; i++; }
  }
  function tick() { const end = s.indexOf('`', i + 1); if (end < 0) { bad = '`'; i = s.length; return; } w.subs.push(s.slice(i + 1, end)); w.text += s.slice(i, end + 1); i = end + 1; }
  w.raw = s.slice(from, i); return { word: w, i, bad };
}

/** What a terminal shows before the command, and what a page of a manual leaves in front of it. */
const PROMPT = /^\s*(?:(?:\([\w.-]+\)\s*)?(?:[\w.-]+@[\w.-]+[:\s][^$#\n]*[$#%]|[$%❯➜])\s+(?=\S)|(?:PS )?[A-Z]:\\[^>\n]*>\s*|PS>\s*|>\s+(?=\S+\s+\S))/;
/**
 * A text as the steps of a shell: { steps, bad, win, comments }. `bad` is a quote or a bracket that never closes.
 */
export function parse(text) {
  const win = forWindows(text), s = String(text).replace(/\r\n/g, '\n').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").split('\n').map(l => l.replace(PROMPT, '')).join('\n').trim(), steps = [], comments = []; let i = 0, bad = '', join = '', step = null, group = 0; const waits = [];
  const begin = () => (step ||= { join, words: [], sets: [], into: [], group }), end = next => { if (step) { steps.push(step); step = null; } if (steps.length) steps.at(-1).next = next; join = next; };
  while (i < s.length && !bad) {
    const c = s[i], rest = s.slice(i, i + 40); if (SPACE.test(c)) { i++; continue; } if ((!win && c === '\\' && s[i + 1] === '\n') || (win && c === '`' && s[i + 1] === '\n')) { i += 2; continue; }
    if (c === '#' && (i === 0 || /[\s;]/.test(s[i - 1]))) { const to = s.indexOf('\n', i); comments.push(s.slice(i + 1, to < 0 ? s.length : to).trim()); i = to < 0 ? s.length : to; continue; }
    const own = c === '(' && step?.words.length === 1 && /^\(\s*\)/.exec(rest); if (own) { step.makes = step.words.pop().text; i += own[0].length; continue; } if (c === '(' && !step) { group++; i++; continue; } if (c === ')') { end(''); group = Math.max(0, group - 1); i++; continue; }
    const r = REDIRECT.exec(rest); if (r && !/^[<>]\(/.test(rest) && !(win && /^\d*<$/.test(r[0]))) {
      begin(); i += r[0].length; const op = r[2] || r[3], x = { fd: r[1] || (r[3] ? '&' : op[0] === '<' ? '0' : '1'), op, to: null }; while (SPACE.test(s[i] || '')) i++;
      if (/^[<>]&$/.test(op)) { const m = /^(\d+|-)/.exec(s.slice(i)); if (m) { x.to = { raw: m[0], text: m[0], vars: [], subs: [] }; x.same = true; i += m[0].length; } } if (!x.to) { const w = word(s, i, win); x.to = w.word; i = w.i; bad ||= w.bad; } if (/^<<-?$/.test(op)) waits.push(x); step.into.push(x); continue;
    }
    const j = JOIN.exec(rest); if (j) { const op = /\n$/.test(j[0]) ? '\n' : j[0]; i += j[0].length; if (op === '\n') { for (const x of waits.splice(0)) { const at = s.slice(i).search(new RegExp(`^[\\t ]*${x.to.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\t ]*$`, 'm')); if (at < 0) { bad = '<<'; x.body = s.slice(i); i = s.length; } else { x.body = s.slice(i, i + at).replace(/\n$/, ''); i += at + s.slice(i + at).split('\n')[0].length; } } if (!step && (join || !steps.length)) continue; } end(op); continue; }
    const w = word(s, i, win); if (w.i === i) { i++; continue; } i = w.i; bad ||= w.bad; begin();
    const set = !step.words.length && !win && /^([A-Za-z_]\w*)(\+?=)/.exec(w.word.raw); if (set) step.sets.push({ name: set[1], text: w.word.text.slice(set[0].length), subs: w.word.subs, vars: w.word.vars }); else step.words.push(w.word); if (step.words.length === 2 && step.words[0].text === 'function' && !win) { step.makes = w.word.text; step.words = []; }
  }
  const last = !step && steps.at(-1)?.next === '&' ? '&' : ''; end(''); if (steps.length) steps.at(-1).next = last; return { steps, bad, win, comments };
}
