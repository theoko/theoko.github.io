// Two ways to run a model on the visitor's own machine. Neither sends the request anywhere else.
export const OLLAMA = 'http://localhost:11434';
/** Installed Ollama models, or a reason why they cannot be read. */
export async function ollamaModels(base = OLLAMA) {
  try { const r = await fetch(base + '/api/tags', { signal: AbortSignal.timeout(8000) }); if (!r.ok) return { ok: false, why: r.status === 403 ? 'origin' : 'down' }; const j = await r.json(); return { ok: true, models: (j.models || []).map(m => m.name).filter(n => !/embed/i.test(n)) }; } catch { return { ok: false, why: 'down' }; }
}
export const ollamaChat = (model, base = OLLAMA) => async messages => { const r = await fetch(base + '/api/chat', { method: 'POST', body: JSON.stringify({ model, messages, stream: false, format: 'json', options: { temperature: 0.1 } }), signal: AbortSignal.timeout(180000) }); if (!r.ok) throw new Error(`Ollama answered ${r.status}`); return (await r.json()).message?.content || ''; };

const LIB = 'https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/+esm';
export const MODELS = [['Qwen2.5-Coder-0.5B-Instruct-q4f16_1-MLC', 'Small, needs about 1 GB of graphics memory'], ['Qwen2.5-Coder-1.5B-Instruct-q4f16_1-MLC', 'Better, needs about 1.6 GB of graphics memory']];
let engine, loaded;
/** Downloads the model once, then keeps it in the browser's cache. */
export async function browserChat(id, onProgress) {
  if (!navigator.gpu) throw new Error('This browser cannot run models on the graphics card. Try a recent Chrome or Edge.');
  if (loaded !== id) { const lib = await import(LIB); if (engine) await engine.unload(); engine = await lib.CreateMLCEngine(id, { initProgressCallback: p => onProgress(p.progress || 0, p.text || '') }); loaded = id; }
  return async messages => (await engine.chat.completions.create({ messages, temperature: 0.1, max_tokens: 700, response_format: { type: 'json_object' } })).choices[0].message.content || '';
}
export async function forget() { const lib = await import(LIB); for (const [id] of MODELS) if (await lib.hasModelInCache(id)) await lib.deleteModelAllInfoInCache(id); engine = null; loaded = null; }
