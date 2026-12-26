// What large funds own, from the SEC's quarterly Form 13F data sets. Pure functions: the collector, the page and the tests share them.
import { isoDate } from './backtest.js';

/** Funds that many people follow. The first word group is what the page shows, the pattern finds the filer by its own name. */
export const KNOWN = [
  ['Berkshire Hathaway', /^berkshire hathaway/i], ['Pershing Square', /^pershing square/i], ['Baupost', /^baupost/i], ['Appaloosa', /^appaloosa/i], ['Third Point', /^third point/i], ['Greenlight', /^(greenlight capital|dme capital)/i],
  ['Tiger Global', /^tiger global/i], ['Coatue', /^coatue/i], ['Lone Pine', /^lone pine/i], ['Viking Global', /^viking global/i], ['Duquesne', /^duquesne family/i], ['Soros Fund Management', /^soros fund/i], ['Icahn', /^icahn/i],
  ['ValueAct', /^valueact/i], ['Elliott', /^elliott investment/i], ['Starboard Value', /^starboard value/i], ['Trian', /^trian fund/i], ['TCI Fund', /^tci fund/i], ['Altimeter', /^altimeter/i], ['Dragoneer', /^dragoneer/i], ['D1 Capital', /^d1 capital/i],
  ['Glenview', /^glenview capital/i], ['Akre', /^akre/i], ['Fundsmith', /^fundsmith/i], ['Himalaya Capital', /^himalaya capital/i], ['Dodge & Cox', /^dodge (&|and) cox/i], ['Gates Foundation Trust', /gates foundation trust/i], ['Harris Associates', /^harris associates/i],
  ['ARK', /^ark investment/i], ['Baillie Gifford', /^baillie gifford/i], ['Bridgewater', /^bridgewater/i], ['Renaissance', /^renaissance tech/i], ['Scion', /^scion asset/i], ['Situational Awareness', /^situational awareness/i], ['Sands Capital', /^sands capital/i], ['Abrams Capital', /^abrams capital/i],
];
/** A stock picker holds few shares and enough money for each to matter. An index fund that owns everything says little about any one company. */
export const PICKER = { min: 5, max: 60, value: 1e8 };
const FUND = /\b(ishares|spdr|vanguard|proshares|wisdomtree|direxion|etfs?|fds?|funds?|exch(ange)?[ -]traded|index|qqq|(bitcoin|ether(eum)?|gold|silver) (mini )?(tr|trust)|strategic tr)\b/i, FUND_CLASS = /\b(etfs?|unit ser|tr unit|index|portfolio)\b/i;

/** The quarter that most reports of a data set are about. Late reports for older quarters are in there too. */
export function quarterOf(submissions) { const n = new Map(); for (const s of submissions) if (/^13F-HR/.test(s.SUBMISSIONTYPE)) { const d = isoDate(s.PERIODOFREPORT); if (d) n.set(d, (n.get(d) || 0) + 1); } return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] || ''; }

/**
 * The reports that count for one quarter: the last full report of each manager and the later ones that only add holdings.
 * Returns { of: accession number → place in managers, managers: [{ id, name }] }.
 */
export function reports({ submissions, covers }, period) {
  const cover = new Map(covers.map(c => [c.ACCESSION_NUMBER, c])), by = new Map(), of = new Map(), managers = [];
  for (const s of submissions) {
    const c = cover.get(s.ACCESSION_NUMBER); if (!c || !/^13F-HR(\/A)?$/.test(s.SUBMISSIONTYPE) || isoDate(s.PERIODOFREPORT) !== period) continue;
    const id = String(+s.CIK); if (!by.has(id)) by.set(id, []); by.get(id).push({ acc: s.ACCESSION_NUMBER, day: isoDate(s.FILING_DATE), name: c.FILINGMANAGER_NAME.trim(), adds: /new/i.test(c.AMENDMENTTYPE) });
  }
  for (const [id, l] of by) {
    l.sort((a, b) => (a.day + a.acc < b.day + b.acc ? -1 : a.day + a.acc > b.day + b.acc ? 1 : 0)); let keep = []; for (const r of l) keep = r.adds && keep.length ? [...keep, r] : [r];
    for (const r of keep) of.set(r.acc, managers.length); managers.push({ id, name: keep.at(-1).name });
  }
  return { of, managers };
}

