/* Rules of the CRM, with no page code: stages, money, refunds, what is due, reading form emails, email wording. */
if (typeof module === 'object') globalThis.TREKS = require('./treks.js').TREKS;

const STAGES = [
  { id: 'new', name: 'New', hint: 'Nobody has answered yet' },
  { id: 'replied', name: 'Replied', hint: 'Waiting for their dates or questions' },
  { id: 'quoted', name: 'Quoted', hint: 'They have a price' },
  { id: 'booked', name: 'Booked', hint: 'Deposit paid' },
  { id: 'done', name: 'Completed', hint: 'Back from the trek' },
];
const CLOSED = { id: 'closed', name: 'Closed', hint: 'Not going ahead' };
const stageName = id => (STAGES.find(s => s.id === id) || CLOSED).name;
const REASONS = ['No answer', 'Too expensive', "Dates didn't work", 'Chose someone else', 'Cancelled a booking', 'Other', 'Spam'];
const SOURCES = ['Website', 'Booking page', 'Email', 'WhatsApp', 'Phone', 'Walk-in', 'Friend or past customer', 'Other'];
const DEPOSIT = 0.10;          // the 10% on the Contact page
const REPLY_HOURS = 48;        // the form tells people to expect an answer within two days
const KEEP_MONTHS = 12;        // the privacy page: enquiries without a booking are deleted after 12 months

const trekOf = slug => TREKS.find(t => t.slug === slug) || null;
const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
function matchTrek(text) {
  const n = norm(text);
  if (!n) return '';
  const hit = TREKS.find(t => norm(t.name) === n || norm(t.slug) === n);
  if (hit) return hit.slug;
  const part = TREKS.find(t => n.includes(norm(t.slug)) || n.includes(norm(t.name)));
  return part ? part.slug : '';
}

/* Dates are local days written YYYY-MM-DD. */
const pad = n => String(n).padStart(2, '0');
const dayOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(asDate(s));
const asDate = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addDays = (s, n) => { const d = asDate(s); d.setDate(d.getDate() + n); return dayOf(d); };
const daysBetween = (a, b) => Math.round((asDate(b) - asDate(a)) / 864e5);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const showDay = (s, year) => { if (!isDay(s)) return ''; const d = asDate(s); return d.getDate() + ' ' + MON[d.getMonth()] + (year === false ? '' : ' ' + d.getFullYear()); };
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const longDay = s => { if (!isDay(s)) return ''; const d = asDate(s); return d.getDate() + ' ' + LONG[d.getMonth()] + ' ' + d.getFullYear(); };
const count = (n, one, many) => n + ' ' + (n === 1 ? one : many || one + 's');

