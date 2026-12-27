// What everybody can see when a session opens: where it opened next to the last close, how the day before went, and where the price stands next to its average. Only earlier sessions and the first price count, so nothing here looks ahead. No DOM.
/** How many sessions the average and the usual day come from. */
export const LOOK = 20;
/** Further back than this the session before is not "the day before" any more: a file can have holes. Easter and Christmas are four and five days. */
const APART = 5, REACH = LOOK * 2;
const number = iso => Date.parse(iso + 'T00:00:00Z') / 864e5, mean = l => l.reduce((a, b) => a + b, 0) / l.length, kept = new WeakMap();

/**
 * For each session { gap, day, trend, pace }, every one as a share: the first price against the last close, the day before from its open to its close, the first price against the average of the last 20 closes,
 * and how far the day before went from its lowest to its highest price against the usual of those 20 days. Null where the sessions before are missing. A Map, kept for as long as the prices are.
 */
export function priors(days) {
  if (kept.has(days)) return kept.get(days); const out = new Map(), past = [];
  for (const [date, bars] of days) {
    if (!bars.length) continue; const no = number(date), open = bars[0].o, last = past.at(-1), near = last && no - last.no <= APART, first = past.length >= LOOK && past[past.length - LOOK], look = near && first && no - first.no <= REACH ? past.slice(-LOOK) : null, usual = look && mean(look.map(x => x.wide));
    out.set(date, { gap: near ? open / last.close - 1 : null, day: near ? last.close / last.open - 1 : null, trend: look ? open / mean(look.map(x => x.close)) - 1 : null, pace: usual > 0 ? last.wide / usual - 1 : null });
    if (bars.length >= 4) past.push({ no, open, close: bars.at(-1).c, wide: (Math.max(...bars.map(b => b.h)) - Math.min(...bars.map(b => b.l))) / open });   // as in a run: fewer than four bars are no session
  }
  kept.set(days, out); return out;
}

/** The choices of a rule: `up` and `down` ask what came before, `with` and `against` whether the break goes the same way. The way in the address of the page is the key itself, and `day` is "before" there. */
export const KINDS = Object.freeze({ gap: ['up', 'down', 'with', 'against'], day: ['up', 'down', 'with', 'against'], trend: ['up', 'down', 'with', 'against'], pace: ['up', 'down'] });
/** What a rule takes, in words. */
export const TAKES = {
  gap: { up: 'only when it opens above the last close', down: 'only when it opens below the last close', with: 'only breaks on the side of the opening gap', against: 'only breaks against the opening gap' },
  day: { up: 'only after a day that rose', down: 'only after a day that fell', with: 'only breaks the same way as the day before', against: 'only breaks against the day before' },
  trend: { up: `only above the average of ${LOOK} days`, down: `only below the average of ${LOOK} days`, with: 'only breaks with the trend', against: 'only breaks against the trend' },
  pace: { up: 'only after a wilder day than usual', down: 'only after a calmer day than usual' },
};
/** Why a day was skipped, as the end of a sentence that begins with "because". */
const SKIPS = {
  gap: { up: 'it did not open above the last close', down: 'it did not open below the last close', with: 'the break went against the opening gap', against: 'the break went the way of the opening gap' },
  day: { up: 'the day before did not rise', down: 'the day before did not fall', with: 'the break went against the day before', against: 'the break went the same way as the day before' },
  trend: { up: `it opened no higher than the average of ${LOOK} days`, down: `it opened no lower than the average of ${LOOK} days`, with: 'the break went against the trend', against: 'the break went with the trend' },
  pace: { up: 'the day before was no wilder than usual', down: 'the day before was no calmer than usual' },
};
export const UNKNOWN = 'the days before it are not in these prices';
/** The settings of a rule in words, one for each. */
export const words = prior => Object.entries(prior || {}).filter(([k, v]) => TAKES[k]?.[v]).map(([k, v]) => TAKES[k][v]);
/** Only what the page knows, or null when nothing is left. A link and a kept test can hold anything. */
export const clean = prior => { const l = Object.entries(prior || {}).filter(([k, v]) => KINDS[k]?.includes(v)); return l.length ? Object.fromEntries(l) : null; };
/** Whether a rule has to know more than the session before. */
export const deep = prior => !!(prior?.trend || prior?.pace);

/** Why the rule leaves this break alone, or null when it takes it. Without a `direction` only what is known before the break counts. A price that stands exactly where it stood is neither up nor down. */
export function against(prior, facts, direction = null) {
  const sided = ([, want]) => want === 'with' || want === 'against', asked = Object.entries(prior || {}).filter(([k, want]) => TAKES[k]?.[want]).sort((a, b) => sided(a) - sided(b));   // what is known before the break comes first, so the reason is the same before it and after it
  if (asked.some(([k]) => facts?.[k] == null)) return UNKNOWN;
  for (const [k, want] of asked) {
    const way = Math.sign(facts[k]), same = way === (direction === 'LONG' ? 1 : -1);
    if (!{ up: way > 0, down: way < 0, with: !direction || same, against: !direction || (way !== 0 && !same) }[want]) return SKIPS[k][want];
  }
  return null;
}

/** The same facts for one day that may still run, from the days before it. `bars` are its own prices so far. Nothing is kept, because the days of a page that watches the market grow. */
export const onDay = (days, date, bars) => priors(new Map([...[...days].filter(([d]) => d < date), [date, bars]])).get(date) || null;
const near = (v, up, down, same) => (Math.abs(v) < 5e-5 ? same : `${(Math.abs(v) * 100).toFixed(2)}% ${v > 0 ? up : down}`);
/** The facts in a sentence or two, for the page of the day. Empty when nothing is known. */
export function told(facts) {
  if (facts?.gap == null) return ''; const { gap, day, trend } = facts;
  return `It opened ${near(gap, 'above', 'below', 'at')} the last close. The day before ${Math.abs(day) < 5e-5 ? 'ended where it began' : `${day > 0 ? 'rose' : 'fell'} ${(Math.abs(day) * 100).toFixed(2)}%`}.${trend == null ? '' : ` The average of ${LOOK} days is ${near(-trend, 'higher', 'lower', 'the same')}.`}`;
}

/** The rows of a run under each choice: { gap: { up, down, with, against }, … }. A row without a break has no way of its own, so it stands under the first two alone, and one whose days before are missing stands nowhere. */
export function sides(rows) {
  return Object.fromEntries(Object.entries(KINDS).map(([k, l]) => [k, Object.fromEntries(l.map(want => [want, rows.filter(r => r.prior?.[k] != null && (r.direction || want === 'up' || want === 'down') && !against({ [k]: want }, r.prior, r.direction))]))]));
}
/** How often luck alone lets at least one of `n` comparisons look real, at most, when each does so once in twenty times. */
export const byLuck = n => 1 - 0.95 ** n;
