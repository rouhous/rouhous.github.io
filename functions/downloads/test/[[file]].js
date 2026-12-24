// Test-build downloads that are too big for the site's own 25 MB asset limit.
// Cloudflare Pages refuses any single asset over 25 MiB, so the file lives under dl/
// (served by GitHub Pages) and this route streams it back on rouhous.com.
// Not an open proxy: only the exact file names listed here are served.
const ALLOWED = {
  'Jahez-Exams-1.5.10-vc34-test.apk': 'https://rouhous.github.io/dl/test/Jahez-Exams-1.5.10-vc34-test.apk'
};

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const name = decodeURIComponent(url.pathname.split('/').pop() || '');
  const target = ALLOWED[name];
  // anything else under this folder is a normal static file (the two notebook APKs)
  if (!target) return context.next();

  const upstream = await fetch(target, { cf: { cacheTtl: 300, cacheEverything: true } });
  if (!upstream.ok) return new Response('upstream ' + upstream.status, { status: 502 });

  const headers = new Headers();
  headers.set('content-type', 'application/vnd.android.package-archive');
  headers.set('content-disposition', 'attachment; filename="' + name + '"');
  headers.set('cache-control', 'public, max-age=300');
  const len = upstream.headers.get('content-length');
  if (len) headers.set('content-length', len);
  return new Response(upstream.body, { status: 200, headers });
}