/* Money, in US dollars like the site. */
const num = v => { const n = typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(/,/g, '')); return isFinite(n) ? n : 0; };
const cents = n => Math.round(n * 100) / 100;
const usd = n => { n = cents(num(n)); const s = Math.abs(n).toFixed(2).replace(/\.00$/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (n < 0 ? '-' : '') + 'USD ' + s; };
const people = r => Math.max(0, Math.round(num(r.group)));
function money(r) {
  const total = Math.max(0, cents(num(r.price) * people(r) + num(r.adjust)));
  const deposit = cents(total * DEPOSIT);
  let paid = 0;
  for (const p of r.payments || []) paid += (p.k === 'out' ? -1 : 1) * num(p.a);
  paid = cents(paid);
  return { total, deposit, paid, left: cents(Math.max(0, total - paid)), depositPaid: total > 0 && paid >= deposit };
}
/* Contact page: 30 days or more, all of the deposit; 14 to 29, half; less than 14, none. */
function refund(start, cancelled, depositPaid) {
  if (!isDay(start) || !isDay(cancelled)) return null;
  const days = daysBetween(cancelled, start), share = days >= 30 ? 1 : days >= 14 ? .5 : 0;
  return { days, share, amount: cents(num(depositPaid) * share) };
}
const endDay = r => { const t = trekOf(r.trek); return isDay(r.start) ? addDays(r.start, (num(r.days) || (t ? t.days : 1)) - 1) : ''; };

/* What has to be ready before a booked trek starts. */
function checklist(r) {
  const t = trekOf(r.trek);
  return [
    { k: 'passport', name: 'Passport details received' },
    { k: 'photos', name: 'Permit photos received' },
    { k: 'insurance', name: 'Insurance and emergency phone received' },
    ...(t ? t.permits : []).map(([k, name]) => ({ k: 'permit-' + k, name: name.replace(/ \(.*\)$/, '') + ' ready' })),
    { k: 'guide', name: 'Guide confirmed' },
    { k: 'transport', name: 'Transport arranged' },
  ].map(c => ({ ...c, done: !!(r.checks || {})[c.k] }));
}

/* Other booked treks that need the same guide on the same days. */
function clashes(r, recs) {
  const g = norm(r.guide), mine = isDay(r.start) && endDay(r);
  if (!g || !mine || r.stage !== 'booked') return [];
  return recs.filter(o => o.id !== r.id && o.stage === 'booked' && norm(o.guide) === g && isDay(o.start) && o.start <= mine && endDay(o) >= r.start);
}

/* The list on the Today page. level 0 is late, 1 is today, 2 is soon. */
function tasks(recs, now = new Date()) {
  const today = dayOf(now), out = [];
  const add = (r, kind, level, title, detail, when, sort) => out.push({ key: r.id + ':' + kind, id: r.id, kind, level, title, detail, when, sort });
  const late = n => n === 1 ? '1 day late' : n + ' days late';
  for (const r of recs) {
    const who = r.name || r.email || 'someone', t = trekOf(r.trek), trek = t ? t.name : 'No trek chosen';
    const created = new Date(r.createdAt || now), open = ['new', 'replied', 'quoted'].includes(r.stage);
    if (r.stage === 'new') {
      const due = new Date(+created + REPLY_HOURS * 36e5), d = daysBetween(today, dayOf(due));
      const over = now > due, level = over ? 0 : d <= 0 ? 1 : 2;
      add(r, 'reply', level, r.booking ? who + ' wants to book' : 'Reply to ' + who, [trek, people(r) ? count(people(r), 'person', 'people') : '', isDay(r.start) ? 'starting ' + showDay(r.start) : r.dates].filter(Boolean).join(', '),
        over ? late(Math.max(1, -d)) : d <= 0 ? 'Answer today' : 'Answer by ' + showDay(dayOf(due), false), +due);
    }
    if (isDay(r.nextDate) && r.stage !== 'closed' && r.stage !== 'new') {
      const d = daysBetween(today, r.nextDate);
      if (d <= 0) add(r, 'next', d < 0 ? 0 : 1, (r.next || 'Follow up') + ': ' + who, trek + ', ' + stageName(r.stage).toLowerCase(), d < 0 ? late(-d) : 'Today', +asDate(r.nextDate));
    } else if (r.stage === 'quoted' && !isDay(r.nextDate)) {
      const quiet = daysBetween(dayOf(new Date(r.stageAt || r.createdAt || now)), today);
      if (quiet >= 5) add(r, 'quiet', 1, 'Ask ' + who + ' about the quote', trek + ', ' + usd(money(r).total), 'Sent ' + quiet + ' days ago', +asDate(today) - quiet);
    }
    if (r.stage === 'replied' && !isDay(r.nextDate)) {
      const quiet = daysBetween(dayOf(new Date(r.stageAt || r.createdAt || now)), today);
      if (quiet >= 4) add(r, 'silent', 1, 'Check if ' + who + ' has answered', trek + ', no next step set', 'Quiet for ' + quiet + ' days', +asDate(today) - quiet);
    }
    if (r.stage === 'booked') {
      const m = money(r);
      if (!isDay(r.start)) add(r, 'start', 1, 'Set the start date for ' + who, trek + ' is booked but has no date', 'Today', +asDate(today));
      else {
        const d = daysBetween(today, r.start), miss = checklist(r).filter(c => !c.done).length;
        if (today > endDay(r)) add(r, 'finish', 1, 'Welcome ' + who + ' back', 'Mark ' + trek + ' as completed and ask how it went', 'Ended ' + showDay(endDay(r), false), +asDate(endDay(r)));
        else if (d >= 0 && d <= 30 && (miss || m.left > 0 || !m.total)) {
          const bits = [miss ? count(miss, 'thing') + ' to arrange' : '', m.left > 0 ? usd(m.left) + ' to collect' : '', m.total ? '' : 'no price set'].filter(Boolean).join(', ');
          add(r, 'prepare', d <= 7 ? 1 : 2, 'Get ' + trek + ' ready for ' + who, bits, d === 0 ? 'Starts today' : d === 1 ? 'Starts tomorrow' : 'Starts in ' + d + ' days', +asDate(r.start));
        }
      }
    }
    if ((open || r.stage === 'closed') && !r.bookedAt) {
      const limit = new Date(created); limit.setMonth(limit.getMonth() + KEEP_MONTHS);
      if (now >= limit) add(r, 'expire', 2, 'Delete the old enquiry from ' + who, 'Your privacy page promises this after ' + KEEP_MONTHS + ' months without a booking', 'From ' + MON[created.getMonth()] + ' ' + created.getFullYear(), +asDate(today) + 1e9);
    }
  }
  return out.sort((a, b) => a.level - b.level || a.sort - b.sort);
}

/* An email from the website's form (sent by Netlify). Returns null when it isn't one, or when it is one of our own tests. */
function parseForm(body) {
  const text = String(body || '').replace(/\r\n?/g, '\n').replace(/\n-{2,}\s*\nUnsubscribe[\s\S]*$/, '\n');
  const lines = text.split('\n'), keys = ['name', 'email', 'trek', 'group', 'dates', 'message', 'website', 'subject'], got = {};
  let last = -1;
  lines.forEach((l, i) => { if (/^Subject:\s*$/i.test(l)) last = i; });
  let at = '';
  lines.forEach((l, i) => {
    const m = l.match(/^([A-Za-z]+):\s*$/), k = m && m[1].toLowerCase();
    // Inside the message only the form's own closing "Subject:" starts a new field, so a customer may write "Dates:" on a line.
    if (k && keys.includes(k) && !(k in got) && (at !== 'message' || (k === 'subject' && i === last) || k === 'website')) { at = k; got[k] = []; }
    else if (at) got[at].push(l);
  });
  const v = k => (got[k] || []).join('\n').trim(), blank = s => /^not given$/i.test(s) ? '' : s;
  if (!got.name || !got.email || !got.message) return null;
  if (/Test sent by Claude/.test(v('message'))) return null;
  const asked = v('trek'), wish = parseBooking(v('message'));
  return { name: v('name').slice(0, 120), email: v('email').slice(0, 254), trek: matchTrek(asked), asked: /not.sure/i.test(asked) ? '' : asked.slice(0, 80),
    group: Math.min(99, Math.max(0, parseInt(blank(v('group')), 10) || 0)), dates: blank(v('dates')).slice(0, 200), message: v('message').slice(0, 6000), phone: '', country: '', source: 'Website', ...wish };
}
/* The booking page writes its answers as lines at the top of the message (see book.js on the website). Only that first block is read,
   so whatever the customer types below it stays their message. */
function parseBooking(text) {
  const [top, ...rest] = String(text).split('\n\n'), lines = top.split('\n').map(l => l.trim());
  if (lines[0] !== 'Booking request') return {};
  const at = k => (lines.find(l => l.startsWith(k + ': ')) || '').slice(k.length + 2).trim(), out = { booking: true, source: 'Booking page', ref: at('Reference').slice(0, 12) };
  const d = at('Start date').match(/^(\d{1,2}) (\w+) (\d{4})$/), m = d ? LONG.indexOf(d[2]) : -1, day = m >= 0 ? d[3] + '-' + pad(m + 1) + '-' + pad(+d[1]) : '';
  if (isDay(day) && dayOf(asDate(day)) === day) out.start = day;
  out.phone = at('Phone or WhatsApp').slice(0, 40); out.country = at('Country').slice(0, 60);
  out.message = [at('Trekked before') && 'Trekked before: ' + at('Trekked before'), rest.join('\n\n').trim()].filter(Boolean).join('\n\n').slice(0, 6000);
  return out;
}
const isEmail = s => /^[^\s@<>"',;:()]+@[^\s@<>"',;:()]+\.[^\s@<>"',;:()]+$/.test(s || '');

/* Email wording. {words in braces} are filled in from the enquiry. Anything the page doesn't know becomes ____ and is listed. */
const SIGN = 'Rajesh\nTrail Trust Travel\nLakeside, Pokhara\nwww.rajeshtiwari.com.np';
const EMAILS = [
  { id: 'reply', name: 'First reply', next: ['replied', 3, 'Check for an answer'], s: 'Your {trek} trek',
    b: 'Hi {first},\n\nThanks for writing to us about {trek}.\n\nThe trek takes {days} days and usually costs {range} per person. The exact price depends on your dates and the size of your group. To send you a proper quote, I need to know:\n\n- Which day would you like to start?\n- How many of you are coming?\n- Have you trekked before, and how often do you walk or exercise now?\n\nYou don\'t pay anything until you decide to book.\n\nBest wishes,\n{sign}' },
  { id: 'advise', name: 'Help them choose a trek', next: ['replied', 3, 'Check for an answer'], s: 'Your trek in Nepal',
    b: 'Hi {first},\n\nThanks for writing to us. I can suggest a trek if you tell me a little more:\n\n- How many days do you have in Nepal, and in which month?\n- How many of you are coming?\n- Have you trekked before, and how often do you walk or exercise now?\n- Do you want famous views, or a quieter trail?\n\nYou can see all ten treks here: https://www.rajeshtiwari.com.np/treks\n\nBest wishes,\n{sign}' },
  { id: 'quote', name: 'Quote', next: ['quoted', 5, 'Ask about the quote'], s: 'Quote for {trek}, starting {start}',
    b: 'Hi {first},\n\nHere is your quote.\n\nTrek: {trek}, {days} days\nStart: {start}, from {from}\nGroup: {people}\nPrice: {price} per person, {total} in total\n\nThis includes:\n{included}\n\nIt doesn\'t include international flights, your visa, travel insurance, or hotels before and after the trek.\n\nTo book, you pay a 10% deposit of {deposit}. You pay the other {balance} before the trek starts.\n\nIf you cancel 30 days or more before the start, you get the whole deposit back. Between 14 and 29 days it\'s half. After that we can\'t return it.\n\nIf you\'d like to go ahead, reply to this email and I\'ll tell you how to pay the deposit.\n\nBest wishes,\n{sign}' },
  { id: 'chase', name: 'Ask about the quote', next: ['', 7, 'Last check on the quote'], s: 'Your quote for {trek}',
    b: 'Hi {first},\n\nHave you had time to look at the quote for {trek}?\n\nIf the price or the dates don\'t work for you, tell me and I\'ll see what I can change. If you\'ve made other plans, that\'s fine too. Just let me know and I\'ll close your enquiry.\n\nBest wishes,\n{sign}' },
  { id: 'booked', name: 'Deposit received', next: ['booked', 0, ''], s: 'You\'re booked: {trek}, {start}',
    b: 'Hi {first},\n\nYour {paid} has arrived, so your trek is booked. {trek} starts on {start}.\n\nBefore then I need these from everyone in your group:\n\n- A photo of the passport page with your details, for the permits\n- A passport-size photo\n- The name of your insurance company, your policy number and their emergency phone number\n\nPlease check that the insurance covers trekking up to {max} m, medical treatment and helicopter rescue.\n\nThe rest of the price is {left}. You pay it before the trek starts.\n\nThis list helps with packing: https://www.rajeshtiwari.com.np/guide#packing\n\nBest wishes,\n{sign}' },
  { id: 'prepare', name: 'Before the trek', next: ['', 0, ''], s: 'Your {trek} trek starts on {start}',
    b: 'Hi {first},\n\nYour trek starts soon, on {start}, from {from}.\n\n{missing}{due}Please send me the name of your hotel and the day you arrive, and I\'ll tell you when we pick you up.\n\nHere is the packing list again: https://www.rajeshtiwari.com.np/guide#packing\n\nSee you soon,\n{sign}' },
  { id: 'thanks', name: 'After the trek', next: ['done', 0, ''], s: 'How was {trek}?',
    b: 'Hi {first},\n\nThank you for trekking with us. I hope you got home safely.\n\nCould you reply with a few lines about how it went, good or bad? If you don\'t mind, I\'d like to put them on our website with your first name and country.\n\nBest wishes,\n{sign}' },
  { id: 'cancel', name: 'Booking cancelled', next: ['closed', 0, ''], s: 'Your {trek} booking is cancelled',
    b: 'Hi {first},\n\nI\'ve cancelled your {trek} trek that was due to start on {start}.\n\n{refund}\n\nIf you\'d like to come another time, write to me and we\'ll find new dates.\n\nBest wishes,\n{sign}' },
];
const emailFor = r => ({ new: r.booking && trekOf(r.trek) ? 'quote' : trekOf(r.trek) ? 'reply' : 'advise', replied: 'quote', quoted: 'chase', done: 'thanks', closed: 'cancel' })[r.stage]
  || (isDay(r.start) && endDay(r) < dayOf(new Date()) ? 'thanks' : isDay(r.start) && daysBetween(dayOf(new Date()), r.start) <= 21 ? 'prepare' : 'booked');

function compose(id, r, custom = {}, today = dayOf(new Date())) {
  const e = EMAILS.find(x => x.id === id) || EMAILS[0], own = (custom.emails || {})[e.id] || {}, t = trekOf(r.trek), m = money(r), gaps = new Set();
  const need = (v, name) => v || (gaps.add(name), '____');
  const priced = v => need(m.total > 0 && v, 'the price and group size');
  const miss = checklist(r).filter(c => !c.done && ['passport', 'photos', 'insurance'].includes(c.k));
  const words = { passport: 'a photo of your passport page', photos: 'a passport-size photo of each person', insurance: 'your insurance company, policy number and their emergency phone number' };
  const back = refund(r.start, r.cancelledOn || today, Math.min(m.paid, m.deposit || m.paid));
  const map = {
    first: () => (r.name || '').trim().split(/\s+/)[0] || 'there',
    name: () => r.name || 'there',
    trek: () => need(t ? t.name : r.asked, 'the trek'),
    days: () => need(String(num(r.days) || (t ? t.days : '')), 'the number of days'),
    range: () => need(t && usd(t.lo) + ' to ' + usd(t.hi).replace('USD ', ''), 'the trek'),
    max: () => need(t && t.max.toLocaleString('en-US'), 'the trek'),
    from: () => t ? t.route.split(' ')[0] : 'Pokhara',
    start: () => need(longDay(r.start), 'the start date'),
    people: () => need(people(r) && count(people(r), 'person', 'people'), 'the group size'),
    price: () => need(num(r.price) > 0 && usd(r.price), 'the price per person'),
    total: () => priced(usd(m.total)), deposit: () => priced(usd(m.deposit)), balance: () => priced(usd(m.total - m.deposit)), left: () => priced(usd(m.left)),
    paid: () => need(m.paid > 0 && (m.paid <= m.deposit + .005 || !m.total ? 'deposit of ' : 'payment of ') + usd(m.paid), 'the deposit payment'),
    included: () => t ? t.inc.map(x => '- ' + x).join('\n') : need('', 'the trek'),
    missing: () => miss.length ? 'I still need these from you:\n\n' + miss.map(c => '- ' + words[c.k]).join('\n') + '\n\n' : '',
    due: () => m.total > 0 && m.left > 0 ? 'The rest of the price is ' + usd(m.left) + '. You pay it before the trek starts.\n\n' : '',
    refund: () => !back ? need('', 'the start date') : m.paid <= 0 ? 'You hadn\'t paid a deposit, so there is nothing to return.'
      : 'You wrote to us ' + (back.days < 0 ? 'after the start' : count(back.days, 'day') + ' before the start') + ', so ' + (back.share === 1 ? 'you get the whole deposit back: ' + usd(back.amount) + '.' : back.share ? 'you get half of the deposit back: ' + usd(back.amount) + '.' : 'under our booking terms we can\'t return the deposit.'),
    sign: () => custom.sign || SIGN,
  };
  const fill = s => String(s).replace(/\{(\w+)\}/g, (all, k) => map[k] ? map[k]() : all);
  const subject = fill(own.s ?? e.s).replace(/\s+/g, ' ').trim(), body = fill(own.b ?? e.b);
  return { subject, body, gaps: [...gaps], next: e.next, name: e.name };
}

/* Spreadsheet export. A leading ' stops a cell that starts with = + - @ from running as a formula. */
const cell = v => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
function csv(recs) {
  const head = ['Name', 'Email', 'Phone', 'Country', 'Stage', 'Trek', 'Group size', 'Start date', 'Dates they gave', 'Price per person (USD)', 'Total (USD)', 'Paid (USD)', 'Left to pay (USD)', 'Guide', 'Came from', 'Enquiry date', 'Closed because', 'Message'];
  const rows = recs.map(r => { const m = money(r), t = trekOf(r.trek); return [r.name, r.email, r.phone, r.country, stageName(r.stage), t ? t.name : r.asked, people(r) || '', r.start, r.dates, r.price || '', m.total || '', m.paid || '', m.total ? m.left : '', r.guide, r.source, r.createdAt ? dayOf(new Date(r.createdAt)) : '', r.stage === 'closed' ? r.reason : '', r.message]; });
  return '\ufeff' + [head, ...rows].map(x => x.map(cell).join(',')).join('\r\n');
}

/* One row per person: everything from the same email address belongs together. */
function customers(recs) {
  const g = new Map();
  for (const r of recs) {
    const k = String(r.email || '').trim().toLowerCase() || r.id, x = g.get(k) || { key: k, list: [], treks: 0, paid: 0 };
    x.list.push(r); x.paid += money(r).paid; if (r.stage === 'done') x.treks++; g.set(k, x);
  }
  return [...g.values()].map(x => { x.list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))); return { ...x, last: x.list[0] }; })
    .sort((a, b) => String(b.last.createdAt).localeCompare(String(a.last.createdAt)));
}

