/* Journal articles show Google ads. Google changes the addresses its ads come from, so a fixed list would break them.
   Instead each page view gets a new random code (a nonce). Only our own script tags carry it, and only they can start other scripts.
   This is the setup Google supports: https://support.google.com/adsense/answer/16283098
   If this file ever fails, the page still opens with the site's normal policy from _headers, just without ads. */
export default async (request, context) => {
  if (request.method !== 'GET') return;
  /* always the full page: an "unchanged" answer would pair a new code with the old page */
  const headers = new Headers(request.headers);
  headers.delete('if-none-match'); headers.delete('if-modified-since');
  const response = await context.next(new Request(request.url, { headers }));
  if (response.status !== 200 || !/^text\/html\b/.test(response.headers.get('content-type') || '')) return response;
  const page = await response.text();
  const out = new Headers(response.headers);
  out.delete('content-length');
  if (!page.includes('pagead2.googlesyndication.com')) return new Response(page, { status: 200, headers: out });

  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
  out.delete('etag'); out.delete('last-modified');
  out.set('Cache-Control', 'private, no-cache');
  out.set('Content-Security-Policy', [
    "default-src 'self'",
    `script-src 'nonce-${nonce}' 'strict-dynamic' 'unsafe-eval' 'unsafe-inline' https:`, // browsers that know nonces ignore the last two
    "style-src 'self' 'unsafe-inline' https:",
    "img-src 'self' data: https:",
    "font-src 'self' data: https:",
    "connect-src 'self' https:",
    'frame-src https:',
    "base-uri 'none'", "object-src 'none'", "frame-ancestors 'none'", "form-action 'self'", 'upgrade-insecure-requests'
  ].join('; '));
  return new Response(page.replace(/<script(?=[\s>])/g, `<script nonce="${nonce}"`), { status: 200, headers: out });
};

export const config = { path: '/journal/*', onError: 'bypass' };
