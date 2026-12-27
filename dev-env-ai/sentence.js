// The one field of the first page: what a visitor may put into it, and how a name that is pressed gets into the sentence and out of it again. No DOM.
import { NO, detect, plan } from './planner.js'; import { address } from './github.js'; import { TOOLS, STACKS } from './registry.js'; import { ASKED, short } from './catalog.js'; import { begin } from './start.js'; import { inside, stays, without as noTailwind } from './tailwind.js'; import { FRAMEWORKS, settle } from './frameworks.js';
import { inWords, isError } from './errors.js'; import { asksFile, fileKind } from './file-kind.js'; import { hasHeadings, isGuide } from './guide.js'; import { agree, claudeIn, namedStacks, spaced, versionsIn, wish } from './wish.js'; import { GOALS, goalsIn, inEnglish } from './goals.js'; import { plain as bareLetters } from '../assets/lib/alike.js'; import { job } from './jobs.js'; import { command } from './command-sign.js';

/** The end of a name together with the version that stands right behind it: “17”, “>= 3.10”, “v18.x”. */
const past = (s, b) => b + (/^[ @:=_-]*(?:>=|~=|[\^~])?\s*(?:version |ver\.? ?|v)?\d+(?:\.\d+){0,3}(?:\.[x*])?(?:\s*\+)?/i.exec(s.slice(b))?.[0].length || 0);
/**
 * What a sentence says, also in Greek: all that wish() finds in it. said: the sentence in the words that the lists of this page know. at and not: where the names stand in the sentence as it was typed, each with the version that was understood.
 * What the sentence says no to counts neither as a version nor among the others.
 */
