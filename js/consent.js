/* Cookie consent. Nothing from Google or Meta is loaded until the visitor accepts.
   After acceptance this loads /site-tag.js (see worker/index.js). */
(function () {
  const KEY = 'safora-consent';
  const TEXT = {
    en: {
      title: 'Cookies on this website',
      body: 'May we use Google and Meta cookies to count visits and measure our ads? This is only about this website, never the Safora app. The site works the same if you say no.',
      yes: 'Accept', no: 'Decline', more: 'Privacy policy',
    },
    ar: {
      title: 'ملفات تعريف الارتباط في هذا الموقع',
      body: 'هل تسمح باستخدام ملفات تعريف الارتباط من Google وMeta لإحصاء الزيارات وقياس إعلاناتنا؟ هذا يخص الموقع فقط، وليس تطبيق Safora أبداً. ويعمل الموقع بالطريقة نفسها إذا رفضت.',
      yes: 'موافق', no: 'رفض', more: 'سياسة الخصوصية',
    },
    fr: {
      title: 'Cookies sur ce site',
      body: "Pouvons-nous utiliser des cookies Google et Meta pour compter les visites et mesurer nos publicités ? Cela concerne uniquement ce site, jamais l'application Safora. Le site fonctionne de la même façon si vous refusez.",
      yes: 'Accepter', no: 'Refuser', more: 'Politique de confidentialité',
    },
  };

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('consent', 'default', {
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied',
  });

  let choice = null;
  try { choice = localStorage.getItem(KEY); } catch {}

  let loaded = false;
  function load() {
    if (loaded) return;
    loaded = true;
    // ad_personalization stays denied: no remarketing.
    gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', analytics_storage: 'granted' });
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    window.dataLayer.push({ event: 'safora_consent', safora_consent: 'granted' });
    const s = document.createElement('script');
    // Tag Manager preview only works with the container served by Google itself.
    s.src = '/site-tag.js' + (/[?&]gtm_debug=/.test(location.search) ? '?preview' : '');
    s.async = true;
    document.head.appendChild(s);
  }

  function clearCookies() {
    const host = location.hostname.replace(/^www\./, '');
    for (const c of document.cookie.split(';')) {
      const name = c.split('=')[0].trim();
      if (!/^(_ga|_gcl|_gid|_gat|_fbp|_fbc)/.test(name)) continue;
      for (const d of ['', '; domain=' + host, '; domain=.' + host]) document.cookie = name + '=; Max-Age=0; path=/' + d;
    }
  }

  function decide(value) {
    choice = value;
    try { localStorage.setItem(KEY, value); } catch {}
    hide();
    if (value === 'granted') return load();
    clearCookies();
    if (loaded) location.reload(); // stop tags that are already running
  }

  let box = null;
  function fill() {
    if (!box) return;
    const t = TEXT[document.documentElement.lang] || TEXT.en;
    box.setAttribute('aria-label', t.title);
    for (const el of box.querySelectorAll('[data-t]')) el.textContent = t[el.dataset.t];
  }
  function hide() {
    if (box) box.remove();
    box = null;
  }
  function make(tag, cls, key, parent) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (key) el.dataset.t = key;
    parent.appendChild(el);
    return el;
  }
  function show() {
    if (box) return;
    box = document.createElement('div');
    box.className = 'consent';
    box.setAttribute('role', 'region');
    const text = make('div', 'consent-text', null, box);
    make('strong', '', 'title', text);
    make('p', '', 'body', text);
    make('a', '', 'more', text).href = '/privacy';
    const row = make('div', 'consent-row', null, box);
    for (const [key, value] of [['no', 'denied'], ['yes', 'granted']]) {
      const b = make('button', 'btn btn-sm consent-btn', key, row);
      b.type = 'button';
      b.dataset.choice = value;
      b.addEventListener('click', () => decide(value));
    }
    fill();
    document.body.appendChild(box);
  }

  function init() {
    new MutationObserver(fill).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    for (const el of document.querySelectorAll('.js-consent-open')) {
      el.addEventListener('click', (e) => { e.preventDefault(); show(); });
    }
    if (choice === 'granted') load();
    // A browser that sends Global Privacy Control has already said no.
    else if (choice !== 'denied' && !navigator.globalPrivacyControl) show();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
