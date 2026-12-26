// Three short tones at the end of a timer, where the browser lets a page make a sound. No DOM here, so tests can import it.
// A browser lets a page sound only after a press, and Safari only when the sound began at the press itself. So the sound is opened when a clock starts, and closed again when none runs any more.
let sound, still; const clocks = new Set();
/** Opens the sound for a clock. The answer comes once it is open. Without a press on the page that can be never. */
export const ready = clock => { clocks.add(clock); clearTimeout(still); try { sound ||= new AudioContext(); return sound.state === 'running' ? null : sound.resume().catch(() => {}); } catch { return null; /* no sound here */ } };
/** This clock needs the sound no more. After the last one it is closed, once its tones are over. */
export const quiet = clock => { if (!clocks.delete(clock) || clocks.size) return; clearTimeout(still); still = setTimeout(() => sound?.suspend().catch(() => {}), 2500); };
/** Whether the browser waits for a press before it lets the page sound. */
export const mute = () => !!sound && sound.state !== 'running';
/** The three tones. In a sound that is not open they would wait and ring at the next press, when another clock has just begun. So then there are none. */
export async function ring(clock) {
  await Promise.race([ready(clock), new Promise(ok => setTimeout(ok, 900))]);
  if (clocks.has(clock) && sound?.state === 'running') for (let i = 0; i < 3; i++) { const o = sound.createOscillator(), g = sound.createGain(), t = sound.currentTime + i * 0.45; o.frequency.value = 880; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.connect(g).connect(sound.destination); o.start(t); o.stop(t + 0.4); }
  quiet(clock);
}
