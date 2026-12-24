// Numbers and texts as bytes, the same way for the builder and the page.
export class Out {
  constructor(n = 1 << 16) { this.b = new Uint8Array(n); this.n = 0; }
  room(k) { if (this.n + k > this.b.length) { const b = new Uint8Array(Math.max(this.b.length * 2, this.n + k)); b.set(this.b.subarray(0, this.n)); this.b = b; } }
  /** A whole number of up to 53 bits, seven bits in each byte. */
  num(v) { this.room(8); while (v > 127) { this.b[this.n++] = v % 128 | 128; v = Math.floor(v / 128); } this.b[this.n++] = v; return this; }
  raw(b) { this.room(b.length); this.b.set(b, this.n); this.n += b.length; return this; }
  text(s) { const b = UTF.encode(s); return this.num(b.length).raw(b); }
  get done() { return this.b.subarray(0, this.n); }
}
export class In {
  constructor(b, at = 0) { this.b = b; this.at = at; }
  num() { let v = 0, by = 1, c; do { c = this.b[this.at++]; v += (c & 127) * by; by *= 128; } while (c > 127); return v; }
  raw(n) { return this.b.subarray(this.at, this.at += n); }
  text() { return UTF8.decode(this.raw(this.num())); }
  get more() { return this.at < this.b.length; }
}
export const UTF = new TextEncoder(), UTF8 = new TextDecoder();
/** Order of keys: by their UTF-8 bytes, which JavaScript's own order of texts is not for signs beyond the first plane. */
export const before = (a, b) => { const n = Math.min(a.length, b.length); for (let i = 0; i < n; i++) if (a[i] !== b[i]) return a[i] - b[i]; return a.length - b.length; };
