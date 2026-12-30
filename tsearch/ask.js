// The questions an assistant can ask this site, as tools with typed inputs and plain text answers. No DOM and no network: `get(path)` brings a file of /data.
import { Engine, sentences } from './engine.js';
import { chain } from './answers.js';
import { words } from './text.js'; import { mostGreek } from './most.js';
import { counted, symbolOf } from '../stock-trends/market.js';
import { events } from '../stock-trends/following.js'; import { byTicker } from '../stock-trends/names.js'; import { companyOf, placeOf, sharing } from '../stock-trends/same.js'; import { unpackFunds } from '../stock-trends/funds.js';
import { title as proper } from '../stock-trends/title.js';
import { BANDS, PARTS, bandOf, rowOf, verdict } from '../stock-trends/gauge.js'; import { preferGauge } from '../stock-trends/prices.js';
import { CITIES } from '../greek-events/cities.js'; import { sortDays } from '../greek-events/daynames.js'; import { doubts, keyFor } from '../greek-events/doubt.js';
import { DAY_TOOLS, dayTools } from './ask-days.js';
import { PLANET_TOOLS, planetTools } from './ask-planets.js';
import { CLUB_TOOLS, clubTools } from './ask-clubs.js'; import { RELEASE_TOOLS, releaseTools } from './ask-releases.js';
import { PRIZE_TOOLS, prizeTools } from './ask-prizes.js'; import { PRESS_TOOLS, pressTools } from './ask-press.js';
import { AskError, check, day, text, tool, whole, yes } from '../assets/lib/tools.js';

/** Fear and greed with the newest prices. The file with those may be missing. */
const gaugeNow = async get => preferGauge(await get('backtest/gauge.json'), await (async () => get('backtest/live.json'))().catch(() => null));

export const TOOLS = [
  tool('search', 'Search tSearch', 'Search thousands of Wikipedia articles and short notes on markets, finance, technology, science, history and Greece. Returns ranked pages with a passage from each, and the sentences that fit the question best. Works in English and with Greek titles.', { query: text('What to look for, in words'), limit: whole('How many pages', 1, 20, 8) }, ['query']),
  tool('get_node', 'Read a page', 'The full text that tSearch keeps of one page, its place among the most linked pages, the topic it belongs to and its strongest links.', { name: text('Title of the page. Other names work too, such as WW2 or Ελλάδα') }, ['name']),
  tool('neighbors', 'Linked pages', 'The pages that link to a page or that it links to, the most linked ones first.', { name: text('Title of the page'), limit: whole('How many pages', 1, 100, 25) }, ['name']),
  tool('path', 'How two pages are connected', 'The shortest chain of links between two pages, with a sentence that names both when there is one.', { from: text('Title of the first page'), to: text('Title of the second page') }, ['from', 'to']),
  tool('community_summary', 'The topic around a page', 'The group of closely linked pages that a page belongs to: how large it is, its main words and its most linked members.', { name: text('Title of any page of the group'), limit: whole('How many members', 1, 60, 20) }, ['name']),
  tool('company_filings', 'Public filings about a company', 'What was filed about a US listed company in the last four weeks or so: trades of its insiders (SEC Form 4), holders of over 5% (Schedules 13D and 13G) and trades of House members. Each line has the link to the filing. Research only, not advice.', { company: text('Ticker or name, such as NVDA or Apple') }, ['company']),
  tool('filings_day', 'The filings of one day', 'What insiders, House members and large holders filed on one trading day in the US, with links. Research only, not advice.', { day: day('The day as YYYY-MM-DD. Leave it out for the latest one') }),
  tool('fear_and_greed', 'Fear and greed for one company', 'How a US listed company stands between 0, panic, and 100, euphoria, by its closing prices, and what came of buying at that level since 2022. Without a company: those that known funds own, the most fearful first. The answer names the day of the prices. Research only, not advice.', { company: text('Ticker or name. Leave it out for the list'), greedy: yes('The greediest first instead'), limit: whole('How many companies of the list', 1, 50, 15) }),
  tool('greek_events', 'Greek community events', `Events of Greek parishes, associations, museums and festivals, read every day from their own calendars. Cities: ${CITIES.map(c => c.en).join(', ')}.`, { city: text('Name of the city, in English or Greek'), from: day('First day as YYYY-MM-DD. Leave it out for today in that city'), days: whole('How many days', 1, 60, 7), regular: yes('Also the regular programme, such as classes and office hours') }, ['city']),
  ...DAY_TOOLS, ...PLANET_TOOLS, ...CLUB_TOOLS, ...RELEASE_TOOLS, ...PRIZE_TOOLS, ...PRESS_TOOLS,
  tool('status', 'How fresh the data is', 'When each collection behind the other tools was last read, and how much it holds.', {}),
];

