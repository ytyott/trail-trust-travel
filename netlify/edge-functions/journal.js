/* Journal articles can show Google ads. Three things happen here, before the page is sent:
   1. No ads, and no Google code at all, for visitors in Europe (Google asks for a certified consent message there, and we don't have one yet),
      for browsers that ask not to be tracked, and for anyone who turned ad cookies off on /cookies.
      When Google's message is switched on in AdSense (Privacy & messaging), set EUROPE_MESSAGE to true.
   2. Everyone else gets a line that says so, with a link to turn the cookies off.
   3. Google changes the addresses its ads come from, so a fixed list would break them. Instead each page view gets a new random code
      (a nonce). Only our own script tags carry it, and only they can start other scripts: https://support.google.com/adsense/answer/16283098
   If this file ever fails, the page still opens with the site's normal policy from _headers, which blocks the ads. */
import { inEurope } from '../lib/europe.js';

const EUROPE_MESSAGE = false;
const AD_CODE = /<script[^>]*pagead2\.googlesyndication\.com[^>]*><\/script>\s*/g;
const NOTE = '<p class="ad-note">This article can show Google ads, which use cookies. <a class="post-link" href="/cookies#ads">Turn them off</a></p>';

export const adsAllowed = (request, context) => {
  if (inEurope(context) && !EUROPE_MESSAGE) return false;
  if (request.headers.get('sec-gpc') === '1' || request.headers.get('dnt') === '1') return false;
  return !/(?:^|;\s*)ttt-ads=off(?:;|$)/.test(request.headers.get('cookie') || '');
};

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

  /* what one visitor gets must never be kept for another */
  out.delete('etag'); out.delete('last-modified');
  out.set('Cache-Control', 'private, no-cache');
  if (!adsAllowed(request, context)) return new Response(page.replace(AD_CODE, ''), { status: 200, headers: out });

  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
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
  return new Response(page.replace('</article>', NOTE + '</article>').replace(/<script(?=[\s>])/g, `<script nonce="${nonce}"`), { status: 200, headers: out });
};

export const config = { path: '/journal/*', onError: 'bypass' };
