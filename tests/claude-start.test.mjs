import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { START } from '../dev-env-ai/start.js'; import { TOOLS } from '../dev-env-ai/registry.js'; import { claudeIn, wish } from '../dev-env-ai/wish.js'; import { goalsIn, inEnglish } from '../dev-env-ai/goals.js'; import { asked } from '../dev-env-ai/catalog.js'; import { understand, without } from '../dev-env-ai/sentence.js';
const PY = START['Claude API with Python'][0], JS = START['Claude API with Node.js'][0], of = t => { const d = wish(inEnglish(t)); return [...d.stacks.map(s => s.name), ...d.others.map(o => o.name)].join(); };

test('claude: a request gets the program in its own language, and the library where there is none here', () => {
  for (const [t, n] of [['claude api', 'Claude API with Python'], ['a chatbot with Claude', 'Claude API with Python'], ['Claude API with Node', 'Claude API with Node.js'], ['an app with claude in typescript', 'Claude API with Node.js'], ['anthropic sdk', 'Claude API with Python'], ['φτιάξε μου ένα μποτ με claude σε javascript', 'Claude API with Node.js'], ['claude api in Java', 'the Claude API'], ['claude api in python and node', 'Claude API with Node.js,Claude API with Python'],
    ['Claude Code', ''], ['claude code and git', ''], ['claude', ''], ['a website about claude monet', ''], ['Claude API with Python', 'Claude API with Python'], ['Claude API with Node.js', 'Claude API with Node.js']]) assert.equal(of(t), n, t);
  assert.ok(wish('claude api in java').tools.includes('java')); assert.ok(!wish('claude api in java').tools.includes('python')); assert.deepEqual(wish('install claude code').tools, ['claudecode']); assert.equal(claudeIn('react and git'), 'react and git');
});
test('claude: Claude Code is a tool with a note about the account that it needs', () => {
  const t = TOOLS.find(x => x.id === 'claudecode'); assert.match(t.note, /paid plan/); assert.match(t.link, /^https:\/\/code\.claude\.com\//); const d = understand('Claude Code'); assert.deepEqual(d.tools, ['claudecode']); assert.ok(asked('Claude Code', d));
});
test('claude: the programs take the key from .env and never have one in the code, and somebody is told what it costs', () => {
  for (const s of [PY, JS]) { assert.ok(s.run.endsWith(' ' + s.file.path)); assert.doesNotMatch(s.file.text, /sk-ant|api_?key/i); assert.match(s.says, /\.env, as one line: ANTHROPIC_API_KEY=.*show it to nobody.*\.gitignore/); assert.match(s.says, /pay by use/); assert.match(s.file.text, /claude-opus-5-6/); assert.match(s.file.text, /refusal/); }
});
/** A stand-in for the library, so that the program itself can run here: it answers in two pieces, declines what has “no” in it and keeps what it was sent. */
const FAKE = `const sent = []; class Anthropic { constructor() { this.beta = { messages: { stream: q => { sent.push(JSON.parse(JSON.stringify(q))); const t = q.messages.at(-1).content, no = t.includes('no'), on = {}; return { on: (e, f) => { on[e] = f; }, finalMessage: async () => { if (t === 'break') throw new Error('Connection error.'); if (!no) { on.text('Hel'); on.text('lo'); } require('node:fs').writeFileSync('sent.json', JSON.stringify(sent)); return { stop_reason: no ? 'refusal' : 'end_turn', content: no ? [] : [{ type: 'text', text: 'Hello' }] }; } }; } } }; } } module.exports = { Anthropic };`;
test('claude: the program for Node.js keeps the conversation, leaves out what was declined, and says an error in one line', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'claude-')), lib = path.join(dir, 'node_modules/@anthropic-ai/sdk'); fs.mkdirSync(lib, { recursive: true }); fs.writeFileSync(path.join(lib, 'index.js'), FAKE); fs.writeFileSync(path.join(dir, JS.file.path), JS.file.text);
  // One line at a time, as a person types: the next one follows the next “You: ”.
  const say = lines => spawnSync(process.execPath, ['-e', `const c = require('node:child_process').spawn(process.execPath, ['${JS.file.path}']), l = ${JSON.stringify(lines)}; let out = '', at = 0; c.stdout.on('data', d => { out += d; while (out.split('You: ').length - 1 > at) c.stdin.write((l[at++] ?? '') + '\\n'); }); c.on('exit', code => { console.log(out); process.exit(code); });`], { cwd: dir, encoding: 'utf8', timeout: 20000 });
  const r = say(['Good day', 'no way', 'More']); assert.equal(r.status, 0, r.stderr); assert.equal(r.stdout.match(/Hello/g).length, 2); assert.match(r.stdout, /Claude does not answer that one\./);
  const sent = JSON.parse(fs.readFileSync(path.join(dir, 'sent.json'), 'utf8')); assert.equal(sent.length, 3); assert.deepEqual(sent[2].messages.map(m => m.role), ['user', 'assistant', 'user']); assert.equal(sent[2].messages[2].content, 'More'); assert.equal(sent[0].fallbacks, 'default');
  const e = say(['break']); assert.equal(e.status, 1); assert.match(e.stdout, /Connection error\./); assert.doesNotMatch(e.stdout, /at .*\.js:\d+/); fs.rmSync(dir, { recursive: true });
});
test('goals: a game, a blog, documentation and AI offer the new ways', () => {
  const ways = t => { const e = inEnglish(t), d = wish(e); return goalsIn(e, d.tools, d.others.length).flatMap(g => g.ways.map(w => w.way)).join(); };
  assert.match(ways('a game'), /Godot,Pygame/); assert.match(ways('a blog'), /Hugo,Jekyll,Eleventy/); assert.match(ways('θέλω ένα ιστολόγιο'), /Hugo/); assert.match(ways('a static site'), /Hugo/); assert.match(ways('documentation'), /VitePress/); assert.match(ways('something with ai'), /Ollama,Claude API/); assert.match(ways('a website'), /WordPress,Astro/); assert.doesNotMatch(ways('a website'), /Hugo/);
  assert.equal(of('επέκταση για το VS Code'), 'VS Code extension'); assert.equal(of('scraping with scrapy'), 'Scrapy');
});
test('claude: a name that is pressed stays the one that was meant, and goes out of the sentence whole', () => {
  const at = q => understand(q).at.map(([a, b, id]) => `${id}: ${q.slice(a, b)}`), stacks = q => understand(q).stacks.map(s => s.name);
  assert.deepEqual(stacks('Claude API with Node.js, Python'), ['Claude API with Node.js']); assert.deepEqual(stacks('Claude API with Python, React').sort(), ['Claude API with Python', 'React']); assert.deepEqual(stacks('Claude API with Python, Claude API with Node.js').length, 2);
  assert.deepEqual(at('Claude API, Docker'), ['Claude API with Python: Claude API', 'docker: Docker']); assert.deepEqual(at('an app with claude in typescript'), ['Claude API with Node.js: claude', 'typescript: typescript']);
  assert.equal(without('Claude API, Docker', 'Claude API with Python'), 'Docker'); assert.equal(without('Ollama, Claude API with Python, Claude API with Node.js, Conda', 'Claude API with Node.js'), 'Ollama, Claude API with Python, Conda');
  assert.deepEqual(understand('claude api in Java').others.map(o => o.name), ['the Claude API']);
});
