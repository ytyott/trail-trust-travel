/* Trail Trust Travel: interaction layer. Plain script, no library. */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion:reduce)');
const EMAIL = 'rajyesnt1@gmail.com';
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const icons = (a, b) => `<span class="xf">${svg(a)}${svg(b)}</span>`;
const I = {
  chat: 'M4 5h16v11H10l-5 4v-4H4z', close: 'M6 6l12 12M18 6L6 18',
  copy: 'M9 9h11v11H9zM15 9V4H4v11h5', check: 'M4.5 12.5l5 5 10-11', menu: 'M4 8h16M4 16h16'
};

/* keyboard users get instant responses, pointers get motion */
addEventListener('keydown', () => { root.dataset.key = '' }, true);
addEventListener('pointerdown', () => { delete root.dataset.key }, true);

/* past an edge, movement gets heavier and heavier but never quite stops */
const rubber = (over, limit) => (1 - 1 / (over * .55 / limit + 1)) * limit;

/* pulse once, only when something has really happened */
const pulse = el => still.matches || el.animate(
  [{ scale: 1, boxShadow: '0 0 0 0 rgb(184 48 28/.7)' }, { scale: 1.07, offset: .35 }, { scale: 1, boxShadow: '0 0 0 14px rgb(184 48 28/0)' }],
  { duration: 420, easing: 'ease-out' });

/* menu icon */
const head = $('.site-header'), menu = $('.menu-button');
if (menu) {
  menu.insertAdjacentHTML('beforeend', icons(I.menu, I.close));
  const watchMenu = new MutationObserver(() => menu.classList.toggle('is-on', head.classList.contains('is-open')));
  watchMenu.observe(head, { attributes: true, attributeFilter: ['class'] });
}

/* copy the email address */
const copyButton = () => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'copy';
  b.innerHTML = icons(I.copy, I.check) + '<span>Copy email</span><span class="vh" role="status"></span>';
  const [, word, say] = b.children;
  let timer;
  b.setAttribute('aria-label', 'Copy email address');
  b.addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(EMAIL); ok = true } catch {
      const t = document.createElement('textarea');
      t.value = EMAIL; t.style.cssText = 'position:fixed;opacity:0';
      b.after(t); t.select();
      try { ok = document.execCommand('copy') } catch {}
      t.remove(); b.focus({ preventScroll: true });
    }
    clearTimeout(timer);
    b.classList.toggle('is-on', ok);
    word.textContent = ok ? 'Copied' : 'Copy email';
    say.textContent = ok ? 'Email address copied' : 'Could not copy. Select the address to copy it.';
    if (ok) pulse(b);
    timer = setTimeout(() => { b.classList.remove('is-on'); word.textContent = 'Copy email'; say.textContent = '' }, 1800);
  });
  return b;
};
const mail = $('.contact__details a[href^="mailto:"]');
if (mail) { const row = mail.parentElement; row.classList.add('copy-row'); row.append(copyButton()) }

