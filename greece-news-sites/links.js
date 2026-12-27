// Reads the links of a message that somebody was sent, and says whose address each one is: a news site of the list, something that only looks like one, or a place where anybody can write. No DOM and no network: nothing is opened.
import { hostOf } from './logic.js';
import { MOVED } from './seed.js';

/* Finding the links */
/** Endings of addresses that stand without "https://" in a message. A word such as "κ.λπ." or a file name such as "photo.jpg" has none of them. */
const ENDS = 'gr|com|net|org|eu|info|news|tv|fm|press|media|live|online|site|website|space|top|xyz|shop|store|club|blog|app|dev|me|io|co|cc|ly|gl|gd|be|uk|de|fr|it|es|cy|ru|tr|al|bg|us|ch|nl|biz|link|click|today|world|life|agency|goog|edu|gov|int|gle|page|support|help|vip|icu|cfd|sbs|cyou|bond|pro|win|buzz|lat|rest|quest|delivery|express|cam|pw|cloud|services|center|finance|ελ|ею';
const LINK = new RegExp(`https?:\\/\\/[^\\s<>"“”«»]+|(?<![@\\p{L}\\d._/-])(?:[\\p{L}\\d](?:[\\p{L}\\d-]*[\\p{L}\\d])?\\.)+(?:${ENDS}|xn--[a-z\\d-]+)(?![\\p{L}\\d-]|\\.[\\p{L}\\d]|@)(?::\\d+)?(?:[/?#][^\\s<>"“”«»]*)?`, 'giu');
/** A link in a sentence often takes the dot or the bracket after it along. */
const trimmed = s => { let x = s.replace(/[.,;:!'’·…]+$/, ''); while (/[)\]]$/.test(x) && (x.match(/[)\]]/g) || []).length > (x.match(/[([]/g) || []).length) x = x.slice(0, -1).replace(/[.,;:!]+$/, ''); return x; };

/** "xn--..." as its letters again (RFC 3492), because a look-alike hides behind it. */
export function letters(host) {
  return host.split('.').map(label => {
    if (!label.startsWith('xn--')) return label; const s = label.slice(4), cut = s.lastIndexOf('-'), out = cut > 0 ? [...s.slice(0, cut)] : []; let n = 128, i = 0, bias = 72;
    for (let at = cut > 0 ? cut + 1 : 0; at < s.length;) {
      const old = i; for (let w = 1, k = 36; ; k += 36) { const c = s.charCodeAt(at++), d = c >= 48 && c < 58 ? c - 22 : c >= 97 && c < 123 ? c - 97 : 99; if (d > 35) return label; i += d * w; const t = k <= bias ? 1 : k >= bias + 26 ? 26 : k - bias; if (d < t) break; w *= 36 - t; }
      const size = out.length + 1; let d = old ? (i - old) >> 1 : Math.floor((i - old) / 700), k = 0; d += Math.floor(d / size); while (d > 455) { d = Math.floor(d / 35); k += 36; } bias = k + Math.floor((36 * d) / (d + 38)); n += Math.floor(i / size); i %= size; if (n > 0x10ffff) return label; out.splice(i++, 0, String.fromCodePoint(n));
    } return out.join('');
  }).join('.');
}

/* Taking off what stands around the link */
/** Links that only lead on to another one, with the place where the other one stands. */
const inside = u => {
  const h = u.hostname.replace(/^www\./, ''), q = (...l) => l.map(k => u.searchParams.get(k)).find(x => /^https?:\/\//i.test(x || '')); if (/^(?:l|lm)\.(?:facebook|instagram|messenger)\.com$/.test(h)) return q('u'); if (/^google\.[a-z.]+$/.test(h) && u.pathname === '/url') return q('q', 'url'); if (h === 'youtube.com' && u.pathname === '/redirect') return q('q'); if (/^(?:out\.reddit\.com|t\.umblr\.com|steamcommunity\.com|slack-redir\.net|vk\.com)$/.test(h)) return q('url', 'z', 'to');
  const amp = /^(?:\/amp\/s\/|\/[a-z]\/s\/)([^/]+\.[^/]+\/?.*)$/.exec(u.pathname)?.[1]; if (amp && (/^google\./.test(h) || /\.cdn\.ampproject\.org$/.test(h))) return `https://${amp}`; const old = /^\/web\/\d+[a-z_]*\/(https?:\/\/?.+)$/.exec(u.pathname)?.[1]; if (old && h === 'web.archive.org') return old.replace(/^(https?:)\/(?!\/)/, '$1//') + u.search;
  if (h.endsWith('.translate.goog')) return `https://${h.slice(0, -15).replace(/--/g, '\0').replace(/-/g, '.').replace(/\0/g, '-')}${u.pathname}`; return null;
};
/** What follows a reader around and changes nothing on the page that opens. */
const TRACK = /^(?:utm_\w+|fbclid|gclid|gclsrc|dclid|gbraid|wbraid|msclkid|yclid|twclid|ttclid|igsh|igshid|mc_[ce]id|_ga|_gl|_x_tr_\w+|ref_src|ref_url|oly_\w+|vero_id|mkt_tok|__twitter_impression|cmpid|s_cid|ns_\w+|at_(?:medium|campaign|custom\d))$/i;
/** The links of a text, each once: { raw, host, url, clean, through }. `clean` is the link without what follows a reader, when that makes it shorter, and `through` the site that led on to it. */
export function linksOf(text) {
  const out = new Map(); for (const [found] of String(text || '').matchAll(LINK)) {
    const raw = trimmed(found); if (/^[^/:?#]+\.[A-Z][a-z]+$/.test(raw)) continue; let u, through = ''; try { u = new URL(/^https?:/i.test(raw) ? raw : `https://${raw}`); } catch { continue; }
    for (let k = 0; k < 3; k++) { const next = inside(u); if (!next) break; try { const v = new URL(next); through ||= u.hostname.replace(/^www\.|^.+\.(?=translate\.goog$|cdn\.ampproject\.org$)/, ''); u = v; } catch { break; } } if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) continue;
    const clean = new URL(u.href); for (const k of [...clean.searchParams.keys()]) if (TRACK.test(k)) clean.searchParams.delete(k); clean.username = clean.password = ''; const url = clean.href, less = through || url.length < u.href.length;
    if (!out.has(url)) out.set(url, { raw, host: u.hostname.replace(/\.$/, '').toLowerCase(), url, clean: less ? url : '', through, plain: u.protocol === 'http:' && /^http:/i.test(raw), named: u.username ? decodeURIComponent(u.username) : '', file: /\.(apk|exe|msi|dmg|pkg|bat|cmd|scr|js|vbs|jar|zip|rar|7z|iso|img)$/i.exec(u.pathname)?.[1].toLowerCase() || '', page: u.pathname.length > 1 || Boolean(u.search) });
  } return [...out.values()];
}

/* Whose address it is */
/** Places where anybody can open a page, with their names. What stands there says nothing about who wrote it. */
const ANYBODY = { 'facebook.com': 'Facebook', 'fb.com': 'Facebook', 'fb.watch': 'Facebook', 'instagram.com': 'Instagram', 'threads.net': 'Threads', 'threads.com': 'Threads', 'x.com': 'X', 'twitter.com': 'X', 'tiktok.com': 'TikTok', 'youtube.com': 'YouTube', 'youtu.be': 'YouTube', 't.me': 'Telegram', 'telegram.me': 'Telegram', 'reddit.com': 'Reddit', 'linkedin.com': 'LinkedIn', 'pinterest.com': 'Pinterest', 'medium.com': 'Medium', 'substack.com': 'Substack', 'blogspot.com': 'Blogger', 'blogspot.gr': 'Blogger', 'wordpress.com': 'WordPress.com', 'wixsite.com': 'Wix', 'weebly.com': 'Weebly', 'tumblr.com': 'Tumblr', 'github.io': 'GitHub Pages', 'netlify.app': 'Netlify', 'vercel.app': 'Vercel', 'pages.dev': 'Cloudflare Pages', 'web.app': 'Firebase', 'sites.google.com': 'Google Sites', 'docs.google.com': 'Google Docs', 'drive.google.com': 'Google Drive', 'forms.gle': 'Google Forms', 'bsky.app': 'Bluesky', 'mastodon.social': 'Mastodon', 'discord.gg': 'Discord', 'discord.com': 'Discord', 'chat.whatsapp.com': 'WhatsApp', 'linktr.ee': 'Linktree' };
/** Short links. Where they lead is known only after they are opened. */
const SHORT = new Set('bit.ly tinyurl.com t.co goo.gl ow.ly is.gd v.gd buff.ly cutt.ly rebrand.ly t.ly shorturl.at rb.gy tiny.cc lnkd.in dlvr.it ift.tt trib.al shorturl.gg s.id urlz.fr qr.ae qrco.de amzn.to'.split(' '));
/** Letters and digits that look like others, so that "pr0tothema" and a Cyrillic "а" read as the eye reads them. */
const TWINS = { 0: 'o', 1: 'l', 3: 'e', 5: 's', а: 'a', в: 'b', с: 'c', ԁ: 'd', е: 'e', ё: 'e', һ: 'h', і: 'i', ї: 'i', ј: 'j', к: 'k', ӏ: 'l', м: 'm', н: 'h', о: 'o', р: 'p', ԛ: 'q', ѕ: 's', т: 't', у: 'y', ѵ: 'v', ԝ: 'w', х: 'x', α: 'a', β: 'b', γ: 'y', ε: 'e', η: 'n', ι: 'i', κ: 'k', ν: 'v', ο: 'o', ρ: 'p', τ: 't', υ: 'u', χ: 'x', ω: 'w', ı: 'i', ł: 'l', ø: 'o' };
const eye = s => [...s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()].map(c => TWINS[c] || c).join('').replace(/rn/g, 'm').replace(/vv/g, 'w').replace(/-/g, '');
/** The name of an address without its ending: "protothema" of "www.protothema.gr" and of "protothema.com.cy". */
const nameOf = d => { const l = d.split('.'), two = l.length > 2 && /^(?:com|co|org|net|gov|edu)$/.test(l.at(-2)); return l.at(two ? -3 : -2) || ''; };
/** The part that somebody registered: "protothema.gr" of "www.protothema.gr". An address of numbers is one piece. */
export const baseOf = d => { const l = d.split('.'); if (/^[\d.]+$/.test(d)) return d; return l.slice(l.length > 2 && /^(?:com|co|org|net|gov|edu)$/.test(l.at(-2)) && l.at(-1).length === 2 ? -3 : -2).join('.'); };
/** Is this address written out in another one, with its dots or with dashes for them? "skai-gr.com" is not skai.gr. */
const spelled = (d, seen) => `.${seen}.`.includes(`.${d}.`) || (nameOf(d).length > 3 && `.${seen}.`.replace(/-/g, '.').includes(`.${d}.`) && !seen.endsWith(d));
/** One letter more, less or other, or two that changed places. */
export function near(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; let j = 0; while (j < Math.min(a.length, b.length) - i && a.at(-1 - j) === b.at(-1 - j)) j++; const x = a.slice(i, a.length - j), y = b.slice(i, b.length - j); return x.length + y.length <= 2 && x.length < 2 && y.length < 2 ? true : x.length === 2 && y.length === 2 && x[0] === y[1] && x[1] === y[0];
}
/** Names that many sites share a part of, such as "news" and "kriti". Only a name of its own can be hinted at with a word more. */
const COMMON = /^(?:in|news|live|sports?|press|radio|media|online|today|local|post|voice|times|daily|greece|greek|hellas|ellada|kriti|crete|athens|athina|thessaloniki|makedonia|city|nea|simera|enimerosi|politis|tharros|eleftheria|proini|foni|gnomi|ellas)+$/;
/** Words that other sites have in their names too: "capitalbank.gr" has nothing to do with capital.gr. */
const WORDS = /^(?:the|new|hot|red|good|best|flash|air|auto|agro|eco|book|tech|money|online|review|business|energy|shipping|hellenic|safety|sea|sportal|match|volley|tennis|classical|music|blog|hub|paper|newspaper|capital|liberal|reporter|insider|economist|antenna|alithia|dimokratia|gegonota|imerisia|ypodomes|argolika|kalimera|news|press|post|life|city|daily|\d+)+$/;

/**
 * Whose a link is: { kind, site, name, at }. `rows` is the list.
 * kind: 'site' of the list, 'state' for .gov.gr, 'twin' letters that look like others, 'within' the name of a site at the wrong place of the address, 'ending' the same name with another ending, 'more' the name with a word more, 'near' one letter away,
 * 'anybody' where anybody can write, 'short' a link that hides where it leads, 'number' an address without a name, and 'unknown'.
 */
export function whose(link, rows) {
  const host = link.host, seen = letters(host), plain = hostOf(`https://${host}/`), find = d => rows.find(r => r.domain === d), own = rows.find(r => plain === r.domain || host.endsWith(`.${r.domain}`)) || find(MOVED[plain]); if (own) return { kind: 'site', site: own };
  const before = link.named && rows.find(r => `.${link.named}.`.toLowerCase().includes(`.${r.domain}.`)); if (before) return { kind: 'within', site: before, at: letters(baseOf(host)) };
  if (/^[\d.]+$/.test(host)) return { kind: 'number' }; if (host === 'gov.gr' || host.endsWith('.gov.gr')) return { kind: 'state' };
  const base = baseOf(host), any = Object.keys(ANYBODY).find(d => host === d || host.endsWith(`.${d}`)); if (any) return { kind: 'anybody', name: ANYBODY[any] }; if (SHORT.has(plain)) return { kind: 'short' };
  const state = { domain: 'gov.gr', name: 'gov.gr' }, all = [...rows, state], real = letters(base), name = eye(nameOf(real)), hit = (kind, site) => ({ kind, site, at: real });
  const twin = all.find(r => eye(nameOf(r.domain)) === name && nameOf(r.domain) !== nameOf(real)); if (twin) return hit('twin', twin);
  const within = all.find(r => spelled(r.domain, seen)) || (/(?:^|[.-])gov-?gr(?:[.-]|$)/.test(seen) ? state : null); if (within) return hit('within', within);
  const itsOwn = r => !COMMON.test(nameOf(r.domain).replace(/-/g, '')), same = rows.find(r => itsOwn(r) && nameOf(r.domain) === nameOf(real)), long = r => nameOf(r.domain).replace(/-/g, '').length; if (same) return hit('ending', same); if (/^(?:my|e|the)gov$/.test(name)) return hit('more', state);
  const strong = rows.filter(r => long(r) > 5 && itsOwn(r)), more = strong.filter(r => long(r) > 6 && !WORDS.test(nameOf(r.domain).replace(/-/g, '')) && name.includes(eye(nameOf(r.domain)))).sort((a, b) => long(b) - long(a))[0]; if (more) return hit('more', more);
  const front = seen.slice(0, -real.length - 1).split('.').map(eye), sub = strong.find(r => long(r) > 6 && !WORDS.test(nameOf(r.domain).replace(/-/g, '')) && front.includes(eye(nameOf(r.domain)))); if (sub) return hit('within', sub);
  const off = strong.find(r => near(eye(nameOf(r.domain)), name)); return off ? hit('near', off) : { kind: 'unknown', at: real };
}
/** Words that ask whether an address is what it says. */
const TRUST = /(?<![\p{L}])(?:real|fake|legit|legitimate|safe|trust|trusted|trustworthy|scam|phishing|genuine|official|authentic|(?:αληθιν|πραγματικ|ψευτικ|πλαστ|απατ|ασφαλ|επισημ|γνησι|εμπιστ|κανονικ)\p{L}*)(?![\p{L}])/iu, ODD = new Set(['twin', 'within', 'more', 'near', 'short', 'number']);
/** Is this a text with links to look into, and no name of a site to look for? "kathimerini.gr" and "in.gr or skai.gr" are searches, a whole link is none, and neither is an address that only looks like one of the list. */
export function isLinks(text, rows) {
  const l = linksOf(text), said = String(text || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(); if (!l.length) return false; if (l.some(x => /^https?:/i.test(x.raw) || x.page)) return true;
  const kinds = l.map(x => whose(x, rows).kind); return kinds.some(k => ODD.has(k)) || TRUST.test(said) || (l.length === 1 && l[0].raw.length === said.trim().length && kinds[0] !== 'site' && kinds[0] !== 'unknown');
}
