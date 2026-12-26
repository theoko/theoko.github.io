// On an iPhone, Safari enlarges the page when somebody presses a field or a list with letters under 16 px, and the page stays that large. So a smaller one asks for max(its size, --typed), and app.css sets --typed to 16 px there.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = new URL('..', import.meta.url).pathname, OLD = ['claude.css', 'rankings.css', 'selftest.css'], text = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sheets = (dir = '') => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap(e => (/^\.|^node_modules$|^vendor$|^data$/.test(e.name) ? [] : e.isDirectory() ? sheets(path.join(dir, e.name)) : e.name.endsWith('.css') && !OLD.includes(e.name) ? [path.join(dir, e.name)] : []));
/** The size of the letters that a rule sets, in px, or null. `max(14px,var(--typed,0px))` counts as 16. */
const size = body => { const v = /(?:^|;)\s*font-size:\s*([^;]+)/.exec(body)?.[1] ?? /(?:^|;)\s*font:\s*([^;]+)/.exec(body)?.[1]; if (!v) return null; if (v.includes('--typed')) return 16; const m = /(\d*\.?\d+)(px|r?em)/.exec(v); return m ? m[1] * (m[2] === 'px' ? 1 : 16) : null; };
/** The rules of a stylesheet that make a field smaller than 16 px, without those that a finger never meets. */
function small(css) {
  const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(m => m[1].split(/,(?![^(]*\))/).map(s => [s.trim(), size(m[2])])).filter(([s, n]) => n > 0 && /(?:^|[\s>+~(])(?:input|select|textarea)(?![\w-])[^\s>+~]*$/.test(s) && !/::|type=(?:checkbox|radio|file|range|color)/.test(s));
  return rules.filter(([s, n]) => n < 16 && !rules.some(([other, large]) => other === s && large >= 16)).map(([s, n]) => `${s} (${n} px)`);
}
test('no field is so small that an iPhone enlarges the page for it', () => {
  assert.match(text('assets/app.css'), /@supports \(-webkit-touch-callout:none\)\{:root\{--typed:16px\}/); const files = sheets(); assert.ok(files.length > 10, `${files.length} stylesheets`);
  for (const f of files) assert.deepEqual(small(text(f)), [], `${f}: write max(its size, var(--typed, 0px))`);
  assert.match(text('tsearch/bench-card.js'), /const FIELD = [^\n]*AREA = `[^`]*font:400 max\(13\.5px,var\(--typed,0px\)\)/, 'the JSON field has its style in the script');
});
test('that check sees a small field', () => {
  assert.deepEqual(small('.a select{font:500 14px/1.4 x}'), ['.a select (14 px)']); assert.deepEqual(small('@media (max-width:9px){.b,.c input[type=text]{color:red;font-size:.9rem}}'), ['.c input[type=text] (14.4 px)']);
  assert.deepEqual(small('.a select{font:500 max(14px,var(--typed,0px))/1.4 x}input[type=file]{font-size:9px}input::placeholder{font-size:9px}.inputs{font-size:9px}.d input{font-size:0}.e input{font-size:14px}@media (pointer:coarse){.e input{font-size:16px}}'), []);
});
