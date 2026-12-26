// The card for a question that the data of this site answers. site.js reads the question and finds the answer, this file only shows it.
import { h, fill } from '../assets/lib/dom.js';
import { loadData } from '../assets/lib/data.js'; import { dayOf } from '../assets/lib/day.js';
import { CITIES } from '../greek-events/cities.js'; import { toSearch } from '../greek-events/mine.js';
import { title as proper } from '../stock-trends/daily.js';
import { firmOf } from '../stock-trends/names.js';
import { business } from './firm.js';
import { OS, detect, plan } from '../dev-env-ai/planner.js';
import { goalsIn, having, inEnglish, onlyGoals } from '../dev-env-ai/goals.js';
import { othersIn } from '../dev-env-ai/wish.js';
import { eventsFor, foodFor, ownersFor, ratesFor, versionFor } from './site-answers.js';
import { sentences } from './engine.js'; import { cmd } from './cards.js'; import { snippet } from './snippets.js';
import { nf } from './chrome.js';

const ext = { target: '_blank', rel: 'noopener' }, out = (href, ...t) => h('a', { href, ...ext }, ...t), here = (href, ...t) => h('a', { href }, ...t), say = (...t) => h('div', { class: 'in-say' }, ...t), big = (...t) => h('div', { class: 'in-big' }, ...t), note = (...t) => h('div', { class: 'in-note' }, ...t), code = c => say(h('code', {}, c));
const said = (d, o = { month: 'long', day: 'numeric', year: 'numeric' }) => new Date(d.slice(0, 10) + 'T12:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', ...o }), brief = d => said(d, { weekday: 'short', month: 'short', day: 'numeric' }), many = (n, one, more = one + 's') => `${nf(n)} ${n === 1 ? one : more}`, list = l => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`), pct = x => `${+(100 * x).toFixed(x < 0.1 ? 1 : 0)}%`;
const line = (first, name, last, sub) => h('div', { class: 'fin' }, h('span', {}, first), h('span', {}, name), h('span', { class: 'amt' }, last), sub && h('span', { class: 'by' }, sub)), edgar = u => 'https://www.sec.gov/Archives/edgar/data/' + u.replace(/\/(\d{10})-(\d\d)-(\d{6})\.txt$/, '/$1$2$3/$1-$2-$3-index.htm');
/** The system of the visitor, for the commands. */
const system = () => { const s = navigator.userAgentData?.platform || navigator.platform || navigator.userAgent; return /win/i.test(s) ? 'win' : /linux|android/i.test(s) ? 'linux' : 'mac'; };

const SHOW = {
  async events(ask) {
    const what = { service: 'church service', festival: 'festival', dance: 'dance', music: 'concert' }[ask.wants === 'service' ? 'service' : ask.only] || 'event';
    if (!ask.city) return ['Greek events', say('Greek Events reads the calendars of parishes, associations and museums in these cities every day:'), say(CITIES.map((c, i) => [i > 0 && ', ', here(`../greek-events/?city=${c.id}`, c.en)]), '.')];
    const e = eventsFor(ask, await loadData(`greek-events/${ask.city}.json`)), d = e.days, span = d.open ? '' : e.last > d.from ? `, ${brief(d.from)} to ${brief(e.last)}` : `, ${brief(d.from)}`, at = d.open || !d.name ? '' : ` ${d.name}`, one = e.named === 1 && e.churches[0], there = one ? ` at ${one.name}${one.town ? ` in ${one.town}` : ''}` : e.named ? ` at ${e.named} churches of ${e.city} with this name` : ` in ${e.part || e.city}`;
    const row = x => line(brief(x.day), x.url ? out(x.url, x.title) : x.title, x.time, [x.place, !x.place.includes(x.source) && (x.town && !x.source.includes(x.town) ? `${x.source}, ${x.town}` : x.source), x.doubt && `it repeats every week and falls on ${x.doubt}, so it may not take place`].filter(Boolean).join(' · ')), rest = [ask.wants !== 'service' && e.services && many(e.services, 'church service'), e.regular && many(e.regular, 'regular item')].filter(Boolean);
    // The page opens with the same kind of events and, where it has a choice for them, the same days.
    const only = ask.wants === 'service' ? '' : ask.only || '', custom = ask.custom || '', theirs = ask.wants === 'service' ? { kind: 'service' } : only ? { kind: 'big', type: only } : /^(?:vasil|βασιλ)/.test(custom) ? { type: 'pita' } : /^(?:cross|div|καταδυ)/.test(custom) ? { kind: 'big', type: 'cross' } : { q: custom }, when = d.open ? '' : d.name === 'this weekend' ? 'weekend' : e.last === d.from ? d.from : '', same = toSearch({ city: e.id, when, ...theirs });
    return ['Greek events', e.missed && say(`No ${what} is listed ${e.missed}${at}.`), say(e.rows.length ? `${many(e.rows.length, what)}${there}${at}${span}:` : `No ${what} is listed${there}${at}${span}.`, e.early && ' The calendars may not reach that far yet.', !e.rows.length && e.later.length > 0 && ' What comes after that:'), (e.rows.length ? e.rows.slice(0, 6) : e.later).map(row),
      e.churches.length > 0 && (one || !e.rows.length || e.missed) && note(e.churches.map((c, i) => [i > 0 && ' ', c.web ? out(c.web, c.name) : c.name, c.phone && `, ${c.phone}`, c.read ? '.' : ': its calendar cannot be read here.']), e.rows.length && !e.missed ? '' : ' Ask there, because a church may not write everything in its calendar.'),
      note(e.rows.length > 6 && `${nf(e.rows.length - 6)} more are on the page. `, !d.open && !e.named && !e.part && rest.length > 0 && `The same days have ${list(rest)}. `, `From ${many(e.sources, 'calendar')} of parishes, associations and museums, read on ${said(e.updated)}. Times can change, so look at the link before you go. `, here(`../greek-events/?${same}`, same.includes('&') ? 'The same list in Greek Events' : `All of ${e.city} in Greek Events`))];
  },
  async food(ask) {
    if (!ask.city) return ['Greek food', say('Greek Events has the Greek places to eat of these cities, with a map and their hours: '), say(CITIES.map((c, i) => [i > 0 && ', ', here(`../greek-events/?city=${c.id}#food`, c.en)]), '.')];
    const f = foodFor(ask, await loadData(`greek-food/${ask.city}.json`)), what = { eat: 'place to eat', cafe: 'café or bakery', shop: 'shop' }[ask.wants], more = { eat: 'places to eat', cafe: 'cafés and bakeries', shop: 'shops' }[ask.wants], far = m => (f.miles ? (m < 161 ? 'under 0.1 mi' : `${(m / 1609).toFixed(1)} mi`) : m < 1000 ? `${Math.round(m / 50) * 50} m` : `${(m / 1000).toFixed(1)} km`);
    const open = o => (!o ? '' : o.open ? (o.till ? `open until ${o.till}` : 'open now') : o.open === false ? (o.at ? `opens ${o.day === 0 ? 'today' : o.day === 1 ? 'tomorrow' : `in ${o.day} days`} at ${o.at}` : 'closed') : 'hours may differ today');
    return ['Greek food', say(f.rows.length ? (f.near ? `The nearest ${more} to the middle of ${f.near}:` : `${many(f.rows.length, what, more)} in and around ${f.city}:`) : `The map has no Greek ${what} in ${f.city}.`), f.rows.slice(0, 6).map(s => line(s.far == null ? '' : far(s.far), out(s.web || `https://www.openstreetmap.org/${{ N: 'node', W: 'way', R: 'relation' }[s.id[0]]}/${s.id.slice(1)}`, s.name), open(s.now), s.address)),
      note(ask.best && 'The map has no ratings, so this does not say which one is the best. ', !f.near && f.rows.length > 6 && 'First come those with a Greek kitchen that the map knows most about. ', '© ', out('https://www.openstreetmap.org/copyright', 'OpenStreetMap contributors'), `, read on ${said(f.updated)}. `, here(`../greek-events/?city=${f.id}#food`, `All of ${f.city} with a map`))];
  },
  async owners(ask, { query, firm }) {
    const row = firm(await loadData('stock-trends/tickers.json'), ask.name); if (!row) return null; const days = (await loadData('stock-trends/index.json')).holders, [funds, ...filed] = await Promise.all([loadData('funds/index.json').catch(() => null), ...days.map(d => loadData(`stock-trends/holders/${d}.json`).then(l => l.map(x => ({ ...x, f: d }))))]), o = ownersFor(row, filed.flat(), funds), name = proper(row[2]); if (!o.big.length && !o.now && !o.known.length) return null;
    return [`Who owns ${name} · ${row[0]}`, o.big.length > 0 && say('Holders of over 5% who filed lately:'), o.big.slice(0, 6).map(x => line(`${x.pct}%`, out(edgar(x.u), proper(x.holder)), brief(x.day), `Schedule ${x.form}`)),
      o.now && say(h('b', {}, nf(o.now.own)), ` of the ${nf(o.now.managers)} managers who report to the SEC held its shares on ${said(o.quarter)}. In that quarter ${nf(o.now.opened)} bought in and ${nf(o.now.closed)} sold out.`), o.known.length > 0 && say('Known funds with it among their 15 largest holdings, and its part of what they report: ', list(o.known.slice(0, 8).map(k => `${k.name} (${pct(k.part)})`)), '.'),
      note(o.big.length ? '' : 'Nobody with over 5% has filed about it lately. ', `A large holder files when it passes 5% and when much changes, so an old one can be missing here. Filings from ${said(days.at(-1))} to ${said(days[0])}. Research only, not advice. `, here(`../stock-trends/#company=${encodeURIComponent(row[0])}`, `${row[0]} in Stock Trends`))];
  },
  async rates(ask) {
    const r = ratesFor(ask, await loadData('rates/index.json')), p = x => `${x.toFixed(2)}%`, flat = r.gap < 0;
    return ['US Treasury yields', r.one && [say(`${r.one.term}:`), big(p(r.one.now))], say(`${said(r.day, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}, beside ${r.one ? `${p(r.one.ago)} on ` : ''}${said(r.was)}.`), !r.one && r.rows.map(x => line(x.term, h('b', {}, p(x.now)), p(x.ago))), (ask.curve || !r.one) && say(flat ? `The curve is inverted: ten years pay ${Math.abs(r.gap).toFixed(2)} points less than three months.` : `The curve is not inverted: ten years pay ${r.gap.toFixed(2)} points more than three months.`),
      note('The par yields that the US Treasury publishes at the end of each trading day. ', here('../stock-trends/#cycle', 'The curve since 1990 and what came after it turned'))];
  },
  async version(ask) {
    const v = versionFor(ask, await loadData('versions/index.json'), dayOf()); if (!v) return null; const a = v.asked, until = x => (x ? `until ${said(x)}` : 'with no end announced'), known = a && !a.unknown, ended = known && a.over;
    return [v.name, a?.unknown && say(`The list has no ${v.name} ${v.version}.`), known ? [say(`${v.name} ${a.line}:`), big(ended ? (a.ends ? `No fixes since ${said(a.ends)}` : 'No longer gets fixes') : a.ends ? `Gets fixes until ${said(a.ends)}` : 'Gets fixes, no end announced'), say(`Its newest release is ${a.latest}. The newest of all is ${v.name} ${v.latest}.`)] : [say('The newest release:'), big(v.latest), v.live[0]?.line === v.line && say(`${v.name} ${v.line} gets fixes ${until(v.live[0].ends)}.`)],
      v.live.length > 1 && say(`${known ? 'Lines' : 'Other lines'} that get fixes: `, list(v.live.filter(x => (known ? x.line !== a.line : x.line !== v.line)).slice(0, 6).map(x => `${x.line}${x.ends ? ` until ${said(x.ends, { month: 'short', year: 'numeric' })}` : ''}`)), '.'),
      note('Dates from ', out(`https://endoflife.date/${v.slug}`, 'endoflife.date'), ` (MIT), read on ${said(v.updated)}. `, here(`../dev-env-ai/?ask=${encodeURIComponent(v.name)}`, `How to install ${v.name}`))];
  },
  /** An error, explained by the rules of Dev Env AI. They are large and load only here. */
  async error(ask) {
    const [{ explain, exampleOf, isError }, { whereIn }, { inGreek }] = await Promise.all([import('../dev-env-ai/errors.js'), import('../dev-env-ai/where.js'), ask.el ? import('../dev-env-ai/errors-el.js') : { inGreek: x => x }]); if (ask.exact && !isError(ask.text)) return ask.code ? this.code(ask.code) : null;
    const os = system(), found = explain(ask.text, os)[0], x = found && inGreek(found), at = whereIn(ask.text), t = (en, el) => (ask.el ? el : en), all = here(`../dev-env-ai/?ask=${encodeURIComponent(ask.text.slice(0, 1500))}`, t('For another system, or with the whole message, in Dev Env AI', 'Για άλλο σύστημα ή με όλο το μήνυμα, στο Dev Env AI')); if (!found) return null;
    if (!x) return ['Λάθος σε κώδικα', say('Το Dev Env AI εξηγεί αυτό το λάθος, στα αγγλικά.'), note(all)];
    const example = ask.asked && exampleOf(ask.asked, ask.text, found);
    return [t('An error', 'Λάθος σε κώδικα'), h('div', { class: 'in-big' }, x.title), example && [say(t('Explained with an example. Search for your own message to get its names and numbers.', 'Η εξήγηση είναι με ένα παράδειγμα. Ψάξε το δικό σου μήνυμα, για να πάρεις τα δικά του ονόματα και νούμερα.')), code(example)], at && say(`It happened in ${at.file}, line ${at.line}${at.name ? `, in ${at.name}` : ''}.`), say(x.why), x.steps.map(s => [say(s.say), (s.cmd || s.code) && cmd(s.cmd || s.code, ask.el)]), note(x.steps.some(s => s.cmd) && t(`The commands are for ${OS[os]}. `, `Οι εντολές είναι για ${OS[os]}. `), all)];
  },
  /** Lines to copy for a task in a language or tool. Only the file for that language loads. */
  async code(ask) {
    const files = { py: () => import('./snippets-py.js').then(m => m.SNIPPETS_PY), web: () => import('./snippets-web.js').then(m => m.SNIPPETS_WEB), work: () => import('./snippets-work.js').then(m => m.SNIPPETS_WORK) }; let q = null; for (const f of ask.files) q ??= snippet(ask.text, await files[f]()); if (!q) return null;
    return [q.label, say(q.ask), q.code.map(([what, lines]) => [what && say(what), cmd(lines, q.el)]), q.lines.map(l => say(l)), note(q.el ? 'Από: ' : 'From ', [q.source, ...q.also].map(([name, url], i) => [i ? ', ' : '', out(url, name)]), '.')];
  },
  install(ask) {
    const os = /(?<!\p{L})(?:mac|macos|macbook)(?!\p{L})/u.test(ask.what) ? 'mac' : /(?<!\p{L})(?:windows|pc)(?!\p{L})/u.test(ask.what) ? 'win' : /fedora/.test(ask.what) ? 'fedora' : /(?<!\p{L})arch(?!\p{L})/u.test(ask.what) ? 'arch' : /ubuntu|debian|linux/.test(ask.what) ? 'linux' : system(), found = detect(ask.what.replace(/^(?:the|την|το|τον) /, ''), true), other = found.tools.length ? [] : othersIn(ask.what); if (other.length) return [`Install ${list(other.map(o => o.name))}`, other.map(o => say(`${o.name}: `, out(o.link, 'its own instructions'))), note('Dev Env AI has no commands of its own for ', other.length > 1 ? 'these' : 'this', '. ', here('../dev-env-ai/', 'What it can set up'))]; if (!found.tools.length || found.tools.length > 6) return null;
    const names = plan(found, os).steps.filter(s => found.tools.includes(s.id)).map(s => s.name), body = h('div', {}), draw = k => { const p = plan(found, k); fill(body, say(`On ${OS[k]}:`), p.steps.map(s => (s.commands?.length ? [s.commands.filter(c => !c.startsWith('$')).map(code), s.commands.some(c => c.startsWith('$')) && say(`${s.name} also has to go onto the path of Windows. The whole plan does that.`)] : say(`${s.name}: `, s.link ? out(s.link, 'its own instructions') : 'there already'))), say('Or on ', Object.keys(OS).filter(x => x !== k).map((x, i) => [i > 0 && ', ', h('button', { class: 'linkish', type: 'button', onclick: () => draw(x) }, OS[x])]), '.')); }; draw(os);
    return [`Install ${list(names)}`, body, note('From Dev Env AI. ', here(`../dev-env-ai/?ask=${encodeURIComponent(ask.what)}`, 'The whole plan, with what is on your computer already and the way back'))];
  },
  make(ask) {
    const said = inEnglish(ask.what), learn = /^learn/.test(said), named = detect(said, true).tools.length > 0, goals = goalsIn(said).filter(g => (learn ? g.name === 'learning to program' : /^an? /.test(g.name))); if (!goals.length) return null; if (named) return learn ? null : SHOW.install({ what: said }); if (!onlyGoals(ask.what)) return null;
    return [learn ? 'Languages to start with' : `Ways to make ${list(goals.map(g => g.name))}`, goals.map(g => [goals.length > 1 && say(`For ${g.name}:`), g.ways.map(w => say(here(`../dev-env-ai/?ask=${encodeURIComponent(having(ask.what, w.way))}`, w.way), `: ${w.why}`)), g.note && note(g.note)]), note('From Dev Env AI. Each one leads to the commands that set it up on your computer.')];
  },
};

/**
 * Fills the box with the answer to a question that site.js has read. A question without an answer in the data takes the box away.
 * odd: is this a word that no page has? pageOf: the page of a company by the name it files under.
 */
export async function show(box, ask, { query, odd, pageOf }) {
  const firm = (all, name) => { const x = firmOf(all, name, query, odd), d = x && pageOf(x[2]); return x && (!d || business(d)) ? x : null; };
  try { const l = await SHOW[ask.kind](ask, { firm }); if (!l) return box.remove(); const [label, ...body] = l; box.hidden = false; fill(box, h('div', { class: 'ov-label' }, label), body); }
  catch { box.hidden = false; fill(box, h('div', { class: 'ov-label' }, ask.el ? 'Αυτό το site' : 'This site'), say(ask.el ? 'Η απάντηση δεν φόρτωσε. ' : 'The data for this did not load. ', h('button', { class: 'linkish', type: 'button', onclick: () => show(box, ask, { query, odd, pageOf }) }, ask.el ? 'Δοκίμασε ξανά' : 'Try again'))); }
}