const median = l => { const s = [...l].sort((a, b) => a - b); return s[s.length >> 1]; };
/** Adds up the holdings of one quarter. keyOf turns a CUSIP number into a ticker when it is known, so that a company keeps its row when its number changes. unit is 1000 for reports that count in thousands of dollars. */
export class Quarter {
  constructor(list, keyOf = x => x, unit = 1) { Object.assign(this, { list, keyOf, unit, shares: new Map(), odd: 0, rows: 0 }); }
  add(r) {
    const m = this.list.of.get(r.ACCESSION_NUMBER); if (m === undefined || r.SSHPRNAMTTYPE !== 'SH' || r.PUTCALL) return; // options and bonds are not shares
    const n = +r.SSHPRNAMT, v = +r.VALUE * this.unit; if (!(n > 0) || !(v > 0)) return; this.rows++;
    const k = this.keyOf(r.CUSIP.toUpperCase().padStart(9, '0')); let s = this.shares.get(k); if (!s) this.shares.set(k, s = { own: new Map(), names: new Map(), fund: 0, rows: 0 });
    const o = s.own.get(m); if (o) { o[0] += n; o[1] += v; } else s.own.set(m, [n, v]);
    s.rows++; if (FUND.test(r.NAMEOFISSUER) || FUND_CLASS.test(r.TITLEOFCLASS)) s.fund++; if (s.names.has(r.NAMEOFISSUER) || s.names.size < 12) s.names.set(r.NAMEOFISSUER, (s.names.get(r.NAMEOFISSUER) || 0) + 1);
  }
  /** Prices each share at the middle of what the managers wrote. A report in thousands is read as such, and a row whose price makes no sense is dropped. */
  done() {
    this.worth = new Float64Array(this.list.managers.length); this.count = new Uint32Array(this.list.managers.length);
    for (const [k, s] of this.shares) {
      s.price = median([...s.own.values()].map(([n, v]) => v / n)); s.name = [...s.names].sort((a, b) => b[1] - a[1])[0][0]; s.fund = s.fund * 2 > s.rows; delete s.names;
      for (const [m, [n, v]] of s.own) { const x = v / n / s.price; if ((x > 0.5 && x < 2) || (x > 0.0005 && x < 0.002)) { s.own.set(m, n); this.worth[m] += n * s.price; this.count[m]++; } else { s.own.delete(m); this.odd++; } }
      if (!s.own.size) this.shares.delete(k);
    }
    return this;
  }
}

const SPLITS = [2, 3, 4, 5, 6, 8, 10, 15, 20, 25, 30, 40, 50];
/** The split between two quarters, seen from the many managers whose number of shares changed by the same factor. 1 when there was none. */
export function split(pairs) {
  if (pairs.length < 5) return 1; const l = pairs.map(([a, b]) => b / a), mid = median(l), near = l.filter(x => Math.abs(x / mid - 1) < 0.03).length; if (near * 3 < l.length || (mid > 0.67 && mid < 1.4)) return 1;
  const f = mid > 1 ? mid : 1 / mid, s = [1.5, ...SPLITS].find(x => Math.abs(f / x - 1) < 0.03); return s ? (mid > 1 ? s : 1 / s) : 1;
}

/** Whether a fall to one part in k between two quarters was no split: the managers that did nothing hold as many shares as before, and not k times as many. False when too few can tell. */
export function whole(before, after, key, k) {
  const place = new Map(before.list.managers.map((m, i) => [m.id, i])), a = after.shares.get(key), b = before.shares.get(key); if (!a || !b) return false;
  let same = 0, more = 0; for (const [m, n] of a.own) { const o = b.own.get(place.get(after.list.managers[m].id)); if (!o) continue; if (Math.abs(n / o - 1) < 0.03) same++; else if (Math.abs(n / o / k - 1) < 0.03) more++; } return same >= 8 && same > 4 * more;
}

