// Made-up index sessions in one-minute candles, or joined into longer ones. The earlier Python scripts were run on exactly these bars to get tests/fixtures/earlier-rules.json.
import { makeBar, nyParts } from '../../0dte/engine.js'; import { rng } from '../../0dte/data.js';
export function minutes(size = 1, sessions = 90, seed = 21) {
  const r = rng(seed), g = () => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }, q = x => Math.round(x * 100) / 100, out = []; let px = 5000, day = Date.UTC(2026, 6, 1);
  for (let k = 0; k < sessions; day += 864e5) {
    const w = new Date(day).getUTCDay(); if (!w || w === 6) continue; k++; const open = day + (nyParts(day + 14.5 * 36e5).min === 570 ? 14.5 : 13.5) * 36e5, sd = 0.011 * (0.5 + r()) / Math.sqrt(390); px *= 1 + 0.004 * g(); let c = null;
    for (let i = 0; i < 390; i++) { const o = px; px *= 1 + sd * g(); const hi = Math.max(o, px) * (1 + sd * r() * 0.6), lo = Math.min(o, px) * (1 - sd * r() * 0.6); if (i % size === 0) { if (c) out.push(c); c = makeBar(open + i * 6e4, q(o), q(hi), q(lo), q(px)); } else { c.h = Math.max(c.h, q(hi)); c.l = Math.min(c.l, q(lo)); c.c = q(px); } }
    out.push(c);
  }
  return out;
}
