// Same-origin proxy for library PDFs so the on-site viewer can read them with
// range requests and no Google page, no account chooser, and no CORS trouble.
export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  const src = url.searchParams.get('src');
  let target;
  if (src) {
    try { target = decodeURIComponent(src); } catch (e) { target = src; }
    if (!/^https:\/\//i.test(target)) return new Response('bad src', { status: 400 });
  } else if (id && /^[A-Za-z0-9_-]+$/.test(id)) {
    target = 'https://drive.usercontent.google.com/download?id=' + id + '&export=download';
  } else {
    return new Response('missing id', { status: 400 });
  }

  const range = request.headers.get('Range');
  const upstream = await fetch(target, {
    method: 'GET',
    redirect: 'follow',
    headers: range ? { Range: range } : {},
  });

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

  return new Response(upstream.body, { status: upstream.status, headers: out });
}
