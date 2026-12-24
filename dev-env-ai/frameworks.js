// Frameworks whose version a request can name: the command that makes a project with that version, and which Python, PHP or Node.js it runs with. Pure functions, no DOM.
// Which one a version runs with, and until when it gets fixes, comes with the daily list from endoflife.date.
/**
 * slug and field: where endoflife.date has it, and what it calls the versions it runs with. of: the tool that these are versions of.
 * runs: what its versions run with where that list does not say it. For Angular from https://angular.dev/reference/versions, which old versions do not change any more.
 * from is the part of the usual command that to(version) takes the place of. A version there is “4.2.*”, the newest release of that line.
 */
const npm = (name, v) => `${name}@${v.replace(/\.\*$/, '')}`;   // npm takes “17” for the newest 17, and some shells would look for files called “17.*”
export const FRAMEWORKS = {
  Django: { slug: 'django', of: 'python', field: 'supportedPythonVersions', from: 'pip install django', to: v => `pip install "django==${v}"` },
  Flask: { from: 'pip install flask', to: v => `pip install "flask==${v}"` },
  Laravel: { slug: 'laravel', of: 'php', field: 'supportedPhpVersions', from: 'laravel/laravel my-app', to: v => `"laravel/laravel:${v}" my-app` },
  Symfony: { slug: 'symfony', from: 'symfony/skeleton my-app', to: v => `"symfony/skeleton:${v}" my-app` },
  Angular: { slug: 'angular', of: 'node', from: '@angular/cli@latest', to: v => npm('@angular/cli', v), runs: { 22: '^22.22.3 || ^24.15.0 || ^26.0.0', 21: '^20.19.0 || ^22.12.0 || ^24.0.0', 20: '^20.19.0 || ^22.12.0 || ^24.0.0', 19: '^18.19.1 || ^20.11.1 || ^22.0.0', 18: '^18.19.1 || ^20.11.1 || ^22.0.0', 17: '^18.13.0 || ^20.9.0', 16: '^16.14.0 || ^18.10.0', 15: '^14.20.0 || ^16.13.0 || ^18.10.0', 14: '^14.15.0 || ^16.10.0', 13: '^12.20.0 || ^14.15.0 || ^16.10.0' } },
  'Next.js': { slug: 'nextjs', from: 'create-next-app@latest', to: v => npm('create-next-app', v) },
};
const TITLE = { python: 'Python', php: 'PHP', node: 'Node.js' }, up = v => v.replace(/\d+$/, x => +x + 1), order = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); return x[0] - y[0] || (x[1] || 0) - (y[1] || 0); };
/** “3.8 - 3.12 (added in 4.2.8)” as “>=3.8,<3.13”. Of several parts the last one counts, because the first of “2.7, 3.4 - 3.5” is another Python. Empty for anything else. */
export function rangeOf(text) { const l = String(text || '').replace(/\([^)]*\)/g, ' ').split(',').map(p => /^\s*(\d+\.\d+)(?:\s*[-–]\s*(\d+\.\d+))?\s*$/.exec(p)).filter(Boolean).at(-1); return l ? `>=${l[1]},<${up(l[2] || l[1])}` : ''; }
/** The answer of endoflife.date as [line, the day its fixes end or null, the range of what it runs with], the newest first. */
export const linesOf = (j, field) => (Array.isArray(j?.result?.releases) ? j.result.releases : []).filter(r => /^\d+(\.\d+)?$/.test(r.name)).map(r => [r.name, /^\d{4}-\d\d-\d\d$/.test(r.eolFrom) ? r.eolFrom : null, field ? rangeOf(r.custom?.[field]) : '']).sort((a, b) => order(b[0], a[0]));
/** The line that a version belongs to: 4.2 for “4.2.8”, and for “5” the newest that begins with 5. */
export const lineOf = (v, lines) => lines.find(([l]) => v === l || v.startsWith(l + '.')) || lines.find(([l]) => l.startsWith(v + '.')) || null;

/**
 * What the versions in a request change. named: [{ name, version }], known: { Django: lines } or null when the list did not load, today: “2026-12-24”.
 * Returns { stacks, need, notes, left }: the stacks with the commands for those versions, what these need as plan() reads it, a line for whatever somebody should know, and the ones that keep the newest version.
 */
export function settle(stacks, named = [], known = null, today = '') {
  const need = new Map(), notes = [], left = [], day = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' }); const out = stacks.map(s => {
    const n = named.find(x => x.name === s.name), f = FRAMEWORKS[s.name]; if (!n) return s; if (!f) { left.push(n); return s; }
    const lines = known?.[s.name] || [], l = lineOf(n.version, lines), title = `${n.name} ${n.version}`; if (f.slug && lines.length && !l) { notes.push(`There is no ${title}. The newest one is ${lines[0][0]}, and the commands take that.`); return s; }
    const v = l && !n.version.startsWith(l[0]) ? n.version : l ? l[0] : n.version.split('.').slice(0, 2).join('.'), range = l?.[2] || f.runs?.[v.split('.')[0]] || ''; if (range) need.set(f.of, { range, from: `${n.name} ${v}` });
    if (l && today && l[1] && l[1] <= today) notes.push(`${n.name} ${l[0]} gets no more security fixes. They ended on ${day(l[1])}.`); if (f.of && !range) notes.push(`Look up which ${TITLE[f.of]} ${title} runs with. The list that this page reads does not say it${known ? '' : ', because it did not load'}.`);
    return { ...s, project: s.project.map(c => (typeof c === 'string' ? c.replace(f.from, () => f.to(`${v}.*`)) : c)) };
  });
  return { stacks: out, need, notes, left };
}
