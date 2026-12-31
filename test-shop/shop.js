/* The page of the test shop. Every price and every state comes from the service in engine.js; this file only shows it. */
const SIZES = {"engine.js":643071,"postgres.txt":4569356,"postgres-init.txt":175952,"postgres-files.txt":2869628,"postgres-gist.txt":31364};
const $ = id => document.getElementById(id);
function el(tag, props = {}, ...kids) { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e[k] = v; } e.append(...kids.filter(x => x != null)); return e; }
const day = s => new Date(s.slice(0, 10) + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }), short = s => new Date(s.slice(0, 10) + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const plus = (s, n) => new Date(Date.parse(s + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);

/* ---- opening: bytes received, then the database starts ---- */
async function open() {
  const total = Object.values(SIZES).reduce((a, b) => a + b, 0), got = {};
  const show = () => { const n = Object.values(got).reduce((a, b) => a + b, 0); $('load-bar').style.width = Math.min(96, n / total * 96) + '%'; $('load-text').textContent = n < total * .995 ? `Loading the database: ${(n / 1e6).toFixed(1)} of ${(total / 1e6).toFixed(1)} MB` : 'Starting the database…'; };
  async function file(name) {
    const r = await fetch(name); if (!r.ok || !r.body) throw new Error(name + ' ' + r.status);
    const reader = r.body.getReader(), parts = []; got[name] = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); got[name] += value.length; show(); }
    const text = atob(await new Blob(parts).text()), bytes = new Uint8Array(text.length); for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
    return new Blob([bytes]);
  }
  const unzip = async b => new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).blob();
  got['engine.js'] = 0; const engine = import('./engine.js').then(m => { got['engine.js'] = SIZES['engine.js'] ?? 0; show(); return m; });
  const [m, wasm, init, data, gist] = await Promise.all([engine, file('postgres.txt').then(unzip), file('postgres-init.txt').then(unzip), file('postgres-files.txt').then(unzip), file('postgres-gist.txt')]);
  return m.startEngine({ wasm: await wasm.arrayBuffer(), initdb: await init.arrayBuffer(), data, gist: new Blob([gist], { type: 'application/x-gzip' }) });
}

let E, treks = [], departures = [], quote = null, payment = null, timer = 0, asked = 0, seen = 0;
const F = { trek: 'mardi-himal', kind: 'PRIVATE', date: '', dep: '', pax: 2, nation: 'DK', name: 'Anna Berg', email: 'anna@example.com', terms: false };
const names = new Intl.DisplayNames(['en'], { type: 'region' }), NATIONS = ['DK', 'AU', 'AT', 'BE', 'CA', 'CN', 'FR', 'DE', 'IN', 'IE', 'IL', 'IT', 'JP', 'KR', 'MY', 'NL', 'NZ', 'NO', 'PL', 'SG', 'ES', 'LK', 'SE', 'CH', 'GB', 'US'];

