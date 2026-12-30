// Parsers for the public filings behind Stock Trends. Pure functions, shared by the collector and the tests.
import { blockOr, wayOf } from './deals.js'; import { justReceived, soldBy, withPlan } from './sales.js';
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', reg: '®', trade: '™', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
export const unescapeXml = s => String(s).replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => { try { return e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e.toLowerCase()] ?? m; } catch { return m; } });
const blocks = (x, tag) => [...x.matchAll(new RegExp(`<(?:\\w+:)?${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</(?:\\w+:)?${tag}>`, 'g'))].map(m => m[1]);
/** Text of the first <tag>; EDGAR wraps most ownership fields in <value>. */
export const tag = (x, t) => { const b = blocks(x, t)[0]; if (b == null) return null; const v = blocks(b, 'value')[0] ?? b; const s = unescapeXml(v.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim(); return s || null; };
const num = s => { const n = parseFloat(String(s ?? '').replace(/[,$%]/g, '')); return Number.isFinite(n) ? n : null; };
const truthy = s => /^(1|true|y)/i.test(s || '');
const iso = s => { const t = String(s || ''); let m = t.match(/^(\d{4})-?(\d\d)-?(\d\d)/); if (m) return `${m[1]}-${m[2]}-${m[3]}`; m = t.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/); return m ? `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}` : null; };

/** EDGAR latest-filings Atom: Form 4 only, one row per accession. type=4 is a prefix match, each filing is listed once per filer, and the summary is escaped HTML. The issuer's path is kept when both rows are there. */
export function parseCurrent(xml, want = /^4$/) {
  const seen = new Map();
  for (const raw of blocks(String(xml || ''), 'entry')) {
    const b = unescapeXml(raw), form = (b.match(/<category\b[^>]*\bterm="([^"]+)"/) || [])[1]; if (!want.test(form || '')) continue;
    const href = (b.match(/<link\b[^>]*\bhref="([^"]+)"/) || [])[1] || '', acc = (b.match(/accession-number=(\d{10}-\d\d-\d{6})/) || href.match(/(\d{10}-\d\d-\d{6})/) || [])[1], cik = +((href.match(/\/(?:Archives\/)?edgar\/data\/(\d+)\//) || [])[1] || 0);
    const filed = iso((b.match(/Filed:<\/b>\s*(\d{4}-\d\d-\d\d)/i) || [])[1] || (b.match(/<updated>([^<]+)/) || [])[1]), issuer = /\((Issuer|Subject)\)/.test(b);
    if (!acc || !cik) continue; const prev = seen.get(acc); if (prev && !(issuer && !prev.issuer)) continue;
    seen.set(acc, { form, cik, acc, date: filed, path: `edgar/data/${cik}/${acc}.txt`, issuer });
  }
  return [...seen.values()].map(({ issuer, ...x }) => x);
}

/** EDGAR daily form index: one line per form and entity. */
export function parseFormIndex(text) {
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^(\S.*?)\s{2,}(\S.*?)\s{2,}(\d{1,10})\s+(\d{8}|\d{4}-\d\d-\d\d)\s+(edgar\/\S+)\s*$/);
    if (m) out.push({ form: m[1].trim(), company: m[2].trim(), cik: +m[3], date: iso(m[4]), path: m[5], acc: (m[5].match(/(\d{10}-\d\d-\d{6})/) || [])[1] || m[5] });
  }
  return out;
}