export { AskError };
export const checked = (name, args) => check(TOOLS, name, args);

const nf = n => n.toLocaleString('en-US'), many = (n, one, more = one + 's') => `${nf(n)} ${n === 1 ? one : more}`, SITE = 'https://theoko.github.io', link = d => (d.note ? `${SITE}/tsearch/?note=${encodeURIComponent(d.note)}` : d.url), kind = d => (d.note ? 'note' : 'Wikipedia'), when = iso => `${iso.slice(0, 10)}${iso.length > 10 ? ` ${iso.slice(11, 16)} UTC` : ''}`;
const first = d => { const s = sentences(d.b)[0] || ''; return s.length > 170 ? s.slice(0, 160).replace(/\s+\S*$/, '') + '…' : s; };
const plus = (d, n) => new Date(Date.parse(d + 'T00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const todayIn = (tz, now) => { const p = {}; for (const x of new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now)) p[x.type] = x.value; return `${p.year}-${p.month}-${p.day}`; };

/** Everything the tools share. `get(path)` answers with a parsed file of /data and may be asked again and again. */
export function asker(get, clock = Date.now) {
  let known = null;
  /** The engine is built once for each version of the index. */
  async function engine() { const [d, ix] = await Promise.all([get('tsearch/docs.json'), get('tsearch/index.json')]); if (known?.d !== d) known = { d, E: Engine.build(d.docs, ix, { ready: (async () => get('tsearch/words.json'))().catch(() => null) }), updated: d.updated }; return known.E; }
  function find(E, name) {
    const r = E.read(name), i = r.whole ?? E.title(name) ?? E.docs.find(d => d.t.split(' — ')[0].toLowerCase() === name.toLowerCase())?.i; if (i != null) return E.docs[i];
    const near = [...new Set([...E.complete(name, 5), ...E.search(E.suggest(name) || name, { limit: 5 }).hits.map(x => x.d.t)])].slice(0, 6); throw new AskError(`tSearch has no page called "${name}".${near.length ? ` Close ones: ${near.join('; ')}.` : ''}`);
  }
  /** The company that was asked for. Of several with the same word it is the one that most funds hold, and `also` names the others, so that the assistant can ask which one is meant. */
  async function firm(company) {
    const all = await get('stock-trends/tickers.json'), exact = byTicker(all, company); if (exact) return { all, c: exact, also: '' };
    const place = await get('funds/index.json').then(j => placeOf(unpackFunds(j).shares), () => undefined), c = companyOf(all, company, place); if (!c) throw new AskError(`No company at the SEC fits "${company}". Try its ticker.`);
    const rest = sharing(all, company, place).filter(x => x[1] !== c[1]); return { all, c, also: rest.length ? ` Also with "${company}" in the name: ${rest.slice(0, 6).map(x => `${proper(x[2])} (${x[0]})`).join(', ')}${rest.length > 6 ? ` and ${rest.length - 6} more` : ''}.` : '' };
  }
  const links = (E, i) => [...new Set(E.nb[i])].sort((a, b) => E.ix.pr[b] - E.ix.pr[a]), topic = (E, i) => { const c = E.ix.com[i], n = E.ix.names[c]; return n ? { c, name: E.docs[n.top[0]].t, size: n.size, terms: n.terms } : { c, name: '', size: E.ix.com.filter(x => x === c).length, terms: [] }; };

  const does = {
    ...dayTools(clock, todayIn), ...planetTools(clock), ...clubTools(), ...releaseTools(clock, todayIn), ...prizeTools(get), ...pressTools(get),
    async search({ query, limit }) {
      const E = await engine(), fix = E.suggest(query), r = E.search(fix || query, { limit }); if (!r.hits.length) return `Nothing in tSearch fits "${query}". It holds ${many(E.base, 'page')}, so this says nothing about the rest of the web.`;
      const lost = fix || r.exact || r.found.length ? [] : words(mostGreek(query)).filter(w => E.absent(w)), said = [fix && `"${query}" was read as "${fix}".`, lost.length && `No page has ${lost.map(w => `"${w}"`).join(' or ')}, so these pages are about the other words only.`, ...r.found.map(f => `"${f.name}" was read as ${E.docs[f.i].t}.`)].filter(Boolean), sum = lost.length ? null : E.overview(r);
      return [`${many(r.total, 'page')} for "${fix || query}", the best ${r.hits.length}. ${said.join(' ')}`.trim(), ...(sum ? ['', 'The sentences that fit best, word for word from the pages:', ...sum.map(x => `- ${x.s} [${x.d.t}]`)] : []), '', ...r.hits.map((x, n) => `${n + 1}. ${x.d.t} (${kind(x.d)}, ${link(x.d)})\n   ${E.snippet(x.d, r.marks, 260)}`)].join('\n');
    },
    async get_node({ name }) {
      const E = await engine(), d = find(E, name), nb = links(E, d.i), g = topic(E, d.i);
      return [`${d.t}${d.e ? ` / ${d.e}` : ''}`, `${kind(d)}, ${link(d)}`, `Place ${nf(E.rank(d.i))} of ${nf(E.base)} by links. ${many(nb.length, 'linked page')}.${g.name ? ` Topic: ${g.name}, ${many(g.size, 'page')}.` : ''}`, '', d.b, ...(nb.length ? ['', `Strongest links: ${nb.slice(0, 15).map(i => E.docs[i].t).join('; ')}.`] : []), ...(d.note ? [] : ['', 'Text from Wikipedia, CC BY-SA 4.0.'])].join('\n');
    },
    async neighbors({ name, limit }) {
      const E = await engine(), d = find(E, name), nb = links(E, d.i); if (!nb.length) return `${d.t} has no links to other pages of tSearch.`; return [`${d.t} is linked with ${many(nb.length, 'page')}.${nb.length > limit ? ` The ${limit} most linked ones:` : ''}`, ...nb.slice(0, limit).map(i => `- ${E.docs[i].t} (place ${nf(E.rank(i))}): ${first(E.docs[i])}`)].join('\n');
    },
    async path({ from, to }) {
      const E = await engine(), a = find(E, from), b = find(E, to); if (a.i === b.i) return `Both names lead to the same page, ${a.t}.`; const p = chain(E.nb, E.ix.pr, a.i, b.i, 14); if (!p) return `No chain of links joins ${a.t} and ${b.t}.`;
      const bare = d => ' ' + words(d.t.replace(/\s*\(.*$/, '')).join(' ') + ' ', said = (x, y) => { for (const d of [x, y]) for (const s of sentences(d.b)) { const f = ' ' + words(s).join(' ') + ' '; if (f.includes(bare(x)) && f.includes(bare(y))) return `"${s}" [${d.t}]`; } return ''; };
      const steps = p.slice(1).map((i, n) => { const x = E.docs[p[n]], y = E.docs[i], s = said(x, y); return `- ${x.t} and ${y.t} are linked${s ? `: ${s}` : '.'}`; }), both = links(E, a.i).filter(i => E.nb[b.i].includes(i)).slice(0, 8);
      return [p.length === 2 ? `${a.t} and ${b.t} are linked directly.` : `${a.t} and ${b.t} are ${p.length - 1} steps apart: ${p.map(i => E.docs[i].t).join(' → ')}.`, ...steps, ...(both.length ? [`Both are also linked with: ${both.map(i => E.docs[i].t).join('; ')}.`] : []), `Map: ${SITE}/tsearch/graph.html?path=${encodeURIComponent(`${a.t}|${b.t}`)}`].join('\n');
    },
    async community_summary({ name, limit }) {
      const E = await engine(), d = find(E, name), g = topic(E, d.i), all = E.docs.slice(0, E.base).filter(x => E.ix.com[x.i] === g.c).sort((x, y) => E.ix.pr[y.i] - E.ix.pr[x.i]), notes = all.filter(x => x.note).length;
      return [`${d.t} belongs to a group of ${many(all.length, 'page')}${g.name ? ` around ${g.name}` : ''}, ${many(notes, 'note')} and ${many(all.length - notes, 'article')}.${g.terms.length ? ` Its main words: ${g.terms.join(', ')}.` : ''}`, 'The groups were found from the links alone, with the Louvain method.', '', ...all.slice(0, limit).map(x => `- ${x.t}: ${first(x)}`), ...(all.length > limit ? [`and ${nf(all.length - limit)} more.`] : [])].join('\n');
    },
    async company_filings({ company }) {
      const [{ all, c, also }, ix, house, highs] = await Promise.all([firm(company), get('stock-trends/index.json'), get('stock-trends/congress.json'), get('stock-trends/highs.json')]);
      const days = (name, l) => Promise.all(l.map(async d => (await get(`stock-trends/${name}/${d}.json`)).map(r => ({ ...r, f: d })))).then(x => x.flat()), [insiders, holders] = await Promise.all([days('insiders', ix.insiders), days('holders', ix.holders)]);
      const l = events([{ k: c[1], t: c[0], c: c[2] }], { all, insiders: (x => [...x.rows, ...x.away])(counted(insiders, highs)), holders, house: house.filings }), since = ix.insiders.at(-1), head = `${proper(c[2])} (${c[0]}), filings since ${since}, last read ${when(ix.updated)}.${also}`;
      if (!l.length) return `${head}\nNothing was filed about it by insiders, holders of over 5% or House members.`;
      return [head, ...l.slice(0, 60).map(e => `- ${e.f}: ${e.text}${e.note ? `, ${e.note[0].toLowerCase() + e.note.slice(1)}` : ''}. ${e.url}`), ...(l.length > 60 ? [`and ${l.length - 60} more on ${SITE}/stock-trends/#company=${encodeURIComponent(c[0])}`] : []), 'From SEC EDGAR and the Clerk of the House. Research only, not advice.'].join('\n');
    },
    async filings_day({ day: d }) {
      const l = await get('stock-trends/days.json'), x = d ? l.find(b => b.day === d) : l[0]; if (!x) throw new AskError(`There is no trading day ${d} here. The days run from ${l.at(-1).day} to ${l[0].day}, without weekends and holidays.`);
      return [`${x.day}. ${x.title}.`, ...x.parts.flatMap(p => ['', p.name + (p.about ? `. ${p.about}` : ''), ...p.lines.map(y => `- ${y.name}${y.of ? ` (${y.of})` : ''}: ${y.text}${y.url ? ` ${y.url}` : ''}`)]), '', 'From SEC EDGAR and the Clerk of the House. Research only, not advice.'].join('\n');
    },
    async fear_and_greed({ company, greedy, limit }) {
      const d = await gaugeNow(get), sign = x => `${x < 0 ? '−' : '+'}${Math.abs(x * 100).toFixed(1)}%`, usd = v => v.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: v < 1 ? 4 : 2 }), band = r => BANDS[bandOf(r.score)][0].toLowerCase(), under = r => (r.below > -0.005 ? 'at its highest price of the year' : `${Math.round(-100 * r.below)}% under its highest price of the year`);
      const last = `${d.source ? `The prices are from ${d.source}, collected ${d.updated}. What came of buying at a level was worked out from prices that the SEC publishes.` : 'The prices come from files of the SEC that appear two to four weeks late.'} It says how a price moved, not what a company is worth. Not the index of CNN. Research only, not advice.`, page = `${SITE}/stock-trends/#sentiment=fear`;
      if (!company) {
        const names = new Map((await get('stock-trends/tickers.json')).map(x => [symbolOf(x[0]), x[2]])), good = Object.keys(d.good).map(t => rowOf(d, t)).filter(Boolean), l = good.sort((a, b) => (greedy ? b.score - a.score : a.score - b.score) || (a.t < b.t ? -1 : a.t > b.t ? 1 : 0)).slice(0, limit), n = BANDS.map(([name], b) => `${good.filter(r => bandOf(r.score) === b).length} in ${name.toLowerCase()}`);
        return [`${many(good.length, 'company', 'companies')} that known funds own, by closing prices up to ${d.day}: ${n.join(', ')}.`, `The ${greedy ? 'greediest' : 'most fearful'} first, from 0, panic, to 100, euphoria:`, ...l.map(r => `- ${r.t}, ${proper(names.get(r.key) || r.c).trim()}: ${r.score}, ${band(r)}, ${usd(r.price)}, ${under(r)}`), '', page, last].join('\n');
      }
      const { c, also } = await firm(company), r = rowOf(d, c[0]); if (!r) return `${proper(c[2])} (${c[0]}) has no number. Its price is known on too few days of the last year.${also}`;
      const at = bandOf(r.score), s = d.past.spans[63], g = at < 2 ? s.fear : at > 2 ? s.greed : s.bands[2], who = at < 2 ? 'in fear' : at > 2 ? 'in greed' : 'at a neutral level', says = { better: 'That is more than the others, and the gap is larger than luck alone explains.', worse: 'That is less than the others, and the gap is larger than luck alone explains.', same: g && `A gap of ${sign(g.over)} can be luck.`, early: 'There are too few months to tell more.' };
      return [`${proper(c[2])} (${c[0]}): ${r.score} of 100, ${band(r)}, by closing prices up to ${d.day}. 0 is panic, 100 is euphoria.${also}`, `The price was ${usd(r.price)}, ${under(r)}.`, ...Object.values(PARTS).map(([w, name, what], i) => r.parts[i] != null && `- ${name}: ${r.parts[i]} of 100, counts for ${w}. It is ${what}.`).filter(Boolean),
        ...(r.good ? [[r.funds && `It is among the ten largest positions of ${many(r.funds, 'known fund')}`, r.pickers && `${many(r.pickers, 'stock picker')} own it`].filter(Boolean).join('. ') + `, by the reports for the quarter to ${d.quarter}.`].filter(x => x[0] !== ',') : ['No known fund has it among its ten largest positions, so what is said below about the past comes from other companies.']),
        ...(g ? ['', `Did it pay before? Between ${d.past.from} and ${d.past.to} companies that known funds owned stood ${who} at the start of a month ${nf(g.n)} times. 3 months later they had made ${sign(g.mean)} on average, all these companies together ${sign(g.all)} and the S&P 500 ${sign(g.market)}. ${says[verdict(g)]}`] : []), '', page, last].join('\n');
    },
    async greek_events({ city, from, days, regular }) {
      const q = words(city).join(' '), c = CITIES.find(x => x.id === city || words(x.en).join(' ') === q || words(x.el).join(' ') === q) || CITIES.find(x => (' ' + words(`${x.en} ${x.el}`).join(' ') + ' ').includes(` ${q} `)); if (!c) throw new AskError(`No calendar for "${city}". Cities: ${CITIES.map(x => x.en).join(', ')}.`);
      const j = await get(`greek-events/${c.id}.json`), a = from || todayIn(j.tz || c.tz, clock()), z = plus(a, days), l = sortDays(j.events).filter(e => e.kind !== 'day').filter(e => e.start.slice(0, 10) < z && (e.start.slice(0, 10) >= a || (e.end || '').slice(0, 10) > a)), show = l.filter(e => regular || e.kind !== 'regular').sort((x, y) => x.start.localeCompare(y.start)), hid = l.length - show.length, ask = doubts(j.events, c.country);
      const head = `Greek community events in ${c.en}, ${a} to ${plus(z, -1)}, in the time of the city. Read ${when(j.updated)} from ${many(j.sources.filter(s => s.events > 0).length, 'calendar')}.`, rest = hid ? `${many(hid, 'regular item')}, such as classes and office hours, are left out. Ask with regular set to true to see them.` : ''; if (!show.length) return [head, 'Nothing is listed.', rest].filter(Boolean).join('\n');
      return [head, ...show.slice(0, 60).map(e => `- ${e.start.slice(0, 10)}${e.allDay || e.start.length < 11 ? '' : ` ${e.start.slice(11, 16)}`}: ${e.title}${e.place ? `, ${e.place}` : ''}. ${e.source}.${ask.has(keyFor(e)) ? ` It repeats every week and falls on ${ask.get(keyFor(e))[0]}, so it may not take place.` : ''} ${e.url}`), show.length > 60 && `and ${show.length - 60} more. Ask for fewer days.`, rest, `Times can change, so check the link before going.`].filter(Boolean).join('\n');
    },
    async status() { return (await freshness(get)).map(x => `- ${x.name}: ${x.error ? 'did not load' : `${x.what}, read ${when(x.updated)}`}`).join('\n'); },
  };
  return { async run(name, args) { if (!Object.hasOwn(does, name)) throw new AskError(`There is no tool called "${String(name).slice(0, 60)}".`); return does[name](checked(name, args)); } };
}

/** What each collection holds and when it was read. One that does not load is named and does not hide the others. */
export async function freshness(get) {
  const list = [
    ['tSearch', './', async () => { const [d, ix] = await Promise.all([get('tsearch/docs.json'), get('tsearch/index.json')]), n = d.docs.filter(x => x[3]).length; return [d.updated, `${many(d.docs.length - n, 'article')}, ${many(n, 'note')} and ${many(ix.edges.length / 2, 'link')}`]; }],
    ['Public filings', '../stock-trends/', async () => { const x = await get('stock-trends/index.json'); return [x.updated, `${many(x.insiders.length, 'trading day')} of insiders and holders`]; }],
    ['House members', '../stock-trends/#congress', async () => { const x = await get('stock-trends/congress.json'); return [x.updated, many(Object.keys(x.filings).length, 'report')]; }],
    ['Fund holdings', '../stock-trends/#funds', async () => { const x = await get('funds/index.json'); return [x.updated, `${many(x.managers, 'manager')}, quarter to ${x.quarters.at(-1)}`]; }],
    ['Fear and greed', '../stock-trends/#sentiment=fear', async () => { const x = await gaugeNow(get); return [x.updated, `${many(Object.keys(x.v).length, 'company', 'companies')}, prices to ${x.day}`]; }],
    ['Interest rates', '../stock-trends/#cycle', async () => { const x = await get('rates/index.json'); return [x.updated, `${many(x.gaps.length, 'month')}, yields to ${x.now[0]}`]; }],
    ['Greek community events', '../greek-events/', async () => { const l = await get('greek-events/index.json'); return [l.map(x => x.updated).sort()[0], `${many(l.reduce((s, x) => s + x.events, 0), 'event')} in ${many(l.length, 'city', 'cities')}`]; }],
    ['Greek news sites', '../greece-news-sites/', async () => { const x = await get('greek-news/index.json'); return [x.updated, `${many(x.sites.length, 'site')}, ${many(x.months.length, 'month')} to ${x.month}`]; }],
    ['Winners of prizes', './', async () => { const x = await get('prizes/index.json'); return [x.updated, many(Object.keys(x.prizes).length, 'prize')]; }],
    ['Options gamma', '../0dte/', async () => { const x = await get('gamma/index.json'), n = Math.max(0, ...Object.values(x.days).map(l => l.length)); return [x.updated, `${many(n, 'day')} of readings`]; }],
    ['Tool versions', '../dev-env-ai/', async () => { const x = await get('versions/index.json'); return [x.updated, many(Object.keys(x.tools || {}).length, 'tool')]; }],
  ];
  return Promise.all(list.map(async ([name, href, f]) => { try { const [updated, what] = await f(); if (!updated) throw new Error('no date'); return { name, href, updated, what }; } catch (e) { return { name, href, error: String(e.message || e) }; } }));
}
