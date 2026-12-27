// A report on one page: what its numbers did in three plain sentences, the main lines, why they moved in the company's own words, what stands out among the subjects of subjects.js, and what it says nothing about. No DOM and no network.
// The page writes only the sentences about numbers, which it can check. Everything else is a sentence of the report as it stands there, chosen by its words.
import { ALL, KEY, TOLD, asked, coin, describes, lineOf, partQuestion, reply, take, value, at, whys } from './ask.js';
import { moved } from './figures.js';
import { amounts } from './search.js';
import { overview, subjectName } from './subjects.js';

const num = (n, el, most, least = 0) => n.toLocaleString(el ? 'el-GR' : 'en-US', { maximumFractionDigits: most, minimumFractionDigits: least });
const NAMES = { buyback: 'Αγόρασε δικές της μετοχές', dividend: 'Μερίσματα', shares: 'Νέες μετοχές που πούλησε', debt: 'Δάνεια και ομόλογα' };
/** What each group looks at, in the order of the page: [title, title in Greek, subjects, how many sentences at most]. */
const GROUPS = [['What may be trouble', 'Τι ίσως είναι πρόβλημα', ['going', 'default', 'weakness', 'restated', 'listing', 'covenants', 'impairment', 'layoffs', 'law', 'cyber'], 5], ['Business and shares', 'Δουλειές και μετοχές', ['deals', 'after', 'people', 'tariffs', 'customers', 'buyback', 'dividend', 'shares', 'orders'], 5], ['What it expects', 'Τι περιμένει', ['outlook'], 3]];
/** A loan has conditions in every report. They are news when one was broken or lifted. */
const NEWS = { covenants: /\b(?:waive[rd]?s?|breach\w*|violat\w*|default(?:ed)?|not in compliance|did not (?:meet|comply))\b/i, people: /\b(?:chief \w+(?: and \w+)? officer|president|CEO|CFO|chair(?:man|woman|person)?)\b/i };
const LONG = 420, year = p => p.was && p.now.col.end != null && p.was.col.end != null && Math.abs((p.now.col.end - p.was.col.end) / (365.25 * 864e5) - 1) < 0.08;

