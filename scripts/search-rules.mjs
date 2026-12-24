#!/usr/bin/env node
// Checks the rules of the search on everything that the index has, so that nobody has to try words by hand and the rules hold while the index grows.
// 1. Who types the title of a page, in either language and with or without its brackets, gets that page first.
// 2. A word that the pages write in small letters is a thing: "coffee" is the drink. No company goes above it, and only a well-known one comes below it.
// The rule for the cards that read a question is in question-rules.mjs, so that a change of a card does not start a new index.
// Usage: node scripts/search-rules.mjs [part of parts, such as 1/4]     Exit code 1 when a rule does not hold.
import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
import { Engine } from '../tsearch/engine.js'; import { words } from '../tsearch/text.js'; import { KNOWN, business, firmFor, lone, maybe, shareOf, written } from '../tsearch/firm.js'; import { flat } from '../stock-trends/names.js';

/** The part of all titles that has to find its own page. */
export const LEAST = 0.995;
const bare = t => t.replace(/\s*\([^)]*\)$/, ''), same = (a, b) => words(bare(a)).join(' ') === words(bare(b)).join(' ');
/** Every `step`-th title, from `from` on: { asked, missed: [{ q, wanted, got }] }. Two pages of one name may stand for each other. */
export function titles(E, { from = 0, step = 1 } = {}) {
  const l = E.docs.filter(d => !d.note && !d.gone && !d.own), missed = []; let asked = 0;
  for (let i = from; i < l.length; i += step) for (const q of new Set([l[i].t, l[i].e, bare(l[i].t)])) { if (!q) continue; asked++; const got = E.search(q, { limit: 1 }).hits[0]?.d; if (got !== l[i] && !(got && same(got.t, q))) missed.push({ q, wanted: l[i].t, got: got?.t || '' }); }
  return { asked, missed };
}
const END = /^(?:inc|corp|corporation|co|company|holdings?|group|ltd|limited|plc)$/;
/** The tickers and names of all companies, as somebody types them: in small letters, whole and by their first word. */
export function names(all) { const s = new Set(); for (const [ticker, , name] of all) { if (/^[A-Z]{2,6}$/.test(ticker)) s.add(ticker.toLowerCase()); const w = flat(name).split(' '); while (w.length > 1 && END.test(w.at(-1))) w.pop(); if (w.length < 4) s.add(w.join(' ')); s.add(w[0]); } return [...s].filter(q => q.length > 1 && lone(q)); }
/** What the search does with those of them that are words: { asked, things, top, below, wrong }, each a list of [word, ticker, first page]. Wrong is a company above a thing whose page is not about a company, or one below it that few know and that no page is about. */
export function companies(E, all, funds, { from = 0, step = 1 } = {}) {
  const held = shareOf(funds), l = names(all), out = { asked: 0, things: 0, top: [], below: [], wrong: [] };
  for (let i = from; i < l.length; i += step) {
    const q = l[i], hits = E.search(q, { limit: 60 }).hits; out.asked++; if (written(q, hits.map(x => `${x.d.t} ${x.d.b}`)) !== 'word') continue; out.things++;
    const x = maybe(E, q, hits[0]?.d) && firmFor(E, q, hits, all, held); if (!x) continue; const row = [q, x.row[0], hits[0].d.t]; out[x.at].push(row);
    if (x.at === 'top' ? !business(hits[0].d) : !((held.get(x.row[0]) || 0) >= KNOWN || x.page)) out.wrong.push(row);
  }
  return out;
}
/** The search with the pages that stand in data/tsearch. */
export const fromData = (read = f => JSON.parse(fs.readFileSync(new URL(`../data/${f}.json`, import.meta.url), 'utf8'))) => ({ E: new Engine(read('tsearch/docs').docs, read('tsearch/index'), read('tsearch/words')), all: read('stock-trends/tickers'), funds: read('funds/index') });

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [k = 1, n = 1] = (process.argv[2] || '1/1').split('/').map(Number), part = { from: k - 1, step: n }, { E, all, funds } = fromData(), t = titles(E, part), c = companies(E, all, funds, part);
  console.log(`${t.asked - t.missed.length} of ${t.asked} titles bring their page first.`); for (const m of t.missed) console.log(`  ${m.q} → ${m.got || 'nothing'} (wanted ${m.wanted})`);
  console.log(`${c.things} of ${c.asked} company names and tickers are words for a thing. With a company above it: ${c.top.map(x => x[0]).join(', ') || 'none'}. Below it: ${c.below.map(x => x[0]).join(', ') || 'none'}.`); for (const w of c.wrong) console.log(`  wrong: ${w.join(', ')}`);
  if (t.missed.length > t.asked * (1 - LEAST) || c.wrong.length) process.exit(1);
}
