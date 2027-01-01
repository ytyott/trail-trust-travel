/* The CRM's screens. Rules live in logic.js, trek facts in treks.js.
   Storage: enquiries/<id> one per enquiry, settings/main email wording. cloud.js signs in and opens the storage.
   New enquiries are put there by the website itself (netlify/edge-functions/enquiry.js in the website's repository). */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
class Raw { constructor(s) { this.s = s } toString() { return this.s } }
const val = v => Array.isArray(v) ? v.map(val).join('') : v instanceof Raw ? v.s : v === false || v == null ? '' : esc(v);
const h = (s, ...v) => new Raw(s.reduce((a, x, i) => a + x + (i < v.length ? val(v[i]) : ''), ''));
const plain = o => o && typeof o === 'object' && !Array.isArray(o);
const merge = (a, b) => { const o = { ...a }; for (const k in b) o[k] = plain(b[k]) && plain(o[k]) ? merge(o[k], b[k]) : b[k]; return o; };
const today = () => dayOf(new Date()), stamp = () => new Date().toISOString();
const store = { get(k) { try { return localStorage.getItem(k) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch {} } };

const S = { more: {}, tab: 'today', demo: false, q: '', trek: '', closed: false, cq: '', from: 'year', open: '' };
let C = null;                                   // the email being written: {id, tpl, subject, body, gaps, sent}
let db, files, me = '', custom = {}, hasSettings = false, demo = new Map();
const base = new Map(), sent = new Map(), over = new Map(), tries = new Map(), ok = { list: false };

/* ---------- records ---------- */
const get = id => { if (S.demo) return demo.get(id); let r = base.get(id); if (!r) return; for (const m of [sent, over]) if (m.has(id)) r = merge(r, m.get(id)); return r; };
const all = () => (S.demo ? [...demo.values()] : [...base.keys()].map(get)).filter(Boolean);
function save(id, patch) {
  patch = { ...patch, updatedAt: stamp() };
  if (S.demo) { demo.set(id, merge(demo.get(id), patch)); draw(); return; }
  if (!base.has(id)) return;
  over.set(id, merge(over.get(id) || {}, patch)); draw(); flush(id);
}
async function flush(id) {
  if (sent.has(id) || !over.has(id) || !db) return;
  const p = over.get(id); over.delete(id); sent.set(id, p); state('Saving');
  try { await db.doc('enquiries/' + id).update(p); if (base.has(id)) base.set(id, merge(base.get(id), p)); sent.delete(id); tries.delete(id); }
  catch (e) {
    sent.delete(id);
    if (e?.code === 'invalid_argument') { trouble("That change couldn't be saved. The enquiry may have been deleted on another device."); draw(); return; }
    over.set(id, merge(p, over.get(id) || {}));
    const n = (tries.get(id) || 0) + 1; tries.set(id, n);
    if (e?.code === 'unavailable' && n === 1) { setTimeout(() => flush(id), 1000 + Math.random() * 1500); return; }
    state('Not saved'); trouble(e?.code === 'quota_exceeded' ? 'Storage is full, so your last change is not saved.' : 'Your last change is not saved yet.', () => { tries.clear(); [...over.keys()].forEach(flush); });
    return;
  }
  if (over.has(id)) flush(id); else if (!sent.size && !over.size) { state('Saved'); trouble(''); }
}
async function create(id, doc) {
  if (S.demo) { demo.set(id, { ...doc, id }); draw(); return true; }
  try { state('Saving'); await db.doc('enquiries/' + id).set(doc); state('Saved'); return true; }
  catch { state('Not saved'); trouble("The enquiry couldn't be saved. Check your connection and try again."); return false; }
}
async function remove(id) {
  const r = get(id); if (!r) return;
  if (S.open === id) $('#one').close();
  if (S.demo) { demo.delete(id); draw(); toast('Deleted ' + r.name, () => { demo.set(id, r); draw(); }); return; }
  const { id: _, ...doc } = r;
  try {
    await db.doc('enquiries/' + id).delete(); state('Saved');
    toast('Deleted ' + (r.name || 'the enquiry'), () => create(id, doc));
  } catch { trouble("It couldn't be deleted. Try again in a moment."); }
}
function setStage(id, stage) {
  const r = get(id); if (!r || r.stage === stage) return;
  const was = { stage: r.stage, stageAt: r.stageAt || null, bookedAt: r.bookedAt || null, reason: r.reason || '', cancelledOn: r.cancelledOn || '', next: r.next || '', nextDate: r.nextDate || '' };
  const p = { stage, stageAt: stamp() };
  if (stage === 'booked' || stage === 'done') { if (!r.bookedAt) p.bookedAt = stamp(); p.reason = ''; p.cancelledOn = ''; p.next = ''; p.nextDate = ''; }
  else if (stage === 'closed') { p.next = ''; p.nextDate = ''; if (r.bookedAt) { p.reason = 'Cancelled a booking'; p.cancelledOn = today(); } }
  else { p.bookedAt = null; p.reason = ''; p.cancelledOn = ''; }
  save(id, p); toast((r.name || 'Enquiry') + ' moved to ' + stageName(stage), () => save(id, was));
}
const addNote = (id, x) => save(id, { notes: [...(get(id)?.notes || []), { t: stamp(), x }] });

/* ---------- small parts of the page ---------- */
const state = t => { $('#state').textContent = t; };
let retry = null, toastTimer = 0, undo = null, queued = 0, dragging = '';
function trouble(t, again) { const b = $('#trouble'); b.hidden = !t; b.firstElementChild.textContent = t; retry = again || null; $('#b-retry').hidden = !again; }
function toast(t, back) {
  const el = $('#toast'), b = el.lastElementChild; ($$('dialog[open]').pop() || document.body).append(el);
  el.firstElementChild.textContent = t; undo = back || null; b.hidden = !back; b.textContent = 'Undo'; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, back ? 9000 : 5000);
}
function put(el, markup) {
  const s = String(markup); if (!el || el._was === s) return;
  const a = document.activeElement, k = a && el.contains(a) && a.dataset.k, sc = el.querySelector('.board')?.scrollLeft;
  el.innerHTML = s; el._was = s;
  if (sc) el.querySelector('.board')?.scrollTo(sc, 0);
  if (k) [...el.querySelectorAll('[data-k]')].find(x => x.dataset.k === k)?.focus({ preventScroll: true });
}
/* while someone types, wait for a short pause before searching the whole list again */
let pause = 0; const typed = f => e => { const v = e.target.value; clearTimeout(pause); pause = setTimeout(() => { f(v); S.more = {}; draw(); }, 150); };
function draw() { if (!queued) queued = setTimeout(() => { queued = 0; if (!dragging) render(); }); }
const tile = d => h`<span class="date"><b class="n">${asDate(d).getDate()}</b><small>${MON[asDate(d).getMonth()]}</small></span>`;
const trekName = r => trekOf(r.trek)?.name || r.asked || 'No trek chosen';
const short = r => trekName(r).replace(/^Ghorepani /, '').replace(/ via Poon Hill$/, '').replace(/ and Dhampus$/, '');
const pax = r => people(r) ? count(people(r), 'person', 'people') : '';
const treks = (none, now) => [h`<option value="">${none}</option>`, ...TREKS.map(t => h`<option value="${t.slug}" ${new Raw(t.slug === now ? 'selected' : '')}>${t.name}</option>`)];
const opts = (list, now) => list.map(x => h`<option ${new Raw(x === now ? 'selected' : '')}>${x}</option>`);
function ago(iso) { const m = (Date.now() - new Date(iso)) / 6e4; return m < 60 ? 'just now' : m < 1440 ? count(Math.floor(m / 60), 'hour') + ' ago' : count(Math.max(1, daysBetween(dayOf(new Date(iso)), today())), 'day') + ' ago'; }