/** "Its sales rose 11.1% to $400 million, but its profit fell 4.3% to $33 million": what the numbers did, for somebody who has never read a report. */
export function tale(doc, el = false) {
  const c = coin(doc), t = (en, gr) => (el ? gr : en), out = [], line = id => { const x = take(id, doc); return x?.spans.length ? x : null; }, sales = line('revenue'), net = line('netinc'), a = sales?.spans.find(p => p.now.col.months), b = net && (net.spans.find(p => p.now.col.months === a?.now.col.months) || (!a && net.spans.find(p => p.now.col.months))), lead = a || b, pre = /before (?:provision for )?(?:income )?tax/i.test(net?.label || ''); if (lead) {
    const yearly = [a, b].filter(Boolean).every(year), cap = s => s[0].toUpperCase() + s.slice(1), pct = s => `${num(Math.abs(s) * 100, el, 1)}%`, parts = [];
    /** How a number that is no loss moved: 1 up, -1 down, 0 the same, and the words for it. */
    const went = (x, p, en, gr) => { const say = value(x, c, el, true), now = say(p.now), m = yearly && moved(p.now, p.was), many = !gr.startsWith('τα'); if (!m || m.share == null) return [null, t(`${en} ${many && en === 'its sales' ? 'were' : 'was'} ${now}`, `${gr} ήταν ${now}`)]; if (Math.abs(m.share) < 5e-4) return [0, t(`${en} stayed at ${now}`, `${gr} έμειναν στα ${now}`)]; const up = m.by > 0; if (Math.abs(m.share) >= 3) return [1, t(`${en} grew from ${say(p.was)} to ${now}`, `${gr} πήγαν από ${say(p.was)} σε ${now}`)]; return [up ? 1 : -1, t(`${en} ${up ? 'rose' : 'fell'} ${pct(m.share)} to ${now}`, `${gr} ${up ? 'αυξήθηκαν' : 'μειώθηκαν'} κατά ${pct(m.share)}, σε ${now}`)]; };
    if (a) parts.push(went(sales, a, 'its sales', 'οι πωλήσεις της'));
    if (b) {
      const say = value(net, c, el, true), size = cell => say({ ...cell, v: Math.abs(cell.v) }), now = b.now.v, was = yearly ? b.was.v : null;
      if (now >= 0 && (was == null || was >= 0)) parts.push(went(net, b, pre ? 'its profit before taxes' : 'its profit', pre ? 'τα κέρδη της πριν από τους φόρους' : 'τα κέρδη της')); else if (was == null) parts.push([null, t(`it lost ${size(b.now)}`, `έχασε ${size(b.now)}`)]);
      else if (now < 0 && was < 0) parts.push([now > was ? 1 : -1, now === was ? t(`it lost ${size(b.now)}`, `έχασε ${size(b.now)}`) : t(`it lost ${size(b.now)}, ${now > was ? 'less' : 'more'} than the ${size(b.was)} of a year before`, `έχασε ${size(b.now)}, ${now > was ? 'λιγότερα' : 'περισσότερα'} από τα ${size(b.was)} που είχε χάσει έναν χρόνο πριν`)]);
      else parts.push([now < 0 ? -1 : 1, now < 0 ? t(`a profit of ${size(b.was)} turned into a loss of ${size(b.now)}`, `από κέρδη ${size(b.was)} πέρασε σε ζημιά ${size(b.now)}`) : t(`a loss of ${size(b.was)} turned into a profit of ${size(b.now)}`, `από ζημιά ${size(b.was)} πέρασε σε κέρδη ${size(b.now)}`)]);
    }
    const against = parts.length === 2 && parts[0][0] && parts[1][0] && parts[0][0] !== parts[1][0], told = parts.map(x => x[1]).join(against ? t(', but ', ', αλλά ') : t(' and ', ' και ')); out.push(`${cap(at(lead.now.col, el))}${t(' ', ' ')}${told}${yearly && !/ of a year before$| έναν χρόνο πριν$/.test(told) ? t(', against the same time a year before', ', σε σχέση με έναν χρόνο πριν') : ''}.`);
  }
  const m = line('netm'), p = m && (m.spans.find(x => x.months === lead?.months) || m.spans[0]), hundred = t(`${c}100`, `100 ${c.trim()}`), coins = v => { const n = num(Math.abs(v), el, 2, 2); return el ? `${n} ${c.trim()}` : `${c}${n}`; };
  if (p && !pre && Math.abs(p.now.v) <= 100) { const was = year(p) && Math.abs(p.was.v) <= 100 ? p.was.v : null, now = p.now.v; out.push(now >= 0 ? t(`Of every ${hundred} of sales, ${coins(now)} was left as profit${was == null || was < 0 ? '' : coins(was) === coins(now) ? ', the same as a year before' : `. A year before it was ${coins(was)}`}.`, `Από κάθε ${hundred} πωλήσεων έμειναν ${coins(now)} κέρδος${was == null || was < 0 ? '' : coins(was) === coins(now) ? ', όσο και έναν χρόνο πριν' : `. Έναν χρόνο πριν ήταν ${coins(was)}`}.`) : t(`For every ${hundred} of sales it lost ${coins(now)}.`, `Για κάθε ${hundred} πωλήσεων έχασε ${coins(now)}.`)); }
  const cash = line('cash'), debt = line('debt'), d = cash?.spans[0], e = debt?.spans[0]; if (d || e) { const both = d && e && d.now.col.end === e.now.col.end && d.now.col.year === e.now.col.year, have = d && value(cash, c, el, true)(d.now), owe = e && value(debt, c, el, true)(e.now); out.push(`${cap2(at((d || e).now.col, el))} ${both ? t(`it had ${have} in cash and owed ${owe} in loans and notes`, `είχε ${have} σε μετρητά και χρωστούσε ${owe} σε δάνεια και ομόλογα`) : d ? t(`it had ${have} in cash`, `είχε ${have} σε μετρητά`) : t(`it owed ${owe} in loans and notes`, `χρωστούσε ${owe} σε δάνεια και ομόλογα`)}.`); }
  return out;
}
const cap2 = s => s[0].toUpperCase() + s.slice(1);

/** A sentence that leans on the one before it says little alone. */
const HANGS = /^(?:The (?:plaintiffs?|complaint|court|case|charges?|write-?downs?|amounts?|impairments?|notes?|award|settlement|jury)|It|This|These|They|Such|Those|He|She|However|In addition|Accordingly|As a result)\b/;
/** One sentence out of several: with an amount, new since the report before, and short enough to read at a glance. */
const best = (l, used) => l.filter(x => !used.has(x.s) && x.s.length <= LONG).map((x, i) => [x, (amounts(x.s, 'any').length ? 4 : 0) + (x.fresh ? 2 : 0) - (HANGS.test(x.s) ? 5 : 0) + (x.s.length < 260 ? 1 : 0), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2])[0]?.[0];

