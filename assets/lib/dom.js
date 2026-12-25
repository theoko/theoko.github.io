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
 * Chrome in English throws the comma of a field for numbers away, so that "2,50" becomes 250. Where the comma was lost, a point takes its place. A browser that reads the comma itself is left alone,
 * and so is one that keeps it and says that the field is wrong. Fields for whole numbers have no step="any" and no point.
 * With three digits behind it the comma was one for thousands, and its point goes again: "50,000" is fifty thousand.
 */
let asks = false, pointed = null;
function comma(e) {
  const i = e.target, said = e.data ?? ''; if (i?.type !== 'number' || i.step !== 'any') return; if (said.includes('.')) pointed = null; if (!said.includes(',')) return; const was = i.value, lost = () => !i.validity.badInput;
  if (said === ',') return void setTimeout(() => { if (i === document.activeElement && i.value === was && lost() && !was.includes('.')) { asks = true; document.execCommand('insertText', false, '.'); asks = false; } });
  const m = /^[^\d,.]*(\d+),(\d{1,2})\D*$/.exec(said); if (m) setTimeout(() => { if (i.value === m[1] + m[2] && lost()) put(i, `${m[1]}.${m[2]}`); });
}
/** As if it had been typed. A value that a script sets is no change for the browser, and a field that is saved when somebody leaves it would not be saved. */
const put = (i, v) => { i.focus(); i.select(); document.execCommand('insertText', false, v); };
function thousands(e) {
  const i = e.target; if (asks) { pointed = i; return; } // a browser that has kept its comma takes no point and tells nothing here
  if (i === pointed && /^\d$/.test(e.data) && /^-?[1-9]\d*\.\d{3}$/.test(i.value)) { pointed = null; put(i, i.value.replace('.', '')); }
}
if (typeof document !== 'undefined') { document.addEventListener?.('beforeinput', comma); document.addEventListener?.('input', thousands); document.addEventListener?.('focusout', () => { pointed = null; }); }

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
  setTimeout(() => URL.revokeObjectURL(url), 2000);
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
