// "what happened today", "news about coffee", "ειδήσεις για την Apple": what is in the news. The day comes from the list of current events that Wikipedia keeps, a subject from the headlines that the GDELT Project collects. Reads the search and the answers. No DOM and no network here.
import { fold } from './figures.js';
import { codeOf, nameOf } from './clubs.js';

const NOW = '(?: (?:today|now|right now|tonight|this (?:morning|week|month)|yesterday|in the last (?:day|week|month)))?', DAY = '(?:(?:big|main|latest|top|breaking|current|international|global|world) )*';
/** Questions about the day itself. */
const WORLD = [`(?:what(?:s| is| are|s been| has been)? )(?:in |on )?(?:the )?${DAY}(?:news|headlines)(?: in the world| around the world| of the day)?${NOW}`, `(?:the |todays |show me (?:the )?|read (?:me )?(?:the )?)?${DAY}(?:news|headlines)(?: of the day| from around the world| around the world)?${NOW}`, `(?:yesterdays|todays) ${DAY}(?:news|headlines)`, `(?:the )?current (?:events|affairs)${NOW}`, `what(?:s| is| has)? ?(?:been )?(?:happened|happening|going on|new)(?: in the world| around the world| in the news)${NOW}`, 'what(?: has)? happened (?:today|yesterday|this morning)(?: in the (?:world|news))?'].map(s => new RegExp(`^${s}$`));
const NEWS = '(?:news(?: (?:articles?|stories|headlines?))?|headlines?|(?:news|press|media) (?:coverage|reports?))', ABOUT = '(?:about|on|regarding|concerning|of)', FRESH = '(?:latest|breaking|recent|todays|newest|new)';
/** Questions about a subject, which stands at the end or before the word "news". */
const TOPIC = [`(?:(?:what(?:s| is| are) |show me |give me |find |any |the |todays )*(?:${FRESH} )?)${NEWS} (?:about|on|regarding|concerning) (?<x>.+)`, `(?:news|press|media) coverage of (?<x>.+)`, `(?:the )?${FRESH} articles (?:about|on) (?<x>.+)`, `(?:what(?:s| is) )?(?:the )?latest (?:about|on|with) (?<x>.+)`, `(?:the )?(?:latest|breaking|recent|todays) (?<x>.+?) (?:news|headlines)`, `(?<x>.+?) (?:news|headlines) (?=today$|now$|this (?:week|month)$|yesterday$)`,
  '(?:(?:δειξε μου|πεσ μου|βρεσ μου|θελω|ποια ειναι|τι|εχουμε|υπαρχουν) )*(?:(?:τα|οι|τισ|καποια) )?(?:(?:τελευταια|τελευταιεσ|νεοτερα|προσφατα|προσφατεσ|σημερινα|σημερινεσ) )?(?:νεα|ειδησεισ|νεοτερα|αρθρα|πρωτοσελιδα) (?:για|σχετικα με|γυρω απο) (?<x>.+)'].map(s => new RegExp(`^${s}`));
