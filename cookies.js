/* The switch on /cookies. It keeps one cookie of our own, ttt-ads=off, for a year. netlify/edge-functions/journal.js reads it
   and then sends journal articles without Google's ad code. */
const box = document.getElementById('ad-choice'), state = document.getElementById('ad-state'), button = document.getElementById('ad-switch'), label = button.firstElementChild;
const off = () => /(?:^|;\s*)ttt-ads=off(?:;|$)/.test(document.cookie);
const set = (name, value, age, domain = '') => { document.cookie = `${name}=${value}; Path=/; Max-Age=${age}; SameSite=Lax; Secure${domain}` };
function paint() {
  state.textContent = off() ? "Ad cookies are off in this browser. Journal articles open without Google ads." : "You haven't turned ad cookies off in this browser.";
  label.textContent = off() ? 'Allow ad cookies again' : 'Turn ad cookies off';
}
button.addEventListener('click', () => {
  const want = !off();
  if (!want) set('ttt-ads', '', 0);
  else {
    set('ttt-ads', 'off', 31536000);
    /* and clear what the ads have already left on our address */
    for (const c of document.cookie.split(';')) {
      const name = c.split('=')[0].trim();
      if (/^(__gads|__gpi|__gpi_optout|__eoi|_gcl_.*|FC.*)$/.test(name)) for (const d of ['', '; Domain=.rajeshtiwari.com.np', '; Domain=.www.rajeshtiwari.com.np']) set(name, '', 0, d);
    }
  }
  paint();
  if (want && !off()) state.textContent = "Your browser blocks cookies, so it didn't keep this. Google can't set any here either.";
});
paint(); box.hidden = false;
