// Lost and found: what turned up without a ticket, what people look for, and which of the two fit together. No DOM here.
import { plain, sound } from '../assets/lib/alike.js'; import { FILL, finder, look } from './ask.js'; import { known } from './guest.js'; import { nightOf } from './nights.js'; import { active, newId, phone } from './store.js';

const DAY = 864e5, KEPT = 30, WAIT = 60, OLD = 30;
/** How long a list keeps something: a thing that is gone and a search that is over, and a search without an end. The page says both. */
export const LIMITS = { gone: KEPT, asked: WAIT, old: OLD };

// ---------- what a text says about a thing ----------
/** Things that people lose and that are never on a coat's note. The same shape as the lists of ask.js. */
const things = finder([
  ['phone', 'κινητό', 'phone phones mobile smartphone cellphone iphone samsung', 'κινητ', 'τηλεφωνο τηλεφωνα'], ['wallet', 'πορτοφόλι', 'wallet wallets purse billfold', 'πορτοφολ', 'πορτοφολακι'], ['card', 'κάρτα', 'card cards', 'καρτ'], ['papers', 'χαρτιά', 'passport id licence license papers document documents', 'ταυτοτητ διαβατηρι διπλωμ εγγραφ'],
  ['ring', 'δαχτυλίδι', 'ring rings', 'δαχτυλιδ δακτυλιδ βερ'], ['earring', 'σκουλαρίκι', 'earring earrings', 'σκουλαρικ'], ['bracelet', 'βραχιόλι', 'bracelet bracelets bangle', 'βραχιολ'], ['necklace', 'κολιέ', 'necklace necklaces chain pendant cross', 'αλυσιδ σταυρ σταυρουδ', 'κολιε μενταγιον σταυρουδακι'], ['watch', 'ρολόι', 'watch smartwatch', '', 'ρολοι ρολογια'],
  ['headphones', 'ακουστικά', 'headphones headphone earphones earbuds earbud airpods airpod headset', 'ακουστικ'], ['charger', 'φορτιστής', 'charger powerbank cable', 'φορτιστ καλωδι'], ['make-up', 'καλλυντικά', 'makeup lipstick perfume cosmetics mascara', 'καλλυντικ αρωμ αρωματ', 'κραγιον'], ['shoe', 'παπούτσι', 'shoe shoes heel heels boot boots sneaker sneakers trainers sandal sandals', 'παπουτσ τακουν γοβ μποτ πεδιλ'],
  ['money', 'χρήματα', 'money cash banknote banknotes', 'λεφτ χρηματ'], ['lighter', 'αναπτήρας', 'lighter', 'αναπτηρ'], ['vape', 'ηλεκτρονικό τσιγάρο', 'vape vaper iqos', '', 'ηλεκτρονικο ατμισμα'], ['tie', 'γραβάτα', 'tie ties necktie bowtie', 'γραβατ', 'παπιγιον'], ['toy', 'παιχνίδι', 'toy teddy doll', 'παιχνιδ κουκλ', 'λουτρινο λουτρινα'], ['bottle', 'μπουκάλι', 'bottle flask thermos', 'μπουκαλ παγουρ', 'θερμοσ'],
  ['tablet', 'τάμπλετ', 'tablet ipad', '', 'ταμπλετ'], ['camera', 'κάμερα', 'camera', 'καμερ', 'φωτογραφικη'], ['fan', 'βεντάλια', 'fan', 'βενταλι'], ['cufflinks', 'μανικετόκουμπα', 'cufflink cufflinks', 'μανικετοκουμπ'], ['hair clip', 'κοκαλάκι', 'hairclip hairband headband scrunchie', 'κορδελ', 'κοκαλακι κοκαλακια στεκα λαστιχακι'], ['medicine', 'φάρμακο', 'medicine inhaler pills medication', 'φαρμακ χαπ', 'εισπνεομενο'], ['book', 'βιβλίο', 'book notebook diary', 'βιβλι τετραδι ατζεντ'],
]), THING = new Set('scarf hat gloves umbrella helmet bag suitcase laptop pram scooter glasses keys'.split(' ')), MAKE = new Set('iphone samsung airpods airpod iqos ipad'.split(' '));
/** Colours that one person calls by the one name and the next by the other, above all in the light of a club. */
const COLOUR = new Set('black white grey red burgundy blue green khaki yellow orange pink purple brown beige gold silver'.split(' ')), CLOSE = new Set('black blue|black grey|black brown|blue purple|blue grey|blue green|grey silver|gold yellow|beige white|beige brown|beige yellow|red burgundy|red pink|red orange|burgundy purple|burgundy brown|green khaki|khaki brown|khaki beige|pink purple|orange yellow'.split('|').flatMap(p => [p, p.split(' ').reverse().join(' ')]));
/** Two words for one thing, and the parts that have a colour of their own: a phone in a blue case is not a blue phone. */
const ONE = [[/\bpower bank/g, 'powerbank'], [/\bmake up\b/g, 'makeup'], [/\bkey (?=rings?\b|chains?\b)/g, 'key'], [/\bear (?=rings?\b|buds?\b|phones?\b)/g, 'ear'], [/\bhair (?=clips?\b|bands?\b)/g, 'hair'], [/\bcuff links?/g, 'cufflinks'], [/\bair pods?/g, 'airpods']], PART = /^(?:case|cover|sleeve|keyrings?|keychain|tag|handle|strap|lining|trim|print|logo|screen|sole|soles|laces|θηκη|μπρελοκ|λαβη|λουρι|λουρακι|φοδρα|σταμπα|οθονη|κορδονια)$/, WITH = new Set('with in inside με σε μεσα'.split(' '));
const had = new Map();
/** What a text names: `kinds` of things, how they look, `parts` with the colours that belong to a part of it, and the words that stand on no list, such as a make or a team. A coat, a jacket and a parka are one kind, because people mix them up. */
export function read(text) {
  const key = String(text || ''); if (had.has(key)) return had.get(key); const kinds = new Map(), looks = new Map(), words = [], parts = new Set();
  for (const piece of ONE.reduce((s, [a, b]) => s.replace(a, b), plain(key).replace(/-/g, ' ')).split(/[,;.]/)) { let aside = false; for (const [k, w] of piece.split(/[^\p{L}\p{N}]+/u).filter(Boolean).entries()) {
    const all = piece.split(/[^\p{L}\p{N}]+/u).filter(Boolean), own = things(w), l = look(w); if (WITH.has(w) && kinds.size) aside = true; if (l && (aside || PART.test(all[k + 1] || '') || PART.test(all[k - 1] || ''))) { if (!l.wear && !THING.has(l.en)) parts.add(l.en); } if (own) { kinds.set(own.en, own); if (MAKE.has(w)) words.push(w); } if (l) { if (l.wear) kinds.set('wear', l); else (THING.has(l.en) ? kinds : looks).set(l.en, l); } else if (!own && !FILL.has(w) && w.length > 1) words.push(w);
  } }
  if (!kinds.size && looks.has('belt')) { kinds.set('belt', looks.get('belt')); looks.delete('belt'); } const r = { kinds, looks, words, parts }; if (had.size > 2000) had.clear(); had.set(key, r); return r;
}
const alike = (a, b) => a === b || (Math.min(a.length, b.length) > 3 && (sound(a).startsWith(sound(b)) || sound(b).startsWith(sound(a)))), days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
/**
 * How well a thing fits what somebody describes: { pts, same, off, sure }. `same` is what both say, `off` the colours of the thing, or its make, when the other one was named. Null when it is something else.
 * What was found the evening before it was lost can still be it, because people are a day out. Earlier than that it is not.
 */
