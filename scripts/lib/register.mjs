// Reads a register page by page, the newest filings first, down to what is on file. No network.
/**
 * years: read one after the other, two thirds of the pages for the first. seen: the ids on file. was: what the last run left, { [year]: { to, top, page, n } }. `to` is the time of the newest filing when everything
 * behind it was on file. A run that ends before it gets there leaves `top`, the first filings that it read, and `page`, how far it came. The next one reads what is new above them and goes on from that page:
 * new filings only push the older ones to later pages. After `tries` runs a hole stays. ask(year, page): { list: [{ id, at, posted }], more } or { error }. on: false when the time is over.
 */
export async function readDown({ years, seen, was = {}, ask, live = false, oldest = '', most = 30, tries = 40, on = () => true, now = Date.now() }) {
  const state = {}, open = y => Boolean(was[y]?.page && was[y].n < tries), all = years.some(open) ? most * 2 : most; let pages = 0, error = '';
  for (const [i, y] of years.entries()) {
    const w = was[y] || {}, to = Date.parse(w.to), left = open(y), limit = i < years.length - 1 ? all * 2 / 3 : all - pages, known = f => f.posted < oldest || (seen.has(f.id) && (!left || Date.parse(f.at) < to));
    let page = 1, n = 0, last = 0, top = [], newest = NaN, met = false, joined = false, full = false;
    while (!error && n < limit && on()) {
      const r = await ask(y, page); if (r.error) { error = r.error; break; }
      if (!n++) { top = r.list.slice(0, 5).map(f => f.id); newest = Math.max(...r.list.map(f => Date.parse(f.at)).filter(t => t <= now)); } last = page;
      met ||= !r.more || r.list.some(known); full = !r.more || (met && r.list.every(known)); if (!r.more || (live && full)) break;   // Everything behind a page that is on file is on file too.
      if (left && !met && !joined && r.list.some(f => w.top.includes(f.id))) { joined = true; page = Math.max(page + 1, w.page - 1); } else page++;
    }
    pages += n; if (!n) { if (was[y]) state[y] = w; continue; }   // A run in which nobody answers is no try.
    const early = left && !joined && n < limit && last < w.page && !(w.early > 2);   // It broke off above the pages of the last time, so those are still the better place to go on from, three times at most.
    state[y] = full || !seen.size ? { to: Number.isFinite(newest) ? new Date(newest).toISOString() : w.to } : { to: w.to, top: early ? w.top : top, page: early ? w.page : Math.max(last, joined ? w.page : 0), n: (left ? w.n : 0) + 1, ...(early && { early: (w.early || 0) + 1 }) };
  }
  return { state, pages, error, open: years.some(y => state[y]?.page) };
}
