// What to know about a result before it is opened: a paper that was retracted, one that nobody has reviewed yet, one that can be read for free, a project that its owners gave up. Read from fields the sources send. No DOM.
import { marketDay } from '../assets/lib/day.js';
import { checkUrl } from './guard.js';
const free = u => (u && checkUrl(u).ok ? [{ k: 'free', text: 'Free to read', url: u }] : []), when = (yes, k, text) => (yes ? [{ k, text }] : []), num = n => Number(n || 0).toLocaleString('en-US'), short = s => { const t = String(s || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(); return t.length > 70 ? t.slice(0, 68).replace(/\s+\S*$/, '') + '…' : t; };
const RETRACTED = 'Retracted', PREPRINT = 'Preprint, not reviewed yet';
/** From one record of a source to notes: { k, text, url? }. */
export const NOTES = {
  openalex: w => [...when(w.is_retracted, 'retracted', RETRACTED), ...when(w.type === 'preprint' && !w.is_retracted, 'preprint', PREPRINT), ...when(w.type !== 'preprint' && w.primary_location?.source?.display_name, 'in', short(w.primary_location?.source?.display_name)), ...free(w.open_access?.oa_url)],
  crossref: w => [...when(/^\s*\[?retracted( article)?\]?\s*:/i.test(w.title?.[0] || ''), 'retracted', RETRACTED), ...when(/^\s*(retraction (notice|note)|retraction:|notice of retraction)/i.test(w.title?.[0] || ''), 'notice', 'Notice of a retraction'), ...when(w.type === 'posted-content', 'preprint', PREPRINT), ...when(w['container-title']?.[0], 'in', short(w['container-title']?.[0]))],
  github: r => [...when(r.archived, 'archived', 'Archived, no longer worked on'), ...(r.license ? when(r.license.spdx_id && r.license.spdx_id !== 'NOASSERTION', 'licence', `${short(r.license.spdx_id)} licence`) : when('license' in r, 'nolicence', 'No licence, so ask before you use the code'))],
  stackoverflow: x => when(x.is_answered === false, 'open', 'No accepted answer yet'),
  hackernews: h => (h.url && h.num_comments > 0 ? [{ k: 'talk', text: `Discussion, ${num(h.num_comments)} ${h.num_comments === 1 ? 'comment' : 'comments'}`, url: `https://news.ycombinator.com/item?id=${encodeURIComponent(h.objectID)}` }] : []),
  federalregister: r => [...when(r.type, 'in', short([r.type, r.agency_names?.[0]].filter(Boolean).join(', '))), ...when(/^\d{4}-\d\d-\d\d$/.test(r.comments_close_on || '') && r.comments_close_on >= marketDay(), 'comments', `Open for comments until ${new Date(`${r.comments_close_on}T12:00:00Z`).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}`)],
};
/** Notes for one record. A field that is missing or odd gives no note, never an error. */
export function notesOf(source, record) { try { return NOTES[source]?.(record) || []; } catch { return []; } }
/** The notes of one page that two sources found: the first of each kind. */
export const merge = (a = [], b = []) => [...a, ...b.filter(n => !a.some(x => x.k === n.k))];
export const TONE = { retracted: 'bad', preprint: 'warn', notice: 'warn', archived: 'warn', nolicence: 'warn', open: 'warn', free: 'good' };
export const taken = r => (r.notes || []).some(n => n.k === 'retracted');
/** Above the list: only what could mislead. */
export function warning(results) {
  const l = results.filter(taken).length, p = results.filter(r => (r.notes || []).some(n => n.k === 'preprint')).length;
  return [l > 0 && `${l === 1 ? 'One paper here was' : `${l} papers here were`} retracted, so do not rely on ${l === 1 ? 'it' : 'them'}.`, p > 2 && `${p} are preprints that nobody has reviewed yet.`].filter(Boolean).join(' ');
}
