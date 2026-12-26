// Enter in a field with a list of suggestions, on stand-ins for the browsers. Safari closes the list with it and sends nothing, so the page sends the form. The others send it themselves, and it may not go twice.
import test from 'node:test'; import assert from 'node:assert/strict'; import { sends } from '../assets/lib/dom.js';

function field(value, browser = () => {}) {
  const form = Object.assign(new EventTarget(), { requestSubmit() { form.dispatchEvent(new Event('submit')); } }), i = Object.assign(new EventTarget(), { form, value }); let sent = 0; form.addEventListener('submit', () => { sent++; }); assert.equal(sends(i), i);
  return async (more = {}) => { i.dispatchEvent(Object.assign(new Event('keydown'), { key: 'Enter', ...more })); browser(i, form); await new Promise(r => setTimeout(r, 120)); return sent; };
}

test('where the browser only closes the list the form is sent once, and again at the next press', async () => { const press = field('AMD'); assert.equal(await press(), 1); assert.equal(await press(), 2); });
test('where the browser sends the form itself nothing is added', async () => { const press = field('AMD', (i, form) => form.requestSubmit()); assert.equal(await press(), 1); assert.equal(await press(), 2); });
test('a word that was only taken from the list is not sent', async () => { assert.equal(await field('AM', i => { i.value = 'AMD'; })(), 0); });
test('another key, an empty field and a letter that is still being put together send nothing', async () => { assert.equal(await field('AMD')({ key: 'a' }), 0); assert.equal(await field('')(), 0); assert.equal(await field('AMD')({ isComposing: true }), 0); const i = Object.assign(new EventTarget(), { form: null, value: 'AMD' }); sends(i).dispatchEvent(Object.assign(new Event('keydown'), { key: 'Enter' })); });
