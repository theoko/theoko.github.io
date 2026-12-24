// What the page says about its finds, and a filing cut into print and lifted sentences. No DOM.
import { sentences } from './search.js';

export const nf = n => n.toLocaleString('en-US'), many = (n, one, more = one + 's') => `${nf(n)} ${n === 1 ? one : more}`;
/** "8 sentences name “tariff refund”: 2 kept, 5 without an amount of money, 1 too long." */
export function counted(hits, l) {
  const of = w => hits.filter(x => x.why === w).length, none = hits.some(x => x.why === 'bare' && x.amounts.length) ? 'without an amount of money' : 'without an amount', what = l.length > 2 ? 'one of your phrases' : l.map(p => `“${p}”`).join(' or '); if (!hits.length) return l.length > 1 ? 'None of your phrases is in this filing.' : `${what} is nowhere in this filing.`;
  return `${hits.length === 1 ? '1 sentence names' : `${nf(hits.length)} sentences name`} ${what}: ${[[of(''), 'kept'], [of('bare'), none], [of('long'), 'too long']].filter(([n], i) => n || !i).map(([n, t]) => `${nf(n)} ${t}`).join(', ')}.`;
}
/** What there is to know about a passage beside its words. */
export const facts = x => [x.row && (x.unit ? `table row, in ${x.unit}` : 'table row, its unit was not found'), ...x.periods, x.amounts.length > 1 && many(x.amounts.length, 'amount'), many(x.length, 'character'), x.times > 1 && `stands there ${x.times} times`].filter(Boolean);
/** Why a sentence stayed in the print. One with a percentage has an amount, and still none of money. */
export const reason = x => ({ bare: `no amount${x.amounts.length ? ' of money' : ''}${x.then ? ', but the next sentence has one' : ''}`, long: `too long, ${many(x.length, 'character')}`, other: 'same words, another order' })[x.why] || '';
/**
 * A filing from top to bottom: [{ head }] for a heading with the one above it, [{ kept }] for a sentence that the filter keeps, and [{ row, print: [] }] for what lies between, sentence by sentence.
 * A sentence of the print is a string, or the hit when it names the phrase and was left out. `others` are the ones with the same words in another order.
 * Of its tables only the rows with the phrase stand there. { more } says how many others there are, because all of them would push the sentences off the screen.
 */
export function sheet(doc, hits, others = []) {
  const known = new Map([...others, ...hits].map(x => [x.s, x])), home = new Map(doc.tables.flatMap(t => t.rows.map(r => [r.join(' | '), t.head]))), tables = new Set(home.values()), named = new Set([...known.keys()].map(s => home.get(s))), out = []; let above = [], more = 0; const rest = () => { if (more) out.push({ more }); more = 0; };
  for (const b of doc.blocks) {
    const head = home.get(b.s) ?? b.head, off = b.row ? !known.has(b.s) : tables.has(head) && !named.has(head), now = head.split(' › ').slice(0, off ? 1 : 2), at = now.findIndex((x, i) => x !== above[i]); if (!tables.has(head)) rest();
    if (at >= 0 && head) out.push({ head: now.slice(at).join(' › ') }); if (!off || at >= 0) above = now; if (off) { more += b.row; continue; } let run = null;
    for (const s of b.row ? [b.s] : sentences(b.s)) { const x = known.get(s); if (x && !x.why) { out.push({ kept: x }); run = null; } else { if (!run) out.push(run = { row: b.row, print: [] }); run.print.push(x || s); } }
  }
  rest(); return out;
}
