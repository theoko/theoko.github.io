import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Small text must stand out from the page it is on by at least 4.5 to 1 (WCAG AA), in the light and in the dark look.
const css = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/@media[^{]*\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g, '');
/** The colours that the given selectors set. A later selector is the more specific one and wins, wherever it stands in the file. */
const colours = (text, selectors) => { const out = {}, rules = [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)]; for (const one of selectors) for (const [, s, body] of rules) if (s.trim() === one) for (const [, k, v] of body.matchAll(/--([\w-]+)\s*:\s*(#[0-9a-f]{3,6})\b/gi)) out[k] = v; return out; };
const light = hex => { const h = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, '$&$&') : hex, [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test('the ratio is the one of the standard', () => { assert.equal(ratio('#000', '#ffffff'), 21); assert.ok(Math.abs(ratio('#777777', '#fff') - 4.48) < 0.01); });

for (const [name, file, dark, texts, grounds] of [
  ['tSearch', 'tsearch/teddy.css', ':root[data-theme="dark"]', ['fg', 'muted', 'soft', 'accent', 'good', 'bad', 'warn'], ['bg', 'sheet', 'raise']],
  ['Argus', 'argus/argus.css', null, ['fg', 'muted', 'soft', 'faint', 'accent'], ['bg', 'sheet']],
  ['Greek Events', 'greek-events/events.css', null, ['fg', 'muted', 'soft', 'accent', 'good', 'bad', 'warn'], ['bg', 'sheet', 'raise']],
  ['0DTE', '0dte/lab.css', null, ['fg', 'muted', 'soft', 'accent', 'ref', 'good', 'bad'], ['bg', 'sheet', 'raise']],
  ['supportbot', 'supportbot/support.css', ':root[data-theme="dark"]', ['fg', 'muted', 'soft', 'accent', 'good', 'bad', 'warn'], ['bg', 'sheet', 'raise']],
  ['teddyOS, the ground', 'teddyos/os.css', ':root[data-theme="dark"]', ['fg', 'muted', 'soft'], ['bg', 'raise']],
  ['teddyOS, the window', 'teddyos/os.css', ':root[data-theme="dark"]', ['ink', 'ink2', 'ink3', 'accent', 'bad'], ['sheet', 'tint']],
  ['GetMyCoat', 'getmycoat/coat.css', 'html[data-theme=dark]', ['fg', 'muted', 'soft', 'link'], ['bg', 'sheet']],
  ['Filing search', 'filing-search/filing.css', ':root[data-theme="dark"]', ['fg', 'muted', 'soft', 'accent', 'bad'], ['bg', 'sheet', 'raise']],
  ['Filing search, a lifted sentence', 'filing-search/filing.css', ':root[data-theme="dark"]', ['ink', 'ink2'], ['slip', 'mark']],
  ['Greece news sites', 'greece-news-sites/news.css', ':root[data-theme="dark"]', ['fg', 'muted', 'soft', 'accent', 'bad'], ['bg', 'sheet', 'raise']],
  ['Greece news sites, the red button', 'greece-news-sites/news.css', ':root[data-theme="dark"]', ['accent-ink'], ['accent']],
]) for (const look of dark ? ['light', 'dark'] : ['light']) test(`${name}, ${look}: every text colour can be read`, () => {
  const c = colours(css(file), look === 'dark' ? [':root', dark] : [':root']), weak = [];
  for (const t of texts) for (const g of grounds) { assert.ok(c[t] && c[g], `${t} on ${g} is not set`); const r = ratio(c[t], c[g]); if (r < 4.5) weak.push(`${t} on ${g}: ${r.toFixed(2)}`); }
  assert.deepEqual(weak, []);
});
