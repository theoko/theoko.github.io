// Lobbying reports as they stand today. A filer who made a mistake files the whole report for the quarter again as an amendment, and the first one stays in the register. No DOM.
const plain = s => String(s || '').toUpperCase().replace(/&AMP;/g, '&').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/^THE /, '');
/** Whether a client reports its own lobbying: "The Sample Council" and "SAMPLE COUNCIL" are one filer. */
export const inHouse = f => plain(f.client) !== '' && plain(f.client) === plain(f.firm);
const isReport = f => /quarter|year/i.test(f.type || '') && !/registration/i.test(f.type), amends = f => /amendment/i.test(f.type || '');
/**
 * The filings without the reports that the same filer amended later for the same client and quarter: { list, replaced }.
 * An amendment whose amount differs from the first report of this list gets `was`, that first amount. Registrations stay as they are.
 */
export function current(filings) {
  const by = new Map(), gone = new Set(), was = new Map();
  filings.forEach((f, i) => { if (!isReport(f)) return; const k = [plain(f.client), plain(f.firm), f.year, f.period].join('|'); by.set(k, [...(by.get(k) || []), { f, i }]); });
  for (const g of by.values()) {
    // Newest first. On one day the list keeps the order of the register, and an amendment comes after what it amends.
    g.sort((a, b) => (a.f.posted < b.f.posted ? 1 : a.f.posted > b.f.posted ? -1 : amends(b.f) - amends(a.f) || a.i - b.i));
    const n = g.findIndex(x => amends(x.f)); if (n < 0) continue;
    for (const x of g.slice(n + 1)) gone.add(x.f); const first = g.slice(n + 1).map(x => x.f.amount).filter(v => v != null).at(-1);
    if (first != null && g[n].f.amount != null && first !== g[n].f.amount) was.set(g[n].f, first);
  }
  return { list: filings.filter(f => !gone.has(f)).map(f => (was.has(f) ? { ...f, was: was.get(f) } : f)), replaced: filings.filter(f => gone.has(f)) };
}
/** "1st Quarter - Report" with its year: in January most reports are about the year before. */
export const filingName = f => (f.type || 'Open').replace(/^(\w+ Quarter)\b/, f.year ? `$1 ${f.year}` : '$1');
/** The start of a long text up to a whole word. */
export const short = (s, n = 150) => (s.length <= n ? s : s.slice(0, n + 1).replace(/\s+\S*$/, '').replace(/[\s,;:·-]+$/, '') + '…');
