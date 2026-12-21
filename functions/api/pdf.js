// Same-origin proxy for library PDFs so the on-site viewer can read them with
// range requests and no Google page, no account chooser, and no CORS trouble.
const DRIVE = 'https://drive.usercontent.google.com/download';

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

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  const src = url.searchParams.get('src');
  const asDownload = url.searchParams.get('dl') === '1';

  let target;
  if (src) {
    try { target = decodeURIComponent(src); } catch (e) { target = src; }
    if (!/^https:\/\//i.test(target)) return new Response('bad src', { status: 400 });
  } else if (id && /^[A-Za-z0-9_-]+$/.test(id)) {
    target = DRIVE + '?id=' + encodeURIComponent(id) + '&export=download';
  } else {
    return new Response('missing id', { status: 400 });
  }
  target = withConfirm(target);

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
    return new Response('Drive did not return the file', {
      status: 502,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
    });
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
  if (asDownload) out.set('Content-Disposition', 'attachment; filename="' + (id || 'book') + '.pdf"');

  return new Response(upstream.body, { status: upstream.status, headers: out });
}
