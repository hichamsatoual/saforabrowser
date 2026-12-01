/* Language switch of the privacy page (same saved choice as the home page). */
(function () {
  const docs = document.querySelectorAll('[data-doc]');
  const buttons = document.querySelectorAll('.lang button');
  function setLang(lang) {
    if (!['en', 'ar', 'fr'].includes(lang)) lang = 'en';
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    docs.forEach((d) => d.classList.toggle('hidden', d.dataset.doc !== lang));
    document.querySelectorAll('[data-en]').forEach((el) => (el.textContent = el.dataset[lang]));
    buttons.forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
  }
  let saved = null;
  try { saved = localStorage.getItem('safora-lang'); } catch {}
  setLang(saved || (navigator.language || 'en').slice(0, 2).toLowerCase());
  buttons.forEach((b) => b.addEventListener('click', () => {
    setLang(b.dataset.lang);
    try { localStorage.setItem('safora-lang', b.dataset.lang); } catch {}
  }));
})();
