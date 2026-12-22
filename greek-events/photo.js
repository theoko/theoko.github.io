// The text of a photo, line by line with the size of its letters. Tesseract runs in the browser, so the photo stays on the device. It is loaded only when somebody chooses a photo.
const VENDOR = new URL('../assets/vendor/tesseract/', import.meta.url).href; let worker = null;
/** A photo at a size that is quick to read and still sharp. */
async function drawn(file) {
  const img = await createImageBitmap(file), k = Math.min(1, 2200 / Math.max(img.width, img.height)), up = Math.max(img.width, img.height) < 900 ? 2 : 1, c = document.createElement('canvas'); c.width = Math.round(img.width * k * up); c.height = Math.round(img.height * k * up);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); img.close?.(); return c;
}
/** Lines that the reader is sure enough of: [{ text, size }]. `say` gets a number from 0 to 1. */
export async function readPhoto(file, say = () => {}) {
  const canvas = await drawn(file);
  worker ??= import(VENDOR + 'tesseract.esm.min.js').then(({ default: T }) => T.createWorker(['eng', 'ell'], 1, { workerPath: VENDOR + 'worker.min.js', corePath: VENDOR + 'tesseract-core-simd-lstm.wasm.js', langPath: VENDOR.replace(/\/$/, ''), workerBlobURL: false, cacheMethod: 'none', gzip: true, logger: m => m.status === 'recognizing text' && worker.say?.(m.progress) }))
    // Finds the blocks of the page by itself. The usual mode takes the page for one block of text and leaves out a title in very large letters.
    .then(async w => { await w.setParameters({ tessedit_pageseg_mode: '3' }); return w; });
  worker.say = say; let w; try { w = await worker; } catch (e) { worker = null; throw e; }
  const { data } = await w.recognize(canvas, {}, { blocks: true, text: false });
  return (data.blocks || []).flatMap(b => b.paragraphs).flatMap(p => p.lines).map(l => { const good = l.words.filter(x => x.confidence > 45); return { text: good.map(x => x.text).join(' ').trim(), size: good.length ? good.map(x => x.bbox.y1 - x.bbox.y0).sort((a, b) => a - b)[Math.floor(good.length / 2)] : 0 }; }).filter(l => /[\p{L}\d]{2}/u.test(l.text));
}