/* ---------- views ---------- */
function render() {
  $$('#tabs button').forEach(b => b.dataset.tab === S.tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $$('[data-view]').forEach(v => { v.hidden = v.dataset.view !== S.tab; });
  $('#demo').hidden = !S.demo; $('#b-csv').hidden = !files || S.demo;
  const recs = all();
  ({ today: vToday, enquiries: vBoard, treks: vTreks, customers: vCustomers, numbers: vNumbers })[S.tab](recs);
  if (S.open) paintOne();
}
const loaded = () => S.demo || ok.list || ok.shown;
/* gray shapes in the form of the page, while the list is on its way */
const bar = (w, tall) => h`<i style="width:${w}%${tall ? ';height:' + tall + 'px' : ''}"></i>`, times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const waiting = what => h`<div class="sk" aria-hidden="true">${what === 'board' ? h`<div class="board">${times(5, c => h`<section class="col"><header>${bar(50, 18)}</header>${times(c < 2 ? 3 : 2, () => h`<div class="card">${bar(70, 16)}${bar(90)}${bar(45)}</div>`)}</section>`)}</div>`
  : what === 'figs' ? h`<div class="figs">${times(4, () => h`<div>${bar(60)}${bar(80, 28)}${bar(45)}</div>`)}</div>${bar(100, 200)}` : times(6, () => h`<div class="sk-row">${bar(38, 16)}${bar(72)}</div>`)}</div>`;
const PAGE = { card: 30, customer: 50 };            // how many at first, and how many each press of "Show more" adds
const moreButton = (id, all, step) => { const left = all - (S.more[id] || step); return left > 0 ? h`<button class="more" data-act="more" data-id="${id}" data-step="${step}" data-k="more-${id}">Show ${Math.min(left, step)} more of ${left}</button>` : ''; };
const empty = () => h`<div class="none"><h2>No enquiries yet</h2><p>When someone sends the form or a booking request on your website, it appears here by itself. You also still get the email.</p>
  <div class="row"><button data-act="add" data-k="add">Add one by hand</button><button class="plain" data-act="examples" data-k="ex">Look around with example customers</button></div></div>`;

function vToday(recs) {
  const n = id => recs.filter(r => r.stage === id), T = today();
  put($('#t-stops'), h`${STAGES.map(s => { const l = n(s.id), v = s.id === 'quoted' || s.id === 'booked' ? l.reduce((a, r) => a + money(r).total, 0) : 0;
    return h`<button data-act="stage" data-id="${s.id}" data-k="${s.id}"><b class="n">${loaded() ? l.length : '-'}</b>${s.name}<i>${v ? usd(v) : '\u00a0'}</i></button>`; })}`);
  if (!loaded()) { put($('#t-body'), waiting('rows')); return; }
  const list = tasks(recs), due = list.filter(t => t.level < 2), soon = list.filter(t => t.level === 2), lateN = due.filter(t => !t.level).length;
  $('#t-title').textContent = !recs.length ? 'Ready for your first enquiry' : due.length ? count(due.length, 'thing') + ' to do today' : 'Nothing to do today';
  $('#t-sub').textContent = !recs.length ? '' : lateN ? (lateN === 1 ? 'One is late.' : lateN + ' are late.') : due.length ? '' : soon.length ? 'The next ones are listed below.' : 'Everyone has an answer.';
  if (!recs.length) { put($('#t-body'), empty()); return; }
  const btn = t => {
    if (t.kind === 'reply') return h`<button class="main" data-act="write" data-id="${t.id}" data-k="${t.key}b">${get(t.id)?.booking ? 'Quote' : 'Reply'}</button>`;
    if (t.kind === 'quiet') return h`<button data-act="write" data-id="${t.id}" data-tpl="chase" data-k="${t.key}b">Write</button>`;
    if (t.kind === 'next') return h`<button data-act="next-done" data-id="${t.id}" data-k="${t.key}b">Done</button><button data-act="write" data-id="${t.id}" data-k="${t.key}c">Write</button>`;
    if (t.kind === 'finish') return h`<button data-act="write" data-id="${t.id}" data-tpl="thanks" data-k="${t.key}b">Write</button><button data-act="complete" data-id="${t.id}" data-k="${t.key}c">Completed</button>`;
    if (t.kind === 'expire') return h`<button data-act="delete" data-id="${t.id}" data-k="${t.key}b">Delete</button>`;
    return h`<button data-act="open" data-id="${t.id}" data-k="${t.key}b">Open</button>`;
  };
  const rows = l => h`<ul class="todo">${l.map(t => h`<li><div><button class="plain t" style="padding:0;text-align:left;min-height:0" data-act="open" data-id="${t.id}" data-k="${t.key}">${t.title}</button></div>
    <div class="when"><span class="${t.level ? 'soft' : 'late'}">${t.when}.</span> ${t.detail}</div><div class="row">${btn(t)}</div></li>`)}</ul>`;
  const live = recs.filter(r => r.stage === 'booked' && isDay(r.start)).sort((a, b) => a.start.localeCompare(b.start)), out = live.filter(r => r.start <= T && endDay(r) >= T), next = live.filter(r => r.start > T).slice(0, 5);
  const N = numbers(recs, T.slice(0, 4) + '-01-01');
  const go = (r, line) => h`<li><button class="pick" data-act="open" data-id="${r.id}" data-k="s${r.id}">${tile(r.start)}<span><strong>${short(r)}</strong>${line}</span></button></li>`;
  put($('#t-body'), h`<div class="two"><div>
    ${due.length ? h`<h2>To do</h2>${rows(due)}` : ''}${soon.length ? h`<h2 style="margin-top:${due.length ? 32 : 0}px">Soon</h2>${rows(soon)}` : ''}
    ${!list.length ? h`<p>Nobody is waiting for you. New bookings and enquiries from the website show up here by themselves.</p>` : ''}</div>
    <div class="side">${out.length ? h`<section><h2>On the trail now</h2><ul>${out.map(r => go(r, h`${r.name}, back ${showDay(endDay(r), false)}`))}</ul></section>` : ''}
    <section><h2>Next to leave</h2>${next.length ? h`<ul>${next.map(r => go(r, h`${r.name}, ${pax(r) || 'group size not set'}, in ${count(daysBetween(T, r.start), 'day')}`))}</ul>` : h`<p class="soft">No booked treks with a start date.</p>`}</section>
    <section><h2>Money</h2><dl class="sum"><dt>Waiting for an answer on quotes</dt><dd class="n">${usd(N.quoted)}</dd><dt>Still to collect on bookings</dt><dd class="n">${usd(N.due)}</dd><dt>Received this year</dt><dd class="n">${usd(N.received)}</dd></dl></section></div></div>`);
}

const texts = new WeakMap(), textOf = r => { let t = texts.get(r); if (t === undefined) texts.set(r, t = norm([r.name, r.email, r.phone, r.country, r.ref, r.message, r.dates, r.guide, trekName(r), ...(r.notes || []).map(n => n.x)].join(' '))); return t; };
const found = (r, q) => !q || textOf(r).includes(norm(q)) || String(r.email || '').toLowerCase().includes(q.toLowerCase().trim());
function vBoard(recs) {
  if (!loaded()) { put($('#e-body'), waiting('board')); return; }
  if (!recs.length) { put($('#e-body'), empty()); return; }
  const list = recs.filter(r => found(r, S.q) && (!S.trek || r.trek === S.trek)), T = today();
  const cols = S.closed || (S.q && list.some(r => r.stage === 'closed')) ? [...STAGES, CLOSED] : STAGES;
  const order = { new: r => r.createdAt, replied: r => r.nextDate || '9', quoted: r => r.nextDate || '9', booked: r => r.start || '0', done: r => r.start, closed: r => r.stageAt };
  const card = r => { const m = money(r), late = isDay(r.nextDate) && r.nextDate < T;
    const foot = r.stage === 'new' ? h`<span class="${Date.now() - new Date(r.createdAt) > REPLY_HOURS * 36e5 ? 'late' : 'soft'}">Wrote ${ago(r.createdAt)}</span>` : r.stage === 'closed' ? h`<span class="soft">${r.reason || 'No reason given'}</span>`
      : r.stage === 'booked' ? h`<span class="${m.left ? 'soft' : 'good'}">${!m.total ? 'No price set' : m.left ? usd(m.left) + ' to collect' : 'Paid in full'}</span>` : isDay(r.nextDate) ? h`<span class="${late ? 'late' : 'soft'}">${r.next || 'Follow up'}, ${showDay(r.nextDate, false)}</span>` : '';
    return h`<button class="card" draggable="true" data-act="open" data-id="${r.id}" data-k="${r.id}"><strong>${r.name || r.email || 'No name'}</strong>${r.booking && r.stage === 'new' ? h`<span class="good">Wants to book</span><br>` : ''}${short(r)}${pax(r) ? ', ' + pax(r) : ''}<br><span class="soft">${isDay(r.start) ? 'Starts ' + showDay(r.start) : r.dates || 'No dates yet'}</span>
      <span class="foot">${foot}${m.total && r.stage !== 'new' && r.stage !== 'booked' ? h`<span class="n">${usd(m.total)}</span>` : ''}</span></button>`; };
  put($('#e-body'), h`${S.q || S.trek ? h`<p style="margin-bottom:12px">${count(list.length, 'enquiry', 'enquiries')} found</p>` : ''}<div class="board">${cols.map(s => { const l = list.filter(r => r.stage === s.id).sort((a, b) => String(order[s.id](a) || '').localeCompare(String(order[s.id](b) || '')) * (s.id === 'done' || s.id === 'closed' ? -1 : 1));
    return h`<section class="col" data-stage="${s.id}" aria-label="${s.name}"><header><h2>${s.name}</h2><span class="n">${l.length}</span></header><p>${s.hint}</p>${l.slice(0, S.more[s.id] || PAGE.card).map(card)}${moreButton(s.id, l.length, PAGE.card)}</section>`; })}</div>
    <p class="soft info drag-tip">Drag a card to another column to move it, or open it and press the stage.</p>`);
}

function vTreks(recs) {
  if (!loaded()) { put($('#k-body'), waiting('rows')); return; }
  const T = today(), from = addDays(T, -7), DAYS = 98, x = d => Math.max(0, Math.min(100, daysBetween(from, d) / DAYS * 100));
  const booked = recs.filter(r => r.stage === 'booked'), dated = booked.filter(r => isDay(r.start)).sort((a, b) => a.start.localeCompare(b.start)), undated = booked.filter(r => !isDay(r.start));
  const maybe = recs.filter(r => r.stage === 'quoted' && isDay(r.start) && endDay(r) >= T).sort((a, b) => a.start.localeCompare(b.start));
  if (!booked.length && !maybe.length) { put($('#k-body'), h`<div class="none"><h2>No treks on the calendar</h2><p>A trek shows up here once an enquiry is booked, or once a quote has a start date.</p></div>`); return; }
  const months = [], marks = []; for (let d = asDate(from), i = 0; i < 5; i++) { const m = new Date(d.getFullYear(), d.getMonth() + i, 1, 12), k = dayOf(m); if (i && daysBetween(from, k) < DAYS - 5) { months.push(h`<span style="left:${x(k)}%">${LONG[m.getMonth()]}</span>`); marks.push(h`<i style="left:${x(k)}%"></i>`); } }
  const row = r => { const c = checklist(r), miss = c.filter(i => !i.done).length, m = money(r), end = endDay(r), b = r.stage === 'booked', vis = isDay(r.start) && end >= from && daysBetween(from, r.start) < DAYS, clash = clashes(r, recs);
    return h`<div class="line"><button class="pick" data-act="open" data-id="${r.id}" data-k="${r.id}">${isDay(r.start) ? tile(r.start) : ''}<span><strong>${short(r)}</strong>${r.name}${pax(r) ? ', ' + pax(r) : ''}${r.guide ? ', guide ' + r.guide : ''}<br>
      ${!b ? h`<span class="soft">Quoted ${usd(m.total)}, not booked</span>` : end && end < T ? h`<span class="late">Ended ${showDay(end, false)}, mark it as completed</span>` : h`${miss ? h`<span class="late">${count(miss, 'thing')} to arrange</span>` : h`<span class="good">Everything arranged</span>`}${m.left ? h`<span class="soft">, ${usd(m.left)} to collect</span>` : m.total ? h`<span class="soft">, paid in full</span>` : h`<span class="late">, no price set</span>`}`}
      ${clash.length ? h`<br><span class="late">${r.guide} is also on ${short(clash[0])} then</span>` : ''}</span></button>
      <div class="track" aria-hidden="true">${marks}${vis ? h`<b class="${b ? miss ? 'open' : '' : 'maybe'}" style="left:${x(r.start)}%;width:${Math.max(1.2, x(addDays(end, 1)) - x(r.start))}%"></b>` : isDay(r.start) && r.start > from ? h`<span class="soft info" style="position:absolute;right:0;top:11px">${showDay(r.start)}</span>` : ''}<i class="now" style="left:${x(T)}%"></i></div></div>`; };
  const cal = (title, note, l) => l.length ? h`<section><h2>${title}</h2><p class="soft info">${note}</p><div class="line months-row"><span></span><div class="months">${months}</div></div>${l.map(row)}</section>` : '';
  put($('#k-body'), h`<div class="stackd">${undated.length ? h`<section><h2>Booked without a start date</h2>${undated.map(row)}</section>` : ''}${cal('Booked', 'The next three months. Red means something still has to be arranged. The upright line is today.', dated)}${cal('Quoted', 'Dates people are still thinking about.', maybe)}</div>`);
}

function vCustomers(recs) {
  if (!loaded()) { put($('#c-body'), waiting('rows')); return; }
  const list = customers(recs), hit = list.filter(c => c.list.some(r => found(r, S.cq)));
  if (!list.length) { put($('#c-body'), empty()); return; }
  put($('#c-body'), hit.length ? h`<table><thead><tr><th scope="col">Customer</th><th scope="col">Enquiries</th><th scope="col">Treks</th><th scope="col">Paid</th></tr></thead><tbody>${hit.slice(0, S.more.customers || PAGE.customer).map(c => h`<tr><td><button data-act="open" data-id="${c.last.id}" data-k="${c.key}">${c.last.name || c.last.email}<span>${[c.last.country, short(c.last) + ', ' + stageName(c.last.stage).toLowerCase()].filter(Boolean).join('. ')}</span></button></td><td class="n">${c.list.length}</td><td class="n">${c.treks}</td><td class="n">${usd(c.paid)}</td></tr>`)}</tbody></table>${moreButton('customers', hit.length, PAGE.customer)}` : h`<p>Nobody matches “${S.cq}”.</p>`);
}

function vNumbers(recs) {
  vSpeed();
  if (!loaded()) { put($('#n-body'), waiting('figs')); return; }
  if (!recs.length) { put($('#n-body'), empty()); return; }
  const T = today(), from = S.from === 'year' ? T.slice(0, 4) + '-01-01' : S.from === '12' ? dayOf(new Date(new Date().getFullYear(), new Date().getMonth() - 11, 1)) : '';
  const N = numbers(recs, from), top = Math.max(1, ...N.months.map(m => m.n)), pct = N.asked ? Math.round(N.won / N.asked * 100) : 0;
  const bars = l => { const max = Math.max(1, ...l.map(x => x.n)); return l.length ? h`<ul class="bars">${l.map(x => h`<li><span>${x.name}</span><u style="width:${x.n / max * 100}%"><s style="width:${x.won / x.n * 100}%"></s></u><span class="n">${x.n}</span></li>`)}</ul>` : h`<p class="soft">Nothing in this period.</p>`; };
  put($('#n-body'), h`<dl class="figs"><div><dt>Enquiries</dt><dd class="n">${N.asked}<small>${N.open} still open</small></dd></div><div><dt>Turned into bookings</dt><dd class="n">${pct}%<small>${N.won} of ${N.asked}</small></dd></div><div><dt>Value of bookings</dt><dd class="n">${usd(N.bookedValue)}<small>${count(N.bookedN, 'booking')}</small></dd></div><div><dt>Received</dt><dd class="n">${usd(N.received)}<small>${usd(N.due)} still to collect</small></dd></div></dl>
    <h2>Enquiries each month</h2><p class="soft info" style="margin:4px 0 12px"><span class="key"></span>Asked<span class="key w"></span>Booked</p>
    <div class="cols" role="img" aria-label="${N.months.map(m => m.name + ' ' + m.year + ': ' + m.n + ' asked, ' + m.won + ' booked').join('. ')}">${N.months.map(m => h`<div>${m.n || ''}<u style="height:${m.n / top * 86}%"><s style="height:${m.n ? m.won / m.n * 100 : 0}%"></s></u></div>`)}</div><div class="under" aria-hidden="true">${N.months.map((m, i) => h`<span>${N.months.length > 12 && i % 3 ? '' : m.name}</span>`)}</div>
    <div class="trio"><section><h2>By trek</h2>${bars(N.treks)}</section><section><h2>Where they came from</h2>${bars(N.sources)}</section>${N.reasons.length ? h`<section><h2>Why enquiries were closed</h2>${bars(N.reasons.map(r => ({ ...r, won: 0 })))}</section>` : ''}</div>`);
}

/* how fast the website opens for visitors: read once, when you open Numbers; never in the examples */
let speedAsked = false, speedDocs = [];
async function askSpeed() {
  if (speedAsked || !db || S.demo) return; speedAsked = true;
  const now = new Date(), months = [0, 1].map(back => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back, 15)).toISOString().slice(0, 7));
  speedDocs = (await Promise.all(months.map(m => db.doc('settings/speed-' + m).get().then(x => x.exists ? x.data() : null, () => null)))).filter(Boolean);
  if (S.tab === 'numbers') vSpeed();
}
function vSpeed() {
  askSpeed();
  const V = S.demo ? null : websiteSpeed(speedDocs); if (!V) { put($('#n-speed'), ''); return; }
  const kind = (d, name) => !d ? '' : h`<div><dt>${name}</dt><dd class="n">${d.show}<small>until the page shows${d.react ? h`<br>${d.react} to answer a tap` : ''}${d.jump ? h`<br>${d.jump}` : ''}</small></dd></div>`, cell = d => h`<td class="n ${d?.slow ? 'late' : ''}">${d?.show || '-'}</td>`;
  put($('#n-speed'), h`<h2>How fast your website opens</h2><p class="soft info" style="margin:4px 0 12px">Timed on real visits, this month and last month. 3 out of 4 visits were at least this fast. Up to 2.5 seconds is good, slower is red.</p>
    <dl class="figs">${kind(V.phone, 'Phones')}${kind(V.computer, 'Computers')}</dl>
    <table><thead><tr><th scope="col">Page</th><th scope="col">Phones</th><th scope="col">Computers</th><th scope="col">Visits timed</th></tr></thead><tbody>${V.pages.map(p => h`<tr><td>${p.name}</td>${cell(p.phone)}${cell(p.computer)}<td class="n">${p.n}</td></tr>`)}</tbody></table>`);
}