export function fit(thing, wanted) {
  const a = read(wanted.what), b = read(thing.what), kinds = [...a.kinds.keys()].filter(k => b.kinds.has(k)); if (a.kinds.size && b.kinds.size && !kinds.length) return null;
  const late = wanted.day && thing.day ? days(wanted.day, thing.day) : null; if (late != null && late < -1) return null;
  const looks = [...a.looks.values()].filter(l => b.looks.has(l.en)), words = a.words.filter(w => b.words.some(x => alike(w, x))), of = l => (l.kinds.has('keys') ? [] : [...l.looks.values()].filter(x => COLOUR.has(x.en) && !l.parts.has(x.en))), mine = of(a), its = of(b), near = mine.some(x => its.some(y => CLOSE.has(`${x.en} ${y.en}`))), make = l => l.words.filter(w => MAKE.has(w)), other = make(a).length > 0 && make(b).length > 0 && !make(a).some(w => make(b).includes(w)), clash = other || (mine.length > 0 && its.length > 0 && !near && !mine.some(x => b.looks.has(x.en)));
  if (!kinds.length && !looks.length && !words.length) return null;
  return { pts: kinds.length * 4 + (kinds.includes('wear') && a.kinds.get('wear') === b.kinds.get('wear') ? 1 : 0) + looks.length * 2 + words.length * 2 + (near ? 1 : 0) - (clash ? 3 : 0) + (late == null ? 0 : !late ? 3 : late < 0 ? 1 : late < 3 ? 2 : late < 15 ? 1 : 0), same: [...kinds.map(k => b.kinds.get(k)), ...looks, ...words], off: other ? make(b) : clash ? its : [], sure: kinds.length > 0 && !clash };
}

