import test from 'node:test';
import assert from 'node:assert/strict';
import { signals, toBraille } from '../tsearch/signals.js';
import { chill, dew, feels, heat } from '../tsearch/feels.js';
import { instant } from '../tsearch/instant.js';

const a = q => signals(q)?.answer, f = q => feels(q)?.answer, near = (x, y, by = 0.6) => assert.ok(Math.abs(x - y) <= by, `${x} is not ${y}`), F = c => c * 1.8 + 32, C = x => (x - 32) / 1.8;

test('resistors: from the bands to the value and back', () => {
  assert.equal(a('resistor brown black red gold'), '1 kΩ ±5%'); assert.equal(a('gold red black brown resistor'), '1 kΩ ±5%', 'read from the other end'); assert.equal(a('resistor yellow violet black brown brown'), '4.7 kΩ ±1%'); assert.equal(a('4.7k resistor color code'), 'yellow, violet, red'); assert.equal(a('220 ohm resistor color code'), 'red, red, brown'); assert.match(a('χρώματα αντίστασης 10k'), /^καφέ, μαύρο, πορτοκαλί/); assert.match(a('resistor color code'), /violet 7/);
  for (const q of ['red black', 'brown black', 'resistor', 'black and red shoes']) assert.equal(signals(q), null, q);
});
test('spelling alphabets and Morse', () => {
  assert.match(a('phonetic alphabet'), /^Alfa, Bravo, .*Zulu$/); assert.match(a('φωνητικό αλφάβητο'), /^Α Αστήρ, Β Βύρων/); assert.equal(a('φωνητικό αλφάβητο').split(', ').length, 24); assert.equal(a('phonetic alphabet').split(', ').length, 26); assert.equal(a('morse code sos'), '... --- ...'); assert.match(a('morse code'), /A\u00a0\.-\u2003B\u00a0-\.\.\./);
  assert.equal(instant('inspector morse', '2026-12-24'), null);
});
test('wind chill and heat index stand where the weather services of Canada and the United States have them', () => {
  near(F(chill(C(0), 15 * 1.609344)), -19); near(F(chill(C(30), 10 * 1.609344)), 21); near(chill(-20, 30), -33); near(F(heat(C(90), 70)), 106); near(F(heat(C(100), 50)), 118); near(F(heat(C(80), 40)), 80); near(dew(25, 60), 16.7, 0.05); near(dew(20, 100), 20, 0.001);
  assert.equal(f('dew point 25 c 60%'), '16.7 °C'); assert.match(f('heat index 90 f 70%'), /^106 °F/); assert.match(f('wind chill 20 f 15 mph'), /^6 °F/); assert.match(f('αίσθηση ψύχους 5 βαθμοί 40 χλμ'), /^−1 °C/); for (const q of ['weather athens', 'chill music', 'δείκτης δυσφορίας 35 60%', 'heat', '35 c']) assert.equal(feels(q), null, q);
});

test('Braille: the letters of both alphabets, and a word', () => {
  assert.equal(toBraille('Anna'), '⠁⠝⠝⠁'); assert.equal(toBraille('Άννα'), '⠁⠝⠝⠁'); assert.equal(toBraille('ήθος'), '⠜⠹⠕⠎'); assert.equal(toBraille('ψωμί'), '⠯⠚⠍⠊'); assert.equal(toBraille('box 7'), '', 'a sign without a cell gives nothing at all');
  for (const [q, n] of [['braille alphabet', 26], ['greek braille', 24], ['αλφάβητο μπράιγ', 24]]) { const cells = [...signals(q).answer].filter(c => c > '\u2800' && c < '\u28ff'); assert.equal(cells.length, n, q); assert.equal(new Set(cells).size, n, `${q}: no cell stands for two letters`); }
  assert.equal(a('άννα σε μπράιγ'), '⠁⠝⠝⠁'); for (const q of ['louis braille', 'braille', 'braille printer']) assert.equal(signals(q), null, q);
});
