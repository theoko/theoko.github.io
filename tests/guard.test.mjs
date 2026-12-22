import test from 'node:test'; import assert from 'node:assert/strict';
import { checkUrl, isPrivateAddress } from '../argus/guard.js';
test('refuses addresses that are not on the public web, however they are written', () => {
  for (const u of ['http://127.0.0.1', 'http://2130706433/', 'http://0x7f.1', 'http://0177.0.0.1', 'http://１２７.０.０.１', 'http://[::1]', 'http://[::ffff:10.0.0.1]', 'http://[64:ff9b::a00:1]', 'http://[fd00::1]', 'http://[fe80::1]', 'http://169.254.169.254/latest', 'http://172.31.0.1', 'http://100.64.1.1', 'http://0.0.0.0', 'http://224.0.0.1', 'http://localhost.', 'http://foo.internal', 'http://router', 'http://10.0.0.1.nip.io', 'http://localtest.me']) assert.equal(checkUrl(u).error, 'blocked_host', u);
  for (const u of ['ftp://a.com', 'file:///etc/passwd', 'javascript:1', 'data:,x']) assert.equal(checkUrl(u).error, 'bad_scheme', u);
  for (const u of ['http://u:p@example.org', 'nonsense', '']) assert.equal(checkUrl(u).error, 'bad_url', u);
});
test('lets public addresses through, including the neighbors of private ranges', () => {
  for (const u of ['https://example.org/a?b=1', 'http://8.8.8.8', 'https://172.32.0.1', 'https://172.15.0.1', 'https://100.128.0.1', 'https://11.0.0.1', 'https://192.169.0.1', 'https://[2606:4700::1111]']) assert.equal(checkUrl(u).ok, true, u);
  assert.equal(isPrivateAddress('1.1.1.1'), false); assert.equal(isPrivateAddress('not an address'), true);
});