/* Figures for the Numbers page. from is a day or '' for everything. */
function numbers(recs, from, now = new Date()) {
  const inside = iso => iso && (!from || dayOf(new Date(iso)) >= from), real = recs.filter(r => !(r.stage === 'closed' && r.reason === 'Spam'));
  const asked = real.filter(r => inside(r.createdAt)), won = r => !!r.bookedAt, kept = r => won(r) && r.stage !== 'closed';
  const booked = real.filter(r => kept(r) && inside(r.bookedAt)), live = real.filter(r => r.stage === 'booked');
  let received = 0;
  for (const r of real) for (const p of r.payments || []) if (!from || p.d >= from) received += (p.k === 'out' ? -1 : 1) * num(p.a);
  const months = [], end = new Date(now.getFullYear(), now.getMonth(), 1), first = real.reduce((a, r) => r.createdAt && r.createdAt < a ? r.createdAt : a, now.toISOString());
  let at = from ? asDate(from) : new Date(first); at = new Date(at.getFullYear(), at.getMonth(), 1);
  if ((end.getFullYear() - at.getFullYear()) * 12 + end.getMonth() - at.getMonth() > 23) at = new Date(end.getFullYear(), end.getMonth() - 23, 1);
  for (; at <= end; at.setMonth(at.getMonth() + 1)) {
    const k = at.getFullYear() + '-' + pad(at.getMonth() + 1), list = asked.filter(r => dayOf(new Date(r.createdAt)).startsWith(k));
    months.push({ k, name: MON[at.getMonth()], year: at.getFullYear(), n: list.length, won: list.filter(won).length });
  }
  const group = (key, names) => { const g = new Map(); for (const r of asked) { const k = key(r); if (!k) continue; const x = g.get(k) || { name: names(k), n: 0, won: 0 }; x.n++; if (won(r)) x.won++; g.set(k, x); } return [...g.values()].sort((a, b) => b.n - a.n || b.won - a.won); };
  return { asked: asked.length, won: asked.filter(won).length, open: real.filter(r => ['new', 'replied', 'quoted'].includes(r.stage)).length,
    bookedN: booked.length, bookedValue: cents(booked.reduce((s, r) => s + money(r).total, 0)), received: cents(received),
    due: cents(live.reduce((s, r) => s + money(r).left, 0)), quoted: cents(real.filter(r => r.stage === 'quoted').reduce((s, r) => s + money(r).total, 0)), months,
    treks: group(r => r.trek || 'none', k => k === 'none' ? 'No trek chosen' : trekOf(k)?.name || k), sources: group(r => r.source || 'Other', k => k),
    reasons: group(r => r.stage === 'closed' ? r.reason || 'No reason given' : '', k => k) };
}

