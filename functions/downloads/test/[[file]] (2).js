// Test builds. Cloudflare Pages refuses any single asset over 25 MiB, so the APKs live
// under dl/ (served by GitHub Pages) and this route sends the browser to the copy.
// Not an open proxy: only the exact file names listed here are served.
const MIRROR = {
  'JahezLildaftar-1.1.62-vc169-test.apk': 'https://rouhous.github.io/dl/test/JahezLildaftar-1.1.62-vc169-test.apk',
  'SchoolNotebook-0.10.81-vc185-test.apk': 'https://rouhous.github.io/dl/test/SchoolNotebook-0.10.81-vc185-test.apk',
  'JahezLildaftar-1.1.63-vc170-test.apk': 'https://rouhous.github.io/dl/test/JahezLildaftar-1.1.63-vc170-test.apk',
  'SchoolNotebook-0.10.84-vc188-test.apk': 'https://rouhous.github.io/dl/test/SchoolNotebook-0.10.84-vc188-test.apk',
  'JahezLildaftar-1.1.64-vc171-test.apk': 'https://rouhous.github.io/dl/test/JahezLildaftar-1.1.64-vc171-test.apk',
  'SchoolNotebook-0.10.85-vc189-test.apk': 'https://rouhous.github.io/dl/test/SchoolNotebook-0.10.85-vc189-test.apk',
  'JahezLildaftar-1.1.65-vc172-test.apk': 'https://rouhous.github.io/dl/test/JahezLildaftar-1.1.65-vc172-test.apk',
  'SchoolNotebook-0.10.86-vc190-test.apk': 'https://rouhous.github.io/dl/test/SchoolNotebook-0.10.86-vc190-test.apk',
  'JahezLildaftar-1.1.65-vc172-wa-test.apk': 'https://rouhous.github.io/dl/test/JahezLildaftar-1.1.65-vc172-wa-test.apk',
  'SchoolNotebook-0.10.86-vc190-wa-test.apk': 'https://rouhous.github.io/dl/test/SchoolNotebook-0.10.86-vc190-wa-test.apk',
  'SchoolNotebook-0.10.80-vc194-test.apk': 'https://rouhous.github.io/dl/test/SchoolNotebook-0.10.80-vc194-test.apk',
  'JahezLildaftar-1.1.62-vc180-test.apk': 'https://rouhous.github.io/dl/test/JahezLildaftar-1.1.62-vc180-test.apk',
  'JahezLildaftar-t1-vc1-test.apk': 'https://rouhous.github.io/dl/test/JahezLildaftar-t1-vc1-test.apk',
  'JahezLildaftar-1.1.62-vc181-test.apk': 'https://rouhous.github.io/dl/test/JahezLildaftar-1.1.62-vc181-test.apk',
  'SchoolNotebook-0.10.80-vc195-test.apk': 'https://rouhous.github.io/dl/test/SchoolNotebook-0.10.80-vc195-test.apk'
  'JahezLildaftar-t2-vc1-test.apk': 'https://rouhous.github.io/dl/test/JahezLildaftar-t2-vc1-test.apk',
  'SchoolNotebook-t3-vc1-test.apk': 'https://rouhous.github.io/dl/test/SchoolNotebook-t3-vc1-test.apk',
  'JahezLildaftar-1.1.63-vc196-test.apk': 'https://rouhous.github.io/dl/test/JahezLildaftar-1.1.63-vc196-test.apk',
  'JahezLildaftar-1.1.63-vc197-test.apk': 'https://rouhous.github.io/dl/test/JahezLildaftar-1.1.63-vc197-test.apk',
  'JahezLildaftar-1.1.63-vc198-test.apk': 'https://rouhous.github.io/dl/test/JahezLildaftar-1.1.63-vc198-test.apk',
  'JahezLildaftar-1.1.63-vc199-test.apk': 'https://rouhous.github.io/dl/test/JahezLildaftar-1.1.63-vc199-test.apk',
  'JahezLildaftar-1.1.63-vc200-test.apk': 'https://rouhous.github.io/dl/test/JahezLildaftar-1.1.63-vc200-test.apk',
  'JahezLildaftar-1.1.63-vc201-test.apk': 'https://rouhous.github.io/dl/test/JahezLildaftar-1.1.63-vc201-test.apk',
};








export async function onRequest(context) {
  const url = new URL(context.request.url);
  const name = decodeURIComponent(url.pathname.split('/').pop() || '');
  const target = MIRROR[name];
  if (!target) return new Response('not found', { status: 404 });
  return Response.redirect(target, 302);
}