/* ---------- one enquiry ---------- */
const field = (r, f, name, attrs, extra) => h`<label class="${extra?.w ? 'w' : ''}"><span>${name}</span><input id="o-${f}" data-f="${f}" value="${r[f] ?? ''}" ${new Raw(attrs || '')}>${extra?.hint ? h`<small id="o-${f}-hint">${extra.hint}</small>` : ''}</label>`;
function openOne(id, tpl) {
  const r = get(id); if (!r) return;
  S.open = id; C = null;
  const el = $('#one');
  el.innerHTML = h`<header><div><h2 id="o-name"></h2><p id="o-line"></p></div><button type="button" data-close>Close</button></header>
    <div class="part"><div class="steps" id="o-steps"></div><div id="o-closed" style="margin-top:12px"></div></div>
    <div class="part" id="o-said"></div>
    <div class="part"><div class="row"><button class="main" data-act="mail-open">Write an email</button><button data-act="mail-past" id="o-past">Show past emails</button></div><div id="o-mail"></div><div id="o-mails"></div></div>
    <div class="part"><h3>Next step</h3><div class="grid"><label><span>What</span><input id="o-next" data-f="next" value="${r.next || ''}" maxlength="140" placeholder="Send a quote"></label><label><span>When</span><input id="o-nextDate" data-f="nextDate" type="date" value="${r.nextDate || ''}"></label></div>
      <div class="row" style="margin-top:10px"><button data-act="in" data-n="1">Tomorrow</button><button data-act="in" data-n="3">In 3 days</button><button data-act="in" data-n="7">In a week</button><button class="plain" data-act="in" data-n="">Clear</button></div></div>
    <div class="part"><h3>Trip</h3><div class="grid"><label class="w"><span>Trek</span><select id="o-trek" data-f="trek">${treks('Not chosen yet', r.trek)}</select></label>
      ${field(r, 'start', 'Start date', 'type="date"')}${field(r, 'group', 'Group size', 'type="number" min="0" max="99" inputmode="numeric"')}${field(r, 'days', 'Days', 'type="number" min="1" max="60" inputmode="numeric"', { hint: ' ' })}${field(r, 'guide', 'Guide', 'maxlength="80"', { hint: ' ' })}</div><p class="late" id="o-warn" style="margin-top:10px"></p></div>
    <div class="part" id="o-check"></div>
    <div class="part"><h3>Price and payments</h3><div class="grid">${field(r, 'price', 'Price per person (USD)', 'type="number" min="0" step="0.01" inputmode="decimal"', { hint: ' ' })}${field(r, 'adjust', 'Extra or discount (USD)', 'type="number" step="0.01" inputmode="text" placeholder="-50"', { hint: 'Added once, for the whole group' })}</div>
      <div id="o-money" style="margin:16px 0"></div>
      <form id="p-form" class="box"><h3>Add a payment</h3><div class="grid"><label><span>Amount (USD)</span><input id="p-a" type="number" min="0.01" step="0.01" required inputmode="decimal"></label><label><span>Date</span><input id="p-d" type="date" required value="${today()}"></label><label><span>Direction</span><select id="p-k"><option value="in">They paid us</option><option value="out">We paid it back</option></select></label><label><span>Note</span><input id="p-n" maxlength="80" placeholder="Deposit"></label></div><button>Add payment</button></form></div>
    <div class="part"><h3>Notes</h3><form id="n-form"><label><span>New note</span><textarea id="n-x" rows="3" maxlength="4000" placeholder="Called on WhatsApp, wants a private room"></textarea></label><button style="margin-top:8px">Add note</button></form><ul class="log" id="o-notes" style="margin-top:12px"></ul></div>
    <div class="part"><h3>Contact details</h3><div class="grid one">${field(r, 'name', 'Name', 'maxlength="120"', { w: 1 })}${field(r, 'email', 'Email', 'type="email" maxlength="254"')}${field(r, 'phone', 'Phone or WhatsApp', 'type="tel" maxlength="40"')}${field(r, 'country', 'Country', 'maxlength="60"')}<label><span>Came from</span><select id="o-source" data-f="source">${opts(SOURCES, r.source)}</select></label>${field(r, 'dates', 'Dates they gave', 'maxlength="200"', { w: 1 })}</div><div id="o-other" style="margin-top:16px"></div></div>
    <div class="part"><button data-act="delete-one">Delete this enquiry</button> <span class="soft info">Removes the person's details for good.</span></div>`;
  for (const n of el.querySelectorAll('*')) n._was = undefined;
  paintOne(); if (tpl !== undefined) compose_(tpl || emailFor(r));
  if (!el.open) el.showModal(); el.scrollTop = 0; if (tpl !== undefined) $('#o-mail').scrollIntoView({ block: 'start' });
}
function paintOne() {
  const r = get(S.open); if (!r) { if ($('#one').open) $('#one').close(); return; }
  const t = trekOf(r.trek), m = money(r), at = STAGES.findIndex(s => s.id === r.stage), recs = all();
  for (const f of $$('#one [data-f]')) if (f !== document.activeElement && f.value !== String(r[f.dataset.f] ?? '')) f.value = r[f.dataset.f] ?? '';
  $('#o-name').textContent = r.name || r.email || 'No name';
  $('#o-line').textContent = [trekName(r), pax(r), (r.booking ? 'Asked to book on ' : r.source === 'Website' ? 'Wrote on the website ' : 'Asked ') + showDay(dayOf(new Date(r.createdAt))), r.ref && 'Reference ' + r.ref, r.agreed && 'Agreed to the privacy policy' + r.agreed.replace(/^.* of /, ' of ')].filter(Boolean).join('. ');
  put($('#o-steps'), h`${STAGES.map((s, i) => h`<button data-act="to" data-id="${s.id}" data-k="${s.id}" class="${i < at ? 'past' : ''}" aria-pressed="${i === at}">${s.name}</button>`)}`);
  const back = r.stage === 'closed' && r.bookedAt && refund(r.start, r.cancelledOn || today(), Math.min(m.paid, m.deposit || m.paid));
  put($('#o-closed'), r.stage === 'closed' ? h`<div class="box"><div class="grid"><label><span>Closed because</span><select id="o-reason" data-f="reason"><option value="">Choose a reason</option>${opts(REASONS, r.reason)}</select></label>${r.bookedAt ? h`<label><span>They cancelled on</span><input type="date" id="o-cancelledOn" data-f="cancelledOn" value="${r.cancelledOn || ''}"></label>` : ''}</div>
    ${back ? h`<p>${back.days < 0 ? 'Cancelled after the start' : count(back.days, 'day') + ' before the start'}. ${m.paid <= 0 ? 'No deposit to return.' : back.share === 1 ? 'Return the whole deposit: ' + usd(back.amount) + '.' : back.share ? 'Return half the deposit: ' + usd(back.amount) + '.' : 'Your terms say the deposit is not returned.'}${m.paid > m.deposit && m.total ? ' They also paid ' + usd(m.paid - m.deposit) + ' on top of the deposit, which your terms don\'t mention.' : ''}</p>` : ''}<button data-act="to" data-id="${r.bookedAt ? 'booked' : 'replied'}" data-k="reopen">Open it again</button></div>` : h`<button class="plain" data-act="to" data-id="closed" data-k="close">${r.stage === 'booked' ? 'They cancelled' : "They're not going"}</button>`);
  const said = $('#o-said'); said.hidden = !r.message && !r.dates; put(said, h`<h3>What they wrote</h3>${r.message ? h`<p class="said">${r.message}</p>` : ''}${r.dates ? h`<p class="soft" style="margin-top:10px">Dates: ${r.dates}</p>` : ''}`);
  $('#o-past').hidden = S.demo;
  $('#o-days').placeholder = t ? t.days : ''; $('#o-days-hint').textContent = isDay(r.start) && endDay(r) ? 'Back on ' + showDay(endDay(r)) : t ? t.days + ' on the website' : '';
  const clash = clashes(r, recs), warn = []; $('#o-guide-hint').textContent = '';
  if (clash.length) warn.push(r.guide + ' is also guiding ' + clash[0].name + ' on ' + short(clash[0]) + ' from ' + showDay(clash[0].start, false) + '.');
  if (r.trek === 'manaslu-circuit' && people(r) === 1) warn.push('Manaslu needs at least two trekkers for the permit.');
  $('#o-warn').textContent = warn.join(' ');
  $('#o-price-hint').textContent = t ? 'Website says ' + usd(t.lo) + ' to ' + usd(t.hi).replace('USD ', '') : '';
  const c = checklist(r), ck = $('#o-check'); ck.hidden = !(r.stage === 'booked' || r.stage === 'done');
  put(ck, h`<h3>Before the trek: ${c.filter(x => x.done).length} of ${c.length} ready</h3>${c.map(x => h`<label class="tick"><input type="checkbox" data-check="${x.k}" data-k="c${x.k}" ${new Raw(x.done ? 'checked' : '')}><span>${x.name}</span></label>`)}`);
  put($('#o-money'), h`<dl class="sum"><dt>Total${people(r) && num(r.price) ? h` <span class="soft">for ${pax(r)}</span>` : ''}</dt><dd class="n big">${m.total ? usd(m.total) : 'Not set'}</dd>${m.total ? h`<dt>Deposit, 10%</dt><dd class="n">${usd(m.deposit)}</dd><dt>Paid</dt><dd class="n">${usd(m.paid)}</dd><dt><strong>Left to pay</strong></dt><dd class="n"><strong>${usd(m.left)}</strong></dd>` : ''}</dl>
    ${num(r.price) && !people(r) ? h`<p class="late">Set the group size to get a total.</p>` : ''}
    ${m.total && m.paid < m.deposit && r.stage !== 'closed' ? h`<button data-act="pay-deposit" data-k="dep" style="margin-top:12px">${usd(cents(m.deposit - m.paid))} deposit has arrived</button>` : ''}
    ${m.depositPaid && ['new', 'replied', 'quoted'].includes(r.stage) ? h`<p style="margin-top:12px">The deposit is in. <button data-act="to" data-id="booked" data-k="book">Move to Booked</button></p>` : ''}
    ${(r.payments || []).length ? h`<ul class="log" style="margin-top:12px">${r.payments.map((p, i) => h`<li><p><span class="n">${p.k === 'out' ? '-' : ''}${usd(p.a)}</span> ${p.n || ''}</p><small>${showDay(p.d)}${p.k === 'out' ? ', paid back' : ''}</small><button data-act="pay-del" data-n="${i}" data-k="p${i}">Remove</button></li>`)}</ul>` : ''}`);
  put($('#o-notes'), h`${(r.notes || []).map((n, i) => h`<li><p>${n.x}</p><small>${showDay(dayOf(new Date(n.t)))}, ${new Date(n.t).toTimeString().slice(0, 5)}</small><button data-act="note-del" data-n="${i}" data-k="n${i}">Remove</button></li>`).reverse()}`);
  const other = r.email ? recs.filter(o => o.id !== r.id && String(o.email || '').toLowerCase() === r.email.toLowerCase()) : [];
  put($('#o-other'), other.length ? h`<h3>Also from ${r.name || 'this person'}</h3><ul>${other.map(o => h`<li><button class="plain" data-act="open" data-id="${o.id}">${short(o)}, ${stageName(o.stage).toLowerCase()}, ${showDay(dayOf(new Date(o.createdAt)))}</button></li>`)}</ul>` : '');
}

