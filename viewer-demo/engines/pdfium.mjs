// PDFium (Chrome's PDF engine) via WebAssembly — @embedpdf/pdfium, MIT
let pdfium = null;
const docs = new Map();

async function boot() {
  if (pdfium) return pdfium;
  const mod = await import('/viewer-demo/vendor/pdfium/index.browser.js');
  const wasmBinary = await (await fetch('/viewer-demo/vendor/pdfium/pdfium.wasm')).arrayBuffer();
  pdfium = await mod.init({ wasmBinary });
  if (pdfium.PDFiumExt_Init) pdfium.PDFiumExt_Init();
  return pdfium;
}

export async function renderPage({ url, pageIndex, cssWidth, dpr }) {
  const t0 = performance.now();
  const p = await boot();
  const tBoot = performance.now();
  let entry = docs.get(url);
  if (!entry) {
    const buf = new Uint8Array(await (await fetch(url)).arrayBuffer());
    const raw = p.pdfium;
    const ptr = raw.wasmExports.malloc(buf.byteLength);
    raw.HEAPU8.set(buf, ptr);
    const doc = p.FPDF_LoadMemDocument(ptr, buf.byteLength, 0);
    if (!doc) throw new Error('PDFium could not open the file');
    entry = { doc, bytes: buf.byteLength };
    docs.set(url, entry);
  }
  const tOpen = performance.now();
  const page = p.FPDF_LoadPage(entry.doc, pageIndex);
  const w = p.FPDF_GetPageWidthF(page);
  const h = p.FPDF_GetPageHeightF(page);
  const scale = (cssWidth * dpr) / w;
  const W = Math.round(w * scale), H = Math.round(h * scale);
  const raw = p.pdfium;
  const bmpPtr = raw.wasmExports.malloc(W * H * 4);
  const bmp = p.FPDFBitmap_CreateEx(W, H, 4, bmpPtr, W * 4);
  p.FPDFBitmap_FillRect(bmp, 0, 0, W, H, 0xffffffff);
  // 0x01 = FPDF_ANNOT, 0x10 = FPDF_REVERSE_BYTE_ORDER (BGRA buffer -> RGBA image data)
  p.FPDF_RenderPageBitmap(bmp, page, 0, 0, W, H, 0, 0x01 | 0x10);
  const pixels = new Uint8ClampedArray(raw.HEAPU8.buffer, bmpPtr, W * H * 4).slice();
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  canvas.getContext('2d').putImageData(new ImageData(pixels, W, H), 0, 0);
  p.FPDFBitmap_Destroy(bmp);
  p.FPDF_ClosePage(page);
  raw.wasmExports.free(bmpPtr);
  return {
    canvas,
    meta: {
      engine: 'PDFium (EmbedPDF) 2.15.1',
      pages: p.FPDF_GetPageCount(entry.doc),
      openMs: Math.round(tOpen - tBoot),
      renderMs: Math.round(performance.now() - tOpen)
    }
  };
}
