// The chart on the page of a company: its price over a year with the weeks in which its insiders and members of the House traded it, or next to other shares.
import { fill, h, sends, toast } from '../assets/lib/dom.js';
import { mount, niceTicks } from '../assets/lib/chart.js';
import { loadData } from '../assets/lib/data.js';
import { dataTable } from '../assets/lib/table.js';
import { between, houseRows, letterOf, yearOf } from './year.js'; import { symbolOf } from './market.js';
import { MOST, apart, sideBySide } from './compare.js'; import { tell } from './dial-page.js';
import { degree, likeness } from './together.js'; import { preferYear } from './prices.js';

const got = new Map(), once = path => { if (!got.has(path)) got.set(path, loadData(path).catch(e => { got.delete(path); throw e; })); return got.get(path); };
const TODAY = 'stock-trends/congress.json', newest = () => once('backtest/live.json').catch(() => null), whole = new Map();
/** A year of weekly prices for every share with the first letter of this one: daily closes, and those of the SEC where there are none. */
const weekly = l => `backtest/weekly/${l}.json`;
export const yearFile = ticker => { const l = letterOf(ticker); if (!whole.has(l)) whole.set(l, Promise.all([once(`backtest/year/${l}.json`), once(weekly(l)).catch(() => null), newest()]).then(([f, closes, live]) => preferYear(f, closes, live)).catch(e => { whole.delete(l); throw e; })); return whole.get(l); };
/** The next look reads the prices again. */
export const dropYears = () => { for (const l of whole.keys()) got.delete(weekly(l)); whole.clear(); got.delete('backtest/live.json'); got.delete(TODAY); };
const usd = v => v.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: v >= 1000 ? 0 : v < 1 ? 4 : 2 }), day = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }), month = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
const compact = v => '$' + v.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 1 }), people = (n, one, many) => `${n} ${n === 1 ? one : many}`, percent = x => { const n = Math.round(x * 100); return `${n < 0 ? '−' : n ? '+' : ''}${Math.abs(n)}%`; };
/** What happened in one week, in words. */
export function said(x) {
  const i = x.insiders, c = x.house, wait = x.dark && 'some insider trades of this week are still missing here', list = l => (l.length > 2 ? `${l[0]} and ${l.length - 1} more` : l.join(' and '));
  return [i?.buyers && `${people(i.buyers, 'insider', 'insiders')} bought${i.bought ? ` ${compact(i.bought)}` : ''}`, i?.sellers && `${people(i.sellers, 'insider', 'insiders')} sold${i.sold ? ` ${compact(i.sold)}` : ''}${!i.set ? '' : i.set > i.sold * 0.99 ? ', none of it by choice on that day' : `, ${compact(i.set)} of it not by choice on that day`}`, c?.bought.length && `House: ${list(c.bought)} bought`, c?.sold.length && `House: ${list(c.sold)} sold`, wait].filter(Boolean);
}
const KINDS = [['insiders', 'buyers', 1, -1], ['insiders', 'sellers', 0, -1], ['house', 'bought', 1, 1], ['house', 'sold', 0, 1]];
/** A triangle that points up for bought and down for sold. Insiders are filled, members of the House are drawn in outline. */
const mark = (x, y, r, up, house) => h('path', { d: up ? `M${x} ${y - r}L${x + r} ${y + r * 0.8}L${x - r} ${y + r * 0.8}Z` : `M${x} ${y + r}L${x + r} ${y - r * 0.8}L${x - r} ${y - r * 0.8}Z`, class: `ym ${up ? 'up' : 'down'}${house ? ' house' : ''}` });

/** The lines behind a chart with one place a week: a line for every round value, and the months. */
function paper(svg, { l, w, H, m, X, Y, lo, hi, say }) {
  const n = l.length; for (const t of niceTicks(lo, hi, 4, say)) svg.append(h('line', { x1: m.l, x2: w - m.r, y1: Y(t), y2: Y(t), class: 'yg' }), h('text', { x: m.l - 8, y: Y(t) + 4, 'text-anchor': 'end' }, say(t)));
  const months = l.map((x, i) => i).filter(i => i && l[i].slice(0, 7) !== l[i - 1].slice(0, 7)), every = Math.ceil(42 / ((w - m.l - m.r) / (n / 4.35))), jan = Math.max(0, months.findIndex(i => month(l[i]) === 'Jan'));
  months.forEach((i, k) => { if ((k - jan) % every === 0 && X(i) < w - m.r - 8) svg.append(h('text', { x: X(i), y: H - 8, 'text-anchor': 'middle' }, k === jan && month(l[i]) === 'Jan' ? l[i].slice(0, 4) : month(l[i]))); });
}
/** Calls show with the week under the pointer, and with null when the pointer leaves. */
function follow(svg, { w, m, n, show }) { const near = e => { const b = svg.getBoundingClientRect(); show(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - b.left) / b.width * w - m.l) / (w - m.l - m.r) * (n - 1))))); }; svg.addEventListener('pointermove', near); svg.addEventListener('pointerdown', near); svg.addEventListener('pointerleave', () => show(null)); return svg; }

