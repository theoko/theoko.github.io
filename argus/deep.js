// "Is this everything?" Reads every source on until it has nothing more, or as far as it lets a visitor read, then again under the other names of the subject, and counts how much was new each time. No DOM.
import { SOURCES, calls, get, itemOf, keyOf, merged, score } from './engine.js';
import { again } from './learn.js';

/** For each source: results on a page, pages at most for one phrase, the address of page p, how many it says exist, and how many requests it takes in a minute. */
export const DEPTH = {
  hackernews: { size: 250, pages: 4, at: p => `&page=${p}`, of: j => j.nbHits },
  github: { size: 100, pages: 2, at: p => `&page=${p + 1}`, of: j => j.total_count, minute: 9 },
  openalex: { size: 100, pages: 3, at: p => `&page=${p + 1}`, of: j => j.meta?.count },
  crossref: { size: 100, pages: 3, at: (p, n) => `&offset=${p * n}`, loose: true },
  stackoverflow: { size: 100, pages: 3, at: p => `&page=${p + 1}`, more: j => j.has_more },
  bluesky: { size: 100, pages: 1, at: () => '' },
  wikipedia: { size: 100, pages: 3, at: (p, n) => `&sroffset=${p * n}`, of: j => j.query?.searchinfo?.totalhits },
  archive: { size: 250, pages: 2, at: p => `&page=${p + 1}`, of: j => j.response?.numFound },
};
/** Waits, and looks twice a second whether someone pressed Stop. */
const sleep = async (ms, stop) => { for (const end = Date.now() + ms; Date.now() < end && !stop();) await new Promise(r => setTimeout(r, Math.min(500, end - Date.now()))); };
/** How long to wait before a host may be asked again. */
export const pause = (times, most, now) => { const l = (times || []).filter(t => now - t < 60e3); return l.length < most ? 0 : l[l.length - most] + 60500 - now; };

/**
 * One source, one phrase, page after page. Returns { id, phrase, of, read, end, error, items }.
 * end: 'all' it has nothing more, 'limit' there is more than is read here, 'loose' the rest no longer fits the subject, 'error' it stopped answering.
 */
export async function readOn(id, phrase, m, { fetcher, wait = sleep, onWait = () => {}, stop = () => false, now = Date.now } = {}) {
  const D = DEPTH[id], out = { id, phrase, of: null, read: 0, end: 'limit', error: null, items: [] };
  for (let p = 0; p < D.pages && !stop(); p++) {
    const url = SOURCES[id].url(phrase, D.size, m.days, m.language) + D.at(p, D.size), ms = D.minute ? pause(calls.get(new URL(url).hostname), D.minute, now()) : 0; if (ms > 0) { onWait(id, ms); await wait(ms, stop); if (stop()) return out; }
    const r = await get(url, { timeout: 25000, ...(fetcher && { fetcher }) }); if (!r.ok) return Object.assign(out, { end: 'error', error: r.error });
    let raw; try { raw = SOURCES[id].read(r.data, m.language); } catch { return Object.assign(out, { end: 'error', error: 'bad_response' }); }
    const l = raw.map(x => itemOf(x, id)).filter(Boolean), n = D.of?.(r.data); if (Number.isFinite(n)) out.of = n; out.read += raw.length; out.items.push(...l); if (r.data.backoff > 0) await wait(r.data.backoff * 1000, stop);
    if (D.more ? !D.more(r.data) : raw.length < D.size || (out.of != null && out.read >= out.of)) { out.end = 'all'; if (out.of == null && !D.loose) out.of = out.read; return out; }
    if (D.loose && !l.some(x => score(x, m).score >= Math.max(1, m.minScore))) { out.end = 'loose'; return out; }
  }
  return out;
}
/** Reads some phrases in every source of the subject. Returns { rows, items }; rows are what readOn says, without the items. */
export async function pass(m, phrases, { onRow = () => {}, ...o } = {}) {
  const rows = [], items = []; await Promise.all(m.sources.map(async id => { let stop = null; for (const p of phrases) { const r = stop ? { id, phrase: p, of: null, read: 0, end: 'error', error: stop, items: [] } : await readOn(id, p, m, o), { items: l, ...row } = r; if (r.error && !r.read) stop = r.error; rows.push(row); items.push(...l); onRow(row); } })); return { rows, items };
}
/** What a pass adds: { results, keys }. keys are the pages of this pass that fit the subject, whether they were there before or not. */
export function add(results, items, m) {
  const had = new Set(results.map(r => r.key)), least = Math.max(1, m.minScore), keys = new Set(items.filter(x => score(x, m).score >= least).map(x => keyOf(x.url)));
  return { keys, results: merged(items, m, again(results, m)).map(r => (had.has(r.key) ? r : { ...r, fresh: false, deep: true })) };
}
/** passes: [{ name, keys }] in their order, with found and fresh added: how many pages each one had, and how many none before it had. */
export function counted(passes) { const all = new Set(); return passes.map(p => { let fresh = 0; for (const k of p.keys) if (!all.has(k)) { all.add(k); fresh++; } return { ...p, found: p.keys.size, fresh }; }); }

