/* One visitor can make 400 requests in 3 minutes. A fast look at eleven pages takes about 160.
   Without this, one computer downloading the pictures over and over could use up the month's hosting and take the site offline.
   Forms may only be sent to /enquiry, where they are checked. If this file ever fails, the pages are still served. */
import { CRM, crm } from '../lib/crm.js';
import { testShop } from '../lib/test-shop.js';
import { speed } from '../lib/speed.js';

const SITE = 'https://www.rajeshtiwari.com.np';

export default (request, context) => {
  const url = new URL(request.url);
  /* Netlify also serves the live site under this name; there should be one address only */
  if (url.hostname === 'main--trail-trust-travel.netlify.app') return Response.redirect(SITE + url.pathname + url.search, 301);
  const list = url.pathname.startsWith('/crm-app');
  if (url.hostname === CRM || ((list || url.pathname.startsWith('/__/')) && /^deploy-preview-\d+--/.test(url.hostname))) return crm(request, context);
  if (list) return new Response('Not found.\n', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  if (/^\/test-shop(\/|$)/.test(url.pathname)) return testShop(request, context);
  if (request.method === 'GET' || request.method === 'HEAD') return;
  if (/^\/enquiry(\.html|\/)?$/.test(url.pathname)) return;
  if (url.pathname === '/speed' && request.method === 'POST') return speed(request, context);
  return new Response('Not allowed.\n', { status: 405, headers: { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
};

export const config = {
  path: '/*',
  excludedPath: '/.netlify/*',
  onError: 'bypass',
  rateLimit: { windowLimit: 400, windowSize: 180, aggregateBy: ['ip', 'domain'] }
};
