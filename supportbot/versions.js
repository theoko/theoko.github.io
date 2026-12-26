// Two versions of one document: which sentences have other figures or other words, which are new and which are gone. No DOM and no network.
import { differ } from '../filing-search/changes.js';
import { sentences, values } from './facts.js';

const plain = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ').replace(/[’‘]/g, "'");
/** The number in front of a point, which moves when a point is put in above it: "3.", "4.1", "(b)". */
const LEAD = /^(?:\(?\d{1,3}(?:\.\d{1,3})*[.)]?|\(?[a-zα-ω]{1,2}[.)]|§ ?\d+(?:\.\d+)*)\s+(?=\p{Lu}|["“«(])/iu;
/** The sentences of a document: [{ s, section, words, shape }]. `shape` is the wording without the figures. */
function units(all) {
  const out = []; for (const section of all) for (const b of section.blocks) if (b.kind !== 'code') for (const raw of sentences(b.text.replace(/`/g, ''))) {
    const s = raw.replace(/\s+/g, ' ').replace(LEAD, '').trim(); if (!/[\p{L}\p{N}]/u.test(s)) continue; const figures = values(s), bare = figures.reduceRight((t, v) => `${t.slice(0, v.at)} # ${t.slice(v.at + v.value.length)}`, s);
    out.push({ s, section, figures: figures.map(v => plain(v.value)), words: plain(s).match(/[\p{L}\p{N}]+/gu), shape: plain(bare).replace(/\d+(?:[.,]\d+)*/g, '#').replace(/[^\p{L}#']+/gu, ' ').trim(), same: plain(s).replace(/[^\p{L}\p{N}%€$£]+/gu, ' ').trim() });
  } return out;
}
const count = l => { const m = new Map(); for (const w of l) m.set(w, (m.get(w) || 0) + 1); return m; };
/** How much two sentences share: 1 for the same words, 0 for none. */
const alike = (a, b) => { let n = 0; const m = (b.count ||= count(b.words)); for (const [w, k] of (a.count ||= count(a.words))) n += Math.min(k, m.get(w) || 0); return 2 * n / (a.words.length + b.words.length); };
const LEAST = 0.55, FEW = 200;
const other = (a, b) => a.length !== b.length || [...a].sort().join('|') !== [...b].sort().join('|');
/**
 * What is different: { figures, words, fresh, gone, same, share }. The first two are pairs { was, now, section, parts } in the order of the newer document, `parts` both sentences in one, as differ() gives them. `fresh` and `gone` have { s, section }. `share` says how much of the shorter one the other has as well, so that two different documents are not told as versions.
 * Case, spaces, signs and the numbers of points are no difference.
 */
export function versions(older, newer) {
  const was = units(older), now = units(newer), free = new Map(), pairs = new Map(); was.forEach((u, i) => { free.has(u.same) ? free.get(u.same).push(i) : free.set(u.same, [i]); }); const left = new Set(was.keys()), rest = []; let same = 0;
  now.forEach((u, j) => { const l = free.get(u.same); if (l?.length) { left.delete(l.shift()); same++; } else rest.push(j); });
  const shapes = new Map(); for (const i of left) { const k = was[i].shape; if (k.split(' ').filter(w => w !== '#').length > 1) shapes.has(k) ? shapes.get(k).push(i) : shapes.set(k, [i]); }
  for (const j of rest) { const l = shapes.get(now[j].shape); if (l?.length) { const i = l.shift(); left.delete(i); pairs.set(j, i); } }
  // Only sentences that share a word which few others have are held next to each other. In a short document all of them are.
  const open = rest.filter(j => !pairs.has(j)), all = [], few = left.size <= FEW, at = new Map(); if (!few) for (const i of left) for (const w of new Set(was[i].words)) at.has(w) ? at.get(w).push(i) : at.set(w, [i]);
  for (const j of open) { const a = now[j]; for (const i of few ? left : new Set(a.words.flatMap(w => { const l = at.get(w) || []; return l.length <= FEW / 4 ? l : []; }))) { const b = was[i]; if (2 * Math.min(a.words.length, b.words.length) < LEAST * (a.words.length + b.words.length)) continue; const v = alike(a, b); if (v >= LEAST) all.push([v, j, i]); } }
  // Of two that fit as well the one that stands at about the same place in the document.
  for (const [, j, i] of all.sort((x, y) => y[0] - x[0] || Math.abs(x[1] / now.length - x[2] / was.length) - Math.abs(y[1] / now.length - y[2] / was.length))) if (!pairs.has(j) && left.has(i)) { pairs.set(j, i); left.delete(i); }
  const out = { figures: [], words: [], fresh: [], gone: [...left].map(i => ({ s: was[i].s, section: was[i].section })), same, share: 0 };
  for (const j of rest) { const u = now[j], i = pairs.get(j); if (i === undefined) out.fresh.push({ s: u.s, section: u.section }); else (other(u.figures, was[i].figures) || (u.shape === was[i].shape && u.same !== was[i].same) ? out.figures : out.words).push({ was: was[i].s, now: u.s, section: u.section, parts: differ(was[i].s, u.s) }); }
  out.share = (same + pairs.size) / Math.max(1, Math.min(was.length, now.length)); return out;
}
/** The changes as text, to send to somebody or to paste. */
export function asText(d, { from, to, where = () => '' }) {
  const at = x => (where(x.section) ? ` (${where(x.section)})` : ''), part = (title, l, row) => (l.length ? ['', `## ${title}`, '', ...l.flatMap(row)] : []), pair = x => [`- Before: ${x.was}`, `  Now: ${x.now}${at(x)}`];
  return [`# What changed from ${from} to ${to}`, ...part('Other figures', d.figures, pair), ...part('Other words', d.words, pair), ...part('New', d.fresh, x => [`- ${x.s}${at(x)}`]), ...part('Gone', d.gone, x => [`- ${x.s}${at(x)}`]), '', `${d.same} ${d.same === 1 ? 'sentence is' : 'sentences are'} the same in both.`].join('\n');
}