// ---------- the two lists ----------
const num = (v, lo, hi) => Number.isFinite(v) && v >= lo && v <= hi, ID = /^[\w-]{1,40}$/, date = s => (/^\d{4}-\d\d-\d\d$/.test(s) && Number.isFinite(Date.parse(s)) ? s : ''), text = (s, n) => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, n) : '');
const base = x => ({ id: x.id, what: text(x.what, 120), day: date(x.day), at: x.at, u: num(x.u, 1, 9e15) ? x.u : x.at, out: num(x.out, 1, 9e15) ? x.out : null }), good = x => x && ID.test(x.id) && num(x.at, 1, 9e15) && text(x.what, 120) !== '';
const FOUND = x => (good(x) && Number.isInteger(x.n) && num(x.n, 1, 99999) ? { ...base(x), n: x.n, where: text(x.where, 40), kept: text(x.kept, 30), end: x.out && x.end === 'away' ? 'away' : x.out ? 'back' : '', ...(x.shot === true && { shot: true }) } : null);
const ASKED = x => (good(x) ? { ...base(x), name: text(x.name, 60), phone: /^\+\d{8,15}$/.test(x.phone) ? x.phone : '', lang: known(x.lang) ? x.lang : '', no: Array.isArray(x.no) ? x.no.filter(i => ID.test(i)).slice(0, 200) : [], ...(num(x.told, 1, 9e15) && { told: x.told }), ...(x.far === true && { far: true }) } : null);
const clean = new WeakMap(), tidy = (l, f) => { if (!Array.isArray(l)) return []; if (!clean.has(l)) clean.set(l, l.map(f).filter(Boolean)); return clean.get(l); };
/** The things and the searches of a state, with only what can be true in them. A backup and the other device can hold anything. */
export const finds = st => tidy(st.finds, FOUND), asks = st => tidy(st.asks, ASKED);
export const here = st => finds(st).filter(f => !f.out), open = st => asks(st).filter(a => !a.out);
/** What is written on the thing: F12. Two devices that worked alone may both have given out a number; then the later thing is F12b on both. */
export function tag(st, f) { const l = finds(st).filter(x => x.n === f.n).sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)), k = l.findIndex(x => x.id === f.id); return `F${f.n}${k > 0 ? String.fromCharCode(97 + Math.min(k, 25)) : ''}`; }
export const next = st => Math.max(0, ...finds(st).map(f => f.n)) + 1;
/** For how many days a thing has been here. */
export const age = (f, now = Date.now()) => Math.max(0, days(f.day || nightOf(f.at), nightOf(now)));

