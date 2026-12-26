// The search of teddyOS, from linux/teddyos-search/search.py in github.com/theoko/os: what a question is about, how a page is scored, and what is left out. No network and no DOM.
// tests/teddyos.test.mjs compares it with answers that the original program gave.
const PREFIX = /^(?:(?:hey\s+|hi\s+|please\s+)?(?:i\s+)?(?:wanna|want\s+to|need\s+to|gonna|gotta|would\s+like\s+to)\s+)?(?:work\s+on|working\s+on|open|find|search\s+for|look\s+(?:up|for)|show(?:\s+me)?|go\s+to|take\s+me\s+to|start|continue|resume|help\s+(?:me\s+)?(?:with|on|to)?|respond\s+to|reply\s+to|answer|check(?:\s+my|\s+on)?|catch\s+up\s+on|go\s+through|handle|deal\s+with|clear|draft|write\s+(?:a\s+)?(?:reply|response|message))\s+/i;
const TASK = /\b(?:respond\s+to|reply\s+to|answer\s+my|linkedin\s+messages?|linkedin\s+inbox|linkedin\s+dms?|whatsapp\s+messages?|whatsapp\s+chats?|whats\s*app|(?:my\s+)?(?:messages?|emails?|inbox)|inmail|connection\s+requests?|draft\s+(?:a\s+)?reply|write\s+(?:a\s+)?reply)\b/i;
const STOP = new Set('a an the and or but if then than that this these those of in on at to from by for with about into over after is are was were be been being do does did doing have has had having i me my we us our you your he him his she her it its they them their what which who whom whose when where why how can could should would will shall may might must please tell show find get give know like want need wanna gonna gotta'.split(' '));
const has = (text, words) => words.some(w => text.includes(w));
/** Greek in small letters without accents. The original knows only Latin letters and digits; for those nothing changes. Every letter stays one letter, so that a place in the text is still the same place. */
export const plain = text => text.toLowerCase().replace(/[\u0370-\u03ff\u1f00-\u1fff]+/g, m => m.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ς/g, 'σ'));
/** A Greek word without its ending, so that “συνταγές” and “συνταγή” are one word. */
const bare = w => (w.length < 5 || w < 'α' ? w : w.replace(/(?<=...)(?:ματοσ|ματων|ματα|μα|εισ|εωσ|ουσ|ων|οσ|ου|οι|εσ|ασ|ησ|α|η|ο|ι|υ|ε|ω|σ)$/, ''));
const LITTLE = 'ο η το οι τα τη του της των τον την τους τις στο στη στον στην στους στις στα σε με για απο και ή να θα που πως πού πώς τι ποιος ποια ποιο ποιοι ποιες πότε γιατί είναι ήταν ένα μία μια ένας δεν μην μου σου μας σας αυτό αυτή αυτά αυτός αν όταν πόσο πόσα θέλω θέλει μπορώ μπορείς πρέπει βρες βρω ψάξε ψάξω δείξε δείξω άνοιξε ανοίξω δες δω έχω έχει έχεις έγραψα αρχείο αρχεία';

