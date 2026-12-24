// Same-origin proxy for library PDFs so the on-site viewer can read them with
// range requests and no Google page, no account chooser, and no CORS trouble.
//
// It only ever serves files that are in the library catalogue (data/library.json):
// a Drive file id, or the release link a card carries (item.u) for a file that is
// too big for the site's own 25 MB limit. It is not an open proxy: it takes no
// free-form URL, and a link it fetches has to be written in the catalogue first.
const DRIVE = 'https://drive.usercontent.google.com/download';
const ID_RE = /^[A-Za-z0-9_-]{10,80}$/;
const CATALOG_TTL_MS = 10 * 60 * 1000;

let catalog = { entries: null, at: 0 };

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

function fileName(id, direct) {
  if (direct) {
    const m = /\/([^/?#]+\.pdf)(?:[?#]|$)/i.exec(direct);
    if (m) return m[1];
  }
  return id + '.pdf';
}

// The catalogue is the allowlist: a file id that is not in it is refused before
// any request leaves this worker. Each id maps to the card's own file link when
// the card carries one, and to nothing when the file lives on Drive.
async function allowedFiles(request) {
  const now = Date.now();
  if (catalog.entries && now - catalog.at < CATALOG_TTL_MS) return catalog.entries;
  const res = await fetch(new URL('/data/library.json', request.url), { redirect: 'follow' });
  if (!res.ok) throw new Error('catalog ' + res.status);
  const data = await res.json();
  const entries = new Map();
  for (const item of data.items || []) {
    if (!item || typeof item.f !== 'string') continue;
    const direct = (typeof item.u === 'string' && /^https:\/\//i.test(item.u)) ? item.u : '';
    entries.set(item.f, direct);
  }
  if (!entries.size) throw new Error('empty catalog');
  catalog = { entries, at: now };
  return entries;
}

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const id = url.searchParams.get('id') || '';
  const asDownload = url.searchParams.get('dl') === '1';

  if (!ID_RE.test(id)) return deny(400, 'bad id');

  let files;
  try {
    files = await allowedFiles(request);
  } catch (e) {
    files = catalog.entries;                 // a stale catalogue still beats refusing every book
    if (!files) return deny(503, 'catalogue unavailable');
  }
  if (!files.has(id)) return deny(403, 'not in library');

  const direct = files.get(id);
  const target = direct || withConfirm(DRIVE + '?id=' + encodeURIComponent(id) + '&export=download');
  const range = request.headers.get('Range');
  const headers = range ? { Range: range } : {};

  let upstream = await fetch(target, { method: 'GET', redirect: 'follow', headers });

  // Drive answers a file it will not hand over straight away (roughly anything
  // over 100 MB) with an HTML "virus scan warning" page instead of the PDF. The
  // confirm=t form of the same URL serves the bytes, so retry once when a page
  // came back instead of the file. Release links answer with the file itself.
  if (!direct && isHtml(upstream)) {
    await drop(upstream);
    upstream = await fetch(target + '&confirm=t', { method: 'GET', redirect: 'follow', headers });
  }
  if (isHtml(upstream)) {
    await drop(upstream);
    return deny(502, 'the file host did not return the file');
  }
  if (!upstream.ok && upstream.status !== 206) {
    const status = upstream.status;
    await drop(upstream);
    return deny(502, 'the file host answered ' + status);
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
  if (asDownload) out.set('Content-Disposition', 'attachment; filename="' + fileName(id, direct) + '"');

  return new Response(upstream.body, { status: upstream.status, headers: out });
}
