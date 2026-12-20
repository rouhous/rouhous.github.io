// PDF.js renderer — works for both v3.11.174 (what the live viewer uses) and v6.x
let cache = new Map();

export async function renderPage({ version, url, pageIndex, cssWidth, dpr, nocmaps, nofontface, nosysfonts }) {
  const t0 = performance.now();
  let lib;
  if (version === '3') {
    lib = window.pdfjsLib3;
    if (!lib) throw new Error('pdfjs 3 not loaded');
    lib.GlobalWorkerOptions.workerSrc = '/viewer-demo/vendor/pdfjs3/build/pdf.worker.min.js';
  } else {
    if (!window.__pdfjs6) window.__pdfjs6 = await import('/viewer-demo/vendor/pdfjs6/build/pdf.mjs');
    lib = window.__pdfjs6;
    lib.GlobalWorkerOptions.workerSrc = '/viewer-demo/vendor/pdfjs6/build/pdf.worker.mjs';
  }
  const key = version + '|' + url;
  let doc = cache.get(key);
  if (!doc) {
    const opts = {
      url,
      cMapUrl: version === '3' ? '/viewer-demo/vendor/pdfjs3/cmaps/' : '/viewer-demo/vendor/pdfjs6/cmaps/',
      cMapPacked: true,
      standardFontDataUrl: version === '3' ? '/viewer-demo/vendor/pdfjs3/standard_fonts/' : '/viewer-demo/vendor/pdfjs6/standard_fonts/',
      disableAutoFetch: true,
      disableStream: false,
      rangeChunkSize: 262144
    };
    if (version !== '3') opts.wasmUrl = '/viewer-demo/vendor/pdfjs6/wasm/';
    if (nofontface) { opts.disableFontFace = true; opts.useSystemFonts = true; }
    if (nosysfonts) opts.useSystemFonts = false;
    if (nocmaps) { delete opts.cMapUrl; delete opts.cMapPacked; delete opts.standardFontDataUrl; opts.useSystemFonts = true; opts.disableFontFace = false; }
    doc = await lib.getDocument(opts).promise;
    cache.set(key, doc);
  }
  const tOpen = performance.now();
  const page = await doc.getPage(pageIndex + 1);
  const base = page.getViewport({ scale: 1 });
  const scale = (cssWidth * dpr) / base.width;
  const vp = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(vp.width);
  canvas.height = Math.round(vp.height);
  const ctx = canvas.getContext('2d');
  await page.render({ canvasContext: ctx, viewport: vp, canvas }).promise;
  return {
    canvas,
    meta: {
      engine: 'PDF.js ' + (version === '3' ? '3.11.174' : lib.version),
      pages: doc.numPages,
      openMs: Math.round(tOpen - t0),
      renderMs: Math.round(performance.now() - tOpen)
    }
  };
}
