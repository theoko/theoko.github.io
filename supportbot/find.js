// Finds the sections of a documentation that answer a question, and says when there is none. No network and no DOM.
import { LIGHT as LIGHTER, isGreek, root, small as smallGreek } from './everyday.js';
const SMALL = new Set('a an the of to in is are and or for on with at by from as it its how what who when where why which do does did done be been was were am will would could should can may might i you we they my your our their this that these those there here about any some much many s t d ll m re ve also such than then into without want need way best get let use using make please tell me if so just only one after before during between another other else own now still again making getting having doing being he she him his her hers them'.split(' '));
/** What is left of verbs that end in e: leaving, moved. */
const BARE = /^(?:mov|driv|liv|rid|hir)$/;
export function stem(w) {
  if (!/^[a-z]+$/.test(w) || w.length < 4) return isGreek(w) ? root(w) : w; if (/^settings?$/.test(w)) return 'setting'; if (/^(?:bus|gas|bonus|virus|campus)es$/.test(w)) return w.slice(0, -2); if (w.endsWith('ies') && w.length > 4) w = /^(?:cook|mov|brown|calor|hood)/.test(w) ? w.slice(0, -1) : w.slice(0, -3) + 'y'; if (/(?:ss|us|is)$/.test(w)) return w; if (/(?:xes|ches|shes|sses|zes)$/.test(w)) return w.slice(0, -2); if (w.endsWith('s')) w = w.slice(0, -1);
  for (const e of ['ing', 'ed']) if (w.endsWith(e) && w.length > e.length + 2 && /[aeiouy]/.test(w.slice(0, -e.length))) { const r = w.slice(0, -e.length); return /([bdfgmnprt])\1$/.test(r) ? r.slice(0, -1) : r.length > 4 && r.endsWith('e') ? r.slice(0, -1) : BARE.test(r) ? r + 'e' : r; } return w.length > 5 && w.endsWith('e') ? w.slice(0, -1) : w;
}
export const WORD = /\d+(?:\.\d+)+|[\p{L}\p{N}_]+(?:\+\+|#)?/gu;
/**
 * Words of a text. A name in code gives its parts as well: "CORSMiddleware" is also cors and middleware, "status_code" also status and code.
 * `whole` are names that stay whole: "FastAPI" on every page says nothing about what is fast. A version such as 3.8 is one word. Addresses are left out: a page with a link is not about HTTPS.
 */
export function words(s, whole = NONE) {
  const out = []; for (const [w] of s.replace(/\bhttps?:\/\/\S+/g, ' ').matchAll(WORD)) { if (/^\d+\./.test(w) || whole.has(w)) { out.push(w.toLowerCase()); continue; } const parts = w.split('_').flatMap(p => p.split(/(?<=[a-z0-9])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])/)).filter(Boolean).map(p => p.toLowerCase()); if (parts.length > 1) out.push(w.toLowerCase()); for (const p of parts) { out.push(p); const bare = p.replace(/\d+$/, ''); if (bare !== p && bare.length > 3) out.push(bare); } } return out.map(stem);
}
const NONE = new Set(), plain = q => q.replace(/\bvscode\b/gi, 'VS Code').replace(/\bvirtual ?envs?\b|\bvenvs?\b/gi, 'virtual environment').replace(/\bturn(?:s|ing)?\b(?= .+ (?:in)?to\b)/gi, 'convert').replace(/\b(turn|switch)(?:s|ed|ing)?( \S+)? off\b/gi, 'disable$2').replace(/\bwho (?:made|created|wrote|built|makes)\b/gi, 'author').replace(/\b(log|sign)(?:s|ged|ging)?[ -]in\b/gi, 'login').replace(/\bset(?:ting)? up\b/gi, 'configure').replace(/\breal[ -]time\b/gi, 'realtime');
/** The words of a question that say what it is about. */
export const asks = q => [...new Set(line(q))];

