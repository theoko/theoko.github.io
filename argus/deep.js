// "Is this everything?" Reads every source on until it has nothing more, or as far as it lets a visitor read, then again under the other names of the subject, and counts how much was new each time. No DOM.
import { SOURCES, asks, calls, get, itemOf, keyOf, merged, rest, score, straight, tongueFor, ways } from './engine.js';
import { COMMON, again } from './learn.js';

/** For each source: results on a page, pages at most for one phrase, the address of page p, how many it says exist, and how many requests it takes in a minute. */
export const DEPTH = {
  hackernews: { size: 250, pages: 4, at: p => `&page=${p}`, of: j => j.nbHits },
  github: { size: 100, pages: 2, at: p => `&page=${p + 1}`, of: j => j.total_count, minute: 9 },
  openalex: { size: 100, pages: 3, at: p => `&page=${p + 1}`, of: j => j.meta?.count },
  crossref: { size: 100, pages: 3, at: (p, n) => `&offset=${p * n}`, loose: true },
  stackoverflow: { size: 100, pages: 3, at: p => `&page=${p + 1}`, more: j => j.has_more },
  bluesky: { size: 100, pages: 1, at: () => '' },
  wikipedia: { size: 100, pages: 3, at: (p, n) => (p ? `&sroffset=${p * n}&gsroffset=${p * n}` : ''), of: j => j.query?.searchinfo?.totalhits },
  archive: { size: 250, pages: 2, at: p => `&page=${p + 1}`, of: j => j.response?.numFound },
  gdelt: { size: 250, pages: 1, at: () => '' },
  federalregister: { size: 100, pages: 3, at: p => `&page=${p + 1}`, of: j => j.count },
};
/** Waits, and looks twice a second whether someone pressed Stop. */
const sleep = async (ms, stop) => { for (const end = Date.now() + ms; Date.now() < end && !stop();) await new Promise(r => setTimeout(r, Math.min(500, end - Date.now()))); };
/** How long to wait before a host may be asked again. */
export const pause = (times, most, now = Date.now()) => { const l = (times || []).filter(t => now - t < 60e3); return l.length < most ? 0 : l[l.length - most] + 60500 - now; };

/** How long a subject has to wait before GitHub takes all its phrases, when several subjects are searched in a row. Without it GitHub says no, and looks like a source that never answers. */
export const turn = (m, now = Date.now()) => (m.sources.includes('github') ? pause(calls.get('api.github.com'), Math.max(1, DEPTH.github.minute + 1 - m.phrases.length), now) : 0);

/**
 * One source, one phrase, page after page. Returns { id, phrase, of, read, end, error, items }.
 * end: 'all' it has nothing more, 'limit' there is more than is read here, 'loose' the rest no longer fits the subject, 'error' it stopped answering.
 */
