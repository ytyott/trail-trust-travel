/* How fast the pages really open for visitors. ux.js sends one small message when someone leaves a page: the kind of page, phone or
   computer, and the times. Here each time is only counted into a range ("between 2 and 2.5 seconds") in this month's totals, so no
   single visit is kept. Visitors in Europe are left out. The customer list shows the totals under Numbers. Nothing else about the visitor is read or stored. */
import { addUp } from './intake.js';
import { inEurope } from './europe.js';

const PAGES = new Set(['home', 'treks', 'trek', 'book', 'journal', 'article', 'guide', 'place', 'search', 'other']);
/* the upper end of each range; the customer list (logic.js) uses the same numbers */
export const RANGES = { show: [500, 1000, 1500, 2000, 2500, 3000, 4000, 6000, 10000], react: [50, 100, 150, 200, 300, 500, 1000], jump: [10, 50, 100, 150, 250, 500] };
const PER_MINUTE = 6; // the free storage allows 20,000 changes a day, and bookings need it more than this does
let minute = 0, used = 0;

/* gives back the counters to raise by one, or nothing when the message isn't one of ours */
export function counters(text) {
  let m; try { m = JSON.parse(text); } catch { return null; }
  if (!m || typeof m !== 'object' || !PAGES.has(m.page) || typeof m.phone !== 'boolean') return null;
  const at = `${m.phone ? 'phone' : 'computer'}.${m.page}`, out = [at + '.n'];
  for (const [k, ends] of Object.entries(RANGES)) {
    const v = m[k]; if (v === undefined) continue;
    if (typeof v !== 'number' || !(v >= 0 && v < 120000)) return null;
    const i = ends.findIndex(e => v <= e); out.push(`${at}.${k}.r${i < 0 ? ends.length : i}`);
  }
  return out.length > 1 ? out : null;
}

export async function speed(request, context, now = Date.now()) {
  const done = () => new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  if (request.headers.get('origin') !== new URL(request.url).origin || +(request.headers.get('content-length') || 0) > 300) return done();
  const text = await request.text(), list = text.length <= 300 && counters(text);
  if (!list || context.deploy?.context !== 'production' || inEurope(context)) return done(); // European rules want permission first, so nobody there is timed
  if (Math.floor(now / 60000) !== minute) { minute = Math.floor(now / 60000); used = 0; }
  if (++used > PER_MINUTE) return done();
  context.waitUntil?.(addUp('settings/speed-' + new Date(now).toISOString().slice(0, 7), list)); // the visitor doesn't wait for this
  return done();
}
