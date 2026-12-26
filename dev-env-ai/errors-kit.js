// What the lists of errors share: how a step says its command or its lines of code. Pure functions, no DOM.

export const all = c => ({ mac: c, win: c, linux: c });
export const unix = (c, win) => ({ mac: c, linux: c, win });
/** Lines that belong into a file of the project, not into the terminal. */
export const code = c => ({ code: c });
/** Signs that mean something to a terminal never come from a message into a command, and no word that a program would take for an option. */
export const safe = s => String(s).replace(/[^\w@./:+-]/g, '').replace(/^-+/, '');
/** A name from the message for a command, or the other word when the terminal could read it in another way. */
export const named = (s, other) => (s && safe(s) === s ? s : other);
/** The same for a line of code, where only a plain name may stand. */
export const plainName = (s, other) => (/^[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*$/.test(s || '') ? s : other);
/** The package that an import belongs to: "@scope/thing/lib" is in "@scope/thing". */
export const packageOf = s => String(s).split('/').slice(0, s[0] === '@' ? 2 : 1).join('/');
export const VENV = unix('python3 -m venv .venv\nsource .venv/bin/activate', 'python -m venv .venv\n.venv\\Scripts\\Activate.ps1');
export const python = c => unix(`python3 ${c}`, `python ${c}`);
export const curl = c => unix(`curl ${c}`, `curl.exe ${c}`);
