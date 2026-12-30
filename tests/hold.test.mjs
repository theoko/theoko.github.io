import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { called } from '../stock-trends/hold.js';
const el = (tagName, { text = '', type, ...attrs } = {}, label) => ({ tagName, type, id: attrs.id || '', name: attrs.name || '', placeholder: attrs.placeholder || '', textContent: text, labels: label ? [{ textContent: label }] : [], getAttribute: k => attrs[k] ?? null });
test('a field is the same one after the page was drawn again, and a bid belongs to one put', () => {
  assert.equal(called(el('INPUT', { type: 'text', id: 'nowPrice', placeholder: '271.10' })), called(el('INPUT', { type: 'text', id: 'nowPrice', placeholder: '274.55' })), 'a price in the empty field changes');
  const bid = k => el('INPUT', { type: 'text', 'aria-label': `Bid at your broker for the $${k} put on ABC` }, 'Bid at your broker'); assert.equal(called(bid(40)), called(bid(40))); assert.notEqual(called(bid(40)), called(bid(45)), 'the price of another put is another price');
  assert.notEqual(called(el('INPUT', { type: 'search' }, 'Company')), called(el('INPUT', { type: 'search' }, 'Ticker')));
});
test('a link is known by where it goes, and a button by its words without the numbers', () => {
  assert.equal(called(el('BUTTON', { type: 'button', text: 'Show more (1,204 left)' })), called(el('BUTTON', { type: 'button', text: 'Show more (988 left)' }))); assert.notEqual(called(el('BUTTON', { text: 'Show more (12 left)' })), called(el('BUTTON', { text: 'Hide the old ones' })));
  assert.notEqual(called(el('A', { text: '10-K', href: 'https://www.sec.gov/a1' })), called(el('A', { text: '10-K', href: 'https://www.sec.gov/a2' }))); assert.equal(called(el('BUTTON', { 'aria-label': 'Follow AAPL', text: '' })), called(el('BUTTON', { 'aria-label': 'Follow AAPL', text: 'x' })));
  const pick = t => el('INPUT', { type: 'checkbox', 'aria-label': `Pick ${t}` }, 'Pick'); assert.notEqual(called(pick('KO')), called(pick('PEP')), 'every company has its own box');
});
test('the boxes and buttons of the companies in a list have names of their own', () => {
  const src = f => readFileSync(new URL(`../stock-trends/${f}`, import.meta.url), 'utf8'); assert.match(src('app.js'), /'aria-label': `Pick \$\{g\.t\}`/); assert.match(src('following-page.js'), /'aria-label': `Only this, \$\{name\(x\)\}`/);
});
test('a page that is drawn again by itself keeps what stands there when something does not load', () => {
  const app = readFileSync(new URL('../stock-trends/app.js', import.meta.url), 'utf8'); for (const f of ['insiders', 'congress', 'lobbying', 'crossed', 'newsPage', 'sentiment', 'build']) { const body = app.slice(app.indexOf(`async function ${f}(`)).split('\n').slice(0, 6).join('\n'); assert.match(body, /catch \{ (if \(still\) iDone = no; )?return fail\(host, '[^']+', still\); \}/, f); }
  assert.match(app, /const keep = \(\) => \{ seenAt = null;/); assert.match(app, /if \(now\.updated < seenAt \|\| !fresh\(/, 'an older copy of the index changes nothing');
});