/* ---------- emails ---------- */
function compose_(tpl, keep) {
  const r = get(S.open); if (!r) return;
  C = keep || { id: r.id, tpl, ...compose(tpl, r, custom), sent: false, link: '' }; paintMail();
}
function paintMail(note) {
  const el = $('#o-mail'); if (!el) return;
  if (!C) { el.innerHTML = ''; return; }
  const r = get(S.open);
  el.innerHTML = h`<div class="box" style="margin-top:14px"><label><span>Start from</span><select id="m-tpl">${EMAILS.map(e => h`<option value="${e.id}" ${new Raw(e.id === C.tpl ? 'selected' : '')}>${e.name}</option>`)}</select></label>
    <p class="late" id="m-gaps" ${new Raw(C.gaps.length ? '' : 'hidden')}>Missing: ${C.gaps.join(', ')}. Fill it in below, then <button class="plain" data-act="mail-refill">write it again</button></p>
    <label><span>Subject</span><input id="m-s" maxlength="200" value="${C.subject}"></label><label><span>Email to ${r.email || r.name}</span><textarea id="m-b" rows="16">${C.body}</textarea></label>
    <div class="row"><button class="main" data-act="mail-draft">Open it in Gmail</button><button data-act="mail-copy">Copy the email</button><button class="plain" data-act="mail-shut">Close</button></div>
    <p id="m-note" role="status">${note || ''}</p>${C.sent ? h`<div class="row"><button data-act="mail-sent">I've sent it</button></div>` : ''}</div>`;
}
const pull = () => { if (C && $('#m-b')) { C.subject = $('#m-s').value; C.body = $('#m-b').value; } };
/* Gmail opens with the email filled in; a very long one has to be pasted, because an address can only hold so much */
async function openMail() {
  pull(); const r = get(S.open);
  if (S.demo) return paintMail('This is an example customer, so Gmail was not opened.');
  if (!isEmail(r.email)) return paintMail("There's no working email address for this person. Add one under Contact details.");
  if (/_{4}/.test(C.subject + C.body)) return paintMail('There is still a gap marked ____ in the email. Fill it in first.');
  const at = 'https://mail.google.com/mail/?' + new URLSearchParams({ ...(me && { authuser: me }), view: 'cm', fs: '1', to: r.email, su: C.subject }), full = at + '&body=' + encodeURIComponent(C.body), long = full.length > 7500;
  if (long) { try { await navigator.clipboard.writeText(C.body); } catch { return paintMail('This email is too long to hand over. Press Copy the email and paste it into Gmail.'); } }
  const w = window.open(long ? at : full, '_blank'); if (w) w.opener = null;
  C.sent = true; paintMail(!w ? "Your browser stopped the new window. Allow pop-ups for this page, or press Copy the email." : long ? 'Gmail is open in a new window. The text is copied, so paste it there, then press Send.' : 'Gmail is open in a new window. Read it there, then press Send.');
}
function markSent() {
  const r = get(S.open), e = EMAILS.find(x => x.id === C.tpl), [stage, days, text] = e.next, order = ['new', 'replied', 'quoted', 'booked', 'done', 'closed'], p = { notes: [...(r.notes || []), { t: stamp(), x: 'Sent email: ' + e.name }] };
  if (stage && order.indexOf(stage) > order.indexOf(r.stage)) setStage(r.id, stage);
  if (days) { p.next = text; p.nextDate = addDays(today(), days); } else if (['next', 'nextDate'].some(k => r[k])) { p.next = ''; p.nextDate = ''; }
  save(r.id, p); C = null; paintMail(); if (!stage || r.stage === stage) toast(days ? 'Noted. Next step set for ' + showDay(addDays(today(), days), false) : 'Noted');
}
function pastEmails() {
  const r = get(S.open), el = $('#o-mails'); if (!isEmail(r.email)) { put(el, h`<p style="margin-top:12px">There's no working email address for this person.</p>`); return; }
  const w = window.open('https://mail.google.com/mail/?' + new URLSearchParams({ ...(me && { authuser: me }) }) + '#search/' + encodeURIComponent(`from:${r.email} OR to:${r.email}`), '_blank'); if (w) w.opener = null;
}

