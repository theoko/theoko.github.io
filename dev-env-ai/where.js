// Finds the place in somebody's own code that an error names: the file, the line and the function. The lines of packages and of the language itself do not count. Pure functions, no DOM.

/** Folders and names that are not the person's own code. */
const FOREIGN = /(?:^|[/\\])(?:node_modules|site-packages|dist-packages|vendor|gems|\.cargo|\.rustup|rustc|\.pub-cache|\.gradle|\.m2|venv|\.venv|virtualenvs|python3(?:\.\d+)?|Python3\d+[/\\]Lib|usr[/\\]lib|lib[/\\]ruby|go[/\\]src[/\\]\w+|pkg[/\\]mod)[/\\]|^(?:node:|internal\/|<|\[)|^\/rustc\//i;
const FOREIGN_CLASS = /^(?:java|javax|jdk|sun|com\.sun|jakarta|kotlin|kotlinx|scala|android|androidx|dalvik|org\.(?:springframework|apache|hibernate|junit|eclipse|gradle|postgresql|slf4j)|io\.(?:netty|micrometer)|com\.(?:google|fasterxml|mysql|zaxxer|android)|reactor|System|Microsoft|Newtonsoft|Npgsql)\./;

/** One entry for each way to write a place: the pattern, how the parts are read, and whether the last one counts, as in Python, or the first one. */
const WAYS = [
  { re: /^\s*File "([^"\n]+)", line (\d+)(?:, in ([^\n]+))?/, last: true },
  { re: /^\s*at (.+?) in ([^\n]+?):line (\d+)/, read: m => [m[2], m[3], 0, m[1].replace(/\(.*$/, '')], foreign: m => FOREIGN_CLASS.test(m[1]) },
  { re: /^\s*at (?:[\w.]+\/\/?)?([\w.$<>]+)\((\w+\.(?:java|kt|scala|groovy)):(\d+)\)/, read: m => [m[2], m[3], 0, m[1].split('.').slice(-2).join('.')], foreign: m => FOREIGN_CLASS.test(m[1]) },
  { re: /^\s*(?:at )?(?:async )?(?:(?:new )?([^\s(@][^(@\n]*?) \(|([^\s@(]*)@)?((?:file:\/\/|https?:\/\/[^\s/)]+|webpack(?:-internal)?:\/\/\/?)?(?:\([\w-]+\)\/)?(?:[A-Za-z]:)?[^\s():?]+\.(?:[cm]?[jt]sx?|vue|svelte|astro))(?:\?[^\s:)]*)?:(\d+):(\d+)\)?\s*$/, read: m => [m[3].replace(/^(?:file:\/\/|https?:\/\/[^\s/)]+\/?|webpack(?:-internal)?:\/\/\/?)/, '').replace(/^\([\w-]+\)\//, ''), m[4], m[5], (m[1] || m[2] || '').replace(/^(?:Object|Module|Array)\.(?=<|\w+$)/, '')] },
  { re: /^([^\s()]+\.[cm]?tsx?)\((\d+),(\d+)\): error/ },
  { re: /^\s*(?:ERROR in )?([^\s:]+\.(?:[cm]?[jt]sx?|vue|svelte|java|kt|c|cc|cpp|cxx|h|hpp|m|mm|swift|dart)):(\d+)(?::(\d+))?(?:: (?:fatal )?error| - error)/ },
  { re: /^((?:[A-Za-z]:)?[^\s:]+\.[cm]?[jt]sx?):(\d+)\s*$/ },
  { re: /^e: (?:file:\/\/)?([^\s:]+\.kts?):(\d+):(\d+)/ },
  { re: /^\s*--> ([^\s:]+\.rs):(\d+):(\d+)/ },
  { re: /panicked at (?:'[^\n]*', )?([^\s:']+\.rs):(\d+):(\d+)/ },
  { re: /^\s*([^\s:]+\.go):(\d+)(?::(\d+))?(?: \+0x|:|\s*$)/ },
  { re: /(?:\bin |#\d+ )((?:[A-Za-z]:)?[^\s:(]+\.php)(?: on line |:|\()(\d+)/ },
  { re: /^\s*(?:from |\d+: from )?((?:[A-Za-z]:)?[^\s:]+\.(?:rb|rake)):(\d+):in [`'](?:block in )?([^'\n]+)'/, read: m => [m[1], m[2], 0, m[3]] },
  { re: /\((package:[^/\s]+\/[^:)\s]+):(\d+):(\d+)\)/, read: m => [m[1].replace(/^package:[^/]+\//, 'lib/'), m[2], m[3], ''], foreign: m => /^package:(?:flutter|flutter_test|provider|riverpod|bloc|http|dio|async|stack_trace)\//.test(m[1]) },
  { re: /^(\S*[Mm]akefile):(\d+): \*\*\*/ },
];
const DULL = /^(?:<module>|[\w.]*<anonymous>|anonymous|eval|<main>|<top \(required\)>|top \(required\)|main)$/;
/** The last parts of a long path, which are the ones that somebody knows. */
const shorter = f => { const p = f.replace(/\\/g, '/').replace(/^\.\//, '').split('/').filter(Boolean); const at = p.findIndex(x => /^(?:src|app|lib|pages|components|tests?|cmd|internal|server|client)$/.test(x)); return (at > 0 && p.length - at <= 5 ? p.slice(at) : p.slice(-3)).join('/'); };

/** { file, line, column, name, path, more }: the place that is closest to the error, and how many other places of one's own are named. null when the text names none. */
export function whereIn(text) {
  const own = [];
  for (const line of String(text).replace(/\x1b\[[0-9;]*[A-Za-z]/g, '').replace(/\r/g, '').split('\n').slice(0, 5000)) {
    if (line.length > 1000) continue;
    for (const w of WAYS) {
      const m = w.re.exec(line); if (!m) continue; const [path, at, column, name] = w.read ? w.read(m) : [m[1], m[2], /^\d+$/.test(m[3] || '') ? m[3] : 0, /^\d*$/.test(m[3] || '') ? '' : m[3]];
      if (!w.foreign?.(m) && !FOREIGN.test(path)) own.push({ file: shorter(path), path, line: +at, column: +column || 0, name: DULL.test((name || '').trim()) ? '' : (name || '').trim().slice(0, 60), last: Boolean(w.last) }); break;
    }
  }
  if (!own.length) return null; const pick = own[0].last ? own.filter(x => x.last).at(-1) : own[0], { last, ...place } = pick;
  return { ...place, more: new Set(own.map(x => `${x.path}:${x.line}`)).size - 1 };
}