/* ---- the shop ---- */
function view(which) { for (const v of ['view-form', 'bank', 'done']) $(v).hidden = v !== which; if (which !== 'view-form') $(which).focus({ preventScroll: true }); }
function tab(which) { $('app').dataset.tab = which; for (const t of ['shop', 'back']) $('tab-' + t).setAttribute('aria-selected', String(t === which)); if (which === 'back') { seen = -1; $('tab-new').textContent = ''; } scrollTo({ top: 0 }); }
function drawForm() {
  const group = F.kind === 'GROUP', here = departures.filter(d => d.route_id === F.trek && d.seats_left > 0);
  $('date-box').hidden = group; $('dep-box').hidden = !group; $('f-pax').textContent = String(F.pax); $('less').disabled = F.pax <= 1; $('more').disabled = F.pax >= 20;
  $('f-dep').replaceChildren(...(here.length ? here.map(d => el('option', { value: d.id }, `${short(d.start_date)}, ${d.seats_left} ${d.seats_left === 1 ? 'place' : 'places'} left`)) : [el('option', { value: '' }, 'No sample date for this trek')])); if (!here.some(d => d.id === F.dep)) F.dep = here[0]?.id ?? ''; $('f-dep').value = F.dep;
}
function ask() { clearTimeout(timer); timer = setTimeout(price, 200); }
async function price() {
  const mine = ++asked, group = F.kind === 'GROUP'; quote = null; $('pay').disabled = true;
  if (group && !F.dep) { bill('There is no sample group date for this trek. Try Mardi Himal, Annapurna Base Camp, Everest Base Camp or Annapurna Circuit.'); return; }
  const r = await E.call('POST', '/api/v1/quotes/calculate', { route_id: F.trek, travelers: Array.from({ length: F.pax }, () => ({ nationality_iso2: F.nation })), departure_type: F.kind, ...(group ? { departure_id: F.dep } : { start_date: F.date }) });
  if (mine !== asked) return;
  if (r.status !== 200) { bill(r.body.error.message); return; }
  quote = r.body; bill(); $('pay').disabled = false;
}
function bill(message) {
  if (message) { $('bill').replaceChildren(el('p', { class: 'oops', style: 'margin:0' }, message)); $('pay').textContent = 'Pay'; return; }
  const q = quote.quote, line = (a, b, c = '') => [el('dt', { class: c }, a), el('dd', { class: c }, b)], permits = q.permits.lines.map(l => `${l.name} (${l.each ? l.each.text : 'to confirm'} each)`).join(', ');
  $('bill').replaceChildren(...[el('dl', {}, ...line(`${q.pax} × ${q.per_person.text}`, q.trek.text), ...line(q.guides.count === 1 ? 'Guide' : `${q.guides.count} guides`, q.guides.extra_fee.amount_minor ? q.guides.extra_fee.text : 'Included'), ...line('Permits', 'Included'), ...line('Total', q.total.text), ...line(q.pay_in_full ? 'Pay now, all of it' : 'Pay now, 20% deposit', q.deposit.text, 'now'), ...(q.pay_in_full ? [] : line(`The rest by ${short(q.balance_due_on)}`, q.balance.text))),
    permits ? el('p', { class: 'soft' }, `Permits inside this price: ${permits}.`) : null, q.pay_in_full ? el('p', { class: 'soft' }, 'The trek starts in 30 days or less, so the whole price is due now.') : null].filter(Boolean));
  $('terms').textContent = 'I accept the terms: ' + q.terms.charAt(0).toLowerCase() + q.terms.slice(1); $('pay').textContent = `Pay ${q.deposit.text}`;
}
function oops(text) { $('form-oops').textContent = text ?? ''; $('form-oops').hidden = !text; }
async function start(path, body) {
  const r = await E.call('POST', path, body, E.newKey());
  if (r.status !== 201) return r.body.error;
  payment = r.body; bankPage(r.body.action.url.split('/').pop()); return null;
}
function bankPage(id) {
  const s = E.session(id), go = work => async e => { for (const b of $('bank').querySelectorAll('button')) b.disabled = true; e.currentTarget.textContent = 'One moment…'; await work(); };
  $('bank').replaceChildren(el('h2', {}, 'Test bank'), el('p', {}, `Trail Trust Travel, booking ${s.reference}`), el('p', { class: 'sum num' }, s.amount.text), el('p', {}, 'A pretend bank page. Choose what the customer does.'),
    el('button', { class: 'main', onclick: go(async () => { await E.pay(id, 'once'); await result(); }) }, 'Pay with the test card'),
    el('button', { onclick: go(async () => { await E.refuse(id); await result(); }) }, 'The card is refused'),
    el('button', { onclick: go(async () => { await E.pay(id, 'never'); await result(true); }) }, 'Pay, then lose the internet before coming back'),
    el('button', { onclick: go(async () => { await E.pay(id, 'twice'); await result(); }) }, 'Pay, and the bank reports it twice'));
  view('bank'); scrollTo({ top: 0 });
}
async function result(lost = false) {
  if (lost) {
    $('done').replaceChildren(el('h2', {}, 'The shop has not heard about this payment'), el('p', {}, 'The customer paid, but the connection broke and the bank sent no message. In real life this happens now and then. The shop asks the bank by itself every few minutes.'), el('div', { class: 'row' }, el('button', { class: 'main', onclick: async e => { e.currentTarget.disabled = true; await E.wait(10); await result(); } }, 'Let 10 minutes pass')));
    view('done'); scrollTo({ top: 0 }); await behind(); return;
  }
  const { body: v } = await E.call('POST', '/api/v1/payments/status', { payment_token: payment.payment_token }), rest = v.still_to_pay.amount_minor;
  const facts = el('dl', { class: 'facts' }, ...[['Reference', v.reference], ['Trek', v.trek], ['Dates', `${short(v.start_date)} to ${short(v.end_date)}`], ['Trekkers', String(v.pax)], ...(v.state === 'paid' ? [['Paid now', v.paid.text]] : []), ['Still to pay', rest ? v.still_to_pay.text + (v.state === 'paid' && !v.problem ? ` by ${short(v.balance_due_on)}` : '') : 'Nothing']].flatMap(([a, b]) => [el('dt', { class: 'soft' }, a), el('dd', {}, b)]));
  const again = el('button', { onclick: home }, 'Book another trek'), title = v.problem ? 'We need to look at this payment' : v.state === 'paid' ? (rest ? 'Your place is booked' : 'Paid in full') : v.state === 'failed' ? 'The card was refused' : 'Still waiting for the bank';
  const say = v.problem ?? (v.state === 'paid' ? (rest ? 'The bank confirmed the deposit, and a receipt is in the mailbox.' : 'The bank confirmed the payment, and a receipt is in the mailbox.') : v.state === 'failed' ? 'Nothing was charged. The customer can try again with the same booking.' : 'The bank has not confirmed this payment yet, so nothing is booked.');
  $('done').replaceChildren(el('h2', {}, title), el('p', {}, say), facts, el('div', { class: 'row' }, v.state === 'failed' && v.pay_token ? el('button', { class: 'main', onclick: () => payAgain(v.pay_token) }, 'Try again') : null, el('button', { class: v.state === 'failed' ? '' : 'main', onclick: () => tab('back') }, 'See what happened behind the counter'), again));
  view('done'); scrollTo({ top: 0 }); await behind();
}
async function payAgain(token) { const e = await start('/api/v1/pay', { pay_token: token, gateway: 'card' }); if (e) { $('done').replaceChildren(el('h2', {}, 'Nothing to pay'), el('p', {}, e.message), el('div', { class: 'row' }, el('button', { class: 'main', onclick: home }, 'Back to the shop'))); view('done'); } tab('shop'); }
async function home() { payment = null; F.terms = false; $('f-terms').checked = false; view('view-form'); await refresh(); scrollTo({ top: 0 }); }
async function refresh() { departures = (await E.call('GET', '/api/v1/departures')).body.departures; const min = plus(E.today(), 2); $('f-date').min = min; if (F.date < min) { F.date = plus(E.today(), 100); $('f-date').value = F.date; } drawForm(); await price(); }