/* the Ask button that opens into a panel */
const form = $('#enquiry');
if (!$('.contact__details') && !$('.book')) {
  const trek = form && $('.trek-hero__title')?.textContent.trim().replace(/ trek(?= via|$)/, '');
  const wrap = document.createElement('div'), dim = document.createElement('div');
  dim.className = 'ask-dim'; wrap.className = 'ask-wrap';
  wrap.innerHTML = `<div class="ask" id="ask" aria-labelledby="ask-t">
    <div class="ask__body" inert tabindex="-1">
      <div class="ask__grab"><p class="ask__title" id="ask-t"></p>
      <p class="ask__text">We read every enquiry and answer by email within two days.</p></div>
      <a class="ask__opt" href="${form ? '#enquiry' : '/contact'}"><span>Fill in the enquiry form</span>${svg('M5 12h14M13 6l6 6-6 6').replace('<svg', '<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"')}</a>
      <div class="copy-row ask__mail"><a href="mailto:${EMAIL}">${EMAIL}</a></div>
      <div class="ask__foot"></div>
    </div>
    <button class="ask__btn" type="button" aria-expanded="false" aria-controls="ask">${icons(I.chat, I.close)}<span class="ask__word"><span>Ask a question</span><span aria-hidden="true">Close</span></span></button>
  </div>`;
  document.body.append(dim, wrap);
  const ask = $('.ask', wrap), body = $('.ask__body', wrap), btn = $('.ask__btn', wrap), grab = $('.ask__grab', wrap), words = $$('.ask__word>*', wrap);
  $('.ask__title', wrap).textContent = trek ? 'Ask us about ' + trek : 'Ask us about a trek';
  $('.ask__mail', wrap).append(copyButton());
  const fit = () => { ask.style.setProperty('--w', btn.offsetWidth + 'px'); ask.style.setProperty('--shift', words[0].offsetWidth - words[1].offsetWidth + 'px') };
  fit(); document.fonts?.ready.then(fit);
  const rest = $$('body > :is(.skip-link,header,main,footer)');
  let open = false;
  const set = (on, back = true) => {
    if (on === open) return;
    open = on;
    ask.classList.toggle('is-open', on); btn.classList.toggle('is-on', on); dim.classList.toggle('is-open', on);
    btn.setAttribute('aria-expanded', on);
    words[0].toggleAttribute('aria-hidden', on); words[1].toggleAttribute('aria-hidden', !on);
    body.inert = !on; rest.forEach(e => e.inert = on);
    ask.style.transform = '';
    if (on) { ask.setAttribute('role', 'dialog'); ask.setAttribute('aria-modal', 'true'); ('key' in root.dataset ? $('.ask__opt', wrap) : body).focus({ preventScroll: true }) }
    else { ask.removeAttribute('role'); ask.removeAttribute('aria-modal'); if (back) btn.focus({ preventScroll: true }) }
  };
  btn.addEventListener('click', () => set(!open));
  dim.addEventListener('click', () => set(false));
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false) });
  $('.ask__opt', wrap).addEventListener('click', () => {
    if (!form) return;
    set(false, false);
    setTimeout(() => $('input[name=name]', form)?.focus({ preventScroll: true }), 60);
  });
  /* drag down to put it away, drag up and it pulls back */
  let from = null, last = 0, lastT = 0, speed = 0;
  grab.addEventListener('pointerdown', e => { from = last = e.clientY; lastT = e.timeStamp; speed = 0; grab.setPointerCapture(e.pointerId); ask.classList.add('is-drag') });
  grab.addEventListener('pointermove', e => {
    if (from === null) return;
    const y = e.clientY - from;
    speed = (e.clientY - last) / Math.max(1, e.timeStamp - lastT); last = e.clientY; lastT = e.timeStamp;
    ask.style.transform = `translateY(${y < 0 ? -rubber(-y, 60) : y}px)`;
  });
  const drop = () => {
    if (from === null) return;
    const y = last - from; from = null;
    ask.classList.remove('is-drag'); ask.offsetWidth;
    ask.style.transform = '';
    if (y > 90 || (y > 12 && speed > .5)) set(false);
  };
  grab.addEventListener('pointerup', drop); grab.addEventListener('pointercancel', drop);
  /* out of the way once the form itself is on screen */
  if (form) { const watchForm = new IntersectionObserver(([x]) => { if (!open) wrap.classList.toggle('is-away', x.isIntersecting) }, { rootMargin: '0px 0px -25% 0px' }); watchForm.observe(form) }
}

