// Answers to questions such as "who bought Nvidia", "what does Buffett own" and "is the market greedy", from the filings that this site collects and the sources it asks anyway. question.js reads the words. No DOM here: the page hands over how to load each file, and the tests hand over made-up ones.
import { compact, money } from '../assets/lib/dom.js';
import { plainly } from '../tsearch/courtesy.js';
import { read } from './question.js'; import { termOf } from './terms.js'; import { ownDoor } from './own.js';
import { firmOf, byTicker, flat } from './names.js'; import { called, cost, feels, matches, reasons, shown as points, suggest, wordOf } from './dial.js';
import { amount, events } from './following.js'; import { shown } from './house.js'; import { lag, timely } from './late.js'; import { role } from './glance.js'; import { edgar, title } from './daily.js';
import { buysByCompany, symbolOf } from './market.js'; import { chosen } from './sales.js'; import { KNOWN, isTicker, net } from './funds.js'; import { agreeing, voices } from './agree.js'; import { inHouse, short } from './lobby.js'; import { half, holiday } from '../0dte/calendar.js';

const num = n => n.toLocaleString('en-US'), many = (n, one, more = one + 's') => `${num(n)} ${n === 1 ? one : more}`, cap = s => s[0].toUpperCase() + s.slice(1), sum = (l, f) => l.reduce((s, x) => s + f(x), 0), uniq = l => [...new Set(l)];
const and = (l, w = 'and') => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ${w} ${l.at(-1)}`), pc = (x, d = 0) => `${(100 * Math.abs(x)).toFixed(d)}%`, cents = v => money(v, v < 1000 ? 2 : 0), dash = t => String(t || '').replace(/[./]/g, '-');
const long = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }), brief = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }), whole = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'], word = n => WORDS[n] || num(n), PAGE = t => '#company=' + encodeURIComponent(dash(t));
/** What to call a share: by the list of the SEC, because the reports of funds and House members cut long names. */
let book = new Map(); const nameOf = (t, c) => called(dash(t), book.get(dash(t)) || String(c || t).replace(/ [-–] .*$|,? (?:common|ordinary) (?:stock|shares?)\b.*$/i, ''), title);
const MEMBERS = 'Reports of the House of Representatives from the last 120 days. The Senate is not collected. The law forbids using them for commercial purposes, other than news, or to judge anyone’s credit.';

/** People whom everybody knows by name, and the fund that a question about them means. The third entry says how the two belong together, in words that stay true when somebody retires. */
const FAMOUS = [
  [/^(?:warren )?buffett?s?$/, 'Berkshire Hathaway', 'the company that Warren Buffett led'], [/^(?:bill |william )?ackman$/, 'Pershing Square', 'known for Bill Ackman'], [/^(?:seth )?klarman$/, 'Baupost', 'known for Seth Klarman'], [/^(?:david )?tepper$/, 'Appaloosa', 'known for David Tepper'], [/^(?:dan |daniel )?loeb$/, 'Third Point', 'known for Dan Loeb'],
  [/^(?:david )?einhorn$/, 'Greenlight', 'known for David Einhorn'], [/^(?:chase )?coleman$/, 'Tiger Global', 'known for Chase Coleman'], [/^(?:philippe )?laffont$/, 'Coatue', 'known for Philippe Laffont'], [/^(?:andreas )?halvorsen$/, 'Viking Global', 'known for Andreas Halvorsen'], [/^(?:stan(?:ley)? )?druckenmiller$/, 'Duquesne', 'known for Stanley Druckenmiller'],
  [/^(?:george )?soros$/, 'Soros Fund Management', 'known for George Soros'], [/^(?:carl )?icahn$/, 'Icahn', 'Carl Icahn’s own report'], [/^(?:paul )?singer$/, 'Elliott', 'known for Paul Singer'], [/^jeff(?:rey)? smith$/, 'Starboard Value', 'known for Jeff Smith'], [/^(?:nelson )?peltz$/, 'Trian', 'known for Nelson Peltz'],
  [/^(?:chris(?:topher)? )?hohn$/, 'TCI Fund', 'known for Chris Hohn'], [/^(?:brad )?gerstner$/, 'Altimeter', 'known for Brad Gerstner'], [/^(?:dan(?:iel)? )?sundheim$/, 'D1 Capital', 'known for Dan Sundheim'], [/^(?:larry )?robbins$/, 'Glenview', 'known for Larry Robbins'], [/^(?:chuck )?akre$/, 'Akre', 'known for Chuck Akre'],
  [/^terry smith$/, 'Fundsmith', 'known for Terry Smith'], [/^li lu$/, 'Himalaya Capital', 'known for Li Lu'], [/^(?:bill |melinda )?gates(?: foundation)?$/, 'Gates Foundation Trust', 'the trust of the Gates Foundation'], [/^(?:cathie )?wood$|^ark(?: invest| innovation)?$/, 'ARK', 'known for Cathie Wood'], [/^(?:ray )?dalio$/, 'Bridgewater', 'known for Ray Dalio'],
  [/^(?:jim |james )?simons$|^rentech$/, 'Renaissance', 'known for Jim Simons'], [/^(?:michael )?burry$/, 'Scion', 'known for Michael Burry'], [/^(?:leopold )?aschenbrenner$/, 'Situational Awareness', 'known for Leopold Aschenbrenner'], [/^(?:david )?abrams$/, 'Abrams Capital', 'known for David Abrams'],
];
/** Short first names, next to those that are only the beginning of the long one. */
const SHORT = { bill: 'william', bob: 'robert', jim: 'james', mike: 'michael', tony: 'anthony', chuck: 'charles', rick: 'richard', dick: 'richard', dave: 'david', steve: 'steven', liz: 'elizabeth', ro: 'rohit', jack: 'john', ted: 'theodore', kate: 'katherine', ron: 'ronald', don: 'donald', larry: 'lawrence', andy: 'andrew', jenny: 'jennifer', debbie: 'deborah', nick: 'nicholas' };
const first = (typed, full) => full.startsWith(typed) || (Object.hasOwn(SHORT, typed) && full.startsWith(SHORT[typed])) || (typed === 'steve' && full.startsWith('stephen'));

// ---------- who or what is meant ----------
/** The company that a few words name for sure, by its ticker or its name, or null. */
const sure = (all, words, typed) => (words === 'coke' && !/\bCOKE\b/.test(typed) ? byTicker(all, 'KO') : words.length > 1 && byTicker(all, words) && !/^(?:it|us|on|all|now|key|real|love|life|cash)$/.test(words) ? byTicker(all, words) : firmOf(all, words, typed));
/** The one that the words fit best, also when they are only a part of its name. */
const loose = (all, words, place) => { const has = x => { const s = ` ${flat(`${called(x.t, x.c, title)} ${x.c}`)} `; return s.includes(` ${words} `) || (words.includes(' ') && s.includes(` ${words}`)) || s.replace(/ /g, '').startsWith(words.replace(/ /g, '')) && words.length > 4; }, x = suggest(all, words, place).find(y => !y.near && has(y)); return x ? all.find(y => y[0] === x.t) : null; };
/** The share of a company that most funds hold: BRK-B and not BRK-A. */
const main = (all, x, place) => (x?.[1] ? all.filter(y => y[1] === x[1]).reduce((a, b) => (place(b[0]) < place(a[0]) ? b : a), x) : x);

/** The people and funds that some words can mean: { fund, says } or { member } or { insider }, one entry for each person. */
async function people(words, src, filers = true) {
  if (words.length < 3) return [];
  const w = words.split(' '), last = w.at(-1), known = FAMOUS.find(([re]) => re.test(words)), out = [], f = await src.funds().catch(() => null);
  const label = known?.[1] || KNOWN.find(([l, re]) => re.test(words) || flat(l) === words || (words.length > 4 && flat(l).startsWith(words + ' ')))?.[0]; if (label) return [{ fund: f?.known.find(x => x.label === label) || null, label, says: known?.[2] || '', lost: !f }];
  const house = await src.house().catch(() => null), seen = new Map(); for (const x of Object.values(house?.filings || {})) { const n = flat(shown(x.name)).split(' ').filter(y => !/^(?:jr|sr|ii|iii|iv)$/.test(y)); if (n.includes(last) && n.indexOf(last) > 0 && w.slice(0, -1).every((y, i) => (i ? n.includes(y) : n.some(z => first(y, z))))) seen.set(`${shown(x.name)}|${x.district}`, { member: shown(x.name), district: x.district }); }
  out.push(...seen.values()); if (out.length) return out;
  const d = filers && await src.insiders().catch(() => null), hit = new Set(); if (d && (last.length > 3 || w.length > 1)) for (const r of [...d.rows, ...d.away]) { if (hit.has(r.o)) continue; const n = flat(r.o).split(' '); const is = (one, more) => n[0] === one && more.every(y => n.slice(1).some(z => first(y, z))); if (is(last, w.slice(0, -1)) || is(w[0], w.slice(1))) hit.add(r.o); }
  return [...hit].map(insider => ({ insider }));
}

// ---------- insiders ----------
/** The filings of a time that was asked for. When it is newer than the last day with filings, that last day counts, and the words say so. */
function within(d, when) {
  const newest = d.days[0], oldest = d.days.at(-1), since = `since ${long(oldest)}`; if (!when) return { rows: d.rows, away: d.away, words: since, since: oldest };
  const { from, to } = when.from > newest ? { from: newest, to: newest } : when, on = r => r.f >= from && r.f <= to, days = d.days.filter(x => x >= from && x <= to), one = from === to;
  const words = when.from > newest ? `on ${long(newest)}, the last day with filings here` : when.to < oldest ? `in that time. The filings here begin on ${long(oldest)}` : one ? (days.length ? `on ${long(from)}` : `on ${long(from)}, a day without filings here`) : when.from < oldest ? (to < newest ? `between ${long(oldest)} and ${long(to)}` : since) : when.words === 'since then' ? `since ${long(from)}` : when.words;
  return { rows: d.rows.filter(on), away: d.away.filter(on), words, since: from };
}
/** What the insiders of one company did, in a sentence. */
function deeds(rows, side, words, name) {
  const b = rows.filter(r => r.b), s = rows.filter(r => !r.b), own = s.filter(chosen), who = l => uniq(l.map(r => r.o)).length, much = l => compact(sum(l, r => r.v)), did = (l, verb) => `${cap(word(who(l)))} ${who(l) === 1 ? 'insider' : 'insiders'} of ${name} ${verb} ${much(l)} of its shares`, too = (l, verb) => ` ${cap(word(who(l)))} ${verb} ${much(l)}.`;
  const buys = b.length ? `${did(b, 'bought')} on the market ${words}` : `No insider of ${name} reported a purchase on the market ${words}`, sales = s.length ? `${did(s, 'sold')} ${words}${own.length < s.length ? `. By the filings ${own.length ? `${much(s.filter(r => !chosen(r)))} of that` : 'all of that'} was on a plan made earlier, for taxes or the like` : ''}` : `No insider of ${name} reported a sale of $100,000 or more ${words}`;
  return side === 'buy' ? `${buys}.${s.length ? too(s, 'sold') : ''}` : side === 'sell' ? `${sales}.${b.length ? too(b, 'bought') : ''}` : b.length || s.length ? `${b.length ? buys : sales}.${b.length && s.length ? too(s, 'sold') : ''}` : `No insider of ${name} reported a trade ${words}.`;
}
const FILINGS = d => `Insiders: filings at the SEC from ${brief(d.days.at(-1))} to ${brief(d.days[0])}. Sales under $100,000, grants and gifts are left out.`;
const up = side => (side === 'buy' ? 1 : side === 'sell' ? -1 : 0), line = e => ({ text: e.text, note: `Filed ${brief(e.f)}${e.note ? (/^[a-z]/.test(e.note) ? ', ' : '. ') + e.note : ''}`, url: e.url }), fresh = l => [...l.filter(e => !e.late), ...l.filter(e => e.late)];

/** What was reported about one company, by those who were asked for. */
async function aboutCompany(q, m, src) {
  const [t, k, c] = m, name = nameOf(t, c), want = q.by ? [q.by] : q.side === 'own' ? ['funds', 'five'] : q.when ? ['insiders', 'house'] : ['insiders', 'house', 'funds'], all = await src.names(), parts = [], based = [], say = [], x = { k: k ?? -1, t };
  const load = async (key, f) => { if (want.includes(key)) try { await f(); } catch { parts.push({ name: { insiders: 'Insiders', house: 'House members', funds: 'Large funds', five: 'Holders of more than 5%' }[key], lost: true }); } };
  await load('insiders', async () => {
    const d = await src.insiders(), r = within(d, q.when), mine = l => l.filter(y => (k ? y.k === k : symbolOf(y.t) === symbolOf(t)) && (!q.role || q.role.is.test(y.r || ''))), rows = mine(r.rows), away = mine(r.away), side = up(q.side), found = events([x], { all, insiders: [...rows, ...away] }).filter(e => !side || e.up === side);
    say.push(q.role && !rows.length && !away.length ? `No ${q.role.name} of ${name} reported a trade ${r.words}.` : `${deeds(rows, q.side, r.words, name)}${away.length && q.side !== 'sell' ? ` ${cap(many(away.length, 'purchase'))} more came from outside the market, such as from the company itself.` : ''}`); based.push(FILINGS(d)); if (found.length) parts.push({ name: q.role ? cap(q.role.name) : 'Insiders', lines: found.map(line) });
  });
  await load('house', async () => {
    const d = await src.house(), side = up(q.side), l = events([x], { all, house: d.filings }).filter(e => !q.when || (e.f >= q.when.from && e.f <= q.when.to)), now = l.filter(e => !e.late), who = s => uniq(now.filter(e => e.up === s).map(e => e.who)).length, [b, s] = [who(1), who(-1)], span = q.when ? q.when.words : 'in the last 120 days', people = n => (n === 1 ? 'One House member' : `${cap(word(n))} House members`), found = l.filter(e => !side || e.up === side), it = say.length ? 'it' : name;
    say.push(!b && !s ? `No House member reported a trade in ${say.length ? 'it' : name} ${span}.` : side > 0 ? `${b ? people(b) : 'No House member'} reported buying ${it} ${span}${s ? ` and ${word(s)} selling it` : ''}.` : side < 0 ? `${s ? people(s) : 'No House member'} reported selling ${it} ${span}${b ? ` and ${word(b)} buying it` : ''}.` : `${b ? `${people(b)} reported buying ${it} ${span}${s ? ` and ${word(s)} selling it` : ''}` : `${people(s)} reported selling ${it} ${span}`}.`);
    if (q.side === 'own') say.push('The reports show trades, not what somebody holds.'); based.push(MEMBERS); if (found.length) parts.push({ name: 'House members', lines: fresh(found).map(line) });
  });
  await load('funds', async () => {
    const d = await src.funds(), s = d.by.get(t) || d.by.get(symbolOf(t)); based.push(`Funds: their reports for ${whole(d.quarters[1])}, the newest that the SEC has published. They leave out short positions.`); if (!s) return void say.push('It is not among the shares that the most large funds own.');
    say.push(q.side === 'own' ? `${num(s.all.own)} of ${num(d.managers)} large managers, which are funds, banks and advisers, owned ${name} on ${long(d.quarters[1])}. ${num(s.few.own)} of them are stock pickers, who hold no more than 60 different shares.` : `Between ${long(d.quarters[0])} and ${long(d.quarters[1])}, ${many(s.all.opened, 'large manager')} started to own ${say.length ? 'it' : name} and ${num(s.all.closed)} sold all of it.`);
    const own = d.known.flatMap(f => f.hold.filter(y => y.k === s.k).map(y => ({ f, y }))), left = d.known.flatMap(f => f.out.filter(y => y.k === s.k).map(y => ({ f, y }))), side = q.side === 'own' ? 0 : up(q.side), grew = y => y.change === 'new' || y.change >= 0.02;
    const lines = [...(side < 0 ? [] : own.filter(({ y }) => !side || grew(y))), ...(side < 0 ? own.filter(({ y }) => y.change !== 'new' && y.change <= -0.02) : [])].sort((a, b) => b.y.part - a.y.part).map(({ f, y }) => ({ name: f.label, text: `${pc(y.part, 1)} of what it reports, ${moved(y.change)}` })); if (side < 0 || !q.side) lines.push(...left.map(({ f, y }) => ({ name: f.label, text: `sold all of it. It had been ${pc(y.part, 1)} of what it reported` })));
    if (lines.length) parts.push({ name: 'Well-known funds with it among their fifteen largest', lines, link: ['#holders=known', 'What they hold'] });
  });
  await load('five', async () => { const d = await src.holders(), l = events([x], { all, holders: d.rows }); if (l.length) parts[/\b(?:5|five|largest|biggest|major|main)\b/.test(q.flat) ? 'unshift' : 'push']({ name: 'Holders of more than 5%', about: `What was filed since ${long(d.days.at(-1))}. Older reports are not here.`, lines: l.map(line) }); });
  return { say: say.join(' '), head: name, parts, based, links: [[PAGE(t), `Everything about ${name}`]] };
}
const moved = c => (c === 'new' ? 'new in that quarter' : c == null ? 'no earlier report' : Math.abs(c) < 0.02 ? 'about as many shares as before' : c > 2 ? `${num(Math.round(c + 1))} times as many shares as a quarter before` : `${pc(c)} ${c > 0 ? 'more' : 'fewer'} shares than a quarter before`);

// ---------- one person or fund ----------
async function aboutFund(q, p, m, src) {
  if (p.lost) return { say: 'The reports of the funds did not load. Reload the page to try again.', parts: [] }; const d = await src.funds(), f = p.fund, whose = p.says ? `${p.label}, ${p.says},` : p.label, based = [`Reports on Form 13F for ${whole(d.quarters[1])}, the newest that the SEC has published. They leave out short positions, cash and most foreign shares, and the fund may have traded since.`], links = [['#holders=known', 'All well-known funds']];
  if (!f) return { say: `${whose} has no report in the newest data of the SEC, so its holdings are not here.`, parts: [], based, links };
  const reports = `https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=${f.id}&type=13F&owner=include&count=40`; links.push([reports, 'Its reports at the SEC']);
  if (m) {
    const t = m[0], at = f.hold.findIndex(x => x.k === t || x.k === symbolOf(t)), h = f.hold[at], gone = f.out.find(x => x.k === t || x.k === symbolOf(t)), name = nameOf(t, m[2]);
    return { say: h ? `Yes. ${name} was number ${at + 1} of what ${whose} reported for ${long(d.quarters[1])}, ${pc(h.part, 1)} of the whole. That was ${moved(h.change)}.`.replace(',,', ',') : gone ? `Not any more. ${whose} sold all of its ${name} in the quarter to ${long(d.quarters[1])}.` : `${name} was not among the ${f.hold.length < f.count ? `${word(f.hold.length)} largest of the ${num(f.count)}` : num(f.count)} shares that ${whose} reported for ${long(d.quarters[1])}.${f.hold.length < f.count ? ' A smaller position is not shown here.' : ''}`, parts: [], based, links: [...links, [PAGE(t), `Everything about ${name}`]] };
  }
  const row = x => ({ t: isTicker(x.k) ? x.k : '', name: nameOf(x.k, x.name), text: `${pc(x.part, 1)}, ${moved(x.change)}` }), top = f.hold.map(row), grew = f.hold.filter(x => x.change === 'new' || x.change >= 0.02), shrank = f.hold.filter(x => x.change !== 'new' && x.change <= -0.02), names = l => and([...l.slice(0, 3).map(x => nameOf(x.k, x.name)), ...(l.length > 3 && l !== f.hold ? [`${word(l.length - 3)} more`] : [])]);
  const total = `${whose} reported ${many(f.count, 'different share')} worth ${compact(f.value)} for ${long(d.quarters[1])}${f.was == null ? '' : `, after ${compact(f.was)} a quarter before`}.`, few = f.hold.length < f.count ? ' among its fifteen largest holdings' : '';
  if (q.side === 'buy') return { say: `${total} ${grew.length ? `In that quarter it bought more of ${names(grew)}${few}.` : `In that quarter it bought more of none${few}.`} ${f.fresh ? `${cap(word(f.fresh))} of all its shares ${f.fresh === 1 ? 'was' : 'were'} new.` : ''}`.trim(), parts: grew.length ? [{ name: 'Bought', lines: grew.map(row) }] : [], based, links };
  if (q.side === 'sell') return { say: `${total} ${f.gone ? `In that quarter it gave up ${many(f.gone, 'share')} altogether` : 'In that quarter it gave up no share altogether'}${shrank.length ? ` and sold part of ${names(shrank)}${few}` : ''}.`, parts: [f.out.length > 0 && { name: 'Sold all of', lines: f.out.map(x => ({ t: isTicker(x.k) ? x.k : '', name: nameOf(x.k, x.name), text: `had been ${pc(x.part, 1)}` })) }, shrank.length > 0 && { name: 'Sold some of', lines: shrank.map(row) }].filter(Boolean), based, links };
  return { say: `${total} The largest were ${names(f.hold)}.`, parts: [{ name: 'Largest holdings', lines: top }], based, links };
}
async function aboutMember(q, l, m, src) {
  const d = await src.house(), parts = [], says = [], side = up(q.side); for (const p of l) {
    const rows = Object.entries(d.filings).filter(([, f]) => shown(f.name) === p.member && f.district === p.district).flatMap(([id, f]) => f.trades.map(t => ({ ...t, filed: f.filed, url: `https://disclosures-clerk.house.gov/public_disc/ptr-pdfs/${f.year}/${id}.pdf` }))).filter(t => (!m || symbolOf(t.ticker) === symbolOf(m[0])) && (!q.when || (t.filed >= q.when.from && t.filed <= q.when.to)));
    const dir = t => (t.side === 'Buy' ? 1 : /sale/i.test(t.side) ? -1 : 0), by = new Map(); for (const t of rows) { const key = `${t.url}|${t.ticker || t.asset}|${dir(t)}|${lag(t) > 90}`; by.set(key, [...(by.get(key) || []), t]); }
    const found = [...by.values()].filter(g => !side || dir(g[0]) === side).sort((a, b) => (a[0].filed < b[0].filed ? 1 : a[0].filed > b[0].filed ? -1 : sum(b, t => t.lo || 0) - sum(a, t => t.lo || 0))), b = rows.filter(t => dir(t) > 0).length, s = rows.filter(t => dir(t) < 0).length, who = `${p.member}${p.district ? ` (${p.district})` : ''}`, span = q.when ? q.when.words : 'in the last 120 days', old = rows.filter(t => !timely(t)).length;
    says.push(`${who} reported ${rows.length ? `${b ? many(b, 'purchase') : ''}${b && s ? ' and ' : ''}${s ? many(s, 'sale') : ''}${!b && !s ? many(rows.length, 'exchange') : ''}` : 'no trade'}${m ? ` of ${nameOf(m[0], m[2])}` : ''} ${span}.${old ? ` ${old === rows.length ? 'All of them were' : `${cap(word(old))} of them ${old === 1 ? 'was' : 'were'}`} made more than 90 days before the report.` : ''}`);
    if (found.length) parts.push({ name: l.length > 1 ? who : side > 0 ? 'Bought' : side < 0 ? 'Sold' : 'Trades', lines: found.map(g => { const days = g.map(t => t.date).filter(Boolean).sort(), held = uniq(g.map(t => t.owner).filter(o => /spouse|child|joint/i.test(o || ''))); return { t: dash(g[0].ticker), name: nameOf(g[0].ticker, title(g[0].asset)), text: `${dir(g[0]) > 0 ? 'bought' : dir(g[0]) < 0 ? 'sold' : 'exchanged'} ${amount(g)}`, note: [days.length && `Traded ${brief(days[0])}${days.at(-1) !== days[0] ? ` to ${brief(days.at(-1))}` : ''}`, `filed ${brief(g[0].filed)}`, held.length && `held by ${and(held.map(o => ({ spouse: 'the spouse', child: 'a child', joint: 'the couple' }[o.toLowerCase()] || o)))}`].filter(Boolean).join(', '), url: g[0].url }; }) });
  }
  return { say: `${says.join(' ')}${q.side === 'own' ? ' The reports show trades, not what somebody holds.' : ''}`, parts, based: [MEMBERS], links: [['#politics' + (l.length === 1 ? '=' + encodeURIComponent(l[0].member) : ''), 'In the list of all House trades']] };
}
async function aboutInsider(q, l, m, src) {
  const d = await src.insiders(), r = within(d, q.when), who = new Set(l.map(p => p.insider)), side = up(q.side), rows = [...r.rows, ...r.away].filter(x => who.has(x.o) && (!m || x.k === m[1])), by = new Map(); for (const x of rows) { const key = `${x.u}|${x.b}|${x.o}`; by.set(key, [...(by.get(key) || []), x]); }
  const names = uniq(l.map(p => title(p.insider))), b = rows.filter(x => x.b), s = rows.filter(x => !x.b), found = [...by.values()].filter(g => !side || (g[0].b ? 1 : -1) === side).sort((x, y) => (x[0].f < y[0].f ? 1 : x[0].f > y[0].f ? -1 : sum(y, z => z.v) - sum(x, z => z.v)));
  const firms = l => and(uniq(l.map(x => nameOf(x.t, x.c))).slice(0, 3)), much = l => compact(sum(l, x => x.v));
  return { say: names.length > 3 ? `${num(names.length)} insiders have that name. These are their trades ${r.words}.` : `${and(names)} ${b.length ? `bought ${much(b)} of ${firms(b)}` : ''}${b.length && s.length ? ' and ' : ''}${s.length ? `sold ${much(s)} of ${firms(s)}` : ''}${rows.length ? '' : 'reported no trade'} ${r.words}.`, parts: found.length ? [{ name: 'Trades', lines: found.map(g => ({ t: dash(g[0].t), name: nameOf(g[0].t, g[0].c), text: `${names.length > 1 ? title(g[0].o) + ' ' : ''}${g[0].b ? 'bought' : 'sold'} ${much(g)} at ${cents(sum(g, x => x.v) / sum(g, x => x.s))}`, note: [`Filed ${brief(g[0].f)}`, role(g[0].r)].filter(Boolean).join('. '), url: edgar(g[0].u) })) }] : [], based: [FILINGS(d)], links: [['#insiders', 'All trades of insiders']] };
}