/* Invented people, for looking around before there are real enquiries. */
function examples(now = new Date()) {
  const T = dayOf(now), at = (d, h = 9) => { const x = asDate(addDays(T, d)); x.setHours(h, 20); return x > now ? new Date(+now - 36e5).toISOString() : x.toISOString(); };
  const mk = (i, name, country, trek, group, stage, created, o = {}) => ({ id: 'example-' + i, name, country, email: norm(name).replace(/ /g, '.') + '@example.com', phone: '', trek, asked: '', group, stage, createdAt: at(created), stageAt: at(o.moved ?? created), source: 'Website', dates: '', message: '', notes: [], payments: [], checks: {}, ...o });
  const pay = (d, a, n) => ({ d: addDays(T, d), a, k: 'in', n });
  return [
    mk(1, 'Marta Lindqvist', 'Sweden', 'mardi-himal', 2, 'new', 0, { booking: true, source: 'Booking page', ref: 'K7M2Q', start: addDays(T, 88), dates: 'A few days either way', message: 'Hi, my sister and I want to do Mardi Himal. We hike at home but have never been above 2,500 m. Is High Camp too much for us?' }),
    mk(2, 'Tom Achterberg', 'Netherlands', '', 4, 'new', -3, { dates: 'April, about 10 days', message: 'Four friends, first time in Nepal. We don\'t know which trek to pick. We like quiet trails more than famous ones.' }),
    mk(3, 'Priya Raman', 'India', 'annapurna-base-camp', 3, 'replied', -5, { moved: -4, next: 'Check for an answer', nextDate: addDays(T, -1), dates: 'Mid April', message: 'Can we do ABC in 9 days instead of 10? My father is 61 and walks every day.' }),
    mk(4, 'Lucas Ferreira', 'Brazil', 'everest-base-camp', 2, 'quoted', -14, { moved: -7, start: addDays(T, 96), price: 1980, dates: 'April', message: 'Looking for a price for EBC in April for two people, with flights from Kathmandu.' }),
    mk(5, 'Hannah Weiss', 'Germany', 'khopra-ridge', 2, 'quoted', -9, { moved: -2, next: 'Ask about the quote', nextDate: addDays(T, 3), start: addDays(T, 71), price: 890, source: 'WhatsApp', phone: '+49 555 0142' }),
    mk(6, 'Daniel and Ruth Okafor', 'United Kingdom', 'poon-hill', 2, 'booked', -40, { moved: -21, bookedAt: at(-21), start: addDays(T, 12), price: 560, guide: 'Suresh', payments: [pay(-21, 112, 'Deposit')], checks: { passport: true, photos: true, 'permit-acap': true, guide: true }, message: 'We are both 58 and want an easy trek with good views.' }),
    mk(7, 'Yuki Tanabe', 'Japan', 'langtang-valley', 1, 'booked', -33, { moved: -26, bookedAt: at(-26), start: addDays(T, 47), price: 1090, payments: [pay(-26, 109, 'Deposit')], checks: { passport: true } }),
    mk(8, 'Claire Fontaine', 'France', 'australian-camp-dhampus', 5, 'booked', -30, { moved: -18, bookedAt: at(-18), start: addDays(T, -3), price: 230, guide: 'Maya', source: 'Friend or past customer', payments: [pay(-18, 115, 'Deposit'), pay(-3, 1035, 'Rest of the price')], checks: { passport: true, photos: true, insurance: true, 'permit-acap': true, 'permit-tims': true, guide: true, transport: true } }),
    mk(9, 'Erik Solberg', 'Norway', 'annapurna-circuit', 2, 'done', -92, { moved: -34, bookedAt: at(-80), start: addDays(T, -48), price: 1380, guide: 'Suresh', payments: [pay(-80, 276, 'Deposit'), pay(-48, 2484, 'Rest of the price')] }),
    mk(10, 'Sofia Marino', 'Italy', 'manaslu-circuit', 2, 'closed', -64, { moved: -50, reason: 'Too expensive', price: 1900 }),
    mk(11, 'Ben Carver', 'Australia', 'mardi-himal', 2, 'closed', -47, { moved: -30, reason: 'No answer' }),
    mk(12, 'Erik Solberg', 'Norway', 'manaslu-circuit', 3, 'replied', -6, { moved: -5, next: 'Send a quote', nextDate: T, dates: 'October', source: 'Email', message: 'We loved the Circuit. Now we want to try Manaslu with a friend in October.' }),
  ];
}