function chart(host, y, read) {
  mount(host, w => {
    const wide = w > 560, H = wide ? 320 : 280, m = { l: 52, r: wide ? 74 : 14, t: 12, b: 28 }, l = y.list, n = l.length; let lo = Math.min(...l.filter(x => x.price).map(x => x.price)), hi = Math.max(...l.filter(x => x.price).map(x => x.price)); const pad = (hi - lo || hi) * 0.16; lo = Math.max(0, lo - pad); hi += pad;
    const X = i => m.l + i / (n - 1) * (w - m.l - m.r), Y = v => m.t + (hi - v) / (hi - lo) * (H - m.t - m.b), svg = h('svg', { class: 'chart year', viewBox: `0 0 ${w} ${H}`, role: 'img', 'aria-label': `Price over a year: ${usd(y.from.price)} in the week to ${day(y.from.day)}, ${usd(y.to.price)} in the week to ${day(y.to.day)}. The table under the chart lists the trades.` });
    const step = (w - m.l - m.r) / (n - 1), from = l.findIndex(x => x.dark), to = l.findLastIndex(x => x.dark); if (from >= 0) svg.append(h('rect', { x: Math.max(m.l, X(from) - step / 2), y: m.t, width: Math.min(w - m.r, X(to) + step / 2) - Math.max(m.l, X(from) - step / 2), height: H - m.t - m.b, class: 'yh' }));
    paper(svg, { l: l.map(x => x.day), w, H, m, X, Y, lo, hi, say: t => (t >= 1000 ? compact(t).slice(1) : t.toLocaleString('en-US')) });
    const at = l.map((x, i) => [X(i), x.price && Y(x.price)]).filter(p => p[1]); svg.append(h('path', { d: at.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(''), class: 'yl' }));
    const rule = h('line', { y1: m.t, y2: H - m.b, class: 'yr', visibility: 'hidden' }), end = h('circle', { cx: X(l.indexOf(y.to)), cy: Y(y.to.price), r: 4, class: 'ye' }); svg.append(rule);
    // Insiders stand over the line and members of the House under it, so that a week with both stays readable.
    l.forEach((x, i) => { const base = Y(between(l, i)); for (const side of [-1, 1]) { let off = 15; for (const [who, what, up, s] of KINDS) { if (s !== side) continue; const c = x[who]?.[what], k = Array.isArray(c) ? c.length : c; if (!k) continue; const r = Math.min(8, 4.6 + 0.8 * Math.sqrt(k - 1)); svg.append(mark(+X(i).toFixed(1), +(base + side * off).toFixed(1), r, up, who === 'house')); off += 2 * r + 3; } } });
    svg.append(end); if (wide) svg.append(h('text', { x: X(l.indexOf(y.to)) + 10, y: Y(y.to.price) + 4, class: 'yn' }, usd(y.to.price)));
    const show = i => { rule.setAttribute('visibility', i == null ? 'hidden' : 'visible'); if (i == null) { end.setAttribute('cx', X(l.indexOf(y.to))); end.setAttribute('cy', Y(y.to.price)); } else { rule.setAttribute('x1', X(i)); rule.setAttribute('x2', X(i)); end.setAttribute('cx', X(i)); end.setAttribute('cy', Y(between(l, i))); } read(i); };
    return follow(svg, { w, m, n, show });
  });
}

