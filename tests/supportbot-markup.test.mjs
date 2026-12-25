// supportbot: documentation that is not Markdown. The made-up docs are about a coat rack.
import test from 'node:test'; import assert from 'node:assert/strict';
import { MARKUP, adoc, asMarkdown, notebook, rst } from '../supportbot/markup.js'; import { sections } from '../supportbot/docs.js'; import { Finder } from '../supportbot/find.js'; import { PAGE, choose, load, pageOf, repoOf } from '../supportbot/repo.js'; import { documents, read } from '../supportbot/own.js'; import { asker } from '../supportbot/ask.js';

const RST = `:orphan:

.. _rack:

==========
Coat rack
==========

.. module:: rack
   :synopsis: Coats and tickets.

|name| hangs coats. It needs \`Lantern\`_ or \`the paper kit <https://example.org/kit>\`_. See :doc:\`/start\` and
:ref:\`the opening hours <hours>\`, or :ref:\`lost-tickets\`.

.. |name| replace:: The **rack**
.. _Lantern: https://example.org/lantern
.. This is a comment
   that nobody reads.

Quickstart
==========

A minimal rack looks like this::

    from rack import Rack

    rack = Rack(hooks=40)

      indented = True

That is all\\ .

.. code-block:: python
    :linenos:
    :emphasize-lines: 2

    rack.hang("coat")   # one hook
    rack.open()

.. tabs::

   .. group-tab:: macOS/Linux

      .. code-block:: text

         $ rack run

   .. group-tab:: Windows

      .. code-block:: text

         > rack run

.. admonition:: Lost the ticket?

   Ask at the door.

.. note::

   Umbrellas have their own stand.

.. versionchanged:: 2.0
   Hooks are counted from one.

Settings
--------

.. setting:: HOOKS

\`\`HOOKS\`\`
~~~~~~~~~

Default: \`\`40\`\`

How many coats fit. A value of \`\`0\`\` closes the rack.

API
===

.. autoclass:: Rack
   :members:

.. class:: Ticket(number, *, colour="red")

   A paper ticket.

   :param number: The number on it.
   :type number: int
   :param str colour: Its colour, see
       :attr:\`Ticket.colour\`.
   :returns: a ticket
   :raises ValueError: when the number is taken

   .. method:: tear()
               tear(half)

      Tears it in two. Calls :meth:\`~rack.Ticket.close\`.

   .. versionadded:: 1.4

After the class.

>>> Ticket(3).number
3

- one
- two
  goes on

  * nested

    more of it

1. first
2. second

hook
   Where a coat hangs.
stand : place
   Where an umbrella stands.

=========  =====
Day        Opens
=========  =====
Friday     21:00
Saturday   22:00
           (summer 23:00)
=========  =====

+-------+--------+
| Size  | Price  |
+=======+========+
| small | 1 euro |
+-------+--------+

.. list-table:: Prices
   :header-rows: 1

   * - Coat
     - Price
   * - Fur
     - 3 euro

.. csv-table::
   :header: "a", "b"

   "Hat, straw", 1
   Scarf, 2

.. toctree::
   :maxdepth: 2

   start

.. [1] A footnote.

Lost tickets [1]_
-----------------

* A point::

    code in a point

  after it
`;
const ADOC = `= Coat rack
A. Writer <a@example.org>
v1.0, 2026
:toc:
:hooks: 40
:url-kit: https://example.org/kit

The *rack* holds {hooks} coats. Get the {url-kit}[paper kit], read <<lost,Lost tickets>> or xref:start.adoc#first[the start].
Use \`+rack.open()+\` and +rack.close()+, or press kbd:[Ctrl+O].

// a comment
////
a long comment
////

== Quickstart

.A first rack
[source,java]
----
var rack = new Rack(40); // <1>
rack.open();             // <2>
include::Rack.java[tag=x]
----
<1> Forty hooks.
<2> Opens the doors.

NOTE: Umbrellas have their own stand.

[WARNING]
====
Fur is heavy.

Hang it low.
====

[tabs]
======
Java::
+
[source,java,indent=0]
----
rack.hang("coat");
----
======

=== Points

* one
* two
goes on
** nested
. first
. second

hook:: Where a coat hangs.
stand::
  Where an umbrella stands.

|===
|Day |Opens

|Friday
|21:00

|Saturday
|22:00
|===

[cols="1,1"]
|===
|Coat |Price
|Fur |3 euro
|===

[[lost]]
== Lost tickets

....
$ rack find 3
....

 literal line

Ask _at the door_ +
or write.
`;
const plain = md => sections([['x.md', md]]).map(s => [s.heading, ...s.blocks.map(b => `${b.kind === 'code' ? `<${b.lang}> ` : b.kind === 'li' ? '- ' : ''}${b.text}`)].join('\n')).join('\n\n'), at = (l, h) => l.find(s => s.heading === h), has = (s, ...l) => { for (const x of l) assert.ok(s.includes(x), `${JSON.stringify(x)} is not in\n${s}`); }, not = (s, ...l) => { for (const x of l) assert.ok(!s.includes(x), `${JSON.stringify(x)} is in\n${s}`); };
test('reStructuredText: headings by the order of their signs, text without marks, and what is only for the builder is left out', () => {
  const md = rst(RST), l = sections([['rack.rst', md]]), t = plain(md); assert.equal(l[0].title, 'Coat rack'); assert.deepEqual([at(l, 'Quickstart').level, at(l, 'Settings').level, at(l, 'Lost tickets').level], [2, 3, 3]);
  has(l[0].blocks[0].text, 'The rack hangs coats. It needs Lantern or the paper kit. See start and the opening hours, or lost tickets.'); has(t, 'That is all.', 'Default: `40`', 'Note: Umbrellas have their own stand.', 'Changed in version 2.0: Hooks are counted from one.', 'Lost the ticket?\nAsk at the door.', 'macOS/Linux:', 'A footnote.'); not(t, 'orphan', 'synopsis', 'nobody reads', 'toctree', 'maxdepth', 'emphasize', '::', '|name|', ':doc:', '[1]_', 'header-rows');
});
test('reStructuredText: code keeps its language and its indentation', () => {
  const c = sections([['x', rst(RST)]]).flatMap(s => s.blocks).filter(b => b.kind === 'code'); assert.deepEqual(c.map(b => b.lang), ['', 'python', '', '', 'python', '']); assert.equal(c[0].text, 'from rack import Rack\n\nrack = Rack(hooks=40)\n\n  indented = True'); assert.equal(c[1].text, 'rack.hang("coat")   # one hook\nrack.open()'); assert.equal(c[4].text, '>>> Ticket(3).number\n3'); assert.equal(c[5].text, 'code in a point');
});
test('reStructuredText: a documented function is a section, and what follows belongs to the one above again', () => {
  const l = sections([['x.rst', rst(RST)]]), i = l.findIndex(s => s.heading.startsWith('`Ticket(')); assert.equal(l[i].heading, '`Ticket(number, *, colour="red")`'); assert.equal(l[i].id, 'api'); has(l[i].blocks.map(b => b.text).join('\n'), '`number`: The number on it.', '`colour`: Its colour, see `Ticket.colour`.', 'Returns: a ticket', 'Raises `ValueError`: when the number is taken'); not(l[i].blocks.map(b => b.text).join('\n'), 'int');
  assert.equal(l[i + 1].heading, '`tear()`, `tear(half)`'); assert.equal(l[i + 1].blocks[0].text, 'Tears it in two. Calls `close()`.'); assert.equal(l[i + 2].heading, l[i].heading); assert.equal(l[i + 2].blocks[0].text, 'New in version 1.4.'); assert.equal(l[i + 3].heading, 'API'); assert.equal(l[i + 3].blocks[0].text, 'After the class.');
});
test('reStructuredText: lists and four kinds of tables', () => {
  has(plain(rst(RST)), '- one\n- two goes on\n- nested\nmore of it\n- first\n- second', '- hook: Where a coat hangs.', '- Friday · 21:00\n- Saturday · 22:00 (summer 23:00)', '- Size · Price\n- small · 1 euro', '- Coat · Price\n- Fur · 3 euro', '- Hat, straw · 1\n- Scarf · 2');
  assert.deepEqual(sections([['a.rst', rst('Only text, `` a``.\n')]]).length, 1); assert.equal(rst('').trim(), ''); assert.match(rst('# not a heading'), /^\u200b# not/); assert.match(rst('T\n==\n\nA <b> tag'), /&lt;b>/); assert.doesNotThrow(() => rst('.. \n..\n.. x::\n::\n=\n==\n===\n+-+\n`'));
});
test('AsciiDoc: headings, code, lists, tables, notes and references', () => {
  const l = sections([['rack.adoc', adoc(ADOC)]]), t = plain(adoc(ADOC)); assert.deepEqual(l.map(s => [s.heading, s.level]), [['Coat rack', 1], ['Quickstart', 2], ['Points', 3], ['Lost tickets', 2]]);
  assert.equal(l[0].blocks[0].text, 'The rack holds 40 coats. Get the paper kit, read Lost tickets or the start. Use `rack.open()` and `rack.close()`, or press Ctrl+O.'); has(t, '<java> var rack = new Rack(40);\nrack.open();', '- Forty hooks.\n- Opens the doors.', 'Note: Umbrellas have their own stand.', 'Warning: Fur is heavy.\nHang it low.', '<java> rack.hang("coat");', '- two goes on\n- nested', '- stand: Where an umbrella stands.', '- Day · Opens\n- Friday · 21:00\n- Saturday · 22:00', '- Coat · Price\n- Fur · 3 euro', '<> $ rack find 3', 'Ask at the door or write.'); not(t, 'example.org', 'comment', ':toc:', 'include::', '====', '[[', '|===');
});
test('a notebook: its text and its code, not its results', () => {
  const n = JSON.stringify({ metadata: { language_info: { name: 'python' } }, cells: [{ cell_type: 'markdown', source: ['# Coats\n', '\n', 'How many fit.'] }, { cell_type: 'code', source: 'rack.count()', outputs: [{ text: 'forty-two' }] }, { cell_type: 'raw', source: 'x' }, { cell_type: 'code', source: '%%bash\nls' }] }), t = plain(notebook(n)); assert.equal(t, 'Coats\nHow many fit.\n<python> rack.count()\n<bash> %%bash\nls'); assert.equal(notebook('{'), ''); assert.equal(asMarkdown('a.md', '*x*'), '*x*'); assert.ok(MARKUP.test('a/b.RST') && !MARKUP.test('a.md') && PAGE.test('a.adoc'));
});
test('a repository without Markdown is read, .txt only beside the settings of Sphinx, notebooks last, and change logs not at all', async () => {
  const blob = path => ({ type: 'blob', path, size: 9 }), tree = ['docs/a.ipynb', 'docs/deep/er/b.rst', 'docs/index.rst', 'CHANGES.rst', 'NEWS.rst', 'news.d/1.rst', 'notes.txt', 'README.rst', 'src/x.py'].map(blob); assert.deepEqual(choose(tree).files, ['README.rst', 'docs/index.rst', 'docs/deep/er/b.rst', 'docs/a.ipynb']);
  assert.deepEqual(choose([...tree, ...['docs/conf.py', 'docs/ref/x.txt', 'docs/requirements.txt'].map(blob)], 'docs').files, ['docs/index.rst', 'docs/ref/x.txt', 'docs/deep/er/b.rst', 'docs/a.ipynb']); assert.equal(pageOf('ref/x.txt', 'Hooks\n=====\n')[1], '# Hooks\n');
  const ok = b => ({ ok: true, status: 200, json: async () => b, text: async () => b }), get = async u => ok(u.includes('api.github') ? { tree: [blob('docs/rack.rst')] } : RST), r = await load(repoOf('paper/lantern'), { get }), f = new Finder(sections(r.pages), []); assert.equal(f.search('raise when the number is taken', 1)[0].section.heading, '`Ticket(number, *, colour="red")`');
  assert.match(await asker({ first: async () => ({ pages: [], code: {} }), get }).run('ask_the_docs', { question: 'how do I tear a ticket in two', docs: 'paper/lantern' }), /Tears it in two/);
});
test('files of your own in these formats', async () => {
  const b = s => new TextEncoder().encode(s); assert.deepEqual(documents(['a.rst', 'b.adoc', 'c.ipynb', 'd.py'].map(path => ({ path, size: 1 }))).files.map(f => f.path), ['a.rst', 'b.adoc', 'c.ipynb']); assert.equal((await read('rack.rst', b(RST)))[0].title, 'Coat rack'); assert.equal((await read('rack.adoc', b(ADOC))).at(-1).heading, 'Lost tickets'); assert.ok((await read('rack.txt', b(RST))).some(s => s.heading === 'Quickstart')); assert.equal((await read('plain.txt', b('Only words here.')))[0].blocks[0].text, 'Only words here.');
});
