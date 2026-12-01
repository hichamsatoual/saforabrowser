/* Meta Pixel. Tag Manager loads this file after consent, as
   /js/meta.js?id=<pixel id>&ev=<event>, so no ID is stored in this repository. */
(function () {
  const p = new URL(document.currentScript.src).searchParams;
  const id = p.get('id') || '';
  const ev = p.get('ev') || '';
  if (!/^\d{10,20}$/.test(id) || !['PageView', 'Lead'].includes(ev)) return;
  if (!window.fbq) {
    const n = (window.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    });
    if (!window._fbq) window._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(s);
    n('set', 'autoConfig', false, id); // no automatic button or form tracking
    n('init', id);
  }
  window.fbq('track', ev);
})();