// ---------- the most and the largest ----------
const before = (d, n) => new Date(Date.parse(d + 'T12:00Z') - n * 864e5).toISOString().slice(0, 10);
const bySales = rows => { const m = new Map(); for (const r of rows) { const k = r.k || r.c, g = m.get(k) || { t: r.t, c: r.c, v: 0, who: new Set() }; g.v += r.v; g.who.add(r.o); m.set(k, g); } return [...m.values()].sort((a, b) => b.v - a.v); };
async function top(q, src) {
  const want = q.by ? [q.by] : q.role || q.min ? ['insiders'] : q.when || q.latest ? ['insiders', 'house'] : ['insiders', 'house', 'funds'], n = Math.min(q.n || (want.length > 1 ? 5 : 10), 25), parts = [], based = [], say = [], links = [], sell = q.side === 'sell', own = q.side === 'own', sides = q.side || !(q.by || q.when) ? [sell] : [false, true];
  const load = async (key, name, f) => { if (want.includes(key)) try { await f(name); } catch { parts.push({ name, lost: true }); } };
  if (!own || q.by === 'insiders') await load('insiders', 'Insiders', async () => {
    const d = await src.insiders(), r = within(d, q.latest && !q.when ? { from: d.days[0], to: d.days[0] } : q.when), many1 = q.role ? cap(q.role.name) + 's' : 'Insiders'; based.push(FILINGS(d)); links.push(['#insiders', 'All trades of insiders']);
    for (const sold of sides) {
      const rows = r.rows.filter(x => x.t && (sold ? chosen(x) : x.b) && (!q.role || q.role.is.test(x.r || ''))), all = (sold ? bySales(rows) : buysByCompany(rows).sort((a, b) => b.v - a.v)).filter(g => g.v >= q.min), size = g => g.who.size ?? g.who.length, l = q.several ? all.filter(g => size(g) > 1).sort((a, b) => size(b) - size(a) || b.v - a.v) : all;
      say.push(all.length ? `${many1} ${sold ? 'sold' : 'bought'} shares of ${many(all.length, 'company', 'companies')} for ${q.min ? `${compact(q.min)} or more each` : compact(sum(all, g => g.v))} ${r.words}.${sold ? ' Sales on a plan, for taxes and the like do not count here.' : ''}${q.several ? ` ${l.length ? `More than one insider did so at ${word(l.length)} of them.` : 'None of them had more than one.'}` : ''}` : `No ${q.role?.name || 'insider'} reported a ${sold ? 'sale' : 'purchase'} on the market${q.min ? ` of ${compact(q.min)} or more` : ''} ${r.words}.`);
      if (l.length) parts.push({ name: `${many1} ${sold ? 'sold' : 'bought'}`, lines: l.slice(0, n).map(g => ({ t: dash(g.t), name: nameOf(g.t, g.c), text: `${compact(g.v)}${size(g) > 1 ? ` by ${size(g)} insiders` : ''}` })), cut: true });
    }
  });
  if (!own || q.by === 'house') await load('house', 'House members', async () => {
    const d = await src.house(), all = Object.values(d.filings), newest = all.reduce((s, f) => (f.filed > s ? f.filed : s), ''), when = q.when || (q.latest && { from: before(newest, 6), to: newest, words: `in the week to ${long(newest)}` }), span = when ? when.words : 'in the last 120 days', fits = (f, t) => t.ticker && timely({ date: t.date, filed: f.filed }) && (!when || (f.filed >= when.from && f.filed <= when.to)); based.push(MEMBERS); links.push(['#politics', 'All trades of House members']);
    if (!q.side && /\b(?:who|members?|politicians?|lawmakers?)\b/.test(q.flat) && q.top) {
      const by = new Map(); for (const f of all) for (const t of f.trades) if (fits(f, t)) { const g = by.get(shown(f.name)) || { name: shown(f.name), district: f.district, buy: 0, sell: 0 }; g[t.side === 'Buy' ? 'buy' : 'sell']++; by.set(g.name, g); }
      const l = [...by.values()].sort((a, b) => b.buy + b.sell - a.buy - a.sell || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)); if (l.length) { say.push(`${l[0].name} reported the most trades ${span}: ${num(l[0].buy + l[0].sell)}. ${cap(word(l.length))} ${l.length === 1 ? 'member' : 'members'} reported at least one.`); parts.push({ name: 'Most trades', lines: l.slice(0, n).map(g => ({ name: `${g.name}${g.district ? ` (${g.district})` : ''}`, to: '#politics=' + encodeURIComponent(g.name), text: `${many(g.buy, 'purchase')}, ${many(g.sell, 'sale')}` })), cut: true }); return; }
    }
    for (const sold of sides) {
      const side = sold ? /sale/i : /^buy/i, m = new Map(); let count = 0; for (const f of all) for (const t of f.trades) if (side.test(t.side) && fits(f, t)) { const g = m.get(dash(t.ticker)) || { t: dash(t.ticker), c: title(t.asset), who: new Set(), n: 0 }; g.who.add(shown(f.name)); g.n++; count++; m.set(g.t, g); }
      const l = [...m.values()].sort((a, b) => b.who.size - a.who.size || b.n - a.n || (a.t < b.t ? -1 : a.t > b.t ? 1 : 0)), who = new Set(l.flatMap(g => [...g.who])).size;
      say.push(l.length ? `${who === 1 ? 'One House member' : `${cap(word(who))} House members`} reported ${many(count, sold ? 'sale' : 'purchase')} of ${l.length === 1 ? nameOf(l[0].t, l[0].c) : `${num(l.length)} different shares`} ${span}.` : `No House member reported a ${sold ? 'sale' : 'purchase'} ${span}.`);
      if (l.length) parts.push({ name: `House members ${sold ? 'sold' : 'bought'}`, lines: l.slice(0, n).map(g => ({ t: g.t, name: nameOf(g.t, g.c), text: g.who.size > 1 ? `${word(g.who.size)} members` : [...g.who][0], ...(g.who.size > 1 && g.who.size < 6 && { note: and([...g.who]) }) })), cut: true });
    }
    if (own) say.push('The reports show trades, not what somebody holds.');
  });
  await load('funds', own ? 'Owned by the most stock pickers' : sell ? 'Stock pickers sold' : 'Stock pickers bought', async name => {
    const d = await src.funds(), l = d.shares.filter(s => !s.fund && s.few.own + s.few.was > 0).sort((a, b) => (own ? b.few.own - a.few.own : sell ? net(a.few) - net(b.few) : net(b.few) - net(a.few)) || b.value - a.value).slice(0, n);
    say.push(own ? `Of ${num(d.pickers)} stock pickers, who are managers with 5 to 60 shares, ${num(l[0].few.own)} owned ${nameOf(l[0].k, l[0].name)} on ${long(d.quarters[1])}, more than any other share.` : `In the quarter to ${long(d.quarters[1])} the stock pickers leaned most ${sell ? 'against' : 'towards'} ${nameOf(l[0].k, l[0].name)}: ${num(l[0].few.opened + l[0].few.added)} bought and ${num(l[0].few.closed + l[0].few.cut)} sold.`);
    parts.push({ name, lines: l.map(s => ({ t: isTicker(s.k) ? s.k : '', name: nameOf(s.k, s.name), text: own ? `${num(s.few.own)} of them` : `${num(s.few.opened + s.few.added)} bought, ${num(s.few.closed + s.few.cut)} sold` })), cut: true }); based.push(`Funds: their reports for ${whole(d.quarters[1])}, the newest that the SEC has published.`); links.push(['#holders', 'All shares by owners']);
  });
  return { say: say.join(' '), parts, based, links };
}

