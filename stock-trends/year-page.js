// The chart on the page of a company: its price over a year, and the weeks in which its insiders and members of the House traded it.
import { fill, h } from '../assets/lib/dom.js';
import { mount, niceTicks } from '../assets/lib/chart.js';
import { loadData } from '../assets/lib/data.js';
import { dataTable } from '../assets/lib/table.js';
import { between, letterOf, yearOf } from './year.js';

const got = new Map(), once = path => { if (!got.has(path)) got.set(path, loadData(path).catch(e => { got.delete(path); throw e; })); return got.get(path); };
const usd = v => v.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: v >= 1000 ? 0 : 2 }), day = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }), month = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
const compact = v => '$' + v.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 1 }), people = (n, one, many) => `${n} ${n === 1 ? one : many}`, percent = x => `${x < 0 ? '−' : '+'}${Math.abs(x * 100).toFixed(0)}%`;
/** What happened in one week, in words. */
export function said(x) {
  const i = x.insiders, c = x.house, wait = x.dark && 'some insider trades of this week are still missing here', list = l => (l.length > 2 ? `${l[0]} and ${l.length - 1} more` : l.join(' and '));
  return [i?.buyers && `${people(i.buyers, 'insider', 'insiders')} bought${i.bought ? ` ${compact(i.bought)}` : ''}`, i?.sellers && `${people(i.sellers, 'insider', 'insiders')} sold${i.sold ? ` ${compact(i.sold)}` : ''}`, c?.bought.length && `House: ${list(c.bought)} bought`, c?.sold.length && `House: ${list(c.sold)} sold`, wait].filter(Boolean);
}
const KINDS = [['insiders', 'buyers', 1, -1], ['insiders', 'sellers', 0, -1], ['house', 'bought', 1, 1], ['house', 'sold', 0, 1]];
/** A triangle that points up for bought and down for sold. Insiders are filled, members of the House are drawn in outline. */
const mark = (x, y, r, up, house) => h('path', { d: up ? `M${x} ${y - r}L${x + r} ${y + r * 0.8}L${x - r} ${y + r * 0.8}Z` : `M${x} ${y + r}L${x + r} ${y - r * 0.8}L${x - r} ${y - r * 0.8}Z`, class: `ym ${up ? 'up' : 'down'}${house ? ' house' : ''}` });

function chart(host, y, read) {
  mount(host, w => {
    const wide = w > 560, H = wide ? 320 : 280, m = { l: 52, r: wide ? 74 : 14, t: 12, b: 28 }, l = y.list, n = l.length; let lo = Math.min(...l.filter(x => x.price).map(x => x.price)), hi = Math.max(...l.filter(x => x.price).map(x => x.price)); const pad = (hi - lo || hi) * 0.16; lo = Math.max(0, lo - pad); hi += pad;
    const X = i => m.l + i / (n - 1) * (w - m.l - m.r), Y = v => m.t + (hi - v) / (hi - lo) * (H - m.t - m.b), svg = h('svg', { class: 'chart year', viewBox: `0 0 ${w} ${H}`, role: 'img', 'aria-label': `Price from ${day(y.from.day)} to ${day(y.to.day)}, ${usd(y.from.price)} to ${usd(y.to.price)}. The table under the chart lists the trades.` });
    const step = (w - m.l - m.r) / (n - 1), from = l.findIndex(x => x.dark), to = l.findLastIndex(x => x.dark); if (from >= 0) svg.append(h('rect', { x: Math.max(m.l, X(from) - step / 2), y: m.t, width: Math.min(w - m.r, X(to) + step / 2) - Math.max(m.l, X(from) - step / 2), height: H - m.t - m.b, class: 'yh' }));
    for (const t of niceTicks(lo, hi)) svg.append(h('line', { x1: m.l, x2: w - m.r, y1: Y(t), y2: Y(t), class: 'yg' }), h('text', { x: m.l - 8, y: Y(t) + 4, 'text-anchor': 'end' }, t >= 1000 ? compact(t).slice(1) : t.toLocaleString('en-US')));
    const months = l.map((x, i) => i).filter(i => i && l[i].day.slice(0, 7) !== l[i - 1].day.slice(0, 7)), every = Math.ceil(42 / ((w - m.l - m.r) / (n / 4.35))), jan = Math.max(0, months.findIndex(i => month(l[i].day) === 'Jan'));
    months.forEach((i, k) => { if ((k - jan) % every === 0 && X(i) < w - m.r - 8) svg.append(h('text', { x: X(i), y: H - 8, 'text-anchor': 'middle' }, k === jan && month(l[i].day) === 'Jan' ? l[i].day.slice(0, 4) : month(l[i].day))); });
    const at = l.map((x, i) => [X(i), x.price && Y(x.price)]).filter(p => p[1]); svg.append(h('path', { d: at.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(''), class: 'yl' }));
    const rule = h('line', { y1: m.t, y2: H - m.b, class: 'yr', visibility: 'hidden' }), end = h('circle', { cx: X(l.indexOf(y.to)), cy: Y(y.to.price), r: 4, class: 'ye' }); svg.append(rule);
    // Insiders stand over the line and members of the House under it, so that a week with both stays readable.
    l.forEach((x, i) => { const base = Y(between(l, i)); for (const side of [-1, 1]) { let off = 15; for (const [who, what, up, s] of KINDS) { if (s !== side) continue; const c = x[who]?.[what], k = Array.isArray(c) ? c.length : c; if (!k) continue; const r = Math.min(8, 4.6 + 0.8 * Math.sqrt(k - 1)); svg.append(mark(+X(i).toFixed(1), +(base + side * off).toFixed(1), r, up, who === 'house')); off += 2 * r + 3; } } });
    svg.append(end); if (wide) svg.append(h('text', { x: X(l.indexOf(y.to)) + 10, y: Y(y.to.price) + 4, class: 'yn' }, usd(y.to.price)));
    const show = i => { rule.setAttribute('visibility', i == null ? 'hidden' : 'visible'); if (i == null) { end.setAttribute('cx', X(l.indexOf(y.to))); end.setAttribute('cy', Y(y.to.price)); } else { rule.setAttribute('x1', X(i)); rule.setAttribute('x2', X(i)); end.setAttribute('cx', X(i)); end.setAttribute('cy', Y(between(l, i))); } read(i); };
    const near = e => { const b = svg.getBoundingClientRect(); show(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - b.left) / b.width * w - m.l) / (w - m.l - m.r) * (n - 1))))); };
    svg.addEventListener('pointermove', near); svg.addEventListener('pointerdown', near); svg.addEventListener('pointerleave', () => show(null)); return svg;
  });
}