// ---------- other names ----------
const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, ''), plain = s => fold(s).replace(/[^\p{L}\p{N}+#]+/gu, ' ').trim().split(' ').map(w => (w.length > 3 ? w.replace(/ies$/, 'y').replace(/([^s])s$/, '$1') : w)).join(' ');
/** Letters that have to change to turn one word into the other, or 3 when it is more than two. */
function apart(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3; let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; } return Math.min(3, row[b.length]);
}
const SHORT = /^[\p{Lu}\p{N}][\p{Lu}\p{N}.-]{1,4}s?$/u;
/**
 * Names that bring something the phrases do not: [{ name, n, short }], the ones that the article itself uses most first.
 * Other spellings of a phrase, longer names that contain it, and titles with an explanation in brackets are left out. A short one in capitals can mean many things.
 */
export function others(phrases, titles, article = '', most = 8) {
  const have = phrases.map(plain), out = [], T = fold(article).replace(/[^\p{L}\p{N}+#]+/gu, ' ');
  for (const t of titles) {
    const name = String(t).replace(/_/g, ' ').trim(), k = plain(name); if (/[(),:;"“”]/.test(name) || k.length < 2 || !/\p{L}/u.test(k) || k.split(' ').length > 5) continue; if (have.some(p => ` ${k} `.includes(` ${p} `) || (k.length > 7 && apart(k, p) <= 2))) continue; have.push(k);
    const n = ` ${T} `.split(new RegExp(` ${fold(name).replace(/[^\p{L}\p{N}+#]+/gu, ' ').trim().replace(/[+]/g, '\\+')}s?(?= )`, 'u')).length - 1, small = name[0].toLowerCase() + name.slice(1), short = SHORT.test(name); out.push({ name: !short && article.includes(small) ? small : name, n, short });
  }
  return out.sort((a, b) => b.n - a.n || a.name.length - b.name.length || (a.name < b.name ? -1 : 1)).slice(0, most);
}
const SAID = /\b(?:also|sometimes|otherwise|variously|alternatively|more commonly|formerly)\s+(?:known as|called|termed|named|referred to as)\s+(?:an?\s+|the\s+)?["“'‘]?([\p{L}\p{N}][\p{L}\p{N} +#-]{2,40}?)["”'’]?(?=\s*[,.;()]|\s+(?:or|and|is|are|was)\b)(?:,?\s+or\s+(?:an?\s+|the\s+)?["“'‘]?([\p{L}\p{N}][\p{L}\p{N} +#-]{2,40}?)["”'’]?(?=\s*[,.;()]|\s+(?:is|are|was)\b))?/giu;
/** The names that the first lines of an article give its subject: short ones in brackets after the title, and what it is "also known as". */
export function called(title, text) {
  const top = text.slice(0, 700), own = new RegExp(`${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?["”]?\\s*\\(([\\p{Lu}][\\p{Lu}\\p{N}-]{1,6})s?\\b`, 'iu').exec(top)?.[1]; return [...new Set([own && own === own.toUpperCase() ? own : '', ...[...top.matchAll(SAID)].flatMap(m => [m[1], m[2]])].filter(Boolean).map(x => x.trim()))];
}
/** What Wikipedia calls the subject: the titles that lead to the same article. Returns { title, titles, article } or { error }, with title null when it has no article of its own. */
export async function article(phrase, lang = 'en', { fetcher } = {}) {
  const r = await get(`https://${lang}.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(phrase)}&redirects=1&prop=redirects%7Cextracts%7Cpageprops&ppprop=disambiguation&rdprop=title%7Cfragment&rdlimit=500&rdnamespace=0&explaintext=1&exlimit=1&format=json&formatversion=2&origin=*`, { ...(fetcher && { fetcher }) }); if (!r.ok) return { error: r.error };
  const q = r.data?.query, p = q?.pages?.[0]; if (!p || p.missing || p.invalid || p.pageprops?.disambiguation !== undefined) return { title: null, titles: [], article: '' };
  // The phrase can lead to one part of a longer article. Then only the names that lead to the same part mean the same.
  const part = q.redirects?.at(-1)?.tofragment || null, same = (p.redirects || []).filter(x => (x.fragment || null) === part).map(x => x.title); const text = p.extract || '', itself = !part && plain(p.title) === plain(phrase), say = itself ? called(p.title, text) : [];
  // Only when the article is about the phrase itself does a name in its first lines mean the same. "Covered call" leads to an article about covered calls and covered puts.
  return { title: p.title, part, titles: part ? same : [p.title, ...say, ...same], article: text, sure: itself ? [...say, ...same.filter(t => ` ${plain(text.slice(0, 400))} `.includes(` ${plain(t)} `))] : [] };
}
/** The other names of all phrases of a subject: { names, from: [titles of articles], error }. */
export async function namesOf(m, o = {}) {
  const l = await Promise.all(m.phrases.slice(0, 4).map(p => article(p, m.language, o))), good = l.filter(x => x.title), sure = new Set(good.flatMap(x => x.sure).map(plain)); return { names: others(m.phrases, good.flatMap(x => x.titles), good.map(x => x.article).join(' ')).map(x => ({ ...x, sure: sure.has(plain(x.name)) })), from: [...new Set(good.map(x => x.title))], error: good.length ? null : l.find(x => x.error)?.error || null };
}
/** The ones to look under without being asked: up to three that the first lines of the article give, and no short ones. */
export const first = names => names.filter(x => x.sure && !x.short).slice(0, 3).map(x => x.name);

// ---------- what it means ----------
/** One line for each source over all passes: { id, of, read, end, error }. of is null when a source does not say how many it has. */
export function bySource(rows, ids) {
  return ids.map(id => { const l = rows.filter(r => r.id === id), said = l.filter(r => r.of != null); return { id, of: said.length && said.length === l.filter(r => r.end !== 'error').length ? said.reduce((s, r) => s + Math.max(r.of, r.read), 0) : null, read: l.reduce((s, r) => s + r.read, 0), end: ['error', 'limit', 'loose', 'all'].find(e => l.some(r => r.end === e)) || 'all', error: l.find(r => r.error)?.error || null }; });
}
/** passes from counted(), with a name when they looked under another one. Returns 'none' without another name, 'little' when the last name brought next to nothing, 'more' when it brought a lot, else 'some'. */
export function saturation(passes) { const l = passes.filter(p => p.name && p.found > 0), x = l.at(-1); if (!x) return 'none'; const part = x.fresh / x.found; return part <= 0.05 || x.fresh <= 2 ? 'little' : part >= 0.3 ? 'more' : 'some'; }
