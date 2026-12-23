// Tools that an assistant such as Claude can call: how one is described, and how its arguments are checked. No DOM and no network.
/** A request that the assistant can correct. Everything else that goes wrong is a fault of the server. */
export class AskError extends Error {}

export const text = (description, more = {}) => ({ type: 'string', minLength: 1, maxLength: 300, description, ...more }), whole = (description, minimum, maximum, def) => ({ type: 'integer', minimum, maximum, default: def, description });
export const day = d => text(d, { pattern: '^\\d{4}-\\d{2}-\\d{2}$', format: 'date' }), yes = (description, def = false) => ({ type: 'boolean', default: def, description });
export const texts = (description, maxItems, { minItems = 0, maxLength = 120, ...items } = {}) => ({ type: 'array', minItems, maxItems, description, items: { type: 'string', minLength: 1, maxLength, ...items } });
/** Every tool here only reads. `open` says that it asks other sites, which can answer differently the next time. */
export const tool = (name, title, description, properties, required = [], open = false) => ({ name, title, description, inputSchema: { type: 'object', properties, required, additionalProperties: false }, annotations: { title, readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: open } });

const real = v => !Number.isNaN(Date.parse(v)) && new Date(v + 'T00:00Z').toISOString().slice(0, 10) === v;
function words(k, v, p) {
  if (typeof v !== 'string') throw new AskError(`${k} must be text.`); const s = v.trim(); if (!s || s.length > p.maxLength) throw new AskError(`${k} must have 1 to ${p.maxLength} characters.`);
  if (p.format === 'date' && (!new RegExp(p.pattern).test(s) || !real(s))) throw new AskError(`${k} must be a real day written as YYYY-MM-DD.`); if (p.pattern && !new RegExp(p.pattern).test(s)) throw new AskError(`${k} has another form: ${p.description}.`);
  if (p.enum && !p.enum.includes(s)) throw new AskError(`${k} is one of ${p.enum.join(', ')}.`); return s;
}
/** The arguments with defaults filled in, or an AskError that says what to change. */
export function check(tools, name, args = {}) {
  const S = tools.find(x => x.name === name).inputSchema, out = {}; if (!args || typeof args !== 'object' || Array.isArray(args)) throw new AskError('The arguments must be an object.');
  for (const k of Object.keys(args)) if (!Object.hasOwn(S.properties, k)) throw new AskError(`${name} has no argument "${k.slice(0, 40)}". It takes ${Object.keys(S.properties).join(', ') || 'none'}.`);
  for (const [k, p] of Object.entries(S.properties)) {
    const v = args[k], q = `"${k}"`; if (v == null || v === '') { if (S.required.includes(k)) throw new AskError(`${name} needs "${k}": ${p.description}.`); if (p.default !== undefined) out[k] = p.default; continue; }
    if (p.type === 'string') out[k] = words(q, v, p);
    else if (p.type === 'integer') { if (!Number.isInteger(v)) throw new AskError(`${q} must be a whole number.`); if (v < p.minimum || v > p.maximum) throw new AskError(`${q} must be from ${p.minimum} to ${p.maximum}.`); out[k] = v; }
    else if (p.type === 'array') { if (!Array.isArray(v)) throw new AskError(`${q} must be a list of texts.`); const l = [...new Set(v.map(x => words(`Each of ${q}`, x, p.items)))]; if (l.length < p.minItems || l.length > p.maxItems) throw new AskError(`${q} takes ${p.minItems} to ${p.maxItems} texts.`); out[k] = l; }
    else { if (typeof v !== 'boolean') throw new AskError(`${q} must be true or false.`); out[k] = v; }
  }
  return out;
}
