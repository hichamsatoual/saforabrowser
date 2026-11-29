(function () {
  const SITE = window.SAFORA_SITE || {};
  const I18N = window.SAFORA_I18N || {};
  const $$ = (sel) => document.querySelectorAll(sel);

  // ---------- language ----------
  const english = {};
  $$('[data-i18n]').forEach((el) => (english[el.dataset.i18n] = el.textContent));
  $$('[data-i18n-html]').forEach((el) => (english[el.dataset.i18nHtml] = el.innerHTML));
  english.meta_title = document.title;

  let lang = 'en';
  function setLang(next) {
    lang = I18N[next] || next === 'en' ? next : 'en';
    const dict = lang === 'en' ? english : { ...english, ...I18N[lang] };
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $$('[data-i18n]').forEach((el) => {
      const v = dict[el.dataset.i18n];
      if (v != null) el.textContent = v;
    });
    // Only our own static strings (from i18n.js) are used as HTML.
    $$('[data-i18n-html]').forEach((el) => {
      const v = dict[el.dataset.i18nHtml];
      if (v != null) el.innerHTML = v;
    });
    document.title = dict.meta_title;
    $$('.lang button').forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
    try {
      localStorage.setItem('safora-lang', lang);
    } catch {}
    renderCount();
  }

  function initialLang() {
    try {
      const saved = localStorage.getItem('safora-lang');
      if (saved) return saved;
    } catch {}
    const nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
    return ['ar', 'fr'].includes(nav) ? nav : 'en';
  }
  $$('.lang button').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));

  // ---------- download link + all-time download count (GitHub Releases) ----------
  const gh = SITE.github || {};
  const ghConfigured = gh.owner && gh.repo && !/YOUR_GITHUB/i.test(gh.owner);
  const releasesPage = ghConfigured ? `https://github.com/${gh.owner}/${gh.repo}/releases/latest` : null;
  let downloads = null; // null = unknown (counter stays hidden)
  let shownCount = 0;

  function setDownloadUrl(url) {
    if (!url) return;
    $$('.js-download').forEach((a) => {
      a.href = url;
      a.removeAttribute('rel');
    });
  }

  function numberLocale() {
    return lang === 'ar' ? 'ar-MA' : lang; // Latin digits, as used in Morocco and most Arabic tech sites
  }

  function renderCount() {
    if (downloads == null) return;
    const fmt = new Intl.NumberFormat(numberLocale());
    const n = Math.round(shownCount);
    $$('.js-count-num').forEach((el) => (el.textContent = fmt.format(n)));
    // "1 download" (singular) vs "2 downloads"
    const one = lang === 'en' ? 'download' : (I18N[lang] && I18N[lang].cta_download_one) || english.cta_downloads;
    const many = lang === 'en' ? english.cta_downloads : (I18N[lang] && I18N[lang].cta_downloads) || english.cta_downloads;
    $$('.js-count-label').forEach((el) => (el.textContent = n === 1 ? one : many));
  }

  function animateCount(target) {
    $$('.js-count').forEach((el) => el.classList.remove('hidden'));
    const start = performance.now();
    const duration = Math.min(1800, 400 + target * 2);
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      shownCount = target * (1 - Math.pow(1 - t, 3));
      renderCount();
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  async function loadReleases() {
    const CACHE_KEY = 'safora-releases';
    const CACHE_MS = 10 * 60 * 1000; // GitHub allows 60 anonymous requests per hour per visitor
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (cached && Date.now() - cached.t < CACHE_MS) return cached.data;
    } catch {}
    const res = await fetch(`https://api.github.com/repos/${gh.owner}/${gh.repo}/releases?per_page=100`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) throw new Error('GitHub ' + res.status);
    const releases = await res.json();
    const isInstaller = (a) => /\.exe$/i.test(a.name) && !/\.blockmap$/i.test(a.name);
    let total = 0;
    for (const r of releases) for (const a of r.assets || []) if (isInstaller(a)) total += a.download_count || 0;
    const latest = releases.find((r) => !r.draft && !r.prerelease);
    const asset = latest && (latest.assets || []).find(isInstaller);
    const data = { total, url: asset ? asset.browser_download_url : null, version: latest ? latest.tag_name.replace(/^v/, '') : null };
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), data }));
    } catch {}
    return data;
  }

  async function initDownloads() {
    setDownloadUrl(SITE.directDownloadUrl || releasesPage || '#download');
    if (SITE.version) $$('.js-version').forEach((el) => (el.textContent = 'v' + SITE.version));
    if (SITE.sizeMB) $$('.js-size').forEach((el) => (el.textContent = SITE.sizeMB + ' MB'));
    if (ghConfigured) {
      $$('.js-github').forEach((a) => {
        a.href = `https://github.com/${gh.owner}/${gh.repo}`;
        a.classList.remove('hidden');
      });
    }
    if (!ghConfigured) return; // no real source of numbers yet: keep the counter hidden
    try {
      const data = await loadReleases();
      if (!SITE.directDownloadUrl && data.url) setDownloadUrl(data.url);
      if (data.version) $$('.js-version').forEach((el) => (el.textContent = 'v' + data.version));
      downloads = data.total;
      animateCount(downloads);
    } catch (err) {
      console.warn('Download count unavailable:', err.message);
    }
  }

  // ---------- nav ----------
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const links = document.getElementById('nav-links');
  document.getElementById('menu-toggle').addEventListener('click', () => links.classList.toggle('open'));
  links.addEventListener('click', (e) => e.target.tagName === 'A' && links.classList.remove('open'));

  // ---------- gallery ----------
  const img = document.getElementById('gallery-img');
  $$('.tabs button').forEach((b) =>
    b.addEventListener('click', () => {
      $$('.tabs button').forEach((x) => x.classList.toggle('active', x === b));
      img.style.opacity = '0';
      const next = new Image();
      next.onload = () => {
        img.src = next.src;
        img.style.opacity = '1';
      };
      next.src = `assets/screens/${b.dataset.shot}.jpg`;
    })
  );
  // Preload the other screenshots once the page has settled.
  window.addEventListener('load', () =>
    setTimeout(() => $$('.tabs button').forEach((b) => (new Image().src = `assets/screens/${b.dataset.shot}.jpg`)), 1500)
  );

  // ---------- reveal on scroll ----------
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    $$('.reveal').forEach((el) => io.observe(el));
  } else {
    $$('.reveal').forEach((el) => el.classList.add('in'));
  }

  $$('.js-year').forEach((el) => (el.textContent = new Date().getFullYear()));
  setLang(initialLang());
  initDownloads();
})();
