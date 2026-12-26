import test from 'node:test'; import assert from 'node:assert/strict'; import { whereIn } from '../dev-env-ai/where.js';
const at = t => { const w = whereIn(t); return w && [w.file, w.line, w.name, w.more]; };
test('where: Python names the place last, and its own files do not count', () => {
  const text = 'Traceback (most recent call last):\n  File "/home/me/shop/app.py", line 12, in <module>\n    main()\n  File "/home/me/shop/lib/prices.py", line 3, in total\n    return items[0]\n  File "/usr/lib/python3.12/json/decoder.py", line 337, in decode\nTypeError: x';
  assert.deepEqual(at(text), ['lib/prices.py', 3, 'total', 1]); assert.equal(whereIn(text).path, '/home/me/shop/lib/prices.py');
});
test('where: JavaScript names it first, in Node.js, in the browser and behind a bundler', () => {
  assert.deepEqual(at('Error: x\n    at ServerResponse.setHeader (node:_http_outgoing:652:11)\n    at json (/home/me/api/node_modules/express/lib/response.js:278:15)\n    at getUser (/home/me/api/routes/users.js:22:7)'), ['api/routes/users.js', 22, 'getUser', 0]);
  assert.deepEqual(at("TypeError: x\n    at List (http://localhost:5173/src/List.jsx?t=1712:12:20)\n    at y (http://localhost:5173/node_modules/.vite/deps/chunk.js?v=1:11548:26)"), ['src/List.jsx', 12, 'List', 0]);
  assert.deepEqual(at('Error: x\n    at eval (webpack-internal:///(ssr)/./src/app/page.tsx:15:9)'), ['src/app/page.tsx', 15, '', 0]); assert.deepEqual(at('total@http://localhost:3000/app.js:10:3'), ['app.js', 10, 'total', 0]);
});
test('where: the compilers and the other languages', () => {
  for (const [text, file, line] of [["src/app.ts(3,5): error TS2322: Type 'string' is not", 'src/app.ts', 3], ['src/app.ts:3:5 - error TS2322: x', 'src/app.ts', 3], ['error[E0382]: x\n --> src/main.rs:5:10', 'src/main.rs', 5], ["thread 'main' panicked at src/main.rs:8:5:", 'src/main.rs', 8],
    ['main.main()\n\t/home/me/app/main.go:9 +0x1d', 'app/main.go', 9], ['PHP Fatal error:  Uncaught Error: x in /srv/html/index.php:5', 'srv/html/index.php', 5], ['Parse error: x in index.php on line 5', 'index.php', 5], ["app.rb:5:in `total': x (NoMethodError)", 'app.rb', 5], ['main.c:5:10: fatal error: foo.h: No such file', 'main.c', 5],
    ['   at Shop.Cart.Total(List`1 items) in C:\\work\\shop\\Cart.cs:line 14', 'work/shop/Cart.cs', 14], ['Makefile:2: *** missing separator.  Stop.', 'Makefile', 2], ['#0      _CartState.build (package:my_app/cart.dart:33:12)', 'lib/cart.dart', 33],
    ['\tat java.base/java.util.Objects.requireNonNull(Objects.java:233)\n\tat com.example.shop.Cart.total(Cart.java:21)', 'Cart.java', 21]]) { const w = whereIn(text); assert.deepEqual([w?.file.replace(/^C:\//, ''), w?.line], [file, line], text); }
});
test('where: nothing is invented when the text names no place of one’s own', () => { for (const t of ['', 'Error: x', 'nothing here at 10:30', 'GET http://localhost:3000/app.js:10 404', '    at async Promise.all (index 0)', '    at x (/a/node_modules/b/c.js:1:1)', '  File "<stdin>", line 1, in <module>']) assert.equal(whereIn(t), null, t); });
