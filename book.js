/* Booking page: choose a trek, a start date and a group, check it, send the request. No payment is taken here.
   The request goes to the same Netlify form as the enquiry form, so it arrives as an email and in the CRM. The CRM reads the
   lines at the top of the message ("Booking request", "Start date: ..."), so change those words in both places. */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const TREKS = JSON.parse($('#bk-treks').textContent), box = $('.bk');
const TO = 'rajyesnt1@gmail.com', WHERE = '/enquiry', DEPOSIT = .1;
const STEPS = ['trek', 'dates', 'you', 'check'], NEXT = ['Choose dates', 'Your details', 'Check it', 'Send request'];
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const read = (w, k, d) => { try { return JSON.parse(w.getItem(k)) ?? d } catch { return d } }, keep = (w, k, v) => { try { w.setItem(k, JSON.stringify(v)) } catch {} };

/* days are written YYYY-MM-DD */
const two = n => String(n).padStart(2, '0'), iso = d => d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate());
const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12) };
const plus = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d) };
const gap = (a, b) => Math.round((day(b) - day(a)) / 864e5);
const say = (s, week) => { const d = day(s); return (week ? DAY[d.getDay()] + ' ' : '') + d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear() };
const today = iso(new Date()), FIRST = plus(today, 2), LAST = plus(today, 548);
const usd = n => 'USD ' + (Math.round(n * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 0 });
const range = (a, b) => usd(a) + ' to ' + usd(b).slice(4);

/* only the choices are kept in the tab, never who is asking: other scripts on the site (ads in the journal) could read that. What comes back is checked. */
const was = Object(read(sessionStorage, 'ttt-book', {})), text = (x, ok) => typeof x === 'string' && ok.test(x) ? x : '';
const B = { trek: text(was.trek, /^[a-z-]{1,40}$/), start: text(was.start, /^\d{4}-\d\d-\d\d$/), flex: text(was.flex, /^[A-Za-z ,]{1,40}$/), group: Math.max(1, Math.min(20, Math.round(+was.group) || 2)), name: '', email: '', phone: '', country: '', walked: '', note: '', ref: text(was.ref, /^[A-Z2-9]{5}$/) };
if (B.start && (B.start < FIRST || B.start > LAST)) B.start = '';
let step = 0, view = null, busy = false, done = false, last = null;
const trek = () => TREKS.find(t => t.slug === B.trek), save = () => keep(sessionStorage, 'ttt-book', { trek: B.trek, start: B.start, flex: B.flex, group: B.group, ref: B.ref });
save(); // also drops details an older version of this page kept
const ready = n => (n < 1 || !!trek()) && (n < 2 || !!B.start) && (n < 3 || !faults().length);
const back = () => plus(B.start, trek().days - 1);

/* ---- how good is a month: 2 best, 1 possible, 0 hard ---- */
const PASS = { 'annapurna-circuit': 'Thorong La', 'manaslu-circuit': 'Larkya La' };
const quality = (t, m) => t.best.includes(m) ? 2 : (m >= 5 && m <= 7) || (PASS[t.slug] && (m === 11 || m < 2)) ? 0 : 1;
function word(t, s) {
  const m = day(s).getMonth(), out = [], ahead = gap(today, s);
  if (m >= 5 && m <= 7) out.push(t.days <= 3 ? 'This is the monsoon. Expect heavy rain in the afternoons and leeches in the forest.' : 'This is the monsoon. From June to August we only run short local treks, so we may suggest another date.');
  else if (PASS[t.slug] && (m === 11 || m < 2)) out.push(PASS[t.slug] + ' is often closed by snow from December to February, so we may suggest another date.');
  else if (m === 9) out.push('October is the busiest month. Lodges on the high routes fill early.');
  else if (!t.best.includes(m)) out.push("It's cold but clear at this time of year, and there aren't many people about.");
  if (ahead < 14) out.push('This is soon. We\'ll tell you by email if the permits can be ready in time.');
  return out.join(' ');
}

