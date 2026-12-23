// The Model Context Protocol over standard input and output, for programs that run with Node.js on someone's own computer. They open no port and need no package.
import { AskError } from './tools.js';

export const MODERN = ['2026-07-28'], LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const V = 'io.modelcontextprotocol/protocolVersion', fail = (id, code, message, data) => ({ jsonrpc: '2.0', id, error: { code, message, ...(data && { data }) } });

/**
 * Answers one message, or null when none is due. server: { info, about, tools, sorry }, ask: { run(name, args) }.
 * Requests of the revision 2026-07-28 name their version each time and get results in its shape. Older clients open with `initialize` and get the shape that they know.
 */
export function responder({ info, about, tools, sorry }, ask, log = () => {}) {
  return async m => {
    const object = m && typeof m === 'object' && !Array.isArray(m); if (object && !('method' in m) && ('result' in m || 'error' in m)) return null;
    if (!object || m.jsonrpc !== '2.0' || typeof m.method !== 'string') return fail(object ? m.id ?? null : null, -32600, 'Not a JSON-RPC 2.0 request');
    if (m.id === undefined) return null; const { id, method } = m, p = m.params && typeof m.params === 'object' ? m.params : {}, asked = p._meta?.[V], supported = [...MODERN, ...LEGACY];
    if (asked !== undefined && !MODERN.includes(asked)) return fail(id, -32022, 'Unsupported protocol version', { supported, requested: String(asked) });
    const own = asked !== undefined, done = (result, kept) => ({ jsonrpc: '2.0', id, result: own ? { resultType: 'complete', ...result, ...(kept && { ttlMs: 36e5, cacheScope: 'public' }), _meta: { 'io.modelcontextprotocol/serverInfo': info } } : result });
    if (method === 'initialize') return done({ protocolVersion: LEGACY.includes(p.protocolVersion) ? p.protocolVersion : LEGACY[0], capabilities: { tools: {} }, serverInfo: info, instructions: about });
    if (method === 'server/discover') return done({ supportedVersions: supported, capabilities: { tools: {} }, instructions: about }, true);
    if (method === 'ping' && !own) return done({}); if (method === 'tools/list') return done({ tools }, true);
    if (method === 'tools/call') {
      if (!tools.some(t => t.name === p.name)) return fail(id, -32602, `Unknown tool: ${String(p.name).slice(0, 60)}`);
      try { return done({ content: [{ type: 'text', text: await ask.run(p.name, p.arguments) }], isError: false }); }
      catch (e) { if (!(e instanceof AskError)) log(e); return done({ content: [{ type: 'text', text: e instanceof AskError ? e.message : sorry(e) }], isError: true }); }
    }
    return fail(id, -32601, `Method not found: ${method.slice(0, 60)}`);
  };
}

/** Whether a file is the program that was started, and not a module that another file imports. */
export async function started(url) { const [{ realpathSync }, { fileURLToPath }] = await Promise.all([import('node:fs'), import('node:url')]); try { return Boolean(process.argv[1]) && realpathSync(process.argv[1]) === fileURLToPath(url); } catch { return false; } }
/** Reads one message from each line of the input, and ends when the input has ended and every answer is out. */
export async function serve(reply) {
  const { createInterface } = await import('node:readline'), out = x => { if (x) process.stdout.write(JSON.stringify(x) + '\n'); }; let open = 0, over = false; const end = () => { if (over && !open) process.exit(0); };
  createInterface({ input: process.stdin }).on('line', async line => { if (!line.trim()) return; open++; try { let m; try { m = JSON.parse(line); } catch { return out(fail(null, -32700, 'Not valid JSON')); } out(await reply(m)); } finally { open--; end(); } }).on('close', () => { over = true; end(); });
}
