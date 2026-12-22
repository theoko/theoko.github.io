// Reads QR codes from the camera. Uses the browser's own detector when it has one and the bundled jsQR when it does not.
let lib; const loadJsQR = () => (lib ||= new Promise((ok, no) => { if (globalThis.jsQR) return ok(globalThis.jsQR); const s = document.createElement('script'); s.src = new URL('../assets/vendor/jsQR.js', import.meta.url).href; s.onload = () => ok(globalThis.jsQR); s.onerror = no; document.head.append(s); }));
async function reader() {
  if ('BarcodeDetector' in globalThis) { try { if ((await BarcodeDetector.getSupportedFormats()).includes('qr_code')) { const d = new BarcodeDetector({ formats: ['qr_code'] }); return async v => (await d.detect(v))[0]?.rawValue; } } catch { /* use jsQR */ } }
  const jsQR = await loadJsQR(), c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
  return async v => { const k = Math.min(1, 640 / Math.max(v.videoWidth, v.videoHeight)); c.width = v.videoWidth * k; c.height = v.videoHeight * k; x.drawImage(v, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height); return jsQR(d.data, d.width, d.height, { inversionAttempts: 'attemptBoth' })?.data; };
}
/** Starts the camera in `video`. onCode(text) returns true to stop. Returns a stop function. */
export async function scan(video, onCode) {
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false }); let on = true; const stop = () => { on = false; stream.getTracks().forEach(t => t.stop()); video.srcObject = null; };
  try { video.srcObject = stream; video.setAttribute('playsinline', ''); video.muted = true; await video.play(); const read = await reader(); (async () => { while (on) { if (video.readyState >= 2 && video.videoWidth) { let t; try { t = await read(video); } catch { /* next frame */ } if (t && on && onCode(t)) return stop(); } await new Promise(r => setTimeout(r, 120)); } })(); } catch (e) { stop(); throw e; }
  return stop;
}