/** The question without the words around it: "i wanna work on paper/lantern" is about paper/lantern. */
export function focus(text) { const s = text.trim(); return s.replace(PREFIX, '').trim() || s; }
/** A goal, such as "work on X" or "reply to my messages", and no search for words. */
export const isGoal = text => { const s = (text || '').trim(); return Boolean(s) && (PREFIX.test(s) || TASK.test(s)); };
/** A goal that is a task and no folder. */
export function isTask(text) {
  const s = (text || '').trim(); if (!s || !isGoal(s)) return false; if (TASK.test(s)) return true; const low = focus(s).toLowerCase();
  return low.split(/\s+/).filter(Boolean).length >= 2 && has(low, 'message messages email emails inbox linkedin reply replies respond dm dms inmail slack whatsapp calendar meeting meetings mail'.split(' '));
}
const fold = low => low.replace(/\blinkd?in\b/g, 'linkedin').replace(/\b(?:watsapp|whatsap|whatapp|whatsaap)\b/g, 'whatsapp').replaceAll('whats app', 'whatsapp');
const LINKEDIN = /\b(?:linkedin\s+(?:messages?|inbox|dms?|inmail|messaging)|(?:reply|respond|answer|check|clear|draft)\s+(?:to\s+)?(?:my\s+)?linkedin|(?:reply|respond|draft)\s+(?:to\s+)?(?:my\s+)?linkedin\s+messages?)\b/i;
export function wantsLinkedin(text) { const low = fold((text || '').trim().toLowerCase()); return low.includes('linkedin') && (has(low, ['message', 'inbox', 'dm', 'inmail', 'reply', 'replies', 'respond', 'answer', 'draft', 'messaging']) || LINKEDIN.test(low)); }
const WHATSAPP = /\b(?:whats\s*app\s+(?:messages?|chats?|inbox|dms?|messaging|replies)?|(?:reply|respond|answer|check|clear|draft)\s+(?:to\s+)?(?:my\s+)?whats\s*app|(?:reply|respond|draft)\s+(?:to\s+)?(?:my\s+)?whats\s*app(?:\s+messages?)?|draft\s+whats\s*app)\b/i;
export function wantsWhatsapp(text) {
  const low = fold((text || '').trim().toLowerCase()); if (!low.includes('whatsapp')) return false;
  return has(low, ['message', 'chat', 'inbox', 'dm', 'reply', 'replies', 'respond', 'answer', 'check', 'draft', 'help', 'ai']) || ['whatsapp', 'my whatsapp', 'open whatsapp'].includes(low) || has(low, ['wanna', 'want', 'open', 'read', 'catch', 'use']) || WHATSAPP.test(low);
}
const EMAIL = /\b(?:(?:reply|respond|answer|check|clear|draft|catch\s+up)\s+(?:to\s+)?(?:my\s+)?(?:emails?|gmail|mail|inbox)|(?:emails?|gmail|mail)\s+(?:replies?|messages?|help|drafts?)|my\s+(?:emails?|gmail|inbox)|help\s+with\s+(?:my\s+)?(?:emails?|gmail|inbox))\b/i;
/** Help with an inbox. To write a new email from nothing is another thing. */
export function wantsEmail(text) {
  const s = (text || '').trim(), low = s.toLowerCase(); if (!has(low, ['email', 'mail', 'inbox'])) return false;
  const fresh = has(low, ['write a', 'write me', 'draft a', 'compose a', 'follow-up email', 'follow up email', 'thank you email', 'thank-you email', 'cold email', 'cover letter', 'outreach email']);
  const inbox = has(low, ['reply', 'replies', 'respond', 'answer', 'check', 'clear', 'catch', 'inbox', 'unread', 'triage']) || (/\b(?:my\s+)?(?:emails?|gmail|mail)\b/.test(low) && has(low, ['help', 'read', 'draft', 'messages'])); if (fresh && !inbox) return false;
  return has(low, ['reply', 'replies', 'respond', 'answer', 'draft', 'check', 'clear', 'catch', 'help', 'read', 'write']) || EMAIL.test(s);
}

const PATHS = /[a-z0-9]+(?:\/[a-z0-9._-]+)+/g;
/** The words of a text, and the joined form of "h-1b" and of "paper/lantern". */
export function tokenize(text) {
  const low = plain(text), out = (low.match(/[a-z0-9]+|[α-ω]+/g) || []).map(bare); for (const [m] of low.matchAll(/[a-z0-9]+(?:-[a-z0-9]+)+/g)) out.push(m.replaceAll('-', '')); for (const [p] of low.matchAll(PATHS)) { out.push(p); const tail = p.slice(p.lastIndexOf('/') + 1); if (tail && !out.includes(tail)) out.push(tail); } return out;
}
for (const w of tokenize(LITTLE)) STOP.add(w);
export function terms(text) { const all = tokenize(focus(text)), l = all.filter(t => !STOP.has(t) && t.length > 1 && !t.includes('/')); if (l.length) return l; const some = all.filter(t => !STOP.has(t)); return some.length ? some : all; }
export const paths = text => focus(text).toLowerCase().match(PATHS) || [];
const count = l => { const m = new Map(); for (const t of l) m.set(t, (m.get(t) || 0) + 1); return m; };

