// teddyOS answers what needs no service itself, and says so when a question would go to one.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { HERE, known } from '../teddyos/answers.js';

const TODAY = '2026-12-24', read = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
test('sums, units, dates and lists are answered here, in both languages', () => {
  for (const q of ['15% of 80', '10 miles in km', 'days until easter', 'flip a coin', 'who won euro 2004', 'πότε γιορτάζει η Μαρία', 'πνιγμονή σε μωρό', 'calories in a banana', 'timer 5 minutes']) assert.equal(known(q, TODAY), 'here', q);
});
test('what a service has to be asked for is not asked, and is told apart', () => {
  for (const q of ['καιρός Αθήνα', 'weather in London', 'bitcoin price', '100 dollars in euros', 'what time is it in Tokyo', 'earthquake today', 'recipe for hummus']) assert.equal(known(q, TODAY), 'there', q);
});
test('what teddyOS is asked to do, and a plain search, stay what they were', () => {
  for (const q of ['privacy', 'what is teddyOS', 'reply to my messages', 'work on theoko/filing-search', 'pizza near me', 'files I changed today', 'how to make friends', 'help', '']) assert.equal(known(q, TODAY), '', q);
});
test('no kind that is answered here has a card that asks a service about the question', () => {
  // The cards that ask are written in these files and in cards.js, each under the name of its kind.
  const asks = /\b(?:getJson|sparql|api|placeOf|spot|find)\(/, dir = new URL('../tsearch/', import.meta.url), found = [];
  for (const f of fs.readdirSync(dir).filter(f => /^(?:.*-card|cards)\.js$/.test(f))) for (const part of read('../tsearch/' + f).split(/\n(?=  [a-z]\w*: )/).slice(1)) { const kind = /^  ([a-z]\w*): /.exec(part)[1]; if (HERE.has(kind) && asks.test(part.split(/\n  (?:\.\.\.|\/\/)|\n\S/)[0].replace(/\.find\(/g, ''))) found.push(`${f}: ${kind}`); }
  assert.deepEqual(found, []);
});
test('an answer that tSearch draws for this page has its looks here too', () => {
  const css = read('../teddyos/os.css'), dress = /DRESS = \{([^}]*)\}/.exec(read('../teddyos/answers.js'))[1], bare = new Set();
  for (const f of fs.readdirSync(new URL('../tsearch/', import.meta.url)).filter(f => /^(?:.*-card|cards)\.js$/.test(f))) for (const part of read('../tsearch/' + f).split(/\n(?=  [a-z]\w*: )/).slice(1)) if (HERE.has(/^  ([a-z]\w*): /.exec(part)[1])) for (const [, l] of part.matchAll(/class: '([^']+)'/g)) for (const c of l.split(' ')) if (c.startsWith('in-') && !css.includes('.' + c) && !dress.includes(`'${c}'`)) bare.add(`${f}: ${c}`);
  assert.deepEqual([...bare], []);
});
test('a clock counts without writing on the number that the browser gave its timer', () => {
  for (const d of ['tsearch', 'teddyos', 'assets/lib', '0dte', 'argus', 'getmycoat', 'stock-trends', 'greek-events', 'dev-env-ai', 'supportbot']) for (const f of fs.readdirSync(new URL(`../${d}/`, import.meta.url)).filter(f => f.endsWith('.js'))) {
    const s = read(`../${d}/${f}`); for (const [, id] of s.matchAll(/\b(\w+) = setInterval\(/g)) assert.doesNotMatch(s, new RegExp(`\\b${id}\\.\\w+ ?(?:\\|\\||\\?\\?)?=[^=>]`), `${d}/${f}: ${id}`);
  }
});