export function understand(text) {
  const said = inEnglish(text), s = claudeIn(spaced(said)), d = wish(said), place = places(text, s); if (d.not.length) { const t = d.not.reduce((t, [a, b]) => t.slice(0, a) + ' '.repeat(past(t, b) - a) + t.slice(past(t, b)), s); d.asks = new Map([...versionsIn(t)].filter(([id]) => d.tools.includes(id))); d.named = namedStacks(t, d.stacks); }
  const known = id => d.asks.has(id) || d.named.some(n => n.name === id), where = l => l.map(([a, b, id]) => [...place(a, known(id) ? past(s, b) : b), id]);
  return { ...d, at: where(d.at), not: where(d.not), others: d.others.filter(o => !o.words.every(w => refused(s, new RegExp(`(?<![\\w.+#-])${w.replace(/\+/g, '\\+')}(?![\\w+#-]|\\.\\w)`, 'gi')))), said };
}
/** Does a text say no to each place where these words stand in it? Also true when they do not stand in it at all. */
const refused = (s, re) => [...s.matchAll(re)].every(m => NO.test(s.slice(0, m.index)));
/** Where a part of the English sentence stands in the typed one. Most words are the same in both. What stands between two of those goes word by word when it is as many words, and as one place when it is not. */
function places(typed, read) {
  if (typed === read) return (a, b) => [a, b]; const words = t => [...t.matchAll(/\p{L}+|\p{N}+/gu)].map(m => ({ w: m[0].toLowerCase(), a: m.index, b: m.index + m[0].length })), A = words(typed), B = words(read), n = A.length, m = B.length; if (n * m > 1e6) return () => [0, 0]; // shortcut: no lines under the words of a very long text
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i].w === B[j].w ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const pairs = []; let p = -1, q = -1; const meet = (i, j) => { if (i - p === j - q) while (++p < i) pairs.push([A[p], B[++q]]); if (i < n) pairs.push([A[i], B[j]]); p = i; q = j; };
  for (let i = 0, j = 0; i < n && j < m;) if (A[i].w === B[j].w) meet(i++, j++); else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; meet(n, m);
  return (a, b) => {
    const x = pairs.findLast(([, w]) => w.a <= a), y = pairs.find(([, w]) => w.b >= b), from = !x ? 0 : a >= x[1].b ? x[0].b : x[0].a + (x[0].w === x[1].w ? a - x[1].a : 0), to = !y ? typed.length : b <= y[1].a ? y[0].a : y[0].b - (y[0].w === y[1].w ? y[1].b - b : 0);
    const t = typed.slice(from, to), start = from + /^[\s,;&()«»"'!?:]*/.exec(t)[0].length; return [start, Math.max(start, to - /[\s,;&()«»"'!?:]*$/.exec(t)[0].length)];
  };
}
/** What a sentence leaves open, as [the goals of goals.js], without those that it says no to. d: what understand() found. */
export function undecided(d) {
  let s = bareLetters(d.said); for (const g of GOALS) s = s.replace(new RegExp(g.words, 'g'), (m, ...a) => (NO.test(s.slice(0, a.find(Number.isInteger))) ? ' '.repeat(m.length) : m)); return goalsIn(s, d.tools, d.others.length, d.stacks.length);
}
/** Somebody has a project and wants to know whether others can use it: “is my project ready to share”, “τι να ελέγξω πριν ανεβάσω το project”. Not a question how one thing is done, which the list of jobs answers. */
const MINE = /(?<!\p{L})(?:project|repo(?:sitory)?|code|app|κ[ώω]δικ(?!ό|ο)\p{L}*|εφαρμογ\p{L}*|πρότζεκτ)(?!\p{L})/iu, ELSEWHERE = /\bworks? (?:only )?on my (?:machine|computer|laptop)\b|(?:τρέχει|δουλεύει|ανοίγει) μόνο σ(?:ε μένα|τον (?:δικό )?μου)|(?<!\p{L})(?:check|look for|ελέγξ\p{L}*|προσέξ\p{L}*|κοιτάξ\p{L}*)(?!\p{L}).*(?:before|πριν|προτού).*(?:push|publish|shar|upload|ανεβ|δώσω|δημοσιε)|(?<!\p{L})did (?:i|we) (?:commit|push|upload) (?:a|my|any|the) (?:password|secret|(?:api )?key|token)|(?<!\p{L})(?:write|make|create|generate|draft|γράψω|φτιάξω|γράφω|φτιάχνω) (?:a |an |my |ένα |το )?(?:good )?readme(?!\p{L})/iu;
const SHARE = [/(?<!\p{L})(?:ready|safe|ok(?:ay)?|fit) (?:to|for) (?:shar|publish|push|upload|releas|github|others|hand|send|go public|be shared)/iu, /(?<!\p{L})(?:check|look (?:over|at|through)|inspect|review|test)(?!\p{L}).*(?:before|πριν)/iu, /(?<!\p{L})(?:run|work|start)s? (?:on|for) (?:(?:an?other|other|every|a different|a new) (?:computer|machine|laptop|pc|mac|system|people|person)|some(?:body|one) else|any(?:one|body)|a friend|my friend)/iu, /(?<!\p{L})(?:is there|are there|does|do i have|any|check|find|search)(?!\p{L}).*(?:passwords?|secrets?|(?:api )?keys?|tokens?) (?:in|inside)(?!\p{L})/iu, /(?<!\p{L})(?:share|give|send) (?:my|the|a|this) (?:project|repo|code|app)/iu, /έτοιμ|(?<!\p{L})(?:ελέγξ|έλεγξ|έλεγχ|κοίταξ|κοιτάξ|τσεκάρ|προσέξ).*(?<!\p{L})(?:πριν|προτού)/iu, /(?:τρέξει|τρέχει|δουλέψει|δουλεύει|ανοίξει).*(?:άλλο|αλλού|κάποιου|φίλου|φίλης)/iu, /(?:κωδικ|κλειδι).*(?<!\p{L})(?:μέσα|στο|στον)(?!\p{L})/iu];
export const sharing = q => q.length < 200 && !/\n/.test(q) && (ELSEWHERE.test(q) || (MINE.test(q) && SHARE.some(r => r.test(q))));
/** What the text is: "empty", "file" for a configuration file or a sentence that asks to have one explained, "repo" for an address on GitHub, "command" for one that somebody wants explained, "error", "guide", "job" when it asks for something else than an installation, "share" when somebody asks whether their own project is fit for others, "wish" when it names something of the list, or "unknown". */
export function kind(text) {
  const q = text.trim(), c = command(q), installs = c && !c.asked && /^(?:go\s+get|(?!git\s)\S+\s+(?:install|add|i|require|tap))\b|^\S+\s+(?:--version|-V)$/.test(c.code); if (!q) return 'empty'; if (/\n/.test(q) ? !c?.asked && fileKind(q) : asksFile(q)) return 'file'; if (!c?.asked && /github\.com[/:]/i.test(q) && address(q)) return 'repo'; if (c?.sure && !(installs && job(q)) && (!q.replace(/[\\`]\r?\n/g, ' ').includes('\n') || c.asked || !(isError(q) || isGuide(q)))) return 'command';
  if (isError(q) && !(isGuide(q) && hasHeadings(q))) return 'error'; if (isGuide(q)) return 'guide'; if (sharing(q)) return 'share'; if (job(q)) return 'job'; if (inWords(q)) return 'error'; const d = understand(q); if (c && !((installs || (!c.asked && /^\S+$/.test(q))) && (d.tools.length || d.stacks.length))) return 'command'; return d.tools.length || d.stacks.length ? 'wish' : 'unknown';
}
/** The sentence with one more name at its end. */
export const adding = (text, name) => { const s = text.trim().replace(/[\s,;.]+$/, ''); return !s ? name : /(^|\s)(and|with|plus|και|με|&|\+)$/i.test(s) ? `${s} ${name}` : `${s}, ${name}`; };
/** The sentence without a name, and without the comma or the "and" that held it. owner: as in what detect() calls `at`. */
export function without(text, owner) {
  let s = text; for (const [from, to] of understand(text).at.filter(x => x[2] === owner).reverse()) {
    let a = s.slice(0, from), b = s.slice(to); const next = /^\s*(?:[,;&+]|(?<!\p{L})(?:and|with|plus|και|με)(?!\p{L}))\s*/iu.exec(b); if (next) b = b.slice(next[0].length); else a = a.replace(/(?:\s*(?:[,;&+]|(?<!\p{L})(?:and|with|plus|και|με)(?!\p{L})))*\s*$/iu, ''), b = a && /^[\p{L}\p{N}]/u.test(b.trim()) ? ` ${b.trimStart()}` : a ? b : b.trimStart(); s = a + b;
  } return s.trim();
}

/** Frameworks whose new project is written in TypeScript whatever a sentence says. The commands for the others that begin with it are in plain(). */
const TYPED = new Set(['Angular', 'NestJS', 'React Router', 'React Native', 'Hono', 'Browser extension']), typed = d => (d.not.some(x => x[2] === 'typescript') && !d.tools.includes('typescript') ? d.stacks.map(s => s.name).filter(n => TYPED.has(n)) : []);
/** The names that a sentence says no to, for the line over the names. d: what detect() found. Kotlin cannot do without Java, and a new project of Laravel brings Tailwind CSS, so what comes all the same is not among them. */
export function leftOut(text, d) { const on = new Set([...plan({ tools: d.tools }, 'mac').steps, ...d.stacks].map(x => x.id || x.name).concat(stays(d).length ? 'Tailwind CSS' : [], typed(d).length ? 'typescript' : [])), name = ([a, b, id]) => NAMES.find(x => x[0] === text.slice(a, b).toLowerCase())?.[1] || short(TOOLS.find(t => t.id === id)?.name || id); return [...new Set(d.not.filter(x => !on.has(x[2])).map(name))]; }
/** What makes the projects, in plain JavaScript where a sentence says no to TypeScript. The other frameworks stay as they are. */
export const plain = (d, project) => (d.tools.includes('typescript') || !d.not.some(x => x[2] === 'typescript') ? project : project.map(c => (typeof c === 'string' ? c.replace(/(--template (?:react|vanilla|solid|preact))-ts\b/, '$1').replace(/(create-docusaurus.*) --typescript/, '$1 --javascript').replace(' --typescript', '').replace(/ @types\/\S+/g, '').replace('--types ts', '--no-types').replace('--extensionType ts', '--extensionType js').replace(/^npx create-next-app\S* \S+/, '$& --js') : c)));
/** The files of a project without TypeScript: its settings file of Vite is a .js one, and a .ts file beside it would not be read. */
export const plainFiles = (d, starts) => (d.tools.includes('typescript') || !d.not.some(x => x[2] === 'typescript') ? starts : starts.map(s => ({ ...s, says: s.says?.replace('src/extension.ts', 'extension.js'), files: s.files.map(f => ({ ...f, path: f.path.replace(/(vite\.config)\.ts$/, '$1.js') })) })));
/** What the sheet says where a name brings something else: Map { id → “Instead of MariaDB” }. Arch has MariaDB itself, and no MySQL. d: what understand() found. */
export const instead = (text, d, os) => new Map(d.at.map(([a, b, id]) => [id, { [os === 'arch' ? 'mysql' : 'mariadb']: `Instead of ${os === 'arch' ? 'MySQL' : 'MariaDB'}` }[text.slice(a, b).toLowerCase().replace(/[^a-z]/g, '')]]).filter(x => x[1]));

/** Everyday words that are one letter away from a name of the list. */
const EVERYDAY = new Set(['string', 'scale', 'touch', 'reach', 'flash', 'grade', 'nodes', 'panda', 'bundle', 'compose', 'compiler', 'election', 'radio', 'later']);
const bare = x => x.toLowerCase().replace(/[ .-]/g, ''), ALL = [...TOOLS, ...STACKS], NAMES = ALL.flatMap(x => x.words.filter(w => /^[a-z.\d]{5,}$/.test(w)).map(w => [w, bare(w) === bare(short(x.name)) ? short(x.name) : w[0].toUpperCase() + w.slice(1).replace(/script$/, 'Script')]));
/** How many letters have to be added, left out, changed or swapped with their neighbour to get from one word to the other. */
function apart(a, b) { let old = [], up = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const row = [i]; for (let j = 1; j <= b.length; j++) row[j] = Math.min(up[j] + 1, row[j - 1] + 1, up[j - 1] + (a[i - 1] !== b[j - 1]), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? old[j - 2] + 1 : 99); old = up; up = row; } return up[b.length]; }
/** The name that somebody probably meant with a word that has no line under it: { name, from, to }, or null. One slip in a word of five letters, two from eight letters on, or the same letters in another order. The first letter has to be right, or the only one that is missing. */
export function meant(text) {
  const d = understand(text), known = [...d.at, ...d.not], mixed = w => [...w].sort().join('');
  for (const m of text.matchAll(/[\p{L}\d][\p{L}\d.+#]{3,}[\p{L}\d]/gu)) {
    const w = m[0].toLowerCase(), from = m.index, to = from + w.length; if (EVERYDAY.has(w) || known.some(([a, b]) => a < to && b > from)) continue;
    const [n, name] = NAMES.filter(x => x[0][0] === w[0] || x[0].slice(1) === w).map(([x, name]) => [w.length > 5 && mixed(x) === mixed(w) ? 1 : apart(w, x), name]).sort((a, b) => a[0] - b[0])[0] || [9]; if (n <= (w.length > 7 ? 2 : 1)) return { name, from, to };
  } return null;
}
/**
 * What a sentence wants, as plan() and parts() take it. ends: the daily list of versions, or null while it is on its way. waits says that the sentence names a version for which that list is needed. skip: tools that somebody has taken out, which stay out until the sentence names them. out: the names of those that the plan would have.
 */
export function wanted(text, os, { ends = null, today = '', skip = new Set() } = {}) {
  const d = understand(text), set = settle(d.stacks, d.named, ends?.frameworks, today), all = inside({ ...d, stacks: set.stacks }), fresh = begin(all.stacks, all.tools), { asks, notes } = agree(d.asks, new Map([...fresh.asks, ...set.need])), newest = set.left.map(n => `${n.name} ${n.version}`).join(' and '), other = instead(text, d, os);
  notes.push(...set.notes.filter(n => ends || !n.endsWith('because it did not load.')), ...all.notes, ...stays(d).map(n => `A new project of ${n} has Tailwind CSS in it already, and its command has no switch that leaves it out.`), ...typed(d).map(n => `A new project of ${n} is written in TypeScript.`), ...TOOLS.filter(t => t.note && all.tools.includes(t.id)).map(t => t.note)); if (newest) notes.push(`Your request names ${newest}. The commands take the newest version, so change them if you need ${set.left.length > 1 ? 'those' : 'that one'}.`);
  const goes = id => skip.has(id) && all.why.get(id) !== ASKED;
  return { tools: all.tools.filter(id => !goes(id)), out: all.tools.filter(goes).map(id => short(TOOLS.find(t => t.id === id).name)), project: noTailwind(d, plain(d, fresh.project)), begin: plainFiles(d, fresh.starts), asks, why: new Map([...all.why].map(([k, v]) => [k, other.get(k) || (v === ASKED ? v : `For ${v}`)])), notes, stacks: d.stacks, others: d.others, said: d.said, waits: !ends && d.named.some(n => FRAMEWORKS[n.name]?.slug) };
}