/** The score of one page: how many of the words it has, where, and how often. A word of the title counts more. */
export function score(want, text, title = '') {
  const body = tokenize(text), b = count(body), t = count(tokenize(title)); if (!want.length || (!b.size && !t.size)) return { score: 0, matched: 0 }; const norm = body.length ? Math.sqrt(body.length) : 1; let sum = 0, hit = 0, matched = 0;
  for (const w of want) {
    let s = 0; const long = w.length >= 3; if (t.has(w)) s += 4; else if (long && [...t.keys()].some(k => k.startsWith(w))) s += 1.5;
    if (b.has(w)) s += 3 * (1 + Math.log(b.get(w))) / norm; else if (long) { let part = 0; for (const [k, v] of b) if (k.startsWith(w)) part += v; if (part) s += 0.6 * (1 + Math.log(part)) / norm; } if (s > 0) { hit++; sum += s; }
    if (b.has(w) || t.has(w) || (long && [...b.keys(), ...t.keys()].some(k => k.startsWith(w)))) matched++;
  }
  return { score: hit ? sum * (hit / want.length) ** 2 : 0, matched };
}
/** Leaves out the end of a list: with one page that has every word, those that have only some; otherwise what scores under a fifth of the best. */
export function prune(l) { if (!l.length) return l; const [best] = l; if (best.terms > 1 && best.matched === best.terms) return l.filter(r => r.matched === r.terms); return l.filter(r => r.score >= best.score * 0.2); }
const byScore = (a, b) => b.score - a.score;

/** The help that comes with teddyOS: { t: title, u: address, b: text, c: kind }. */
export function searchHelp(question, docs, limit = 10) { const want = terms(question), out = []; for (const d of docs) { const s = score(want, `${d.u} ${d.b}`.trim(), d.t); if (s.score > 0) out.push({ title: d.t, url: d.u, snippet: d.b.slice(0, 200), text: d.b, source: 'built-in', category: d.c, terms: want.length, ...s }); } return prune(out.sort(byScore)).slice(0, limit); }
/** Your files: { name, path, head }, where head is the beginning of the text. */
export function searchFiles(question, files, limit = 10) {
  const want = terms(question), named = paths(question), out = []; for (const f of files) { const low = f.path.toLowerCase(), s = score(want, `${f.head}\n${low}`, f.name); if (named.some(p => low.includes(p))) s.score = (s.score || 1) * 3; if (s.score > 0) out.push({ title: f.name, url: f.path, snippet: f.head.trim().replaceAll('\n', ' ').slice(0, 200), source: 'your files', category: '', terms: want.length, ...s }); } return prune(out.sort(byScore)).slice(0, limit);
}
/** The line of a whole text that has the most words of a question, or null unless the text has all of them: { line, words, times, snippet }. Lines count from 1. */
export function within(want, text) {
  const low = plain(text); if (!want.length || !want.every(w => low.includes(w))) return null; let best = null, times = 0; const all = new Set(), lines = text.split('\n');
  lines.forEach((l, i) => { if (!l) return; const p = plain(l); if (!want.some(w => p.includes(w))) return; const t = tokenize(l), here = want.filter(w => t.some(x => x === w || (w.length >= 3 && x.startsWith(w)))); if (!here.length) return; times++; for (const w of here) all.add(w); if (!best || here.length > best.words) { const at = Math.max(0, p.indexOf(here[0]) - 60); best = { line: i + 1, words: here.length, snippet: (at ? '…' : '') + l.slice(at, at + 200).trim() }; } }); return best && all.size === want.length ? { ...best, times } : null;
}

/** The pages from the web that are kept on this computer, ranked with BM25. `docs` are { t, u, b, c }. */
export class Guide {
  constructor(docs) { this.docs = docs.map(d => { const body = tokenize(d.b), head = tokenize(d.t), c = count(body); for (const t of head) c.set(t, (c.get(t) || 0) + 5); return { ...d, c, kind: d.c || '', size: body.length + head.length * 5, first: tokenize(d.t.split(' — ')[0].split('(')[0]).join(' ') }; }); this.avg = this.docs.reduce((a, d) => a + d.size, 0) / (docs.length || 1) || 1; }
  search(question, limit = 10) {
    const want = terms(question), n = this.docs.length; if (!want.length || !n) return []; const idf = new Map(want.map(w => { let df = 0; for (const d of this.docs) if (d.c.has(w)) df++; return [w, Math.max(Math.log(1 + (n - df + 0.5) / (df + 0.5)), 0.01)]; })), out = [];
    for (const d of this.docs) { let s = 0, matched = 0; for (const w of want) { let f = d.c.get(w) || 0; if (!f && w.length >= 4) { for (const [k, v] of d.c) if (k.startsWith(w)) f += v; f *= 0.3; } if (f <= 0) continue; matched++; s += idf.get(w) * f * 2.5 / (f + 1.5 * (0.25 + 0.75 * (d.size || 1) / this.avg)); } if (matched) out.push({ title: d.t, url: d.u, snippet: d.b.slice(0, 200), source: 'portal', category: d.kind, terms: want.length, matched, score: s * (matched / want.length) ** 2, first: d.first }); }
    const unit = Math.max(0.6, Math.max(0, ...out.map(r => r.score)) * 0.35), whole = want.join(' '); for (const r of out) { if (r.first && r.first === whole) r.score += unit * 1.5; delete r.first; } return prune(out.sort(byScore)).slice(0, limit);
  }
}