/** The panel for the page of a company, or null when the SEC prints too few prices of the share. */
export async function yearBox(ticker, recent = null) {
  let f; try { f = await once(`backtest/year/${letterOf(ticker)}.json`); } catch { return null; } if (!yearOf(f, ticker)) return null;
  const years = [...new Set([f.weeks[0], f.weeks.at(-1)].map(d => d.slice(0, 4)))], house = await Promise.all(years.map(y => once(`house/filings-${y}.json`).catch(() => null)));
  // A trade can be reported in the next year, and a report can be of the year before, so both files are read whole.
  const rows = house.flatMap(j => Object.values(j?.filings || {}).flatMap(x => x.rows.map(([t, b, d]) => ({ t, b, d, who: x.name })))), y = yearOf(f, ticker, rows, recent), hot = y.list.filter(x => x.insiders || x.house), missing = house.some(x => !x);
  const line = h('p', { class: 'yread', role: 'status' }), host = h('div'), rest = `${day(y.from.day)} to ${day(y.to.day)}: ${usd(y.from.price)} to ${usd(y.to.price)}, ${percent(y.change)}. Lowest ${usd(y.low.price)}, highest ${usd(y.high.price)}.`;
  const read = i => { if (i == null) return fill(line, rest); const x = y.list[i]; fill(line, h('b', {}, x.price ? usd(x.price) : 'No price printed'), ` in the week to ${day(x.day)}`, said(x).map(s => [' · ', s])); }; read(null);
  const key = (up, house, text) => h('span', {}, h('svg', { viewBox: '0 0 14 14', width: 14, height: 14, 'aria-hidden': 'true' }, mark(7, 7, 5, up, house)), text), any = k => hot.some(k);
  const legend = h('div', { class: 'legend ykey' }, any(x => x.insiders?.buyers) && key(1, false, 'Insiders bought'), any(x => x.insiders?.sellers) && key(0, false, 'Insiders sold'), any(x => x.house?.bought.length) && key(1, true, 'House members bought'), any(x => x.house?.sold.length) && key(0, true, 'House members sold'), y.list.some(x => x.dark) && h('span', {}, h('i', { class: 'yhk' }), 'Insider trades still missing here'));
  const box = h('div', { class: 'panel stack yearbox' }, h('h3', {}, hot.length ? 'One year, and who traded it' : 'One year of its price'), line, host, legend.childNodes.length > 0 && legend, h('p', { class: 'muted small' }, `One closing price a week, as the SEC prints them in its lists of late deliveries. They end ${day(y.to.day)}, because those lists come weeks later. Share splits are taken out. `, 'Insiders are officers, directors and owners of more than 10%, from the SEC’s quarterly files', f.till ? ` up to ${day(f.till)}` : '', recent?.since && f.till && recent.since > f.till ? ` and from what this site has collected daily since ${day(recent.since)}. The weeks between follow with the next quarterly file. ` : '. ', hot.some(x => x.insiders && ((x.insiders.buyers && !x.insiders.bought) || (x.insiders.sellers && !x.insiders.sold))) && 'An amount is left out where the price in the filing cannot be right. ', missing ? 'The reports of the House did not load.' : 'House members are shown on the day they traded, which they may report up to 45 days later.'),
    hot.length > 0 && h('details', {}, h('summary', {}, `The ${people(hot.length, 'week', 'weeks')} with trades`), dataTable([{ h: 'Week to', v: x => x.day }, { h: 'Price', v: x => x.price || 0, c: x => (x.price ? usd(x.price) : '—'), r: true }, { h: 'Insiders', v: x => (x.insiders ? x.insiders.bought - x.insiders.sold : 0), c: x => said({ insiders: x.insiders }).join(', ') || '—' }, { h: 'House members', v: x => (x.house ? x.house.bought.length - x.house.sold.length : 0), c: x => (x.house ? [x.house.bought.length > 0 && `Bought: ${x.house.bought.join(', ')}`, x.house.sold.length > 0 && `Sold: ${x.house.sold.join(', ')}`].filter(Boolean).join('. ') : '—') }], hot, { sort: 0 })));
  chart(host, y, read); return box;
}