/* ---- behind the counter ---- */
const WHY = { paid_twice: 'The customer paid twice. One payment has to go back.', paid_but_group_full: 'Paid after the reserved time had run out, and the group is full. Offer another date or a refund.', paid_after_cancelling: 'Paid after the booking was cancelled.', amount_differs: 'The bank received a different amount than we asked for.', unknown_payment: 'The bank reported a payment we do not know.', missing_here: 'The bank has a payment that we do not have.', missing_there: 'We have a payment that the bank does not have.', could_not_check: 'We could not reach the bank after many tries.' };
const ACCOUNT = { gateway_clearing: 'Received at the bank', customer_deposits: 'Held for customers until they trek', fx_clearing: 'Currency exchange' };
async function behind() {
  const b = await E.behind(), today = E.today(), none = t => el('p', { class: 'soft' }, t);
  $('today').textContent = day(today);
  $('bookings').replaceChildren(...(b.bookings.length ? b.bookings.map(x => el('div', { class: 'card booking' }, el('b', {}, `${x.reference} ${x.trek}`), el('span', { class: 'state' + (x.money === 'none' ? '' : ' ok') }, x.money === 'balance_paid' ? 'Paid in full' : x.money === 'deposit_paid' ? 'Deposit paid' : x.hold ? 'Seats reserved, not paid' : 'Not paid'), el('span', { class: 'soft' }, `${short(x.start_date)}, ${x.pax} ${x.pax === 1 ? 'person' : 'people'}`), el('span', { class: 'soft num', style: 'text-align:right' }, x.due ? x.paid : `${x.paid} paid, ${x.left} left`))) : [none('None yet. Make one in the shop.')]));
  $('mails').replaceChildren(...(b.mails.length ? b.mails.map((m, i) => { const token = /pay#(\S+)/.exec(m.body)?.[1]; return el('details', { class: 'card mail', open: i === 0 }, el('summary', {}, m.subject), el('p', { class: 'soft' }, `To ${m.to_address}, ${short(m.created_at)}`), el('pre', {}, m.body.replace(/pay#\S+/, 'pay (link)')), token ? el('button', { class: 'main', onclick: () => payAgain(token) }, 'Open the payment link') : null); }) : [none('None yet. Receipts and reminders show up here instead of being sent.')]));
  $('problem-box').hidden = b.problems.length === 0; $('problems').replaceChildren(...b.problems.map(p => el('div', { class: 'card' }, el('b', {}, p.reference ? `Booking ${p.reference}` : 'Unknown booking'), el('p', {}, WHY[p.detail.reason] ?? String(p.detail.reason)))));
  $('ledger').replaceChildren(b.ledger.length ? el('table', {}, el('thead', {}, el('tr', {}, el('th', {}, 'Account'), el('th', {}, 'In'), el('th', {}, 'Owed'))), el('tbody', {}, ...b.ledger.map(l => el('tr', {}, el('td', {}, ACCOUNT[l.account] ?? l.account), el('td', {}, l.debit), el('td', {}, l.credit))))) : none('No payments yet. Every payment is written down twice, as money in and as money owed, and both sides must be equal.'));
  $('checks').replaceChildren(b.checks.length ? el('div', { class: 'card' }, ...b.checks.map(c => el('p', {}, `${short(c.day)}: ${c.n} ${c.n === 1 ? 'payment' : 'payments'}, ${c.result === 'match' ? 'both sides agree' : c.result === 'missing_here' ? 'missing on our side' : c.result === 'missing_there' ? 'missing at the bank' : 'the amounts differ'}`))) : none('Runs every morning for the day before. Go one day later after a payment to see it.'));
  const steps = b.bookings.filter(x => x.money === 'deposit_paid').flatMap(x => [35, 30, 21].map(n => ({ on: plus(x.start_date, -n), n }))).filter(s => s.on > today).sort((x, y) => x.on < y.on ? -1 : 1), next = steps[0];
  $('next-mail').hidden = !next; if (next) { $('next-mail').textContent = `Go to ${short(next.on)}, next reminder`; $('next-mail').onclick = e => move(e.currentTarget, () => E.forward(next.on)); }
  if (seen >= 0 && b.mails.length > seen && $('app').dataset.tab === 'shop') $('tab-new').textContent = ` (${b.mails.length - seen})`; if (seen < 0) seen = b.mails.length;
}
async function move(button, work) { const all = document.querySelectorAll('.day button'), label = button.textContent; for (const b of all) b.disabled = true; button.textContent = 'One moment…'; await work(); button.textContent = label; for (const b of all) b.disabled = false; await behind(); if (!$('view-form').hidden) await refresh(); }

/* ---- start ---- */
async function boot(saved) {
  try { E = await open(); } catch (e) { $('load').replaceChildren(el('h2', {}, "The test shop couldn't open"), el('p', {}, 'This browser could not start the database. Please try the newest Chrome, Edge, Firefox or Safari, and reload the page.'), el('p', { class: 'soft' }, String(e && e.message))); return; }
  treks = (await E.call('GET', '/api/v1/treks')).body.treks; Object.assign(F, saved);
  $('f-trek').replaceChildren(...treks.map(t => el('option', { value: t.id }, `${t.name}, ${t.days} days, ${t.from.text}`))); $('f-trek').value = F.trek;
  $('f-nation').replaceChildren(...NATIONS.map(c => el('option', { value: c }, names.of(c)))); $('f-nation').value = F.nation; $(F.kind === 'GROUP' ? 'f-group' : 'f-private').checked = true; $('f-date').value = F.date; $('f-name').value = F.name; $('f-email').value = F.email;
  $('f-trek').onchange = e => { F.trek = e.target.value; F.dep = ''; drawForm(); ask(); }; $('f-date').onchange = e => { F.date = e.target.value; ask(); }; $('f-dep').onchange = e => { F.dep = e.target.value; ask(); }; $('f-nation').onchange = e => { F.nation = e.target.value; ask(); };
  for (const id of ['f-private', 'f-group']) $(id).onchange = e => { F.kind = e.target.value; drawForm(); ask(); };
  $('less').onclick = () => { F.pax--; drawForm(); ask(); }; $('more').onclick = () => { F.pax++; drawForm(); ask(); };
  $('f-name').oninput = e => { F.name = e.target.value; }; $('f-email').oninput = e => { F.email = e.target.value; }; $('f-terms').onchange = e => { F.terms = e.target.checked; oops(); };
  $('form').onsubmit = async e => { e.preventDefault(); if (!quote) return; oops(); $('pay').disabled = true; const bad = await start('/api/v1/checkout', { quote_token: quote.quote_token, gateway: 'card', customer: { name: F.name, email: F.email, country_iso2: F.nation }, terms_accepted: F.terms }); $('pay').disabled = false; if (bad) { oops(bad.message); if (['quote_expired', 'sold_out'].includes(bad.code)) await refresh(); } else await behind(); };
  $('tab-shop').onclick = () => tab('shop'); $('tab-back').onclick = () => tab('back'); $('day1').onclick = e => move(e.currentTarget, () => E.wait(1440)); $('day7').onclick = e => move(e.currentTarget, () => E.wait(10080));
  $('load').hidden = true; $('app').hidden = false; $('tabs').hidden = false; await refresh(); await behind();
}
self.claude?.hot?.snapshot?.(() => ({ ...F, terms: false }));
if (self.claude?.hot?.ready) self.claude.hot.ready(boot); else boot(self.claude?.hot?.data ?? {});