const OUTSIDE = /\b(?:recipes?|near\s+me|nearby|how\s+to\s+(?:make|cook|bake|prepare|grill|fry|roast)|how\s+do\s+i\s+(?:make|cook|bake|prepare)|(?:order|get)\s+(?:me\s+)?(?:a\s+|some\s+)?(?:pizza|food|sushi|tacos?|burger|coffee|ramen|chinese|thai|indian|mexican|delivery|takeout|take-?out)|(?:food\s+)?delivery|takeout|take-?out|uber\s*eats|doordash|grubhub|restaurants?\s+near|open\s+now)\b/i;
/** Recipes, places nearby and orders: the open web is the honest first answer. */
export const webFirst = text => OUTSIDE.test((text || '').trim());
const FILLER = new Set('recipe recipes how to make cook bake prepare grill fry roast near me nearby order get best easy food delivery takeout take out restaurant restaurants open now doordash uber eats grubhub some a an the for with and or'.split(' '));
function outsideOnly(l, question) { const want = terms(question).filter(t => !FILLER.has(t) && t.length > 2), named = t => want.some(w => (t.toLowerCase().match(/[a-z0-9_]+/g) || []).includes(w)); return l.filter(r => named(r.title) || (r.source === 'built-in' && /recipe|near me/i.test(r.title))); }
/** One search over everything that is allowed. grants: { help, files, web }; the parts are functions, because files are searched somewhere else. */
export async function search(question, grants, { help = [], files, folders = [], web }, limit = 10) {
  const named = paths(question), outside = webFirst(question), notes = [], denied = []; let l = [];
  if (grants.files) { const own = await files(question, limit); l.push(...own); if (named.length && !own.length) notes.push(`No files matching “${named[0]}” in the folders you allowed (${folders.length ? folders.join(', ') : 'no folders chosen yet'}). Put the project in one of those folders, or open Permissions and add the folder under Your files.`); } else denied.push('Your files');
  if (grants.web) l.push(...await web(question, limit)); else denied.push('Search the web'); if (grants.help) l.push(...searchHelp(question, help, limit)); else denied.push('Built-in help');
  l.sort(byScore); if (outside) { l = outsideOnly(l, question); notes.push('Recipes, delivery, and “near me” are better on the open web. Use Search the web below (or first).'); } l = prune(l).slice(0, limit);
  if (outside && grants.help && !l.some(r => /recipe|near me/i.test(r.title))) l.unshift({ title: 'Recipes delivery and near me', url: 'os://search/web-first', snippet: 'Recipes, food delivery, and places near you are better on the open web. Use Search the web first — the Guide crawl is not a restaurant app.', source: 'built-in', category: 'food', score: 1, matched: 0, terms: terms(question).length || 1 });
  return { results: l, notes, denied, webFirst: outside };
}

