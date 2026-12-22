// Refuses URLs that point anywhere but the public web. Used by the browser app and, with DNS answers added, by the event collector.
const v4 = s => { const m = s.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/); return m && m.slice(1).every(x => +x < 256) ? m.slice(1).map(Number) : null; };
const PRIVATE4 = [[0, 8], [10, 8], [100, 10, 64], [127, 8], [169, 16, 254], [172, 12, 16], [192, 24, 0, 0], [192, 24, 0, 2], [192, 24, 88, 99], [192, 16, 168], [198, 15, 18], [198, 24, 51, 100], [203, 24, 0, 113], [224, 3]];
const toInt = b => ((b[0] << 24) | (b[1] << 16) | (b[2] << 8) | b[3]) >>> 0;
const private4 = b => { const n = toInt(b); return PRIVATE4.some(([a, bits, x = 0, y = 0]) => { const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0; return ((n & mask) >>> 0) === ((toInt([a, x, y, 0]) & mask) >>> 0); }); };

/** IPv6 text -> 8 groups, or null. */
function v6(s) {
  s = s.replace(/^\[|\]$/g, '').replace(/%.*$/, ''); if (!s.includes(':')) return null;
  const dotted = s.match(/^(.*:)(\d+\.\d+\.\d+\.\d+)$/); if (dotted) { const q = v4(dotted[2]); if (!q) return null; s = dotted[1] + ((q[0] << 8) | q[1]).toString(16) + ':' + ((q[2] << 8) | q[3]).toString(16); }
  const halves = s.split('::'); if (halves.length > 2) return null;
  const a = halves[0] ? halves[0].split(':') : [], b = halves[1] ? halves[1].split(':') : [], gap = 8 - a.length - b.length;
  if (halves.length === 1 ? gap !== 0 : gap < 1) return null;
  const g = [...a, ...Array(halves.length === 2 ? gap : 0).fill('0'), ...b]; return g.every(x => /^[0-9a-f]{1,4}$/i.test(x)) ? g.map(x => parseInt(x, 16)) : null;
}
const pair = (hi, lo) => [hi >> 8, hi & 255, lo >> 8, lo & 255];
function private6(g) {
  const zero = n => g.slice(0, n).every(x => x === 0);
  if (zero(7) && g[7] <= 1) return true;                                            // :: and ::1
  if (zero(5) && (g[5] === 0xffff || g[5] === 0)) return private4(pair(g[6], g[7])); // IPv4-mapped and IPv4-compatible
  if (g[0] === 0x64 && g[1] === 0xff9b) return true;                                // NAT64
  if (g[0] === 0x2002) return private4(pair(g[1], g[2]));                           // 6to4
  if (g[0] === 0x2001 && (g[1] === 0 || g[1] === 0xdb8)) return true;               // Teredo, documentation
  return (g[0] & 0xfe00) === 0xfc00 || (g[0] & 0xffc0) === 0xfe80 || (g[0] & 0xffc0) === 0xfec0 || (g[0] & 0xff00) === 0xff00;
}
/** true when an address literal is loopback, private, link-local, reserved or multicast. */
export function isPrivateAddress(ip) { const a = v4(ip); if (a) return private4(a); const b = v6(ip); return b ? private6(b) : true; }

/** { ok: true, url } or { ok: false, error, why }. error is one of bad_url, bad_scheme, blocked_host. */
export function checkUrl(input) {
  let u; try { u = new URL(String(input).trim()); } catch { return { ok: false, error: 'bad_url', why: 'This is not a complete web address.' }; }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return { ok: false, error: 'bad_scheme', why: `Only http and https are allowed, not ${u.protocol.replace(':', '')}.` };
  if (u.username || u.password) return { ok: false, error: 'bad_url', why: 'Addresses with a user name or password are refused.' };
  // The URL parser has already turned 0x7f000001, 2130706433, 0177.0.0.1 and full-width digits into plain dotted form.
  const host = u.hostname.toLowerCase().replace(/\.+$/, '');
  if (v4(host) || host.startsWith('[')) return isPrivateAddress(host) ? { ok: false, error: 'blocked_host', why: `${host} is an internal or reserved address.` } : { ok: true, url: u.href };
  if (!host.includes('.')) return { ok: false, error: 'blocked_host', why: `${host || 'An empty host'} is a local name, not a public site.` };
  if (/(^|\.)(localhost|local|internal|intranet|lan|home|corp|private|localdomain|test|example|invalid|onion|arpa)$/.test(host)) return { ok: false, error: 'blocked_host', why: `${host} is a local or reserved name.` };
  // Public DNS names that resolve to whatever address is written inside them.
  const inside = host.match(/(\d{1,3})[.-](\d{1,3})[.-](\d{1,3})[.-](\d{1,3})\.(?:nip\.io|sslip\.io|xip\.io|traefik\.me)$/); if (inside && isPrivateAddress(inside.slice(1, 5).join('.'))) return { ok: false, error: 'blocked_host', why: `${host} points to an internal address.` };
  if (/(^|\.)(localtest\.me|lvh\.me|vcap\.me|lacolhost\.com)$/.test(host)) return { ok: false, error: 'blocked_host', why: `${host} points to this machine.` };
  return { ok: true, url: u.href };
}