/* trek list: one question, instant answer */
const track = $('.seg__track');
if (track) {
  const f = track.closest('form'), radios = $$('input', track), thumb = $('.seg__thumb', track), count = $('#filter-count'), list = $('.trek-index');
  const rows = $$('.trek-row', list).map(el => ({ el, region: $('.trek-row__meta span', el).textContent.trim(), grade: $('.grade', el).title.match(/\d/)[0], days: +$('.trek-row__days .mono', el).textContent }));
  const none = document.createElement('div');
  none.className = 'none'; none.hidden = true;
  none.innerHTML = '<p>No trek matches all of that.</p><button class="button" type="button"><span class="button__label">Show all ten treks</span></button>';
  list.after(none);
  const span = { '': [0, 99], short: [0, 5], mid: [6, 9], long: [10, 99] };
  const show = () => {
    const d = radios.find(r => r.checked).value, region = f.region.value, grade = f.grade.value;
    track.style.setProperty('--i', radios.findIndex(r => r.checked));
    let n = 0;
    for (const r of rows) { const ok = r.days >= span[d][0] && r.days <= span[d][1] && (!region || r.region === region) && (!grade || r.grade === grade); r.el.hidden = !ok; n += ok }
    count.textContent = `${n} of ${rows.length} treks`;
    none.hidden = n > 0;
  };
  f.addEventListener('change', show);
  $('button', none).addEventListener('click', () => { f.reset(); show(); radios[0].focus({ preventScroll: true }) });
  show();
  let g = null, dragged = false;
  track.addEventListener('pointerdown', e => {
    const t = thumb.getBoundingClientRect();
    dragged = false;
    if (e.clientX >= t.left && e.clientX <= t.right) g = { x: e.clientX, w: t.width, at: radios.findIndex(r => r.checked) * t.width, pos: 0, id: e.pointerId };
  });
  track.addEventListener('pointermove', e => {
    if (!g) return;
    const dx = e.clientX - g.x;
    if (!dragged && Math.abs(dx) < 6) return;
    if (!dragged) { dragged = true; track.setPointerCapture(g.id); track.classList.add('is-drag') }
    const max = g.w * (radios.length - 1), p = g.at + dx;
    g.pos = p;
    thumb.style.transform = `translateX(${p < 0 ? -rubber(-p, 16) : p > max ? max + rubber(p - max, 16) : p}px)`;
  });
  const drop = () => {
    if (g && dragged) {
      const i = Math.max(0, Math.min(radios.length - 1, Math.round(g.pos / g.w)));
      track.classList.remove('is-drag'); thumb.offsetWidth; thumb.style.transform = '';
      radios[i].checked = true; radios[i].dispatchEvent(new Event('change', { bubbles: true }));
    }
    g = null;
  };
  track.addEventListener('pointerup', drop); track.addEventListener('pointercancel', drop);
  track.addEventListener('click', e => { if (dragged) { e.preventDefault(); dragged = false } }, true);
}

/* reveal headings and photos from behind a mask, but not again after going back or reloading. Nothing is stored for it. */
if (!still.matches && performance.getEntriesByType('navigation')[0]?.type === 'navigate') {
  const wipe = (el, from, ms) => el.animate([{ clipPath: from, translate: '0 .6rem' }, { clipPath: 'inset(0)', translate: '0 0' }], { duration: ms, easing: 'cubic-bezier(.16,1,.3,1)' });
  const reveal = new IntersectionObserver(all => {
    for (const x of all) if (x.isIntersecting) {
      const el = x.target; reveal.unobserve(el);
      if (el.matches('.trek-photo__frame')) { wipe(el, 'inset(0 0 100% 0)', 700); el.querySelector('img')?.animate([{ scale: 1.12 }, { scale: 1 }], { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)' }) }
      else wipe(el, 'inset(0 0 100% 0)', 480);
    }
  });
  requestAnimationFrame(() => $$('main h2.display, .statement__text, .trek-photo__frame').forEach(el => { if (el.getBoundingClientRect().top > innerHeight) reveal.observe(el) }));
}

/* fetch the next page as soon as someone points at it */
const fetched = new Set([location.pathname]);
const warm = e => {
  const a = e.target.closest?.('a[href]'), h = a?.getAttribute('href').split('#')[0];
  if (!h || !/^\/[\w/-]*$/.test(h) || fetched.has(h)) return;
  fetched.add(h);
  document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href: h }));
};
for (const t of ['pointerover', 'touchstart', 'focusin']) document.addEventListener(t, warm, { passive: true });
}

