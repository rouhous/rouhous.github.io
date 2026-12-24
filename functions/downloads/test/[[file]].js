// Test builds that are too big for the site's own 25 MiB asset limit.
// Cloudflare Pages refuses any single asset over 25 MiB, so the file lives under dl/
// (served by GitHub Pages) and this route sends the browser there.
// Not an open proxy: only the exact file names listed here are redirected.
const MIRROR = {
  'Jahez-Exams-1.5.10-vc34-test.apk': 'https://rouhous.github.io/dl/test/Jahez-Exams-1.5.10-vc34-test.apk'
};

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const name = decodeURIComponent(url.pathname.split('/').pop() || '');
  const target = MIRROR[name];
  // anything else under this folder is a normal static file (the notebook APKs)
  if (!target) return context.next();
  return Response.redirect(target, 302);
}