/** What changed between two quarters. Only managers that reported both times count, so a new filer does not look like a buyer. */
export function compare(before, after, { least = 25, most = 3000 } = {}) {
  const place = new Map(before.list.managers.map((m, i) => [m.id, i])), A = after.list.managers, was = A.map(m => place.get(m.id) ?? -1), back = new Map(was.map((b, a) => [b, a]).filter(x => x[0] >= 0));
  const picker = A.map((_, m) => was[m] >= 0 && after.count[m] >= PICKER.min && after.count[m] <= PICKER.max && after.worth[m] >= PICKER.value), rows = [], factor = new Map(), info = new Map();
  for (const k of new Set([...after.shares.keys(), ...before.shares.keys()])) {
    const a = after.shares.get(k), b = before.shares.get(k), pairs = []; if (a && b) for (const [m, n] of a.own) { const o = was[m] >= 0 && b.own.get(was[m]); if (o) pairs.push([o, n]); }
    const f = split(pairs), all = tally(), few = tally(); let now = 0, then = 0; factor.set(k, f); info.set(k, { name: (a || b).name, fund: (a || b).fund, price: a?.price ?? null });
    const see = (m, o, n) => { for (const t of picker[m] ? [all, few] : [all]) { if (n) t.own++; if (o) t.was++; if (n && !o) t.opened++; else if (o && !n) t.closed++; else if (n > o * 1.02) t.added++; else if (n < o * 0.98) t.cut++; } now += n; then += o; };
    if (a) for (const [m, n] of a.own) if (was[m] >= 0) see(m, (b?.own.get(was[m]) || 0) * f, n);
    if (b) for (const [m, n] of b.own) if (back.has(m) && !a?.own.has(back.get(m))) see(back.get(m), n * f, 0);
    if (Math.max(all.own, all.was) >= least || Math.max(few.own, few.was) >= 3) rows.push({ k, ...info.get(k), all, few, value: now * (a?.price ?? 0), change: then ? now / then - 1 : null });
  }
  const size = r => Math.max(r.all.own, r.all.was) + 20 * Math.max(r.few.own, r.few.was); rows.sort((x, y) => size(y) - size(x));
  const known = []; for (const [label, re] of KNOWN) {
    const m = A.map((x, i) => i).filter(i => re.test(A[i].name) && after.count[i]).sort((x, y) => after.worth[y] - after.worth[x])[0]; if (m === undefined) continue;
    const b = was[m], hold = [], gone = []; for (const [k, s] of after.shares) { const n = s.own.get(m); if (n) { const o = b >= 0 ? (before.shares.get(k)?.own.get(b) || 0) * factor.get(k) : null; hold.push({ k, value: n * s.price, part: n * s.price / after.worth[m], change: o === null ? null : o ? n / o - 1 : Infinity }); } }
    if (b >= 0) for (const [k, s] of before.shares) { const n = s.own.get(b); if (n && !after.shares.get(k)?.own.get(m)) gone.push({ k, value: n * s.price, part: n * s.price / before.worth[b] }); }
    known.push({ label, name: A[m].name, id: A[m].id, value: after.worth[m], was: b >= 0 ? before.worth[b] : null, count: after.count[m], fresh: hold.filter(x => x.change === Infinity).length, hold: hold.sort((x, y) => y.value - x.value), gone: gone.sort((x, y) => y.value - x.value) });
  }
  return { rows: rows.slice(0, most), known: known.sort((x, y) => y.value - x.value), info, managers: was.filter(x => x >= 0).length, pickers: picker.filter(Boolean).length, splits: [...factor].filter(x => x[1] !== 1) };
}
const tally = () => ({ own: 0, was: 0, opened: 0, closed: 0, added: 0, cut: 0 }), TALLY = ['own', 'was', 'opened', 'closed', 'added', 'cut'];

/** Short rows for the file, and back. */
export function packFunds(c) {
  const r = (x, d) => (x == null || !Number.isFinite(x) ? null : Math.round(x * 10 ** d) / 10 ** d), names = {}, keep = new Set(c.rows.map(x => x.k)), name = k => { if (!keep.has(k)) names[k] = c.info.get(k).name; return k; };
  return { managers: c.managers, pickers: c.pickers, shares: c.rows.map(x => [x.k, x.name, x.fund ? 1 : 0, TALLY.map(k => x.all[k]), TALLY.map(k => x.few[k]), r(x.value / 1e6, 0), r(x.change, 3)]),
    known: c.known.map(x => [x.label, x.name, x.id, r(x.value / 1e6, 0), r(x.was == null ? null : x.was / 1e6, 0), x.count, x.fresh, x.gone.length, x.hold.slice(0, 15).map(h => [name(h.k), r(h.part, 4), h.change === Infinity ? 'new' : r(h.change, 3)]), x.gone.slice(0, 6).map(h => [name(h.k), r(h.part, 4)])]), names };
}
export function unpackFunds(j) {
  const t = l => Object.fromEntries(TALLY.map((k, i) => [k, l[i]])), shares = j.shares.map(([k, name, fund, all, few, value, change]) => ({ k, name, fund: !!fund, all: t(all), few: t(few), value: value * 1e6, change })), by = new Map(shares.map(s => [s.k, s])), name = k => by.get(k)?.name || j.names[k] || k;
  return { ...j, shares, by, known: j.known.map(([label, full, id, value, was, count, fresh, gone, hold, out]) => ({ label, full, id, value: value * 1e6, was: was == null ? null : was * 1e6, count, fresh, gone, hold: hold.map(([k, part, change]) => ({ k, name: name(k), part, change })), out: out.map(([k, part]) => ({ k, name: name(k), part })) })) };
}
/** A key is a ticker when the SEC's price files name it, and a nine-character number otherwise. */
export const isTicker = k => /^[A-Z]{1,6}(-[A-Z]{1,3})?$/.test(k);
/** The fails-to-deliver files write BRKB where the SEC's list of companies writes BRK-B. This gives the spelling of the list. */
export function spelling(list) { const known = new Set(list), dash = new Map(list.filter(t => t.includes('-')).map(t => [t.replace(/-/g, ''), t])); return t => (known.has(t) ? t : dash.get(t) || t); }
/** More buyers than sellers, or fewer. */
export const net = t => t.opened + t.added - t.closed - t.cut;
