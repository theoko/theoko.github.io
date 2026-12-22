// Package names that carry a version, such as postgresql@17 or dotnet-sdk-10.0, checked against the days on which support ends. Pure functions.

const FIELDS = ['brew', 'winget', 'apt', 'snap', 'dnf', 'pac'];
/** The last number in a package name: 3.14 for Python.Python.3.14, 21 for openjdk-21-jdk. */
export const pin = name => /(\d+(?:\.\d+)?)(?!.*\d)/.exec(name)?.[1] || '';

/** The names whose version gets no more fixes on `day`. lines: { tool id: [[line, end of support, latest]] }. A number that is no line of the tool, like the 3 of sqlite3, says nothing. */
export function ended(tools, lines, day) {
  const out = [];
  for (const t of tools) for (const field of FIELDS) for (const name of (t[field] || '').split(' ')) {
    const v = pin(name), mine = v ? (lines[t.id] || []).filter(([l]) => l === v || l.startsWith(v + '.') || v.startsWith(l + '.')) : []; if (!mine.length || mine.some(([, end]) => !end || end > day)) continue;
    out.push({ id: t.id, field, name, end: mine.map(x => x[1]).sort().at(-1) });
  }
  return out;
}