const later = (x, now) => Math.max(now, (x?.u || 0) + 1), swap = (st, key, list, x) => ({ ok: true, item: x, state: { ...st, [key]: list.some(y => y.id === x.id) ? list.map(y => (y.id === x.id ? x : y)) : [...list, x] } }), no = error => ({ ok: false, error });
/** Every change returns { ok, state, item } or { ok: false, error }, as in store.js. Without an id it is a new thing. */
export function keep(st, { id, what, where, kept, day }, now = Date.now()) { const was = finds(st).find(f => f.id === id), x = FOUND({ n: next(st), at: now, ...was, id: was?.id || newId(), what, where, kept, day: date(day) || was?.day || nightOf(now), u: later(was, now) }); return x ? swap(st, 'finds', finds(st), x) : no('fdNoWhat'); }
export function seekFor(st, { id, what, day, name, phone: raw, lang }, now = Date.now()) {
  const was = asks(st).find(a => a.id === id), tel = raw ? phone(raw, st.settings.country) : ''; if (raw && !tel) return no('badPhone'); if (!was && !tel && !text(name, 60)) return no('fdNoWho');
  const x = ASKED({ at: now, ...was, id: was?.id || newId(), what, day, name, phone: tel, lang, u: later(was, now) }); return x ? swap(st, 'asks', asks(st), x) : no('fdNoWhat');
}
/** There is a photo of it. The photo itself is kept apart, in photos.js. */
export const mark = (st, id, shot, now = Date.now()) => { const f = finds(st).find(x => x.id === id); return f ? swap(st, 'finds', finds(st), { ...f, shot: !!shot, u: later(f, now) }) : no('unknown'); };
/** A thing leaves: 'back' to whom it belongs, or 'away', for example to the police. When it answers a search, that one is over, and the name and the number go with it. */
export function leave(st, id, end, askId = '', now = Date.now()) {
  const f = finds(st).find(x => x.id === id); if (!f || f.out) return no('unknown'); const r = swap(st, 'finds', finds(st), { ...f, out: now, end, u: later(f, now) }); return askId ? { ...stop(r.state, askId, now), item: r.item, ...(asks(st).every(a => a.id !== askId) && { ok: true, state: r.state }) } : r;
}
/** A search is over. Nobody has to be reached any more, so who it was is forgotten. */
export function stop(st, id, now = Date.now()) { const a = asks(st).find(x => x.id === id); return a && !a.out ? swap(st, 'asks', asks(st), { ...a, name: '', phone: '', out: now, u: later(a, now) }) : no('unknown'); }
/** Puts a thing or a search back as it was, for the button that undoes. */
export function again(st, key, x, now = Date.now()) { const [l, f] = key === 'asks' ? [asks(st), ASKED] : [finds(st), FOUND]; return swap(st, key, l, f({ ...x, u: later(l.find(y => y.id === x.id), now) })); }
/** This thing is not the one that somebody looks for, so the two are not named together again. */
export const part = (st, askId, id, now = Date.now()) => { const a = asks(st).find(x => x.id === askId); return a ? swap(st, 'asks', asks(st), { ...a, no: [...new Set([...a.no, id])], u: later(a, now) }) : no('unknown'); };
export const wrote = (st, id, now = Date.now()) => { const a = asks(st).find(x => x.id === id); return a ? swap(st, 'asks', asks(st), { ...a, told: now, u: later(a, now) }) : no('unknown'); };
/** Drops what is gone for a month, and a search that nothing answered for two. Gives back the same state when there is nothing to drop. */
export function prune(st, now = Date.now()) {
  const f = finds(st).filter(x => !x.out || now - x.out < KEPT * DAY), a = asks(st).filter(x => (x.out ? now - x.out < KEPT * DAY : now - x.at < WAIT * DAY)); return f.length === (st.finds?.length || 0) && a.length === (st.asks?.length || 0) ? st : { ...st, finds: f, asks: a };
}

