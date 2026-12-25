// Draws the links and the pages of the map with the graphics card, so that thousands of lines move smoothly on a phone too.
// Without WebGL 2, or without a graphics card behind it, `lights()` answers null and map.js draws them by itself.
const LINE = `#version 300 es
layout(location=0) in vec2 corner; layout(location=1) in vec4 ends; layout(location=2) in vec4 tint;
uniform vec4 cam; uniform mat2 turn; uniform vec2 area; uniform float wide; out vec4 color; out float off;
void main() {
  if (tint.a == 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec2 a = turn * ends.xy * cam.z + cam.xy, b = turn * ends.zw * cam.z + cam.xy, way = b - a; float len = length(way); way = len > 0.0 ? way / len : vec2(1.0, 0.0);
  off = corner.y * (wide * 0.5 + 1.0); vec2 p = mix(a, b, corner.x) + vec2(-way.y, way.x) * off;
  color = tint; gl_Position = vec4(p.x / area.x * 2.0 - 1.0, 1.0 - p.y / area.y * 2.0, 0.0, 1.0);
}`;
const LINE_INK = `#version 300 es
precision highp float; in vec4 color; in float off; uniform float wide, strength; out vec4 ink;
void main() { float a = color.a * strength * clamp(wide * 0.5 + 0.5 - abs(off), 0.0, min(1.0, wide)); ink = vec4(color.rgb * a, a); }`;
const DOT = `#version 300 es
layout(location=0) in vec2 corner; layout(location=1) in vec3 page; layout(location=2) in vec4 tint;
uniform vec4 cam; uniform mat2 turn; uniform vec2 area; uniform vec3 size; uniform float glow; out vec4 color; out vec2 at; out float r;
void main() {
  r = max(size.y, page.z * size.x); bool small = r < size.z;
  if (tint.a == 0.0 || (glow > 0.0 && (small || tint.a < 0.5))) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float edge = glow > 0.0 ? r * 3.6 : r + 1.0; at = corner * edge; vec2 p = turn * page.xy * cam.z + cam.xy + at;
  color = tint; gl_Position = vec4(p.x / area.x * 2.0 - 1.0, 1.0 - p.y / area.y * 2.0, 0.0, 1.0);
}`;
const DOT_INK = `#version 300 es
precision highp float; in vec4 color; in vec2 at; in float r; uniform float glow, dim; out vec4 ink;
void main() {
  float d = length(at), a;
  if (glow > 0.0) { float t = d / (r * 3.6); a = glow * (t < 0.35 ? mix(1.0, 0.4, t / 0.35) : mix(0.4, 0.0, clamp((t - 0.35) / 0.65, 0.0, 1.0))); }
  else a = color.a < 0.5 ? color.a : r < dim ? 0.85 : 1.0, a *= clamp(r + 0.5 - d, 0.0, 1.0);
  ink = vec4(color.rgb * a, a);
}`;
const rgb = new Map(), parts = hex => { let v = rgb.get(hex); if (!v) rgb.set(hex, v = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16))); return v; };

/** The strengths of a page: left out, faded, shown. */
export const OUT = 0, FADED = 33, SHOWN = 255;
/** Colors as bytes for the graphics card. `of(i)` answers [color, strength from 0 to 255] for the i-th thing. */
export function tints(n, of, into = new Uint8Array(n * 4)) { for (let i = 0, k = 0; i < n; i++, k += 4) { const [hex, a] = of(i), c = parts(hex); into[k] = c[0]; into[k + 1] = c[1]; into[k + 2] = c[2]; into[k + 3] = a; } return into; }

