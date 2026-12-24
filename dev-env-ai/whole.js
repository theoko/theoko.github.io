// Tools that come in several packages. The first program of one can be on a computer while the rest is not: Ubuntu brings a Python that cannot make an environment, and `apt install nodejs` leaves npm out.
// Each condition is true when the parts that the plan counts on are there. Arch puts cpanm into a folder that a terminal finds only after the next login. No pipes: with "set -o pipefail" a grep that has seen enough would make them fail.
const there = (...programs) => programs.map(p => `command -v ${p} >/dev/null 2>&1`).join(' && '), runs = c => `${c} >/dev/null 2>&1`, LINUX = ['linux', 'fedora', 'arch'], on = (systems, c) => Object.fromEntries(systems.map(s => [s, c]));
const PARTS = {
  python: on(['linux'], runs("python3 -c 'import ensurepip'")), node: on(LINUX, there('node', 'npm')), java: { ...on(LINUX, there('javac')), win: '(Get-Command javac -CommandType Application -ErrorAction SilentlyContinue)' }, cpp: on(LINUX, there('cc', 'c++', 'make')), perl: { ...on(['mac', 'linux', 'fedora'], there('perl', 'cpanm')), arch: `${there('perl')} && { ${there('cpanm')} || [ -x /usr/bin/vendor_perl/cpanm ]; }` },
  php: on(['linux', 'fedora'], runs("php -r 'mb_strlen(1); new DOMDocument; class_exists(PDO::class) || exit(1);'")), ruby: on(LINUX, `${there('bundle')} && ${runs('ruby -rmkmf -e 1')}`), haskell: on(['mac', ...LINUX], there('ghc', 'cabal')), lua: on(['mac', ...LINUX], there('lua', 'luarocks')),
};
/** The condition of a shell that says a tool is there with all its parts, or nothing when its first program says enough. */
export const whole = (id, os) => PARTS[id]?.[os] || '';
