// What the visitor kept and left out, what each source brought, and what to change because of it. All of it stays in the browser.
import { SOURCES, score } from './engine.js';
const MOST = 400, fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

/** Marks of one subject: { key: { v: 'keep' | 'drop', ...the result } }. The same mark again takes it away. The oldest left-out results go first when the list is full. */
export function mark(marks, r, v) {
  const { [r.key]: was, ...rest } = marks || {}; if (was?.v === v) return rest;
  const all = { ...rest, [r.key]: { v, key: r.key, url: r.url, title: String(r.title).slice(0, 240), about: String(r.about || '').slice(0, 260), date: r.date || null, sources: r.sources, score: r.score, why: r.why || [], ...(r.notes?.length && { notes: r.notes }) } }, keys = Object.keys(all); if (keys.length <= MOST) return all;
  const out = new Set([...keys.filter(k => all[k].v === 'drop'), ...keys.filter(k => all[k].v === 'keep')].slice(0, keys.length - MOST)); return Object.fromEntries(keys.filter(k => !out.has(k)).map(k => [k, all[k]]));
}
export const view = (results, marks = {}) => ({ all: results.filter(r => marks[r.key]?.v !== 'drop'), fresh: results.filter(r => r.fresh && marks[r.key]?.v !== 'drop'), kept: Object.values(marks).filter(m => m.v === 'keep').map(m => results.find(r => r.key === m.key) || m).reverse(), out: Object.values(marks).filter(m => m.v === 'drop').reverse() });

/** One run added to the ledger: { source: { runs, found, silent: runs in a row without an answer, empty: runs in a row that found nothing, last } }. */
export function tally(ledger, run) {
  const asked = run.lanes.filter(l => !l.idle); if (asked.every(l => !l.found && l.errors.length)) return ledger || {}; // no source answered, so the connection was at fault
  const out = { ...ledger }; for (const l of asked) { const o = out[l.id] || { runs: 0, found: 0, silent: 0, empty: 0, last: null }, dead = !l.found && l.errors.length > 0; out[l.id] = { runs: o.runs + 1, found: o.found + l.found, silent: dead ? o.silent + 1 : 0, empty: l.found ? 0 : dead ? o.empty : o.empty + 1, last: l.found ? run.at.slice(0, 10) : o.last }; } return out;
}
/** A row for each source of the subject, the most useful first, with advice only when several runs or marks stand behind it. */
export function worth(ledger = {}, marks = {}, sources = []) {
  return sources.filter(id => ledger[id]).map(id => {
    const l = ledger[id], of = v => Object.values(marks).filter(m => m.v === v && m.sources.includes(id)).length, kept = of('keep'), dropped = of('drop'), only = Object.values(marks).filter(m => m.v === 'keep' && m.sources.length === 1 && m.sources[0] === id).length;
    const advice = l.silent >= 3 ? 'silent' : l.empty >= 3 ? 'empty' : !kept && dropped >= 4 ? 'unwanted' : ''; return { id, name: SOURCES[id]?.name || 'Web pages', ...l, kept, dropped, only, advice };
  }).sort((a, b) => b.kept - a.kept || a.dropped - b.dropped || b.found - a.found);
}
export const ADVICE = { silent: r => `No answer in the last ${r.silent} searches`, empty: r => `Found nothing in the last ${r.empty} searches`, unwanted: r => `You left out ${r.dropped} of its results and kept none` };

/** The same results under a changed manifest, without asking any source again. */
export const again = (results, m, now) => results.map(r => { const s = score({ ...r, source: r.source || r.sources[0] }, m, now); return { ...r, why: s.why, score: s.score && Math.min(100, s.score + 5 * (r.sources.length - 1)) }; }).filter(r => r.score >= Math.max(1, m.minScore) && r.sources.some(s => s === 'web' || m.sources.includes(s))).sort((a, b) => b.score - a.score || (b.date || '').localeCompare(a.date || ''));

export const COMMON = new Set('about above after again against also although among another around because been before being below between both could does doing down during each even every from further have having here into itself just like made make many might more most much must near need never next only other over part same should show shows since some such than that their them then there these they this those through today under until upon using very want well were what when where which while will with within without would your http https www com org html news blog post page pages home video article articles review study paper star stars point points comment comments vote votes answer answers question questions project projects repository journal citations cited author authors language title'.split(' '));
const terms = s => new Map([...String(s || '').matchAll(/[\p{L}][\p{L}\p{N}'’-]{3,}/gu)].map(m => [fold(m[0]).replace(/['’]s$/, ''), m[0].toLowerCase()]));
/** Words that separate what was kept from what was left out. They need at least two results of each kind, and a word needs two on its side and next to none on the other. */
export function hints(marks = {}, m, most = 4) {
  const l = Object.values(marks), kept = l.filter(x => x.v === 'keep'), out = l.filter(x => x.v === 'drop'); if (kept.length < 2 || out.length < 2) return { prefer: [], exclude: [] };
  const taken = new Set([...m.phrases, ...m.prefer, ...m.require, ...m.exclude].flatMap(p => fold(p).split(/\s+/))), seen = new Map(); for (const x of l) for (const [k, w] of terms(`${x.title} ${x.about}`)) { if (COMMON.has(k) || taken.has(k) || taken.has(k.replace(/s$/, ''))) continue; const c = seen.get(k) || { word: w, keep: 0, drop: 0 }; c[x.v]++; seen.set(k, c); }
  const pick = (a, b, na, nb) => [...seen.values()].filter(c => c[a] >= 2 && c[a] / na >= 0.25 && c[b] / nb <= c[a] / na / 5).sort((x, y) => y[a] / na - y[b] / nb - (x[a] / na - x[b] / nb) || x.word.localeCompare(y.word)).slice(0, most).map(c => c.word);
  return { prefer: pick('keep', 'drop', kept.length, out.length), exclude: pick('drop', 'keep', out.length, kept.length).filter(w => !kept.some(x => fold(`${x.title} ${x.about}`).includes(fold(w)))) };
}
