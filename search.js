(async () => {
  const $ = s => document.querySelector(s), input = $('#q'), list = $('.search__list'), count = $('.search__count'), none = $('.search__none'), more = $('.search__more');
  const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const el = (tag, name, text) => Object.assign(document.createElement(tag), { className: name, textContent: text || '' });
  const PAGE = 8;
  input.value = new URLSearchParams(location.search).get('q') || '';
  let asked, hits = [], last = '';
  /* one request for the list of pages, however fast someone types; after a failure the next search asks again */
  const load = () => asked ||= fetch('/search.json', { signal: AbortSignal.timeout?.(15000) }).then(r => { if (!r.ok) throw new Error(r.status); return r.json() }).then(d => d.map(p => ({ p, t: plain(p.t), d: plain(p.d), x: plain(p.x) }))).catch(e => { asked = null; throw e });
  const row = ({ p }) => { const li = el('li'), a = el('a'); a.href = p.u; a.append(el('span', 'search__kind', p.k), el('span', 'search__title', p.t), el('span', 'search__text', p.d)); li.append(a); return li };
  /* gray lines in the shape of results, only while the list is on its way */
  const wait = () => { list.setAttribute('aria-busy', 'true'); list.replaceChildren(...Array.from({ length: 5 }, () => { const li = el('li', 'search__wait'); li.setAttribute('aria-hidden', 'true'); li.append(el('i'), el('i'), el('i'), el('i')); return li })) };
  const show = (from, focus) => {
    const fresh = hits.slice(from, from + PAGE).map(row), left = hits.length - from - PAGE; list.append(...fresh);
    more.hidden = left <= 0; if (left > 0) more.querySelector('.button__label').textContent = 'Show ' + Math.min(left, PAGE) + ' more';
    if (focus) fresh[0]?.firstChild.focus({ preventScroll: true });
  };
  const run = async () => {
    const q = input.value.trim(), words = plain(q).split(/\s+/).filter(Boolean); last = q;
    none.hidden = true; more.hidden = true; count.textContent = '';
    if (!words.length) { list.replaceChildren(); return }
    let data; const slow = setTimeout(() => { if (q === last && !data) { wait(); count.textContent = 'Searching' } }, 40);
    try { data = await load() } catch { if (q === last) { list.replaceChildren(); count.textContent = 'Search could not load. Check your connection and try again.' } return } finally { clearTimeout(slow); if (q === last) list.removeAttribute('aria-busy') }
    if (q !== last) return;
    hits = data.map(({ p, t, d, x }) => {
      let n = 0;
      for (const w of words) { const a = t.includes(w) * 10 + d.includes(w) * 4 + Math.min(3, x.split(w).length - 1); if (!a) return null; n += a }
      return { p, n: n + (p.k === 'Trek') };
    }).filter(Boolean).sort((a, b) => b.n - a.n);
    list.replaceChildren();
    if (!hits.length) { none.hidden = false; count.textContent = 'No results'; return }
    count.textContent = hits.length + (hits.length === 1 ? ' result' : ' results');
    show(0);
  };
  let timer;
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { history.replaceState(null, '', input.value.trim() ? '?q=' + encodeURIComponent(input.value.trim()) : location.pathname); run() }, 120) });
  input.addEventListener('focus', () => load().catch(() => {}), { once: true });
  $('.search__form').addEventListener('submit', e => { e.preventDefault(); clearTimeout(timer); run() });
  more.querySelector('button').addEventListener('click', () => show(list.children.length, true));
  run();
  if (!input.value && matchMedia('(pointer:fine)').matches) input.focus({ preventScroll: true });
})();
