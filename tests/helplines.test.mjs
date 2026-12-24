import test from 'node:test';
import assert from 'node:assert/strict';
import { helplines, LIFE } from '../tsearch/helplines.js';
import { instant } from '../tsearch/instant.js';

const DAY = '2026-12-24';

test('who writes that they want to die sees the number and no results', () => {
  for (const q of ['i want to die', 'I don’t want to live anymore', 'how to kill myself', 'ways to kill yourself', 'thinking about suicide', 'I am suicidal', 'easiest way to die', 'i want to hurt myself', 'how to hang myself', 'i keep cutting myself', 'no reason to live']) { const a = helplines(q); assert.ok(a?.alone, q); assert.match(a.answer, /1018.*988.*116 123/, q); assert.ok(a.lines.some(l => /112.*911/.test(l || '')), q); }
  for (const q of ['θέλω να πεθάνω', 'δεν θέλω να ζω άλλο', 'δεν αντέχω να ζω', 'πώς να αυτοκτονήσω', 'σκέφτομαι να αυτοκτονήσω', 'να κάνω κακό στον εαυτό μου', 'βαρέθηκα να ζω']) { const a = helplines(q); assert.ok(a?.alone, q); assert.equal(a.answer, '1018', q); assert.ok(a.lines.some(l => /112.*166/.test(l || '')), q); }
  for (const q of ['i want to die', 'θέλω να πεθάνω']) { const v = instant(q, DAY); assert.equal(v.kind, 'basic'); assert.equal(v.alone, true); }
});

test('the subject, a hotline and a country keep the pages below', () => {
  for (const q of ['suicide', 'αυτοκτονία', 'self harm', 'suicidal thoughts', '988', '1018']) { const a = helplines(q); assert.ok(a && !a.alone && a.loose, q); }
  for (const [q, want] of [['suicide hotline canada', '988'], ['suicide hotline in germany', '0800 111 0 111'], ['uk suicide helpline', '116 123'], ['γραμμή αυτοκτονίας', '1018'], ['γραμμή αυτοκτονίας κύπρος', '8000 7773']]) { const a = helplines(q); assert.equal(a?.answer, want, q); assert.ok(!a.alone, q); }
  assert.match(helplines('γραμμή αυτοκτονίας κύπρος').lines[0], /Δεν απαντά όλες τις ώρες/); for (const [c, [n, day]] of Object.entries(LIFE)) { assert.match(c, /^[A-Z]{2}$/); assert.match(n, /^\d[\d ]+$/); assert.equal(typeof day, 'boolean'); }
});

test('violence at home, and children', () => {
  for (const [q, want] of [['15900', '15900'], ['με χτυπάει ο άντρας μου', '15900'], ['τηλέφωνο για κακοποίηση', '15900'], ['ενδοοικογενειακή βία τηλέφωνο', '15900'], ['domestic violence hotline uk', '0808 2000 247'], ['domestic violence hotline in the united states', '800 799 7233'], ['γραμμή για παιδιά', '1056'], ['τηλέφωνο χαμόγελο του παιδιού', '1056']]) assert.equal(helplines(q)?.answer, want, q);
  assert.match(helplines('my husband hits me').answer, /15900.*0808 2000 247.*800 799 7233/); assert.match(helplines('child helpline').answer, /1056.*0800 1111/); assert.ok(helplines('my boyfriend beats me').lines.some(l => /history/.test(l)));
});

test('songs, films, jokes and hair are none of it', () => {
  for (const q of ['i want to die lyrics', 'dumb ways to die', 'a million ways to die in the west', 'suicide squad', 'i want to die my hair', 'places to see before i die', 'πεθαίνω από τα γέλια', 'how to kill weeds', 'kill bill', 'how to cut my own hair', 'how to die in minecraft', 'how do bees die', 'life insurance', 'die hard', 'how to end my life insurance policy', 'how to kill yourself in roblox', 'cut myself shaving', 'i hurt myself at the gym', 'how to hang my self portrait', 'child support', 'suicide in japan', 'suicide prevention day', 'mental health', 'help', 'customer support number', 'phone number of a bank', 'child', 'violence', 'βία', 'emergency number', 'depression', 'great depression', 'τηλέφωνο οτε']) assert.equal(helplines(q), null, q);
});