/** Other words for the same thing, as people ask and as documentation of web software says it. Not about one documentation. */
const SAME = [
  'frontend react vue angular cors origin', 'port origin', 'login auth authentication security password protect restrict', 'regex regular expression pattern', 'compress gzip', 'delete remove', 'reload watch refresh', 'startup start boot lifespan shutdown', 'upload file multipart', 'email background task', 'optional default none', '404 notfound missing exist error exception handl',
  'database db sql orm postgres mysql sqlite', 'config configuration setting', 'environment env variable setting', 'test pytest testclient', 'html template jinja', 'image css static javascript', 'split bigger big structure router', 'several multiple two', 'header', 'docker container image kubernet', 'worker process gunicorn', 'title description metadata', 'redirect redirectresponse',
  'validate validation constraint length pattern', 'character length string', 'most max maximum', 'least min minimum', 'hide exclude filter', 'update patch partial', 'list array nested', 'difference compare comparison alternative', 'async await concurrency', 'limit maximum size', 'realtime websocket sse stream push', 'fast faster performance speed benchmark', 'author creator created history', 'pagination skip limit offset', 'download attachment fileresponse', 'fail error invalid', 'job task', 'zero 0', 'vs visual studio', 'every global all', 'permission scope role admin', 'url path', 'convert encoder serialize', 'editor ide vscode', 'reuse share dependency depend', 'measure time duration middleware', 'token jwt bearer oauth2', 'group tag', 'proxy nginx traefik prefix', 'https tls ssl certificate', 'debug debugger breakpoint', 'replace override', 'fixed enum choice predefined', 'install pip', 'cookie', 'query', 'chat websocket', 'turn disable', 'greater ge gt', 'less le lt', 'endpoint route path operation', 'hash bcrypt argon2',
].map(l => l.split(' ').map(stem));
const PRIOR = [[/^(?:tutorial|guide|learn)\//, 1.15], [/^advanced\//, 1.05], [/^how-?to\//, 0.85], [/^reference\//, 0.7], [/^(?:index|features|alternatives|benchmarks|history\S*|help\S*|project-\S*|about\/\S*)\.md$/, 0.8]];
/** A page about testing answers a question about tests; any other question it answers less well than the page about the thing itself. */
const TESTS = /(?:^|[/-])test(?:s|ing)?(?=[-./])/, TESTING = 0.75;

/** Another word for a word of the question counts SYN of the word itself, and the second and third of them REST of that. */
const SYN = 0.65, REST = 0.45;
/** What a verb such as "add" counts; and how much more a section counts whose heading is the question, whose words stand together as in the question, and that says what the thing is. */
const WEAK = 0.4, HEADING = 0.4, PAIR = 0.4, DEFINE = 0.8;
/** Verbs that say little about the subject. They count, but a page without them can still be the answer. */
const LIGHT = new Set('change happen accept add put turn keep take give show allow mark handle work read write run return add receive send create large big set api app application endpoint site website project browser old new simple easy different inside myself together page'.split(' ').map(stem));
/** Words that stand next to each other, small ones left out: "set a cookie" is found in "you can set cookies". */
const pairs = l => { const out = new Set(); for (let i = 1; i < l.length; i++) if (l[i] !== l[i - 1]) out.add(l[i - 1] + ' ' + l[i]); return out; }, small = w => (isGreek(w) ? smallGreek(w) : SMALL.has(w.toLowerCase())), line = s => (plain(s).match(WORD) || []).flatMap(w => (small(w) ? [] : [words(w)[0]]));
/** "What is X?", or X alone: the page that is about X answers it, not the one that uses X most. */
const DEFINES = /^\W*(?:(?:what(?:['’]?s| is| are| does)|explain|define|describe|tell me about)\b|τι (?:είναι|ειναι|σημαίνει|σημαινει) |εξήγησε )/i;
/** Two words that begin alike for most of their length, or that differ by one letter or by two that changed places. */
function alike(a, b) {
  const most = Math.max(a.length, b.length), least = Math.min(a.length, b.length); if (least < 4) return false; let i = 0, j = 0; while (i < least && a[i] === b[i]) i++; if (i >= 4 && i >= 0.6 * most) return true; if (most < 5 || most - least > 1) return false;
  while (j < least - i && a.at(-1 - j) === b.at(-1 - j)) j++; return most - i - j <= 1 || (a.length === b.length && most - i - j === 2 && a[i] === b[i + 1] && a[i + 1] === b[i]);
}
/** What counts as one page: a file, or in a long document one part of it. */
const pageOf = s => s.group || s.path;
export class Finder {
  /** `more` are further groups of words for the same thing, each a list of words. With them a word that the documentation does not have also finds those that are written almost like it. */
  constructor(sections, more = []) {
    this.groups = more.length ? [...SAME, ...more.map(g => g.map(w => words(w)[0]))] : SAME; this.light = more.length ? new Set([...LIGHT, ...LIGHTER.map(w => words(w)[0])]) : LIGHT; this.close = new Map(); this.sections = sections; const add = (m, l, w) => { for (const t of l) m.set(t, (m.get(t) || 0) + w); }, text = s => [s.blocks.filter(b => b.kind !== 'code').map(b => b.text).join(' '), s.blocks.filter(b => b.kind === 'code').map(b => b.text).join(' ')];
    const seen = new Map(); for (const s of sections) for (const w of new Set((s.heading + ' ' + text(s)[0]).match(WORD) || [])) if (/[a-z][A-Z]|[A-Z]{2}[a-z]/.test(w)) seen.set(w, (seen.get(w) || 0) + 1);
    this.whole = new Set([...seen].filter(([, n]) => n > Math.max(8, sections.length / 10)).map(([w]) => w)); const say = t => words(t, this.whole); let total = 0; this.df = new Map(); this.pages = new Map();
    this.tf = sections.map(s => { const m = new Map(), [t, c] = text(s), body = say(t), code = say(c); add(m, say(s.heading), 4); add(m, say(s.title), 2.5); add(m, say(s.path.replace(/\.mdx?$|index/g, ' ').replace(/[/-]/g, ' ')), 1); add(m, body, 1); add(m, code, 0.35); s.size = body.length + code.length * 0.35 + 20; total += s.size; for (const t of m.keys()) this.df.set(t, (this.df.get(t) || 0) + 1); if (!this.pages.has(pageOf(s))) this.pages.set(pageOf(s), []); this.pages.get(pageOf(s)).push(s.n); return m; });
    this.heads = sections.map(s => [asks(s.heading), asks(s.title)]); this.pairs = sections.map(s => { const all = new Set(); for (const t of [s.heading, ...s.blocks.filter(b => b.kind !== 'code').map(b => b.text)]) for (const p of pairs(line(t))) all.add(p); return all; }); this.avg = total / (sections.length || 1);
  }
  idf(t) { const d = this.df.get(t) || 0; return Math.log(1 + (this.sections.length - d + 0.5) / (d + 0.5)); }
  /** The words of a question with their weights: [word, weight, the word it stands for]. */
  terms(question) { const own = asks(question), out = own.map(t => [t, 1, t]); for (const t of own) for (const o of this.same(t)) if (!own.includes(o) && !out.some(x => x[0] === o)) out.push([o, SYN, t]); return out; }
  /** Other words for a word that this documentation has. */
  same(t) { const l = this.groups.filter(g => g.includes(t)).flat().filter(o => o !== t && this.df.has(o)); if (l.length || this.groups === SAME || this.df.has(t)) return l; if (!this.close.has(t)) this.close.set(t, [...this.df.keys()].filter(w => alike(w, t)).slice(0, 5)); return this.close.get(t); }
  /** How well the words of a heading are those of the question, 0 to 1: 1 when it has all of them and no other. Another word for one counts less. */
  fits(head, own) { if (!head.length || !own.length) return 0; const both = own.reduce((n, t) => n + (head.includes(t) ? 1 : this.same(t).some(o => head.includes(o)) ? 0.6 : 0), 0); return both * both / (head.length * own.length); }
  /** Does a section say what `own` is? Under a heading "What is …", or with "Middleware is …", "A dependency is …", "Path operations are …". */
  says(s, own) { if (/^what(?:['’]?s| is| are) /i.test(s.heading) && own.every(t => asks(s.heading).includes(t))) return true; const first = s.blocks.filter(b => b.kind !== 'code').slice(0, 4).map(b => b.text.replace(/`/g, '')); return first.some(t => { const m = /^(?:(?:an?|the) )?["“”']?([^.,:;]{2,40}?)["“”']?(?: \([^)]*\))? (?:is|are|means|refers to|consists? of) /i.exec(t) || /^(?:(?:ο|η|το|οι|τα) )?(.{2,40}?) (?:είναι|ονομάζεται|σημαίνει) /i.exec(t); return m && this.fits(asks(m[1]), own) === 1; }); }
  /** The best pages with their best sections, the best first: { section, score, more, code }. `more` are up to two other sections of the same page; `code` is its best section with an example, when the best one has none. */
  search(question, most = 5) {
    const terms = this.terms(question), own = asks(question), near = [...pairs(line(question))], k = 1.4, b = 0.6, weight = t => (this.light.has(t) && own.some(o => !this.light.has(o)) ? WEAK : 1), define = DEFINES.test(question) ? DEFINE : own.length < 3 ? DEFINE / 2 : 0; if (!terms.length) return []; const tests = /\b(?:py|unit)?tests?(?:ing|ed)?\b|\bmock|\bfake/i.test(question), scored = [], all = own.reduce((a, t) => a + weight(t) * this.idf(t), 0);
    this.tf.forEach((tf, i) => {
      const by = new Map(), s = this.sections[i]; for (const [t, w, of] of terms) { const f = tf.get(t); if (!f) continue; const v = weight(of) * w * this.idf(t) * f * (k + 1) / (f + k * (1 - b + b * s.size / this.avg)); by.set(of, [...(by.get(of) || []), v]); } if (!by.size) return;
      // Several other words for one word of the question do not add up to more than the word itself.
      let sum = 0; for (const l of by.values()) { const top = Math.max(...l); sum += top + REST * (l.reduce((a, v) => a + v, 0) - top); } const share = [...by.keys()].reduce((a, t) => a + weight(t) * this.idf(t), 0) / all, [head, title] = this.heads[i], fit = Math.max(this.fits(head, own), 0.8 * this.fits(title, own));
      scored.push({ section: s, score: sum * (0.4 + 0.6 * share) * (1 + HEADING * fit + (near.length ? PAIR * near.filter(p => this.pairs[i].has(p)).length / near.length : 0) + define * (fit + (this.says(s, own) ? 1 : 0))) * (PRIOR.find(p => p[0].test(s.path))?.[1] || 1) * (!tests && TESTS.test(s.path) ? TESTING : 1) });
    });
    const page = new Map(); for (const x of scored.sort((a, z) => z.score - a.score)) { const l = page.get(pageOf(x.section)) || []; if (l.length < 3) l.push(x.score); page.set(pageOf(x.section), l); }
    for (const x of scored) { const l = page.get(pageOf(x.section)); x.page = l[0] + 0.25 * ((l[1] || 0) + (l[2] || 0)); x.rank = x.score + 0.35 * x.page; } const has = s => s.blocks.some(b => b.kind === 'code'); const out = new Map(); for (const x of scored.sort((a, z) => z.rank - a.rank || a.section.n - z.section.n)) { const p = out.get(pageOf(x.section)); if (!p) out.set(pageOf(x.section), { section: x.section, score: x.score, more: [], code: null }); else { if (!p.code && has(x.section) && !has(p.section)) p.code = x.section; if (p.more.length < 2 && x.score > p.score * 0.5) p.more.push(x.section); } } return [...out.values()].slice(0, most);
  }
  /**
   * Does the best page speak of the question? `share` is how much of it the page covers, 0 to 1, `missing` the words that it does not have, `unknown` those that are nowhere in the documentation.
   * `sure` needs the names and the rare words of the question on that page: one about MongoDB is not answered by a page that speaks of transactions alone.
   */
  covers(question, hits) { const own = asks(question), subject = own.filter(t => !this.light.has(t) && !(t.includes('_') && !this.df.has(t))), unknown = own.filter(t => !this.df.has(t) && !this.same(t).length); if (!hits.length || !own.length) return { share: 0, unknown, missing: own, sure: false }; const missing = [], at = this.pages.get(pageOf(hits[0].section)), of = subject.length ? subject : own, all = of.reduce((a, t) => a + this.idf(t), 0); let got = 0; for (const t of of) { const has = o => at.some(i => this.tf[i].has(o)); if (has(t)) got += this.idf(t); else if (this.same(t).some(has)) got += 0.6 * this.idf(t); else missing.push(t); } const share = got / all, names = new Set((question.match(/(?<!^|[.?!;]\s+)(?<![\p{L}\p{N}_])\p{Lu}[\p{L}\p{N}]*(?![\p{L}\p{N}_])/gu) || []).map(w => words(w)[0])); return { share, unknown, missing, sure: share >= 0.4 && !missing.some(t => names.has(t) || (this.df.get(t) || 0) < this.sections.length / 150) }; }
}

/** The ranking of the first version, retrieve.py: BM25 over all words of the plain Markdown, no small words left out, no stems. */
export class First {
  constructor(pages) {
    this.chunks = []; for (const [path, md] of pages) { let head = '', body = [], fence = false; const end = () => { const t = body.join('\n').trim(); if (t.length >= 50) { let cur = ''; for (const p of t.split('\n\n')) { if (cur && cur.length + p.length > 2000) { this.chunks.push([path, head, cur]); cur = ''; } cur = cur ? `${cur}\n\n${p}` : p; } if (cur) this.chunks.push([path, head, cur]); } body = []; }; for (const line of md.split('\n')) { if (line.trimStart().startsWith('```')) fence = !fence; const m = fence ? null : /^(#{1,3}) +(.+?)\s*(\{.*\})?$/.exec(line); if (m) { end(); head = m[2]; } else body.push(line); } end(); }
    this.tf = this.chunks.map(c => { const m = new Map(); for (const [w] of `${c[1]} ${c[2]}`.toLowerCase().matchAll(/[a-z0-9_]+/g)) m.set(w, (m.get(w) || 0) + 1); return m; }); this.len = this.tf.map(m => [...m.values()].reduce((a, b) => a + b, 0)); this.avg = this.len.reduce((a, b) => a + b, 0) / (this.len.length || 1); this.df = new Map(); for (const m of this.tf) for (const w of m.keys()) this.df.set(w, (this.df.get(w) || 0) + 1);
  }
  search(q, most = 5) { const w = q.toLowerCase().match(/[a-z0-9_]+/g) || [], n = this.chunks.length; return this.tf.map((m, i) => [w.reduce((s, t) => { const f = m.get(t); if (!f) return s; const d = this.df.get(t); return s + Math.log(1 + (n - d + 0.5) / (d + 0.5)) * f * 2.5 / (f + 1.5 * (0.25 + 0.75 * this.len[i] / this.avg)); }, 0), i]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0] || b[1] - a[1]).slice(0, most).map(([score, i]) => ({ section: { path: this.chunks[i][0], heading: this.chunks[i][1] }, score })); }
}
/** The hits with only the best one of each page. */
export const byPage = hits => hits.filter((x, i) => hits.findIndex(y => y.section.path === x.section.path) === i);
export const right = (path, want) => want.some(w => (w.endsWith('/') ? path.startsWith(w) : path === w));
/** Place of the first right page among the hits, from 1; 0 when none is. */
export const place = (hits, want) => hits.findIndex(x => right(x.section.path, want)) + 1;
