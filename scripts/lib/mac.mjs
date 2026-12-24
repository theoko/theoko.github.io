// A Mac of GitHub Actions as an empty computer: what GitHub put on it goes away, and the path is the one of a new terminal.
/** Takes away every package of Homebrew, and moves the programs and the Javas that came another way out of sight. */
export const EMPTY = 'brew uninstall --cask --force $(brew list --cask) 2>&1; brew uninstall --formula --force --ignore-dependencies $(brew list --formula) 2>&1; sudo mkdir -p /usr/local/before && sudo mv /usr/local/bin/* /usr/local/before/; sudo mv /Library/Java/JavaVirtualMachines/* /usr/local/before/; ls /opt/homebrew/bin /usr/local/bin; df -h / | tail -n 1';
/** The last folder comes from a file that LaTeX puts into /etc/paths.d. */
export const FRESH = '/opt/homebrew/bin:/opt/homebrew/sbin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:/Library/TeX/texbin';
/** GitHub sends the global packages of npm to a folder of its own and names a Java of its own, which no empty computer does. */
export const own = () => { for (const k of Object.keys(process.env)) if (/^npm_config_prefix$|^JAVA_HOME/i.test(k)) delete process.env[k]; };
export const QUIET = { HOMEBREW_NO_AUTO_UPDATE: '1', HOMEBREW_NO_INSTALL_CLEANUP: '1', HOMEBREW_NO_ENV_HINTS: '1' };
