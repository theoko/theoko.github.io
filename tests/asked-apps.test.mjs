// tSearch asks two other apps of this site: Stock Trends about shares, and Dev Env AI about computers. Which question goes where, and what the card then shows.
import test from 'node:test'; import assert from 'node:assert/strict';
import { aboutComputers, aboutShares } from '../tsearch/apps.js'; import { ask, systemOf } from '../tsearch/apps-card.js'; import { job, work } from '../dev-env-ai/jobs.js';

class El { constructor(tag, s = '') { this.tag = tag; this.at = {}; this.kids = []; this.s = s; this.nodeType = tag === '#text' ? 3 : 1; this.style = { setProperty() {} }; this.names = new Set(); this.classList = { add: (...n) => n.forEach(x => this.names.add(x)), remove: () => {}, toggle: () => {} }; this.dataset = {}; }
  append(...k) { for (const x of k) this.kids.push(x?.nodeType ? x : new El('#text', String(x))); } appendChild(k) { this.append(k); return k; } replaceChildren(...k) { this.kids = []; this.append(...k); } setAttribute(k, v) { this.at[k] = String(v); } addEventListener() {} remove() { this.gone = true; }
  get textContent() { return this.s + this.kids.map(k => k.textContent).join(''); } set textContent(v) { this.kids = [new El('#text', String(v))]; } get all() { return [this, ...this.kids.flatMap(k => k.all)]; } }
const page = t => { const had = globalThis.document; t.after(() => { globalThis.document = had; }); globalThis.document = { createElement: tag => new El(tag), createElementNS: (_, tag) => new El(tag), createTextNode: s => new El('#text', s), baseURI: 'https://example.org/tsearch/' }; };
const card = async (q, { pages = [], pair, live = () => true } = {}) => { const box = new El('div'); box.hidden = true; const ok = await ask(box, 'computers', q, { page: w => pages.includes(w), pair, live }); return ok ? box : null; };

test('questions about computers are known by their words', () => {
  for (const q of ['how do i rename a branch', 'stop all containers', 'npm vs yarn', 'what is localhost', 'zip a folder', 'install a .msi', 'add a new font', 'πώς κάνω reboot', 'πώς τρέχω μόνο ένα τεστ', 'πώς βλέπω τα μεγαλύτερα αρχεία', 'διαφορά ubuntu και debian']) assert.ok(aboutComputers(q), q);
  for (const q of ['docker', 'coffee', 'how old is the acropolis', 'what happened today', 'who was the first president of greece', 'πότε είναι το πάσχα', 'remove rust', 'how do i clean rust off a pan']) assert.ok(!aboutComputers(q), q);
});
test('everyday questions with such a word in them get no command', () => {
  for (const q of ['how to make mac and cheese', 'how to clean windows', 'container shipping cost', 'how to cut a branch', 'python eating a goat', 'yarn for knitting', 'terminal 3 heathrow', 'how do i restart my phone', 'zip code of athens', 'driver license', 'fork on which side of the plate', 'how do i get to terminal 2', 'blood tests', 'hash brown recipe', 'άδεια οδήγησης ανανέωση', 'οι δέκα εντολές', 'πακέτο διακοπών', 'η γραμμή 3 του μετρό', 'τεστ εγκυμοσύνης']) { const j = aboutComputers(q) && job(q); assert.ok(!j || j.do === 'all', `${q}: ${j?.do}`); }
});
test('questions about shares are known by how they are asked', () => {
  for (const q of ['who bought nvidia', 'what does berkshire hathaway own', 'what did pelosi buy', 'what are insiders selling', 'biggest insider purchases', 'what is a 13f', 'what is a form 4', 'vix today', 'is the yield curve inverted', 'most popular stocks among hedge funds', 'when does nvidia report earnings', 'should i buy apple stock', 'fear and greed']) assert.ok(aboutShares(q), q);
  for (const q of ['nvidia', 'coffee', 'where to buy stamps', 'chicken stock recipe', 'how to share a location', 'who is the ceo of nvidia', 'ποιος αγόρασε nvidia', 'stock photos', 'when does the bank open']) assert.ok(!aboutShares(q), q);
});
test('a command stands on the card with its place to copy and the system it is for', async t => {
  page(t); const box = await card('how do i rename a branch'); assert.ok(box); assert.match(box.textContent, /^Commands/); assert.match(box.textContent, /git branch -m/); assert.match(box.textContent, /For (?:macOS|Windows|Ubuntu)\. Nothing runs until you paste it\./); assert.ok(box.names.has('sure')); assert.equal(box.hidden, false);
  assert.ok(box.all.some(x => x.at.href === '../dev-env-ai/?ask=how%20do%20i%20rename%20a%20branch'), 'the way on asks the same');
  const el = await card('πώς κάνω reboot'); assert.equal(el.lang, 'el'); assert.match(el.textContent, /^Εντολές υπολογιστή/); assert.doesNotMatch(el.textContent.replace(/systemctl|reboot|poweroff|Dev Env AI|Ubuntu|macOS|Windows|sudo|shutdown/g, ''), /\b(?:the|and|for|same|copy)\b/i, 'a Greek answer has no English sentence');
});
test('a word that has a page is left to the page, and a comparison only when both have one', async t => {
  page(t); assert.ok(await card('what is localhost')); assert.equal(await card('what is docker', { pages: ['Docker'] }), null);
  assert.match((await card('npm vs yarn', { pages: ['Yarn'], pair: true })).textContent, /^From Dev Env AInpm: .*Yarn: /, 'the page about yarn is about wool'); assert.equal(await card('python vs java', { pages: ['Python', 'Java'], pair: true }), null); assert.equal(await card('merge pdf files', { pair: true }), null, 'no comparison');
  assert.match((await card('what is localhost')).textContent, /More in Dev Env AI$/);
});
test('an answer that comes too late is dropped, and so is a question without one', async t => {
  page(t); const box = new El('div'); assert.equal(await ask(box, 'computers', 'how do i rename a branch', { page: () => false, live: () => false }), false); assert.ok(box.gone); assert.equal(await card('best laptop for students'), null);
});
test('a system is a place in one sentence and the subject of another', () => {
  const names = q => job(q)?.list?.map(x => x.name).join(); assert.equal(names('mac vs windows'), 'macOS,Windows'); assert.equal(names('what is the difference between ubuntu and debian'), 'Ubuntu,Debian'); assert.equal(names('is linux better than windows'), 'Linux,Windows'); assert.equal(names('τι είναι το linux'), 'Linux'); assert.equal(names('διαφορά ubuntu και debian'), 'Ubuntu,Debian');
  assert.equal(job('free up space on windows').on, 'win'); assert.equal(job('update python on ubuntu').do, 'update'); assert.equal(job('install python on windows'), null, 'a wish stays a wish'); assert.equal(work(job('npm vs pnpm'), 'linux').parts[0].title, 'npm', 'written as its makers write it');
});
test('the commands are for the system of the visitor', () => {
  assert.equal(systemOf({ platform: 'Win32', userAgent: 'Mozilla/5.0 (Windows NT 10.0)' }), 'win'); assert.equal(systemOf({ platform: 'Linux x86_64', userAgent: 'X11; Linux x86_64' }), 'linux'); assert.equal(systemOf({ platform: 'MacIntel', userAgent: 'Macintosh' }), 'mac'); assert.equal(systemOf({ platform: 'Linux armv8l', userAgent: 'Linux; Android 16' }), 'mac', 'a phone has none of them');
});