/** What the footnotes at one trade say, without those that explain who holds the shares. */
const notesAt = (t, notes) => [...new Set([...t.replace(/<(postTransactionAmounts|ownershipNature)>[\s\S]*?<\/\1>/g, '').matchAll(/<footnoteId\s+id="([^"]+)"/g)].map(m => m[1]))].map(id => notes.get(id)).filter(Boolean);
/**
 * One Form 4 -> purchases (P) and sales (S), summed per code. Trades that came about in different ways stay apart, and `way` says how, see deals.js and sales.js.
 * Grants, gifts, option exercises and tax withholding are left out, but a sale of shares that an exercise brought on the same day says so.
 */
export function parseForm4(doc) {
  const x = blocks(doc, 'ownershipDocument')[0]; if (!x) return null;
  const owners = blocks(x, 'reportingOwner').map(o => { const rel = blocks(o, 'reportingOwnerRelationship')[0] || ''; return { name: tag(o, 'rptOwnerName'), role: [truthy(tag(rel, 'isOfficer')) && (tag(rel, 'officerTitle') || 'Officer'), truthy(tag(rel, 'isDirector')) && 'Director', truthy(tag(rel, 'isTenPercentOwner')) && '10% owner'].filter(Boolean).join(', ') }; });
  const sum = {}, notes = new Map([...x.matchAll(/<footnote\s+id="([^"]+)"\s*>([\s\S]*?)<\/footnote>/g)].map(m => [m[1], unescapeXml(m[2].replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim()]));
  const plan = truthy(tag(x, 'aff10b5One')), all = blocks(x, 'nonDerivativeTransaction'), sales = all.filter(t => tag(t, 'transactionCode') === 'S'), size = t => ({ d: iso(tag(t, 'transactionDate')), n: num(tag(t, 'transactionShares')) || 0 }), ways = withPlan(sales.map(t => soldBy(notesAt(t, notes))), plan);
  const got = all.map(t => [tag(t, 'transactionCode') + (tag(t, 'transactionAcquiredDisposedCode') || ''), size(t)]).filter(([c]) => /^(?:[MX]A|FD)$/.test(c)).map(([c, x]) => ({ d: x.d, n: c === 'FD' ? -x.n : x.n })), reason = new Map(justReceived(sales.map((t, i) => ({ ...size(t), way: ways[i] })), got).map((w, i) => [sales[i], w]));
  for (const t of all) {
    const code = tag(t, 'transactionCode'); if (code !== 'P' && code !== 'S') continue;
    const sh = num(tag(t, 'transactionShares')), px = num(tag(t, 'transactionPricePerShare')); if (!(sh > 0) || !(px > 0)) continue;
    const way = code === 'P' ? wayOf({ notes: notesAt(t, notes), security: tag(t, 'securityTitle'), held: tag(t, 'natureOfOwnership') }) : reason.get(t), s = sum[code + way] ||= { code, way, shares: 0, value: 0, date: null, after: null, prices: new Set() };
    s.shares += sh; s.value += sh * px; s.prices.add(px); const d = iso(tag(t, 'transactionDate')); if (d && (!s.date || d > s.date)) s.date = d; s.after = num(tag(t, 'sharesOwnedFollowingTransaction')) ?? s.after;
  }
  const ticker = (tag(x, 'issuerTradingSymbol') || '').toUpperCase().replace(/^(NONE|N\/A|NA)$/, '');
  return { ticker, company: tag(x, 'issuerName'), cik: +tag(x, 'issuerCik') || null, owner: owners[0]?.name || null, owners: owners.length, role: owners[0]?.role || '', plan, trades: Object.values(sum).map(({ prices, ...s }) => ({ ...s, way: s.code === 'P' ? blockOr(s.way, prices, s.value) : s.way, value: Math.round(s.value), shares: Math.round(s.shares), price: +(s.value / s.shares).toFixed(2) })) };
}

/** Schedule 13D or 13G, structured XML since December 2024. */
export function parseHolder(doc) {
  const head = (doc.match(/<SEC-HEADER>[\s\S]*?<\/SEC-HEADER>/) || [doc.slice(0, 6000)])[0];
  const part = (label) => { const i = head.search(new RegExp(label + ':')); return i < 0 ? '' : head.slice(i, i + 700); };
  const name = s => (s.match(/COMPANY CONFORMED NAME:\s*(.+)/) || [])[1]?.trim() || null, cik = s => +(s.match(/CENTRAL INDEX KEY:\s*(\d+)/) || [])[1] || null;
  const sub = part('SUBJECT COMPANY'), by = part('FILED BY');
  const pcts = [...doc.matchAll(/<(?:\w+:)?(?:percentOfClass|classPercent)[^>]*>\s*([\d.]+)\s*%?\s*</g)].map(m => +m[1]).filter(v => v >= 0 && v <= 100);
  const shares = [...doc.matchAll(/<(?:\w+:)?(?:aggregateAmountOwned|reportingPersonBeneficiallyOwnedAggregateNumberOfShares)[^>]*>\s*([\d.,]+)\s*</g)].map(m => num(m[1])).filter(v => v != null);
  if (!name(sub)) return null;
  return { company: name(sub), cik: cik(sub), holder: name(by) || null, pct: pcts.length ? Math.max(...pcts) : null, shares: shares.length ? Math.round(Math.max(...shares)) : null };
}

/** The House Clerk's yearly index, XML inside a zip. FilingType P is a periodic transaction report. */
export function parseHouseIndex(xml) {
  return blocks(xml, 'Member').map(m => ({ name: [tag(m, 'First'), tag(m, 'Last'), tag(m, 'Suffix')].filter(Boolean).join(' '), type: tag(m, 'FilingType'), district: tag(m, 'StateDst'), year: +tag(m, 'Year') || null, filed: iso(tag(m, 'FilingDate')), id: tag(m, 'DocID') })).filter(m => m.type === 'P' && m.id);
}

const OWNER = { SP: 'Spouse', DC: 'Child', JT: 'Joint' };
/** Text of a House PTR (pdftotext -layout) -> trades. Asset names and amounts wrap over several lines, so each trade is read as a block. */
export const PTR_VERSION = 2; // raise it when parsePtr changes, so that stored reports are read again
export function parsePtr(text) {
  // The table header is printed again on every page, sometimes in the middle of a row that wraps. Without it the row reads on.
  const header = l => /^\s*ID\s+Owner\s+Asset/.test(l) || !l.replace(/Transaction|Notification|Amount|Cap\.|Type|Date|Gains|\$200\?|>/g, '').trim();
  const lines = text.replace(/[\u0000\f]/g, '').split(/\r?\n/).filter(l => !header(l)), out = [];
  const HEAD = /^(.*?)\s+(P|S|E)(?:\s*\((partial)\))?\s+(\d{1,2}\/\d{1,2}\/\d{4})\s+(\d{1,2}\/\d{1,2}\/\d{4})\s+(\$[\d,]+(?:\.\d\d)?(?:\s*-\s*(?:\$[\d,]+)?)?|Over \$[\d,]+)/;
  const META = /^\s*(F\S*\s*S\S*\s*:|S\S*\s*O\S*\s*:|D\S*\s*:|C\S*\s*:|L\S*\s*:|Filing Status|Subholding|Description|Comments|Location|\* For the|Initial Public|Certification|ID\s+Owner|Filing ID|Digitally|Asset Class)/i;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(HEAD); if (!m) continue;
    let asset = m[1], amount = m[6], k = i + 1;
    for (; k < lines.length && k < i + 6; k++) {
      const l = lines[k]; if (HEAD.test(l) || META.test(l)) break; if (!l.trim()) continue;
      const hi = l.match(/\$[\d,]+/); if (hi && /-\s*$/.test(amount)) amount += ' ' + hi[0];
      asset += ' ' + l.replace(/\$[\d,]+.*$/, '').replace(/\s(partial\))/i, ' ').trim();
    }
    asset = asset.replace(/\s+/g, ' ').trim(); const own = asset.match(/^(?:\d{6,}\s+)?(SP|DC|JT)\s+/); asset = asset.replace(/^(?:\d{6,}\s+)?(?:(SP|DC|JT)\s+)?/, '');
    const tk = asset.match(/\(([A-Z][A-Z0-9.\-/]{0,6})\)/), kind = asset.match(/\[([A-Z]{2})\]/), v = (amount.match(/\$[\d,]+/g) || []).map(s => +s.replace(/[$,]/g, ''));
    const partial = !!m[3] || /\(partial\)/i.test(lines[i] + (lines[i + 1] || ''));
    out.push({ ticker: tk ? tk[1] : '', asset: asset.replace(/\s*\[[A-Z]{2}\].*$/, '').replace(/\s*\([A-Z0-9.\-/]{1,7}\)\s*$/, '').slice(0, 120), kind: kind ? kind[1] : '', side: m[2] === 'P' ? 'Buy' : m[2] === 'S' ? (partial ? 'Partial sale' : 'Sale') : 'Exchange', owner: own ? OWNER[own[1]] : 'Self', date: iso(m[4]), notified: iso(m[5]), lo: v[0] ?? null, hi: v[1] ?? (/^Over|-\s*$/.test(amount) ? null : v[0] ?? null) });
  }
  return out;
}

/** What the activities of one report say, each text once: many filers write the same words under every issue. */
const told = list => { const l = [...new Set(list.map(s => unescapeXml(s || '').replace(/\s+/g, ' ').trim()).filter(Boolean))], low = l.map(s => s.toLowerCase()); return l.filter((s, i) => !low.some((o, j) => j !== i && o.startsWith(low[i]) && (o.length > low[i].length || j < i))).join(' · '); };
/** One page of the Lobbying Disclosure Act API. */
export function parseLobby(json) {
  return (json.results || []).map(f => ({ id: f.filing_uuid, posted: iso(f.dt_posted), type: f.filing_type_display, period: f.filing_period_display, year: f.filing_year, client: f.client?.name ? unescapeXml(f.client.name) : null, firm: f.registrant?.name ? unescapeXml(f.registrant.name) : null, amount: num(f.income) ?? num(f.expenses), issues: [...new Set((f.lobbying_activities || []).map(a => a.general_issue_code_display).filter(Boolean))], about: told((f.lobbying_activities || []).map(a => a.description)).slice(0, 280), url: f.filing_document_url || null }));
}

/**
 * The filings to keep when there are more than `most`, as in the days before a deadline when 20,000 reports come in. Reports without an amount go first and then the smallest amounts, so that the
 * large companies stay. A registration names no amount and is news, so it counts as much as a report of $50,000. In the order they came.
 */
export function keepLobby(list, most = 3000) {
  if (list.length <= most) return list; const worth = f => f.amount ?? (/registration/i.test(f.type || '') ? 50000 : -1), kept = new Set(list.map((f, i) => [f, i]).sort((x, y) => worth(y[0]) - worth(x[0]) || x[1] - y[1]).slice(0, most).map(x => x[0])); return list.filter(f => kept.has(f));
}

const cut = (t, n = 260) => (t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, '') + ' …');
/** RSS 2.0 or Atom into { title, url, at, text }. Items without a title, a web link or a date are left out. */
export function parseFeed(xml) {
  const clean = s => unescapeXml(unescapeXml(String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
  return [...blocks(xml, 'item'), ...blocks(xml, 'entry')].map(b => { const at = Date.parse(clean(blocks(b, 'pubDate')[0] || blocks(b, 'date')[0] || blocks(b, 'updated')[0] || blocks(b, 'published')[0])), url = clean(blocks(b, 'link')[0]) || (b.match(/<link\b[^>]*href="([^"]+)"/) || [])[1] || ''; return { title: clean(blocks(b, 'title')[0]), url: unescapeXml(url), at: Number.isFinite(at) ? new Date(at).toISOString().slice(0, 16) + 'Z' : null, text: cut(clean(blocks(b, 'description')[0] || blocks(b, 'summary')[0])) }; }).filter(x => x.title && x.at && /^https?:\/\//.test(x.url));
}
/** Law firms looking for plaintiffs fill the press wires. That is advertising, not news. */
export const isAd = title => /class action|lead plaintiff|shareholder alert|deadline alert|investors? (?:with|who) (?:losses|lost)|investor suit|law (?:firm|offices)|\b(?:pomerantz|levi & korsinsky|rosen law|bragar|faruqi|hagens berman|robbins geller|kessler topaz|glancy prongay)\b/i.test(title);
/** GDELT puts spaces around punctuation, "Trip. com ( OI ) $1, 000 Long - Term", and loses the end of "Here’s What". */
export const headline = t => t.replace(/\s+/g, ' ').replace(/\bHere (?=(?:what|why|how|where|when)\b)/gi, m => m.trim() + '’s ').replace(/\s+([,.:;!?'’%)])/g, '$1').replace(/\(\s+/g, '(').replace(/(\d), (?=\d{3}\b)/g, '$1,').replace(/\. (?=(?:com|org|net|io|ai)\b)/g, '.').replace(/\b(long|short|mid|near|high|low|year|multi|non|pre|post|self|full|part|first|second|third|fourth|all|re|co|anti|ex|cyber|semi) - (?=\p{L})/giu, '$1-')
  .replace(/(?<=\p{L}) - (of|to|in|and|by|on|the|for|up|a) - (?=\p{L})/giu, '-$1-').replace(/(?<=[\p{L}\d]) - (?=(?:led|based|backed|related|driven|linked|owned|free|wide|high|low|year|month|week|day|term|time|style|like|old|size|scale|made|run|focused|listed|traded|rated)\b)/gu, '-').replace(/(?<=\d) - (?=\d)/g, '-').replace(/(?<=\b(?:NASDAQ|Nasdaq|Russell|COVID|Covid|Form)) - (?=\d)/g, '-')
  .replace(/\bU\. S\./g, 'U.S.').replace(/\bS & P\b/g, 'S&P').replace(/(?<=\b\d{1,3}) - (?=(?:year|month|week|day|point)\b)/gi, '-').replace(/ \| [^|]{2,40}$/, '')
  .replace(/(?<=\d)\. (?=\d+ ?(?:%|[BMKT]\b|bn\b|percent\b|(?:m|b|tr)illion\b))/g, '.').trim();