/** "The largest is Services: $27 billion" says what it is the largest of. */
const largest = (s, i) => s.replace(/^The largest is ([^:]+): /, `Its largest ${['region', 'product', 'segment'][i]}: $1, `).replace(/^Στην πρώτη θέση: /, ['Η μεγαλύτερη περιοχή της: ', 'Αυτό που πουλάει περισσότερο: ', 'Ο μεγαλύτερος τομέας της: '][i]);
/**
 * { el, tale: [sentences of the page], rows: { head, list } or null, from, what: { s, head } or null, parts: a sentence or '', groups: [{ id, title, list: [{ s, head, id, name, more }] }], none: names, silent: names }.
 * `old` is the report before, `fresh` its new sentences as changes() gives them, `known` the overview() of both when somebody has it already.
 */
export function brief(doc, { old = null, el = false, fresh = [], known = overview(doc, old) } = {}) {
  const t = (en, gr) => (el ? gr : en), c = coin(doc), used = new Set(), groups = [], greek = id => TOLD.find(y => y[0] === id)?.[3] || NAMES[id], keep = x => { used.add(x.s); return x; };
  // A line whose last number is older than the report has nothing for "Now".
  const last = doc.tags?.end, lines = KEY.map(id => take(id, doc)).filter(x => x?.spans.length && !(last && x.spans[0].now.col.end < last - 8 * 864e5)), rows = lines.length ? { head: ['', t('Now', 'Τώρα'), t('Before', 'Πριν'), t('Change', 'Αλλαγή')], list: lines.map(x => lineOf(x, c, el)) } : null;
  const what = describes(doc).find(x => x.s.length < 300) || null; if (what) used.add(what.s); const ask = partQuestion(doc), cut = ask && reply(asked(ask), doc);
  // Why it moved: one sentence for the sales and one for each line that made the difference.
  const why = []; for (const id of ['revenue', 'gross', 'cogs', 'opex', 'opinc', 'netinc']) { const l = ALL.find(x => x.id === id), all = l ? whys(doc, { line: l, words: [], look: l.look || [] }, 40) : [], own = all.filter(y => /management|results of operations|discussion/i.test(y.head)), y = best(own.length ? own : all, used); if (y && why.length < 4) why.push({ ...keep(y), id: '', name: '', more: 0 }); }
  if (why.length) groups.push({ id: 'why', title: t('Why its numbers moved', 'Γιατί άλλαξαν οι αριθμοί της'), list: why });
  const news = x => x.list.filter(y => y.how === 'so' && (!NEWS[x.id] || NEWS[x.id].test(y.s)));
  for (const [en, gr, ids, most] of GROUPS) {
    const list = []; for (const id of ids) { const x = known.got.find(y => y.id === id), l = x ? news(x) : []; for (let i = 0; i < (ids.length === 1 ? most : 1) && list.length < most; i++) { const y = best(l, used); if (y) list.push({ s: keep(y).s, head: y.head, id, name: i ? '' : el ? greek(id) : x.name, more: i ? 0 : l.length - 1 }); } } if (ids.length === 1) list.forEach(y => { y.name = ''; y.more = 0; });
    if (list.length) groups.push({ id: ids[0], title: t(en, gr), list });
  }
  if (old) { const l = fresh.filter(x => amounts(x.s, 'dollars').length), list = []; while (list.length < 3) { const y = best(l, used); if (!y) break; list.push({ ...keep(y), id: '', name: '', more: 0 }); } if (list.length) groups.push({ id: 'since', title: t('New since the report before', 'Νέο από την προηγούμενη έκθεση'), list, of: fresh.length }); }
  const state = GROUPS[0][2].map(id => [id, known.got.find(x => x.id === id)]), name = id => el ? greek(id) : subjectName(id);
  return { el, tale: tale(doc, el), rows, from: rows ? t('Before is a year earlier, or the last day that the balance sheet shows.', 'Το «πριν» είναι έναν χρόνο νωρίτερα, ή η προηγούμενη μέρα που δείχνει ο ισολογισμός.') : '', what: what && { s: what.s, head: what.head }, parts: cut?.found ? largest(reply({ ...asked(ask), el }, doc).lead, /region/.test(ask) ? 0 : /product/.test(ask) ? 1 : 2) : '', groups, none: state.filter(([, x]) => x && !x.so && x.none).map(([id]) => name(id)), silent: state.filter(([, x]) => !x).map(([id]) => name(id)) };
}