export async function readOn(id, phrase, m, o = {}) {
  let all = null; for (const w of ways(id, m)) { const r = await readWay(id, phrase, m, w, o); all = all ? { ...r, of: all.of == null || r.of == null ? null : all.of + r.of, read: all.read + r.read, end: ['error', 'limit', 'loose', 'all'].find(e => e === r.end || e === all.end), items: [...all.items, ...r.items] } : r; if (r.error || (r.read && !w.both)) break; } return all;
}
async function readWay(id, phrase, m, w, { fetcher, wait = sleep, onWait = () => {}, stop = () => false, now = Date.now } = {}) {
  const D = DEPTH[id], out = { id, phrase, of: null, read: 0, end: 'limit', error: null, items: [] };
  for (let p = 0; p < D.pages && !stop(); p++) {
    const url = SOURCES[id].url(phrase, D.size, m.days, tongueFor(phrase, m.language), w) + D.at(p, D.size), ms = D.minute ? pause(calls.get(new URL(url).hostname), D.minute, now()) : rest(id, now()); if (ms > 0) { onWait(id, ms); await wait(ms, stop); if (stop()) return out; }
    const r = await get(url, { timeout: 25000, ...(fetcher && { fetcher }) }); if (!r.ok) return Object.assign(out, { end: 'error', error: r.error });
    let raw; try { raw = SOURCES[id].read(r.data, tongueFor(phrase, m.language), w); } catch { return Object.assign(out, { end: 'error', error: 'bad_response' }); }
    const l = raw.map(x => itemOf(x, id, m)).filter(Boolean), n = D.of?.(r.data); if (Number.isFinite(n)) out.of = n; out.read += raw.length; out.items.push(...l); if (r.data.backoff > 0) await wait(r.data.backoff * 1000, stop);
    if (D.more ? !D.more(r.data) : raw.length < D.size || (out.of != null && out.read >= out.of)) { out.end = 'all'; if (out.of == null && !D.loose) out.of = out.read; return out; }
    if (D.loose && !l.some(x => score(x, m).score >= Math.max(1, m.minScore))) { out.end = 'loose'; return out; }
  }
  return out;
}
/** Reads some phrases in every source of the subject. Returns { rows, items }; rows are what readOn says, without the items. */
export async function pass(m, phrases, { onRow = () => {}, ...o } = {}) {
  const rows = [], items = []; await Promise.all(m.sources.map(async id => { let stop = null; for (const p of phrases.filter(p => asks(id, { ...m, phrases: [p] }).length)) { const r = stop ? { id, phrase: p, of: null, read: 0, end: 'error', error: stop, items: [] } : await readOn(id, p, m, o), { items: l, ...row } = r; if (r.error && !r.read) stop = r.error; rows.push(row); items.push(...l); onRow(row); } })); return { rows, items };
}
/** What a pass adds: { results, keys }. keys are the pages of this pass that fit the subject, whether they were there before or not. */
export function add(results, items, m) {
  const had = new Set(results.map(r => r.key)), least = Math.max(1, m.minScore), keys = new Set(items.filter(x => score(x, m).score >= least).map(x => keyOf(x.url)));
  return { keys, results: merged(items, m, again(results, m)).map(r => (had.has(r.key) ? r : { ...r, fresh: false, deep: true })) };
}
/** passes: [{ name, keys }] in their order, with found and fresh added: how many pages each one had, and how many none before it had. */
export function counted(passes) { const all = new Set(); return passes.map(p => { let fresh = 0; for (const k of p.keys) if (!all.has(k)) { all.add(k); fresh++; } return { ...p, found: p.keys.size, fresh }; }); }

// ---------- the same words, another subject ----------
const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, ''), one = w => (w.length > 4 ? w.replace(/ies$/, 'y').replace(/([^s])s$/, '$1') : w);
/** Words that any subject has: they say nothing about which one it is. */
const ANY = new Set('data model learning based approach system paper study result method using analysis research proposed propose show different provide performance application information work process time high number important framework problem order review star vote answer point comment python typescript javascript java rust http https github wikipedia however existing including various across also used first within several large'.split(' ').map(one)), ENOUGH = 30, SAME = 0.7;
const from = x => x.source || x.sources?.[0] || '';
/** The telling words of a result, each with the form it was written in. */
const terms = (x, not) => new Map([...fold(x.source === 'bluesky' || x.sources?.includes('bluesky') ? x.title : `${x.title} ${x.about}`).matchAll(/[\p{L}][\p{L}\p{N}-]{3,}/gu)].map(m => [one(m[0]), m[0]]).filter(([k, w]) => !COMMON.has(w) && !COMMON.has(k) && !ANY.has(k) && !not.has(k)));
/**
 * Whether what was found under another name speaks of the same subject. "Collaborative learning" is another name for federated learning, and also a way to teach a class.
 * It compares words: which ones do the subject's own results share, and do the new ones have any of them? Returns { same, items, left, words }.
 * same: true when they do about as often, false when they do not, and then only the ones with two such words stay; null with too few results to tell.
 * As often as the subject's own results of the same source do: a headline has fewer words than the summary of a paper. The same title many times (a band that plays every month) counts once.
 */