/* ---------- settings ---------- */
let setBusy = Promise.resolve();
function saveSettings(patch) {
  custom = merge(custom, patch); if (S.demo || !db) return;
  setBusy = setBusy.then(async () => { try { state('Saving'); await db.doc('settings/main')[hasSettings ? 'update' : 'set'](hasSettings ? patch : custom); hasSettings = true; state('Saved'); } catch { state('Not saved'); trouble('Your settings are not saved. Check your connection and change them again.'); } });
}
function openSettings() {
  $('#s-body').innerHTML = h`<div class="part"><h3>How emails end</h3><label><span>Your name and details</span><textarea id="s-sign" rows="5" maxlength="600">${custom.sign || SIGN}</textarea></label></div>
    <div class="part"><h3>Email wording</h3><p class="soft">Words in braces, like {first} or {price}, are filled in from each enquiry. Changes are saved as you go.</p>${EMAILS.map(e => { const o = custom.emails?.[e.id] || {}; return h`<details><summary>${e.name}</summary><div><label><span>Subject</span><input data-tpl="${e.id}" data-part="s" id="s-${e.id}-s" value="${o.s ?? e.s}" maxlength="200"></label><label><span>Email</span><textarea data-tpl="${e.id}" data-part="b" id="s-${e.id}-b" rows="14" maxlength="6000">${o.b ?? e.b}</textarea></label><div><button data-act="tpl-reset" data-id="${e.id}">Use the original wording</button></div></div></details>`; })}</div>
    <div class="part"><h3>What comes in by itself</h3><p>The enquiry form and the booking page on your website put every request here as soon as it's sent. Emails, calls and messages don't come in, so add those with Add enquiry.</p></div>
    <div class="part"><h3>Who can see your customers</h3><p style="margin-bottom:12px">Only you${me ? ', signed in as ' + me : ''}. Anyone else who opens this address only gets the sign-in page. Sign out if you're on a computer you share.</p><button data-act="out">Sign out</button></div>
    ${S.demo ? '' : h`<div class="part"><h3>Look around</h3><p style="margin-bottom:12px">Example customers show how each page looks when it's in use. Your own list stays as it is.</p><button data-act="examples">Show example customers</button></div>`}`;
  $('#set').showModal();
}

