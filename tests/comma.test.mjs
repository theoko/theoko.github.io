// Fields for numbers with a fraction. The browsers' own lose a comma: in English, Chrome and Safari make 250 of "2,50", and Firefox makes nothing of it. So the site has a field for text that it reads as a whole.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { number, standsFor } from '../tsearch/figures.js';

/** A field as a browser has it: the text that stands in it, who listens, and what the browser would say about it. */
class Field {
  #text = ''; at = {}; on = []; dataset = {}; lang = null; said = '';
  get value() { return this.#text; } set value(v) { this.#text = String(v); }
  setAttribute(k, v) { this.at[k] = v; if (k === 'lang') this.lang = v; } removeAttribute(k) { this.gone = k; } closest() { return this.lang == null ? null : this; } select() { this.all = true; } setCustomValidity(s) { this.said = s; } get validationMessage() { return this.said; } append(...l) { this.kids = l; } remove() { const i = told.indexOf(this); if (i >= 0) told.splice(i, 1); } dispatchEvent(e) { this.fire(e.type); }
  addEventListener(k, f, first) { this.on[first === true ? 'unshift' : 'push']([k, f]); } fire(k, e = {}) { const x = { target: this, key: '', preventDefault() { this.stopped = true; }, stopImmediatePropagation() { this.over = true; }, ...e }; for (const [t, f] of this.on) if (t === k && !x.over) f(x); return x; }
}
const text = Object.getOwnPropertyDescriptor(Field.prototype, 'value'), shown = f => text.get.call(f), write = (f, s) => { text.set.call(f, s); f.fire('input'); return f; }, html = [], told = [];
globalThis.HTMLInputElement = Field; globalThis.document = { documentElement: { lang: 'en' }, activeElement: null, querySelector: () => told.at(-1) ?? null, querySelectorAll: () => html, createElement: () => new Field(), createTextNode: s => ({ nodeType: 3, s }), body: { append: x => told.push(x) }, execCommand: (what, _, s) => { assert.equal(what, 'insertText'); assert.ok(html.now.all, 'the whole number is chosen first'); write(html.now, s); return true; } };
const shows = []; globalThis.addEventListener = (k, f) => { assert.equal(k, 'pageshow'); shows.push(f); };
html.push(Object.assign(new Field(), { dataset: { min: '0.05' }, isConnected: true }), Object.assign(new Field(), { dataset: { signed: '' } }), Object.assign(new Field(), { dataset: { money: '' } })); text.set.call(html[0], '0.5');
const { decimal, meant, unread } = await import('../assets/lib/dom.js'), press = (f, key, more) => { html.now = f; f.all = false; return f.fire('keydown', { key, ...more }); };

test('what a written number means', () => {
  for (const [s, en, el = en] of [['2,50', '2.50'], ['2.50', '2.50'], ['1250', '1250'], [',5', '0.5'], ['0,125', '0.125'], ['1,250', '1250', '1.250'], ['1.250', '1.250', '1250'], ['50,000', '50000'], ['1.234,50', '1234.50'], ['1,234.50', '1234.50'], ['1.234.567', '1234567'], ['1,234,567.5', '1234567.5'], ['1.234,567', '1234.567'],
    ['1234,567', '1234.567'], ['1,0834', '1.0834'], ['1,50,000', '150000'], ['12,34,567.50', '1234567.50'], ['1 234,50', '1234.50'], ['1\u00a0234\u202f567', '1234567'], ["1'234.50", '1234.50'], ['2,', '2'], ['1.234,', '1.234', '1234'], ['192.535,', '192.535', '192535'], ['2.50.', '2.50'], ['2,50.', '2.50'], ['2,50 €,', '2.50'], ['$2.50;', '2.50'], ['200,-', '200.00'], ['7.–', '7.00'], ['1.234,- €', '1234.00'], ["1'234.-", '1234.00'], ['-2,50', '-2.50'], ['−1.000,00', '-1000.00'], ['–5', '-5'], ['\u202d2,50\u202c', '2.50'], ['€ 2,50', '2.50'], ['2,50€', '2.50'], ['-€2.50', '-2.50'],
    ['EUR 1.234,50', '1234.50'], ['US$ 20', '20'], ['2,50 ευρώ', '2.50'], ['20 ΕΥΡΩ', '20'], ['4 Ευρω', '4'], ['20 ΔΟΛΆΡΙΑ', '20'], ['5 λίρες', '5'], ['ΛΙΡΕΣ 5', '5'], ['250 usd', '250'], ['2.50 EURO', '2.50'], ['20 Pounds', '20'], ['192,53 $US', '192.53'], ['Rs. 500', '500'], ['Fr. 20', '20'], ['250 kr', '250'], ['20 Kč', '20'], ['20 zł', '20'], ['0.5 bitcoin', '0.5'], ['1 234 567,89 €', '1234567.89'], ['1.250,00 TRY', '1250.00'], ['0,5 BTC', '0.5'], ['12,5%', '12.5'], ['1.5e+21', '1.5e+21'], ['1e-7', '1e-7']]) { assert.equal(meant(s), en, `${s} in English`); assert.equal(meant(s, { greek: true }), el, `${s} in Greek`); }
  for (const s of ['', ' ', '-', ',', 'abc', '2,,50', '1,23,4', '1.23,4', '1.2.3', '1,200,00', '12 34', '100k', '5 mil', '5 MIL', '5 M€', '2 K$', '3 coats', '2,50 or 3', '12:30', '2026-12-26', '1,2-1,5', '5–6', '50¢', '50 ￠', '99c', '2,,', '200-', '1,-2', '2.50 a share', '2e50', '1e400', '1e+400', '9'.repeat(400), '10\t192.53', '120\n350', '192.53 100', '0.35 120', '1234 567', '1 23 456']) for (const greek of [false, true]) assert.equal(meant(s, { greek }), null, s);
  for (const s of ['1,250', '1.250']) for (const greek of [false, true]) assert.equal(meant(s, { greek, money: true }), '1250', 'money has no third decimal');
});
test('a field that knows its money takes no other', () => {
  const mine = w => ['$', 'us$', 'usd', 'dollars'].includes(w); for (const s of ['250', '$250', 'US$ 250', '250 USD', '250 Dollars', '-$250']) assert.equal(Math.abs(meant(s, { mine })), 250, s); for (const s of ['250 GBP', '€250', '¥250', '250 ευρώ', '250%', '$250 EUR', '250 CA$']) assert.equal(meant(s, { mine }), null, s);
  const f = decimal({ mine, value: 5 }); assert.equal(write(f, '250 GBP').value, ''); assert.equal(f.unread, '250 GBP');
  for (const [code, takes, not] of [['USD', '$ us$ usd dollars δολαρια', '€ gbp ca$ a$ % usdt'], ['CAD', '$ ca$ c$ cad dollar', 'us$ usd €'], ['EUR', '€ eur euro ευρω', '$ gbp %'], ['GBP', '£ gbp pounds λιρεσ', '€ try'], ['TRY', '₺ try tl λιρα', '£ eur'], ['SEK', 'kr kr. sek', 'nok eur'], ['CHF', 'chf fr. sfr', 'eur'], ['PLN', 'zł zl pln', 'kc'], ['CNY', '¥ cny', 'jpy']]) { for (const w of takes.split(' ')) { assert.ok(standsFor(w, code), `${w} for ${code}`); assert.equal(meant(`5 ${w}`, { mine: x => standsFor(x, code) }), '5', `5 ${w} for ${code}`); } for (const w of not.split(' ')) assert.ok(!standsFor(w, code), `${w} not for ${code}`); }
});
test('a field reads a number as the search of tSearch does', () => {
  let n = 0; const go = (s, left) => {
    if (s && !/[.,]$|^\d{1,2}(,\d\d)+,\d{3}(?!\d)/.test(s)) for (const o of [{}, { greek: true }, { money: true }, { greek: true, money: true }]) { n++; const a = number(s, o), b = meant(s, o); assert.ok(a === b || (a !== null && b !== null && +a === +b), `${s} ${JSON.stringify(o)}: ${a} and ${b}`); } // a sign at the end is half a number, and India's way is one only in a field
    if (left) for (const c of '10.,') go(s + c, left - 1);
  }; go('', 7); assert.ok(n > 40000);
});
test('the page gets the number, and the person keeps the text', () => {
  const heard = [], f = decimal({ value: 7, placeholder: 'none', oninput: e => heard.push(e.target.value) }); assert.deepEqual([f.at.inputmode, f.at.placeholder, f.at.value, f.value], ['decimal', 'none', undefined, '7']);
  for (const s of ['1', '1.', '1.2', '1.23', '1.234', '1.234,', '1.234,5']) write(f, s); assert.deepEqual(heard, ['1', '1', '1.2', '1.23', '1.234', '1.234', '1234.5']); assert.equal(shown(f), '1.234,5');
  write(f, 'two'); assert.deepEqual([f.value, f.unread], ['', 'two']); write(f, ' '); assert.deepEqual([f.value, f.unread], ['', '']); for (const v of [null, undefined, '', NaN, 'x']) { f.value = v; assert.deepEqual([f.value, shown(f), f.unread], ['', '', '']); }
});
test('what somebody had typed stands in the field again when the page is drawn anew', () => {
  const f = decimal({ value: 3, text: '2,5x' }); assert.deepEqual([shown(f), f.value, f.unread], ['2,5x', '', '2,5x']); assert.match(f.said, /“2,5x”/); assert.equal(write(f, '2,5').value, '2.5'); assert.equal(decimal({ value: 3, text: '' }).value, '3');
});
test('Chrome: a number from a script ends the history of a field in which somebody typed, or Ctrl+Z would make 200200 of 200', t => {
  const f = decimal({ value: 200 }), kinds = []; Object.defineProperty(f, 'type', { set(v) { kinds.push(v); } }); const puts = v => { f.value = v; return kinds.splice(0).length; }; write(f, ''); assert.equal(puts(200), 0, 'other browsers have no such history');
  Object.defineProperty(globalThis.navigator ??= {}, 'userAgentData', { value: {}, configurable: true }); t.after(() => { delete navigator.userAgentData; }); write(f, ''); assert.deepEqual([puts(200), f.gone, f.value], [1, 'type', '200']); assert.equal(puts(7), 0, 'nobody has typed since'); write(f, '15'); assert.deepEqual([puts(15), puts(7)], [0, 1], 'the same text again leaves the history alone');
});
test('a number from a script comes back as it was, and a Greek page writes it with a comma', t => {
  t.after(() => { document.documentElement.lang = 'en'; }); for (const lang of ['en', 'el']) { document.documentElement.lang = lang; const f = decimal(); for (const v of [2.5, 1.125, -0.5, 1e-7, 1234567.891, 0]) { f.value = v; assert.equal(f.value, String(v), `${v} on a page in ${lang}`); assert.equal(shown(f), lang === 'el' ? String(v).replace('.', ',') : String(v)); } }
  document.documentElement.lang = 'en'; const card = decimal({ lang: 'el', value: 1.5 }); assert.equal(shown(card), '1,5', 'a Greek answer on an English page'); assert.equal(write(card, '1.250').value, '1250'); assert.equal(write(card, '1,250').value, '1.250');
});
test('a browser in a language that divides with a comma', async t => {
  const had = Intl.NumberFormat; t.after(() => { Intl.NumberFormat = had; }); Intl.NumberFormat = function (l, o) { return new had(l || 'de', o); }; const f = (await import('../assets/lib/dom.js?german')).decimal(); for (const [s, is] of [['1,125', '1.125'], ['50,000', '50000'], ['1.125', '1.125'], ['1.234,50', '1234.50']]) assert.equal(write(f, s).value, is, s);
});
test('a form says what is wrong with a number before it is sent', t => {
  t.after(() => { document.documentElement.lang = 'en'; }); const f = decimal({ min: 0.05, max: 9999, value: 0.5 }), says = s => write(f, s).said; assert.equal(f.said, ''); for (const s of ['', '0,05', '9.999,00', '2,50']) assert.equal(says(s), '', s);
  assert.equal(says('two'), 'A number is needed in place of “two”, such as 2.50.'); assert.match(says('a'.repeat(99)), /“a{40}…”/); assert.match(says('0'), /smallest number here is 0\.05/); assert.match(says('10000'), /largest number here is 9999/); f.value = 3; assert.equal(f.said, '', 'a script puts it right'); document.documentElement.lang = 'el'; assert.match(says('0'), /μικρότερος αριθμός εδώ είναι 0,05/); assert.equal(says('δύο'), 'Στη θέση του «δύο» χρειάζεται ένας αριθμός, όπως 2,50.');
});
test('a page that counts while somebody types learns that a field cannot be read, and which text it is', () => {
  const [a, b, whole] = [decimal({ min: 1 }), decimal(), new Field()], box = { querySelectorAll: () => [a, whole, b] }; assert.equal(unread(box), ''); write(a, '0'); assert.equal(unread(box), '', 'too small is still a number'); write(b, '1.2.3'); assert.match(unread(box), /“1\.2\.3”/); box.querySelectorAll = () => []; assert.equal(unread(box), '');
  b.querySelectorAll = () => []; assert.match(unread(b), /“1\.2\.3”/, 'a field alone'); whole.validity = { badInput: true }; whole.said = 'Please enter a number.'; box.querySelectorAll = () => [a, whole]; assert.equal(unread(box), 'Please enter a number.', 'the browser’s own field for whole numbers');
});
test('a blank is no number where one is needed', () => { const need = decimal({ value: 0.5 }), free = decimal({}); need.required = true; assert.equal(write(need, ' ').said, 'A number is needed here, such as 2.50.'); assert.equal(write(need, '').said, '', 'an empty one is told by the browser'); assert.equal(write(free, ' ').said, ''); });
test('whoever leaves a field that cannot be read is told so', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); const f = decimal({ max: 9999, value: 3 }), leaves = s => { write(f, s).fire('change'); return told.splice(0).map(x => x.kids[0].s); };
  assert.deepEqual(leaves('2,50'), []); assert.deepEqual(leaves(''), []); assert.deepEqual(leaves('2 coats'), ['A number is needed in place of “2 coats”, such as 2.50.']); assert.deepEqual(leaves('10000'), ['The largest number here is 9999.']);
  write(f, '5x').fire('change'); assert.equal(told.length, 1); write(f, '5'); assert.equal(told.length, 0, 'the message goes when somebody types on');
});
test('a page hears of every edit once: of each step of an arrow key, and of what the browser says nothing about', () => {
  const f = decimal({ value: 3 }), heard = [], since = () => heard.splice(0); f.addEventListener('change', () => heard.push(shown(f))); for (const key of ['ArrowUp', 'ArrowUp', 'ArrowDown']) press(f, key); assert.deepEqual(since(), ['4', '5', '4']); f.fire('blur'); assert.deepEqual(since(), [], 'nothing is new'); f.value = 0; press(f, 'ArrowDown'); f.fire('blur'); assert.deepEqual(since(), [], 'not below zero');
  write(f, '3x').fire('change'); f.fire('blur'); assert.deepEqual(since(), ['3x']); f.value = 3; write(f, '3x'); f.fire('blur'); assert.deepEqual(since(), ['3x'], 'Firefox does not speak of the same text twice'); f.value = 3; f.fire('blur'); assert.deepEqual(since(), [], 'a page wrote it'); told.splice(0);
});
test('leaving a field says nothing that the page knows already, or it would save an old number over a newer one of another device', t => {
  t.after(() => { document.activeElement = null; }); const f = decimal({ value: 3 }), heard = [], since = () => heard.splice(0), leaves = (browser = true) => { if (browser) f.fire('change', { isTrusted: true }); f.fire('blur'); return since(); }; f.addEventListener('change', () => heard.push(shown(f)));
  write(f, '34'); write(f, '3'); assert.deepEqual(leaves(false), [], 'a digit too many, and taken back'); press(f, 'ArrowUp'); assert.deepEqual(since(), ['4']); assert.deepEqual(leaves(), [], 'the browser says it once more after an arrow key'); write(f, '45'); assert.deepEqual(leaves(), ['45']); f.value = 6; write(f, '7'); write(f, '6'); assert.deepEqual(leaves(), [], 'the number that a page wrote');
  write(f, '12.'); document.activeElement = f; assert.deepEqual(leaves(false), [], 'another tab in the middle of a number is no leaving'); document.activeElement = null; write(f, '12.50'); assert.deepEqual(leaves(false), ['12.50']);
});
test('two lines or two cells that are pasted are not one number', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); const f = decimal(), paste = (s, stands) => { f.fire('paste', { clipboardData: { getData: () => s } }); return write(f, stands); };
  assert.equal(paste('120\n350', '120 350').unread, '120 350'); assert.equal(paste('192.53\r\n', '192.53').value, '192.53', 'one cell of a sheet ends with a line'); assert.equal(paste('USD\t1 250', 'USD 1 250').value, '1250'); f.fire('paste', { clipboardData: { getData: () => '1\n234' } }); t.mock.timers.tick(1); assert.equal(write(f, '1 234').value, '1234', 'a paste that came to nothing');
});
test('the arrow keys go one up and one down, not below zero where nothing is', () => {
  const f = decimal(); for (const [key, is] of [['ArrowUp', '1'], ['ArrowUp', '2'], ['ArrowDown', '1'], ['ArrowDown', '0'], ['ArrowDown', '0']]) { assert.ok(press(f, key).stopped); assert.equal(f.value, is); }
  write(f, '0,1'); for (let i = 0; i < 3; i++) press(f, 'ArrowUp'); assert.equal(shown(f), '3.1', 'no crumbs behind the last digit'); write(f, 'two'); assert.ok(!press(f, 'ArrowUp').stopped); assert.equal(shown(f), 'two'); write(f, '5'); for (const k of ['shiftKey', 'metaKey']) press(f, 'ArrowUp', { [k]: true }); press(f, 'a'); assert.equal(f.value, '5');
  const below = decimal({ signed: true, value: 0.5 }), most = decimal({ min: 0.05, max: 100, value: 99.5 }); assert.equal(below.at.inputmode, undefined, 'the keys of an iPhone for decimals have no minus'); press(below, 'ArrowDown'); assert.equal(below.value, '-0.5'); press(most, 'ArrowUp'); assert.equal(most.value, '100'); most.value = 1; press(most, 'ArrowDown'); assert.equal(most.value, '0.05');
  const cents = decimal({ money: true, value: 1.125 }); press(cents, 'ArrowUp'); assert.equal(cents.value, '2.125', 'not two thousand'); assert.equal(write(cents, '1.125').value, '1.125', 'undone'); assert.equal(write(cents, '3.125').value, '3125');
  cents.value = 12.3456; assert.deepEqual(['12.345', '12.34', '12.', '1'].map(s => write(cents, s).value), ['12.345', '12.34', '12', '1'], 'digits taken off a number that a page wrote'); cents.value = -5; assert.equal(write(cents, '-').value, ''); cents.lang = 'el'; cents.value = 12.3456; assert.equal(write(cents, '12,345').value, '12.345');
});
test('a field that stands in the HTML is read in the same way', () => {
  const [least, signed, money] = html; assert.deepEqual([least.value, least.said], ['0.5', '']); assert.match(write(least, '0,01').said, /smallest number here is 0\.05/); press(signed, 'ArrowDown'); assert.equal(signed.value, '-1'); press(money, 'ArrowDown'); assert.equal(money.value, '0'); assert.equal(write(money, '100.000').value, '100000');
});
test('what Chrome puts back into a field once the scripts have run counts as typed', () => {
  const [f] = html; write(f, '0.5'); assert.equal(f.said, ''); text.set.call(f, '0.5x'); assert.equal(f.said, '', 'nobody has heard of it yet'); assert.equal(shows.length, 1, 'only the fields that stand in the HTML'); shows[0](); assert.match(f.said, /in place of “0\.5x”/);
});
test('no page has a number field of the browser for a number with a fraction', () => {
  const root = new URL('../', import.meta.url), found = {}, marks = {}; let seen = 0; const walk = dir => { for (const d of fs.readdirSync(new URL(dir, root), { withFileTypes: true })) { const at = dir + d.name; if (d.isDirectory()) { if (!/^(\.|node_modules$|vendor$|tests$|data$|scripts$)/.test(d.name)) walk(at + '/'); continue; } if (!/\.(html|m?js)$/.test(at)) continue;
    const s = fs.readFileSync(new URL(at, root), 'utf8'), n = [...s.matchAll(/type(?:=["']?|: ?['"])number|step(?:=["']?|: ?['"])any/g)].length; seen++; if (n) found[at] = n; for (const [tag, id] of s.matchAll(/<input id="(\w+)"[^>]*(?:inputmode="decimal"|data-signed)[^>]*>/g)) marks[id] = [...tag.matchAll(/data-(\w+)(?:="([^"]*)")?/g)].map(([, k, v]) => (v ? `${k} ${v}` : k)).join(', '); } }; walk(''); assert.ok(seen > 200);
  // Each of these is a whole number: hangers, tickets, coins, shelves, guests, contracts, hertz, teams and the seed of the simulation.
  assert.deepEqual(found, { '0dte/index.html': 1, 'getmycoat/app.js': 1, 'getmycoat/front.js': 1, 'getmycoat/plan-page.js': 1, 'getmycoat/prints.js': 1, 'getmycoat/till-page.js': 2, 'stock-trends/app.js': 1, 'tsearch/bench-card.js': 1, 'tsearch/pick-card.js': 1 }, 'A number that may have a fraction gets decimal() of assets/lib/dom.js, and in HTML <input inputmode="decimal">. For whole numbers add the field here.');
  // What the fields in the HTML say about themselves: money has no third decimal, and the keys of an iPhone for decimals have no minus.
  assert.deepEqual(marks, { stop: 'min 0.05', target: 'min 0.05', mult: 'money, min 0.01', cost: 'money, min 0', maxOrb: 'min 0', chop: 'signed', bsum: 'money, min 1', oS: '', oT: '', oV: '', oR: 'signed', oM: '' });
});