const ink = k => `var(--s${k + 1})`, dot = k => h('i', { class: 'sdot', style: `background:${ink(k)}` });
/** Several shares from one start, each with its name at the end of its line. */
function race(host, s, read) {
  mount(host, w => {
    const wide = w > 560, H = wide ? 320 : 280, m = { l: 46, r: wide ? 96 : 84, t: 12, b: 28 }, n = s.days.length, all = s.lines.flatMap(x => x.v); let lo = Math.min(0, ...all), hi = Math.max(0, ...all); const pad = (hi - lo || 0.1) * 0.07; lo -= pad; hi += pad;
    const X = i => m.l + i / (n - 1) * (w - m.l - m.r), Y = v => m.t + (hi - v) / (hi - lo) * (H - m.t - m.b), svg = h('svg', { class: 'chart year', viewBox: `0 0 ${w} ${H}`, role: 'img', 'aria-label': `Change since ${day(s.days[0])}: ${s.lines.map(x => `${x.t} ${percent(x.change)}`).join(', ')}. The table under the chart has the numbers.` });
    paper(svg, { l: s.days, w, H, m, X, Y, lo, hi, say: percent }); svg.append(h('line', { x1: m.l, x2: w - m.r, y1: Y(0), y2: Y(0), class: 'yz' }));
    const rule = h('line', { y1: m.t, y2: H - m.b, class: 'yr', visibility: 'hidden' }), ends = s.lines.map((x, k) => h('circle', { r: 4, class: 'ye', style: `fill:${ink(k)}` })), at = apart(s.lines.map(x => Y(x.change)), 15, m.t + 6, H - m.b - 2); svg.append(rule);
    for (let k = s.lines.length - 1; k >= 0; k--) svg.append(h('path', { d: s.lines[k].v.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(''), class: 'yl', style: `stroke:${ink(k)}` })); svg.append(...ends);
    s.lines.forEach((x, k) => svg.append(h('text', { x: X(n - 1) + 9, y: at[k] + 4, class: 'yn' }, `${x.t} ${percent(x.change)}`)));
    const show = i => { rule.setAttribute('visibility', i == null ? 'hidden' : 'visible'); const j = i ?? n - 1; rule.setAttribute('x1', X(j)); rule.setAttribute('x2', X(j)); ends.forEach((c, k) => { c.setAttribute('cx', X(j)); c.setAttribute('cy', Y(s.lines[k].v[j])); }); read(i); }; show(null); return follow(svg, { w, m, n, show });
  });
}
const INDEX = [['SPY', 'S&P 500'], ['QQQ', 'Nasdaq 100']];
/** Whether the prices of a share are daily closes and not those that the SEC prints. */
const byDay = (f, ticker) => Boolean(f?.closes) && Object.hasOwn(f.closes, symbolOf(ticker));

/**
 * The panel for the page of a company, or null when there are too few prices of the share. `also` are the symbols that stand beside it from the start, `find` turns what somebody typed
 * into a symbol, `suggest` offers names while they type, `changed` hears which shares are compared, `last` is the last price to the cent, where the file of the year has it rounded, and `filed` is false for a fund, which has no insiders.
 */
