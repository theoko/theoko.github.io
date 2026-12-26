// Tiny DOM helpers shared by the apps. Text always goes in through textContent, never innerHTML,
// so data from feeds and APIs cannot inject markup.
// For the first hours of 4.0.0: a page of 3.x that the browser still has in its memory can get this file new. Then it gets the new stylesheets too and has no looks in them, so assets/fresh.js opens it anew. GetMyCoat looks right all the same and has to open on a bad line too, so it is left alone. The number is that of the pages before 4.0.0.
if (globalThis.document?.querySelector?.('script[src*="fresh.js?v=487fe770"]') && !location.pathname.includes('/getmycoat/')) throw new Error('module script: this page is older than its files');
export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];

const SVG = new Set(['svg', 'path', 'line', 'rect', 'circle', 'g', 'text', 'polyline', 'polygon', 'title']);

export function h(tag, attrs, ...kids) {
  const el = SVG.has(tag) ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k.startsWith('aria-') && v != null) { el.setAttribute(k, v); continue; } // aria states are the words "true" and "false"
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.setAttribute('class', v);
    else if (k === 'value') el.value = v;
    else if (k === 'href') { const u = safeUrl(v); if (u) el.setAttribute('href', u); }
    else el.setAttribute(k, v === true ? '' : v);
  }
  add(el, kids); if (attrs?.class === 'tw' || tag === 'pre') sides?.observe(el);
  return el;
}
/** A table or a command that is larger than its place scrolls. Then the keyboard has to be able to reach it, and only then. */
const sides = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(l => { for (const { target: t } of l) if (t.scrollWidth > t.clientWidth + 1 || (t.tagName === 'PRE' && t.scrollHeight > t.clientHeight + 1 && t.clientHeight)) { t.tabIndex = 0; t.setAttribute('role', 'group'); t.setAttribute('aria-label', t.tagName === 'PRE' ? 'Text, scrolls' : document.documentElement.lang === 'el' ? 'Πίνακας, κυλάει στο πλάι' : 'Table, scrolls sideways'); } else for (const a of ['tabindex', 'role', 'aria-label']) t.removeAttribute(a); });
export function add(el, kids) {
  for (const k of [kids].flat(Infinity)) if (k != null && k !== false) el.append(k.nodeType ? k : document.createTextNode(String(k)));
  return el;
}
export function fill(el, ...kids) { el.replaceChildren(); return add(el, kids); }

/** Only http(s), mail, phone, sms and same-page/relative links survive; anything else is dropped. */
export function safeUrl(u) {
  const s = String(u).trim();
  if (/^(https?:|mailto:|tel:|sms:|webcal:|viber:|blob:)/i.test(s)) return s;
  return /^[a-z][a-z0-9+.-]*:/i.test(s) ? '' : s;
}

/** Draws a part of the page anew after a press and gives the focus to what now stands where the pressed button was. Without that a keyboard starts at the top of the page again. */
export function again(box, draw) {
  const all = () => [...box.querySelectorAll('button, a, select, input, textarea')], i = all().indexOf(document.activeElement); draw(); if (i < 0) return; const l = all(); (l[i] || l.at(-1))?.focus({ preventScroll: true });
}

/**
 * What a number means that somebody wrote, as plain text: "2,50", "1.234,50", "1,234.50", "€ 1 200", "200,-". Null when it is no number. Of two signs the last one divides, and one that comes twice is for thousands.
 * A single sign with three digits behind it is for thousands where people write them so: a comma in English, a point in Greek, and both for money, which has no third decimal. tsearch/figures.js reads a
 * question in the same way. `comma`: the browser itself is in a language that divides with a comma. Of words it knows only names of money, without regard to capitals and accents: "5 M€", "100k", "50¢" and
 * "250 GBp" (pence) are not what their digits say. `mine` says of such a name or sign whether it belongs into the field. A sign behind the last digit is none of the number, as in "it costs 2.50, or".
 */