/* ---- step 1 ---- */
const list = $('#bk-list');
/* the page already holds this list, so nothing jumps while it loads; it is only rewritten when the data block says something else */
const rows = TREKS.map(t => `<label class="bk-trek" data-days="${t.days}"><input type="radio" name="bk-trek" value="${t.slug}"><picture class="pic"><source type="image/avif" srcset="/photos/thumb/${t.slug}.avif"><img src="/photos/thumb/${t.slug}.webp" width="480" height="360" alt="" loading="lazy" decoding="async"></picture><span class="bk-trek__in"><strong>${esc(t.name)}</strong><span>${t.days} days, up to ${t.max.toLocaleString('en-US')} m</span><span>${esc(t.grade)}</span><span class="mono">${range(t.lo, t.hi)}</span></span></label>`).join('');
if (list.innerHTML !== rows) list.innerHTML = rows;
$('#bk-len').addEventListener('change', e => {
  const [a, b] = e.target.value.split('-').map(Number); let n = 0;
  $$('.bk-trek').forEach(l => { const ok = +l.dataset.days >= a && +l.dataset.days <= b; l.hidden = !ok; n += ok });
  $('#bk-count').textContent = n + ' of ' + TREKS.length + ' treks';
});
list.addEventListener('change', e => { B.trek = e.target.value; view = null; fault('trek', ''); save(); paint() });

/* ---- step 2 ---- */
const strip = $('#bk-months'), cal = $('#bk-cal');
function months() {
  const t = trek(), now = day(FIRST), at = view || (view = B.start ? new Date(day(B.start).getFullYear(), day(B.start).getMonth(), 1, 12) : bestMonth(t));
  strip.innerHTML = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1, 12), q = quality(t, d.getMonth()), on = +d === +at;
    return `<button type="button" data-m="${iso(d)}" data-q="${q}" aria-pressed="${on}" aria-label="${MON[d.getMonth()]} ${d.getFullYear()}, ${['a hard month', 'possible', 'one of the best months'][q]}"><i></i>${MON[d.getMonth()].slice(0, 3)}</button>`;
  }).join('');
  const y = at.getFullYear(), m = at.getMonth(), lead = (new Date(y, m, 1).getDay() + 6) % 7, len = new Date(y, m + 1, 0).getDate(), end = B.start && back();
  $('#bk-month').textContent = MON[m] + ' ' + y;
  $('#bk-prev').disabled = iso(new Date(y, m, 0, 12)) < FIRST; $('#bk-nextm').disabled = iso(new Date(y, m + 1, 1, 12)) > LAST;
  let html = '';
  for (let i = 0; i < lead; i++) html += '<span></span>';
  for (let n = 1; n <= len; n++) {
    const s = y + '-' + two(m + 1) + '-' + two(n), off = s < FIRST || s > LAST, a = s === B.start, z = s === end, mid = B.start && s > B.start && s < end;
    html += `<button type="button" data-d="${s}" ${off ? 'disabled' : ''} class="${a ? 'is-start' : z ? 'is-end' : mid ? 'is-mid' : ''}" ${a ? 'aria-pressed="true"' : ''} tabindex="-1" aria-label="${say(s, 1)}${a ? ', start' : z ? ', back' : mid ? ', on the trek' : ''}">${n}</button>`;
  }
  cal.innerHTML = html;
  (cal.querySelector('.is-start') || cal.querySelector('button:not([disabled])'))?.setAttribute('tabindex', '0');
  const best = t.best.map(i => i), runs = []; for (const i of best) { const r = runs.at(-1); if (r && i === r[1] + 1) r[1] = i; else runs.push([i, i]) }
  if (runs.length > 1 && runs[0][0] === 0 && runs.at(-1)[1] === 11) runs[0][0] = runs.pop()[0];
  $('#bk-best').textContent = 'Best months for ' + t.name + ': ' + runs.map(r => MON[r[0]] + ' to ' + MON[r[1]]).join(', and ') + '.';
  $('#bk-span').textContent = B.start ? `You start on ${say(B.start, 1)} and finish on ${say(back(), 1)}.` : `${t.name} takes ${t.days} days. Pick the day you'd like to start.`;
  $('#bk-word').textContent = B.start ? word(t, B.start) : '';
}
function bestMonth(t) { const n = day(plus(today, 21)); for (let i = 0; i < 12; i++) { const d = new Date(n.getFullYear(), n.getMonth() + i, 1, 12); if (quality(t, d.getMonth()) === 2) return d } return new Date(n.getFullYear(), n.getMonth(), 1, 12) }
const turn = (n, to) => { view = to || new Date(view.getFullYear(), view.getMonth() + n, 1, 12); months() };
strip.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const m = b.dataset.m; turn(0, day(m)); strip.querySelector(`[data-m="${m}"]`).focus({ preventScroll: true }) } });
$('#bk-prev').onclick = () => turn(-1); $('#bk-nextm').onclick = () => turn(1);
const choose = s => { B.start = s; fault('start', ''); save(); paint(); cal.querySelector(`[data-d="${s}"]`)?.focus({ preventScroll: true }) };
cal.addEventListener('click', e => { const b = e.target.closest('button'); if (b) choose(b.dataset.d) });
cal.addEventListener('keydown', e => {
  const n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], b = e.target.closest('button'); if (!n || !b) return;
  e.preventDefault(); const s = plus(b.dataset.d, n); if (s < FIRST || s > LAST) return;
  const d = day(s); if (d.getMonth() !== view.getMonth()) turn(0, new Date(d.getFullYear(), d.getMonth(), 1, 12));
  cal.querySelectorAll('[tabindex="0"]').forEach(x => x.setAttribute('tabindex', '-1')); const x = cal.querySelector(`[data-d="${s}"]`); x.setAttribute('tabindex', '0'); x.focus();
});

