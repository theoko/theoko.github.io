// The page of GetMyCoat itself, on a stand-in for the browser that has only what the desk uses. The other tests cover its rules, and none of them would notice a coat that is saved but whose ticket does not open.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as C from '../getmycoat/store.js';

class El {
  constructor(tag, data) { Object.assign(this, { tag, data, nodeType: 1, kids: [], at: {}, on: {}, up: null, value: '', style: {}, dataset: {} }); const has = () => this.className.split(' ').filter(Boolean), put = l => { this.className = l.join(' '); }; this.classList = { add: x => put([...new Set([...has(), x])]), remove: x => put(has().filter(n => n !== x)), toggle: (x, on = !has().includes(x)) => { this.classList[on ? 'add' : 'remove'](x); return on; } }; }
  get children() { return this.kids.filter(x => x.tag !== '#text'); } get className() { return this.at.class || ''; } set className(v) { this.at.class = v; } get textContent() { return this.data ?? this.kids.map(x => x.textContent).join(''); } set textContent(v) { this.replaceChildren(); this.append(v); }
  setAttribute(k, v) { this.at[k] = String(v); } removeAttribute(k) { delete this.at[k]; } toggleAttribute(k, on) { if (on) this.at[k] = ''; else delete this.at[k]; } addEventListener(k, f) { (this.on[k] ||= []).push(f); }
  append(...l) { for (const x of l) { const e = x.nodeType ? x : new El('#text', String(x)); e.remove(); e.up = this; this.kids.push(e); } } replaceChildren() { for (const x of [...this.kids]) x.remove(); } remove() { if (this.up) this.up.kids.splice(this.up.kids.indexOf(this), 1); this.up = null; }
  is(s) { return [...s.matchAll(/([.#]?)([\w-]+)/g)].every(([, k, n]) => (k === '.' ? this.className.split(' ').includes(n) : k === '#' ? this.at.id === n : this.tag === n)); }
  querySelectorAll(s) { const l = s.split(',').map(x => x.trim()); return this.kids.flatMap(x => [...(l.some(y => x.is(y)) ? [x] : []), ...x.querySelectorAll(s)]); } querySelector(s) { return this.querySelectorAll(s)[0] || null; }
  showModal() {} close() { for (const f of this.on.close || []) f({}); } focus() {} scrollIntoView() {} getBoundingClientRect() { return { top: 0 }; } contains() { return false; } getContext() { return { drawImage() {} }; } toBlob(f) { f(new Blob(['x'])); }
}
const rest = async () => { for (let i = 0; i < 12; i++) await new Promise(r => setImmediate(r)); };
const press = async (el, k = 'click', e = {}) => { const l = [...(el.on[k] || []), el['on' + k]].filter(Boolean); assert.ok(l.length, `nothing listens to ${k}`); for (const f of l) f({ preventDefault() {}, target: el, currentTarget: el, ...e }); await rest(); };

let visits = 0;
/** Opens the page as a browser does, with what this device has kept. */
async function open(kept, hash) {
  const html = new El('html'), body = new El('body'), on = {}, box = { ...kept }, printed = []; html.append(body); let at = hash; for (const [, tag, bar, id] of fs.readFileSync(new URL('../getmycoat/index.html', import.meta.url), 'utf8').matchAll(/<(\w+)(?: class="(site-bar)"|[^>]*\bid="(\w+)")/g)) { const e = new El(tag); if (bar) e.className = bar; else e.at.id = id; body.append(e); }
  const store = () => ({ getItem: k => box[k] ?? null, setItem: (k, v) => { box[k] = String(v); }, removeItem: k => { delete box[k]; } }), go = to => { if (to === at) return; at = to; setImmediate(() => { for (const f of on.hashchange) f({}); }); };
  const world = { document: { documentElement: html, body, activeElement: null, hidden: false, addEventListener() {}, createElement: x => new El(x), createElementNS: (_, x) => new El(x), createTextNode: s => new El('#text', s), querySelector: s => html.querySelector(s), querySelectorAll: s => html.querySelectorAll(s) }, location: { origin: 'https://site.test', pathname: '/getmycoat/', protocol: 'https:', get hash() { return at; }, set hash(v) { go(v); }, replace: go }, history: { replaceState: (a, b, u) => { at = u; } }, localStorage: store(), sessionStorage: store(), navigator: { language: 'en' }, matchMedia: () => ({ matches: false, addEventListener() {} }), CSS: { escape: s => s }, scrollTo() {}, scrollY: 0, setInterval: () => 0, setTimeout: () => 0, clearTimeout() {}, addEventListener: (k, f) => { (on[k] ||= []).push(f); }, createImageBitmap: async () => ({ width: 4, height: 3, close() {} }), print: () => printed.push(body.querySelector('.slip').querySelectorAll('b').map(x => x.textContent)) };
  for (const [k, value] of Object.entries(world)) Object.defineProperty(globalThis, k, { value, configurable: true, writable: true });
  await import(`../getmycoat/app.js?visit=${visits += 1}`); await rest(); return { $: s => html.querySelector(s), printed, box, go: async h => { go(h); await rest(); }, at: () => at, event: async (k, e) => { for (const f of on[k]) f(e); await rest(); } };
}
const venue = more => ({ 'getmycoat:v1': JSON.stringify({ ...C.fresh(), settings: { ...C.fresh().settings, venue: 'Club', hangers: 9, ...more } }) }), button = (p, words) => p.$('main').querySelectorAll('button').find(b => b.textContent === words);

test('the page: a coat is saved and its ticket opens, with a photo too', async () => {
  const p = await open(venue(), '#desk'); await press(p.$('.take'), 'submit'); assert.match(p.at(), /^#coat=/); assert.equal(p.$('.big').textContent, 'Hanger 1'); await press(button(p, 'Next guest')); assert.equal(p.at(), '#desk');
  await press(p.$('.shotform').querySelector('input'), 'change', { target: { files: [new Blob(['x'])], value: '' } }); assert.ok(p.$('.shotform').querySelector('img')); await press(p.$('.take'), 'submit'); assert.match(p.at(), /^#coat=/); assert.ok(p.$('.made')); assert.deepEqual(p.printed, [], 'nobody asked for paper');
});
test('the page: a note takes one press for each word, and a guest without a ticket finds the coat by it', async () => {
  const p = await open(venue(), '#desk'); await press(button(p, 'black')); await press(button(p, 'long')); assert.equal(button(p, 'long').at['aria-pressed'], 'true'); await press(p.$('.take'), 'submit'); await press(button(p, 'Next guest')); assert.equal(JSON.parse(p.box['getmycoat:v1']).items[0].note, 'Black, long');
  const q = p.$('#find'), look = async x => { q.value = x; await press(q, 'input'); return p.$('.hits'); }; assert.match((await look('μαύρο, just now')).textContent, /^Black, came after \d\d:\d\d.*Black, long/); const near = await look('black hat'); assert.match(near.textContent, /No coat has all of it/); assert.ok(near.querySelector('.coat')); assert.match((await look('yellow')).textContent, /Try what the guest remembers/); assert.equal((await look('')).textContent, '');
});
test('the page: "Erase everything" leaves nothing of a guest who was typed and not saved', async () => {
  const p = await open({ ...venue(), 'getmycoat:draft': JSON.stringify({ phone: '6900000001', name: 'Test Guest' }) }, '#desk'), tel = () => p.$('.take').querySelectorAll('input').find(x => x.at.type === 'tel'); assert.equal(tel().value, '6900000001', 'typed before, and kept while the page was away');
  await p.go('#settings'); await press(button(p, 'Erase everything')); await press(document.body.querySelector('dialog').querySelectorAll('button').find(b => b.textContent === 'Erase everything')); assert.doesNotMatch(JSON.stringify(p.box), /6900000001|Test Guest/); await p.go('#desk'); assert.ok(!tel()?.value, 'the desk is empty');
});
test('the page: a guest who was only typed goes when another tab erases everything, and stays when that tab takes a coat', async () => {
  const p = await open({ ...venue(), 'getmycoat:draft': JSON.stringify({ phone: '6900000001', name: 'Test Guest' }) }, '#desk'), tel = () => p.$('.take').querySelectorAll('input').find(x => x.at.type === 'tel').value, other = async s => { p.box['getmycoat:v1'] = JSON.stringify(s); await p.event('storage', { key: 'getmycoat:v1' }); }, st = JSON.parse(p.box['getmycoat:v1']);
  await other(C.checkIn(st, { hanger: 4 }).state); assert.equal(tel(), '6900000001'); await other(C.fresh()); assert.equal(tel(), ''); assert.doesNotMatch(JSON.stringify(p.box), /6900000001|Test Guest/);
});
test('the page: with the setting on, the ticket of a new coat is printed once and never again', async () => {
  const p = await open(venue({ slip: true }), '#desk'); await press(p.$('.take'), 'submit'); assert.deepEqual(p.printed, [['1', '1']]); const its = p.at();
  await press(p.$('#lang')); await press(p.$('#lang')); await p.go('#items'); await p.go(its); assert.ok(p.$('.made')); assert.equal(p.printed.length, 1, 'the other language and back, another page and back'); const again = await open(p.box, its); assert.ok(again.$('.made')); assert.deepEqual(again.printed, [], 'loaded again');
  await press(button(again, 'One more coat on this ticket')); await press(again.$('.take'), 'submit'); assert.deepEqual(again.printed, [['1, 2', '1', '2']], 'the whole ticket, with a part for each coat'); await press(button(again, 'Print on paper')); assert.equal(again.printed.length, 2);
});
test('the page: the last call writes to everybody whose coat is still here, and remembers to whom', async () => {
  const began = Date.now() - 36e5, one = C.checkIn({ ...JSON.parse(venue({ until: '05:00' })['getmycoat:v1']), night: { started: began } }, { hanger: 3, phone: '6900000001', name: 'Test Guest', lang: 'de' }, began + 1000).state, two = C.checkIn(one, { hanger: 5 }, began + 2000).state, p = await open({ 'getmycoat:v1': JSON.stringify(two) }, '#last');
  const row = () => p.$('.call'), sms = row().querySelector('a'); assert.match(decodeURIComponent(sms.at.href), /^sms:\+306900000001\?&body=Club: Die Garderobe schließt bald[^]*05:00 Uhr\nGarderobennummer: 3$/); assert.match(p.$('main').textContent, /Messages opened: 0 of 1/); assert.match(p.$('main').textContent, /Without a phone number \(1\).*Numbers: 5/);
  globalThis.setTimeout = f => setImmediate(f); await press(sms); assert.match(p.$('main').textContent, /Messages opened: 1 of 1/); assert.match(row().className, /done/); const kept = JSON.parse(p.box['getmycoat:v1']).items; assert.ok(kept[0].told > began); assert.equal(kept[1].told, undefined);
  await press(button(p, 'Forgotten coat')); assert.match(decodeURIComponent(row().querySelector('a').at.href), /vergessen haben/); await p.go('#items'); assert.match(p.$('main').textContent, /message opened \d\d:\d\d/);
});
test('the page: a coat that is not on its hanger is marked, stands on the desk and the last call until it is found, and questions count the coats', async () => {
  const began = Date.now() - 36e5; let st = { ...JSON.parse(venue({ until: '' })['getmycoat:v1']), night: { started: began } }; for (const [hanger, note, paid] of [[3, 'Black, long', true], [4, 'Black, wool', false], [5, 'Red scarf', true]]) st = C.checkIn(st, { hanger, note, paid, phone: '690000000' + hanger }, began + hanger * 1000).state; const id = st.items[1].id;
  const p = await open({ 'getmycoat:v1': JSON.stringify(st) }, `#lost=${id}`), main = () => p.$('main').textContent, kept = () => JSON.parse(p.box['getmycoat:v1']).items[1]; assert.match(main(), /Coat 4 is not on its hanger.*Look here first.*Black, long/); await press(button(p, 'We cannot find it')); assert.ok(kept().lost > began);
  await p.go('#desk'); assert.match(main(), /Coat 4 has not been found since \d\d:\d\d/); await p.go('#last'); assert.match(main(), /Coat 4 has not been found/); assert.equal(p.$('main').querySelectorAll('.call').length, 2, 'nobody asks its guest to come');
  await p.go('#desk'); const q = p.$('#find'), ask = async x => { q.value = x; await press(q, 'input'); return p.$('.hits'); }; assert.equal((await ask('how many are still here')).textContent, '3 coats are here now.'); assert.match((await ask('how many black coats')).textContent, /^2 found: black\. 2 still here\..*Black, wool/); assert.match((await ask('how many have not paid')).textContent, /^1 coat is not paid.*Black, wool/); assert.doesNotMatch(p.$('.hits').textContent, /Red scarf/);
  await p.go(`#lost=${id}`); await press(button(p, 'We found it')); assert.equal(kept().lost, undefined); await p.go('#desk'); assert.doesNotMatch(main(), /has not been found/);
});
