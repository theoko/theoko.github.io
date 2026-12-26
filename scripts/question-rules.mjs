#!/usr/bin/env node
// Checks one more rule of the search on every page of the index: the name of a page is no question. "Age of Discovery" does not ask how old Discovery is, and "λειτουργικό σύστημα" is no liturgy.
// Usage: node scripts/question-rules.mjs [part of parts, such as 1/4]     Exit code 1 when the rule does not hold.
import { fileURLToPath } from 'node:url';
import { asked, subjects } from '../tsearch/facts.js'; import { instant } from '../tsearch/instant.js'; import { phrase } from '../tsearch/phrase.js'; import { siteAsk } from '../tsearch/site.js';
import { fromData } from './search-rules.mjs';

/** The largest part of the names of pages that cards may take for a question. */
export const MOST = 0.005;
const bare = t => t.replace(/\s*\([^)]*\)$/, '');
/** The names of pages that a card takes for a question all the same, { asked, taken: [{ q, by }] }. "Easter" and "Weather" are among them and may be, so a small part is right and not none. */
export function questions(E, { from = 0, step = 1, today = new Date().toISOString().slice(0, 10) } = {}) {
  const l = E.docs.filter(d => !d.note && !d.gone && !d.own), taken = []; let n = 0; const texts = q => E.search(q, { limit: 60 }).hits.map(x => `${x.d.t}. ${x.d.b}`);
  for (let i = from; i < l.length; i += step) for (const t of new Set([l[i].t, l[i].e, bare(l[i].t)])) { if (!t) continue; const q = t.toLowerCase(); n++; const v = instant(q, today), s = siteAsk(q), f = asked(q), by = v && !(v.guess && (E.titles.as(q) != null || phrase(q, texts(q)))) ? v.kind : s && !(['events', 'code', 'error'].includes(s.kind) && E.titles.as(q) != null) ? s.kind : f && subjects(E, f, q) ? 'fact' : ''; if (by) taken.push({ q, by }); }
  return { asked: n, taken };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [k = 1, n = 1] = (process.argv[2] || '1/1').split('/').map(Number), r = questions(fromData().E, { from: k - 1, step: n });
  console.log(`${r.taken.length} of ${r.asked} names of pages are read as a question: ${r.taken.map(x => `${x.q} (${x.by})`).join(', ') || 'none'}.`); if (r.taken.length > Math.max(3, r.asked * MOST)) process.exit(1);
}