const SPAN = [[/ (?:today|now|right now|tonight|this morning|yesterday|in the last day|σημερα|τωρα|χθεσ)$/, 2], [/ (?:this week|in the last week|(?:αυτη )?(?:την|τη) (?:εβδομαδα|βδομαδα))$/, 7], [/ (?:this month|in the last month|(?:αυτον )?(?:τον|το) μηνα)$/, 30]], USUAL = 14;
/** Papers, stations and pages with "news" in their name. "Latest BBC news" asks for that page and not for headlines that say BBC. */
const PAPERS = new RegExp('^(?:the )?(?:bbc|cnn|fox|abc|nbc|cbs|msnbc|sky|google|yahoo|hacker|msn|bing|reuters|ap|al jazeera|euronews|daily|evening|sunday|good|bad|fake|local|school|greek|greece|ert|skai|sports?|weather|stock(?: market)?|market|tech(?:nology)?|business|finance|celebrity|music|movie|gaming|job)$'), LEAVE = /^(?:me|you|us|him|her|them|it|this|that|these|those|earlier|εμενα|μενα|αυτο|εσενα)$/;
/** The words of the search that stand behind the folded ones, in their own letters. */
const own = (text, x) => { const all = text.trim().split(/\s+/), l = x.split(' '); for (let i = 0; i + l.length <= all.length; i++) if (l.every((w, j) => bare(all[i + j]) === w)) return all.slice(i, i + l.length).join(' ').replace(/^[«"“'(]+|[»"”'),.;?!]+$/g, ''); return x; };
const bare = s => fold(String(s)).replace(/['’`´]/g, '').replace(/[?!;,«»"“”()\u037e]+|\.$/g, '').trim();
const TRY = s => s.replace(/^(?:the|a|an|τον|την|τη|το|τα|τουσ|τισ|η|ο|οι) /, '');

/** { ask: 'day', back } for the news of the day, { ask: 'topic', topic, find, lang, days } for a subject, each with el, or null. `find` are the English words to look for, `stem` the start of a country's Greek name, which the headline may bend. */
export function news(text) {
  const raw = String(text || '').replace(/\s+/g, ' ').trim(); if (raw.length < 4 || raw.length > 110) return null; let s = raw.split(' ').map(bare).filter(Boolean).join(' '); const el = /[α-ω]/.test(s);
  if (WORLD.some(re => re.test(s))) return { ask: 'day', back: /yesterday/.test(s) ? 1 : 0, el: false };
  let m = null; for (const re of TOPIC) if ((m = re.exec(s))) break; if (!m) return null; let x = m.groups.x.trim(), days = USUAL; const end = SPAN.find(([re]) => re.test(` ${s}`)); if (end) { days = end[1]; x = ` ${x}`.replace(end[0], '').trim(); }
  x = TRY(x); if (!x || x.length > 60 || x.split(' ').length > 6 || LEAVE.test(x) || PAPERS.test(x)) return null; const topic = own(raw, x), greek = /[α-ω]/.test(x), code = greek ? codeOf(x) : ''; if (greek && (!code || code === 'GR')) return null;
  const name = code ? nameOf(code, false) : topic, find = name.split(/\s+(?:in|on|of|at|for|to|with|from|and|between|the|a|an|και|στην|στη|στο)(?:\s+the)?\s+/i).filter(Boolean);
  return { ask: 'topic', topic, find, stem: code ? fold(nameOf(code, true)).slice(0, -2) : '', lang: el ? 'greek' : 'english', days, el };
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** The pages of Wikipedia for three days in a row, the last one first. `today` is "2026-12-26". */
export const pages = (today, back = 0) => [0, 1, 2].map(i => { const d = new Date(Date.parse(today) - (i + back) * 864e5); return `Portal:Current events/${d.getUTCFullYear()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`; });
export const eventsUrl = l => `https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvslots=main&rvprop=content&titles=${encodeURIComponent(l.join('|'))}&format=json&formatversion=2&origin=*`;
const SIGNS = { amp: '&', nbsp: ' ', quot: '"', ndash: '–', mdash: '—', lt: '<', gt: '>', thinsp: ' ' };
/** The source text of one such page as [{ group, items: [{ text, name, url }] }]. Only sentences that name their source are taken. */
export function events(source) {
  const out = []; let group = '';
  for (const raw of String(source || '').replace(/<!--[\s\S]*?-->/g, '').replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g, '').split('\n')) {
    const line = raw.trim(), head = /^'''\s*(.+?)\s*'''\s*:?$/.exec(line) || /^;\s*(.+?)\s*:?$/.exec(line); if (head) { group = head[1].replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1'); continue; }
    const item = /^\*+\s*(.+)$/.exec(line); if (!item) continue; const from = /\[(https?:\/\/[^\s\]]+)\s+\(?(?:''|\()*([^\])]*?)(?:''|\))*\]/.exec(item[1]); if (!from) continue;
    let t = item[1].replace(/\[https?:\/\/[^\]]*\]/g, ''); for (let was = ''; was !== t;) { was = t; t = t.replace(/\{\{[^{}]*\}\}/g, ''); } t = t.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/'{2,}/g, '').replace(/<[^>]*>/g, '').replace(/&([a-z]+);/g, (a, n) => SIGNS[n] ?? a).replace(/\s+/g, ' ').replace(/\s+([.,;:])/g, '$1').trim(); if (t.length < 25) continue;
    let g = out.find(x => x.group === group); if (!g) out.push((g = { group, items: [] })); g.items.push({ text: t, name: from[2].replace(/''/g, '').trim() || new URL(from[1]).hostname.replace(/^www\./, ''), url: from[1] });
  }
  return out;
}
/** The newest day with at least `least` events, or the one that has most: { page, day, groups, n }. json is the answer to eventsUrl, l the pages that were asked for. */
export function newestDay(json, l, least = 4) {
  const all = l.map(page => { const p = (json?.query?.pages || []).find(x => x.title === page), groups = events(p?.revisions?.[0]?.slots?.main?.content), n = groups.reduce((s, g) => s + g.items.length, 0); return { page, day: page.replace(/^.*\/(\d+) (\w+) (\d+)$/, (_, y, m, d) => `${y}-${String(MONTHS.indexOf(m) + 1).padStart(2, '0')}-${d.padStart(2, '0')}`), groups, n }; });
  return all.find(d => d.n >= least) || all.reduce((a, b) => (b.n > a.n ? b : a), all[0]);
}
/** A few of each group, one after the other, up to `most` in all. */
export function some(groups, most = 8) { const took = groups.map(() => 0); for (let n = 0, more = true; n < most && more;) { more = false; groups.forEach((g, i) => { if (n < most && took[i] < g.items.length) { took[i]++; n++; more = true; } }); } return groups.map((g, i) => ({ ...g, items: g.items.slice(0, took[i]) })).filter(g => g.items.length); }
/** Up to `most` characters, ending with a sentence or a word. */
export const short = (s, most = 260) => { if (s.length <= most) return s; const t = s.slice(0, most), dot = t.lastIndexOf('. '); return dot > most * 0.5 ? t.slice(0, dot + 1) : t.replace(/[\s,;:]+\S*$/, '') + '…'; };

/** The headlines to show, the newest first: only those that say the words, each once and at most two of one site. In Greek a word can be bent or written in other letters, so there some follow that have it only in their text, when fewer than three say it. */
export function chosen(list, q, most = 8) {
  const f = s => fold(String(s)).replace(/['’`´]/g, ''), words = q.find.flatMap(x => f(x).split(/[^\p{L}\p{N}]+/u)).filter(Boolean), says = t => { if (q.stem && f(t).includes(q.stem)) return true; const l = new Set(f(t).split(/[^\p{L}\p{N}]+/u)); return words.every(w => l.has(w) || l.has(w + 's') || (/..s$/.test(w) && l.has(w.slice(0, -1)))); }, seen = new Set(), sites = new Map(), out = [], rest = [];
  for (const x of list) { if (!x.title || !/^https?:/.test(x.url) ) continue; const k = f(x.title).replace(/[^\p{L}\p{N}]+/gu, ' ').split(' ').slice(0, 8).join(' '); if (seen.has(k) || (sites.get(x.domain) || 0) > 1) continue; seen.add(k); const yes = says(x.title); if (!yes && q.lang === 'english') continue; sites.set(x.domain, (sites.get(x.domain) || 0) + 1); (yes ? out : rest).push(x); }
  return [...out, ...(out.length < 3 ? rest : [])].slice(0, most).sort((a, b) => b.at - a.at);
}
