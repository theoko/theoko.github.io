// A city has one Greek parade on a day, and every parish around it writes it into its own calendar: "Greek Independence Day Parade" at 12:00, "Parade on 5th Avenue" at 13:00, "Greek Parade" at 14:00.
const PARADE = /\bparade\b|παρέλαση/i, BESIDE = /\b(?:post|pre|after|before|following)\W{0,2}(?:the )?parade\b|dinner|lunch|brunch|breakfast|reception|meeting|practice|rehearsal|float|\bno parade|halloween|christmas|costume/i;
const isParade = e => e.kind === 'event' && PARADE.test(e.title) && !BESIDE.test(e.title);
// A title that says which parade it is, and to everybody, not to the pupils of one school.
const says = t => (/independence|indpendence|ανεξαρτησ|25/i.test(t) ? 200 : 0) - (/school|student|classes/i.test(t) ? 300 : 0) + Math.min(t.length, 80);
const hour = e => (e.allDay ? '' : e.start.slice(11, 16)), often = l => { const n = new Map(); for (const x of l) n.set(x, (n.get(x) || 0) + 1); return [...n].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))[0]?.[0]; };
/** One entry for each day with a parade. The hour is the one most calendars give, the earliest when they are even, and the text says who gives another. */
export function oneParade(list) {
  const days = new Map(); for (const e of list) if (isParade(e)) { const d = e.start.slice(0, 10); (days.get(d) || days.set(d, []).get(d)).push(e); }
  const gone = new Set(), out = new Map();
  for (const l of days.values()) if (l.length > 1) {
    const at = often(l.map(hour).filter(Boolean)), same = l.filter(e => hour(e) === (at || '')), best = [...same].sort((a, b) => says(b.title) - says(a.title))[0], title = [...l].sort((a, b) => says(b.title) - says(a.title))[0].title;
    const others = new Map(); for (const e of l) if (hour(e) && hour(e) !== at) others.set(hour(e), [...(others.get(hour(e)) || []), e.source]);
    const differ = [...others].sort().map(([h, who]) => `${h} (${[...new Set(who)].join(', ')})`).join(', '), about = best.about || l.find(e => e.about)?.about || '';
    for (const e of l) if (e !== best) gone.add(e); out.set(best, { ...best, title, place: best.place || l.find(e => e.place)?.place || '', about: [differ && `Other calendars say ${differ}.`, about].filter(Boolean).join(' ') });
  }
  return list.filter(e => !gone.has(e)).map(e => out.get(e) || e);
}
