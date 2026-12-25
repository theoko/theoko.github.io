// Telephones, computers and accounts: which question gets which steps, that ordinary words do not, and that no answer asks for a password.
import test from 'node:test'; import assert from 'node:assert/strict';
import { device, DEVICE_ROWS } from '../tsearch/devices.js'; import { instant } from '../tsearch/instant.js';

const asks = l => { for (const [q, ask] of l) assert.equal(device(q)?.ask ?? null, ask, q); };
test('a lost, frozen or new phone, in both languages', () => asks([
  ['find my iphone', 'A lost iPhone'], ['I lost my phone', 'A lost phone'], ['my android phone was stolen', 'A lost Android phone'], ['χάθηκε το κινητό μου', 'Χαμένο κινητό'], ['πού είναι το iPhone μου;', 'Χαμένο iPhone'],
  ['my phone is frozen', 'A phone that does not respond'], ['restart iphone', 'Restarting an iPhone'], ['force restart iphone', 'An iPhone that does not respond'], ['κόλλησε το κινητό', 'Κινητό που δεν ανταποκρίνεται'], ['turn off iphone', 'Turning an iPhone off'],
  ['transfer data to new iphone', 'To a new iPhone'], ['πώς μεταφέρω δεδομένα σε νέο κινητό', 'Μεταφορά σε νέο κινητό'], ['switch from iphone to android', null],
]));
test('settings', () => asks([
  ['block a number on iphone', 'Blocking a number on an iPhone'], ['how do I block someone on my phone', 'Blocking a number'], ['φραγή αριθμού', 'Μπλοκάρισμα αριθμού'], ['update iphone', 'Updating an iPhone'], ['how to update android', 'Updating Android'], ['πώς κάνω ενημέρωση το κινητό', 'Ενημέρωση κινητού'],
  ['factory reset iphone', 'Erasing an iPhone'], ['επαναφορά εργοστασιακών ρυθμίσεων', 'Επαναφορά εργοστασιακών ρυθμίσεων'], ['reset windows 11', 'Resetting a Windows 11 PC'], ['forgot wifi password', 'Your Wi-Fi password'], ['wi-fi password on windows', 'The Wi-Fi password on Windows 11'], ['κωδικός wifi', 'Ο κωδικός του Wi-Fi σου'],
  ['screen recording iphone', 'Recording the screen of an iPhone'], ['how to scan a qr code', 'Scanning a QR code'], ['πώς σκανάρω έγγραφο με το iphone', 'Σάρωση εγγράφου με το iPhone'], ['clear browser cache', 'Clearing the cache in Chrome'], ['διαγραφή ιστορικού', 'Διαγραφή ιστορικού στο Chrome'], ['change default browser', 'Default browser on Windows 11'], ['reset airpods', 'Resetting AirPods'],
]));
test('accounts', () => { asks([
  ['forgot gmail password', 'Forgotten Google or Gmail password'], ['ξέχασα τον κωδικό του gmail', 'Ξέχασα τον κωδικό του Gmail ή της Google'], ['reset apple id password', 'Forgotten Apple Account password'], ['forgot iphone passcode', 'Forgotten iPhone passcode'],
  ['cancel netflix', 'Cancelling Netflix'], ['unsubscribe from disney+', 'Cancelling Disney+'], ['ακύρωση συνδρομής στο iphone', 'Ακύρωση συνδρομής στην Apple'], ['delete my facebook account', 'Deleting a Facebook account'], ['διαγραφή λογαριασμού google', 'Διαγραφή Λογαριασμού Google'],
]);
  assert.deepEqual(device('forgot gmail password').go, [['accounts.google.com/signin/recovery', 'https://accounts.google.com/signin/recovery']]);
});
test('words that only look like it get nothing', () => asks(['iphone', 'iphone 17 price', 'new iphone', 'android', 'find a phone number', 'number blocks', 'lost', 'lost season 1', 'where is my mind', 'frozen 2', 'black screen', 'cancel culture', 'netflix', 'delete facebook post', 'google history', 'clear cache redis', 'reset', 'transfer window', 'screen time', 'χάθηκε', 'το χαμένο παιδί', 'ιστορικό', 'ακύρωση εισιτηρίου', 'track my girlfriends phone', ''].map(q => [q, null])));
test('every row has both languages, an address and steps that ask for nothing secret', () => {
  for (const r of DEVICE_ROWS) for (const a of Object.values(r.on)) {
    assert.ok(a.t.length === 2 && a.steps.length > 1 && a.from.length, a.t[0]);
    for (const s of [a.t, ...a.steps]) { assert.equal(s.length, 2, a.t[0]); assert.match(s[1], /[α-ω]/, s[0]); assert.doesNotMatch(s[0], /[α-ω]|—|type your password here/i); assert.doesNotMatch(s[1], /—|→/); }
    for (const [name, url] of [...a.from, ...(a.go || [])]) { assert.ok(name); assert.match(url, /^https:\/\/[\w.-]+\//.test(url) ? /^https:/ : /^https:\/\/[\w.-]+$/); }
  }
});
test('the page of results shows it as a card', () => { const v = instant('find my iphone', '2026-12-25'); assert.equal(v.kind, 'basic'); assert.match(v.answer, /^1\. /); assert.match(v.lines[0], /^2\. /); assert.equal(instant('my phone is frozen', '2026-12-25').answer.startsWith('Android:'), true); });
