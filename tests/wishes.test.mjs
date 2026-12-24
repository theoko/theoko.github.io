// What is said in Greek on each occasion, and a message to send.
import test from 'node:test';
import assert from 'node:assert/strict';
import { OCCASIONS, wishes } from '../tsearch/wishes.js';
import { instant } from '../tsearch/instant.js';

const TODAY = '2026-12-24', said = (q, today = TODAY) => wishes(q, today)?.answer ?? null;

test('a Greek question gets the saying, and when it is said', () => {
  for (const [q, a] of [['ευχές για το νέο έτος', 'Καλή χρονιά!'], ['ευχές χριστουγέννων', 'Καλά Χριστούγεννα!'], ['χριστουγεννιάτικες ευχές', 'Καλά Χριστούγεννα!'], ['ευχές για γενέθλια', 'Χρόνια πολλά!'], ['τι λέμε σε γάμο', 'Να ζήσετε!'], ['τι λέμε σε βάφτιση', 'Να σας ζήσει!'], ['τι λέμε σε κηδεία', 'Συλλυπητήρια.'], ['ευχές για πανελλήνιες', 'Καλή επιτυχία!'], ['τι ευχόμαστε για νέο σπίτι', 'Καλορίζικο!']]) assert.equal(said(q), a, q);
  assert.match(wishes('τι λέμε σε βάφτιση', TODAY).lines.join(' '), /«Πάντα άξιος! Πάντα άξια!», στον νονό ή στη νονά/);
});

test('an English question gets a message, and one about Greeks the saying with its sound and meaning', () => {
  assert.match(said('birthday wishes'), /^Happy birthday!/); assert.match(wishes('birthday wishes', TODAY).lines.join(' '), /In Greek: Χρόνια πολλά! \(Chrónia pollá\)/);
  const v = wishes('what do Greeks say at a wedding', TODAY); assert.equal(v.answer, 'Να ζήσετε!'); assert.match(v.lines[0], /\(Na zísete\): “May you live long”/);
});

test('the year is the one that begins: the next one late in the year, this one after that', () => {
  assert.match(said('new year wishes', '2026-12-24'), /2027/); assert.match(said('new year wishes', '2027-01-02'), /2027/); assert.match(said('new year wishes', '2027-11-20'), /2028/); assert.match(said('new year wishes 2030'), /2030/);
  assert.equal(said('ευχές για το 2027'), 'Καλή χρονιά!'); for (const o of OCCASIONS) for (const q of [`ευχές για ${o.name[1].toLowerCase()}`, `${o.name[0].replace(/^An? /, '').toLowerCase()} wishes`]) assert.doesNotMatch(JSON.stringify(wishes(q, TODAY) || ''), /YEAR/, q);
});

test('every occasion can be asked for by its own name', () => {
  for (const o of OCCASIONS.filter(o => o.name[0] !== 'Something new')) { assert.equal(wishes(`ευχές για ${o.name[1]}`, TODAY)?.ask, o.name[1], o.name[1]); assert.equal(wishes(`${o.name[0].replace(/^An? /, '')} wishes`, TODAY)?.ask, o.name[0], o.name[0]); }
});

test('messages of another kind are left alone', () => {
  for (const q of ['wishes', 'ευχές', 'best wishes', 'text message', 'test message', 'error message', 'commit message', 'loss message', 'baby text', 'christmas cards', 'christmas', 'what to say in a job interview', 'how to write a letter', 'happy new year', 'birthday', 'γάμος', 'graphics cards']) assert.equal(wishes(q, TODAY), null, q);
  for (const q of ['new year wishes', 'ευχές για το νέο έτος']) assert.equal(instant(q, TODAY)?.kind, 'basic', q);
});
