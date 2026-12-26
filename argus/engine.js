// A manifest names the subject; the engine asks every source for it and scores what comes back.
// Contract: a fetch never throws. It returns { ok, items } or { ok: false, error } with error taken from ERRORS and nothing else.
import { checkUrl } from './guard.js'; import { dayOf as theDay } from '../assets/lib/day.js'; import { merge, notesOf, taken } from './notes.js'; import { keyOf } from './address.js'; import { GAP, headlines, newsUrl } from '../assets/lib/gdelt.js'; import { back, dayOf, institution, nameIn, outside } from './bounds.js';
export { keyOf };
export const ERRORS = Object.freeze({ bad_url: 'The address is not valid', bad_scheme: 'Only http and https are allowed', blocked_host: 'The address is not on the public web', timeout: 'No answer in time', rate_limited: 'Too many requests, try later', used_up: 'Today’s free requests are used up, try tomorrow', words: 'It does not take these words, they may be too short or too common', not_found: 'Nothing at that address', refused: 'The source refused the request', server_error: 'The source had a problem', unreachable: 'The browser could not reach it', bad_response: 'The answer could not be read' });
const CODE = s => (s === 404 || s === 410 ? 'not_found' : s === 429 ? 'rate_limited' : s >= 500 ? 'server_error' : 'refused');
/** Why a source said no. GitHub answers 403 and Stack Overflow 400 when there were too many requests, and OpenAlex 429 both for too many a second and for the end of what it gives away in a day. */
async function reason(r, host) {
  if (![400, 402, 403, 429].includes(r.status)) return CODE(r.status); let t = ''; try { t = (await r.text()).slice(0, 2000); } catch { /* the number alone has to do */ }
  const none = r.headers?.get?.('x-ratelimit-remaining') === '0', wait = +(/more requests available in (\d+) seconds/i.exec(t)?.[1] || 0);
  if (/not_enough_credits|daily_budget/i.test(t) || wait > 3600 || (none && host === 'api.openalex.org')) return 'used_up'; return none || wait || /rate limit|throttle|too many requests/i.test(t) ? 'rate_limited' : CODE(r.status);
}