// ---------- fear, greed and prices ----------
const OWN = 'Our own number, not CNN’s. It comes from what the price did over a year.';
async function mood(q, m, src) {
  if (m) {
    const x = await src.reading(m[0]), name = nameOf(m[0], m[2]), r = x?.r; if (!r) return { say: `${name} has no number here. That takes enough prices over a year.`, parts: [], links: [[PAGE(m[0]), `Everything about ${name}`]] };
    return { say: `${name} was ${feels(r.score)}, at ${r.score} of 100, by its prices up to ${long(x.day)}.`, parts: [{ name: 'Why', lines: reasons(r).map(p => ({ name: p.name, text: `${p.says} ${p.value} of 100` })) }], based: [OWN], links: [[PAGE(m[0]), `Everything about ${name}`], ['#fear', 'Every stock']] };
  }
  const g = await src.gauges(), low = /\b(?:fear\w*|scared|afraid|panic\w*|oversold)\b/.test(q.flat) !== q.least, l = [...g.known].sort((a, b) => (low ? a.score - b.score : b.score - a.score) || (a.t < b.t ? -1 : a.t > b.t ? 1 : 0)).slice(0, q.n || 10);
  return { say: `Of the ${num(g.known.length)} shares that the most stock pickers own, ${nameOf(l[0].t, l[0].c)} was the ${low ? 'most fearful' : 'greediest'} on ${long(g.day)}, at ${l[0].score} of 100.`, parts: [{ name: low ? 'Most fearful' : 'Greediest', lines: l.map(r => ({ t: r.t, name: nameOf(r.t, r.c), text: `${r.score}, ${wordOf(r.score).toLowerCase()}` })), cut: true }], based: [OWN], links: [['#fear', 'Every stock']] };
}
async function price(q, m, src) {
  const x = await src.reading(m[0]), name = nameOf(m[0], m[2]), k = x?.known, r = x?.r || (k && { price: k.price, below: k.price / k.hi - 1, above: k.price / k.lo - 1 }), links = [[PAGE(m[0]), `Everything about ${name}`]]; if (!r) return { say: `There is no price of ${name} here.`, parts: [], links };
  const near = r.below > -0.005 ? 'its highest price of the year that is known here' : `${pc(r.below)} under its highest price of the year${r.above == null ? '' : ` and ${pc(r.above)} above its lowest`}`;
  return { say: `The last price of ${name} here is ${cost(r.price)}, of ${long(x.day)}.${k && k.hi === k.lo ? '' : ` That is ${near}.`}`, parts: [], based: ['Prices up to that day. For the price of this minute ask your broker or a search engine.'], links };
}
/** Which of the best-known shares stand at their highs or lows. */
async function prices(q, src) {
  const g = await src.gauges(), one = q.when?.one ? 'The moves of a single day are not collected here. ' : '';
  if (/\b(?:gain\w*|best|up|rose|winners?|climb\w*)\b/.test(q.flat)) { const l = g.known.filter(r => r.above != null).sort((a, b) => b.above - a.above || (a.t < b.t ? -1 : a.t > b.t ? 1 : 0)).slice(0, q.n || 10); if (l.length) return { say: `${one}Of the ${num(g.known.length)} shares that the most stock pickers own, ${nameOf(l[0].t, l[0].c)} was the furthest above its lowest price of the year on ${long(g.day)}, by ${pc(l[0].above)}.`, parts: [{ name: 'Furthest above their lowest price', lines: l.map(r => ({ t: r.t, name: nameOf(r.t, r.c), text: `${pc(r.above)} above its lowest, ${cost(r.price)}` })), cut: true }], based: ['Prices up to that day.'], links: [['#fear', 'Every stock']] }; }
  const low = /\b(?:lows?|lowest|worst|fell|fall\w*|drop\w*|down|losers?|lost|crash\w*|cheap)\b/.test(q.flat), l = g.known.filter(r => r.below != null).sort((a, b) => (low ? a.below - b.below : b.below - a.below) || (a.t < b.t ? -1 : a.t > b.t ? 1 : 0)).slice(0, q.n || 10), at = l.filter(r => r.below > -0.005).length;
  return { say: `${one}Of the ${num(g.known.length)} shares that the most stock pickers own, ${low ? `${nameOf(l[0].t, l[0].c)} was the furthest under its highest price of the year on ${long(g.day)}, by ${pc(l[0].below)}` : at ? `${word(at)} stood at ${at === 1 ? 'its' : 'their'} highest price of the year on ${long(g.day)}` : `${nameOf(l[0].t, l[0].c)} was the closest to its highest price of the year on ${long(g.day)}`}.`, parts: [{ name: low ? 'Furthest under their highest price' : 'Closest to their highest price', lines: l.map(r => ({ t: r.t, name: nameOf(r.t, r.c), text: `${r.below > -0.005 ? 'at its highest' : `${pc(r.below)} under its highest`}, ${cost(r.price)}` })), cut: true }], based: ['Prices up to that day.'], links: [['#fear', 'Every stock']] };
}

