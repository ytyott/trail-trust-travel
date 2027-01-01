/* Checks every enquiry and booking request on the server before Netlify Forms stores it and emails it.
   The checks in ux.js and book.js only help the visitor; a bot can skip those, but not this one.
   One visitor can send about 5 in 3 minutes; Netlify needs up to 10 seconds before it starts to refuse. If you add a trek, add it here too. */
import { intake } from '../lib/intake.js';

const NOT_SURE = 'Not sure yet, please advise';
const TREKS = {
  'not-sure': NOT_SURE,
  'poon-hill': 'Ghorepani Poon Hill',
  'annapurna-base-camp': 'Annapurna Base Camp via Poon Hill',
  'mardi-himal': 'Mardi Himal',
  'khopra-ridge': 'Khopra Ridge',
  'australian-camp-dhampus': 'Australian Camp and Dhampus',
  'panchase': 'Panchase',
  'annapurna-circuit': 'Annapurna Circuit',
  'everest-base-camp': 'Everest Base Camp',
  'langtang-valley': 'Langtang Valley',
  'manaslu-circuit': 'Manaslu Circuit'
};
const NAMES = new Set(Object.values(TREKS));
const MAX_BYTES = 24000;
export const POLICY = '1 January 2027'; // the date on /privacy; change both together

const say = (status, text) => new Response(text + '\n', { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

/* line breaks of one kind, and nothing invisible that could disguise the text */
const clean = s => String(s ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, ' ').trim();
const line = s => clean(s).replace(/\s+/g, ' ');

/* gives back the checked fields, or the name of the first one that is wrong */
export function check(form) {
  const known = ['form-name', 'subject', 'name', 'email', 'trek', 'group', 'dates', 'message', 'website', 'agree'];
  for (const k of form.keys()) if (!known.includes(k) || form.getAll(k).length > 1) return { wrong: 'fields' };
  if (form.get('form-name') !== 'trek-enquiry') return { wrong: 'form' };
  if (clean(form.get('website'))) return { bot: true };

  if (form.get('agree') !== 'yes') return { wrong: 'box about your details' };

  const name = line(line(form.get('name')).replace(/[<>]/g, '')), email = line(form.get('email')), asked = line(form.get('trek')), dates = line(form.get('dates')), message = clean(form.get('message'));
  let group = line(form.get('group'));
  if (name.length < 2 || name.length > 100 || /https?:|www\./i.test(name)) return { wrong: 'name' };
  if (email.length > 254 || !/^[^\s@<>"(),:;\\[\]]{1,64}@[\p{L}\p{N}](?:[\p{L}\p{N}.-]*[\p{L}\p{N}])?\.[\p{L}][\p{L}\p{N}-]*[\p{L}\p{N}]$/iu.test(email) || email.includes('..')) return { wrong: 'email' };
  const trek = Object.hasOwn(TREKS, asked) ? TREKS[asked] : NAMES.has(asked) ? asked : '';
  if (!trek) return { wrong: 'trek' };
  if (group === '' || group === 'not given') group = 'not given';
  else if (!/^\d{1,2}$/.test(group) || +group < 1 || +group > 30) return { wrong: 'group' };
  if (dates.length > 100) return { wrong: 'dates' };
  if (message.length < 10 || message.length > 4000) return { wrong: 'message' };

  /* the subject is written here, so nobody can choose what lands in the inbox */
  const start = message.startsWith('Booking request\n') && /^Start date: (\d{1,2} [A-Z][a-z]+ \d{4})$/m.exec(message);
  const subject = start ? `Booking request: ${trek}, ${start[1]}, from ${name}` : (trek === NOT_SURE ? 'Trek enquiry' : 'Trek enquiry: ' + trek) + ' from ' + name;
  return { fields: { 'form-name': 'trek-enquiry', subject, name, email, trek, group, dates: dates || 'not given', message, website: '', agree: 'Yes, to the privacy policy of ' + POLICY } };
}

export default async (request, context) => {
  if (request.method === 'GET' || request.method === 'HEAD') return;
  if (request.method !== 'POST') return say(405, 'Not allowed.');

  /* other websites can't post into this form */
  const from = request.headers.get('origin');
  if (from && from !== new URL(request.url).origin && from !== 'https://www.rajeshtiwari.com.np') return say(403, 'Please send this from our website.');
  if (!/^application\/x-www-form-urlencoded\b/i.test(request.headers.get('content-type') || '')) return say(415, 'Please use the form on our website.');
  if (+(request.headers.get('content-length') || 0) > MAX_BYTES) return say(413, 'That message is too long.');
  const text = await request.text();
  if (text.length > MAX_BYTES) return say(413, 'That message is too long.');

  const got = check(new URLSearchParams(text));
  if (got.bot) return say(200, 'Thank you.');
  if (got.wrong) return say(400, `We couldn't send that. Please check the ${got.wrong} and try again, or email rajyesnt1@gmail.com.`);

  const headers = new Headers(request.headers);
  headers.delete('content-length');
  const stored = await context.next(new Request(request.url, { method: 'POST', headers, body: new URLSearchParams(got.fields).toString() }));
  if (stored.status >= 400) return stored;
  context.waitUntil?.(intake(got.fields, TREKS)); // the visitor doesn't wait for this
  /* our pages only need to know it worked; a browser without JavaScript goes to the thank you page */
  return request.headers.get('sec-fetch-mode') === 'navigate' ? new Response(null, { status: 303, headers: { Location: '/enquiry', 'Cache-Control': 'no-store' } }) : say(200, 'Thank you.');
};

export const config = {
  path: ['/enquiry', '/enquiry/', '/enquiry.html'],
  rateLimit: { windowLimit: 5, windowSize: 180, aggregateBy: ['ip', 'domain'] }
};
