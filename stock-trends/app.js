import { $, $$, h, fill, toast, money, compact, pct, getJson, download } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js';
import { dataTable } from '../assets/lib/table.js';
import { lineChart } from '../assets/lib/chart.js';
import { chain } from '../assets/lib/deribit.js';
import { price, greeks, payoff, analyse } from './options.js';
import { market } from './live.js';
import { backtest } from './backtest-page.js';
import { puts } from './puts-page.js';
import { funds, ownersOf } from './funds-page.js';
import { edgar, title } from './daily.js';
import { dayList, dayPage } from './day-page.js';
import { agents, verdict, counted, buysByCompany, leaning, holding, together, indexReturn } from './market.js';

const once = f => { let p; return () => (p ||= f().catch(e => { p = null; throw e; })); };
const index = once(() => loadData('stock-trends/index.json'));
const spin = (host, t) => fill(host, h('div', { class: 'panel row' }, h('span', { class: 'spin' }), t));
const fail = (host, t) => fill(host, h('div', { class: 'note bad' }, t));
const link = (href, t) => h('a', { href, target: '_blank', rel: 'noopener' }, t);
const metric = (k, v, c) => h('div', {}, h('div', { class: 'k' }, k), h('div', { class: 'v ' + (c || '') }, v));
const has = (q, ...f) => !q || q.toLowerCase().split(/\s+/).every(w => f.some(x => String(x || '').toLowerCase().includes(w)));
const debounce = (f, ms = 180) => { let t; return () => { clearTimeout(t); t = setTimeout(f, ms); }; };
const listen = (ids, f) => { const d = debounce(f); for (const i of ids) $(i).addEventListener('input', d); };
const highs = once(() => loadData('stock-trends/highs.json').catch(() => ({})));
const dayFiles = async (kind, n) => { const days = (await index())[kind].slice(0, n), out = await Promise.all(days.map(d => loadData(`stock-trends/${kind}/${d}.json`).then(l => l.map(x => ({ ...x, f: d })), () => null))); const good = out.filter(Boolean); if (!good.length) throw new Error('none'); if (kind !== 'insiders') return { days, rows: good.flat() }; const H = await highs(), split = good.map(l => counted(l, H)), of = k => split.flatMap(x => x[k]); return { days, rows: of('rows'), moved: of('moved'), twice: of('twice'), odd: of('odd') }; };

/** Cards that grow on request. */
function more(list, step, card) { let n = step; const grid = h('div', { class: 'cards' }), btn = h('button', { class: 'btn', type: 'button', onclick: () => { n += step * 2; draw(); } }), box = h('div', { class: 'stack' }, grid, h('div', { class: 'row' }, btn)); const draw = () => { fill(grid, list.slice(0, n).map(card)); btn.hidden = list.length <= n; btn.textContent = `Show more (${(list.length - n).toLocaleString('en-US')} left)`; }; draw(); return box; }
const sym = (t, c) => h('a', { class: 'symbol', href: '#company=' + encodeURIComponent(t || c) }, t || title(c)), cents = v => money(v, v < 1000 ? 2 : 0);
const RISKS = [[0.98, 'Closer', 'warn'], [0.95, 'Middle', ''], [0.9, 'Safer', 'good']];
function buyCard(g, extra) {
  return h('article', { class: 'card' }, h('div', { class: 'card-header' }, h('div', {}, sym(g.t, g.c), h('p', {}, title(g.c))), h('div', { class: 'price-info' }, h('b', {}, compact(g.v)), h('small', {}, `at ${cents(g.p)}`))),
    h('div', { class: 'card-body' }, g.who.slice(0, 3).map(w => h('div', { class: 'who' }, h('span', {}, title(w.o), h('small', {}, w.r || 'Insider')), h('span', {}, compact(w.v)))), g.who.length > 3 && h('div', { class: 'muted small' }, `and ${g.who.length - 3} more`), h('div', { class: 'grow' }),
      g.t && h('div', {}, h('div', { class: 'muted small', style: 'margin-bottom:6px' }, 'Price a put under what they paid'), h('div', { class: 'risk' }, RISKS.map(([k, name, c]) => h('a', { href: `#options=${g.p.toFixed(2)},${(g.p * k).toFixed(2)}`, title: `Sell a put ${Math.round(100 - k * 100)}% below the insider price` }, h('b', {}, cents(g.p * k)), h('small', { class: c }, `${name}, -${Math.round(100 - k * 100)}%`))))),
      h('div', { class: 'card-foot' }, h('span', { class: 'muted small' }, `Filed ${g.last}`), extra || link(edgar(g.rows[0].u), 'Form 4'))));
}

