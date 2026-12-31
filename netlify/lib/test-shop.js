/* www.rajeshtiwari.com.np/test-shop/: the payment test. A database runs inside the page, which needs one permission that no other page has ('wasm-unsafe-eval').
   Nothing links here and search engines are told to stay away. Nothing leaves the page: no real money, bookings or emails.
   To take it down, delete the folder test-shop, this file and the two lines about it in limit.js, netlify.toml and .vercelignore. */
const FILES = /^\/test-shop\/(?:index\.html|(?:shop|engine)\.js|postgres(?:-init|-files|-gist)?\.txt|archivo(?:-ext)?\.woff2)?$/;
const POLICY = ["default-src 'none'", "script-src 'self' 'wasm-unsafe-eval'", "style-src 'self' 'unsafe-inline'", "font-src 'self'", "img-src 'self' data:", "connect-src 'self' blob:",
  "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'", 'upgrade-insecure-requests'].join('; ');
const text = (body, status, more = {}) => new Response(body, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex', ...more } });

export async function testShop(request, context) {
  const url = new URL(request.url);
  if (request.method !== 'GET' && request.method !== 'HEAD') return text('Not allowed.\n', 405, { Allow: 'GET, HEAD' });
  if (url.pathname === '/test-shop') return new Response(null, { status: 301, headers: { Location: '/test-shop/' } });
  if (!FILES.test(url.pathname)) return text('Not found.\n', 404);
  const r = await context.next(), h = new Headers(r.headers);
  h.set('Content-Security-Policy', POLICY); h.set('X-Robots-Tag', 'noindex, nofollow'); h.set('Referrer-Policy', 'no-referrer');
  h.set('Cache-Control', /\.(?:txt|woff2)$/.test(url.pathname) ? 'public, max-age=86400' : 'no-cache');   // the database files are big: once a day is enough
  return new Response(r.body, { status: r.status, headers: h });
}
