// Tells which kind of configuration file a text is, and when a sentence asks to have one explained. Small, because the page needs it at every key. The explaining is in file-tell.js.
const WORD = 'FROM|ARG|ENV|RUN|CMD|COPY|ADD|WORKDIR|EXPOSE|ENTRYPOINT|VOLUME|USER|LABEL|HEALTHCHECK|SHELL|STOPSIGNAL|ONBUILD|MAINTAINER';
const PATHS = [[/(?:^|\/)(?:(?:Dockerfile|Containerfile)(?:[.-][^/]*)?|[^/]+\.Dockerfile)$/i, 'docker'], [/(?:^|\/)(?:docker-)?compose(?:[.-][^/]*)?\.ya?ml$/i, 'compose'], [/(?:^|\/)\.github\/workflows\/[^/]+\.ya?ml$/i, 'flow']];
/** The kind that the name of a file says: "docker", "compose", "flow", or nothing. */
export const kindOfPath = path => PATHS.find(([re]) => re.test(path))?.[1] || '';
/** "docker" for a Dockerfile, "compose" for a file of Docker Compose, "flow" for a workflow of GitHub Actions, or nothing. name: the name of the file, when there is one. */
export function fileKind(text, name = '') {
  const s = String(text).replace(/^\uFEFF/, ''), by = kindOfPath(name); if (!s.trim()) return ''; if (by === 'docker' || by === 'flow') return by;
  const lines = s.split(/\r\n|\r|\n/).filter(l => l.trim() && !/^\s*#/.test(l)), top = k => new RegExp(`^(?:${k}|"${k}"|'${k}')\\s*:`, 'm').test(s); if (!lines.length) return '';
  if (top('jobs') && (top('on') || /^\s+(?:-\s+)?(?:runs-on|steps|uses)\s*:/m.test(s))) return 'flow'; if (top('services') && /^\s+(?:image|build|ports|environment|volumes|depends_on|command|extends)\s*:/m.test(s)) return 'compose'; if (by) return by; if (top('on') && /^\s*-?\s*runs-on\s*:/m.test(s)) return 'flow';
  if (/^[\w.-]+:\s*$/.test(lines[0]) && lines.length > 2 && /^\s+(?:image|build)\s*:/m.test(s) && /^\s+(?:ports|environment|volumes|links|depends_on|restart)\s*:/m.test(s) && !/^\s*(?:apiVersion|kind)\s*:/m.test(s) && lines.every(l => /^[\w.-]+:|^\s+/.test(l))) return 'compose';
  // The words of a Dockerfile stand in capitals. FROM alone could be anything, so its line has to name an image and nothing else.
  const first = new RegExp(`^\\s*(${WORD})\\s+\\S`).exec(lines[0])?.[1], from = lines.some(l => /^\s*FROM\s+(?:--\S+\s+)?[\w$][^\s,;()]*(?:\s+as\s+[\w.-]+)?\s*$/i.test(l)); if (first && from && /^(?:FROM|ARG)$/.test(first)) return 'docker';
  const said = lines.map(l => new RegExp(`^(${WORD})\\s+\\S`).exec(l)?.[1]).filter(Boolean); if (first && new Set(said).size > 1 && said.some(w => /^(?:RUN|CMD|COPY|WORKDIR|EXPOSE|ENTRYPOINT)$/.test(w))) return 'docker';
  return /^\s*from\s+[\w./:-]+\s*$/.test(lines[0]) && lines.length > 1 && lines.slice(1).filter(l => /^\s*(?:run|copy|cmd|workdir|expose|env|entrypoint)\s+\S/.test(l)).length > 1 ? 'docker' : '';
}
const NOUN = [[/docker[\s-]?files?|container[\s-]?files?/iu, 'docker'], [/(?:docker[\s-]?)?compose(?:\.ya?ml|[\s-]files?| αρχείο)?|αρχείο (?:docker[\s-]?)?compose/iu, 'compose'], [/(?:github )?(?:actions? )?workflows?(?: files?|\.ya?ml)?|github actions?(?: files?| ya?ml)?|(?:αρχείο|ροή|workflow) (?:του |των )?github actions?/iu, 'flow']];
const EXPLAIN = /^(?:(?:can|could) you |please |μπορείς να (?:μου )?)?(?:explain|understand|read|check|review|look (?:at|over|through)|improve|fix|audit|lint|validate|analy[sz]e|debug|go through|εξήγησ\p{L}*|εξηγήσ\p{L}*|διάβασ\p{L}*|διαβάσ\p{L}*|έλεγξ\p{L}*|ελέγξ\p{L}*|κοίτα\p{L}*|κοιτάξ\p{L}*|δες|διόρθωσ\p{L}*|διορθώσ\p{L}*|βελτίωσ\p{L}*|βελτιώσ\p{L}*)(?!\p{L})(?: μου)?|what(?:'s| is| does)? .*(?:wrong|mean|do(?:es)?|bad|line|worth changing|improve|happens)|^(?:is|are) (?:my|this|the) .*(?:ok(?:ay)?|good|right|safe|correct|valid|fine)|τι (?:κάνει|λέει|σημαίνει|λάθος|φταίει|έχει λάθος|δεν πάει καλά)|(?:είναι )?(?:σωστό|εντάξει|καλό|ασφαλές)(?!\p{L})/iu;
/** The kind of file that a sentence wants explained: “explain my Dockerfile”, «τι κάνει αυτό το docker compose». A question what such a file is at all, or how to write one, is none. */
export function asksFile(q) {
  const s = q.trim(); if (!s || s.length > 160 || /\n/.test(s) || !EXPLAIN.test(s) || /\b(?:write|create|make|generate|what is an?|what are|how (?:do|to|can)|difference|vs)\b|(?<!\p{L})(?:φτιάξ\p{L}*|γράψ\p{L}*|πώς|πως|διαφορά|τι είναι)(?!\p{L})/iu.test(s)) return '';
  if (/\bdocker[ -]compose (?:up|down|build|run|exec|logs|ps|pull|restart|stop|start|config)\b|`/i.test(s)) return ''; const own = /(?<!\p{L})(?:my|this|the|our|your|a|an|files?|line|αυτό|αυτή|το|του|ένα|αρχείο|μου|γραμμή)(?!\p{L})/iu.test(s) || /^\S+ \S+$/.test(s); const hit = NOUN.find(([re]) => new RegExp(`(?<![\\p{L}\\p{N}./-])(?:${re.source})(?![\\p{L}\\p{N}-])`, 'iu').test(s)); return hit && own ? hit[1] : '';
}