/* ---------- clicks and typing ---------- */
const act = {
  more: b => { const id = b.dataset.id, step = +b.dataset.step; S.more[id] = (S.more[id] || step) + step; render(); },
  open: b => openOne(b.dataset.id), write: b => openOne(b.dataset.id, b.dataset.tpl || ''), add: () => $('#b-add').click(), out: () => window.cloud.signOut(),
  stage: b => { go('enquiries'); setTimeout(() => $(`.col[data-stage="${b.dataset.id}"]`)?.scrollIntoView({ inline: 'start', block: 'nearest' }), 30); },
  examples: () => { demo = new Map(examples().map(r => [r.id, r])); S.demo = true; $('#set').close(); go('today'); },
  'next-done': b => { const r = get(b.dataset.id), was = { next: r.next || '', nextDate: r.nextDate || '' }; save(r.id, { next: '', nextDate: '' }); toast('Done: ' + (r.next || 'follow up') + ' for ' + r.name, () => save(r.id, was)); },
  complete: b => setStage(b.dataset.id, 'done'), delete: b => sure(b, () => remove(b.dataset.id)), 'delete-one': b => sure(b, () => remove(S.open)),
  to: b => setStage(S.open, b.dataset.id),
  in: b => { const r = get(S.open), n = b.dataset.n; save(r.id, n ? { nextDate: addDays(today(), +n), next: r.next || 'Follow up' } : { next: '', nextDate: '' }); },
  'mail-open': () => { const r = get(S.open); if (!C) compose_(emailFor(r)); $('#o-mail').scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 'mail-shut': () => { C = null; paintMail(); },
  'mail-refill': () => compose_(C.tpl), 'mail-draft': openMail, 'mail-past': pastEmails, 'mail-sent': markSent,
  'mail-copy': async () => { pull(); C.sent = true; let t = 'Copied. Paste it into your email to ' + (get(S.open).email || get(S.open).name) + '.'; try { await navigator.clipboard.writeText(C.subject + '\n\n' + C.body); } catch { t = "Your browser didn't allow copying. Select the text and copy it yourself."; } paintMail(t); },
  'pay-deposit': () => { const r = get(S.open), m = money(r); save(r.id, { payments: [...(r.payments || []), { d: today(), a: cents(m.deposit - m.paid), k: 'in', n: 'Deposit' }] }); },
  'pay-del': b => { const r = get(S.open), was = r.payments; save(r.id, { payments: was.filter((_, i) => i !== +b.dataset.n) }); toast('Payment removed', () => save(r.id, { payments: was })); },
  'note-del': b => { const r = get(S.open), was = r.notes; save(r.id, { notes: was.filter((_, i) => i !== +b.dataset.n) }); toast('Note removed', () => save(r.id, { notes: was })); },
  'tpl-reset': b => { const e = EMAILS.find(x => x.id === b.dataset.id); $(`#s-${e.id}-s`).value = e.s; $(`#s-${e.id}-b`).value = e.b; saveSettings({ emails: { [e.id]: { s: e.s, b: e.b } } }); toast('Original wording is back'); },
};
function sure(b, yes) { if (b.dataset.sure) { yes(); return; } const was = b.textContent; b.dataset.sure = 1; b.textContent = 'Press again to delete'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = was; } }, 4000); }
function go(tab) { if (tab !== S.tab) $('#main').scrollTop = 0; S.tab = tab; if (location.hash !== '#' + tab) try { location.hash = tab } catch {} render(); }
const TABS = ['today', 'enquiries', 'treks', 'customers', 'numbers'];
const newId = () => 'm-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function bind() {
  document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && act[b.dataset.act]) act[b.dataset.act](b); const c = e.target.closest('[data-close]'); if (c) c.closest('dialog').close(); });
  $('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab); });
  addEventListener('hashchange', () => { const t = location.hash.slice(1); if (TABS.includes(t) && t !== S.tab) go(t); });
  $('#b-set').onclick = openSettings; $('#b-retry').onclick = () => retry?.();
  $('#b-add').onclick = () => $('#add').showModal();
  $('#b-leave').onclick = () => { S.demo = false; demo.clear(); go('today'); };
  $('#b-csv').onclick = async () => { try { files.save('trail-trust-customers-' + today() + '.csv', csv(all())); } catch { toast("The file couldn't be saved here. Try again in a browser on a computer."); } };
  $('#toast button').onclick = () => { $('#toast').hidden = true; undo?.(); undo = null; };
  $('#q').oninput = typed(v => { S.q = v; }); $('#c-q').oninput = typed(v => { S.cq = v; });
  $('#q-trek').onchange = e => { S.trek = e.target.value; S.more = {}; draw(); }; $('#q-closed').onchange = e => { S.closed = e.target.checked; draw(); }; $('#n-from').onchange = e => { S.from = e.target.value; draw(); };
  $('#one').addEventListener('change', e => {
    const f = e.target.dataset.f, k = e.target.dataset.check;
    if (k) save(S.open, { checks: { [k]: e.target.checked } });
    else if (f) { let v = e.target.value.trim(); if (['group', 'price', 'adjust', 'days'].includes(f)) v = v === '' ? null : Number(v); if (e.target.validity && !e.target.validity.valid) { e.target.reportValidity(); return; } const p = { [f]: v }; if (f === 'nextDate' && v && !get(S.open).next) p.next = 'Follow up'; save(S.open, p); }
    else if (e.target.id === 'm-tpl') compose_(e.target.value);
  });
  $('#one').addEventListener('input', e => { if (e.target.id === 'm-b' || e.target.id === 'm-s') pull(); });
  $('#one').addEventListener('submit', e => {
    e.preventDefault(); const r = get(S.open);
    if (e.target.id === 'n-form') { const x = $('#n-x').value.trim(); if (x) { addNote(r.id, x); e.target.reset(); } }
    if (e.target.id === 'p-form') { save(r.id, { payments: [...(r.payments || []), { d: $('#p-d').value, a: num($('#p-a').value), k: $('#p-k').value, n: $('#p-n').value.trim() }].sort((a, b) => a.d.localeCompare(b.d)) }); $('#p-a').value = $('#p-n').value = ''; $('#p-k').value = 'in'; $('#p-d').value = today(); }
  });
  $('#one').addEventListener('close', () => { const id = S.open; S.open = ''; C = null; document.body.append($('#toast')); render(); $$('[data-k]').find(x => x.dataset.k === id)?.focus({ preventScroll: true }); });
  for (const d of ['#add', '#set']) $(d).addEventListener('close', () => document.body.append($('#toast')));
  $('#a-form').addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target.elements, v = n => f[n].value.trim();
    if (!db && !S.demo) { toast("Your list isn't open yet, so nothing can be added."); return; }
    const b = e.target.querySelector('button'); b.disabled = true; const id = newId(), now = stamp();
    const done = await create(id, { name: v('name'), email: v('email'), phone: v('phone'), country: '', trek: v('trek'), asked: '', group: num(v('group')), dates: v('dates'), message: v('message'), source: v('source'), stage: 'new', createdAt: now, stageAt: now, notes: [], payments: [], checks: {} });
    b.disabled = false; if (done) { e.target.reset(); $('#add').close(); setTimeout(() => { if (get(id)) openOne(id); toast('Enquiry added'); }, 60); }
  });
  $('#s-body').addEventListener('change', e => { const d = e.target.dataset; if (e.target.id === 's-sign') saveSettings({ sign: e.target.value.trim() }); else if (d.tpl) saveSettings({ emails: { [d.tpl]: { [d.part]: e.target.value } } }); });
  const board = $('#e-body');
  board.addEventListener('dragstart', e => { const c = e.target.closest('.card'); if (!c) return; dragging = c.dataset.id; e.dataTransfer.setData('text/plain', dragging); e.dataTransfer.effectAllowed = 'move'; setTimeout(() => c.classList.add('drag')); });
  board.addEventListener('dragover', e => { const c = e.target.closest('.col'); if (!dragging || !c) return; e.preventDefault(); $$('.col.over').forEach(x => x !== c && x.classList.remove('over')); c.classList.add('over'); });
  board.addEventListener('drop', e => { const c = e.target.closest('.col'), id = dragging; if (!id || !c) return; e.preventDefault(); dragging = ''; setStage(id, c.dataset.stage); });
  board.addEventListener('dragend', () => { dragging = ''; $$('.over,.drag').forEach(x => x.classList.remove('over', 'drag')); draw(); });
  let day = today(); setInterval(() => { if (today() !== day) day = today(); draw(); }, 6e4);
  $('#q-trek').innerHTML = h`${treks('All treks')}`; $('#a-trek').innerHTML = h`${treks('Not chosen yet')}`; $('#a-source').innerHTML = h`${opts(SOURCES.filter(s => s !== 'Website' && s !== 'Booking page'), 'Email')}`;
}

