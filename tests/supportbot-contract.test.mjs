// A contract before it is signed: its kind, what is worth a second look, what follows from its figures, what it says and leaves out. All contracts here are made up.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { sections } from '../supportbot/docs.js'; import { read } from '../supportbot/own.js'; import { asker } from '../supportbot/ask.js'; import { example, NAME } from '../supportbot/contract-example.js';
import { KINDS, amount, asText, clash, flagName, inWords, kindOf, look, message, months, over, period, pointName, questions, signing, worded } from '../supportbot/contract.js';

const md = (text, name = 'paper') => sections([[`${name}.md`, text]]), txt = text => read('paper.txt', new TextEncoder().encode(text)), flags = r => r.flags.map(x => x.id), says = (r, id) => r.points.find(p => p.id === id)?.items.map(x => x.text), missing = r => r.points.filter(p => !p.items.length && !p.free).map(p => p.id), sums = (r, el) => r.sums.map(x => worded(x, el).say);
const GYM = 'ΣΥΜΒΑΣΗ ΕΓΓΡΑΦΗΣ ΣΤΟ ΓΥΜΝΑΣΤΗΡΙΟ «ΔΟΚΙΜΗ»\n\nΜέλος: Αλέξης Παράδειγμα\n\n1. Η συνδρομή κοστίζει 35 ευρώ τον μήνα και πληρώνεται με πάγια εντολή την 1η κάθε μήνα.\n2. Η ελάχιστη διάρκεια είναι 12 μήνες.\n3. Μετά το δωδεκάμηνο η συνδρομή ανανεώνεται αυτόματα για άλλους 12 μήνες, αν το μέλος δεν ειδοποιήσει γραπτώς έναν μήνα πριν από τη λήξη.\n4. Κόστος εγγραφής: 20 €, δεν επιστρέφεται.\n5. Το γυμναστήριο μπορεί να αλλάζει το πρόγραμμα και τις τιμές χωρίς προηγούμενη ειδοποίηση.\n6. Το γυμναστήριο δεν ευθύνεται για κλοπές ή τραυματισμούς.\n7. Το μέλος δέχεται να χρησιμοποιούνται φωτογραφίες του για διαφήμιση.\n';
const LEASE = 'RESIDENTIAL TENANCY AGREEMENT This Agreement is between Sample Lettings (Landlord) and Kim Placeholder (Tenant) for the property at Flat 3, 20 Mock Lane, Testford. TERM The tenancy starts on 1 March 2027 for a fixed term of 12 months. RENT £950 per calendar month payable on the 1st of each month by standing order. DEPOSIT £1,095 held in a protection scheme and returned within 10 days of the end of the tenancy. REPAIRS The Landlord keeps the structure, heating and hot water in repair. ENTRY The Landlord will give at least 24 hours written notice before visiting. ENDING THE TENANCY The Tenant may end the tenancy after six months by giving two months notice in writing.\n';

