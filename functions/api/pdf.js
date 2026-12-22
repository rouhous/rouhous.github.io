// Same-origin proxy for library PDFs so the on-site viewer can read them with
// range requests and no Google page, no account chooser, and no CORS trouble.
//
// It only ever serves files that are in the library catalogue (data/library.json)
// and only from Drive: it is not an open proxy, and it takes no free-form URL.
const DRIVE = 'https://drive.usercontent.google.com/download';
const ID_RE = /^[A-Za-z0-9_-]{10,80}$/;
const CATALOG_TTL_MS = 10 * 60 * 1000;

let catalog = { ids: null, at: 0 };

function withConfirm(url) {
  if (/[?&]confirm=/.test(url)) return url;
  return url + (url.includes('?') ? '&' : '?') + 'confirm=t';
}

function isHtml(res) {
  return (res.headers.get('content-type') || '').toLowerCase().includes('text/html');
}

async function drop(res) {
  try { if (res && res.body) await res.body.cancel(); } catch (e) { /* already consumed */ }
}

function deny(status, message) {
  return new Response(message, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

// The catalogue is the allowlist: a file id that is not in it is refused before
// any request leaves this worker.
async function allowedIds(request) {
  const now = Date.now();
  if (catalog.ids && now - catalog.at < CATALOG_TTL_MS) return catalog.ids;
  const res = await fetch(new URL('/data/library.json', request.url), { redirect: 'follow' });
  if (!res.ok) throw new Error('catalog ' + res.status);
  const data = await res.json();
  const ids = new Set();
  for (const item of data.items || []) {
    if (item && typeof item.f === 'string') ids.add(item.f);
  }
  if (!ids.size) throw new Error('empty catalog');
  catalog = { ids, at: now };
  return ids;
}

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const id = url.searchParams.get('id') || '';
  const asDownload = url.searchParams.get('dl') === '1';

  if (!ID_RE.test(id)) return deny(400, 'bad id');

  let ids;
  try {
    ids = await allowedIds(request);
  } catch (e) {
    ids = catalog.ids;                       // a stale catalogue still beats refusing every book
    if (!ids) return deny(503, 'catalogue unavailable');
  }
  if (!ids.has(id)) return deny(403, 'not in library');

  const target = withConfirm(DRIVE + '?id=' + encodeURIComponent(id) + '&export=download');
  const range = request.headers.get('Range');
  const headers = range ? { Range: range } : {};

  let upstream = await fetch(target, { method: 'GET', redirect: 'follow', headers });

  // Drive answers a file it will not hand over straight away (roughly anything
  // over 100 MB) with an HTML "virus scan warning" page instead of the PDF. The
  // confirm=t form of the same URL serves the bytes, so retry once when a page
  // came back instead of the file.
  if (isHtml(upstream)) {
    await drop(upstream);
    upstream = await fetch(target + '&confirm=t', { method: 'GET', redirect: 'follow', headers });
  }
  if (isHtml(upstream)) {
    await drop(upstream);
    return deny(502, 'Drive did not return the file');
  }

  const out = new Headers();
  const pass = ['content-length', 'content-range', 'accept-ranges', 'etag', 'last-modified'];
  for (const k of pass) {
    const v = upstream.headers.get(k);
    if (v) out.set(k, v);
  }
  out.set('Content-Type', 'application/pdf');
  out.set('Accept-Ranges', 'bytes');
  out.set('Cache-Control', 'public, max-age=3600');
  out.set('Access-Control-Allow-Origin', '*');
  out.set('X-Content-Type-Options', 'nosniff');
  if (asDownload) out.set('Content-Disposition', 'attachment; filename="' + id + '.pdf"');

  return new Response(upstream.body, { status: upstream.status, headers: out });
}
