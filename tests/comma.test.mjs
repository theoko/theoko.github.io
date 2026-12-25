// The comma in a field for numbers, on a stand-in for Chrome: in English it throws the comma away, in Greek and German it keeps it and takes no point beside it.
import test from 'node:test'; import assert from 'node:assert/strict';

const on = {}, fire = (type, e) => { for (const f of on[type] || []) f(e); }, rest = () => new Promise(r => setTimeout(r, 2)); let whole = false;
class Field {
  constructor(more) { Object.assign(this, { type: 'number', step: 'any', text: '', validity: { badInput: false }, keeps: false, told: [] }, more); }
  get value() { return this.text.replace(',', '.').replace(/\.$/, ''); } set value(v) { this.text = v; } focus() { document.activeElement = this; } select() { whole = true; }
  /** What the browser does with new text: letters go, and so does the sign that does not divide numbers in its language. */
  put(s) { const sign = this.keeps ? ',' : '.', had = whole ? '' : this.text, now = [...s].filter(c => /\d/.test(c) || (c === sign && !had.includes(sign))).join(''); whole = false; if (!now) return; this.text = had + now; fire('input', { target: this, data: s }); this.told.push(this.value); }
}
globalThis.document = { activeElement: null, addEventListener: (k, f) => { (on[k] ||= []).push(f); }, execCommand: (_, __, s) => { document.activeElement.put(s); return true; } }; await import('../assets/lib/dom.js');
const type = async (s, more) => { const f = new Field(more); f.focus(); for (const c of s) { fire('beforeinput', { target: f, data: c }); f.put(c); await rest(); } return f; }, paste = async (s, more) => { const f = new Field(more); f.focus(); fire('beforeinput', { target: f, data: s }); f.put(s); await rest(); return f; };

test('one or two digits behind a comma are decimals, three are thousands', async () => {
  for (const [said, is] of [['2,50', '2.50'], ['3,5', '3.5'], ['0,125', '0.125'], ['50,000', '50000'], ['1,250,000', '1250000'], ['20,000', '20000'], ['2.50', '2.50'], ['12.000', '12.000'], ['1200', '1200']]) assert.equal((await type(said)).value, is, said);
  assert.equal((await type('50,000')).told.at(-1), '50000', 'who listens to the field hears the whole sum'); for (const [said, is] of [['2,50', '2.50'], ['1,200', '1200'], ['€ 2,50', '2.50'], ['1,200.50', '1200.50']]) assert.equal((await paste(said)).value, is, said);
});
test('a browser that reads the comma itself, a field for whole numbers and a field for words are left alone', async () => {
  for (const [said, is] of [['2,50', '2.50'], ['1,200', '1.200'], ['0,5', '0.5']]) assert.equal((await type(said, { keeps: true })).value, is, said); assert.equal((await type('2,50', { step: '' })).value, '250'); assert.equal((await type('2,50', { type: 'text' })).value, '250');
});
test('the point goes only while the same number is being typed', async () => {
  const f = await type('2,50'); fire('focusout', { target: f }); fire('beforeinput', { target: f, data: '0' }); f.put('0'); assert.equal(f.value, '2.500'); const g = await type('2,5'); whole = true; for (const c of '7.125') { fire('beforeinput', { target: g, data: c }); g.put(c); await rest(); } assert.equal(g.value, '7.125');
});
