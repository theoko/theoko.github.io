// The sites that somebody keeps at the top of the page. They stay in this browser and are sent nowhere.
const KEY = 'greece-news-sites:mine', MOST = 40;
/** The addresses that were kept, in the order they were kept in. An old or a broken note gives none. */
export function kept(store) { try { const l = JSON.parse((store || localStorage).getItem(KEY)); return Array.isArray(l) ? [...new Set(l.filter(d => typeof d === 'string' && d.length < 80))].slice(0, MOST) : []; } catch { return []; } }
/** Keeps a site, or lets it go when it was kept. Returns the new list, or null when the browser does not save it. */
export function toggle(domain, store) { const was = kept(store), now = was.includes(domain) ? was.filter(d => d !== domain) : [...was, domain].slice(-MOST); try { const at = store || localStorage; if (now.length) at.setItem(KEY, JSON.stringify(now)); else at.removeItem(KEY); return now; } catch { return null; } }
/** The rows of the kept sites. One that has left the list is passed over. */
export const mine = (rows, store) => kept(store).map(d => rows.find(r => r.domain === d)).filter(Boolean);
