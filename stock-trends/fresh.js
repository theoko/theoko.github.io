// A newer price than the SEC has printed yet: what an insider paid or got on the market, from a filing of the last weeks. No DOM and no network.

/** How a trade came about when its price is one of the market: "" and "m" on the market, and for sales also on a plan set earlier, for taxes, or of shares received the same day. */
const MARKET = { 0: new Set(['', 'm', 'd', 't', 'e']), 1: new Set(['', 'm']) };
/**
 * The newest price from the trades of a company's insiders, or null: { price, day, filed, bought, n, url }, with the middle one when several traded on that day.
 * after: the day of the last price that is known, last: that price. A price more than half away from it, up or down, is left out: it may be another class of the share, or from before a split.
 */
export function freshest(rows, { ticker, after, last, today }) {
  const same = t => String(t || '').toUpperCase().replace(/[^A-Z]/g, ''), ok = rows.filter(r => same(r.t) === same(ticker) && r.p > 0 && r.d > after && r.d <= today && MARKET[r.b ? 1 : 0].has(r.w || '') && r.p < last * 1.5 && r.p > last / 1.5); if (!ok.length) return null;
  const day = ok.reduce((a, r) => (r.d > a ? r.d : a), ''), l = ok.filter(r => r.d === day).sort((a, b) => a.p - b.p), r = l[Math.floor((l.length - 1) / 2)];
  return { price: r.p, day, filed: r.f || '', bought: Boolean(r.b), n: l.length, url: r.u || '' };
}
