/* One visitor can make 400 requests in 3 minutes. A fast look at eleven pages takes about 160.
   Without this, one computer downloading the pictures over and over could use up the month's hosting and take the site offline.
   Forms may only be sent to /enquiry, where they are checked. If this file ever fails, the pages are still served. */
export default request => {
  if (request.method === 'GET' || request.method === 'HEAD') return;
  if (/^\/enquiry(\.html|\/)?$/.test(new URL(request.url).pathname)) return;
  return new Response('Not allowed.\n', { status: 405, headers: { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
};

export const config = {
  path: '/*',
  excludedPath: '/.netlify/*',
  onError: 'bypass',
  rateLimit: { windowLimit: 400, windowSize: 180, aggregateBy: ['ip', 'domain'] }
};
