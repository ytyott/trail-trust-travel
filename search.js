(async () => {
  const $ = s => document.querySelector(s), input = $('#q'), list = $('.search__list'), count = $('.search__count'), none = $('.search__none');
  const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  input.value = new URLSearchParams(location.search).get('q') || '';
  let data;
  const run = async () => {
    const q = input.value.trim(), words = plain(q).split(/\s+/).filter(Boolean);
    list.replaceChildren(); none.hidden = true; count.textContent = '';
    if (!words.length) return;
    try { data ||= await (await fetch('/search.json')).json() } catch { count.textContent = 'Search could not load. Check your connection and try again.'; return }
    if (q !== input.value.trim()) return;
    const hits = data.map(p => {
      const t = plain(p.t), d = plain(p.d), x = plain(p.x);
      let n = 0;
      for (const w of words) { const a = t.includes(w) * 10 + d.includes(w) * 4 + Math.min(3, x.split(w).length - 1); if (!a) return null; n += a }
      if (p.k === 'Trek') n += 1;
      return { p, n, x };
    }).filter(Boolean).sort((a, b) => b.n - a.n);
    if (!hits.length) { none.hidden = false; count.textContent = 'No results'; return }
    count.textContent = hits.length + (hits.length === 1 ? ' result' : ' results');
    for (const { p } of hits) {
      const li = document.createElement('li'), a = document.createElement('a');
      a.href = p.u;
      for (const [c, s] of [['kind', p.k], ['title', p.t], ['text', p.d]]) { const e = document.createElement('span'); e.className = 'search__' + c; e.textContent = s; a.append(e) }
      li.append(a); list.append(li);
    }
  };
  let timer;
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { history.replaceState(null, '', input.value.trim() ? '?q=' + encodeURIComponent(input.value.trim()) : location.pathname); run() }, 120) });
  $('.search__form').addEventListener('submit', e => { e.preventDefault(); clearTimeout(timer); run() });
  run();
  if (!input.value && matchMedia('(pointer:fine)').matches) input.focus({ preventScroll: true });
})();