export function meant(results, items, phrases, name, m) {
  const not = new Set([...phrases, name].flatMap(p => fold(p).match(/[\p{L}\p{N}]+/gu) || []).map(one)), n = new Map(), form = new Map(), own = again(results, { ...m, also: [] }), all = { same: null, items, left: 0, words: [] }; if (own.length < ENOUGH) return all;
  const lists = own.map(r => terms(r, not)), seen = new Set(); for (const [i, l] of lists.entries()) { const t = fold(own[i].title).replace(/[^\p{L}]+/gu, ' '); if (seen.has(t)) continue; seen.add(t); for (const [k, w] of l) { n.set(k, (n.get(k) || 0) + 1); if (!form.has(k)) form.set(k, w); } } const words = [...n].filter(x => x[1] >= Math.max(3, own.length * 0.02)).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).slice(0, 40).map(x => x[0]), W = new Set(words), has = l => [...l.keys()].filter(k => W.has(k)).length, said = words.map(k => form.get(k));
  const fits = new Map(items.filter(x => score(x, m).score >= Math.max(1, m.minScore)).map(x => [keyOf(x.url), { n: has(terms(x, not)), from: from(x) }])); if (fits.size < 5 || words.length < 5) return { ...all, words: said }; const there = new Set(own.map(r => r.key));
  const base = {}; for (const [i, l] of lists.entries()) for (const s of ['', from(own[i])]) { const b = (base[s] ||= { n: 0, of: 0 }); b.of++; if (has(l)) b.n++; }
  const usual = s => { const b = base[s]?.of >= 10 ? base[s] : base['']; return b.n / b.of; }, f = [...fits.values()]; if (f.filter(x => x.n).length >= SAME * f.reduce((a, x) => a + usual(x.from), 0)) return { ...all, same: true, words: said }; const stays = k => there.has(k) || fits.get(k)?.n >= 2; return { same: false, items: items.filter(x => stays(keyOf(x.url))), left: [...fits.keys()].filter(k => !stays(k)).length, words: said };
}

// ---------- other names ----------
const plain = s => fold(s).replace(/[^\p{L}\p{N}+#]+/gu, ' ').trim().split(' ').map(w => (w.length > 3 ? w.replace(/ies$/, 'y').replace(/([^s])s$/, '$1') : w)).join(' ');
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
  return out.sort((a, b) => b.n - a.n || a.name.length - b.name.length || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)).slice(0, most);
}
const SAID = /\b(?:also|sometimes|otherwise|variously|alternatively|more commonly|formerly)\s+(?:known as|called|termed|named|referred to as)\s+(?:an?\s+|the\s+)?["“'‘]?([\p{L}\p{N}][\p{L}\p{N} +#-]{2,40}?)["”'’]?(?=\s*[,.;()]|\s+(?:or|and|is|are|was)\b)(?:,?\s+or\s+(?:an?\s+|the\s+)?["“'‘]?([\p{L}\p{N}][\p{L}\p{N} +#-]{2,40}?)["”'’]?(?=\s*[,.;()]|\s+(?:is|are|was)\b))?/giu;
/** The names that the first lines of an article give its subject: short ones in brackets after the title, and what it is "also known as". */
export function called(title, text) {
  const top = text.slice(0, 700), own = new RegExp(`${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?["”]?\\s*\\(([\\p{Lu}][\\p{Lu}\\p{N}-]{1,6})s?\\b`, 'iu').exec(top)?.[1]; return [...new Set([own && own === own.toUpperCase() ? own : '', ...[...top.matchAll(SAID)].flatMap(m => [m[1], m[2]])].filter(Boolean).map(x => x.trim()))];
}
/** What Wikipedia calls the subject: the titles that lead to the same article. Returns { title, titles, article } or { error }, with title null when it has no article of its own. */
export async function article(phrase, lang = 'en', { fetcher } = {}) {
  const r = await get(`https://${lang}.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(straight(phrase))}&redirects=1&prop=redirects%7Cextracts%7Cpageprops&ppprop=disambiguation&rdprop=title%7Cfragment&rdlimit=500&rdnamespace=0&explaintext=1&exlimit=1&format=json&formatversion=2&origin=*`, { ...(fetcher && { fetcher }) }); if (!r.ok) return { error: r.error };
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
/** The lanes of a search with what was read in each of them since. When a name is taken out again, its count goes with it. */
export const reached = (lanes, rows) => lanes.map(l => { const once = l.once ?? l.found, n = Math.max(once, bySource(rows, [l.id])[0].read); return n === l.found ? l : { ...l, once, found: n }; });
/** passes from counted(), with a name when they looked under another one. Returns 'none' without another name, 'little' when the last name brought next to nothing, 'more' when it brought a lot, else 'some'. */
export function saturation(passes) { const l = passes.filter(p => p.name && p.found > 0), x = l.at(-1); if (!x) return 'none'; const part = x.fresh / x.found; return part <= 0.05 || x.fresh <= 2 ? 'little' : part >= 0.3 ? 'more' : 'some'; }
