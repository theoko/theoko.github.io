// Videos that anyone may watch: Wikimedia Commons, the PeerTube sites and old films of the Internet Archive. No DOM, so the tests can read it.
import { fold, words, stem } from './text.js';

const CODES = { amp: '&', quot: '"', '#39': "'", '#039': "'", lt: '<', gt: '>', nbsp: ' ' };
/** Sources write their descriptions in HTML. The page shows text only. */
export const plainText = s => String(Array.isArray(s) ? s.join(' ') : s ?? '').replace(/<[^>]*>/g, ' ').replace(/&(#?\w+);/g, (m, c) => CODES[c] ?? m).replace(/\s+/g, ' ').trim();
/** "14:51", "1:02:03" or a number of seconds. Null when the source does not say. */
export function seconds(t) { if (typeof t === 'number') return t > 0 ? Math.round(t) : null; const m = /^(?:(\d+):)?(\d{1,3}):(\d\d)(?:\.\d+)?$/.exec(String(t ?? '').trim()); return m ? (+m[1] || 0) * 3600 + +m[2] * 60 + +m[3] || null : null; }
export const clock = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
const https = u => (/^https:\/\//.test(u || '') ? u : ''), year = s => /\b(1[89]\d\d|20\d\d)\b/.exec(String(s ?? ''))?.[0] || '';

/** The Archive takes films from anyone, so only collections that a library or an agency keeps are searched. */
const KEPT = ['prelinger', 'FedFlix', 'nasa', 'computerchronicles', 'academic_films', 'usnationalarchives'];
/** Each source: a name, the address that answers a search, and how to read the answer. */
export const SOURCES = {
  commons: {
    name: 'Wikimedia Commons',
    url: q => 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', generator: 'search', gsrsearch: `${q} filetype:video`, gsrnamespace: '6', gsrlimit: '24', prop: 'videoinfo', viprop: 'url|size|mime|derivatives|extmetadata', viurlwidth: '400', viextmetadatafilter: 'Artist|LicenseShortName|ImageDescription|DateTimeOriginal' }),
    read: j => (j.query?.pages || []).sort((a, b) => a.index - b.index).flatMap(p => {
      const v = p.videoinfo?.[0]; if (!v?.duration) return []; const m = k => plainText(v.extmetadata?.[k]?.value), files = (v.derivatives || []).filter(d => https(d.src) && /webm|mp4/.test(d.type)).sort((a, b) => Math.abs(a.height - 480) - Math.abs(b.height - 480)).map(d => ({ src: d.src, type: d.type }));
      if (!files.length && !/webm|mp4/.test(v.mime)) return []; return [{ title: p.title.replace(/^File:/, '').replace(/\.\w{3,4}$/, '').replace(/_/g, ' '), url: v.descriptionurl, about: m('ImageDescription'), by: m('Artist'), length: seconds(v.duration), thumb: https(v.thumburl), year: year(m('DateTimeOriginal')), licence: m('LicenseShortName'), play: { files: files.length ? files : [{ src: v.url, type: v.mime }] } }];
    }),
  },
  // PeerTube viewers can pass the video on to each other, which shows them your address. p2p=0 turns that off.
  peertube: {
    name: 'PeerTube',
    url: q => 'https://sepiasearch.org/api/v1/search/videos?' + new URLSearchParams({ search: q, count: '24', nsfw: 'false' }),
    read: j => (j.data || []).filter(v => !v.nsfw && !v.isLive && v.duration).map(v => ({ title: plainText(v.name), url: v.url, about: [plainText(v.description), ...(v.tags || [])].join(' '), by: plainText(v.channel?.displayName || v.account?.displayName), site: v.channel?.host || '', length: seconds(v.duration), thumb: https(v.thumbnailUrl), year: year(v.originallyPublishedAt || v.publishedAt), licence: v.licence?.id ? plainText(v.licence.label) : '', play: https(v.embedUrl) ? { frame: v.embedUrl + '?autoplay=1&p2p=0' } : null })),
  },
  archive: {
    name: 'Internet Archive',
    url: q => 'https://archive.org/advancedsearch.php?' + new URLSearchParams([['q', `(${words(q).join(' AND ') || '""'}) AND mediatype:movies AND collection:(${KEPT.join(' OR ')})`], ['rows', '24'], ['output', 'json'], ...['identifier', 'title', 'year', 'runtime', 'description', 'creator'].map(f => ['fl[]', f])]),
    read: j => (j.response?.docs || []).filter(d => /^[\w.-]+$/.test(d.identifier || '')).map(d => ({ title: plainText(d.title), url: 'https://archive.org/details/' + d.identifier, about: plainText(d.description), by: plainText(d.creator), length: seconds(d.runtime), thumb: 'https://archive.org/services/img/' + d.identifier, year: year(d.year), licence: '', play: { frame: 'https://archive.org/embed/' + d.identifier + '?autoplay=1' } })),
  },
};

const stems = s => new Set(words(s).map(stem));
/** One list from all sources. A video has to share a word with the search. Those with every word in the title come first, and the order of each source breaks ties. */
export function rank(lists, q) {
  const want = [...stems(q)].filter(w => w.length > 1), part = s => { const have = stems(s); return want.length ? want.filter(w => have.has(w)).length / want.length : 0; }, seen = new Set(), out = [];
  for (const { id, list } of lists) list.forEach((v, i) => { const title = part(v.title), about = part(`${v.title} ${String(v.about).slice(0, 1500)}`), key = fold(v.title).replace(/[^\p{L}\p{N}]+/gu, ' ') + '|' + (v.length || ''); if (!v.play || !about || seen.has(key)) return; seen.add(key); out.push({ ...v, id, score: 2 * title + about - i * 0.02 }); });
  return out.sort((a, b) => b.score - a.score);
}
