// Option strategy maths: Black–Scholes prices and a lognormal price at expiry.
const erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
export const cdf = x => 0.5 * (1 + erf(x / Math.SQRT2));
const pdf = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
export function price({ type, S, K, T, iv, r = 0, q = 0 }) {
  const call = type === 'call'; if (type === 'stock') return S; if (!(T > 0) || !(iv > 0)) return Math.max(0, call ? S - K : K - S);
  const v = iv * Math.sqrt(T), d1 = (Math.log(S / K) + (r - q + iv * iv / 2) * T) / v, d2 = d1 - v, a = S * Math.exp(-q * T), b = K * Math.exp(-r * T);
  return call ? a * cdf(d1) - b * cdf(d2) : b * cdf(-d2) - a * cdf(-d1);
}
export function greeks({ type, S, K, T, iv, r = 0, q = 0 }) {
  if (type === 'stock') return { delta: 1, gamma: 0, theta: 0, vega: 0 }; const v = iv * Math.sqrt(T), d1 = (Math.log(S / K) + (r - q + iv * iv / 2) * T) / v, d2 = d1 - v, s = type === 'call' ? 1 : -1, a = S * Math.exp(-q * T);
  return { delta: s * Math.exp(-q * T) * cdf(s * d1), gamma: Math.exp(-q * T) * pdf(d1) / (S * v), theta: (-a * pdf(d1) * iv / (2 * Math.sqrt(T)) - s * r * K * Math.exp(-r * T) * cdf(s * d2) + s * q * a * cdf(s * d1)) / 365, vega: a * pdf(d1) * Math.sqrt(T) / 100 };
}
/** legs: { type: 'call' | 'put' | 'stock', side: 1 long | -1 short, K, premium, qty }. Profit at expiry per share, times size. */
export const payoff = (legs, s) => legs.reduce((t, l) => t + l.side * l.qty * ((l.type === 'call' ? Math.max(0, s - l.K) : l.type === 'put' ? Math.max(0, l.K - s) : s) - l.premium), 0);
/**
 * Exact, not simulated: profit at expiry is a straight line between strikes, so the probability of profit and the average result
 * have closed forms on every piece. The price at expiry is lognormal with drift r − q (or `drift` if given).
 */
export function analyse(legs, { S, T, iv, r = 0, q = 0, drift = r - q, size = 100 }) {
  const ks = [...new Set(legs.filter(l => l.type !== 'stock').map(l => l.K))].sort((a, b) => a - b), edges = [0, ...ks, Infinity], v = iv * Math.sqrt(T), F = S * Math.exp(drift * T);
  const below = x => (x <= 0 ? 0 : x === Infinity ? 1 : cdf((Math.log(x / F) + v * v / 2) / v)), meanBelow = x => (x <= 0 ? 0 : x === Infinity ? F : F * cdf((Math.log(x / F) - v * v / 2) / v));
  let pop = 0, ev = 0, max = -Infinity, min = Infinity; const be = [];
  for (let i = 0; i < edges.length - 1; i++) {
    const a = edges[i], b = edges[i + 1], fa = payoff(legs, a), slope = b === Infinity ? payoff(legs, a + 1) - fa : (payoff(legs, b) - fa) / (b - a), fb = b === Infinity ? (Math.abs(slope) < 1e-9 ? fa : slope * Infinity) : payoff(legs, b);
    max = Math.max(max, fa, fb); min = Math.min(min, fa, fb); ev += (fa - slope * a) * (below(b) - below(a)) + slope * (meanBelow(b) - meanBelow(a));
    if (Math.abs(slope) < 1e-9) { if (fa > 1e-9) pop += below(b) - below(a); continue; }
    const x = a - fa / slope; if (x > a + 1e-9 && x < b - 1e-9) { be.push(x); pop += slope > 0 ? below(b) - below(x) : below(x) - below(a); } else { if (Math.abs(fa) < 1e-9 && a > 0) be.push(a); if (payoff(legs, b === Infinity ? a + 1 : (a + b) / 2) > 0) pop += below(b) - below(a); }
  }
  return { pop, ev: ev * size, max: max * size, min: min * size, breakevens: [...new Set(be.map(x => +x.toFixed(4)))].sort((a, b) => a - b), cost: legs.reduce((t, l) => t + l.side * l.qty * l.premium, 0) * size, inside: x => below(x) };
}