const SOME = '(?:us|can?|au|nz|hk|[acrs])?', NAME = `(${SOME}(?![¢￠])\\p{Sc}${SOME}|a(?:da|ud|vax)|b(?:nb|rl|tc)|c(?:ad|hf|ny|zk)|dkk|doge|dot|eth|eur|gbp|hkd|huf|ils|inr|isk|jpy|krw|link|ltc|mxn|nok|nzd|pln|ron|sek|sgd|sol|thb|trx|try|usd[ct]?|xrp|zar|(?:euro|dollar|pound|bitcoin)s?|ευρω|δολαρι[οα]|λιρ(?:α|εσ)|(?:s?fr|kr|rs)\\.?|ft|kc|lei|tl|z[lł]|%)`;
const WRITTEN = new RegExp(`^${NAME}?\\s*([-+]?)\\s*${NAME}?\\s*([.,]?\\d(?:[\\d.,]*\\d)?)[.,;]?(?:\\s*${NAME}[.,;]?)?$`, 'u'), UNSEEN = /[\p{Mn}\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/gu, BLANKS = /^(\D*[1-9]\d{0,2})((?:[ \u00a0\u2000-\u200a\u202f'’‘ʼ´`′]\d{3})+)(?!\d)/;
const grouped = (s, sign) => (sign === '.' ? /^[1-9]\d{0,2}(\.\d{3})+$/ : /^[1-9]\d{0,2}(,\d{3})+$|^[1-9]\d?(,\d\d)+,\d{3}$/).test(s); // the last one is how India writes them: 1,50,000
export function meant(text, { greek = false, money = false, comma = greek, mine } = {}) {
  const s = String(text).replace(/GBp/, '¢').normalize('NFD').replace(UNSEEN, '').trim().toLowerCase().replace(/ς/g, 'σ').replace(/[\p{Pd}−]/gu, '-').replace(/([.,])--?(?![\d-])/, (_, d) => d + '00').replace(BLANKS, (_, a, b) => a + b.replace(/\D/g, '')), finite = n => (Number.isFinite(+n) ? n : null); if (/^[-+]?(\d+\.?\d*|\.\d+)e[-+]\d+$/.test(s)) return finite(s); // as a script writes it. In a chat "2e50" is 2 euros 50
  const [, a, minus, b, x, c] = WRITTEN.exec(s) || []; if (!x || (mine && [a, b, c].some(w => w && !mine(w)))) return null; const less = minus === '-' ? '-' : '', at = Math.max(x.lastIndexOf('.'), x.lastIndexOf(',')); if (at < 0) return finite(less + x);
  const sign = x[at], whole = x.slice(0, at), part = x.slice(at + 1), digits = whole.replace(/[.,]/g, ''), other = sign === '.' ? ',' : '.';
  if (whole.includes(sign)) return grouped(x, sign) ? finite(less + digits + part) : null; if (whole.includes(other) && !grouped(whole, other)) return null;
  if (part.length === 3 && /^[1-9]\d{0,2}$/.test(whole) && (money || (sign === '.' ? greek : !comma || part === '000'))) return less + digits + part;
  return finite(`${less}${digits || 0}.${part}`);
}
/**
 * A field for a number that may have a fraction. The browsers' own kind loses a comma: in English, "2,50" becomes 250 in Chrome and Safari and nothing in Firefox, and no page can see what stands in the field.
 * This is a field for text, read as a whole. Its `value` is the number, with a point, or '' when there is none, and `unread` is the text when that is something else than a number. In a page's HTML it is an
 * <input inputmode="decimal">, or <input data-signed> when it may be below zero: the keys that an iPhone shows for decimals have no minus. `min` and `max` are for the form that sends it.
 * Whoever leaves the field with something in it that it does not take is told so, and the field is marked. A page that counts while somebody types asks for `unread`, so that it does not count with nothing.
 * It hears `change` once for every step of an arrow key, as from the browsers' own fields, and when somebody leaves the field after an edit that the browser says nothing about.
 * `text` is what somebody had typed already, a number or not, for a page that is drawn anew.
 */
export function decimal({ value, text, min, max, signed, money, mine, ...more } = {}) { const i = h('input', { [signed ? 'data-signed' : 'inputmode']: signed ? '' : 'decimal', ...more, value: text }); reads(i, { min, max, signed, money, mine }); if (value != null && !text) i.value = value; return i; }
/** What is wrong with `box`, or with the first field in it, that holds a text and no number, in the words that the browser shows there too, or ''. A page that counts while somebody types says this in place of the result. */
export const unread = box => [box, ...$$('input', box)].find(i => i.unread || i.validity?.badInput)?.validationMessage || '';
const typed = globalThis.HTMLInputElement && Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'), COMMA = new Intl.NumberFormat().format(1.5).includes(',');
function reads(i, { min, max, signed, money, mine }) {
  if (!typed || 'unread' in i) return i; const own = new Map([['', '']]); let last, spoken, cells = false, hand = false, told = null; // own: the texts that a script or an arrow key wrote, and what each one meant, so that it comes back as it was. spoken: the text that the page knows of, from the last change event or because a script wrote it
  const text = () => typed.get.call(i), greek = () => /^el/.test((i.closest('[lang]') || document.documentElement).lang), as = v => (greek() ? String(v).replace('.', ',') : String(v)), say = (en, el) => (greek() ? el : en), writes = v => { const s = as(v); own.set(s, v); return s; };
  const value = () => own.get(text()) ?? meant(text(), { money, mine, greek: greek(), comma: greek() || COMMA }) ?? '', odd = () => (value() === '' ? text().trim() : '');
  const check = () => { const v = value(); const s = odd(), cut = s.length > 40 ? s.slice(0, 40) + '…' : s; i.setCustomValidity(s ? say(`A number is needed in place of “${cut}”, such as 2.50.`, `Στη θέση του «${cut}» χρειάζεται ένας αριθμός, όπως 2,50.`) : i.required && v === '' && text() ? say('A number is needed here, such as 2.50.', 'Εδώ χρειάζεται ένας αριθμός, όπως 2,50.') : v && +v < min ? say(`The smallest number here is ${min}.`, `Ο μικρότερος αριθμός εδώ είναι ${as(min)}.`) : v && +v > max ? say(`The largest number here is ${max}.`, `Ο μεγαλύτερος αριθμός εδώ είναι ${as(max)}.`) : ''); };
  Object.defineProperties(i, { unread: { get: odd }, value: { get: value, set(v) {
    const was = text(); typed.set.call(i, writes(v == null || String(v).trim() === '' || !Number.isFinite(+v) ? '' : String(v)));
    if (text() !== was) { if (hand && globalThis.navigator?.userAgentData) { i.type = 'tel'; i.removeAttribute('type'); } hand = false; } // Ctrl+Z in Chrome would put what somebody had deleted next to this number: 200200. Another kind of field, for a moment, ends that history.
    last = spoken = text(); check();
  } } });
  i.addEventListener('input', () => {
    hand = true; told?.remove(); told = null; const s = text(), was = own.get(last), rest = was && s && last.startsWith(s) ? was.slice(0, s.length).replace(/\.$/, '') : ''; if (rest && Number.isFinite(+rest)) own.set(s, rest); // 12.3456 from a script, and one digit less: still 12.345
    if (cells) own.set(s, ''); cells = false; last = s; check();
  }, true); last = spoken = text(); check();
  i.addEventListener('paste', e => { cells = /\d\s*[\t\r\n]\s*[-+.,\d]/.test(e.clipboardData?.getData('text/plain') || ''); if (cells) setTimeout(() => { cells = false; }); }); // two cells or two lines are not one number, and the browser puts a blank between them
  const tell = () => i.dispatchEvent(new Event('change', { bubbles: true }));
  // The browsers compare with the text that they spoke of last. None of them knows what an arrow key or a script wrote since, so on leaving the field they say again what the page knows, or nothing about what it does not know.
  // To say it twice would save an old number over a newer one that has come from another device.
  i.addEventListener('change', e => { const s = text(); if (e.isTrusted && s === spoken) return e.stopImmediatePropagation(); spoken = s; if (i.validationMessage && s.trim()) { toast(i.validationMessage); told = $('.toast'); } }, true);
  i.addEventListener('blur', () => { if (text() !== spoken && document.activeElement !== i) tell(); }); // while another tab or program is in front, the field stays the active one: the number may be half written
  if (i.isConnected) { const was = text(); addEventListener('pageshow', () => { if (text() !== was) i.dispatchEvent(new Event('input', { bubbles: true })); }, { once: true }); } // on the way back, Chrome puts what was typed into the fields of the HTML only when the scripts have run
  i.addEventListener('keydown', e => { // one up or down, as in the browsers' own fields
    const by = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (!by || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey || odd()) return; e.preventDefault();
    const v = value(), to = +(+v + by).toFixed((v.split('.')[1] || '').length), s = writes(String(Math.min(max ?? Infinity, Math.max(min ?? (signed ? -Infinity : 0), to)))); if (s !== text()) { i.select(); document.execCommand('insertText', false, s); tell(); }
  });
  return i;
}
if (typed) for (const i of $$('input[inputmode=decimal],input[data-signed]')) reads(i, { min: i.dataset.min, max: i.dataset.max, signed: 'signed' in i.dataset, money: 'money' in i.dataset });

/** For a field with a list of suggestions. Safari takes Enter to close that list and does not send the form, so then it is sent here. */
export function sends(i) {
  i.addEventListener('keydown', e => {
    const { form, value: was } = i; if (e.key !== 'Enter' || e.isComposing || !form || !was) return; let sent = false; const heard = () => { sent = true; };
    form.addEventListener('submit', heard, { once: true }); setTimeout(() => { form.removeEventListener('submit', heard); if (!sent && i.value === was) form.requestSubmit(); }, 80);
  });
  return i;
}

export function toast(msg, ms = 3200) {
  $('.toast')?.remove();
  const t = h('div', { class: 'toast', role: 'status' }, msg);
  document.body.append(t);
  setTimeout(() => t.remove(), ms);
}

export function download(name, text, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = h('a', { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000); // Safari on an iPhone asks first and reads the file after the answer
}

/** Wire a .tabs bar: buttons carry data-tab, sections carry data-panel. Keeps the tab in the URL hash. */
export function tabs(bar, onShow) {
  const btns = $$('button[data-tab]', bar);
  const show = (id, push) => {
    if (!btns.some(b => b.dataset.tab === id)) id = btns[0].dataset.tab;
    for (const b of btns) { const on = b.dataset.tab === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = b.offsetLeft - bar.offsetLeft - 24; }
    for (const p of $$('[data-panel]')) p.hidden = p.dataset.panel !== id;
    if (push) history.replaceState(null, '', '#' + id);
    onShow?.(id);
  };
  bar.setAttribute('role', 'tablist');
  btns.forEach((b, i) => {
    b.setAttribute('role', 'tab');
    b.addEventListener('click', () => show(b.dataset.tab, true));
    b.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { const n = btns[(i + d + btns.length) % btns.length]; n.focus(); show(n.dataset.tab, true); }
    });
  });
  addEventListener('hashchange', () => show(location.hash.slice(1)));
  show(location.hash.slice(1));
  return show;
}

// A formatter is kept, because making one for every number took a tenth of a second on a page with many of them.
const written = new Map(), as = (k, opts) => { let f = written.get(k); if (!f) written.set(k, f = new Intl.NumberFormat('en-US', opts)); return f; };
export const money = (n, d = 0) => (n < 0 && Math.abs(n) >= 0.5 / 10 ** d ? '−$' : '$') + as(d, { minimumFractionDigits: d, maximumFractionDigits: d }).format(Math.abs(n));
export const compact = n => (n < 0 ? '−$' : '$') + as('compact', { notation: 'compact', maximumFractionDigits: 1 }).format(Math.abs(n));
export const pct = (x, d = 1) => (x * 100).toFixed(d) + '%';

/** How long the last answers took to begin, in milliseconds. A connection where a second and a half is usual is slow, and there every wait gets longer, up to four times: a source that answers late has still answered. Less than 20 milliseconds is the cache. */
export const pace = { took: [], note(ms) { if (ms > 20) this.took = [...this.took, ms].slice(-9); }, factor(l = this.took) { if (l.length < 2) return 1; const s = [...l].sort((a, b) => a - b); return Math.min(4, Math.max(1, s[s.length >> 1] / 1500)); } };
/** The files of the site itself tell how slow the connection is before the first question. Those that came from the cache tell nothing. */
const own = () => { if (pace.took.length || typeof location === 'undefined') return; for (const e of performance.getEntriesByType?.('resource') || []) if (e.transferSize > 0 && e.requestStart > 0 && e.name.startsWith(location.origin)) pace.note(e.responseStart - e.requestStart); };
/** Reads JSON. `timeout` is the longest silence in milliseconds, not the longest download: a large file on a slow connection may take its time as long as something arrives. */
export async function getJson(url, { timeout = 20000, ...opts } = {}) {
  own(); const c = new AbortController(), most = timeout * pace.factor(), begun = performance.now(); let t = 0, late = false; const heard = () => { clearTimeout(t); t = setTimeout(() => { late = true; c.abort(); }, most); }; heard();
  try {
    const r = await fetch(url, { ...opts, signal: c.signal }).catch(e => { if (late) pace.note(most); throw e; }); pace.note(performance.now() - begun); heard();
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    if (!r.body?.getReader) return await r.json();
    const parts = [], from = r.body.getReader(); for (let x; !(x = await from.read()).done;) { heard(); parts.push(x.value); }
    return JSON.parse(await new Blob(parts).text());
  } finally { clearTimeout(t); }
}