/* places on the Pokhara chart: the lines ripple like water, more where you point */
{
const NS = 'http://www.w3.org/2000/svg';
const calm = matchMedia('(prefers-reduced-motion:reduce)');
for (const chart of document.querySelectorAll('.ladder__svg')) {
  const marker = chart.querySelector('.ladder__marker'), rows = [...chart.querySelectorAll('.ladder__row')].map((el, i) => {
    const n = k => +el.dataset[k], name = el.querySelector('.ladder__name'), line = el.querySelector('.ladder__line'), under = el.querySelector('.ladder__under');
    return { el, i, x0: n('x0'), y0: n('y0'), x1: n('x1'), y1: n('y1'), nx: +name.getAttribute('x'), name, line, under, w: 0, amp: 0, goal: 0 };
  });
  const home = rows.find(r => r.el.matches('.is-base')) || rows[0];
  const measure = () => rows.forEach(r => { const w = r.name.getComputedTextLength(); if (w) r.w = w; draw(r, 0) });
  const draw = (r, t) => {
    const dx = r.x1 - r.x0, dy = r.y1 - r.y0, N = 40;
    let d = '';
    for (let i = 0; i <= N; i++) {
      const u = i / N, s = u * u * (3 - 2 * u);
      d += (i ? 'L' : 'M') + (r.x0 + dx * u).toFixed(1) + ' ' + (r.y0 + dy * s + r.amp * Math.sin(u * Math.PI) * Math.sin(u * 13 - t * 5 + r.i)).toFixed(2);
    }
    r.line.setAttribute('d', d);
    if (!r.w) return;
    const M = Math.round(r.w / 4), k = 2 * Math.PI / Math.max(22, r.w / 8);
    d = '';
    for (let i = 0; i <= M; i++) { const x = r.w * i / M; d += (i ? 'L' : 'M') + (r.nx + x).toFixed(1) + ' ' + (r.y1 + 14 + r.amp * .42 * Math.sin(x * k - t * 6 + r.i)).toFixed(2) }
    r.under.setAttribute('d', d);
  };
  let on = null, visible = false, frame = 0, last = 0, clock = 0, entered = 0;
  const tick = now => {
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; clock += dt;
    for (const r of rows) {
      const wash = entered ? Math.max(0, 1 - Math.abs((clock - entered) - r.i * .13 - .25) / .45) * 7 : 0;
      r.goal = Math.max(on === r ? 6 : on ? .4 : 1.3, wash);
      r.amp += (r.goal - r.amp) * Math.min(1, dt * 7);
      draw(r, clock);
    }
    frame = visible ? requestAnimationFrame(tick) : 0;
  };
  const go = () => { if (!frame && visible && !calm.matches) { last = performance.now(); frame = requestAnimationFrame(tick) } };
  const point = r => {
    if (on === r) return;
    on = r;
    chart.classList.toggle('is-pointing', !!r);
    rows.forEach(x => x.el.classList.toggle('is-on', x === r));
    marker?.style.setProperty('--y', (r || home).y0 + 'px');
  };
  for (const r of rows) {
    r.el.addEventListener('pointerenter', () => point(r));
    r.el.addEventListener('focusin', () => point(r));
    r.el.addEventListener('focusout', () => point(null));
  }
  chart.addEventListener('pointerleave', () => point(null));
  addEventListener('pageshow', () => point(null));
  measure(); document.fonts?.ready.then(measure);
  new IntersectionObserver(([x]) => {
    visible = x.isIntersecting;
    if (visible) { measure(); if (!entered && !calm.matches) entered = clock || .001; go() }
  }, { threshold: .25 }).observe(chart);
  calm.addEventListener('change', () => { if (calm.matches) { cancelAnimationFrame(frame); frame = 0; rows.forEach(r => { r.amp = 0; draw(r, 0) }) } else go() });
}
}