export async function yearBox(ticker, { recent = null, last = 0, filed = true, also = [], find = async q => q, suggest = () => {}, changed = () => {}, known = () => true } = {}) {
  let f; try { f = await yearFile(ticker); } catch { return null; } if (!yearOf(f, ticker)) return null;
  const years = [...new Set([f.weeks[0], f.weeks.at(-1)].map(d => d.slice(0, 4)))], [daily, ...house] = await Promise.all([once(TODAY).catch(() => null), ...years.map(y => once(`house/filings-${y}.json`).catch(() => null))]);
  // A trade can be reported in the next year, and a report can be of the year before, so both files are read whole.
  const rows = houseRows(house, daily), y = yearOf(f, ticker, rows, recent), hot = y.list.filter(x => x.insiders || x.house), missing = house.some(x => !x); if (Math.abs(last / y.to.price - 1) < 0.002) y.to.price = last; if (!filed) for (const x of y.list) x.dark = false;
  const line = h('p', { class: 'yread' }), host = h('div'), rest = `${usd(y.from.price)} in the week to ${day(y.from.day)}, ${usd(y.to.price)} in the week to ${day(y.to.day)}: ${percent(y.change)}. Lowest of these weekly prices ${usd(y.low.price)}, highest ${usd(y.high.price)}.`, cuts = (Object.hasOwn(f.s || {}, symbolOf(ticker)) ? f.s[symbolOf(ticker)] : []).map(([d, k]) => ` A step on ${day(d)} was taken out as a ${k}-for-1 share split.`).join('');
  const read = i => { if (i == null) return fill(line, rest); const x = y.list[i]; fill(line, h('b', {}, x.price ? usd(x.price) : 'No price printed'), ` in the week to ${day(x.day)}`, said(x).map(s => [' · ', s])); }; read(null);
  const key = (up, house, text) => h('span', {}, h('svg', { viewBox: '0 0 14 14', width: 14, height: 14, 'aria-hidden': 'true' }, mark(7, 7, 5, up, house)), text), any = k => hot.some(k);
  const legend = h('div', { class: 'legend ykey' }, any(x => x.insiders?.buyers) && key(1, false, 'Insiders bought'), any(x => x.insiders?.sellers) && key(0, false, 'Insiders sold'), any(x => x.house?.bought.length) && key(1, true, 'House members bought'), any(x => x.house?.sold.length) && key(0, true, 'House members sold'), y.list.some(x => x.dark) && h('span', {}, h('i', { class: 'yhk' }), 'Insider trades still missing here'));
  const note = h('p', { class: 'muted small' }, `One closing price a week, the last one it has. ${byDay(f, ticker) ? `They are the daily closes that ${f.source} shows, up to ${day(f.weeks.at(-1))}, with share splits taken out. ` : `They come from lists that the SEC publishes two to five weeks later. Steps that look like a share split are taken out, so a split can be missed and a real fall by half can be hidden.${cuts} `}`, filed && ['Insiders are officers, directors and owners of more than 10%, from the SEC’s quarterly files', f.till ? ` up to ${day(f.till)}` : '', recent?.since && f.till && recent.since > f.till ? ` and from what this site has collected daily since ${day(recent.since)}. The shaded weeks between the two follow with the next quarterly file. ` : '. '], hot.some(x => x.insiders?.set) && 'Not by choice means on a plan set earlier, for taxes, to the company itself, privately to another holder or in a takeover, as far as the filing says. ', hot.some(x => x.insiders && ((x.insiders.buyers && !x.insiders.bought) || (x.insiders.sellers && !x.insiders.sold))) && 'An amount is left out where the price in the filing cannot be right. ', missing ? 'The reports of the House did not load.' : 'House members are shown on the day they traded, which they may report up to 45 days later.');
  const room = t => h('span', { style: 'display:inline-block;min-width:7.5rem' }, t), weeks = hot.length > 0 && h('details', {}, h('summary', {}, `The ${people(hot.length, 'week', 'weeks')} with trades`), dataTable([{ h: 'Week to', v: x => x.day }, { h: 'Price', v: x => x.price || 0, c: x => (x.price ? usd(x.price) : '—'), r: true }, { h: 'Insiders', v: x => (x.insiders ? x.insiders.bought - x.insiders.sold : 0), c: x => room(said({ insiders: x.insiders }).join(', ') || '—') }, { h: 'House members', v: x => (x.house ? x.house.bought.length - x.house.sold.length : 0), c: x => room(x.house ? [x.house.bought.length > 0 && `Bought: ${x.house.bought.join(', ')}`, x.house.sold.length > 0 && `Sold: ${x.house.sold.join(', ')}`].filter(Boolean).join('. ') : '—') }], hot, { sort: 0 }));
  const head = h('h2', { class: 'h3' }), body = h('div', { class: 'stack' }), chips = h('div', { class: 'row' }), what = sends(h('input', { type: 'text', list: 'tlist', autocomplete: 'off', placeholder: 'AMD or Intel', 'aria-label': 'Compare with' })); let beside = [], turn = 0; suggest(what);
  const add = async t => { if (t === ticker || beside.includes(t)) return; if (beside.length >= MOST - 1) return toast(`One chart holds ${MOST} shares. Take one out first.`); const file = await yearFile(t).catch(() => null); if (!yearOf(file, t)) return toast(file ? `There are too few prices of ${t} here.` : 'The prices did not load. Try again in a moment.'); if (beside.includes(t) || beside.length >= MOST - 1) return; beside = [...beside, t]; put(); };
  const put = () => {
    changed(beside); fill(chips, beside.map((t, k) => h('button', { class: 'btn sm', type: 'button', 'aria-label': `Take out ${t}`, onclick: () => { beside = beside.filter(x => x !== t); put(); what.focus(); } }, dot(k + 1), t, ' ×')), INDEX.filter(([t]) => t !== ticker && !beside.includes(t)).map(([t, name]) => h('button', { class: 'btn sm', type: 'button', onclick: () => add(t) }, `+ ${name}`)));
    const no = ++turn; if (!beside.length) { fill(head, hot.length ? 'One year, and who traded it' : 'One year of its price'); fill(body, line, host, legend.childNodes.length > 0 && legend, tools, note, weeks); return chart(host, y, read); }
    Promise.all([ticker, ...beside].map(async t => ({ t, file: await yearFile(t).catch(() => null) }))).then(l => { if (no !== turn) return; const no2 = l.filter(x => !yearOf(x.file, x.t)).map(x => x.t); if (no2.length) { toast(l.some(x => !x.file) ? `The prices of ${no2.join(' and ')} did not load. Try again in a moment.` : `There are no prices here for ${no2.join(' and ')}.`); beside = beside.filter(t => !no2.includes(t)); return put(); } const s = sideBySide(l); if (s) s.daily = l.every(x => byDay(x.file, x.t)); if (s) for (const x of s.lines.slice(1)) x.like = likeness(ticker, l[0].file, x.t, l.find(y => y.t === x.t).file); versus(s); });
  };
  const versus = s => { const typing = document.activeElement === what || !document.activeElement || document.activeElement === document.body; versusNow(s); if (typing && turn > 1) what.focus({ preventScroll: true }); };
  const versusNow = s => {
    fill(head, `One year, next to ${beside.length > 1 ? `${beside.slice(0, -1).join(', ')} and ${beside.at(-1)}` : beside[0]}`); if (!s) return fill(body, h('div', { class: 'note' }, 'These shares have fewer than ten weeks in common.'), tools);
    const line = h('p', { class: 'yread' }), host = h('div'), list = at => s.lines.map((x, k) => [k ? ' · ' : ' ', dot(k), ` ${x.t} `, h('b', {}, percent(x.v[at]))]), low = v => (v == null ? '—' : percent(v));
    fill(body, line, host, tools, dataTable([{ h: 'Share', v: x => x.t, c: x => h('span', { class: 'nowrap' }, dot(s.lines.indexOf(x)), ' ', known(x.t) ? h('a', { href: '#company=' + x.t }, x.t) : x.t) }, { h: 'Change', v: x => x.change, c: x => percent(x.change), r: true }, { h: 'Largest fall', v: x => x.fall, c: x => low(x.fall), r: true }, { h: 'Usual week', v: x => x.week, c: x => (x.week == null ? '—' : `${(x.week * 100).toFixed(1)}%`), r: true }, ...(s.lines.some(x => x.like) ? [{ h: `With ${ticker}`, v: x => (x.t === ticker ? 1 : x.like?.r ?? null), c: x => (x.t === ticker || !x.like ? '—' : h('span', { class: 'nowrap' }, `${Math.abs(x.like.r) < 0.05 ? '0' : x.like.r.toFixed(1).replace('-', '−')}, ${degree(x.like.r)}`)), r: true }] : [])], s.lines, { sort: 1 }),
      h('p', { class: 'muted small' }, `All of them start at zero in the week to ${day(s.days[0])}, the first in which each has a price, and end in the week to ${day(s.days.at(-1))}. The prices are closing prices, one a week, ${s.daily ? `that ${f.source} shows` : 'from daily closes or, for a share that has none here, from the lists of the SEC'}, with share splits taken out. Dividends are left out, so a share that pays a lot did a little better than its line. The largest fall is measured from an earlier high to the lowest week after it. In half of the weeks the price moved by no more than its usual week, up or down.${s.lines.some(x => x.like) ? ` The last column says how alike a share moved with ${ticker}: 1 is always together, 0 is nothing to do with each other, and with one year of prices it can be off by 0.2 either way.` : ''}`));
    tell(`One year, next to ${beside.join(' and ')}. ${s.lines.map(x => `${x.t} ${percent(x.change)}`).join(', ')}.`); race(host, s, i => fill(line, i == null ? `Since the week to ${day(s.days[0])}:` : `In the week to ${day(s.days[i])}:`, list(i ?? s.days.length - 1)));
  };
  const tools = h('div', { class: 'row cmp' }, h('form', { class: 'row', onsubmit: async e => { e.preventDefault(); const q = what.value.trim(); if (!q) return; const t = await find(q); if (!t) return toast(`No listed company matches “${q}”.`); what.value = ''; await add(t); what.focus(); } }, what, h('button', { class: 'btn sm', type: 'submit' }, 'Compare')), chips);
  beside = also.filter(t => t !== ticker).slice(0, MOST - 1); put(); return h('div', { class: 'panel stack yearbox' }, head, body);
}