// ---------- which thing is whose ----------
/** Searches that something here may answer: [{ ask, finds: [{ find, fit }] }], the likeliest thing first. Whoever was written to about it already is not in the way of the others: `told` says so. */
export function pairs(st) {
  return open(st).map(ask => { const l = here(st).filter(f => !ask.no.includes(f.id)).map(find => ({ find, fit: fit(find, ask) })).filter(x => x.fit?.sure).sort((a, b) => b.fit.pts - a.fit.pts || b.find.at - a.find.at); return { ask, finds: l, told: !!ask.told && l.every(x => x.find.at < ask.told) }; }).filter(x => x.finds.length).sort((a, b) => a.told - b.told || b.finds[0].fit.pts - a.finds[0].fit.pts);
}
/**
 * What is here of what somebody describes: { find, finds, coats, asks }. `find` is the thing whose number was typed. `coats` are those that stayed here, which people call lost as well.
 * `day` is the night on which it was lost. With a night and nothing else, everything that turned up then or in the two days after it.
 */
export function seek(st, what, day = '') {
  const s = text(what, 120), l = here(st), id = /^(?:f\s?)?(\d{1,5}[a-z]?)$/i.exec(s), find = id && l.find(f => tag(st, f).toLowerCase() === `f${id[1].toLowerCase()}`); if (find) return { find, finds: [], coats: [], asks: [] };
  const r = read(s), bare = !r.kinds.size && !r.looks.size && !r.words.length; if (bare && !day) return { find: null, finds: [], coats: [], asks: [] };
  const by = (list, as) => list.map(x => ({ x, fit: bare ? { pts: 0, same: [], off: [], sure: false } : fit(as(x), { what: s, day }) })).filter(y => y.fit).sort((a, b) => b.fit.pts - a.fit.pts || (b.x.at || b.x.in) - (a.x.at || a.x.in)), near = (d, to) => !day || (days(day, d) >= -1 && days(day, d) <= to);
  const coat = i => ({ what: [read(i.kind || '').kinds.size || read(i.note).kinds.size ? '' : 'coat', i.kind, i.note].filter(Boolean).join(' '), day: nightOf(i.in) }), word = plain(s), digits = s.replace(/\D/g, '');
  return { find: null, finds: by(bare ? l.filter(f => near(f.day, 2)) : l, f => f).map(({ x, fit }) => ({ find: x, fit })), coats: bare ? [] : by(active(st).filter(i => (i.kind || i.note) && near(nightOf(i.in), 1)), coat).filter(y => y.fit.sure).map(y => ({ coat: y.x, fit: y.fit })),
    asks: open(st).filter(a => (word.length > 1 && r.words.some(w => sound(a.name).split(' ').some(n => n && n.startsWith(sound(w))))) || (digits.length > 3 && a.phone.endsWith(digits))) };
}

// ---------- two devices ----------
/** What the other device gets: everything, or what changed since `old`. As with coats, a name and a number stay where they were typed. */
export function outward(st, old = {}) {
  const had = (l, x) => l.some(y => y === x || (y.id === x.id && y.u === x.u)), f = finds(st).filter(x => !had(finds(old), x)), a = asks(st).filter(x => !had(asks(old), x)).map(({ name, phone: p, lang, told, ...x }) => ({ ...x, ...(told && { told }), ...((name || p || x.far) && !x.out && { far: true }) })); return { ...(f.length && { finds: f }), ...(a.length && { asks: a }) };
}
/** Puts what the other device sent into the lists: of two copies the one that was changed later. The same state when nothing is new. */
export function merge(st, x, now = Date.now()) {
  const into = (mine, list, f, join) => { const m = new Map(mine.map(y => [y.id, y])); let n = 0; for (const raw of Array.isArray(list) ? list.slice(0, 5000) : []) { const y = f(raw), was = y && m.get(y.id); if (!y || (was && (was.u > y.u || (was.u === y.u && !(y.out && !was.out))))) continue; m.set(y.id, join(y, was)); n++; } return n ? [...m.values()] : null; };
  const f = into(finds(st), x?.finds, FOUND, y => y), a = into(asks(st), x?.asks, ASKED, (y, was) => (was && !y.out ? { ...y, name: was.name, phone: was.phone, lang: was.lang, ...(!was.far && { far: undefined }) } : y)); return f || a ? prune({ ...st, ...(f && { finds: f }), ...(a && { asks: a.map(({ far, ...y }) => (far ? { ...y, far } : y)) }) }, now) : st;
}