/* enquiry form: send it from the page, and keep email as the way out if that fails */
{
const TO = 'rajyesnt1@gmail.com', WHERE = '/enquiry';
document.addEventListener('submit', async e => {
  const f = e.target;
  if (!f.matches('.enquiry')) return;
  e.preventDefault();
  const v = n => (f.elements[n]?.value || '').trim();
  if (v('website') || f.dataset.busy) return;
  const pick = f.elements.trek, trek = pick.options[pick.selectedIndex].text;
  const subject = (pick.value === 'not-sure' ? 'Trek enquiry' : 'Trek enquiry: ' + trek) + ' from ' + v('name');
  const rows = { Name: v('name'), email: v('email'), Trek: trek, 'Group size': v('group') || 'not given', Dates: v('dates') || 'not given', Message: v('message') };
  const button = f.querySelector('button[type=submit]'), label = button.querySelector('.button__label'), was = label.textContent;
  let note = f.querySelector('.form-note');
  if (!note) { note = document.createElement('div'); note.className = 'form-note'; note.setAttribute('role', 'status'); note.tabIndex = -1; f.append(note) }
  note.hidden = true; f.dataset.busy = 1; button.disabled = true; label.textContent = 'Sending';
  let ok = false;
  try {
    const stop = new AbortController(), late = setTimeout(() => stop.abort(), 15000);
    const r = await fetch(WHERE, { method: 'POST', body: new URLSearchParams({ 'form-name': 'trek-enquiry', subject, name: rows.Name, email: rows.email, trek, group: rows['Group size'], dates: rows.Dates, message: rows.Message, website: '', agree: f.elements.agree?.checked ? 'yes' : '' }), signal: stop.signal });
    clearTimeout(late);
    ok = r.ok;
  } catch {}
  delete f.dataset.busy; button.disabled = false; label.textContent = was;
  note.hidden = false; note.classList.toggle('is-sent', ok); note.classList.toggle('is-failed', !ok); note.textContent = '';
  const add = (tag, text, more = {}) => note.appendChild(Object.assign(document.createElement(tag), { textContent: text }, more));
  if (ok) {
    add('strong', 'Your enquiry has been sent.');
    add('span', `We'll reply to ${rows.email}. If you don't hear from us in two days, check your spam folder or email ${TO}.`);
    f.elements.message.value = ''; if (f.elements.agree) f.elements.agree.checked = false;
  } else {
    add('strong', "We couldn't send it from this page.");
    add('span', `Nothing you typed is lost. Send it from your email app instead, or write to ${TO}.`);
    const body = Object.entries(rows).map(([k, x]) => (k === 'email' ? 'Email' : k) + ': ' + x).join('\r\n');
    note.appendChild(document.createElement('br'));
    const a = add('a', '', { className: 'button', href: `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` });
    a.append(Object.assign(document.createElement('span'), { className: 'button__label', textContent: 'Open it in my email app' }));
  }
  note.focus({ preventScroll: true });
  if (note.getBoundingClientRect().bottom > innerHeight - 80) note.scrollIntoView({ block: 'center', behavior: 'smooth' });
}, true);
}

/* ---------- how fast the page really was ----------
   Not in Europe, where the rules ask for permission first. No cookie, name or address: when someone leaves, one small message says what kind of page it was, phone or computer, and three
   times: until the largest part showed, the slowest answer to a tap, and how much the page jumped. netlify/lib/speed.js counts them. */
if (location.hostname === 'www.rajeshtiwari.com.np' && navigator.sendBeacon && window.PerformanceObserver && document.visibilityState === 'visible' && !navigator.globalPrivacyControl && navigator.doNotTrack !== '1'
  && !/^Europe\/|^Arctic\/|^Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe|Faeroe)$|^Asia\/(Nicosia|Famagusta)$|^Africa\/Ceuta$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/')) {
  const p = location.pathname.replace(/\.html$|\/$/, ''), one = p.split('/')[1] || '';
  const page = !p || p === '/index' ? 'home' : /^\/(treks|journal|pokhara)\/./.test(p) ? { treks: 'trek', journal: 'article', pokhara: 'place' }[one] : ['treks', 'book', 'journal', 'guide', 'search'].includes(one) ? one : 'other';
  let show, react, jump = 0, run = 0, first = 0, before = 0, sent = false;
  const see = (type, f, more) => { try { new PerformanceObserver(l => l.getEntries().forEach(f)).observe({ type, buffered: true, ...more }); return true } catch { return false } };
  const shift = PerformanceObserver.supportedEntryTypes?.includes('layout-shift');
  see('largest-contentful-paint', e => { show = e.startTime });
  see('event', e => { if (e.interactionId) react = Math.max(react || 0, e.duration) }, { durationThreshold: 40 });
  /* jumps close together count as one, and the worst group counts */
  see('layout-shift', e => { if (e.hadRecentInput) return; if (e.startTime - before > 1000 || e.startTime - first > 5000) { run = 0; first = e.startTime } before = e.startTime; run += e.value; jump = Math.max(jump, run) });
  const send = () => {
    if (sent || !show) return; sent = true;
    navigator.sendBeacon('/speed', JSON.stringify({ page, phone: matchMedia('(max-width:767px)').matches, show: Math.round(show), ...(react && { react: Math.round(react) }), ...(shift && { jump: Math.round(jump * 1000) }) }));
  };
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') send() }); addEventListener('pagehide', send);
}