test('numbers in words, amounts and periods, in English and Greek', () => {
  assert.equal(inWords('four thousand two hundred'), 4200); assert.equal(inWords('χιλια εκατο'), 1100); assert.equal(inWords('επτακοσιων'), 700); assert.equal(amount('1.400 €'), 1400); assert.equal(amount('$1,450'), 1450); assert.equal(amount('24,90 ευρώ'), 24.9);
  assert.deepEqual(period('two (2) years'), { months: 24 }); assert.deepEqual(period('30 ημέρες'), { days: 30 }); assert.deepEqual(period('έναν μήνα'), { months: 1 }); assert.equal(period('soon'), null); assert.equal(months('2027-01-31', 1), '2027-02-28'); assert.equal(months('2028-03-31', -1), '2028-02-29');
  assert.equal(clash('a fee of four thousand two hundred dollars ($4,800)').length, 1); assert.equal(clash('a fee of four thousand eight hundred dollars ($4,800)').length, 0); assert.equal(clash('for two (2) years').length, 0);
});
test('the kind of a contract, and what is none', async () => {
  const kind = async s => kindOf(await txt(s)); assert.deepEqual([(await kind(GYM)).kind, (await kind(GYM)).like], ['member', true]); assert.equal((await kind(LEASE)).kind, 'lease');
  assert.equal((await kind('LOAN AGREEMENT\n\nThe Lender lends the Borrower €10,000 at an interest rate of 4% a year. The Borrower repays it in 40 monthly instalments of €250.\n')).kind, 'loan');
  for (const s of ['Minutes of the meeting of the residents, 14 May 2027\n\nPresent: 11 of 16 owners. The roof is repaired in June. The agreement with the painter was discussed. Every member pays €120 by 30 June.\n', 'How to descale the kettle\n\nFill it with water and two spoons of vinegar, boil it once and let it stand for 30 minutes.\n', 'Πρόγραμμα εκδρομής στο βουνό\n\nΑναχώρηση στις 8:00 από την πλατεία. Η συμμετοχή κοστίζει 25 ευρώ. Επιστροφή στις 19:00.\n']) assert.equal((await kind(s)).like, false, s.slice(0, 30));
  assert.deepEqual(kindOf([]), { kind: 'other', sure: false, like: false });
});
test('the made-up lease of the page has the traps that it was written with', () => {
  const all = md(example(), NAME.replace('.md', '')), r = look(all); assert.equal(r.kind, 'lease'); assert.ok(kindOf(all).like); assert.deepEqual(flags(r).sort(), ['alter', 'door', 'fine', 'gap', 'lose', 'only', 'paper', 'renew'].sort());
  assert.deepEqual(sums(r), ['The number in words (“one thousand five hundred forty”) and in figures (1,450) are not the same.', 'Notice has to arrive by 30 November 2027 at the latest, because it ends on 31 January 2028.', 'Over one year that is $17,400: 12 × $1,450.']); assert.deepEqual(r.sums.map(x => worded(x).bad), [true, false, false]);
  assert.deepEqual(missing(r), ['back', 'repairs', 'writing']); assert.deepEqual(r.dates.map(d => [d.id, d.on]), [['last', '2027-11-30'], ['end', '2028-01-31']]);
  assert.deepEqual(says(r, 'who'), ['This agreement is made on 4 January 2027 between Example Homes Ltd (the "Landlord") and Alex Sample (the "Tenant").']); assert.equal(r.flags.find(x => x.id === 'door').items[0].head, '7. Access');
});
test('clauses that run on in one paragraph keep their numbers', async () => {
  const r = look(await txt(GYM), { greek: true }), at = id => r.flags.find(x => x.id === id).items[0]; assert.deepEqual(flags(r).sort(), ['ads', 'alter', 'lose', 'none', 'renew']); assert.deepEqual(['renew', 'lose', 'alter', 'none', 'ads'].map(id => over(at(id), true)), ['σημείο\u00a03', 'σημείο\u00a04', 'σημείο\u00a05', 'σημείο\u00a06', 'σημείο\u00a07']);
  assert.deepEqual(sums(r, true), ['Σε έναν χρόνο κάνει 420 ευρώ: 12 × 35 ευρώ.']); assert.ok(says(r, 'price')[0].startsWith('Η συνδρομή κοστίζει 35 ευρώ'));
});
test('words in capitals begin a clause, as in the text of a PDF without line breaks', async () => {
  const r = look(await txt(LEASE)); assert.deepEqual([says(r, 'rent')[0].slice(0, 4), r.points.find(p => p.id === 'rent').items[0].head], ['£950', 'RENT']); assert.deepEqual(r.points.find(p => p.id === 'deposit').items[0].values, ['£1,095']); assert.deepEqual(r.points.find(p => p.id === 'back').items[0].values, ['10 days']); assert.deepEqual(r.points.find(p => p.id === 'entry').items[0].values, ['24 hours']);
  assert.deepEqual(sums(r), ['It ends on 29 February 2028: one year from 1 March 2027.', 'Over one year that is £11,400: 12 × £950.']);
});
test('figures that do not fit together', () => {
  const of = (s, more) => look(md(s), more).sums.map(x => [x.id, worded(x, more?.greek).bad]);
  assert.deepEqual(of('# Lease\n\nThe lease runs from 1 May 2027 to 30 April 2026.\n'), [['turned', true]]); assert.deepEqual(of('# Μισθωτήριο\n\nΗ μίσθωση διαρκεί τρία χρόνια, από 1/2/2027 έως 31/1/2029.\n', { greek: true, kind: 'lease' }), [['length', true]]); assert.deepEqual(of('# Lease\n\nThe lease runs for two years, from 1 May 2027 to 30 April 2029.\n').filter(x => x[1]), []);
  const loan = look(md('# Loan agreement\n\nThe Lender lends the Borrower €10,000 at an interest rate of 4% a year.\n\nThe Borrower repays the loan in 40 monthly instalments of €250.\n')); assert.match(sums(loan)[0], /add up to €10,000: 40 × €250\. That is exactly the loan, so the interest \(4%\) is not in them/);
  assert.match(sums(look(md('# Σύμβαση εργασίας\n\nΟι μηνιαίες αποδοχές του εργαζομένου ορίζονται σε χίλια εκατό (1.000) ευρώ.\n'), { greek: true, kind: 'work' }), true)[0], /«χίλια εκατό».*\(1\.000\)/);
});
test('sentences that take a warning back raise none', () => {
  const of = (s, kind = 'member') => flags(look(md(`# Terms\n\n${s}\n`), { kind })); assert.deepEqual(of('The contract does not renew automatically.'), []); assert.deepEqual(of('You may cancel at any time without penalty.'), []); assert.deepEqual(of('Changes are made with the written consent of both parties.'), []); assert.deepEqual(of('Signed: ______________ Date: ______________'), []);
  assert.deepEqual(of('Loss and theft are not covered.'), ['bare']); assert.deepEqual(of('Loss and theft are not covered.', 'work'), []); assert.deepEqual(of('Ο εργοδότης δικαιούται να μεταθέτει τον εργαζόμενο σε οποιοδήποτε υποκατάστημα.', 'work'), ['alter']); assert.deepEqual(says(look(md('# Lease\n\nThe deposit is not refunded if the Tenant leaves early.\n'), { kind: 'lease' }), 'back'), []);
});
test('questions, the message and the copy as text', () => {
  const r = look(md(example())), q = questions(r); assert.equal(new Set(q).size, q.length); assert.ok(q[0].endsWith('Which one is right?')); assert.equal(q.length, r.flags.length + 1 + missing(r).length); assert.match(message(r), /^Hello,\n\nbefore I sign .*\n\n1\. .*\n2\. /); assert.match(message(r, true), /^Καλημέρα σας,/);
  const t = asText(r, { name: 'lease.md' }); assert.match(t, /^# lease\.md: before you sign it\n\n## Worth a second look\n/); assert.match(t, /- The owner may come in unannounced\. .*\n {2}“The Landlord may enter the flat at any time without notice\.” \(7\. Access\)/); assert.match(asText(r, { name: 'lease.md', el: true }), /«The Landlord may enter the flat at any time without notice\.» \(7\. Access\)/); assert.ok(!t.includes('undefined'));
  for (const kind of Object.keys(KINDS)) { const all = look(md(example()), { kind }); for (const el of [false, true]) { for (const p of all.points) assert.ok(pointName(p.id, el)); for (const f of all.flags) assert.ok(flagName(f.id, el)); assert.ok(!/undefined|null/.test(asText(all, { name: 'x', el }) + message(all, el)), kind); } }
});
test('which questions are about signing', () => {
  for (const q of ['should I sign this?', 'what should I look out for?', 'any red flags?', 'what is missing in this contract?', "what's the catch?", 'is this lease fair?', 'τι να προσέξω;', 'τι λείπει από το συμβόλαιο;', 'να το υπογράψω;', 'με συμφέρει;']) assert.ok(signing(q), q);
  for (const q of ['who signed the contract?', 'when does it end', 'how much is the rent?', 'can I sign in with google', 'can I sign up online', 'what is the risk of fire', 'πότε λήγει;', 'ποιος υπογράφει;', 'πόσο είναι το ενοίκιο;']) assert.ok(!signing(q), q);
});
test('Claude can have a contract of a folder looked over', async () => {
  const A = asker({ first: async () => ({ pages: [], commit: '1234567', source: 'https://github.com/a/b' }), folders: [['papers', async () => ({ pages: [['notes.md', '# Notes\n\nBuy bread and milk.\n'], ['lease.md', example()]], more: await txt(GYM) })]] });
  const t = await A.run('look_over_contract', {}); assert.match(t, /Also like a contract: paper\.txt\./); assert.match(t, /# lease\.md: before you sign it/); assert.match(await A.run('look_over_contract', { page: 'paper.txt' }), /# paper\.txt: πριν το υπογράψεις[^]*\(σημείο\u00a03\)/); assert.match(await A.run('look_over_contract', { page: 'notes' }), /hardly reads like a contract/); await assert.rejects(A.run('look_over_contract', { kind: 'marriage' }), /"?kind"? is one of lease, work/);
  const B = asker({ first: async () => ({ pages: [], commit: '1', source: '' }), folders: [['notes', async () => ({ pages: [['notes.md', '# Notes\n\nBuy bread and milk.\n']], more: [] })]] }); await assert.rejects(B.run('look_over_contract', {}), /Nothing in notes reads like a contract/);
});
test('the page names its parts in both languages', () => {
  const s = fs.readFileSync(new URL('../supportbot/contract-page.js', import.meta.url), 'utf8'), keys = l => [...(new RegExp(`\\n  ${l}: \\{(.*)\\},\\n`).exec(s)[1].matchAll(/(?:^|, )([a-zA-Z]+): /g))].map(m => m[1]).filter((k, i, a) => a.indexOf(k) === i).sort(); assert.deepEqual(keys('en'), keys('el')); assert.match(s, /does not know the law/); assert.match(s, /δεν ξέρει τους νόμους/);
});
