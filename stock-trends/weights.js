// How many shares to buy and sell so that every share has the part of the money that its owner wants. Arithmetic on their numbers, and nothing about what somebody should want. No DOM here.
const sum = l => l.reduce((s, x) => s + x, 0), tiny = 1e-6;

/** Parts that add up to anything, turned into fractions of 1. Null when nobody has a part. */
export function parts(want) { const l = want.map(x => (x > 0 && Number.isFinite(x) ? x : 0)), all = sum(l); return all > 0 ? l.map(x => x / all) : null; }

/** What each one gets when money is only added (or only taken out): the ones furthest from their part come first, and nobody is moved the other way. */
function pour(v, w, money) {
  const up = money > 0, d = v.map(() => 0), can = v.map((x, i) => (up ? w[i] > 0 : x > 0)); let left = Math.abs(money);
  // The level is what one whole part is worth. Everybody under it is filled up to it, or everybody over it is cut down to it.
  const at = v.map((x, i) => (w[i] > 0 ? x / w[i] : Infinity)), order = v.map((_, i) => i).filter(i => can[i]).sort((a, b) => (up ? at[a] - at[b] : at[b] - at[a]) || a - b);
  if (!up) { const none = order.filter(i => !(w[i] > 0)), have = sum(none.map(i => v[i])), take = Math.min(left, have); for (const i of none) d[i] = -v[i] * (have ? take / have : 0); left -= take; }
  const rest = order.filter(i => w[i] > 0); let level = 0;
  for (let k = 1; k <= rest.length && left > tiny; k++) {
    const l = rest.slice(0, k), W = sum(l.map(i => w[i])), V = sum(l.map(i => v[i])); level = up ? (V + left) / W : Math.max(0, (V - left) / W); const next = rest[k];
    if (next == null || (up ? level <= at[next] : level >= at[next])) { for (const i of l) d[i] = level * w[i] - v[i]; break; }
  }
  return d;
}

/**
 * list: [{ t, v: what the position is worth, p: the price of one share, q: how many there are, want: its part, paid: what the position cost, or null }], all in one currency, nobody sold short.
 * money: new money (above zero) or money that is taken out (below). way: 'new' only spends or raises that money, 'both' buys and sells until every share has its part.
 * whole: whole shares only. least: no order under this amount.
 * Gives { rows, before, after, left, bought, sold, won, known }: a row has n (shares to buy, below zero to sell), money, now, want and then (parts), have (shares afterwards), won (the gain of the sale at the average cost).
 * left: what stays in cash. Below zero it is what these orders do not raise, because the ones that would are under `least`. An error is { error }: 'parts' when nobody has a part, 'money' when more is taken out than there is.
 */
