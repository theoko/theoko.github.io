// Searches for a website: whose it is, and which searches only look like one. The card and the button that lead there.
import test from 'node:test'; import assert from 'node:assert/strict';
import { door, calls, plainly } from '../tsearch/website.js'; import { sited, websiteCard } from '../tsearch/website-card.js';

test('whose website is wanted, and whether to sign in there', () => {
  for (const [q, name] of [['nike website', 'nike'], ['Nike’s official website', 'nike'], ['official website of the National Bank of Greece', 'national bank of greece'], ['what is the website of tesla', 'tesla'], ['the new york times website', 'the new york times'], ['ikea official site', 'ikea'], ['nike official', 'nike'], ['site της Εθνικής Τράπεζας', 'εθνικησ τραπεζασ'], ['ποιο είναι το επίσημο site της Aegean', 'aegean'], ['ιστοσελίδα ΕΡΤ', 'ερτ'], ['ΕΡΤ ιστοσελίδα', 'ερτ'], ['σελίδα στο ίντερνετ του δήμου Αθηναίων', 'δημου αθηναιων']]) assert.deepEqual(door(q), { name, enter: false }, q);
  for (const [q, name] of [['facebook login', 'facebook'], ['login facebook', 'facebook'], ['login page amazon', 'amazon'], ['sign in to gmail', 'gmail'], ['gmail account login', 'gmail'], ['eurobank sign-in', 'eurobank'], ['deezer sign up', 'deezer'], ['eurobank e-banking', 'eurobank'], ['alpha bank web banking login', 'alpha bank'], ['σύνδεση e-banking πειραιώς', 'πειραιωσ'], ['είσοδος στο facebook', 'facebook'], ['cosmote σύνδεση', 'cosmote']]) assert.deepEqual(door(q), { name, enter: true }, q);
});
test('what only has such a word in it is no search for a website', () => {
  for (const q of ['how to build a website', 'best dating websites', 'website builder', 'my website', 'website', 'login', 'site', 'free website hosting', 'what is a website', 'sites in greece', 'landing page', 'is nike website down', 'sites like netflix', 'sign in with apple', 'official language of india', 'url encoder', 'nike', 'σύνδεση Αριστοτέλη με Πλάτωνα', 'σύνδεση υπολογιστή με τηλεόραση', 'πώς φτιάχνω ιστοσελίδα', 'φτιάχνω site', 'εγγραφή', 'είσοδος', 'x'.repeat(90) + ' website']) assert.equal(door(q), null, q);
});
test('what a website is called', () => {
  for (const [site, name, yes] of [['https://www.nbg.gr', 'NBG', true], ['https://www.aegeanair.com', 'aegean air', true], ['https://en.uoa.gr', 'uoa', true], ['https://www.nbg.gr', 'gr', false], ['https://www.nbg.gr', 'www', false], ['https://www.my-bank.gr/en/', 'my bank', true], ['https://www.my-bank.gr/start', 'my bank', false], ['https://www.apple.com/iphone/', 'apple', false], ['https://oldnavy.gap.com', 'gap', false], ['https://outlook.live.com', 'outlook', true], ['', 'nbg', false], [undefined, 'nbg', false], ['https://www.nbg.gr', '', false]]) assert.equal(calls(site, name), yes, `${site} ${name}`);
  assert.deepEqual(['https://www.nbg.gr', 'http://uoa.gr/', 'https://www.nba.com/lakers'].map(plainly), ['nbg.gr', 'uoa.gr', 'nba.com/lakers']);
});

class El { constructor(tag = '#text', text = '') { Object.assign(this, { tag, text, nodeType: 1, kids: [], at: {}, className: '' }); } setAttribute(k, v) { this.at[k] = String(v); if (k === 'class') this.className = String(v); } append(...l) { this.kids.push(...l.map(x => (x instanceof El ? x : new El('#text', String(x))))); } prepend(...l) { this.kids.unshift(...l); } addEventListener() {}
  get all() { return [this, ...this.kids.flatMap(k => k.all)]; } get textContent() { return this.text + this.kids.map(k => k.textContent).join(''); } querySelector(s) { return this.all.find(x => x !== this && x.className.split(' ').includes(s.slice(1))) || null; } }
const page = t => { const had = globalThis.document; t.after(() => { globalThis.document = had; }); globalThis.document = { createElement: tag => new El(tag), createElementNS: (_, tag) => new El(tag), createTextNode: s => new El('#text', s), baseURI: 'https://example.org/' }; }, links = el => el.all.filter(x => x.tag === 'a').map(x => x.at.href), D = { t: 'Zibble (company)', e: 'Ζιμπλ', site: 'https://www.zibble.com' };
test('the card says whose website it is, where the address is from, and that nobody here has opened it', t => {
  page(t); const el = websiteCard(D, { enter: true }); assert.deepEqual(links(el), ['https://www.zibble.com', 'https://www.wikidata.org/']); assert.match(el.textContent, /Official website.*Zibble.*zibble\.com.*You sign in on the website itself\..*Wikidata.*has not opened/); assert.ok(!el.textContent.includes('(company)'));
  assert.match(websiteCard(D, { enter: false }, true).textContent, /Επίσημος ιστότοπος.*Ζιμπλ.*zibble\.com.*Wikidata/); assert.ok(!websiteCard(D).textContent.includes('sign in'));
  assert.ok(!links(websiteCard({ ...D, site: 'javascript:alert(1)' })).some(a => a?.startsWith('javascript')), 'only addresses of the web become links');
});
test('the panel about a page gets the button once, and none when there is no website', t => {
  page(t); const make = () => { const box = new El('aside'), acts = new El('div'), note = new El('div'); acts.setAttribute('class', 'acts'); note.setAttribute('class', 'ov-note'); box.append(acts, note); return box; }, box = make();
  sited(box, D); sited(box, D); assert.deepEqual(links(box), ['https://www.zibble.com']); assert.equal(box.textContent.split('from Wikidata').length, 2); assert.deepEqual(links(sited(make(), { t: 'River', site: '' })), []); assert.equal(sited(null, D), null);
});
