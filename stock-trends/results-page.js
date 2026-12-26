// Insiders, "Results ahead": which of the companies that insiders bought publish results soon, and how far their shares went on the last ones.
import { again, h, fill, download } from '../assets/lib/dom.js';
import { dataTable } from '../assets/lib/table.js'; import { marketDay } from '../assets/lib/day.js';
import { toIcs } from '../greek-events/extract.js';
import { ask, leapsFile } from './results-live.js';
import { calendar, moved, near, size, usual } from './results.js'; import { tell } from './dial-page.js';

const STEP = 40, set = { days: 20, min: 100000, from: STEP }; let turn = 0;
const pc = x => `${(100 * x).toFixed(x < 0.0995 ? 1 : 0)}%`, away = (day, today) => Math.round((Date.parse(day) - Date.parse(today)) / 864e5), money = v => (v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : `$${Math.round(v / 1e3)}K`), full = d => `${near(d)}, ${d.slice(0, 4)}`;
const PICK = [['days', 'Filed in the last', [[5, '5 trading days'], [10, '10 trading days'], [20, '20 trading days'], [60, 'Everything here']]], ['min', 'Insiders bought at least', [[25000, '$25K'], [100000, '$100K'], [1000000, '$1M']]]];
/** The last results as small bars, newest on the right. An outline says that the share went less far than the smallest step in the file. */
function bars(past) {
  if (!past.length) return h('span', { class: 'muted' }, '—');
  const top = Math.max(0.1, ...past.map(x => Math.abs(x.move ?? x.under))), kind = x => (x.move == null ? 'calm' : x.move < 0 ? 'down' : 'up');
  return h('span', { class: 'rbars', role: 'img', 'aria-label': `Newest first: ${moved(past)}` }, [...past].reverse().map(x => h('i', { class: kind(x), title: `${near(x.day)}: ${size(x)}` }, h('b', { style: `height:${Math.max(8, Math.round(100 * Math.abs(x.move ?? x.under) / top))}%` }))));
}
/** tools: { title, star, accuracy, groups(n) }, where groups gives the purchases of the last n filing days by company. */
export async function resultsPage(host, tools) {
  const mine = ++turn, out = h('div', { class: 'stack' }), today = marketDay(), redo = () => again(host, () => resultsPage(host, tools));
  const pick = ([k, name, l]) => h('label', { class: 'f' }, name, h('select', { onchange: e => { set[k] = +e.target.value; set.from = STEP; redo(); } }, l.map(([v, t]) => h('option', { value: v, selected: set[k] === v }, t))));
  fill(host, h('div', { class: 'panel filters' }, PICK.map(pick)), out);
  const says = h('span', {}, 'Loading the purchases'); fill(out, h('div', { class: 'panel row' }, h('span', { class: 'spin' }), says)); tell('Asking the SEC about each company');
  let groups, file; try { [groups, file] = await Promise.all([tools.groups(set.days), leapsFile()]); } catch { return void (mine === turn && fill(out, h('div', { class: 'note bad' }, 'The filings did not load. Check your connection and try again.'))); }
  if (mine !== turn) return; const all = groups.filter(g => g.v >= set.min && Number.isInteger(g.k)), some = all.slice(0, set.from); if (!some.length) return void fill(out, h('div', { class: 'panel empty' }, 'No company fits. Try a smaller purchase or more days.'));
  let n = 0; const { answers, failed } = await ask(some.map(g => g.k), () => { says.textContent = `Asking the SEC about each company, ${++n} of ${some.length}`; }); if (mine !== turn) return;
  if (failed.length === some.length) return void fill(out, h('div', { class: 'note bad' }, 'SEC EDGAR did not answer. Wait a moment and try again.'));
  const l = calendar(some, answers, file, today), soon = l.filter(x => away(x.next.day, today) <= 14), silent = some.filter(g => answers[g.k] && !answers[g.k].next).length, metric = (k, v) => h('div', {}, h('div', { class: 'k' }, k), h('div', { class: 'v' }, v));
  const ics = () => download('results.ics', toIcs(l.filter(x => !x.late).map(x => ({ title: `${x.g.t || tools.title(x.g.c)}: results expected (estimate)`, start: x.next.day, allDay: true, source: '', about: `An estimate from the day a year earlier, ${x.next.was}. The company sets the day.` })), { name: 'Expected results', tz: 'America/New_York', by: 'Stock Trends' }), 'text/calendar');
  const columns = [
    { h: 'Expected', v: x => x.next.day, c: x => h('span', { class: 'nowrap', title: `A year ago: ${x.next.was}` }, h('strong', {}, x.late ? 'Any day' : near(x.next.day)), h('small', { class: 'muted' }, x.late ? `, due since ${near(x.next.day)}` : `, ${['today', 'tomorrow'][away(x.next.day, today)] || `in ${away(x.next.day, today)} days`}`)) },
    { h: 'Company', v: x => x.g.t || x.g.c, c: x => h('span', { class: 'wide', style: 'display:inline-block' }, tools.star(x.g), h('a', { class: 't', href: '#company=' + encodeURIComponent(x.g.t || x.g.c) }, x.g.t || '—'), ' ', tools.title(x.g.c)) },
    { h: 'Insiders bought', v: x => x.g.v, c: x => h('span', { class: 'nowrap' }, money(x.g.v), h('small', { class: 'muted' }, `, ${x.g.who.length} ${x.g.who.length === 1 ? 'person' : 'people'}`)), r: true },
    { h: 'Last filed', v: x => x.g.last, c: x => h('span', { class: 'nowrap' }, near(x.g.last)) },
    { h: 'On the last results', v: x => usual(x.past)?.size ?? -1, c: x => bars(x.past) },
    { h: 'Usual move', v: x => usual(x.past)?.size ?? -1, c: x => { const u = usual(x.past); return u ? `${u.atMost ? 'under ' : ''}${pc(u.size)}` : '—'; }, r: true },
  ];
  const none = l.filter(x => !x.past.length).length; tell(`${l.length} ${l.length === 1 ? 'company' : 'companies'} with results in the next 45 days`);
  fill(out, h('div', { class: 'metrics' }, metric('Companies asked', `${some.length - failed.length} of ${all.length}`), metric('Results within 14 days', soon.length), metric('Within 45 days', l.length)),
    dataTable(columns, l, { sort: 0, desc: false, empty: 'None of these companies is expected to publish results in the next 45 days.' }),
    h('div', { class: 'row' }, l.some(x => !x.late) && h('button', { class: 'btn sm', type: 'button', onclick: ics }, 'Add to my calendar'), all.length > some.length && h('button', { class: 'btn sm', type: 'button', onclick: () => { set.from += STEP; redo(); } }, `Ask about ${Math.min(STEP, all.length - some.length)} more`)),
    h('div', { class: 'panel stack' }, h('h2', { class: 'h3' }, 'Where this comes from'),
      h('p', {}, 'The day is an estimate. ', tools.accuracy), (failed.length > 0 || silent > 0) && h('p', {}, [failed.length > 0 && `The SEC did not answer about ${failed.length} of them.`, silent > 0 && `${silent} ${silent === 1 ? 'has' : 'have'} no full year of quarterly reports, so no day can be told. Many foreign companies and funds are like that.`].filter(Boolean).join(' ')),
      h('p', {}, file ? `The move goes from the last closing price before the results to the first one after them, in ${file.source ? `daily closes of ${file.source}` : 'prices that the SEC publishes'}, from ${full(file.dates[0])} to ${full(file.dates.at(-1))}. ${file.source ? 'Other news of those days can be in it.' : 'The SEC prints a price for about every second day, so the move often covers two or three days, and other news can be in it.'} The file holds the eight largest steps of each share.${file.gaps ? ' When none of them falls on its results, the page says “under”.' : ''}${none ? ` For ${none} of the ${l.length} shares above ${file.gaps ? 'there are too few prices' : 'none of these steps fell on its results, or there are too few prices'}, so a dash stands there.` : ''}` : 'The file with the past moves did not load, so only the days are shown.'),
      h('p', {}, 'Many companies do not let insiders trade in the weeks before results. A purchase says nothing certain about the next ones. Not investment advice.')));
}
