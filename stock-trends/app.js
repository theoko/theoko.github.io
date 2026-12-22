import { $, $$, h, fill, tabs, toast, money, compact, pct, getJson } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { dataTable } from '../assets/lib/table.js';
import { lineChart } from '../assets/lib/chart.js';
import { chain } from '../assets/lib/deribit.js';
import { price, greeks, payoff, analyse } from './options.js';

const once = f => { let p; return () => (p ||= f().catch(e => { p = null; throw e; })); };
const index = once(() => loadData('stock-trends/index.json'));
const spin = (host, t) => fill(host, h('div', { class: 'panel row' }, h('span', { class: 'spin' }), t));
const fail = (host, t) => fill(host, h('div', { class: 'note bad' }, t));
const link = (href, t) => h('a', { href, target: '_blank', rel: 'noopener' }, t);
const edgar = u => 'https://www.sec.gov/Archives/edgar/data/' + u.replace(/\/(\d{10})-(\d\d)-(\d{6})\.txt$/, '/$1$2$3/$1-$2-$3-index.htm');
const title = s => (s && s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s\-/&(.'])([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\b(Llc|Llp|Lp|Dc|Inc|Plc|Usa|Ltd|Ii|Iii|Iv|Etf|Nv|Sa|Ag)\b/g, m => (/^(Inc|Ltd)$/.test(m) ? m : m.toUpperCase())) : s || '');
const metric = (k, v, c) => h('div', {}, h('div', { class: 'k' }, k), h('div', { class: 'v ' + (c || '') }, v));
const has = (q, ...f) => !q || q.toLowerCase().split(/\s+/).every(w => f.some(x => String(x || '').toLowerCase().includes(w)));
const debounce = (f, ms = 180) => { let t; return () => { clearTimeout(t); t = setTimeout(f, ms); }; };
const listen = (ids, f) => { const d = debounce(f); for (const i of ids) $(i).addEventListener('input', d); };
const dayFiles = async (kind, n) => { const days = (await index())[kind].slice(0, n), out = await Promise.all(days.map(d => loadData(`stock-trends/${kind}/${d}.json`).then(l => l.map(x => ({ ...x, f: d })), () => null))); const good = out.filter(Boolean); if (!good.length) throw new Error('none'); return { days, rows: good.flat() }; };

// ---------- insiders ----------
let iNo = 0;
async function insiders() {
  const host = $('#iout'), no = ++iNo; if (!host.firstChild) spin(host, 'Loading filings');
  let d; try { d = await dayFiles('insiders', +$('#idays').value); } catch { return fail(host, 'The insider filings did not load. Reload the page to try again.'); } if (no !== iNo) return;
  const q = $('#iq').value.trim(), side = $('#iside').value, min = +$('#imin').value, all = d.rows.filter(r => r.v >= min && has(q, r.t, r.c, r.o)), rows = side === '' ? all : all.filter(r => r.b === +side);
  const buys = all.filter(r => r.b), by = new Map(); for (const r of buys) { const k = r.k || r.c, g = by.get(k) || { t: r.t, c: r.c, who: new Set(), v: 0, last: '' }; g.who.add(r.o); g.v += r.v; if (r.f > g.last) g.last = r.f; by.set(k, g); }
  const groups = [...by.values()].filter(g => g.who.size > 1).sort((a, b) => b.who.size - a.who.size || b.v - a.v).slice(0, 8);
  fill(host, h('div', { class: 'metrics' }, metric('Filed', `${d.days.at(-1)} to ${d.days[0]}`), metric('Purchases', `${buys.length} for ${compact(buys.reduce((s, r) => s + r.v, 0))}`), metric('Sales', `${all.length - buys.length} for ${compact(all.filter(r => !r.b).reduce((s, r) => s + r.v, 0))}`)),
    groups.length > 0 && h('div', { class: 'panel stack' }, h('h3', {}, 'Several insiders buying the same company'), dataTable([{ h: 'Company', v: g => g.c, c: g => [h('strong', {}, g.t || '—'), ' ', title(g.c)] }, { h: 'Insiders', v: g => g.who.size, r: true }, { h: 'Total', v: g => g.v, c: g => money(g.v), r: true }, { h: 'Last filed', v: g => g.last }], groups)),
    dataTable([{ h: 'Filed', v: r => r.f }, { h: 'Company', v: r => r.t || r.c, c: r => h('span', { class: 'wide', style: 'display:inline-block' }, h('strong', {}, r.t || '—'), ' ', title(r.c)) }, { h: 'Insider', v: r => r.o, c: r => h('span', { class: 'wide', style: 'display:inline-block' }, title(r.o), h('br'), h('span', { class: 'muted small' }, r.r)) }, { h: 'Side', v: r => r.b, c: r => h('span', { class: 'tag ' + (r.b ? 'good' : 'bad') }, r.b ? 'Buy' : 'Sell') }, { h: 'Shares', v: r => r.s, c: r => r.s.toLocaleString('en-US'), r: true }, { h: 'Price', v: r => r.p, c: r => money(r.p, 2), r: true }, { h: 'Value', v: r => r.v, c: r => money(r.v), r: true }, { h: 'Plan', v: r => r.x, c: r => (r.x ? '10b5-1' : '') }, { h: 'Filing', v: r => r.u, c: r => link(edgar(r.u), 'Form 4') }], rows, { sort: 6, empty: 'No trade matches these filters.' }),
    h('p', { class: 'muted small' }, 'Open-market trades only: grants, gifts and option exercises are left out, and sales are kept from $100,000 up. A 10b5-1 plan means the trade was scheduled in advance. Very large amounts are often transfers between related holders, which the filing explains.'));
}
listen(['#iq', '#iside', '#imin', '#idays'], insiders);

// ---------- congress ----------
const house = once(() => loadData('stock-trends/congress.json'));
async function congress() {
  const host = $('#cout'); if (!host.firstChild) spin(host, 'Loading reports'); let d; try { d = await house(); } catch { return fail(host, 'The House reports did not load. Reload the page to try again.'); }
  const q = $('#cq').value.trim(), side = $('#cside').value, min = +$('#cmin').value, all = Object.entries(d.filings).flatMap(([id, f]) => f.trades.map(t => ({ ...t, name: f.name, dist: f.district, filed: f.filed, url: `https://disclosures-clerk.house.gov/public_disc/ptr-pdfs/${f.year}/${id}.pdf` })));
  const rows = all.filter(r => (!side || (side === 'Buy' ? r.side === 'Buy' : /sale/i.test(r.side))) && (r.lo || 0) >= min && has(q, r.name, r.ticker, r.asset, r.dist)), scans = Object.entries(d.filings).filter(([, f]) => !f.trades.length);
  const days = r => (r.date && r.filed ? Math.round((Date.parse(r.filed) - Date.parse(r.date)) / 864e5) : null), top = new Map(); for (const r of rows) if (r.ticker) { const g = top.get(r.ticker) || { t: r.ticker, a: r.asset, who: new Set(), b: 0, s: 0 }; g.who.add(r.name); r.side === 'Buy' ? g.b++ : g.s++; top.set(r.ticker, g); }
  const most = [...top.values()].filter(g => g.who.size > 1).sort((a, b) => b.who.size - a.who.size || b.b + b.s - a.b - a.s).slice(0, 8);
  fill(host, h('div', { class: 'metrics' }, metric('Trades shown', rows.length.toLocaleString('en-US')), metric('Members', new Set(rows.map(r => r.name)).size), metric('Bought / sold', `${rows.filter(r => r.side === 'Buy').length} / ${rows.filter(r => /sale/i.test(r.side)).length}`), metric('Filed over 45 days after the trade', rows.filter(r => days(r) > 45).length)),
    most.length > 0 && h('div', { class: 'panel stack' }, h('h3', {}, 'Traded by the most members'), dataTable([{ h: 'Ticker', v: g => g.t, c: g => [h('strong', {}, g.t), ' ', g.a] }, { h: 'Members', v: g => g.who.size, r: true }, { h: 'Buys', v: g => g.b, r: true }, { h: 'Sales', v: g => g.s, r: true }], most)),
    dataTable([{ h: 'Filed', v: r => r.filed }, { h: 'Traded', v: r => r.date }, { h: 'Member', v: r => r.name, c: r => [r.name, h('span', { class: 'muted small' }, ' ' + (r.dist || ''))] }, { h: 'Asset', v: r => r.ticker || r.asset, c: r => h('span', { class: 'wide', style: 'display:inline-block' }, r.ticker && h('strong', {}, r.ticker + ' '), r.asset) }, { h: 'Side', v: r => r.side, c: r => h('span', { class: 'tag ' + (r.side === 'Buy' ? 'good' : /sale/i.test(r.side) ? 'bad' : '') }, r.side) }, { h: 'Amount', v: r => r.lo, c: r => (r.hi && r.hi === r.lo ? money(r.lo) : r.hi ? `${compact(r.lo)} to ${compact(r.hi)}` : r.lo ? `Over ${compact(r.lo)}` : '—'), r: true }, { h: 'Held by', v: r => r.owner }, { h: 'Report', v: r => r.url, c: r => link(r.url, 'PDF') }], rows, { sort: 0, empty: 'No trade matches these filters.' }),
    h('p', { class: 'muted small' }, `House of Representatives only, last 120 days. The Senate site asks each visitor to accept its terms, so it is not collected. ${scans.length ? `${scans.length} reports are scans or have no readable table: open the PDF on the Clerk's site.` : ''} The law forbids using these reports for commercial purposes, other than news, or to judge anyone's credit.`));
}
listen(['#cq', '#cside', '#cmin'], congress);

// ---------- contracts (live) ----------
const AG = ['Department of Defense', 'Department of Energy', 'Department of Health and Human Services', 'Department of Homeland Security', 'Department of Veterans Affairs', 'National Aeronautics and Space Administration', 'General Services Administration', 'Department of Transportation', 'Department of State', 'Department of the Treasury']; for (const a of AG) $('#kag').append(h('option', {}, a));
let kLoaded = false;
async function contracts(e) {
  e?.preventDefault(); kLoaded = true; const host = $('#kout'); spin(host, 'Searching USAspending'); const day = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10), q = $('#kq').value.trim(), ag = $('#kag').value;
  const filters = { award_type_codes: ['A', 'B', 'C', 'D'], time_period: [{ start_date: day(+$('#kdays').value), end_date: day(0) }], ...(q.length > 2 && { recipient_search_text: [q] }), ...(ag && { agencies: [{ type: 'awarding', tier: 'toptier', name: ag }] }) };
  try {
    const j = await getJson('https://api.usaspending.gov/api/v2/search/spending_by_award/', { method: 'POST', headers: { 'content-type': 'application/json' }, timeout: 45000, body: JSON.stringify({ filters, fields: ['Award ID', 'Recipient Name', 'Award Amount', 'Description', 'Start Date', 'End Date', 'Awarding Agency', 'generated_internal_id'], sort: 'Award Amount', order: 'desc', limit: 100, page: 1 }) });
    fill(host, dataTable([{ h: 'Recipient', v: r => r['Recipient Name'], c: r => h('span', { class: 'wide', style: 'display:inline-block' }, title(r['Recipient Name'])) }, { h: 'Award total', v: r => r['Award Amount'], c: r => compact(r['Award Amount'] || 0), r: true }, { h: 'Agency', v: r => r['Awarding Agency'], c: r => h('span', { class: 'wide', style: 'display:inline-block' }, r['Awarding Agency']) }, { h: 'What for', v: r => r.Description, c: r => h('span', { class: 'wide small', style: 'display:inline-block' }, (r.Description || '').toLowerCase().replace(/^./, c => c.toUpperCase()).slice(0, 180)) }, { h: 'Start date', v: r => r['Start Date'] }, { h: 'Award', v: r => r['Award ID'], c: r => link('https://www.usaspending.gov/award/' + encodeURIComponent(r.generated_internal_id), 'Open') }], j.results || [], { sort: 1, empty: 'No contract matches. Try a longer period or part of the name.' }), h('p', { class: 'muted small' }, 'The 100 largest contracts with activity in the period. The amount is the total over the life of the contract, not the spending in the period.'));
  } catch { fail(host, 'USAspending did not answer. Wait a moment and search again.'); }
}
$('#kform').onsubmit = contracts;

// ---------- lobbying ----------
const lda = once(() => loadData('stock-trends/lobbying.json'));
async function lobbying() {
  const host = $('#lout'); if (!host.firstChild) spin(host, 'Loading filings'); let d; try { d = await lda(); } catch { return fail(host, 'The lobbying filings did not load. Reload the page to try again.'); }
  const q = $('#lq').value.trim(), min = +$('#lmin').value, rows = d.filings.filter(r => (min < 0 || (r.amount || 0) >= min) && has(q, r.client, r.firm, r.issues.join(' '), r.about));
  fill(host, h('p', { class: 'muted small' }, `${rows.length} of the latest ${d.filings.length} filings, updated ${d.updated}.`), dataTable([{ h: 'Posted', v: r => r.posted }, { h: 'Client', v: r => r.client, c: r => h('span', { class: 'wide', style: 'display:inline-block' }, title(r.client), h('br'), h('span', { class: 'muted small' }, r.firm === r.client ? 'In-house' : title(r.firm))) }, { h: 'Amount', v: r => r.amount, c: r => (r.amount == null ? '—' : money(r.amount)), r: true }, { h: 'Issues', v: r => r.issues.join(), c: r => h('span', { class: 'wide small', style: 'display:inline-block' }, r.issues.slice(0, 3).join(', '), r.about && h('span', { class: 'muted' }, ' · ' + r.about.slice(0, 150))) }, { h: 'Filing', v: r => r.type, c: r => (r.url ? link(r.url, r.type || 'Open') : r.type) }], rows, { sort: 0, empty: 'No filing matches.' }));
}
listen(['#lq', '#lmin'], lobbying);

// ---------- holders ----------
const holdersAll = once(() => dayFiles('holders', 60));
async function holders() {
  const host = $('#hout'); if (!host.firstChild) spin(host, 'Loading filings'); let d; try { d = await holdersAll(); } catch { return fail(host, 'The holder filings did not load. Reload the page to try again.'); }
  const q = $('#hq').value.trim(), f = $('#hform').value, rows = d.rows.filter(r => (!f || r.form.startsWith(f)) && has(q, r.company, r.holder));
  fill(host, dataTable([{ h: 'Filed', v: r => r.f }, { h: 'Company', v: r => r.company, c: r => h('span', { class: 'wide', style: 'display:inline-block' }, title(r.company)) }, { h: 'Holder', v: r => r.holder, c: r => h('span', { class: 'wide', style: 'display:inline-block' }, title(r.holder) || 'Named in the filing') }, { h: 'Owns', v: r => r.pct, c: r => (r.pct == null ? '—' : r.pct.toFixed(1) + '%'), r: true }, { h: 'Shares', v: r => r.shares, c: r => (r.shares == null ? '—' : r.shares.toLocaleString('en-US')), r: true }, { h: 'Filing', v: r => r.form, c: r => link(edgar(r.u), r.form) }], rows, { sort: 0, empty: 'No filing matches.' }), h('p', { class: 'muted small' }, 'Anyone who passes 5% of a listed company has to file. 13D/A marks a change to an earlier 13D. Changes to 13G filings are left out.'));
}
listen(['#hq', '#hform'], holders);

// ---------- company ----------
const tick = once(() => loadData('stock-trends/tickers.json'));
$('#tq').addEventListener('input', debounce(async () => { const q = $('#tq').value.trim().toUpperCase(); if (!q) return; try { const l = await tick(); fill($('#tlist'), l.filter(x => x[0].startsWith(q) || x[2].toUpperCase().includes(q)).slice(0, 12).map(x => h('option', { value: x[0] }, x[2]))); } catch { /* the lookup itself reports it */ } }));
async function company(e) {
  e?.preventDefault(); const host = $('#tout'), q = $('#tq').value.trim().toUpperCase(); if (!q) return; spin(host, 'Asking SEC EDGAR');
  try {
    const l = await tick(), m = l.find(x => x[0] === q) || l.find(x => x[2].toUpperCase().startsWith(q)) || l.find(x => x[2].toUpperCase().includes(q)); if (!m) return fail(host, `No listed company matches “${$('#tq').value.trim()}”.`);
    const s = await getJson(`https://data.sec.gov/submissions/CIK${String(m[1]).padStart(10, '0')}.json`), R = s.filings.recent, f = $('#tform2').value, re = f && new RegExp(f), rows = R.form.map((x, i) => ({ form: x, date: R.filingDate[i], what: R.primaryDocDescription[i], items: R.items[i], acc: R.accessionNumber[i], doc: R.primaryDocument[i] })).filter(r => !re || re.test(r.form));
    const [ins, con] = await Promise.all([dayFiles('insiders', 60).then(d => d.rows.filter(r => r.k === m[1]), () => []), house().then(d => Object.values(d.filings).flatMap(x => x.trades.filter(t => t.ticker === m[0]).map(t => x.name)), () => [])]);
    fill(host, h('div', {}, h('h2', {}, s.name), h('p', { class: 'muted' }, [s.tickers?.join(', '), s.exchanges?.filter(Boolean)[0], s.sicDescription].filter(Boolean).join(' · '))), h('div', { class: 'metrics' }, metric('Insider purchases here', ins.filter(r => r.b).length), metric('Insider sales here', ins.filter(r => !r.b).length), metric('House members who traded it', new Set(con).size), metric('Filings shown', rows.length)),
      dataTable([{ h: 'Filed', v: r => r.date }, { h: 'Form', v: r => r.form, c: r => link(`https://www.sec.gov/Archives/edgar/data/${m[1]}/${r.acc.replace(/-/g, '')}/${r.doc || ''}`, r.form) }, { h: 'About', v: r => r.what, c: r => (r.what && r.what !== r.form ? r.what : '') }, { h: '8-K items', v: r => r.items }], rows, { sort: 0, empty: 'No filing of that kind.' }));
  } catch { fail(host, 'SEC EDGAR did not answer. Wait a moment and try again.'); }
}
$('#tform').onsubmit = company; $('#tform2').onchange = () => $('#tq').value && company();

// ---------- options ----------
let legs = [], live = null; const n = id => +$(id).value;
const mkt = () => ({ S: n('#oS'), T: n('#oT') / 365, iv: n('#oV') / 100, r: n('#oR') / 100 });
const nearK = x => { if (live) { const ks = live.now.map(r => r.K); return ks.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a), ks[0]); } const step = x >= 1000 ? 25 : x >= 200 ? 5 : x >= 25 ? 1 : 0.5; return Math.round(x / step) * step; };
const quote = l => { const m = mkt(); if (l.type === 'stock') return m.S; const q = live?.now.find(r => r.K === l.K && r.type === l.type); if (q) { const v = l.side > 0 ? q.ask ?? q.mark : q.bid ?? q.mark; return +v.toFixed(2); } return +price({ ...m, type: l.type, K: l.K }).toFixed(2); };
const L = (type, side, K, qty = 1) => { const l = { type, side, K: type === 'stock' ? 0 : nearK(K), qty, premium: 0 }; l.premium = quote(l); return l; };
function preset() {
  const { S, iv, T } = mkt(), sd = S * iv * Math.sqrt(T || 1 / 365), P = { csp: () => [L('put', -1, S - sd * .7)], cc: () => [L('stock', 1, 0), L('call', -1, S + sd * .7)], bps: () => [L('put', -1, S - sd * .7), L('put', 1, S - sd * 1.3)], bcs: () => [L('call', -1, S + sd * .7), L('call', 1, S + sd * 1.3)], ic: () => [L('put', 1, S - sd * 1.6), L('put', -1, S - sd), L('call', -1, S + sd), L('call', 1, S + sd * 1.6)], call: () => [L('call', 1, S)], put: () => [L('put', 1, S)], strad: () => [L('call', 1, S), L('put', 1, S)] };
  legs = P[$('#preset').value](); drawLegs();
}
function drawLegs() {
  fill($('#legs'), legs.map((l, i) => { const inp = (k, lab, extra = {}) => h('label', { class: 'f' }, lab, h('input', { type: 'number', step: 'any', min: 0, value: l[k], oninput: e => { l[k] = +e.target.value; calc(); }, ...extra }));
    return h('div', { class: 'leg' }, h('label', { class: 'f' }, 'Side', h('select', { onchange: e => { l.side = +e.target.value; calc(); } }, h('option', { value: 1, selected: l.side > 0 }, 'Buy'), h('option', { value: -1, selected: l.side < 0 }, 'Sell'))), h('label', { class: 'f' }, 'Type', h('select', { onchange: e => { l.type = e.target.value; if (l.type !== 'stock' && !l.K) l.K = nearK(mkt().S); l.premium = quote(l); drawLegs(); } }, ['call', 'put', 'stock'].map(t => h('option', { value: t, selected: l.type === t }, t === 'stock' ? 'Shares' : t[0].toUpperCase() + t.slice(1))))), l.type === 'stock' ? h('span') : inp('K', 'Strike'), inp('premium', 'Price'), inp('qty', 'Qty'), h('button', { class: 'btn sm', 'aria-label': 'Remove leg', onclick: () => { legs.splice(i, 1); drawLegs(); } }, '×')); }));
  calc();
}
function calc() {
  const host = $('#oout'), m = mkt(), size = n('#oM'); if (!(m.S > 0) || !(m.T > 0) || !(m.iv > 0) || !(size > 0) || !legs.length || legs.some(l => l.type !== 'stock' && !(l.K > 0))) return fill(host, h('div', { class: 'panel empty' }, 'Fill in the price, days, volatility and at least one leg.'));
  const a = analyse(legs, { ...m, size }), sd = m.iv * Math.sqrt(m.T), lo = m.S * Math.exp(-3 * sd), hi = m.S * Math.exp(3 * sd), xs = Array.from({ length: 121 }, (_, i) => lo + (hi - lo) * i / 120), chart = h('div'), g = legs.reduce((t, l) => { const x = greeks({ ...m, type: l.type, K: l.K }); for (const k in t) t[k] += x[k] * l.side * l.qty * size; return t; }, { delta: 0, theta: 0, vega: 0 });
  const d = m.S >= 1000 ? 0 : 2; fill(host, h('div', { class: 'metrics' }, metric('Probability of profit', pct(a.pop)), metric(a.cost >= 0 ? 'You pay' : 'You receive', money(Math.abs(a.cost))), metric('Most you can make', a.max === Infinity ? 'No limit' : money(a.max)), metric('Most you can lose', a.min === -Infinity ? 'No limit' : money(-Math.min(0, a.min)), 'bad'), metric('Average result', money(a.ev, 0), Math.abs(a.ev) < 0.5 ? '' : a.ev > 0 ? 'good' : 'bad'), metric(a.breakevens.length > 1 ? 'Breakevens' : 'Breakeven', a.breakevens.map(x => money(x, d)).join(' and ') || '—'), metric('Delta', g.delta.toFixed(2)), metric('Gain or loss per day', money(g.theta, 2))), h('div', { class: 'panel stack' }, h('h3', {}, 'Profit or loss at expiration'), chart), h('p', { class: 'muted small' }, 'Assumes the price at expiration is lognormal with the volatility you entered and grows at the interest rate. Fees, early assignment and volatility skew are not included.'));
  lineChart(chart, { values: xs.map(s => payoff(legs, s) * size), labels: xs.map(s => money(s, d)), label: 'Profit or loss at expiration by price', fmt: v => money(v), zero: true });
}
for (const id of ['#oS', '#oT', '#oV', '#oR', '#oM']) $(id).addEventListener('input', () => { if (id !== '#oM' && live) { live = null; $('#expBox').hidden = true; $('#liveNote').textContent = 'You changed the market, so live prices are off.'; } calc(); });
$('#preset').onchange = preset; $('#addLeg').onclick = () => { legs.push(L('call', 1, mkt().S)); drawLegs(); }; $('#fair').onclick = () => { for (const l of legs) l.premium = l.type === 'stock' ? mkt().S : +price({ ...mkt(), type: l.type, K: l.K }).toFixed(2); drawLegs(); };
function useExpiry() { const x = +$('#exp').value; live.now = live.rows.filter(r => r.expiry === x); const atm = live.now.filter(r => r.iv).sort((a, b) => Math.abs(a.K - live.spot) - Math.abs(b.K - live.spot))[0]; $('#oS').value = live.now[0].F.toFixed(0); $('#oT').value = +((x - Date.now()) / 864e5).toFixed(3); $('#oV').value = atm ? (atm.iv * 100).toFixed(1) : 50; $('#oR').value = 0; $('#oM').value = 1; preset(); }
for (const b of $$('[data-live]')) b.onclick = async () => { const cur = b.dataset.live; b.disabled = true; $('#liveNote').textContent = 'Loading from Deribit…'; try { live = { ...(await chain(cur)), now: [] }; const ex = [...new Set(live.rows.map(r => r.expiry))].sort((a, z) => a - z); fill($('#exp'), ex.map(x => h('option', { value: x }, new Date(x).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })))); const pick = ex.find(x => x - Date.now() > 20 * 864e5) || ex[0]; $('#exp').value = pick; $('#expBox').hidden = false; useExpiry(); $('#liveNote').textContent = `${cur} at ${money(live.spot)}, ${new Date(live.at).toLocaleTimeString()}. Buys use the ask, sells use the bid.`; } catch { live = null; $('#expBox').hidden = true; $('#liveNote').textContent = 'Deribit did not answer. Try again, or type the numbers.'; toast('Live options did not load.'); } b.disabled = false; };
$('#exp').onchange = useExpiry;

index().then(i => { $('#fresh').textContent = `Filings collected ${new Date(i.updated).toLocaleString('en-US', { month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}. Contracts, company filings and crypto options are live.`; }, () => {});
preset();
tabs($('.tabs'), id => ({ insiders, congress, lobbying, holders, contracts: () => kLoaded || contracts() })[id]?.());