// ---------- the whole market ----------
const vote = (v, l) => l[[...Array(l.length - 1).keys()].filter(i => v >= l[i + 1][0]).length][1];
const FIGURES = {
  mood: m => m.mood && [`The market is ${feels(m.mood.v.score)}: ${points(m.mood.v.score)} of 100 on CNN’s Fear & Greed index.${Number.isFinite(m.mood.v.week) ? ` A week ago it stood at ${points(m.mood.v.week)}${Number.isFinite(m.mood.v.month) ? `, and a month ago at ${points(m.mood.v.month)}` : ''}.` : ''}`, 'CNN'],
  sp: (m, r) => (m.mood ? [`The S&P 500 stood at ${num(Math.round(m.mood.v.sp.at(-1)[1]))} on ${long(m.mood.v.sp.at(-1)[0])}${r.trend == null ? '' : `, ${pc(r.trend, 1)} ${r.trend < 0 ? 'below' : 'above'} its average of 200 days`}. The mood is ${feels(m.mood.v.score)}, at ${points(m.mood.v.score)} of 100 by CNN.`, 'CNN'] : m.spy && [`SPY, the largest fund of the S&P 500, stood at ${cents(m.index.at(-1)[1])} on ${long(m.index.at(-1)[0])}${r.trend == null ? '' : `, ${pc(r.trend, 1)} ${r.trend < 0 ? 'below' : 'above'} its average of 200 days`}. The index itself comes from CNN, which does not answer right now.`, 'Yahoo Finance']),
  vix: m => m.mood && [`The VIX is at ${m.mood.v.vix.toFixed(1)}. It says how much the S&P 500 is expected to swing over the next 30 days: ${vote(m.mood.v.vix, [[0, 'very little'], [15, 'as usual'], [20, 'more than usual'], [30, 'very much']])}.`, 'CNN'],
  breadth: m => m.mood && [`CNN gives the breadth of the market ${Math.round(m.mood.v.breadth)} of 100. The higher it is, the more shares rise together with the index.`, 'CNN'],
  putcall: m => m.mood?.v.putcall && [`For every 100 calls ${Math.round(100 * m.mood.v.putcall)} puts are traded. ${m.mood.v.putcall > 1 ? 'More bets are on falling prices.' : 'More bets are on rising prices.'}`, 'CNN'],
  spread: m => m.mood?.v.spread && [`Risky companies pay ${m.mood.v.spread.toFixed(2)} percentage points more for their debt than safe ones. The less that is, the less worried lenders are.`, 'CNN'],
  ten: m => m.curve && [`The 10-year Treasury pays ${m.curve.v.ten.toFixed(2)}% and the 2-year ${m.curve.v.two.toFixed(2)}%, as of ${long(m.curve.v.day)}.`, 'the US Treasury'],
  curve: (m, r) => m.curve && [`${r.curve < 0 ? 'Yes, the yield curve is inverted' : 'No, the yield curve is not inverted'}: the 10-year Treasury pays ${Math.abs(r.curve).toFixed(2)} percentage points ${r.curve < 0 ? 'less' : 'more'} than the 2-year, as of ${long(m.curve.v.day)}.`, 'the US Treasury'],
  fed: m => m.rates && [`The Fed funds rate is ${m.rates.v.effr.toFixed(2)}%${m.rates.v.lo == null ? '' : `, in the target range of ${m.rates.v.lo} to ${m.rates.v.hi}%`}, as of ${long(m.rates.v.day)}.`, 'the New York Fed'],
  jobs: m => m.jobs && [`Unemployment in the US was ${m.jobs.v.now.toFixed(1)}% in ${m.jobs.v.month}.`, 'the Bureau of Labor Statistics'],
  cpi: m => m.prices?.v.change != null && [`Consumer prices in the US were ${pc(m.prices.v.change, 1)} ${m.prices.v.change < 0 ? 'lower' : 'higher'} in ${m.prices.v.month} than a year before.`, 'the Bureau of Labor Statistics'],
  recession: m => m.jobs && [`The Sahm rule stands at ${m.jobs.v.sahm.toFixed(2)}. ${m.jobs.v.sahm >= 0.5 ? 'From 0.50 on it says that a recession has begun.' : 'It says that a recession has begun only from 0.50 on.'} It compares the unemployment of the last three months with the lowest of the year before.`, 'the Bureau of Labor Statistics'],
  futures: m => m.futures && (x => [`Hedge funds held ${num(Math.abs(x.funds))} more ${x.funds < 0 ? 'sold' : 'bought'} than ${x.funds < 0 ? 'bought' : 'sold'} contracts in S&P 500 futures on ${long(x.day)}, and asset managers ${num(Math.abs(x.asset))} more ${x.asset < 0 ? 'sold than bought' : 'bought than sold'}.`, 'the CFTC'])(m.futures.v.at(-1)),
};
/** Where a number comes from and how old it is. x: its entry in the readings, { v, at, stale }. CNN says itself when it took its reading. */
const OF = { ten: 'curve', curve: 'curve', fed: 'rates', jobs: 'jobs', recession: 'jobs', cpi: 'prices', futures: 'futures' };
function origin(name, x) {
  const t = Date.parse(x?.v?.read ?? new Date(x?.at ?? NaN).toString()); if (!Number.isFinite(t)) return `From ${name}.`;
  return `From ${name}, as it stood on ${new Date(t).toLocaleString('en-US', { month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' })} in New York.${x.stale ? ' It does not answer right now, so this can be out of date.' : x.old ? ' It has not said anything newer.' : ''}`;
}
async function figure(key, src) {
  const links = [['#cycle', 'The market today'], ['#brief', 'The daily brief']]; if (key === 'worth') { const x = await src.worth(); return { say: `${x.says} ${x.high ? 'By that measure shares are expensive.' : ''} It is often called the Buffett indicator.`.replace(/\s+/g, ' ').trim(), parts: [], based: ['Numbers of the Federal Reserve and the Bureau of Economic Analysis.', 'It says little about the next year: the market was expensive by it for years and still rose.'], links }; }
  const m = await src.market(), x = FIGURES[key](m, m.read); return x ? { say: x[0], parts: [], based: [x[1] === 'Yahoo Finance' ? 'From the closing prices of Yahoo Finance.' : origin(x[1], m[OF[key] || 'mood'])], links } : { say: 'The source of that number does not answer right now. Try again in a minute.', parts: [], links, lost: true };
}