/* Website speed. The website only counts each visit into a range; the ends of the ranges are the same as in netlify/lib/speed.js there. */
const RANGES = { show: [500, 1000, 1500, 2000, 2500, 3000, 4000, 6000, 10000], react: [50, 100, 150, 200, 300, 500, 1000], jump: [10, 50, 100, 150, 250, 500] };
const PAGE_KINDS = { home: 'Home page', treks: 'List of treks', trek: 'Trek pages', book: 'Booking page', journal: 'Journal', article: 'Journal articles', guide: 'Guide', place: 'Pokhara places', search: 'Search', other: 'Other pages' };
function websiteSpeed(docs) {
  /* 3 out of 4 visits stay under the end of this range; null is past the last end */
  const under = (groups, k) => {
    const c = Array(RANGES[k].length + 1).fill(0); let all = 0, s = 0;
    for (const g of groups) c.forEach((_, i) => { const n = num(g[k]?.['r' + i]); c[i] += n; all += n; });
    return all ? { all, end: RANGES[k][c.findIndex(x => (s += x) >= all * .75)] ?? null } : null;
  };
  const time = (x, k) => x.end === null ? 'over ' + RANGES[k].at(-1) / 1000 + ' s' : x.end < 1000 ? x.end + ' ms' : x.end / 1000 + ' s';
  const sum = (device, page) => {
    const g = docs.flatMap(d => page ? [d[device]?.[page]] : Object.values(d[device] || {})).filter(Boolean), show = under(g, 'show'), react = under(g, 'react'), jump = under(g, 'jump');
    return show && { n: show.all, show: time(show, 'show'), slow: show.end === null || show.end > 2500, react: react ? time(react, 'react') : '', jump: !jump ? '' : jump.end !== null && jump.end <= 100 ? 'The page stays still' : 'The page jumps while it loads' };
  };
  const pages = Object.keys(PAGE_KINDS).map(k => ({ name: PAGE_KINDS[k], phone: sum('phone', k), computer: sum('computer', k) })).map(p => ({ ...p, n: (p.phone?.n || 0) + (p.computer?.n || 0) })).filter(p => p.n).sort((a, b) => b.n - a.n);
  return pages.length ? { phone: sum('phone'), computer: sum('computer'), pages } : null;
}

if (typeof module === 'object') module.exports = { websiteSpeed, RANGES, STAGES, REASONS, SOURCES, EMAILS, matchTrek, trekOf, dayOf, addDays, daysBetween, showDay, longDay, usd, money, refund, endDay, checklist, tasks, parseForm, isEmail, compose, emailFor, csv, cell, numbers, examples, stageName, clashes, customers };
