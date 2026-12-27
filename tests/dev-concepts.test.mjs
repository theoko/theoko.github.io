import { test } from 'node:test'; import assert from 'node:assert/strict';
import { CONCEPTS } from '../dev-env-ai/concepts.js'; import { HOWTO } from '../dev-env-ai/howto.js'; import { job, work } from '../dev-env-ai/jobs.js'; import { plain } from '../assets/lib/alike.js';

const GREEK = /[\u0370-\u03ff\u1f00-\u1fff]/, names = (q, os = 'mac') => { const j = job(q); return j && ['what', 'versus'].includes(j.do) ? work(j, os).parts.map(p => p.title) : j?.do || null; };

test('explains every word in both languages, in a few plain sentences', () => {
  assert.ok(CONCEPTS.length > 120); for (const [en, el, , ten, tel] of CONCEPTS) { for (const t of [ten, tel]) { assert.ok(t.length > 40 && t.length < 330, `${en}: ${t.length}`); assert.match(t, /[.?!]$/, en); assert.ok(!/[—–→]/.test(t), en); } assert.ok(GREEK.test(tel) && !GREEK.test(ten) && !GREEK.test(en), en); assert.ok(el, en); }
});

test('no word stands for two things, and all are written the way a sentence is read', () => { const seen = new Map(); for (const [en, , words] of CONCEPTS) for (const w of words.split('|')) { assert.equal(w, plain(w).trim(), `${en}: ${w}`); assert.ok(!seen.has(w), `“${w}” stands for ${seen.get(w)} and ${en}`); seen.set(w, en); } });

test('every way on to an answer leads to one that is there', () => { const known = new Set(HOWTO.map(r => r.title[0])); assert.deepEqual(CONCEPTS.filter(c => c[5] && !known.has(c[5])).map(c => [c[0], c[5]]), []); });

test('says what a word means, however it is asked', () => {
  for (const [q, n] of [['what is a commit', 'Commit'], ['whats a pull request', 'Pull request'], ['what does cors mean', 'CORS'], ['jwt', 'JWT'], ['what are environment variables', 'Environment variable'], ['τι είναι το docker compose', 'Docker Compose'], ['τι σημαίνει localhost', 'localhost'], ['what is dns', 'DNS'], ['what is node_modules', 'node_modules'], ['what is a reverse proxy', 'Reverse proxy']]) assert.deepEqual(names(q), [n], q);
  for (const [q, ...n] of [['git pull vs fetch', 'Pull', 'Fetch'], ['difference between npm install and npm ci', 'npm install', 'npm ci'], ['διαφορά μεταξύ merge και rebase', 'Merge', 'Rebase']]) assert.deepEqual(names(q), n, q);
  const w = work(job('what is a commit'), 'mac').parts[0]; assert.equal(w.ask, 'Make a commit'); const el = work(job('τι είναι το commit'), 'mac').parts[0]; assert.match(el.text, GREEK); assert.equal(job(el.ask)?.row?.title[1], el.ask);
});

test('every word that is explained can be asked for in both languages', () => { const lost = []; for (const [en, , words] of CONCEPTS) for (const q of [`what is ${words.split('|')[0]}`, `τι είναι ${words.split('|')[0]}`]) { const j = job(q); if (j?.do !== 'what' || !work(j, 'linux').parts[0].text) lost.push(`${en}: ${q} (${j?.do || 'nothing'})`); } assert.deepEqual(lost, []); });

test('leaves questions about the own computer, and programs that somebody wants, alone', () => { for (const q of ['what is my ip address', 'what is my git remote', 'what is my npm registry']) assert.notEqual(job(q)?.do, 'what', q); for (const q of ['build a rest api', 'an app with a database', 'i want to make a server', 'make a cli in go']) assert.ok(!['what', 'versus', 'how'].includes(job(q)?.do), `${q}: ${job(q)?.do}`); });