/** When each host was asked lately, for the sources that allow only so many requests a minute. */
export const calls = new Map();
export async function get(url, { timeout = 15000, as = 'json', fetcher = fetch } = {}) {
  const c = checkUrl(url); if (!c.ok) return { ok: false, error: c.error };
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), timeout), host = new URL(c.url).hostname; calls.set(host, [...(calls.get(host) || []).slice(-30), Date.now()]);
  try {
    // no-referrer and no credentials: sources learn the search and nothing about where it came from. Browsers follow redirects themselves, so the final address is checked again.
    const r = await fetcher(c.url, { signal: ctl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (r.url && !checkUrl(r.url).ok) return { ok: false, error: 'blocked_host' }; if (!r.ok) return { ok: false, error: await reason(r, host) };
    // GDELT answers in plain words when it does not like a phrase, and says that all went well.
    if (as === 'json' && /^text\//.test(r.headers?.get?.('content-type') || '')) { const t = await r.text(); try { return { ok: true, data: JSON.parse(t) }; } catch { return { ok: false, error: /too (?:short|long|common)/i.test(t) ? 'words' : 'bad_response' }; } }
    try { return { ok: true, data: as === 'json' ? await r.json() : await r.text() }; } catch (e) { return { ok: false, error: e.name === 'AbortError' ? 'timeout' : 'bad_response' }; }
  } catch (e) { return { ok: false, error: e.name === 'AbortError' ? 'timeout' : 'unreachable' }; } finally { clearTimeout(t); }
}

const NAMED = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' }, sign = n => (n > 31 && n < 0x110000 && (n < 0xd800 || n > 0xdfff) ? String.fromCodePoint(n) : ' ');
/** Plain words from a snippet of HTML. */
const text = s => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/&(?:#x([\da-f]{1,6})|#(\d{1,7})|(amp|quot|apos|lt|gt|nbsp));/gi, (_, x, d, n) => (n ? NAMED[n.toLowerCase()] : sign(x ? parseInt(x, 16) : +d))).replace(/\s+/g, ' ').trim();
/** Without the name of a picture or a paper at its end. "Before baking File:Loaf.jpg" keeps its words, "generation in Canada.svg" is nothing but the rest of a name. */
const noFile = s => (/\.(?:jpe?g|png|svg|gif|webp|tiff?|webm|og[gv]|pdf)\s*$/i.test(s) ? /^(.*\s)?\S+:[^:]*$/.exec(s)?.[1] ?? '' : s);
/** Plain words from a snippet of Wikipedia's source text: "[[Dough|doughs]]" is "doughs". Of a template only the words that were asked for stay, and titles and captions. The snippet can start and end in the middle of anything. */
export function fromWiki(s) {
  const t = text(String(s ?? '').replace(/<span[^>]*searchmatch[^>]*>/g, '\u0001').replace(/<\/?span[^>]*>/g, '')).replace(/<!--.*?(?:-->|$)|^[^<]*?-->/g, ' ').replace(/^\s*(?:(?:short )?description\s*\|[^{}]*|\|[^{}|=\u0001]*)\}\}/i, ' ').replace(/<\/?[a-z][^<>]*(?:>|$)/gi, ' ').replace(/\[?https?:\/\/[^\s|\]}]*/g, ' ')
    .replace(/\[\[(?:(?!\]\]|\[\[|\|)[^\n])*\.(?:jpe?g|png|svg|gif|webp|tiff?|webm|ogv)\s*\|/gi, '|').replace(/\|\s*(?:thumb|right|left|center|frameless|upright(?:=[\d.]+)?|αριστερά|δεξιά|κέντρο|μικρογραφία|(?:\d+x)?\d+(?:px|εσ))\s*(?=\||\]\])/gi, '').replace(/\[\[(?:[^\][|]*\|)?([^\][|]*)\]\]/g, '$1').replace(/\{\{\s*short description\s*\|[^{}]*\}\}/gi, ' ').replace(/\{\{[^|{}]*/g, ' ');
  const key = p => /^\s*[\p{L}\d_ -]{1,30}=(?!=)/u.exec(p); return t.split('|').map((p, i, l) => { const k = l.length > 1 && key(p); if (!k) return i && i === l.length - 1 && key(l[i - 1]) && /^\s*[\p{L}\d_-]+\s*$/u.test(p) ? '' : noFile(p); const [v, ...rest] = p.slice(k[0].length).split('}}'); return `${/title|quote|caption|chapter/i.test(k[0]) || v.includes('\u0001') ? noFile(v) : ''} ${rest.join(' ')}`; }).join(' ')
    .replace(/\u0001/g, '').replace(/'{2,}|={2,}|[{}\][]+/g, ' ').replace(/\s+([,.;:)])/g, '$1').replace(/\s+/g, ' ').trim();
}
/** A day as YYYY-MM-DD. A source that knows only the year or the month gets no day made up for it. */
const day = v => { if (/^\d{4}(?:-\d{2})?$/.test(v) && !Number.isNaN(Date.parse(v))) return v; const d = typeof v === 'number' ? new Date(v * 1000) : new Date(v); return v && !Number.isNaN(+d) ? d.toISOString().slice(0, 10) : null; };
const E = encodeURIComponent, some = (n, w) => `${Number(n || 0).toLocaleString('en-US')} ${w}${n === 1 ? '' : 's'}`, since = d => (d >= 20000 ? '1900-01-01' : new Date(Date.now() - d * 864e5).toISOString().slice(0, 10));
/** The first day to ask for, as text and in seconds, and the second when the last one is over. */
const start = (d, m, born = '') => [m.from || since(d), born].sort().at(-1), from = (d, m) => (m.from || d >= 20000 ? Math.max(0, Date.parse(start(d, m)) / 1000 - 1) : Math.floor(Date.now() / 1000 - d * 86400)), over = m => Date.parse(m.until) / 1000 + 86400, handle = m => (m.by?.[0] === '@' ? m.by.slice(1) : '');
const abstract = inv => { if (!inv) return ''; const w = []; for (const [k, ps] of Object.entries(inv)) for (const p of ps) w[p] = k; return w.join(' '); };
export const shorten = (s, n) => { const t = String(s).replace(/\s+/g, ' ').trim(); return t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, '') + '…'; };
/** One kind of apostrophe. A phone writes ’ by itself, and a source looks for exactly what it gets: Wikipedia finds far fewer pages for “Murphy’s law” than for “Murphy's law”. */
export const straight = s => String(s).replace(/[‘’ʼ′´`]/g, "'");
/**
 * Each source: a name, the address for one phrase, and how to read the answer into { title, url, about, date, weight }.
 * m is the subject: its first and last day, and who has to have written it. What `read` calls `who` are the names that a source gives for one result.
 * once: takes all the phrases of a subject in one request. gap: milliseconds that it wants between two requests. english: knows only English, so it is not asked for words in other letters.
 * by: can look for a person or an institution ('name') or for an account ('account'). undated: its pages have no date. born: the first day that it can have something from. back: how many days it goes back.
 */
export const SOURCES = {
  hackernews: { name: 'Hacker News', by: 'account', born: '2006-10-01', url: (q, n, d, lang, m) => `https://hn.algolia.com/api/v1/search?query=${E(quoted(q))}&tags=story${m.by ? `,author_${E(handle(m))}` : ''}&hitsPerPage=${n}&numericFilters=${E(`created_at_i>${from(d, m)}${m.until ? `,created_at_i<${over(m)}` : ''}`)}`, read: j => j.hits.map(h => ({ raw: h, who: [h.author], title: h.title, url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`, about: h.story_text || `${some(h.points, 'point')}, ${some(h.num_comments, 'comment')}`, date: h.created_at, weight: h.points })) },
  github: { name: 'GitHub', by: 'account', born: '2007-10-01', url: (q, n, d, lang, m) => `https://api.github.com/search/repositories?q=${E(`${parts(q).length > 1 ? parts(q).map(p => (/^[\p{L}\p{N}]+$/u.test(p) ? p : `"${p}"`)).join(' ') : quoted(q)}${m.by ? ` user:${handle(m)}` : ''} ${m.until ? `created:${start(d, m, '2007-10-01')}..${m.until}` : `pushed:>${start(d, m, '2007-10-01')}`}`.trim())}&sort=stars&per_page=${n}`, read: (j, lang, m) => j.items.map(r => ({ raw: r, who: [r.owner?.login ?? String(r.full_name).split('/')[0]], title: r.full_name, url: r.html_url, about: `${r.description || ''} ${some(r.stargazers_count, 'star')}${r.language ? ', ' + r.language : ''}${r.topics?.length ? `. Topics: ${r.topics.map(t => t.replace(/-/g, ' ')).join(', ')}` : ''}`, date: m.until ? r.created_at : r.pushed_at, weight: r.stargazers_count })) },
  openalex: { name: 'OpenAlex papers', by: 'name', url: (q, n, d, lang, m) => `https://api.openalex.org/works?filter=${E([q && `title_and_abstract.search:${quoted(q, ' AND ')}`, m.by && `${m.place ? 'raw_affiliation_strings' : 'raw_author_name'}.search:"${m.by}"`, `from_publication_date:${start(d, m)}`, m.until && `to_publication_date:${m.until}`].filter(Boolean).join(','))}&sort=cited_by_count:desc&per-page=${n}&select=id,doi,title,publication_date,cited_by_count,abstract_inverted_index,type,is_retracted,open_access,primary_location${m.by ? ',authorships' : ''}`, read: j => j.results.map(w => ({ raw: w, ...(w.authorships && { who: w.authorships.flatMap(a => [a.author?.display_name, a.raw_author_name, ...(a.raw_affiliation_strings || []), ...(a.institutions || []).map(i => i.display_name)]).filter(Boolean) }), title: w.title, url: w.doi || w.id, about: abstract(w.abstract_inverted_index), date: w.publication_date, weight: w.cited_by_count })) },
  crossref: { name: 'Crossref', by: 'name', url: (q, n, d, lang, m) => `https://api.crossref.org/works?${[q && `query.bibliographic=${E(parts(q).join(' '))}`, m.by && `query.author=${E(m.by)}`].filter(Boolean).join('&')}&filter=from-pub-date:${start(d, m)}${m.until ? `,until-pub-date:${m.until}` : ''}&rows=${n}&select=title,URL,abstract,issued,is-referenced-by-count,type,container-title${m.by ? ',author' : ''}`, read: j => j.message.items.map(w => ({ raw: w, ...(w.author && { who: w.author.flatMap(a => [a.name || [a.given, a.family].filter(Boolean).join(' '), ...(a.affiliation || []).map(x => x.name)]).filter(Boolean) }), title: w.title?.[0], url: w.URL, about: w.abstract, date: (w.issued?.['date-parts']?.[0] || []).map((x, i) => String(x).padStart(i ? 2 : 4, '0')).join('-'), weight: w['is-referenced-by-count'] })) },
  stackoverflow: { name: 'Stack Overflow', born: '2008-07-01', url: (q, n, d, lang, m) => `https://api.stackexchange.com/2.3/search/advanced?site=stackoverflow&q=${E(quoted(q))}&sort=votes&order=desc&pagesize=${n}&fromdate=${from(d, m)}${m.until ? `&todate=${over(m)}` : ''}`, read: j => j.items.map(x => ({ raw: x, title: x.title, url: x.link, about: `${some(x.score, 'vote')}, ${some(x.answer_count, 'answer')}. ${(x.tags || []).join(', ')}`, date: x.creation_date, weight: x.score })) },
  // Bluesky takes a day only together with a word. Without one it gives the newest posts of an account, or the best liked ones of all years.
  bluesky: { name: 'Bluesky', by: 'account', url: (q, n, d, lang, m) => `https://api.bsky.app/xrpc/app.bsky.feed.searchPosts?q=${E(quoted(q) || '*')}${m.by ? `&author=${E(/\./.test(m.by) ? handle(m) : `${handle(m)}.bsky.social`)}` : ''}&limit=${n}&sort=${q || (d >= 20000 && !m.from) ? 'top' : 'latest'}${q ? `&since=${start(d, m)}${m.until ? `&until=${m.until}T23:59:59Z` : ''}` : ''}`, read: j => j.posts.map(p => ({ who: [p.author.handle], title: shorten(p.record?.text || '', 160), url: `https://bsky.app/profile/${p.author.handle}/post/${p.uri.split('/').pop()}`, about: `@${p.author.handle}`, date: p.record?.createdAt, weight: (p.likeCount || 0) + (p.repostCount || 0) })) },
  // The words must be in the page's own text ("insource"). Without that Wikipedia also finds every page that has them only in a navigation box: 628 for "federated learning", of which 69 have it in their text.
  // The page's own text is searched accent by accent, except in Greek: "computacion cuantica" would find 10 pages of 274. So a phrase without any accent is asked the plain way in the languages that have them.
  wikipedia: { name: 'Wikipedia', undated: true, url: (q, n, d, lang) => { const own = /^(?:en|el)$/.test(lang) || /[^\x00-\x7f]/.test(q), s = E(`${quoted(q)} ${((own && q.match(/[\p{L}\p{N}]+/gu)) || []).slice(0, 6).map(w => 'insource:' + w).join(' ')}`.trim()); return `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${s}&srlimit=${n}&generator=search&gsrsearch=${s}&gsrlimit=${n}&prop=description&format=json&formatversion=2&origin=*`; }, read: (j, lang) => { const said = new Map((j.query.pages || []).map(p => [p.title, p.description])); return j.query.search.map(r => ({ title: r.title, url: `https://${lang}.wikipedia.org/wiki/${E(r.title.replace(/ /g, '_'))}`, about: [said.get(r.title), fromWiki(r.snippet)].filter(Boolean).join('. '), date: null, weight: r.wordcount / 100 })); } },
  archive: { name: 'Internet Archive', by: 'name', url: (q, n, d, lang, m) => `https://archive.org/advancedsearch.php?q=${E([...parts(q).map(p => `(title:"${p}" OR description:"${p}")`), ...(m.by ? [`creator:"${m.by}"`] : []), `publicdate:[${start(d, m)} TO ${m.until || 'null'}]`].join(' AND '))}${m.by ? '&fl[]=creator' : ''}&fl[]=identifier&fl[]=title&fl[]=description&fl[]=publicdate&fl[]=downloads&rows=${n}&output=json`, read: j => j.response.docs.map(r => ({ who: [r.creator].flat().filter(Boolean), title: [r.title].flat()[0], url: 'https://archive.org/details/' + E(r.identifier), about: [r.description].flat()[0], date: r.publicdate, weight: r.downloads })) },
  // GDELT looks in the whole text of an article and answers with its headline alone. So it is asked for more than the others, and the headlines that say the words stay. It goes back three months.
  gdelt: { name: 'News (GDELT)', once: true, gap: GAP, english: true, back: 90, url: (q, n, d) => newsUrl([q].flat().flatMap(parts), { most: n * 5, days: d, all: [q].flat().some(p => parts(p).length > 1) }), read: j => headlines(j).map(a => ({ title: a.title, url: a.url, about: [a.domain, a.country].filter(Boolean).join(', '), date: a.at ? new Date(a.at).toISOString() : null, weight: 0 })) },
  federalregister: { name: 'US Federal Register', english: true, url: (q, n, d, lang, m) => `https://www.federalregister.gov/api/v1/documents.json?conditions[term]=${E(quoted(q))}&conditions[publication_date][gte]=${start(d, m)}${m.until ? `&conditions[publication_date][lte]=${m.until}` : ''}&order=relevance&per_page=${n}${['title', 'html_url', 'abstract', 'excerpts', 'publication_date', 'type', 'agency_names', 'comments_close_on'].map(f => `&fields[]=${f}`).join('')}`, read: j => (j.html_url ? [j] : j.results || []).map(r => ({ raw: r, title: r.title, url: r.html_url, about: [r.abstract, r.excerpts].filter(Boolean).join(' … '), date: r.publication_date, weight: 0 })) },
};
for (const s of Object.values(SOURCES)) { const { url, read } = s; s.url = (q, n, d, lang, m = {}) => url(Array.isArray(q) ? q.map(straight) : straight(q), n, d, lang, m.by ? { ...m, by: straight(m.by) } : m); s.read = (j, lang, m = {}) => read(j, lang, m); }
/** “coffee + cancer” asks for both, wherever they stand. A phrase without a plus is one part. */
export const parts = q => String(q).split(/\s\+\s/).map(x => x.trim()).filter(Boolean);
export const quoted = (q, and = ' ') => parts(q).map(p => `"${p}"`).join(and), both = l => l.map(x => `“${x}”`).join(' and ');
/** Why a source has no answer to a subject, whatever it holds: a word for the page and a sentence for Claude. Nothing when it can be asked. */
export const IDLE = { 'only English': 'it knows only English', 'no authors': 'it cannot look for an author', 'needs @name': 'it knows accounts and no full names', 'no accounts': 'it knows full names and no accounts', 'no dates': 'its pages have no date', 'needs a word': 'it takes a last day only together with a phrase', 'began later': 'it began after that time', 'last 3 months': 'it goes back only three months' };
export function idle(id, m) {
  const s = SOURCES[id]; if (m.by) { const at = m.by[0] === '@'; if (!s.by) return 'no authors'; if (s.by === 'account' && !at) return 'needs @name'; if (s.by === 'name' && at) return 'no accounts'; }
  if (m.until && s.undated) return 'no dates'; if (m.until && s.born > m.until) return 'began later'; if (m.until && id === 'bluesky' && !m.phrases.length) return 'needs a word'; if (m.until && s.back && back(m.until) > s.back) return 'last 3 months'; return m.phrases.length && !spoken(s, m).length ? 'only English' : '';
}
/** The phrases that a source understands. */
const spoken = (s, m) => (s.english ? (m.language === 'en' || m.language === 'el' ? m.phrases.filter(p => !/(?!\p{sc=Latin})\p{L}/u.test(p)) : []) : m.phrases);
/** The ways to ask a source for who wrote it, one after the other until one brings something. A paper names its authors and the places where they work, and “DeepMind” can be either. */
export const ways = (id, m) => { if (id !== 'openalex' || !m.by) return [m]; const place = { ...m, place: true }; return institution(m.by) ? [place] : /\s/.test(m.by) ? [m, place] : [{ ...m, both: true }, place]; };
/** What to ask a source for: the phrases one by one, or all of them at once. Nothing when it knows only English and the words are in other letters. Latin letters in a Greek subject are taken for English. */
export const asks = (id, m) => {
  if (idle(id, m)) return []; const s = SOURCES[id], l = spoken(s, m); if (m.by && !l.length) return ['']; if (!s.once || !l.length) return l;
  // Two things together are a question of their own. A phrase that has them both in it brings nothing more than they do.
  const two = l.filter(p => parts(p).length > 1), one = l.filter(p => parts(p).length < 2 && !two.some(t => parts(t).every(x => says(p, x)))); return [...(one.length ? [one] : []), ...two.map(p => [p])];
};
/** Which Wikipedia to ask for a phrase. The Greek one knows Greek words, so the English words of a Greek subject go to the English one. */
export const tongueFor = (q, lang) => (lang === 'el' && !/\p{sc=Greek}/u.test([q].flat().join(' ')) ? 'en' : lang);
/** Milliseconds until a source that wants a pause between two requests may be asked again. */
export const rest = (id, now = Date.now()) => { const gap = SOURCES[id]?.gap; return gap ? Math.max(0, (calls.get(new URL(SOURCES[id].url('x', 1, 1, 'en')).hostname)?.at(-1) || 0) + gap - now) : 0; };
export const nap = ms => new Promise(r => setTimeout(r, ms));

const arr = v => (Array.isArray(v) ? v : v == null ? [] : [v]);
/** Checks a parsed manifest and fills in defaults. Returns { ok, manifest } or { ok: false, problems }. */
export function readManifest(m) {
  const bad = [], S = m.search || {}, strings = (v, k) => arr(v).filter(x => { if (typeof x === 'string' && x.trim()) return true; bad.push(`${k} takes a list of texts`); return false; }).map(x => x.trim());
  const phrases = strings(S.phrases, 'search.phrases'), src = m.sources === undefined ? Object.keys(SOURCES) : strings(m.sources?.use ?? m.sources, 'sources.use'); const by = String(S.by ?? '').replace(/["“”«»|,;:<>]/g, ' ').replace(/\s+/g, ' ').trim(); if (S.by !== undefined && (typeof S.by !== 'string' || !by || by.length > 80 || (by[0] === '@' && !/^@[\w.-]+$/.test(by)))) bad.push('search.by takes one name, such as "Marie Curie", or an account, such as "@torvalds"'); if (!phrases.length && !by) bad.push('search.phrases needs at least one phrase'); if (phrases.length > 6) bad.push('search.phrases takes up to 6 phrases');
  for (const s of src) if (!SOURCES[s]) bad.push(`“${s}” is not a source. Use ${Object.keys(SOURCES).join(', ')}`);
  const pages = arr(m.page).map(p => (typeof p === 'string' ? { url: p } : p)); for (const p of pages) if (!p.url) bad.push('every [[page]] needs a url');
  const L = m.limits || {}, num = (k, d, lo, hi) => { const v = L[k] ?? d; if (typeof v !== 'number' || v < lo || v > hi) { bad.push(`limits.${k} goes from ${lo} to ${hi}`); return d; } return v; }, lang = m.language || 'en', edge = (k, end) => { if (L[k] === undefined) return ''; const d = dayOf(L[k], end); if (!d) bad.push(`limits.${k} takes a day, such as "2019-01-31", or a year`); return d || ''; }, first = edge('from'), until = edge('until', true); if (first && first > theDay()) bad.push('limits.from lies in the future'); if (first && until && first > until) bad.push('limits.from lies after limits.until'); if (!/^[a-z]{2,3}$/.test(lang)) bad.push('language is a two-letter code, such as "en"');
  const out = { name: String(m.name || 'Untitled'), language: lang, phrases, prefer: strings(S.prefer, 'search.prefer'), require: strings(S.require, 'search.require'), exclude: strings(S.exclude, 'search.exclude'), sources: src, pages, perSource: num('per_source', 20, 1, 50), days: first ? back(first) : num('max_age_days', until ? 20000 : 365, 1, 20000), minScore: num('min_score', 1, 0, 100), from: first, until, by };
  if (!bad.length && by && !pages.length && src.every(s => idle(s, out))) bad.push(unasked(out)); if (!bad.length && until && !first && back(until) > out.days) bad.push('limits.until lies before the days that limits.max_age_days goes back');
  return bad.length ? { ok: false, problems: bad } : { ok: true, manifest: out };
}

/** What to say when none of the chosen sources can look for who wrote it. */
export const unasked = m => `None of the chosen sources can look for ${m.by}. ${m.by[0] === '@' ? 'Accounts are on GitHub, Hacker News and Bluesky.' : 'OpenAlex, Crossref and the Internet Archive know names. For GitHub, Hacker News and Bluesky write an account, such as @torvalds.'}`;

/** Small letters without accents, with one kind of apostrophe and one of hyphen: a phone writes “Alzheimer’s” where a title has “Alzheimer's”. Each sign stays one sign. */
export const fold = s => straight(String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')).replace(/[‐‑‒–]/g, '-');
const rx = new Map();
/** Writing without spaces between words, or with small words that join the next one. There a word has no edge to look for. */
const JOINED = /[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Hangul}\p{sc=Thai}\p{sc=Hebrew}\p{sc=Arabic}]/u;
/** The endings of Greek nouns and adjectives, by the way they decline: a text says “του καφέ” where the search says «καφές». */
const ENDS = ['ος ου ο ε οι ων ους α', 'η ης ες ων εις εων εως', 'α ας ες ων ατος ατα ατων', 'ι ιου ια ιων', 'ες ε εδες εδων', 'ας α αδες αδων'].map(l => l.split(' ').sort((a, b) => b.length - a.length));
const declined = w => { const l = !/^[α-ω]+$/.test(w) ? [] : ENDS.flatMap(ends => { const e = ends.find(x => w.endsWith(x) && w.length - x.length > 2); return e ? ends.map(x => w.slice(0, -e.length) + x) : []; }); return l.length ? `(?:${[...new Set([w, ...l])].join('|')})` : w; };
const re = term => { const t = fold(term), [a, b] = JOINED.test(t) ? ['', ''] : ['(?<![\\p{L}\\p{N}])', 's?(?![\\p{L}\\p{N}])']; if (!rx.has(t)) rx.set(t, new RegExp(a + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[α-ως]+/g, declined).replace(/\s+/g, '\\s+') + b, 'gu')); return rx.get(t); }, count = (hay, term) => (hay.match(re(term)) || []).length;
/** “Migraines” and “migraine” are one thing. */
const single = x => (/[a-z]{3,}s$/i.test(x) && !/(?:[isu]s|news)$/i.test(x) ? x.slice(0, -1) : x);
/** Whether a text says a word or a phrase, whatever the case and the accents. */
export const says = (s, term) => count(fold(s), term) > 0;
/** The part of a long text to show: its start, or from the sentence that says a phrase for the first time when that comes later. */
export function excerpt(full, phrases, n = 400) {
  const s = String(full || '').normalize('NFC'); if (s.length <= n) return s; const f = fold(s), at = Math.min(...phrases.flatMap(parts).map(p => f.search(re(p))).filter(i => i >= 0), Infinity); if (at < 200 || at === Infinity || f.length !== s.length) return s.slice(0, n);
  const near = s.slice(at - 180, at), dot = Math.max(...['. ', '? ', '! '].map(x => near.lastIndexOf(x))), from = dot >= 0 ? at - 180 + dot + 2 : at - 100 + s.slice(at - 100, at).indexOf(' ') + 1; return '… ' + s.slice(from, from + n - 2);
}
/** Title matches count most, then text; a post has no title, so its words count as text; preferred words add, age takes away. Between two days nothing is newer than the rest. An excluded word, or a missing required one, scores zero. A retracted paper keeps two fifths. */
export function score(item, m, now = Date.now()) {
  if (m.by && !nameIn([item.by], m.by)) return { score: 0, why: ['by someone else'] }; if (outside(item.date, m) || (m.until && SOURCES[item.source]?.undated)) return { score: 0, why: ['from another time'] };
  const post = item.source === 'bluesky', T = post ? '' : fold(item.title), said = item.full || item.about, B = fold(post ? `${item.title} ${said}` : said), why = []; if (m.exclude.some(x => count(T + ' ' + B, x))) return { score: 0, why: ['excluded'] }; if (m.require.length && !m.require.every(x => count(T + ' ' + B, x))) return { score: 0, why: ['required word missing'] };
  let s = 0; for (const p of [...m.phrases, ...(m.also || [])]) { const two = parts(p); if (two.length > 1) { const has = (t, x) => count(t, x) || count(t, single(x)); if (two.every(x => has(T, x))) { s += 30; why.push(`${both(two)} in the title`); } else if (two.every(x => has(T + ' ' + B, x))) { s += two.some(x => has(T, x)) ? 20 : 12; why.push(`${both(two)} in the text`); } continue; } const a = count(T, p), b = count(B, p); if (a) { s += 30; why.push(`“${p}” in the title`); } if (b) { s += 10 + Math.min(10, 3 * (b - 1)); why.push(`“${p}” in the text`); } if (!a && !b) { const w = fold(p).split(/\s+/); if (w.length > 1 && w.every(x => count(T + ' ' + B, x))) { s += 8; why.push(`all words of “${p}”`); } } }
  if (m.by && (s || !m.phrases.length)) { s += m.phrases.length ? 8 : 30; why.push(`by ${shorten(item.by, 60)}`); }
  if (!s) return { score: 0, why: [] }; for (const p of m.prefer) if (count(T + ' ' + B, p)) { s += 8; why.push(`“${p}”`); }
  s += Math.min(15, 3 * Math.log10(1 + Math.max(0, item.weight || 0))); if (item.date && !m.until) { const age = (now - Date.parse(item.date)) / 864e5; if (age >= 0) s += 15 * Math.exp(-age / Math.max(30, m.days / 3)); }
  if (taken(item)) { s *= 0.4; why.push('retracted, so it counts less'); }
  return { score: Math.round(Math.min(100, s)), why };
}
function readPage(html, url) { const T = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1], D = (html.match(/<meta[^>]+(?:name|property)=["'](?:og:)?description["'][^>]*content=["']([^"']*)/i) || [])[1]; return [{ title: text(T) || url, url, about: text(D) + ' ' + text(html.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, ' ')).slice(0, 4000), date: null, weight: 0 }]; }
/** One item from the answer of a source, or null when it cannot be shown, or when it is not by the one that the subject `m` asks for. A long text stays in `full`: it is scored whole, and only a part of it is shown. */
export const itemOf = (x, id, m) => { const by = m?.by && nameIn(x?.who, m.by); return x?.title && x.url && checkUrl(x.url).ok && (by || !m?.by) ? { title: text(x.title), url: x.url, ...(t => ({ about: t.slice(0, 400), ...(t.length > 400 && { full: t.slice(0, 6000) }) }))(text(x.about)), date: day(x.date), weight: +x.weight || 0, source: id, notes: notesOf(id, x.raw), ...(id === 'github' && m?.until && { began: true }), ...(by && { by: shorten(text(by), 160) }) } : null; };
/** Where people talk about a page. A source that has the page itself knows its title, its text and its date better: a headline and the day of a discussion say less than the summary of a paper and the day it came out. */
export const talk = id => id === 'hackernews' || id === 'bluesky';
/** Items scored and put together, one result for each page. `into` holds results that are there already. */
export function merged(items, m, into = []) {
  const best = new Map(into.map(r => [r.key, { ...r, sources: [...r.sources] }])); for (const x of items) { const { score: s, why } = score(x, m); if (s < Math.max(1, m.minScore)) continue; const it = x.full ? { ...x, about: excerpt(x.full, [...m.phrases, ...(m.also || [])]) } : x; const k = keyOf(it.url), o = best.get(k); if (!o) best.set(k, { ...it, key: k, score: s, why, sources: [it.source] }); else { o.notes = merge(o.notes, it.notes); if ((it.date || '').length > (o.date || '').length && !(o.date && talk(it.source) && !talk(o.source || o.sources[0]))) o.date = it.date; if (!o.sources.includes(it.source)) { o.sources.push(it.source); if (s > o.score) o.why = why; o.score = Math.min(100, Math.max(o.score, s) + 5); if (talk(o.source || o.sources[0]) && !talk(it.source)) Object.assign(o, { title: it.title, url: it.url, date: it.date || o.date, about: it.about, full: it.full, source: it.source, weight: Math.max(o.weight || 0, it.weight || 0) }); } else if (s > o.score) Object.assign(o, { score: s, why, title: it.title, about: it.about, full: it.full }); } }
  for (const r of best.values()) if (r.sources.length > 1 && taken(r)) { const x = score(r, m); Object.assign(r, { why: x.why, score: Math.min(100, x.score + 5 * (r.sources.length - 1)) }); } // The discussion of a retracted paper does not bring its points back.
  return [...best.values()].sort((a, b) => b.score - a.score || (b.date || '').localeCompare(a.date || ''));
}
/** Runs every source at once, never rejects. onLane reports each lane as it finishes, with a function that gives the run so far. In that one `part` names the sources that have not answered yet. */
export async function run(m, { onLane = () => {}, fetcher, known = new Set(), wait = nap } = {}) {
  const lanes = [...m.sources.map(id => ({ id, name: SOURCES[id].name, idle: idle(id, m), jobs: asks(id, m).map(p => ways(id, m).map(w => ({ both: w.both, url: SOURCES[id].url(p, m.perSource, m.days, tongueFor(p, m.language), w), read: j => SOURCES[id].read(j, tongueFor(p, m.language), w) }))) })), ...(m.pages.length ? [{ id: 'web', name: 'Web pages', as: 'text', jobs: m.pages.map(p => [{ url: p.url, read: t => readPage(t, p.url) }]) }] : [])], all = [], done = new Map();
  const so = () => { const left = lanes.filter(l => !done.has(l.id)); return { name: m.name, at: new Date().toISOString(), lanes: lanes.flatMap(l => done.get(l.id) || []), ...(left.length > 0 && { part: left.map(l => l.name) }), results: merged(all, m).map(r => ({ ...r, fresh: known.size > 0 && !known.has(r.key) })), seen: new Set(all.map(x => keyOf(x.url))).size }; };
  await Promise.all(lanes.map(async l => {
    const t0 = Date.now(), errors = [], items = []; for (const ask of l.jobs) for (const j of ask) { const ms = rest(l.id); if (ms) await wait(ms); const had = items.length, r = await get(j.url, { as: l.as || 'json', ...(fetcher && { fetcher }) }); if (!r.ok) { errors.push(r.error); break; } try { for (const x of j.read(r.data)) { const it = itemOf(x, l.id, m); if (it) items.push(it); } } catch { errors.push('bad_response'); } if (items.length > had && !j.both) break; }
    all.push(...items); done.set(l.id, { id: l.id, name: l.name, found: items.length, errors: [...new Set(errors)], ms: Date.now() - t0, ...(!l.jobs.length && { idle: l.idle || 'only English' }) }); onLane(done.get(l.id), so);
  }));
  return so();
}
