/* crm.rajeshtiwari.com.np: the customer list. Same Netlify project as the website, but its own address, so nothing on the website
   (the ads in the journal, for example) can reach it. The files are in crm-app/. The website's own address never shows them. */
export const CRM = 'crm.rajeshtiwari.com.np';
const PROJECT = 'trail-trust-travel-crm'; // the Firebase project's id
const FILES = /^\/(?:(?:app|config|cloud|logic|treks)\.js|app\.css|icon\.svg|icon-\d+\.png|crm\.webmanifest|fonts\/[\w-]+\.woff2)$/;
const POLICY = ["default-src 'none'", "script-src 'self' https://apis.google.com", "style-src 'self' 'unsafe-inline'", "img-src 'self' data:", "font-src 'self'", "manifest-src 'self'",
  "connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com", "frame-src 'self'", "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'", 'upgrade-insecure-requests'].join('; ');
const gone = () => new Response('Not found.\n', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex' } });

export async function crm(request, context) {
  const url = new URL(request.url), p = url.pathname;
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Not allowed.\n', { status: 405 });
  /* Google's sign-in window comes back to this address; the page behind it belongs to Firebase */
  if (/^\/__\/(?:auth\/[\w./-]+|firebase\/init\.json)$/.test(p) && !p.includes('..')) {
    let r; try { r = await fetch(`https://${PROJECT}.firebaseapp.com${p}${url.search}`, { redirect: 'manual', signal: AbortSignal.timeout(8000) }); }
    catch { return new Response("Google's sign-in page didn't answer. Close this window and try again.\n", { status: 504, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } }); }
    const h = new Headers();
    for (const k of ['content-type', 'cache-control', 'location']) if (r.headers.get(k)) h.set(k, r.headers.get(k));
    h.set('Content-Security-Policy', "frame-ancestors 'self'"); h.set('X-Content-Type-Options', 'nosniff'); h.set('X-Robots-Tag', 'noindex');
    return new Response(r.body, { status: r.status, headers: h });
  }
  if (!p.startsWith('/crm-app/')) return p === '/' || FILES.test(p) ? new URL('/crm-app' + (p === '/' ? '/index.html' : p) + url.search, url) : gone();
  if (p !== '/crm-app/index.html' && !FILES.test(p.slice(8))) return gone();
  const r = await context.next(), h = new Headers(r.headers);
  h.set('Content-Security-Policy', POLICY); h.set('X-Robots-Tag', 'noindex, nofollow'); h.set('Referrer-Policy', 'no-referrer');
  /* build.mjs gives the scripts an address that changes with their content (?v=...), so a browser can keep them; the page itself is checked every time */
  const keep = (r.status === 200 || r.status === 304) && (p.startsWith('/crm-app/fonts/') || (/\.(?:js|css)$/.test(p) && /^\?v=[0-9a-f]{8}$/.test(url.search)));
  h.set('Cache-Control', keep ? 'public, max-age=31536000, immutable' : 'private, no-cache');
  return new Response(r.body, { status: r.status, headers: h });
}