/* ---- step 3 ---- */
const form = $('#bk-form'), fields = ['name', 'email', 'phone', 'country', 'walked', 'note', 'flex'];
for (const f of fields) { const el = $('#bk-' + f); const first = el.value; el.value = B[f] || first; if (!el.value) el.value = first; B[f] = el.value; el.addEventListener('input', () => { B[f] = el.value; if (el.getAttribute('aria-invalid') === 'true') fault(f, ''); save() }) }
/* after a reload the browser may fill the fields in again by itself, without telling the page */
const pull = () => fields.forEach(f => { B[f] = $('#bk-' + f).value });
addEventListener('pageshow', () => { if (!done) { pull(); paint() } });
const size = $('#bk-group'); size.value = B.group;
const setSize = n => { B.group = Math.max(1, Math.min(20, Math.round(n) || 1)); size.value = B.group; fault('group', ''); save(); paint() };
size.addEventListener('change', () => setSize(+size.value)); $('#bk-less').onclick = () => setSize(B.group - 1); $('#bk-more').onclick = () => setSize(B.group + 1);
function faults() {
  const out = [];
  if (B.name.trim().length < 2) out.push(['name', 'Write your name so we know who we\'re answering.']);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(B.email.trim())) out.push(['email', 'Check your email address. We send the quote there.']);
  return out;
}
function fault(f, text) { const p = $('#bk-' + f + '-err'), el = $('#bk-' + f); p.textContent = text; p.hidden = !text; el?.setAttribute('aria-invalid', !!text) }