// ---------- insiders ----------
let iNo = 0;
/** What does not count, and why, with the filings behind it. */
function leftOut({ moved, twice, odd }) {
  const list = l => l.slice(0, 12).map((r, i) => [i > 0 && ', ', link(edgar(r.u), `${r.t || title(r.c)} ${compact(r.v)}`)]), row = (l, text) => l.length > 0 && h('li', {}, h('b', {}, `${l.length} ${l.length === 1 ? 'trade' : 'trades'}`), ` ${text} `, list([...l].sort((a, b) => b.v - a.v)), l.length > 12 && `, and ${l.length - 12} more`, '.');
  return moved.length + twice.length + odd.length > 0 && h('details', { class: 'panel left-out' }, h('summary', {}, `${moved.length + twice.length + odd.length} trades in these filings do not count here`), h('ul', { class: 'small muted' }, row(odd, 'at a price the listed share did not have. It is another class of share or a mistake of the filer.'), row(twice, 'reported again by another holder of the same shares. The first report counts.'), row(moved, 'where one filing reports the same shares as sold and as bought, at one price. Such shares usually move inside a family or a fund.')));
}
async function insiders() {
  const host = $('#iout'), no = ++iNo; if (!host.firstChild) spin(host, 'Loading filings');
  let d; try { d = await dayFiles('insiders', +$('#idays').value); } catch { return fail(host, 'The insider filings did not load. Reload the page to try again.'); } if (no !== iNo) return;
  const q = $('#iq').value.trim(), side = $('#iside').value, min = +$('#imin').value, all = d.rows.filter(r => r.v >= min && has(q, r.t, r.c, r.o)), rows = side === '' ? all : all.filter(r => r.b === +side);
  const buys = all.filter(r => r.b), groups = buysByCompany(all);
  fill(host, h('div', { class: 'metrics' }, metric('Filed', `${day0(d.days.at(-1))} to ${day0(d.days[0])}`), metric('Purchases', `${buys.length} for ${compact(buys.reduce((s, r) => s + r.v, 0))}`), metric('Sales', `${all.length - buys.length} for ${compact(all.filter(r => !r.b).reduce((s, r) => s + r.v, 0))}`), metric('Companies with several buyers', groups.filter(g => g.who.length > 1).length)),
    side !== '0' && groups.length > 0 && more(groups, 9, g => buyCard(g)), side !== '0' && groups.length > 0 && h('h2', {}, 'Every trade'),
    dataTable([{ h: 'Filed', v: r => r.f }, { h: 'Company', v: r => r.t || r.c, c: r => h('span', { class: 'wide', style: 'display:inline-block' }, h('strong', {}, r.t || '—'), ' ', title(r.c)) }, { h: 'Insider', v: r => r.o, c: r => h('span', { class: 'wide', style: 'display:inline-block' }, title(r.o), h('br'), h('span', { class: 'muted small' }, r.r)) }, { h: 'Side', v: r => r.b, c: r => h('span', { class: 'tag ' + (r.b ? 'good' : 'bad') }, r.b ? 'Buy' : 'Sell') }, { h: 'Shares', v: r => r.s, c: r => r.s.toLocaleString('en-US'), r: true }, { h: 'Price', v: r => r.p, c: r => money(r.p, 2), r: true }, { h: 'Value', v: r => r.v, c: r => money(r.v), r: true }, { h: 'Plan', v: r => r.x, c: r => (r.x ? '10b5-1' : '') }, { h: 'Filing', v: r => r.u, c: r => link(edgar(r.u), 'Form 4') }], rows, { sort: 6, empty: 'No trade matches these filters.' }),
    h('p', { class: 'muted small' }, 'Open-market trades only: grants, gifts and option exercises are left out, and sales are kept from $100,000 up. A 10b5-1 plan means the trade was scheduled in advance. Very large amounts are often transfers between related holders, which the filing explains.'), leftOut(d));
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
    most.length > 0 && h('div', { class: 'panel stack' }, h('h3', {}, 'Traded by the most members'), dataTable([{ h: 'Ticker', v: g => g.t, c: g => [h('strong', {}, g.t), ' ', title(g.a)] }, { h: 'Members', v: g => g.who.size, r: true }, { h: 'Buys', v: g => g.b, r: true }, { h: 'Sales', v: g => g.s, r: true }], most)),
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
const holdersAll = once(() => dayFiles('holders', 60)), HOLD = ['shares', 'known', 'five'];
/** Three views of one page: every share, the well-known funds, and who crossed 5%. */
function holders(arg) { const view = HOLD.includes(arg) ? arg : 'shares'; $$('#htabs a').forEach((a, i) => (HOLD[i] === view ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); $('#hfive').hidden = view !== 'five'; $('#fundsOut').hidden = view === 'five'; return view === 'five' ? crossed() : funds($('#fundsOut'), view, { title }); }
async function crossed() {
  const host = $('#hout'); if (!host.firstChild) spin(host, 'Loading filings'); let d; try { d = await holdersAll(); } catch { return fail(host, 'The holder filings did not load. Reload the page to try again.'); }
  const q = $('#hq').value.trim(), f = $('#hform').value, rows = d.rows.filter(r => (!f || r.form.startsWith(f)) && has(q, r.company, r.holder));
  fill(host, dataTable([{ h: 'Filed', v: r => r.f }, { h: 'Company', v: r => r.company, c: r => h('span', { class: 'wide', style: 'display:inline-block' }, title(r.company)) }, { h: 'Holder', v: r => r.holder, c: r => h('span', { class: 'wide', style: 'display:inline-block' }, title(r.holder) || 'Named in the filing') }, { h: 'Owns', v: r => r.pct, c: r => (r.pct == null ? '—' : r.pct.toFixed(1) + '%'), r: true }, { h: 'Shares', v: r => r.shares, c: r => (r.shares == null ? '—' : r.shares.toLocaleString('en-US')), r: true }, { h: 'Filing', v: r => r.form, c: r => link(edgar(r.u), r.form) }], rows, { sort: 0, empty: 'No filing matches.' }), h('p', { class: 'muted small' }, 'Anyone who passes 5% of a listed company has to file. 13D/A marks a change to an earlier 13D. Changes to 13G filings are left out.'));
}
listen(['#hq', '#hform'], crossed);

// ---------- company ----------
const tick = once(() => loadData('stock-trends/tickers.json'));
$('#tq').addEventListener('input', debounce(async () => { const q = $('#tq').value.trim().toUpperCase(); if (!q) return; try { const l = await tick(); fill($('#tlist'), l.filter(x => x[0].startsWith(q) || x[2].toUpperCase().includes(q)).slice(0, 12).map(x => h('option', { value: x[0] }, x[2]))); } catch { /* the lookup itself reports it */ } }));
async function company(e) {
  e?.preventDefault(); const host = $('#tout'), q = $('#tq').value.trim().toUpperCase(); if (!q) return; spin(host, 'Asking SEC EDGAR');
  try {
    const l = await tick(), dash = t => t.replace(/[./]/, '-'), m = l.find(x => x[0] === dash(q)) || l.find(x => x[2].toUpperCase().startsWith(q)) || l.find(x => x[2].toUpperCase().includes(q)); if (!m) return fail(host, `No listed company matches “${$('#tq').value.trim()}”.`);
    const s = await getJson(`https://data.sec.gov/submissions/CIK${String(m[1]).padStart(10, '0')}.json`), R = s.filings.recent, f = $('#tform2').value, re = f && new RegExp(f), rows = R.form.map((x, i) => ({ form: x, date: R.filingDate[i], what: R.primaryDocDescription[i], items: R.items[i], acc: R.accessionNumber[i], doc: R.primaryDocument[i] })).filter(r => !re || re.test(r.form));
    const [own, ins, con] = await Promise.all([ownersOf(m[0]), dayFiles('insiders', 60).then(d => d.rows.filter(r => r.k === m[1]), () => []), house().then(d => Object.values(d.filings).flatMap(x => x.trades.filter(t => dash(t.ticker) === m[0]).map(t => x.name)), () => [])]);
    fill(host, h('div', {}, h('h2', {}, s.name), h('p', { class: 'muted' }, [s.tickers?.join(', '), s.exchanges?.filter(Boolean)[0], s.sicDescription].filter(Boolean).join(' · '))), h('div', { class: 'metrics' }, metric('Insider purchases here', ins.filter(r => r.b).length), metric('Insider sales here', ins.filter(r => !r.b).length), metric('House members who traded it', new Set(con).size), metric('Filings shown', rows.length)), own,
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
function putAt(S, K, V, D) { live = null; if (V > 0) $('#oV').value = V; if (D > 0) $('#oT').value = D; $('#expBox').hidden = true; $('#oS').value = S; $('#oM').value = 100; $('#oR').value = 4; $('#preset').value = 'csp'; legs = [{ type: 'put', side: -1, K, qty: 1, premium: 0 }]; legs[0].premium = quote(legs[0]); drawLegs(); $('#liveNote').textContent = 'The price here is what the insiders paid. ' + (V > 0 ? 'The volatility is how much the share moved in the last year. ' : '') + 'Type the price of today, and the volatility and premium that your broker shows.'; }
$('#preset').onchange = preset; $('#addLeg').onclick = () => { legs.push(L('call', 1, mkt().S)); drawLegs(); }; $('#fair').onclick = () => { for (const l of legs) l.premium = l.type === 'stock' ? mkt().S : +price({ ...mkt(), type: l.type, K: l.K }).toFixed(2); drawLegs(); };
function useExpiry() { const x = +$('#exp').value; live.now = live.rows.filter(r => r.expiry === x); const atm = live.now.filter(r => r.iv).sort((a, b) => Math.abs(a.K - live.spot) - Math.abs(b.K - live.spot))[0]; $('#oS').value = live.now[0].F.toFixed(0); $('#oT').value = +((x - Date.now()) / 864e5).toFixed(3); $('#oV').value = atm ? (atm.iv * 100).toFixed(1) : 50; $('#oR').value = 0; $('#oM').value = 1; preset(); }
for (const b of $$('[data-live]')) b.onclick = async () => { const cur = b.dataset.live; b.disabled = true; $('#liveNote').textContent = 'Loading from Deribit…'; try { live = { ...(await chain(cur)), now: [] }; const ex = [...new Set(live.rows.map(r => r.expiry))].sort((a, z) => a - z); fill($('#exp'), ex.map(x => h('option', { value: x }, new Date(x).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })))); const pick = ex.find(x => x - Date.now() > 20 * 864e5) || ex[0]; $('#exp').value = pick; $('#expBox').hidden = false; useExpiry(); $('#liveNote').textContent = `${cur} at ${money(live.spot)}, ${new Date(live.at).toLocaleTimeString()}. Buys use the ask, sells use the bid.`; } catch { live = null; $('#expBox').hidden = true; $('#liveNote').textContent = 'Deribit did not answer. Try again, or type the numbers.'; toast('Live options did not load.'); } b.disabled = false; };
$('#exp').onchange = useExpiry;

preset();

// ---------- what the market pages share ----------
const day0 = s => new Date(s + 'T12:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), sign = (x, d = 1) => (x > 0 ? '+' : '') + x.toFixed(d), one = x => (x == null ? null : x.toFixed(1)), cap = s => (s ? s[0].toUpperCase() + s.slice(1) : '');
const news = once(() => loadData('stock-trends/news.json')), recent = once(() => dayFiles('insiders', 5));
const trades = d => Object.values(d.filings).flatMap(f => f.trades.map(t => ({ ...t, name: f.name, dist: f.district, filed: f.filed })));
const ok = (p, v = null) => p.catch(() => v);
/** Everything the front pages talk about, gathered once. Whatever fails is left out and named. */
const picture = once(async () => {
  const [m, i, c, n] = await Promise.all([market(), ok(recent()), ok(house()), ok(news())]), buys = i ? i.rows.filter(r => r.b) : [], many = i ? buysByCompany(i.rows).filter(g => g.who.length > 1) : [], C = c ? trades(c) : [], week = C.filter(t => Date.now() - Date.parse(t.filed) < 14 * 864e5);
  const read = { ...m.read, insiders: i?.rows.length ? buys.length / i.rows.length : null }, votes = agents(read); return { m, read, votes, v: verdict(votes), i, buys, many, C, week, n };
});
const tone = (v, ...cuts) => cuts.find(([at]) => v < at)?.[1] || '';
function readings({ m, read }) {
  const f = m.mood?.v, moodTone = f && tone(f.score, [25, 'good'], [45, 'warn'], [55, ''], [75, 'warn'], [101, 'bad']);
  return {
    pulse: [
      f && ['S&P 500', f.sp.at(-1)[1].toLocaleString('en-US', { maximumFractionDigits: 0 }), '', `close of ${day0(f.sp.at(-1)[0])}`],
      f && ['Fear & Greed', Math.round(f.score), moodTone, cap(f.label), f.score], f && ['VIX', one(f.vix), f.vix > 30 ? 'bad' : f.vix > 20 ? 'warn' : f.vix < 15 ? 'good' : '', f.vix > 30 ? 'High fear' : f.vix > 20 ? 'Elevated' : f.vix < 15 ? 'Low, even complacent' : 'Normal'],
      read.rsi != null && ['RSI, 14 days', Math.round(read.rsi), read.rsi < 30 ? 'good' : read.rsi > 70 ? 'bad' : '', read.rsi < 30 ? 'Oversold' : read.rsi > 70 ? 'Overbought' : 'Neutral', read.rsi],
      read.trend != null && ['From its 200-day average', sign(read.trend * 100) + '%', read.trend < -0.1 ? 'bad' : read.trend < 0 ? 'warn' : 'good', read.trend < 0 ? 'Below trend' : 'Above trend'], f && ['Breadth', Math.round(f.breadth), f.breadth < 25 ? 'bad' : f.breadth < 45 ? 'warn' : 'good', 'CNN score, 0 to 100', f.breadth],
      f?.putcall && ['Put to call ratio', f.putcall.toFixed(2), f.putcall > 1 ? 'warn' : '', f.putcall > 1 ? 'More puts than calls' : 'More calls than puts']],
    economy: [
      m.curve && ['10-year minus 2-year', sign(read.curve, 2) + ' pts', read.curve < 0 ? 'bad' : 'good', `${read.curve < 0 ? 'Inverted' : 'Normal'}, ${day0(m.curve.v.day)}`], m.curve && ['10-year Treasury', m.curve.v.ten.toFixed(2) + '%', '', `2-year ${m.curve.v.two.toFixed(2)}%`],
      m.rates && ['Fed funds rate', m.rates.v.effr.toFixed(2) + '%', '', m.rates.v.lo != null ? `target ${m.rates.v.lo} to ${m.rates.v.hi}%` : day0(m.rates.v.day)], f?.spread && ['Junk bond spread', f.spread.toFixed(2) + ' pts', f.credit < 45 ? 'warn' : '', 'yield above safer bonds'],
      m.jobs && ['Unemployment', m.jobs.v.now.toFixed(1) + '%', '', m.jobs.v.month], m.jobs && ['Sahm rule', m.jobs.v.sahm.toFixed(2), m.jobs.v.sahm >= 0.5 ? 'bad' : m.jobs.v.sahm >= 0.3 ? 'warn' : 'good', m.jobs.v.sahm >= 0.5 ? 'Recession signal' : m.jobs.v.sahm >= 0.3 ? 'Warning' : 'No recession signal'],
      m.prices?.v.change != null && ['Inflation, 12 months', (m.prices.v.change * 100).toFixed(1) + '%', m.prices.v.change > 0.04 ? 'bad' : m.prices.v.change > 0.03 ? 'warn' : '', `CPI, ${m.prices.v.month}`]],
    crypto: m.crypto ? [['Bitcoin', money(m.crypto.v.btc, 0), '', 'Deribit index'], ['Crypto Fear & Greed', m.crypto.v.score, tone(m.crypto.v.score, [25, 'good'], [45, 'warn'], [55, ''], [75, 'warn'], [101, 'bad']), m.crypto.v.label, m.crypto.v.score], ['Bitcoin volatility', one(m.crypto.v.dvol), '', 'DVOL, expected over 30 days']] : [] };
}
const cards = l => h('div', { class: 'cy-grid' }, l.filter(Boolean).map(([k, v, c, s, bar]) => h('div', { class: 'cy-card' }, h('div', { class: 'k' }, k), h('div', { class: 'v ' + (c || '') }, v), bar != null && h('div', { class: 'cy-bar ' + (c || 'muted') }, h('i', { style: `width:${Math.max(2, Math.min(100, bar))}%` })), h('div', { class: 's' }, s))));
const WAY = { bullish: ['▲ BULLISH', 'good'], leanUp: ['▲ LEAN BULLISH', 'good'], leanDown: ['▼ LEAN BEARISH', 'bad'], bearish: ['▼ BEARISH', 'bad'], neutral: ['● NEUTRAL', ''] };
function superBlock({ v, votes }, full) {
  const [t, c] = WAY[v.way] || ['NOT ENOUGH ANSWERS', 'muted'];
  return h('div', { class: 'block' }, h('h2', { class: 'sect' }, 'Superintelligence'), h('div', { class: 'msi' }, h('strong', { class: c }, t), h('b', {}, v.conviction + '%'), h('span', {}, `${v.up} for, ${v.down} against, ${v.of - v.up - v.down} neither, of ${v.of} readings`)),
    h('div', { class: 'agents' }, votes.map(a => h('div', { class: 'agent', title: a.rule }, h('b', {}, a.name), h('div', { class: 'pull', role: 'img', 'aria-label': a.vote > 0 ? 'for' : a.vote < 0 ? 'against' : a.vote === 0 ? 'neither' : 'no reading' }, a.vote ? h('i', { class: a.vote > 0 ? 'up' : 'down' }) : null), h('span', {}, a.text, full && h('small', { class: 'muted', style: 'display:block' }, a.rule))))),
    h('p', { class: 'muted small', style: 'margin-top:14px' }, 'Eight readings, one fixed rule each, one vote each. It describes the mood of today. It was never tested as a forecast.', !full && [' ', h('a', { class: 't', href: '#cycle' }, 'The rules')]));
}
const names = g => `${g.t || title(g.c)}, ${g.who.length} insiders for ${compact(g.v)}`;
function sentencesOf(p) {
  const { v, read, m, many, buys, week, i } = p, f = m.mood?.v, out = [];
  if (f) out.push(`Stocks are in ${f.label === 'neutral' ? 'a neutral mood' : f.label} (${Math.round(f.score)} of 100${f.week != null ? `, ${Math.round(f.week)} a week ago` : ''}), with the S&P 500 at ${f.sp.at(-1)[1].toLocaleString('en-US', { maximumFractionDigits: 0 })}${read.trend != null ? `, ${Math.abs(read.trend * 100).toFixed(1)}% ${read.trend < 0 ? 'below' : 'above'} its 200-day average` : ''}, and the VIX at ${one(f.vix)}.`);
  if (m.curve) out.push(`The 10-year Treasury pays ${m.curve.v.ten.toFixed(2)}% and the 2-year ${m.curve.v.two.toFixed(2)}%${m.jobs ? `, and unemployment is ${m.jobs.v.now.toFixed(1)}%` : ''}.`);
  if (i) out.push(`In the last ${i.days.length} trading days insiders reported ${buys.length} purchases for ${compact(buys.reduce((s, r) => s + r.v, 0))}.${many.length ? ` Several bought the same company: ${many.slice(0, 3).map(names).join('; ')}.` : ''}`);
  if (week.length) { const by = new Map(); for (const t of week) if (t.ticker) by.set(t.ticker, (by.get(t.ticker) || new Set()).add(t.name)); const top = [...by].sort((a, b) => b[1].size - a[1].size).slice(0, 3); out.push(`${new Set(week.map(t => t.name)).size} House members reported ${week.length} trades in two weeks${top.length ? `, most of them in ${top.map(([t, w]) => `${t} (${w.size})`).join(', ')}` : ''}.`); }
  if (v.way) out.push(`Read together, ${v.up} of ${v.of} readings speak for stocks and ${v.down} against.`); return out;
}
const head = (x, n = 0) => h('li', {}, h('a', { href: x.url, target: '_blank', rel: 'noopener' }, x.title), h('small', {}, `${x.from}, ${day0(x.at.slice(0, 10))}`), n > 0 && x.text && h('span', { class: 'muted small' }, x.text));
const missing = m => { const n = { mood: 'CNN Fear & Greed', curve: 'Treasury yields', rates: 'the New York Fed', jobs: 'unemployment', prices: 'inflation', futures: 'futures positions', crypto: 'crypto' }, no = Object.keys(n).filter(k => !m[k]), old = Object.keys(n).filter(k => m[k]?.stale); return [no.length && `No answer now from: ${no.map(k => n[k]).join(', ')}.`, old.length && `From an earlier visit: ${old.map(k => n[k]).join(', ')}.`].filter(Boolean).join(' '); };

// ---------- start ----------
const startCards = [['brief', 'Brief', 'One page: the pulse, what eight readings say, the insiders, Congress and the headlines.'], ['insiders', 'Insiders', 'Purchases and sales from SEC Form 4, with puts priced under what the insiders paid.'], ['cycle', 'Cycle', 'Fear & Greed, VIX, yield curve, jobs, credit, futures positions and crypto.'], ['news', 'News', 'The Fed, the SEC and the statistics offices from their own feeds, next to the press.'], ['politics', 'Politics', 'What members of the House bought and sold, and how late they said so.'], ['build', 'Build', 'Pick from the insiders’ purchases, split an amount and follow it against the S&P 500.'], ['puts', 'Puts', 'Puts to sell under what the insiders paid, with the odds from a year of prices.'], ['backtest', 'Backtest', 'Does it pay to buy after the insiders? Years of filings against public closing prices.'], ['options', 'Options', 'The odds, the cost and the worst case of a trade, with live crypto option chains.'], ['company', 'Company', 'Every SEC filing of one company, next to what insiders and House members did.']];
async function start() {
  const host = $('#startOut'); if (host.firstChild) return; const now = h('div', { class: 'hub-now' }, h('div', {}, h('span', { class: 'spin', style: 'display:inline-block;vertical-align:-3px' }), 'Asking the sources')), gist = h('p', { class: 'hub-gist' }), fact = Object.fromEntries(startCards.map(([k]) => [k, h('span', { class: 'fact' })]));
  fill(host, h('header', { class: 'hub-hero' }, h('h1', {}, 'Market Super Intelligence Engine'), h('p', { class: 'hub-intro' }, 'One place for insiders, Congress, the market cycle and the news. Press ', h('kbd', {}, 'B'), ' for the brief, ', h('kbd', {}, 'I'), ' insiders, ', h('kbd', {}, 'Y'), ' cycle, ', h('kbd', {}, 'N'), ' news, ', h('kbd', {}, 'H'), ' to come back here.'), gist, now), h('ul', { class: 'hub-cards' }, startCards.map(([k, t, p]) => h('li', {}, h('a', { class: 'hub-card', href: '#' + k }, h('h2', {}, t), h('p', {}, p, fact[k]), h('span', { class: 'arrow' }, 'Open →'))))));
  const p = await picture(), r = readings(p), item = ([k, v, c]) => h('div', {}, h('span', {}, k), h('b', { class: c }, v)); fill(now, [...r.pulse.slice(0, 5), ...r.economy.slice(0, 1)].filter(Boolean).map(item), h('a', { href: '#brief' }, 'Full brief →')); gist.textContent = sentencesOf(p)[0] || missing(p.m);
  const [t, c] = WAY[p.v.way] || []; if (t) fill(fact.brief, h('b', { class: c }, t), ` ${p.v.conviction}%`); if (p.i) fact.insiders.textContent = `${p.buys.length} purchases in ${p.i.days.length} trading days`; if (p.many.length) fact.build.textContent = `${p.many.length} companies with several buyers now`; if (p.week.length) fact.politics.textContent = `${p.week.length} trades reported in two weeks`; if (p.n) fact.news.textContent = p.n.official[0]?.title || p.n.press[0]?.title || ''; if (p.m.mood) fact.cycle.textContent = `Fear & Greed ${Math.round(p.m.mood.v.score)}, ${p.m.mood.v.label}`;
}

// ---------- brief ----------
async function brief(day) {
  const host = $('#briefOut'); host.hidden = Boolean(day); $('#dayOut').hidden = !day; if (day) return dayPage($('#dayOut'), day); if (host.firstChild) return; spin(host, 'Writing the brief from the sources'); const p = await picture(), r = readings(p), lines = sentencesOf(p), text = [`Super Intelligence Brief, ${new Date().toLocaleString('en-US', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`, '', ...lines, '', ...(p.n ? [...p.n.official.slice(0, 4), ...p.n.press.slice(0, 4)].map(x => `- ${x.title} (${x.from})`) : [])].join('\n').trim();
  const copy = h('button', { class: 'btn', type: 'button', id: 'copyBrief', onclick: () => navigator.clipboard.writeText(text).then(() => toast('The brief is on the clipboard.'), () => download('brief.txt', text)) }, 'Copy the brief'), gone = missing(p.m);
  fill(host, h('div', { class: 'narrow' }, h('header', { class: 'hero' }, h('h1', {}, 'Super Intelligence Brief'), h('p', {}, 'One snapshot: the market, the insiders, Congress and the news.'), h('p', { class: 'small' }, h('span', { class: 'dot' + (gone ? ' old' : '') }), `Read ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}. ${gone}`), h('div', { class: 'row', style: 'margin-top:14px' }, copy, h('span', { class: 'muted small' }, 'or press ', h('kbd', {}, 'C')))),
    h('div', { class: 'block' }, h('h2', { class: 'sect' }, 'Market pulse'), cards(r.pulse), r.economy.some(Boolean) && h('div', { class: 'sub-sect' }, h('h2', { class: 'sect' }, 'Economy'), cards(r.economy))), superBlock(p),
    h('div', { class: 'block' }, h('h2', { class: 'sect' }, 'In words'), h('ul', { class: 'lines' }, lines.map(x => h('li', {}, x)))),
    p.many.length > 0 && h('div', { class: 'block' }, h('h2', { class: 'sect' }, 'Several insiders bought the same company'), h('ul', { class: 'lines' }, p.many.slice(0, 6).map(g => h('li', {}, h('a', { class: 't', href: '#company=' + encodeURIComponent(g.t || g.c) }, g.t || title(g.c)), ` ${title(g.c)}`, h('small', {}, `${g.who.length} insiders, ${compact(g.v)} at ${cents(g.p)} on average, filed by ${g.last}`))))),
    p.n && [p.n.official.length > 0 && h('div', { class: 'block' }, h('h2', { class: 'sect' }, 'Announcements'), h('ul', { class: 'lines' }, p.n.official.slice(0, 6).map(x => head(x)))), p.n.press.length > 0 && h('div', { class: 'block' }, h('h2', { class: 'sect' }, 'Headlines'), h('ul', { class: 'lines' }, p.n.press.slice(0, 6).map(x => head(x))))], dayList(), h('div', { class: 'row' }, h('a', { class: 'btn', href: '#cycle' }, 'Cycle'), h('a', { class: 'btn', href: '#insiders' }, 'Insiders'), h('a', { class: 'btn', href: '#news' }, 'All news'), h('a', { class: 'btn', href: '#build' }, 'Build a position'))));
}

// ---------- cycle ----------
async function cycle() {
  const host = $('#cycleOut'); if (host.firstChild) return; spin(host, 'Asking the sources'); const p = await picture(), r = readings(p), f = p.m.mood?.v, w = p.m.futures?.v, sp = h('div'), fg = h('div'), fu = h('div'), sec = (t, ...x) => h('div', {}, h('h2', { class: 'sect' }, t), x);
  fill(host, h('div', { class: 'narrow' }, h('header', { class: 'hero' }, h('h1', {}, 'Market Cycle'), h('p', {}, 'Where stocks, credit, the economy and the large players stand today. '), h('p', { class: 'small' }, missing(p.m))), superBlock(p, true), sec('Market pulse', cards(r.pulse)), f && h('div', { class: 'grid2' }, h('div', { class: 'block' }, h('h2', { class: 'sect' }, 'S&P 500, one year'), sp), h('div', { class: 'block' }, h('h2', { class: 'sect' }, 'Fear & Greed, one year'), fg)), r.economy.some(Boolean) && sec('Economy and rates', cards(r.economy)),
    w && h('div', { class: 'block' }, h('h2', { class: 'sect' }, 'Who holds S&P 500 futures'), h('p', { class: 'muted small' }, `Contracts bought minus contracts sold in the E-mini, counted by the CFTC on ${day0(w.at(-1).day)}. Dealers usually stand opposite their clients.`), dataTable([{ h: 'Group', v: x => x[0] }, { h: 'Net contracts', v: x => x[1], c: x => h('span', { class: x[1] < 0 ? 'bad' : 'good' }, sign(x[1], 0).replace(/\B(?=(\d{3})+$)/g, ',')), r: true }, { h: 'Of all open contracts', v: x => x[1] / w.at(-1).open, c: x => sign(100 * x[1] / w.at(-1).open) + '%', r: true }, { h: 'Week before', v: x => x[2], c: x => sign(x[2], 0).replace(/\B(?=(\d{3})+$)/g, ','), r: true }], [['Dealers', 'dealer'], ['Asset managers', 'asset'], ['Hedge funds', 'funds']].map(([n, k]) => [n, w.at(-1)[k], w.at(-2)[k]])), h('h3', { style: 'margin:18px 0 6px' }, 'Hedge funds, net contracts over a year'), fu),
    r.crypto.length > 0 && sec('Crypto', cards(r.crypto)), h('p', { class: 'muted small' }, 'Fear & Greed, the VIX, the junk bond spread and breadth come from ', link('https://www.cnn.com/markets/fear-and-greed', 'CNN'), '. Yields come from the Federal Reserve through ', link('https://db.nomics.world/FED/H15', 'DBnomics'), ', the policy rate from the ', link('https://www.newyorkfed.org/markets/reference-rates/effr', 'New York Fed'), ', jobs and prices from the ', link('https://www.bls.gov/', 'BLS'), ', futures from the ', link('https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm', 'CFTC'), '. The original page also showed dealer gamma. Its data may not be published, so it is left out.')));
  if (f) { lineChart(sp, { values: f.sp.map(x => x[1]), labels: f.sp.map(x => day0(x[0])), label: 'S&P 500 over one year', fmt: v => Math.round(v).toLocaleString('en-US'), zero: false, height: 200 }); lineChart(fg, { values: f.past.map(x => x[1]), labels: f.past.map(x => day0(x[0])), label: 'Fear and Greed index over one year', fmt: v => String(Math.round(v)), zero: true, height: 200 }); }
  if (w) lineChart(fu, { values: w.map(x => x.funds), labels: w.map(x => day0(x.day)), label: 'Net position of hedge funds in S&P 500 futures', fmt: v => (Math.abs(v) >= 1000 ? Math.round(v / 1000) + 'K' : String(Math.round(v))), height: 190 });
}

// ---------- news ----------
async function newsPage() {
  const host = $('#nout'); if (!host.firstChild) spin(host, 'Loading headlines'); let d; try { d = await news(); } catch { return fail(host, 'The headlines did not load. Reload the page to try again.'); }
  const q = $('#nq').value.trim(), kind = $('#nkind').value, box = (t, l, n) => h('div', { class: 'block' }, h('h2', { class: 'sect' }, `${t}, ${l.length}`), l.length ? h('ul', { class: 'lines' }, l.slice(0, 60).map(x => head(x, n))) : h('p', { class: 'muted' }, 'Nothing matches.')), pick = l => l.filter(x => has(q, x.title, x.from, x.text));
  fill(host, h('div', { class: kind ? 'stack' : 'grid2', style: 'align-items:start' }, kind !== 'press' && box('Official announcements', pick(d.official), 1), kind !== 'official' && box('The press', pick(d.press), 0)), h('p', { class: 'muted small' }, `Collected ${new Date(d.updated).toLocaleString('en-US', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })}. Announcements come from the feeds of the Federal Reserve, SEC, CFTC, BEA, EIA and European Central Bank. Press headlines come from the GDELT index and link to the paper that wrote them.`));
}
listen(['#nq', '#nkind'], newsPage);

// ---------- sentiment ----------
async function sentiment() {
  const host = $('#sout'); if (!host.firstChild) spin(host, 'Counting who bought and who sold'); let i, c; try { [i, c] = await Promise.all([dayFiles('insiders', 60), house()]); } catch { return fail(host, 'The filings did not load. Reload the page to try again.'); }
  const q = $('#sq').value.trim(), z = $('#srange').value, all = leaning(i.rows, trades(c), +$('#smin').value), zone = x => (x.score > 60 ? 'up' : x.score < 40 ? 'down' : 'mid'), list = all.filter(x => (!z || zone(x) === z) && has(q, x.t, x.c)), T = { up: ['Mostly buying', 'good'], mid: ['Mixed', 'warn'], down: ['Mostly selling', 'bad'] };
  fill(host, h('div', { class: 'metrics' }, metric('Companies', all.length), metric('Mostly buying', all.filter(x => zone(x) === 'up').length, 'good'), metric('Mixed', all.filter(x => zone(x) === 'mid').length, 'warn'), metric('Mostly selling', all.filter(x => zone(x) === 'down').length, 'bad')), list.length ? more(list, 12, x => h('article', { class: 'card' }, h('div', { class: 'card-header' }, h('div', {}, sym(x.t, x.c), h('p', {}, title(x.c))), h('div', { class: 'price-info' }, h('b', { class: T[zone(x)][1] }, Math.round(x.score)), h('small', {}, T[zone(x)][0]))), h('div', { class: 'card-body' }, h('div', { class: 'lean' }, h('i', { style: `flex:${x.score}` }), h('i', { style: `flex:${100 - x.score}` })), h('div', { class: 'legend' }, h('span', {}, `Bought: ${x.insidersUp + x.houseUp}`), h('span', {}, `Sold: ${x.insidersDown + x.houseDown}`)), h('p', { class: 'muted small' }, [(x.insidersUp || x.insidersDown) && `Insiders ${x.insidersUp} to ${x.insidersDown}`, (x.houseUp || x.houseDown) && `House members ${x.houseUp} to ${x.houseDown}`].filter(Boolean).join(', '))))) : h('div', { class: 'panel empty' }, 'No company matches.'),
    h('p', { class: 'muted small' }, `The score is the share of people who bought, out of everyone who reported a trade: insiders since ${i.days.at(-1)} and House members in the last 120 days. Someone who did both counts on both sides. Insiders sell for many reasons, such as taxes, so a low score is common and a high one is rare. The original page scored news articles through a paid service; this one counts filings.`));
}
listen(['#sq', '#srange', '#smin'], sentiment);

// ---------- build and portfolio ----------
const BOOK = 'super-portfolio-v1'; let book = []; try { book = JSON.parse(localStorage.getItem(BOOK)) || []; } catch { /* private window */ }
const save = () => { try { localStorage.setItem(BOOK, JSON.stringify(book)); } catch { toast('This browser does not keep data here, so the position is lost when you close the page.'); } };
const picks = new Map();
async function build() {
  const host = $('#bout'); if (!host.firstChild) spin(host, 'Loading purchases'); let i, c; try { [i, c] = await Promise.all([dayFiles('insiders', 60), ok(house())]); } catch { return fail(host, 'The insider filings did not load. Reload the page to try again.'); }
  const src = $('#bsrc').value, q = $('#bq').value.trim(), members = new Map(); if (c) for (const t of trades(c)) if (t.ticker && t.side === 'Buy') members.set(t.ticker, (members.get(t.ticker) || new Set()).add(t.name)); const held = new Set(book.flatMap(b => b.items.map(x => x.t)));
  const list = buysByCompany(i.rows, 100000).filter(g => g.t && !held.has(g.t) && (src !== 'many' || g.who.length > 1) && (src !== 'both' || members.has(g.t)) && has(q, g.t, g.c));
  fill(host, list.length ? more(list, 12, g => { const box = h('input', { type: 'checkbox', checked: picks.has(g.t), onchange: e => { e.target.checked ? picks.set(g.t, g) : picks.delete(g.t); card.classList.toggle('picked', e.target.checked); bar(); } }), card = buyCard(g, h('label', { class: 'check' }, box, 'Pick')); if (picks.has(g.t)) card.classList.add('picked'); if (members.has(g.t)) $('.card-body', card).prepend(h('div', { class: 'tag good', style: 'width:fit-content' }, `${members.get(g.t).size} House ${members.get(g.t).size === 1 ? 'member' : 'members'} bought it too`)); return card; }) : h('div', { class: 'panel empty' }, src === 'both' ? 'No company was bought by both insiders and House members in these filings.' : 'No company matches.'), h('p', { class: 'muted small' }, 'Purchases over $100,000 on the open market. What you already hold in the portfolio is left out. The price is the average the insiders paid; you can change it in the portfolio.')); bar();
}
function bar() {
  const sum = Math.max(0, +$('#bsum').value || 0), n = picks.size; fill($('#bbar'), h('div', {}, h('small', {}, 'Selected'), h('b', {}, n)), h('div', {}, h('small', {}, 'Investment'), h('b', {}, money(sum))), h('div', {}, h('small', {}, 'Per position'), h('b', {}, money(n ? sum / n : 0))), h('button', { class: 'btn primary', type: 'button', disabled: !n || !sum, onclick: () => { book.unshift({ id: Date.now(), day: new Date().toISOString().slice(0, 10), sum, items: [...picks.values()].map(g => ({ type: 'stock', t: g.t, c: title(g.c), price: +g.p.toFixed(2), now: null })) }); picks.clear(); save(); $('#bout').replaceChildren(); location.hash = 'portfolio'; } }, 'Add to portfolio'));
}
listen(['#bsrc', '#bq'], build); $('#bsum').addEventListener('input', bar);
async function portfolio() {
  const host = $('#pout'); if (!book.length) return fill(host, h('div', { class: 'panel empty' }, h('p', {}, 'You have not built a position yet.'), h('p', { style: 'margin-top:14px' }, h('a', { class: 'btn primary', href: '#build' }, 'Pick from the insiders’ purchases'))));
  const sp = (await market()).mood?.v.sp, P = v => (v == null ? '—' : sign(v * 100) + '%'), C = v => (v == null || Math.abs(v) < 5e-4 ? '' : v > 0 ? 'good' : 'bad');
  fill(host, h('div', { class: 'row between' }, h('p', { class: 'muted small', style: 'max-width:44rem' }, 'Type the price of today next to each company. No free source lets a page without a server read stock prices, so your broker or any quote page has to tell you.'), h('button', { class: 'btn sm', type: 'button', onclick: () => download('portfolio.csv', ['position,company,ticker,entry,now,return', ...book.flatMap(b => b.items.map(x => [b.day, `"${x.c.replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`, x.t, x.price, x.now ?? '', holding(x).ret?.toFixed(4) ?? ''].join(',')))].join('\n'), 'text/csv') }, 'Export CSV')), book.map(b => {
    const top = h('div', { class: 'metrics' }), draw = () => { const r = together(b.items), ix = indexReturn(sp, b.day); fill(top, metric('Invested', money(b.sum)), metric('Worth now', r.known === r.of ? money(b.sum * (1 + r.ret)) : `${r.known} of ${r.of} prices`), metric('Position return', P(r.ret), C(r.ret)), metric('S&P 500 since then', P(ix), C(ix)), metric('Against the S&P 500', r.ret == null || ix == null ? '—' : P(r.ret - ix), r.ret == null || ix == null ? '' : C(r.ret - ix))); }; draw();
    return h('div', { class: 'block' }, h('div', { class: 'row between', style: 'margin-bottom:14px' }, h('h2', {}, `Position of ${day0(b.day)}`), h('button', { class: 'btn sm danger', type: 'button', onclick: e => { if (e.target.dataset.sure) { book = book.filter(x => x !== b); save(); portfolio(); } else { e.target.dataset.sure = 1; e.target.textContent = 'Press again to remove'; } } }, 'Remove')), top, h('div', { style: 'margin-top:12px' }, b.items.map(x => { const ret = h('b', { class: C(holding(x).ret) }, P(holding(x).ret)), set = (k, v) => { x[k] = v > 0 ? v : k === 'now' ? null : x.price; save(); const y = holding(x).ret; ret.textContent = P(y); ret.className = C(y); draw(); }; return h('div', { class: 'hold' }, h('div', {}, h('a', { class: 't', href: '#company=' + encodeURIComponent(x.t) }, x.t), h('small', {}, x.c)), h('label', { class: 'small muted' }, 'Entry', h('input', { type: 'number', step: 'any', min: 0, value: x.price, oninput: e => set('price', +e.target.value) })), h('label', { class: 'small muted' }, 'Price today', h('input', { type: 'number', step: 'any', min: 0, value: x.now ?? '', placeholder: 'type it', oninput: e => set('now', +e.target.value) })), ret, h('button', { class: 'btn sm', type: 'button', 'aria-label': `Remove ${x.t}`, onclick: () => { b.items = b.items.filter(y => y !== x); if (!b.items.length) book = book.filter(y => y !== b); save(); portfolio(); } }, '×')); })));
  }));
}

// ---------- pages, keys, theme ----------
const PAGES = { start, brief, cycle, news: newsPage, insiders, sentiment, politics: congress, build, portfolio, backtest: () => backtest($('#xout'), { title }), puts: () => puts($('#putsOut'), { title, more, groups: async n => buysByCompany((await dayFiles('insiders', n)).rows) }), options: () => {}, company: () => {}, holders, contracts: () => kLoaded || contracts(), lobbying }, OLD = { congress: 'politics' };
function route(e) {
  let [id, arg] = decodeURIComponent(location.hash.slice(1)).split(/=(.*)/s); id = OLD[id] || id; if (!PAGES[id]) id = 'start'; for (const p of $$('[data-panel]')) p.hidden = p.dataset.panel !== id; for (const a of $$('#links a')) a.getAttribute('href') === '#' + id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  $('#nav').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false'); const on = $('#links [aria-current]'), bar = $('#links'); if (on && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = on.offsetLeft - bar.offsetLeft - 40; document.title = `${id === 'start' ? 'Market Super Intelligence Engine' : on?.firstChild.textContent.trim() || 'Stock Trends'} · Stock Trends`; if (e) scrollTo(0, 0);
  PAGES[id](arg); if (id === 'company' && arg) { $('#tq').value = arg; company(); } if (id === 'options' && arg) { const [S, K, V, D] = arg.split(',').map(Number); if (S > 0 && K > 0) putAt(S, K, V, D); }
}
addEventListener('hashchange', route); $('#burger').onclick = () => $('#burger').setAttribute('aria-expanded', $('#nav').classList.toggle('open'));
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; const to = { h: 'start', b: 'brief', y: 'cycle', n: 'news', i: 'insiders', p: 'portfolio' }[e.key.toLowerCase()]; if (to) location.hash = to; else if (e.key.toLowerCase() === 'c' && location.hash === '#brief') $('#copyBrief')?.click(); });
const theme = on => { document.documentElement.dataset.theme = on ? 'light' : 'dark'; $('#theme').textContent = on ? 'Dark' : 'Light'; $('#theme').setAttribute('aria-label', on ? 'Switch to the dark theme' : 'Switch to the light theme'); }; theme(document.documentElement.dataset.theme === 'light'); $('#theme').onclick = () => { const on = document.documentElement.dataset.theme !== 'light'; theme(on); try { localStorage.setItem('super-theme', on ? 'light' : 'dark'); } catch { /* private window: lasts for this page */ } };
index().then(i => { $('#fresh').textContent = `Filings collected ${new Date(i.updated).toLocaleString('en-US', { month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}. Contracts, company filings, market readings and crypto options are live.`; }, () => {});
route();