/** Some browsers hand out WebGL that the processor has to draw. Then our own drawing is several times quicker. */
export const byProcessor = name => /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
/** Asks for the card and hands it the shaders. The browser compiles them on the side, so this is called before the data is here. */
function start(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false, stencil: false, alpha: true, premultipliedAlpha: true, failIfMajorPerformanceCaveat: true }); if (!gl) return null;
  let name = String(gl.getParameter(gl.RENDERER)); if (/^webkit webgl$/i.test(name)) { const info = gl.getExtension('WEBGL_debug_renderer_info'); if (info) name = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)); }
  if (byProcessor(name)) { gl.getExtension('WEBGL_lose_context')?.loseContext(); return null; }
  const program = (v, f) => { const p = gl.createProgram(); for (const [kind, text] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); } gl.linkProgram(p); return p; };
  return { canvas, gl, line: program(LINE, LINE_INK), dot: program(DOT, DOT_INK) };
}
let early; const open = () => { try { return start(document.createElement('canvas')); } catch (e) { console.warn(e); return null; } };
export function warm() { if (early === undefined) early = open(); }

export function lights(edges, n) {
  const got = early === undefined ? open() : early; early = undefined; if (!got || got.gl.isContextLost()) return null; const { canvas, gl } = got;
  const names = ['cam', 'turn', 'area', 'wide', 'strength', 'size', 'glow', 'dim'], program = p => { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'The shader did not link.'); const at = Object.fromEntries(names.map(x => [x, gl.getUniformLocation(p, x)])); return { p, at: x => at[x] }; };
  let line, dot; try { line = program(got.line); dot = program(got.dot); } catch (e) { console.warn(e); return null; }
  const m = edges.length / 2, corners = (...v) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); return b; };
  // One small shape, repeated for every link and for every page with its own place and color.
  const set = (shape, wide) => { const vao = gl.createVertexArray(), place = gl.createBuffer(), tint = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, shape); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, place); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, wide, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(1, 1); gl.bindBuffer(gl.ARRAY_BUFFER, tint); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 0, 0); gl.vertexAttribDivisor(2, 1); return { vao, place, tint }; };
  const links = set(corners(0, -1, 1, -1, 0, 1, 1, 1), 4), pages = set(corners(-1, -1, 1, -1, -1, 1, 1, 1), 3), fill = (b, data) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); };
  gl.enable(gl.BLEND);
  return {
    canvas,
    /** Where everything is. Again after a page was dragged. */
    place(x, y, r) { const e = new Float32Array(m * 4), p = new Float32Array(n * 3); for (let k = 0; k < m; k++) { const a = edges[k * 2], b = edges[k * 2 + 1]; e[k * 4] = x[a]; e[k * 4 + 1] = y[a]; e[k * 4 + 2] = x[b]; e[k * 4 + 3] = y[b]; } for (let i = 0; i < n; i++) { p[i * 3] = x[i]; p[i * 3 + 1] = y[i]; p[i * 3 + 2] = r[i]; } fill(links.place, e); fill(pages.place, p); },
    /** What color everything has. Again when something else is chosen. */
    paint(ofLinks, ofPages) { fill(links.tint, ofLinks); fill(pages.tint, ofPages); },
    /** d: device pixels per pixel. scale: size of the dots. glow: strength of the light around the large ones. turn: how the places are turned and stretched, column by column. */
    draw({ w, h, d, view, grow, wide, strength, scale, glow, turn = [1, 0, 0, 1] }) {
      const W = canvas.width, H = canvas.height; gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); const cam = [(w / 2 - view.x * view.k) * d, (h / 2 - view.y * view.k) * d, view.k * grow * d, 0], over = () => gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      over(); gl.useProgram(line.p); gl.uniform4fv(line.at('cam'), cam); gl.uniformMatrix2fv(line.at('turn'), false, turn); gl.uniform2f(line.at('area'), W, H); gl.uniform1f(line.at('wide'), wide * d); gl.uniform1f(line.at('strength'), strength); gl.bindVertexArray(links.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, m);
      gl.useProgram(dot.p); gl.uniform4fv(dot.at('cam'), cam); gl.uniformMatrix2fv(dot.at('turn'), false, turn); gl.uniform2f(dot.at('area'), W, H); gl.uniform3f(dot.at('size'), scale * d, 0.9 * d, 3.6 * d); gl.uniform1f(dot.at('dim'), 1.6 * d); gl.bindVertexArray(pages.vao);
      gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1f(dot.at('glow'), glow); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); over(); gl.uniform1f(dot.at('glow'), 0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    },
  };
}