export function orders(list, { money = 0, way = 'both', whole = true, least = 0 } = {}) {
  const w = parts(list.map(x => x.want)), before = sum(list.map(x => x.v)); if (!w) return { error: 'parts' }; if (before + money < -tiny) return { error: 'money' };
  const v = list.map(x => x.v), still = new Set(list.flatMap((x, i) => (x.p > 0 ? [] : [i]))); let d;
  // An order that is too small is not given, and its share stays as it is. The others then divide what is left among them.
  for (;;) {
    const go = list.map((_, i) => i).filter(i => !still.has(i)), W = sum(go.map(i => w[i])), held = sum([...still].map(i => v[i])), all = before + money - held; d = v.map(() => 0);
    if (go.length && way === 'both') for (const i of go) d[i] = (W > 0 ? w[i] / W * Math.max(0, all) : 0) - v[i];
    else if (go.length && Math.abs(money) > tiny) pour(go.map(i => v[i]), go.map(i => w[i]), money).forEach((x, k) => { d[go[k]] = x; });
    const small = go.filter(i => Math.abs(d[i]) > tiny && Math.abs(d[i]) < least).sort((a, b) => Math.abs(d[a]) - Math.abs(d[b]) || a - b); if (!small.length) break; still.add(small[0]);
  }
  const step = whole ? 1 : 1e-4, round = x => +x.toFixed(6), n = list.map((x, i) => {
    if (Math.abs(d[i]) < tiny) return 0; if (d[i] < 0 && (w[i] === 0 || -d[i] >= x.v - tiny) && way === 'both') return -x.q; // nothing of it is wanted, so what is less than a share goes too
    const k = Math.floor(Math.abs(d[i]) / x.p / step + 1e-9) * step; return round(d[i] < 0 ? -Math.min(k, x.q) : k);
  });
  const worth = i => (n[i] === -list[i].q ? -v[i] : n[i] * list[i].p); let cash = money - sum(n.map((_, i) => worth(i)));
  const goal = v.map((x, i) => x + d[i]), gap = i => goal[i] - (v[i] + worth(i)), free = list.map((_, i) => i).filter(i => Math.abs(d[i]) > tiny); // gap: what is still missing to the goal
  // Rounding down leaves some money, or some that is still missing. One share at a time goes where it helps most.
  for (let k = 0; k < 5000 && cash < -0.005; k++) {
    const l = free.filter(i => (n[i] > 0 ? true : -n[i] < list[i].q)); if (!l.length) break; const i = l.reduce((a, b) => (gap(b) / list[b].p < gap(a) / list[a].p ? b : a)), one = n[i] > 0 ? Math.min(step, n[i]) : Math.min(step, list[i].q + n[i]), was = worth(i); n[i] = round(n[i] - one); cash -= worth(i) - was;
  }
  for (let k = 0; whole && k < 5000; k++) {
    const l = free.filter(i => d[i] > 0 && list[i].p <= cash + 1e-9 && gap(i) > 0); if (!l.length) break; const i = l.reduce((a, b) => (gap(b) > gap(a) ? b : a)); if (gap(i) < list[i].p / 2) break; n[i] += 1; cash -= list[i].p;
  }
  const after = sum(v.map((x, i) => x + worth(i))), rows = list.map((x, i) => {
    const m = worth(i), sells = n[i] < 0; return { ...x, n: n[i], money: m, now: before > 0 ? x.v / before : 0, want: w[i], then: after > 0 ? (x.v + m) / after : 0, have: round(x.q + n[i]), won: sells && x.paid != null && x.q > 0 ? -m - x.paid * -n[i] / x.q : null };
  });
  const sales = rows.filter(r => r.n < 0), known = sales.filter(r => r.won != null);
  return { rows, before, after, left: Math.abs(cash) < 0.005 ? 0 : cash, bought: sum(rows.filter(r => r.n > 0).map(r => r.money)), sold: sum(sales.map(r => -r.money)), won: known.length ? sum(known.map(r => r.won)) : null, known: known.length, sales: sales.length };
}

/** The sold calls that would no longer have their shares behind them: [{ t, need, have }]. options: those of the account, below zero when sold. */
export function bare(rows, options) {
  return rows.filter(r => r.n < 0).flatMap(r => { const need = sum(options.filter(o => o.t === r.t && !o.put && o.q < 0 && !(o.days < 0)).map(o => Math.min(-o.q, o.covered ?? -o.q) * o.mult)); return need > r.have ? [{ t: r.t, need, have: r.have }] : []; });
}

/** Whole numbers with one decimal that add up to 100: the parts as they are now, or the same for all. */
export function hundred(v) {
  const w = parts(v); if (!w) return v.map(() => 0); const l = w.map(x => Math.floor(x * 1000 + 1e-9)), miss = 1000 - sum(l);
  w.map((x, i) => [x * 1000 - l[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, miss).forEach(([, i]) => { l[i] += 1; }); return l.map(x => x / 10);
}

/** What stays in the browser: { TICKER: part }. */
export function wanted(x) { return Object.fromEntries(Object.entries(x && typeof x === 'object' && !Array.isArray(x) ? x : {}).filter(([t, p]) => /^[A-Z0-9][A-Z0-9.-]{0,11}$/.test(t) && typeof p === 'number' && p >= 0 && p <= 100).slice(0, 80)); }