/* ---- the running summary and step 4 ---- */
const cost = () => { const t = trek(); return { lo: t.lo * B.group, hi: t.hi * B.group } }, heads = () => B.group + (B.group === 1 ? ' person' : ' people');
function refunds() {
  const all = plus(B.start, -30), half = plus(B.start, -14), out = [];
  if (all >= today) out.push(`Cancel by ${say(all)} and you get all of it back.`);
  if (half >= today) out.push(`Cancel ${all >= today ? 'after that, but by ' : 'by '}${say(half)} and you get half back.`);
  out.push(out.length ? "After that it can't be returned." : 'The trek starts in less than 14 days, so the deposit can\'t be returned.');
  return out.join(' ');
}
function paint() {
  const t = trek();
  $$('.bk-trek input').forEach(i => { i.checked = i.value === B.trek });
  $$('#bk-steps button').forEach((b, i) => {
    b.toggleAttribute('aria-current', false); if (i === step) b.setAttribute('aria-current', 'step');
    b.disabled = done || (i > step && !ready(i)); b.lastElementChild.textContent = [t?.short, B.start && say(B.start).replace(/ \d{4}$/, '').replace(/ (\w{3})\w*$/, ' $1'), step > 2 || B.name ? heads() : '', ''][i] || '';
  });
  $$('.bk-step').forEach((s, i) => { s.hidden = done || i !== step });
  const side = $('#bk-side'); side.hidden = !t || done || !step; $('#bk-steps').hidden = done;
  if (t) {
    const c = cost(); side.querySelector('img').src = '/photos/thumb/' + t.slug + '.webp';
    $('#bk-s-name').textContent = t.name; $('#bk-s-when').textContent = B.start ? say(B.start) + ' to ' + say(back()) : t.days + ' days, date not chosen yet';
    $('#bk-s-who').textContent = heads(); $('#bk-s-price').textContent = range(c.lo, c.hi); $('#bk-s-each').textContent = range(t.lo, t.hi) + ' per person'; $('#bk-s-dep').textContent = 'About ' + range(c.lo * DEPOSIT, c.hi * DEPOSIT);
    $('#bk-bar-sum').innerHTML = `<b class="mono">${range(c.lo, c.hi)}</b><span>for ${esc(heads())}</span>`;
    if (step === 1) months();
    if (step === 3) {
      const row = (k, v, go) => `<div><dt>${k}</dt><dd>${esc(v)}</dd><button type="button" class="bk-change" data-go="${go}" aria-label="Change ${k.toLowerCase()}">Change</button></div>`;
      $('#bk-sum').innerHTML = row('Trek', `${t.name}, ${t.days} days`, 0) + row('Start', say(B.start, 1), 1) + row('Finish', say(back(), 1), 1) + row('Can the date move?', B.flex, 1) + row('Group', heads(), 2) + row('Name', B.name.trim(), 2) + row('Email', B.email.trim(), 2) + (B.phone.trim() ? row('Phone or WhatsApp', B.phone.trim(), 2) : '') + (B.country.trim() ? row('Country', B.country.trim(), 2) : '') + (B.walked ? row('Trekked before', B.walked, 2) : '') + (B.note.trim() ? row('Message', B.note.trim(), 2) : '');
      $('#bk-ref').textContent = refunds(); $('#bk-dep2').textContent = 'about ' + range(c.lo * DEPOSIT, c.hi * DEPOSIT);
    }
  } else $('#bk-bar-sum').textContent = '';
  $('#bk-back').hidden = step === 0; $('#bk-go').firstElementChild.textContent = busy ? 'Sending' : NEXT[step]; $('#bk-go').disabled = busy; $('.bk__bar').hidden = done;
}
function show(n, push = true) {
  while (n > 0 && !ready(n)) n--;
  if (step === n && !push) { paint(); return }
  step = n; paint(); if (push) history.pushState({ n }, '', n ? '#' + STEPS[n] : location.pathname);
  const h = $('.bk-step:not([hidden]) h2'); h?.focus({ preventScroll: true });
  const top = box.getBoundingClientRect().top + scrollY - 84; if (scrollY > top) scrollTo(0, top);
}
function next() {
  if (step === 0 && !trek()) { fault('trek', 'Pick a trek to go on.'); $('#bk-trek-err').scrollIntoView({ block: 'center' }); return }
  if (step === 1 && !B.start) { fault('start', 'Pick a start date to go on.'); $('#bk-start-err').scrollIntoView({ block: 'center' }); return }
  if (step === 2) { pull(); ['name', 'email', 'group'].forEach(f => fault(f, '')); const f = faults(); f.forEach(x => fault(...x)); if (f.length) { $('#bk-' + f[0][0]).focus(); return } }
  step === 3 ? send() : show(step + 1);
}
$('#bk-go').onclick = next; $('#bk-back').onclick = () => show(step - 1);
form.addEventListener('submit', e => { e.preventDefault(); next() });
box.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(+b.dataset.go) });
addEventListener('popstate', () => {
  const h = location.hash.slice(1);
  if (TREKS.some(t => t.slug === h)) { location.reload(); return }
  if (!done) show(Math.max(0, STEPS.indexOf(h)), false);
});