/** The folders in a chosen folder that fit a name: the same name first, "paper/lantern" also as "paper-lantern"; otherwise those that have it in their name. Two levels deep, as the original looks. */
export function projects(about, files, root = '') {
  const slug = about.trim().replace(/^\/+|\/+$/g, '').replaceAll('\\', '/').toLowerCase(); if (!slug) return []; const names = [...new Set([slug, slug.replaceAll('/', '-'), slug.replaceAll('-', '/')])], dirs = new Set(root ? [''] : []);
  for (const f of files) { const p = f.path.split('/').slice(0, -1); for (let i = 1; i <= Math.min(2, p.length); i++) dirs.add(p.slice(0, i).join('/')); } const last = d => (d ? d.split('/').pop() : root).toLowerCase(), l = [...dirs].filter(d => !last(d).startsWith('.')), same = l.filter(d => names.includes(last(d)) || names.includes(d.toLowerCase()) || names.includes(`${root}/${d}`.toLowerCase())); return same.length ? same : l.filter(d => names.some(n => n.length >= 3 && last(d).includes(n)));
}
/** The same for a name with a task behind it, "lantern fix the shade": words are left off at the end until a folder fits. { dirs, name } */
export function locate(about, files, root) { const w = about.trim().split(/\s+/); for (let n = w.length; n > 0; n--) { const name = w.slice(0, n).join(' '), dirs = projects(name, files, root); if (dirs.length) return { dirs, name }; } return { dirs: [], name: about }; }
/** What was said after the name of the project: "work on lantern fix the shade" leaves "fix the shade". */
export function rest(question, about) { const low = question.toLowerCase(), sub = about.toLowerCase().trim(); let at = low.indexOf(sub), n = sub.length; if (at < 0) { const tail = sub.split('/').pop().split('-').pop(); if (tail.length < 3 || (at = low.lastIndexOf(tail)) < 0) return ''; n = tail.length; } return question.slice(at + n).replace(/^[ \t:\-–—|,.]+|[ \t:\-–—|,.]+$/g, ''); }
/** Which files are read: text, not hidden, not what a build or a package manager wrote. */
const SKIP = new Set(['.git', 'node_modules', '__pycache__', '.cache', 'target', '.venv', 'proc', 'sys', 'dev', 'run', 'chroot', '.teddyos-vm', 'teddyos-iso']), TEXT = /\.(?:md|txt|py|rs|js|ts|sh|json|toml|ya?ml|[cm]js|[jt]sx|html?|css|csv|tsv|java|kt|swift|[ch]|cc|cpp|hpp|cs|go|rb|php|sql|r|ipynb|tex|bib|org|rst|ini|cfg|conf|log|xml|srt|vtt|ics|vcf|eml)$/i;
export const enter = name => !SKIP.has(name) && !name.startsWith('.'), readable = (name, size) => TEXT.test(name) && size <= 4e6, MOST = 20000, ALL = 60000;
/** Documents, which are read whole and after the rest: PDF, Word, PowerPoint, Excel, OpenDocument and EPUB. */
export const paper = (name, size) => /\.(?:pdf|docx|pptx|xlsx|od[tps]|epub)$/i.test(name) && size <= 4e7;
/** The pieces of a document, { t: heading, b: text, p: page }, as one text, and the line on which each page begins: { text, pages: [[line, page]] }. */
export function written(docs, most = 2e6) { const lines = [], pages = []; let head = '', at = 0, size = 0; for (const d of docs) { if (size > most) break; if (d.p && d.p !== at) pages.push([lines.length + 1, at = d.p]); if (d.t && d.t !== head && d.t !== d.b) lines.push(d.t); head = d.t || head; lines.push(...d.b.split('\n'), ''); size += d.b.length; } return { text: lines.join('\n').trimEnd(), pages }; }
export const pageAt = (pages, line) => (pages || []).findLast(p => p[0] <= line)?.[1] || 0;
const equal = (a, b) => { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
/** Files with the very same content: { sets: [{ size, files }], bad }, what takes the most room for nothing first. Files are { path, file }. Only those with one size are opened, and then they are compared byte by byte, a little at first. `go` returns false when nobody waits for it any more; then the answer is null. */
export async function copies(files, told = () => {}, go = () => true) {
  const by = new Map(), sets = [], bad = []; for (const f of files) if (f.file.size) { const l = by.get(f.file.size); if (l) l.push(f); else by.set(f.file.size, [f]); } const todo = [...by].filter(([, l]) => l.length > 1).sort((a, b) => a[0] - b[0]); let done = 0;
  for (const [size, all] of todo) {
    let left = [all]; for (let at = 0, step = 4096; at < size && left.length; at += step, step = Math.min(step * 16, 1 << 20)) {
      const next = []; for (const set of left) { const parts = []; for (const f of set) { if (!go()) return null; let b; try { b = new Uint8Array(await f.file.slice(at, at + step).arrayBuffer()); } catch { bad.push(f.path); continue; } const p = parts.find(x => equal(x.b, b)); if (p) p.l.push(f); else parts.push({ b, l: [f] }); } next.push(...parts.filter(p => p.l.length > 1).map(p => p.l)); } left = next;
    }
    sets.push(...left.map(l => ({ size, files: l }))); told(++done, todo.length);
  }
  return { sets: sets.sort((a, b) => b.size * (b.files.length - 1) - a.size * (a.files.length - 1)), bad };
}