/* ---------- start ---------- */
/* cloud.js calls this once someone is signed in. It gives the storage and the email address of the person. */
let begun = false;
window.crm = async (storage, email) => {
  db = storage; me = email || '';
  if (begun) return; begun = true;
  files = { save(name, text) { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' })); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000); } };
  bind(); const t = location.hash.slice(1); if (TABS.includes(t)) S.tab = t;
  render();
  let settled = false; const slow = setTimeout(() => { if (!settled) trouble("Your saved list can't be reached yet. Check your internet connection. This page keeps trying."); }, 10000);
  const dead = e => { clearTimeout(slow); if (e?.code === 'denied') { window.cloud.denied(); return; } trouble("Your saved list couldn't be opened. Reload the page to try again."); };
  db.collection('enquiries').onSnapshot(s => {
    const had = ok.list ? new Set(base.keys()) : null, now = new Set(s.docs.map(d => d.id)); for (const id of [...base.keys()]) if (!now.has(id)) base.delete(id);
    for (const d of s.docs) base.set(d.id, { ...d.data(), id: d.id });
    if (!s.metadata.fromCache && !ok.list) { ok.list = settled = true; clearTimeout(slow); trouble(''); } else if (s.docs.length) ok.shown = true;
    const fresh = had ? s.docs.filter(d => d.id.startsWith('w-') && !had.has(d.id)) : [];
    if (fresh.length && !S.demo) toast(fresh.length === 1 ? 'New from your website: ' + (fresh[0].data().name || 'an enquiry') : count(fresh.length, 'new enquiry', 'new enquiries') + ' from your website');
    render();
  }, dead);
  db.doc('settings/main').onSnapshot(s => { hasSettings = s.exists; if (s.exists) custom = { ...s.data() }; }, () => {});
};
}