/* ---- sending ---- */
const code = () => { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(5)); return [...r].map(x => a[x % a.length]).join('') };
const line = s => s.replace(/\s+/g, ' ').trim();
async function send() {
  if (busy || $('#bk-website').value) return;
  if (!$('#bk-agree').checked) { fault('agree', 'Tick this box so we may use your details to answer you.'); $('#bk-agree').focus(); return }
  busy = true; $('#bk-fail').hidden = true; paint();
  const t = trek(), ref = B.ref || (B.ref = code()); save();
  const subject = `Booking request: ${t.name}, ${say(B.start)}, from ${line(B.name)}`;
  const message = ['Booking request', 'Reference: ' + ref, 'Start date: ' + say(B.start), 'Finish: ' + say(back()), 'Can the date move: ' + B.flex, B.phone.trim() && 'Phone or WhatsApp: ' + line(B.phone), B.country.trim() && 'Country: ' + line(B.country), B.walked && 'Trekked before: ' + B.walked].filter(Boolean).join('\n') + (B.note.trim() ? '\n\n' + B.note.trim() : '');
  let ok = false;
  try {
    const stop = new AbortController(), late = setTimeout(() => stop.abort(), 15000);
    const r = await fetch(WHERE, { method: 'POST', signal: stop.signal, body: new URLSearchParams({ 'form-name': 'trek-enquiry', subject, name: line(B.name), email: line(B.email), trek: t.name, group: B.group, dates: say(B.start) + '. ' + B.flex, message, website: '', agree: 'yes' }) });
    clearTimeout(late); ok = r.ok;
  } catch {}
  busy = false;
  if (!ok) {
    paint(); const p = $('#bk-fail'); p.hidden = false;
    $('a', p).href = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent('Name: ' + line(B.name) + '\r\nEmail: ' + line(B.email) + '\r\nTrek: ' + t.name + '\r\nGroup: ' + B.group + '\r\n\r\n' + message.replace(/\n/g, '\r\n'))}`;
    p.focus({ preventScroll: true }); p.scrollIntoView({ block: 'center' }); return;
  }
  /* kept on this device only if they ask for it on the next screen */
  last = { ref, trek: t.name, start: B.start, sent: today }; $('#bk-agree').checked = false;
  $('#bk-keep-go').hidden = false; $('#bk-keep span').textContent = 'Then this page shows your request and its reference the next time you open it here.';
  $('#bk-done-text').textContent = `We've got your request for ${t.name}, starting ${say(B.start)}, for ${heads()}. We'll check the date and write to ${line(B.email)} within two days. If you don't hear from us, look in your spam folder or write to ${TO}.`;
  $('#bk-done-ref').textContent = ref; done = true;
  delete B.ref; B.trek = B.start = B.note = $('#bk-note').value = ''; save(); paint(); history.replaceState({}, '', location.pathname);
  const d = $('#bk-done'); d.hidden = false; $('h2', d).focus({ preventScroll: true }); d.scrollIntoView({ block: 'start' });
}
$('#bk-again').onclick = () => { done = false; $('#bk-done').hidden = true; step = 0; paint(); past(); show(0) };

$('#bk-agree').onchange = () => fault('agree', '');
$('#bk-keep-go').onclick = () => {
  if (last) { keep(localStorage, 'ttt-requests', [last, ...sent()].slice(0, 5)); last = null }
  $('#bk-keep-go').hidden = true; $('#bk-keep span').textContent = 'Saved. This page shows it the next time you open it here, until you remove it.'; $('#bk-keep span').focus();
};

/* ---- requests kept on this device ---- */
const sent = () => { const l = read(localStorage, 'ttt-requests', []); return Array.isArray(l) ? l : [] };
function past() {
  const l = sent().filter(r => r && r.start >= today), el = $('#bk-past'); el.hidden = !l.length;
  $('ul', el).innerHTML = l.map(r => `<li>${esc(r.trek)}, starting ${esc(say(r.start))}. Sent ${esc(say(r.sent))}, reference <b class="mono">${esc(r.ref)}</b></li>`).join('');
}
$('#bk-forget').onclick = () => { try { localStorage.removeItem('ttt-requests') } catch {} past() };

/* ---- keep it on the phone ---- */
const app = $('#bk-app'), alone = matchMedia('(display-mode:standalone)').matches || navigator.standalone; let ask = null;
if (!alone && /iPhone|iPad|iPod/.test(navigator.userAgent)) { app.hidden = false; $('p', app).textContent = 'In Safari, press Share, then Add to Home Screen.' }
addEventListener('beforeinstallprompt', e => { if (alone) return; e.preventDefault(); ask = e; app.hidden = false; $('p', app).textContent = 'It opens like an app.'; $('button', app).hidden = false });
$('button', app).onclick = async () => { if (!ask) return; ask.prompt(); const r = await ask.userChoice; ask = null; if (r.outcome === 'accepted') app.hidden = true; else $('button', app).hidden = true };

/* ---- start: /book#mardi-himal opens with that trek chosen ---- */
const from = location.hash.slice(1);
if (TREKS.some(t => t.slug === from)) { if (B.trek !== from) { B.trek = from; save() } history.replaceState({}, '', '#dates'); step = 1 }
else step = Math.max(0, STEPS.indexOf(from));
while (step > 0 && !ready(step)) step--;
past(); paint();
}