// ---------- results, lobbying, contracts, news, days ----------
async function results(q, m, src) {
  if (!m) return { say: 'These are the companies whose insiders traded lately and whose results come next.', go: '#insiders=results', parts: [], links: [['#insiders=results', 'Results ahead']] };
  const name = nameOf(m[0], m[2]), links = [[PAGE(m[0]), `Everything about ${name}`], ['#insiders=results', 'Results ahead']], x = m[1] && await src.next(m[1]); if (!x) return { say: `The SEC did not answer, so the date for ${name} is missing. Try again in a minute.`, parts: [], links };
  const last = x.days[0]; return { say: `${/\b(?:beat|beats|miss|missed|expect\w*|estimates?|consensus)\b/.test(q.flat) ? 'What analysts had expected is not collected here. ' : ''}${x.next ? `The next results of ${name} are likely around ${long(x.next.day)}. A year ago the same quarter came on ${long(x.next.was)}.` : `The filings of ${name} do not show when its next results come.`}${last ? ` The last ones came on ${long(last)}.` : ''}`, parts: [], based: ['An estimate from the days of its earlier results at the SEC. The company itself names the date.'], links };
}
async function lobbying(q, m, src) {
  const d = await src.lobbying(), words = [...q.names, q.branch].filter(Boolean).join(' '), says = (w, ...l) => l.some(x => ` ${flat(x)} `.includes(` ${w} `)), firm = m && nameOf(m[0], m[2]), by = firm ? d.list.filter(f => says(words, f.client) || says(flat(firm), f.client)) : [], name = by.length ? firm : '', l = !words ? d.list.filter(f => f.amount) : by.length ? by : d.list.filter(f => says(words, f.client, f.issues.join(' '), f.about)), sorted = l.sort((a, b) => (b.amount || 0) - (a.amount || 0)), since = d.list.reduce((s, f) => (f.posted < s ? f.posted : s), d.list[0]?.posted || '');
  return { say: l.length ? `${words ? `${cap(many(l.length, 'lobbying report'))} since ${long(since)} name${l.length === 1 ? 's' : ''} ${name || `“${words}”`}` : `The largest of ${many(l.length, 'lobbying report')} since ${long(since)}`}${words ? (sum(l, f => f.amount || 0) ? `, for ${money(sum(l, f => f.amount || 0))} together.` : '. None of them gives an amount.') : ` is by ${title(sorted[0].client)}, for ${money(sorted[0].amount)}.`}` : `No lobbying report since ${long(since)} names ${firm || `“${words}”`}. Most reports for a quarter come in the three weeks after it.`, parts: l.length ? [{ name: 'Reports', lines: sorted.slice(0, words ? 25 : 10).map(f => ({ name: title(f.client), text: `${f.amount == null ? 'no amount' : money(f.amount)}${inHouse(f) ? '' : `, through ${title(f.firm)}`}`, note: [f.issues.slice(0, 3).join(', '), f.about && short(f.about, 110)].filter(Boolean).join('. '), url: f.url })) }] : [], based: [`The newest ${num(d.filings.length)} reports of the public register, not all of them.`], links: [['#lobbying' + (words ? '=' + encodeURIComponent(name ? flat(sorted[0].client).split(' ').slice(0, 2).join(' ') : words) : ''), 'In the list of all reports']] };
}
async function news(q, m, src) {
  const words = [...q.names, q.branch].filter(Boolean).join(' '), name = m && nameOf(m[0], m[2]), [d, i, all, h, f] = await Promise.all([src.news().catch(() => null), m && src.insiders().catch(() => null), src.names(), m && src.house().catch(() => null), m && src.holders().catch(() => null)]), fed = !words && /\bfed\b|\bfederal reserve\b/.test(q.flat), hit = x => (fed ? x.from === 'Federal Reserve' : !words) || (words && matches(words, x.title)) || (name && matches(name, x.title)), heads = d ? [...d.official, ...d.press].filter(hit).sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0)) : [];
  const found = m ? events([{ k: m[1] ?? -1, t: m[0] }], { all, insiders: i ? [...i.rows, ...i.away] : [], house: h?.filings || {}, holders: f?.rows || [] }) : [], why = q.kind === 'why';
  return { say: `${why ? `The files here do not say why a price moved. ` : ''}${m ? (found.length ? `${cap(many(found.length, 'report'))} about ${name} came in lately, the newest on ${long(found[0].f)}.` : `Nobody has reported a trade in ${name} lately.`) : words ? (heads.length ? `${cap(many(heads.length, 'headline'))} here ${heads.length === 1 ? 'has' : 'have'} “${words}” in the title.` : `No headline here has “${words}” in its title.`) : fed ? 'These are the newest announcements of the Federal Reserve.' : 'These are the newest announcements and headlines.'}${m && heads.length ? ` ${cap(many(heads.length, 'headline'))} ${heads.length === 1 ? 'names' : 'name'} it.` : ''}`,
    parts: [heads.length > 0 && { name: 'Headlines', lines: heads.slice(0, 12).map(x => ({ name: x.title, url: x.url, whole: true, note: `${x.from}, ${brief(x.at.slice(0, 10))}` })) }, found.length > 0 && { name: 'Filings', lines: fresh(found).map(line) }].filter(Boolean), based: [d ? 'Headlines of the last days from the GDELT index and from public offices.' : 'The headlines did not load.'], links: [m && [PAGE(m[0]), `Everything about ${name}`], ['#news', 'All news']].filter(Boolean) };
}
async function oneDay(q, src) {
  const d = await src.days(), want = q.when.from, near = d.find(y => y.day < want) || d.at(-1), x = d.find(y => y.day === want) || (want > d[0]?.day && d[0]), day = x && x.day !== want ? `There are no filings here for ${long(want)}. The last day with some is ${long(x.day)}` : x && long(x.day), firm = l => l.to && isTicker(l.to);
  if (x) return { say: `${day}: ${x.title}.`, parts: x.parts.map(p => ({ name: p.name, about: p.about, lines: p.lines.map(l => ({ t: firm(l) ? l.to : '', name: firm(l) ? nameOf(l.to, l.of) : (l.to ? title(l.name) : l.name) + (l.of && flat(l.of) !== flat(l.name) ? ` (${l.of})` : ''), text: l.text, url: l.url })) })), based: ['Written from the filings of that day.'], links: [['#brief=' + x.day, 'This day as a page'], ['#brief', 'The daily brief']] };
  return { say: `There are no filings here for ${long(q.when.from)}.${near ? ` The nearest day with some is ${long(near.day)}.` : ''}`, parts: [], links: [near && ['#brief=' + near.day, long(near.day)], ['#brief', 'The daily brief']].filter(Boolean) };
}
/** When the market in New York opens, and the days on which it does not. */
/** The hours of the exchange. bell.js and calendar.js of tSearch read the day in the question, also "new year's eve", as one that is still to come. */
async function hours(q, asked, src) {
  // "Tomorrow" is the visitor's: past midnight in Athens the day in New York is still the one before.
  const today = src.here || src.today, now = src.now ?? Date.now(), [{ named }, { bell, closures, session }, { state }] = await Promise.all([import('../tsearch/calendar.js'), import('../tsearch/bell.js'), import('../tsearch/bell-card.js')]), b = bell(asked, today, w => named(w, { today, past: /\b(?:was|did)\b/.test(q.flat) }));
  const say = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', ...(Math.abs(Date.parse(d) - Date.parse(today)) > 350 * 864e5 && { year: 'numeric' }), timeZone: 'UTC' }), span = s => `from 9:30 AM to ${s.early ? '1 PM' : '4 PM'} New York time`, ahead = closures(b?.from || today, b?.to || before(today, -366)), first = ahead.find(x => x.date >= today && x.early === /\b(?:early|half)\b/.test(q.flat)), at = b ? b.date : q.when?.one && q.when.from, it = at === today ? 'today' : at && `on ${say(at)}`;
  const next = d => { do d = before(d, -1); while (session(d).why); return session(d); }, s = at && session(at), n = !s && state(now), open = s?.why && next(at), is = at < today ? 'was' : 'is';
  return { say: b?.from ? (first ? `The next day ${first.early ? 'with an early close' : 'without trading'} is ${say(first.date)}, for ${first.why}.` : 'These are the days.') : s ? (s.why ? `The market in New York ${is} closed ${it} for ${s.why}. It ${open.date < today ? 'opened' : 'opens'} again on ${say(open.date)}, ${span(open)}.` : `The market in New York ${is} open ${it} ${span(s)}.`) : `${!b && q.names.length ? 'Only the hours of New York are here. ' : ''}The market in New York is ${n.open ? 'open' : 'closed'} now. ${[n.text, n.why].filter(Boolean).join(' ')} A usual day goes from 9:30 AM to 4 PM New York time.`,
    parts: [{ name: 'Days without trading, or with less of it', lines: ahead.slice(0, 14).map(x => ({ name: say(x.date), text: x.early ? `closes at 1 PM, ${x.why}` : `closed for ${x.why}` })) }], based: ['The regular hours of the New York Stock Exchange and Nasdaq. An extra closing is announced a week or two ahead.'], links: [['#cycle', 'The market today'], ['https://www.nyse.com/trade/hours-calendars', 'The calendar of the exchange']] };
}
async function agreement(src) {
  const x = await src.agreement(), l = agreeing(voices(x), { least: 2 }).slice(0, 10), WHO = { insiders: 'insiders', house: 'House members', pickers: 'stock pickers', known: 'well-known funds', five: 'a new holder of over 5%' };
  return { say: l.length ? `${nameOf(l[0].t, l[0].name)} has the most voices for it: ${and(Object.entries(l[0].voices).filter(([, v]) => v.say > 0).map(([k]) => WHO[k]))}.` : 'No share has two of these groups for it and none against it.', parts: l.length ? [{ name: 'Bought by several groups, sold by none', lines: l.map(r => ({ t: r.t, name: nameOf(r.t, r.name), text: and(Object.entries(r.voices).filter(([, v]) => v.say > 0).map(([k]) => WHO[k])) })), cut: true }] : [], based: ['The groups report at different times, funds up to 45 days after a quarter. Agreement says where to start reading. It does not say that a share will rise.'], links: [['#agreement', 'Where they agree']] };
}

