// Telephones and computers that are slow, full, offline, empty or stuck, and the settings of device-more.js: which question gets which steps, and which only sounds like one.
import test from 'node:test'; import assert from 'node:assert/strict';
import { device } from '../tsearch/devices.js'; import { desk } from '../tsearch/desk.js'; import { instant } from '../tsearch/instant.js';

const asks = l => { for (const [q, ask] of l) assert.equal(device(q)?.ask ?? null, ask, q); }, none = l => asks(l.map(q => [q, null]));
test('a slow, full or stuck computer', () => asks([
  ['why is my computer so slow', 'A slow Windows PC'], ['how to speed up windows 11', 'A slow Windows PC'], ['why is my mac slow', 'A slow Mac'], ['γιατί είναι αργός ο υπολογιστής μου', 'Αργός υπολογιστής με Windows'], ['my phone is slow', 'A slow phone'],
  ['clean up disk space windows', 'Room on a Windows PC'], ['c drive full', 'Room on a Windows PC'], ['γεμάτος δίσκος', 'Χώρος στον υπολογιστή με Windows'], ['free up space on mac', 'Room on a Mac'], ['free up space on android', 'Room on an Android phone'], ['phone storage full', 'Room on a phone'],
  ['my computer is frozen', 'A Windows PC that hangs'], ['κόλλησε το λάπτοπ', 'Υπολογιστής με Windows που κόλλησε'], ['macbook frozen', 'A Mac that hangs'], ['restart mac', 'Restarting a Mac'], ['how to restart my laptop', 'Restarting a Windows PC'],
]));
test('no internet, no power', () => asks([
  ['wifi not working', 'Trouble with Wi-Fi or the internet'], ['slow internet', 'Trouble with Wi-Fi or the internet'], ['έπεσε το ίντερνετ', 'Προβλήματα με Wi-Fi ή ίντερνετ'], ['no internet connection on laptop', 'Wi-Fi trouble in Windows 11'], ['wifi not working on iphone', 'Wi-Fi trouble on an iPhone'], ['forgot wifi password', 'Your Wi-Fi password'],
  ["phone won't charge", 'A phone that does not charge'], ['iphone not charging', 'An iPhone that does not charge'], ['δεν φορτίζει το κινητό', 'Κινητό που δεν φορτίζει'], ['how to charge iphone faster', 'Charging an iPhone faster'], ['slow charging android', 'Charging a phone faster'],
  ["iphone won't turn on", 'An iPhone that does not turn on'], ['δεν ανοίγει το κινητό', 'Κινητό που δεν ανοίγει'], ['iphone battery draining fast', 'The battery of an iPhone'], ['how to make battery last longer', 'A battery that empties quickly'],
]));
test('settings and pictures', () => asks([
  ['how to turn on dark mode', 'Turning on dark mode'], ['iphone dark mode', 'Dark Mode on an iPhone'], ['σκούρα λειτουργία windows 11', 'Σκούρα λειτουργία στα Windows 11'], ['turn off do not disturb', 'Do Not Disturb'], ['how to use my phone as a hotspot', 'Sharing the internet of your phone'],
  ['how to delete an app', 'Deleting an app'], ['uninstall programs windows 11', 'Uninstalling a program in Windows 11'], ['recover deleted photos', 'Getting deleted photos back'], ['screen mirroring iphone', 'The screen of an iPhone on a TV'], ['second monitor not detected', 'A second screen in Windows 11'], ['split screen windows 11', 'Two windows side by side in Windows 11'],
  ['connect bluetooth headphones to android', 'Bluetooth on Android'], ['print from iphone', 'Printing from an iPhone'], ['share location iphone', 'Sharing where you are from an iPhone'],
]));
test('photos go to the computer that was named, not to a new phone', () => asks([
  ['transfer photos from iphone to pc', 'Photos from an iPhone to a computer'], ['transfer photos from android to pc', 'Files from Android to a computer'], ['πώς περνάω φωτογραφίες από το κινητό στον υπολογιστή', 'Φωτογραφίες από το κινητό στον υπολογιστή'], ['transfer data to new iphone', 'To a new iPhone'],
]));
test('the bare name of a thing, and words that only look like it, get nothing', () => none(['dark mode', 'hotspot', 'what is a hotspot', 'do not disturb', 'dual monitors', 'battery life', 'car battery dying', 'slow cooker', 'slow motion', 'internet archive', 'no internet game', 'free wifi near me', 'storage', 'disk', 'full moon', 'free computer games', 'charge of the light brigade', "car won't start", "tv won't turn on", 'laptop not charging', 'frozen yogurt', 'mac and cheese', 'big mac', 'deleted scenes', 'lost photos', 'restart democracy', 'space', 'no space']));
test('a VPN and an antivirus', () => {
  assert.equal(desk('do i need a vpn').ask, 'What a VPN does, and what not'); assert.equal(desk('χρειάζομαι antivirus').ask, 'Χρειάζεται antivirus στα Windows;');
  for (const q of ['vpn', 'antivirus', 'do i need antivirus on mac']) assert.equal(desk(q), null, q);
  assert.equal(instant('is a vpn worth it', '2026-12-26').kind, 'basic'); assert.equal(instant('free vpn safe', '2026-12-26').ask, 'What a VPN does, and what not');
});
