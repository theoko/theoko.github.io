import test from 'node:test'; import assert from 'node:assert/strict';

/** The sound of a browser that waits for a press: what was planned in it, and what was heard. Its clock stands still while it is not open, so a tone that was planned in the meantime is heard later. */
class Sound {
  static all = []; static pressed = false; state = 'suspended'; destination = {}; tones = []; waits = [];
  constructor() { Sound.all.push(this); if (Sound.pressed) this.state = 'running'; }
  get currentTime() { return 0; } resume() { return new Promise(ok => { this.waits.push(ok); if (Sound.pressed) this.open(); }); } open() { this.state = 'running'; for (const ok of this.waits.splice(0)) ok(); } suspend() { this.state = 'suspended'; return Promise.resolve(); }
  createGain() { const p = { setValueAtTime() {}, exponentialRampToValueAtTime() {} }; return { gain: p, connect: x => x }; } createOscillator() { return { frequency: {}, connect: x => x, start: t => this.tones.push(t), stop() {} }; }
}
/** A page anew, with a press on it or without one. */
const page = async (t, name, pressed) => { t.mock.timers.enable({ apis: ['setTimeout'] }); globalThis.AudioContext = Sound; Sound.all = []; Sound.pressed = pressed; return import('../tsearch/chime.js?' + name); };
const soon = async () => { for (let i = 0; i < 9; i++) await null; }, press = () => { Sound.pressed = true; };

test('a timer that somebody started rings with three tones, and the sound is closed after them', async t => {
  const { ready, ring, mute } = await page(t, 'one', true), clock = {}; ready(clock); assert.equal(mute(), false); ring(clock); await soon(); const [s] = Sound.all; assert.equal(Sound.all.length, 1); assert.deepEqual(s.tones, [0, 0.45, 0.9]);
  t.mock.timers.tick(2400); assert.equal(s.state, 'running'); t.mock.timers.tick(200); assert.equal(s.state, 'suspended');
  const again = {}; ready(again); await soon(); assert.equal(s.state, 'running'); ring(again); await soon(); assert.equal(s.tones.length, 6, 'the second round rings too');
});
test('a timer from a link ends without a sound, and nothing of it rings when the next one starts', async t => {
  const { ready, ring, mute, quiet } = await page(t, 'link', false), first = {}, next = {}; ready(first); assert.equal(mute(), true); ring(first); await soon(); t.mock.timers.tick(1000); await soon(); const [s] = Sound.all; assert.equal(s.tones.length, 0, 'none that waits');
  press(); quiet(first); ready(next); await soon(); assert.equal(s.state, 'running'); assert.equal(s.tones.length, 0); ring(next); await soon(); assert.equal(s.tones.length, 3);
});
test('“Once more” in the moment in which the page still waits for its sound starts in silence', async t => {
  const { ready, ring, quiet } = await page(t, 'at-once', false), first = {}, next = {}; ready(first); ring(first); await soon(); t.mock.timers.tick(500); press(); quiet(first); ready(next); await soon(); const [s] = Sound.all; assert.equal(s.state, 'running'); t.mock.timers.tick(5000); await soon(); assert.equal(s.tones.length, 0); assert.equal(s.state, 'running', 'the new clock needs it');
});
test('a clock that was stopped closes the sound, unless another one runs', async t => {
  const { ready, quiet } = await page(t, 'stop', true), a = {}, b = {}; ready(a); ready(b); const [s] = Sound.all; quiet(a); t.mock.timers.tick(9000); assert.equal(s.state, 'running'); quiet(b); quiet(b); t.mock.timers.tick(2000); assert.equal(s.state, 'running'); t.mock.timers.tick(600); assert.equal(s.state, 'suspended');
  quiet({}); quiet(); ready(a); await soon(); t.mock.timers.tick(9000); assert.equal(s.state, 'running');
});
test('a browser without sound', async t => { const { ready, ring, mute, quiet } = await page(t, 'none', true); globalThis.AudioContext = class { constructor() { throw new Error('no sound here'); } }; const c = {}; ready(c); assert.equal(mute(), false, 'nothing to press for'); await ring(c); quiet(c); t.mock.timers.tick(9000); });