const NONE = 'That question has no answer here.', CAN = 'You can ask who bought or sold a share, what a fund or a House member trades, how fearful a share is, and when results come. The answers come from public filings, which each page names.';
const HELP = /^(?:hi|hello|hey|help|test|what can (?:you|i|this)\b.*|(?:how|what|who|where|is|does|can|why)\b.*\b(?:this|the|your) (?:site|page|app|website|data|tool)\b.*|how (?:does|do i use) (?:this|it)(?: work)?|what is this|is (?:this|it) free|who (?:made|built|are) (?:this|you))$/;
/** What to try, for the page and for a question without an answer. */
export const EXAMPLES = ['Who bought Nvidia?', 'What does Berkshire Hathaway own?', 'What is Congress buying?', 'Biggest insider purchases this week', 'Which stocks are the most fearful?', 'What is a 10b5-1 plan?'];

/** Whether some words that are no company name a person or a fund whose trades are here, such as "Pelosi" or "Buffett". far: also among the insiders, which takes the filings of many days. */
export const knows = (text, src, far) => people(flat(text), src, Boolean(far)).then(l => l.length > 0, () => false);

/**
 * The answer to a question: { say, head, parts: [{ name, about, lines: [{ t, name, to, text, note, url }], lost, cut }], based, links: [[address, name]], go }. go: a page that is the answer by itself.
 * When nothing fits, `none` is true and `near` names companies that are written almost so. `odd`: a word stands for nobody, or a company or a person was only guessed from it. The page says so, and a place that asks without the visitor's word leaves such an answer out.
 * src: functions that load the files: names, place, insiders, holders, house, funds, gauges, reading, market, worth, next, lobbying, news, days, agreement, today, the day in New York, and here, the day of the visitor.
 */
