// What the start page shows of the day: numbers made of the filings that the site has collected. No DOM.
import { oldWords, timely } from './late.js';

/** For each day, oldest first, how many companies an insider bought, how many an insider sold, and the money on each side. Someone's purchase and somebody else's sale of the same company count on both sides. */
export function daily(rows, days) {
  return [...days].sort().map(day => {
    const l = rows.filter(r => r.f === day), side = b => { const x = l.filter(r => Boolean(r.b) === b); return [new Set(x.map(r => r.k || r.c)).size, x.reduce((s, r) => s + r.v, 0)]; };
    const [bought, paid] = side(true), [sold, got] = side(false); return { day, bought, sold, paid, got };
  }).filter(d => d.bought || d.sold);
}
/** The companies with a ticker that insiders put the most money in. The rest are mostly private funds, which nobody can buy on an exchange. */
export const largest = (groups, n = 5) => groups.filter(g => g.t).sort((a, b) => b.v - a.v || (a.t < b.t ? -1 : 1)).slice(0, n);
/** The shares that the most House members reported: who bought and who sold. A member who did both stands on both sides. */
export function members(trades, n = 5) {
  const by = new Map(); for (const t of trades) { if (!t.ticker) continue; const g = by.get(t.ticker) || { t: t.ticker, c: t.asset || '', up: new Set(), down: new Set() }; g[t.side === 'Buy' ? 'up' : 'down'].add(t.name); by.set(t.ticker, g); }
  return [...by.values()].map(g => ({ t: g.t, c: g.c, up: [...g.up], down: [...g.down], n: new Set([...g.up, ...g.down]).size })).sort((a, b) => b.n - a.n || b.up.length - a.up.length || (a.t < b.t ? -1 : 1)).slice(0, n);
}
/** What House members reported lately, in words. A number behind a share counts the members who reported it, not the trades, and a share that only one of them reported is not named. Trades that were old when they were reported are counted apart and name no share. */
export function congressSays(trades) {
  const who = new Set(trades.map(t => t.name)).size, top = members(trades.filter(timely), 3).filter(x => x.n > 1), old = oldWords(trades); if (!who) return '';
  return `${who === 1 ? 'One House member' : `${who} House members`} reported ${trades.length === 1 ? 'one trade' : `${trades.length.toLocaleString('en-US')} trades`} in two weeks.${old && ` ${old}`}${top.length ? ` Reported by the most members: ${top.map(x => `${x.t} (${x.n})`).join(', ')}.` : ''}`;
}
/** The first part of what a filing says somebody is, in words that do not shout: "EXECUTIVE CHAIR & CEO, Director" is "Executive Chair & CEO". */
export function role(r) {
  let s = String(r || '').split(/,\s*/)[0].trim(); if (s === s.toUpperCase()) s = s.replace(/\p{L}{4,}/gu, w => w[0] + w.slice(1).toLowerCase()); return s.length > 34 ? s.slice(0, 33).replace(/\s+\S*$/, '') + '…' : s;
}
/** A point of a half circle around 0, 0 that starts at the left with 0 and ends at the right with 100. */
export function onDial(v, r) { const a = Math.PI * (1 - Math.max(0, Math.min(100, v)) / 100); return [+(r * Math.cos(a)).toFixed(2), +(-r * Math.sin(a)).toFixed(2)]; }
/** The piece of that half circle from a to b, as an SVG path. */
export const arc = (a, b, r) => `M${onDial(a, r).join(' ')}A${r} ${r} 0 0 1 ${onDial(b, r).join(' ')}`;
/** How far the last value of [[day, value], …] is from the first, as a share. */
export const change = l => (l?.length > 1 && l[0][1] ? l.at(-1)[1] / l[0][1] - 1 : null);