export async function answer(text, src) { const doubt = {}, x = await reply(text, src, doubt); return doubt.odd && !x.none ? { ...x, odd: true } : x; }
async function reply(text, src, doubt) {
  const asked = plainly(text).trim(); if (/[^\P{L}\p{Script=Latin}]/u.test(asked)) return { say: 'This page understands questions in English only.', parts: [], none: true };
  const term = termOf(asked); if (term) return { head: term.name, say: term.says, parts: [], links: [['#' + term.here[0], term.here[1]], term.more && [term.more[1], term.more[0]]].filter(Boolean), term }; const own = ownDoor(asked); if (own) return own;
  const all = await src.names(), place = await src.place(); book = new Map(all.map(x => [x[0], x[2]])); const at = all.filter(x => x[1]), q = read(asked, src.today, w => Boolean(firmOf(at, w)));
  const firm = (w, near) => main(all, (w && (sure(at, w, asked) || byTicker(all, w))) || (near && w && loose(all, w, place)) || null, place);
  // "Who bought Ford" asks about the company, and "what did Buffett buy" about the person. What is no company at all may still be a person, and the other way round.
  const trades = ['trades', 'news', 'pays'].includes(q.kind), one = q.names.length === 1 && trades && (/^(?:who|whom|whos)\b/.test(q.flat) || q.by || /\b(?:anyone|anybody|someone|somebody)\b/.test(q.flat)); let who = [], m = null, rest = [...q.names];
  if (one) m = firm(rest[0]);
  if (trades && !m) for (const [i, w] of q.names.entries()) if (!i || !firm(w)) { who = await people(w, src, !new RegExp(`\\b(?:in|at|on|near|around|with|under) ${w}\\b`).test(q.flat)); if (who.length) { rest = rest.filter(x => x !== w); break; } }
  // "How many shares does Vanguard own of Apple": the first one acts, and the question is about the other.
  const acts = w => new RegExp(`\\b(?:do|does|did|is|are|has|have) (?:the )?${w} (?:own|hold|buy|sell|bought|sold|buying|selling|owning|holding|invest\\w*|add\\w*)\\b`).test(q.flat), actor = trades && !m && !who.length && rest.length > 1 && rest.find(acts); if (actor) rest = rest.filter(w => w !== actor);
  if (!m) for (const w of rest) if ((m = firm(w) || firm(w, true))) break;
  // The words as they were typed, for a sentence that names somebody who is not here.
  const typed = w => asked.match(new RegExp(w.split(' ').join('[^\\p{L}\\p{N}]+'), 'iu'))?.[0] || w, stranger = actor || (m && trades && rest.find(w => !firm(w) && !firm(w, true)));
  // "What did Apple buy": the company itself is the one that buys. A share that few funds hold has a name that mostly means something else, such as Greenland.
  const self = m && !who.length && !q.by && trades && q.names.length === 1 && acts(rest[0]), rare = m && place(m[0]) > 2500 && !/\b(?:stocks?|shares?|insiders?|ticker)\b/.test(q.flat) && !new RegExp(`\\b${m[0]}\\b`).test(asked);
  doubt.odd = !/^(?:market:|lobbying)/.test(q.kind) && Boolean((stranger && !(stranger.includes(' ') && ['buy', 'sell'].includes(q.side) && firm(rest.find(w => w !== stranger))?.[0] === m?.[0])) || self || rare || /\b(?:they|he|she|it|my|mine|me|i|we|our|this(?! (?:week|month|quarter|year))|the company|the stock|1\d{3})\b/.test(q.flat.replace(/^(?:should|can|do) i |^(?:show|tell|give) me |\bis it (?:a good )?time\b/g, '')) || (q.names.length > 0 && !m && !who.length) || (m && !q.names.some(w => firm(w)?.[0] === m[0])) || (who.length > 0 && !who[0].member && !('fund' in who[0]) && !q.names.some(w => w.includes(' '))));
  const lost = !m && !who.length && rest.length > 0, missing = () => ({ none: true, say: q.by === 'house' ? `Nobody called “${typed(rest[0])}” has reported a trade in the last 120 days. Only the House of Representatives is collected here, not the Senate.` : q.side === 'own' ? `No company here is called “${typed(rest[0])}”, and none of the well-known funds here has that name.` : trades ? `No company here is called “${typed(rest[0])}”, and nobody of that name has reported a trade lately.` : `No company here is called “${typed(rest[0])}”.`, near: rest[0].includes(' ') ? [] : suggest(all, rest[0], place, 3).filter(x => x.near).map(x => [PAGE(x.t), `${nameOf(x.t, x.c)} (${x.t})`]), parts: [], ...(q.by === 'house' && { based: [MEMBERS] }) });
  if (q.kind === 'compare') { const l = q.names.map(w => firm(w, true)).filter(Boolean), t = uniq(l.map(x => x[0])); if (t.length > 1) return { go: '#company=' + t.slice(0, 5).join(','), say: `${and(l.map(x => nameOf(x[0], x[2])))} side by side.`, parts: [], links: [['#company=' + t.slice(0, 5).join(','), 'Side by side']] }; }
  if (q.kind.startsWith('market:')) return figure(q.kind.slice(7), src).then(x => (/\b(?:will|when|next|going to)\b/.test(q.flat) ? { ...x, say: `No source here says what comes next. ${x.say}` } : x));
  const thing = q.kind === 'price' && q.names.find(w => /^(?:gold|silver|copper|oil|crude|crude oil|natural gas|bitcoin|btc|ethereum|ether|eth|crypto|euro|houses?|gas)$/.test(w)); if (thing) return { say: `The price of ${thing} is not collected here, only prices of US shares.`, parts: [], none: true };
  const plain = trades && !q.side && !q.by && !/\b(?:trades?|trading|transactions?|who|filings?|filed|insiders?)\b/.test(q.flat); if (HELP.test(q.flat)) return { none: true, say: CAN, parts: [] }; if (plain && !m && !who.length && rest.length) return { none: true, say: NONE, parts: [] };
  if (lost && ['trades', 'news', 'advice', 'price', 'mood', 'why'].includes(q.kind)) return missing();
  switch (q.kind) {
    case 'agree': return agreement(src);
    case 'pays': if (!who.length && !m) return { say: 'This was tested on five years of filings: what somebody earned who bought what insiders or House members had bought, one day after the report.', parts: [], links: [['#backtest', 'What came of following insiders'], ['#backtest=house', 'What came of following the House'], ['#fear=past', 'Did buying fear pay?']] }; break;
    case 'results': return lost ? (q.names.length && !/\b(?:results|earnings)\b/.test(q.flat) ? { none: true, say: NONE, parts: [] } : missing()) : results(q, m, src);
    case 'hours': return hours(q, asked, src);
    case 'report': return m ? { say: /\bwho is\b/.test(q.flat) ? `Who runs ${nameOf(m[0], m[2])} is not collected here, only what its insiders trade.` : `The reports of ${nameOf(m[0], m[2])} are at the SEC, and Filing Search reads them. This page only knows trades, prices and dates.`, parts: [], links: [[PAGE(m[0]), `Everything about ${nameOf(m[0], m[2])}`], ['../filing-search/', 'Filing Search']] } : { none: true, say: NONE, parts: [] };
    case 'lobbying': return lobbying(q, q.names.length ? firm(q.names[0]) : null, src);
    case 'contracts': return { go: '#contracts' + (q.names.length ? '=' + encodeURIComponent(m ? nameOf(m[0], m[2]) : q.names.join(' ')) : ''), say: 'The contracts are in the register of USAspending, which your browser asks directly.', parts: [], links: [['#contracts', 'Federal contracts']] };
    case 'puts': return { go: '#puts', say: 'These are puts under what insiders paid.', parts: [], links: [['#puts', 'Puts to sell']] };
    case 'options': return { go: '#options', say: 'The calculator shows the odds, the cost and the worst case of a trade.', parts: [], links: [['#options', 'Options calculator']] };
    case 'news': case 'why': if (!m && who.length) break; return news(q, m, src);
    case 'mood': return mood(q, m, src);
    case 'price': return m ? price(q, m, src) : prices(q, src);
    case 'advice': {
      const no = 'Nobody can read that from filings, and this page gives no advice.'; if (!m) return { say: `${no} It shows what those who have to report their trades did.`, parts: [], links: [['#agreement', 'Where they agree'], ['#insiders', 'What insiders buy'], ['#backtest', 'Does it pay to follow them?']] };
      const [x, y] = await Promise.all([aboutCompany({ ...q, by: '', side: '' }, m, src), src.reading(m[0]).catch(() => null)]); return { ...x, say: `${no} ${y?.r ? `${x.head} was ${feels(y.r.score)} on ${long(y.day)}, at ${y.r.score} of 100. ` : ''}${x.say}` };
    }
    case 'day': return oneDay(q, src);
  }
  if (who.length) { const p = who[0], x = await ('fund' in p ? aboutFund(q, p, m, src) : p.member ? aboutMember(q, who, m, src) : aboutInsider(q, who, m, src)); return { ...x, head: p.label || p.member }; }
  if (m && plain) return new RegExp(`^(?:(?:what is|whats|what about|how is|how about|tell me about|show(?: me)?|find|about|look up) )?(?:the )?${rest[0]}(?: (?:stock|shares?|company|ticker|doing))*$`).test(q.flat) ? { go: PAGE(m[0]), say: nameOf(m[0], m[2]), parts: [], links: [[PAGE(m[0]), nameOf(m[0], m[2])]] } : { none: true, say: NONE, parts: [], near: rest[0].length > 4 ? [[PAGE(m[0]), `${nameOf(m[0], m[2])} (${m[0]})`]] : [] };
  if (m) return aboutCompany(q, m, src).then(x => (stranger ? { ...x, say: `${q.side === 'own' || firm(stranger) ? `What ${firm(stranger) ? nameOf(firm(stranger)[0], firm(stranger)[2]) : `“${typed(stranger)}”`} ${q.side === 'own' ? 'owns' : 'buys and sells'} is not shown here, only the holdings of some well-known funds.` : `Nobody called “${typed(stranger)}” is among those who reported a trade in ${x.head}.`} ${x.say}` } : self ? { ...x, say: `What ${x.head} itself buys, sells or owns is not collected here, only what others did with its shares. ${x.say}` } : x));
  if (!q.side && !q.by && !q.top && !q.when && !q.latest) return { none: true, say: NONE, parts: [] };
  const left = [/\bsenat/.test(q.flat) && 'The trades of senators are not collected here, only those of the House of Representatives.', /\b(?:democrats?|republicans?)\b/.test(q.flat) && 'The reports do not name the party, so all members count here.', q.branch && 'Companies are not sorted by industry here, so all of them count.'].filter(Boolean).join(' ');
  return top(q, src).then(x => (left ? { ...x, say: `${left} ${x.say}` } : x));
}
